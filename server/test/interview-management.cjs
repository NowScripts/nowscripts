// Synthetic fixtures only. Never loads .env, app startup, Atlas, or Gemini.
process.env.JWT_SECRET = 'interview-management-test-only';
require('ts-node').register({ transpileOnly: true, project: require('path').resolve(__dirname, '../tsconfig.json') });
const { test } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { jsPDF } = require('../../client/node_modules/jspdf');
const { extractInterviewPdf, MAX_PDF_BYTES } = require('../src/services/ai/interviewPdf');
const { bankProblems } = require('../src/services/ai/interviewBankValidation');
const { InterviewBank, InterviewSession } = require('../src/models/AIInterview');
const pdfRouter = require('../src/routes/interviewPdfImport').default;
const bankRouter = require('../src/routes/aiInterviewRoutes').default;
const fixture = { questionId:'fixture', version:'v1', moduleId:'csa-certification', topic:'fixture', difficulty:'Beginner', question:'Synthetic test question?', referenceAnswer:'Synthetic reference', requiredPoints:['point'], optionalPoints:[], misconceptions:[], estimatedSeconds:120, sourceDocument:'fixture.pdf', sourceVersion:'fixture-v1', page:'1' };
function pdf(options = {}, pages = 1, text = true) {
  const doc = new jsPDF(options);
  for (let i=0;i<pages;i++) { if(i)doc.addPage(); if(text)doc.text(['Q: What is the synthetic fixture question?', 'A: This is the synthetic reference answer.'],10,20); }
  return Buffer.from(doc.output('arraybuffer'));
}
test('real PDF extraction, limits, encrypted/scanned/invalid input and missing answers', {timeout:60000}, async () => {
  const r = await extractInterviewPdf(pdf(), 'fixture.pdf');
  assert.equal(r.questions.length,1); assert.match(r.questions[0].referenceAnswer,/synthetic reference/);
  assert.equal(r.questions[0].moduleId,''); assert.equal(r.questions[0].requiredPoints.length,0);
  assert.equal(r.questions[0].sourceVersion.length,64); assert.equal(r.questions[0].page,'1');
  await assert.rejects(extractInterviewPdf(Buffer.alloc(MAX_PDF_BYTES+1),'large.pdf'),/20 MB/);
  await assert.rejects(extractInterviewPdf(pdf({},101),'pages.pdf'),/100 pages/);
  await assert.rejects(extractInterviewPdf(pdf({},1,false),'scan.pdf'),/Scanned or empty/);
  await assert.rejects(extractInterviewPdf(pdf({encryption:{userPassword:'synthetic',ownerPassword:'owner',userPermissions:['print']}}),'encrypted.pdf'),/Encrypted/);
  await assert.rejects(extractInterviewPdf(pdf({encryption:{userPassword:'',ownerPassword:'owner',userPermissions:['print']}}),'empty-password.pdf'),/Encrypted/);
  await assert.rejects(extractInterviewPdf(Buffer.from('not a PDF'),'bad.pdf'),/Unsupported/);
  await assert.rejects(extractInterviewPdf(Buffer.from('%PDF-1.7 broken'),'broken.pdf'),/Malformed/);
  const doc=new jsPDF();doc.text('Q: A question deliberately missing its reference answer?',10,20);doc.addPage();
  const incomplete=await extractInterviewPdf(Buffer.from(doc.output('arraybuffer')),'partial.pdf');
  assert.equal(incomplete.questions[0].referenceAnswer,'');assert(incomplete.warnings.some(w=>w.includes('Page 2')));
  const controller=new AbortController();controller.abort();await assert.rejects(extractInterviewPdf(pdf(),'cancel.pdf',controller.signal),/cancelled/);
  assert.equal((await extractInterviewPdf(pdf(),'retry.pdf')).questions.length,1);
});
test('admin authorization, validated drafts, immutable publication, stale review and private references', {timeout:120000}, async () => {
  const mongo=await MongoMemoryServer.create({binary:{version:'8.2.6'}});let listener;
  try {
    await mongoose.connect(mongo.getUri('interview_management_test'));
    await Promise.all([InterviewBank.init(),InterviewSession.init()]);
    const User=require('../src/models/user').default;
    const admin='111111111111111111111111',learner='222222222222222222222222';
    await User.collection.insertMany([{_id:new mongoose.Types.ObjectId(admin),role:'Admin',email:'admin@example.invalid'},{_id:new mongoose.Types.ObjectId(learner),role:'User',email:'learner@example.invalid'}]);
    const app=express();app.use('/bank/import-pdf',pdfRouter);app.use(express.json({limit:'180kb'}));app.use(bankRouter);
    listener=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));});
    const origin=`http://127.0.0.1:${listener.address().port}`;
    async function request(path,body,user=admin,type='application/json') {
      const headers={'Content-Type':type};if(user)headers.Authorization=`Bearer ${jwt.sign({_id:user},process.env.JWT_SECRET)}`;
      const response=await fetch(origin+path,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:Buffer.isBuffer(body)?body:JSON.stringify(body)});
      return {status:response.status,data:await response.json()};
    }
    for (const [who,status] of [[null,401],[learner,403]]) {
      assert.equal((await request('/bank',undefined,who)).status,status);
      assert.equal((await request('/bank',fixture,who)).status,status);
      assert.equal((await request('/bank/111111111111111111111111/publish',{reviewed:true},who)).status,status);
      assert.equal((await request('/bank/import-pdf',Buffer.from('bad'),who,'application/pdf')).status,status);
    }
    assert.equal((await request('/bank/import-pdf',{},admin)).status,415);
    assert.equal((await request('/bank/import-pdf',Buffer.alloc(MAX_PDF_BYTES+1),admin,'application/pdf')).status,413);
    assert.equal((await request('/bank/import-pdf',pdf(),admin,'application/pdf')).status,200);
    assert.equal(await InterviewBank.countDocuments(),0);
    const results=[];
    for(const q of [fixture,{...fixture,questionId:'bad',requiredPoints:[]},{...fixture,questionId:'second'}])results.push(await request('/bank',q));
    assert.deepEqual(results.map(r=>r.status),[200,400,200]);
    const saved=results[0].data;
    assert.equal(saved.status,'draft');
    assert.equal((await request('/catalog',undefined,learner)).data.modules[0].difficulties.length,0);
    assert.equal((await request(`/bank/${saved._id}/publish`,{reviewed:false})).status,400);
    await request('/bank',{...fixture,referenceAnswer:'Corrected reference'});
    assert.equal((await request(`/bank/${saved._id}/publish`,{reviewed:true,expectedUpdatedAt:saved.updatedAt})).status,409);
    const current=(await request('/bank')).data.find(q=>q._id===saved._id);
    assert.equal((await request(`/bank/${saved._id}/publish`,{reviewed:true,expectedUpdatedAt:current.updatedAt})).status,200);
    assert.equal((await request(`/bank/${saved._id}/publish`,{reviewed:true,expectedUpdatedAt:current.updatedAt})).status,200);
    assert.equal((await request('/bank',{...fixture,referenceAnswer:'Overwrite attempt'})).status,409);
    assert.equal((await request('/bank',{...fixture,version:'v2'})).status,200);
    const invalid=await InterviewBank.create({...fixture,questionId:'legacy-invalid',requiredPoints:[]});
    assert.equal((await request(`/bank/${invalid._id}/publish`,{reviewed:true})).status,400);
    const published=[];
    for(const id of [results[2].data._id,invalid._id])published.push((await request(`/bank/${id}/publish`,{reviewed:true})).status);
    assert.deepEqual(published,[200,400]);
    const session=await request('/sessions',{moduleId:fixture.moduleId,duration:10,difficulty:'Beginner',requestId:'synthetic-management-session'},learner);
    assert.equal(session.status,200);assert(session.data.questions.length);
    assert(!JSON.stringify(session.data).includes('referenceAnswer'));assert(!JSON.stringify(session.data).includes('Corrected reference'));
    assert.equal(bankProblems({...fixture,estimatedSeconds:29}).length,1);
    assert(bankProblems({...fixture,requiredPoints:Array(31).fill('x')}).length);
    console.log('Synthetic API checks passed: authorization, PDF limits, partial saves/publications, stale review, immutable revisions, private learner responses.');
  } finally { if(listener)await new Promise(resolve=>listener.close(resolve));await mongoose.disconnect();await mongo.stop(); }
});
