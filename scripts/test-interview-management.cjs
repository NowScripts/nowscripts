// Real responsive client with synthetic API responses. No live accounts or writes.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const {pathToFileURL} = require('node:url');
const root=path.resolve(__dirname,'..');
const {chromium}=require(path.join(root,'server/node_modules/playwright'));
const fixture={questionId:'fixture-1',version:'v1',moduleId:'csa-certification',topic:'fixture',difficulty:'Beginner',question:'Synthetic question?',referenceAnswer:'Synthetic reference',requiredPoints:['required'],optionalPoints:[],misconceptions:[],estimatedSeconds:120,sourceDocument:'fixture.pdf',sourceVersion:'fixture-v1',page:'1'};
(async()=>{
 let server,browser,stage='startup';
 try {
  process.chdir(path.join(root,'client'));
  const {createServer}=await import(pathToFileURL(path.join(root,'client/node_modules/vite/dist/node/index.js')).href);
  server=await createServer({root:path.join(root,'client'),logLevel:'silent',server:{host:'127.0.0.1',port:5189,strictPort:true,open:false},plugins:[{
   name:'synthetic-socket',enforce:'pre',resolveId(id){if(id==='socket.io-client')return '\0synthetic-socket';},load(id){if(id==='\0synthetic-socket')return 'export function io(){return {on(){return this},off(){return this},emit(){return this},connect(){return this},disconnect(){return this}}}';}
  }]});await server.listen();
  browser=await chromium.launch({headless:true,executablePath:process.env.TEST_CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
  const page=await browser.newPage();const errors=[];page.on('pageerror',()=>errors.push('Browser exception'));
  await page.addInitScript(()=>{localStorage.setItem('access_token',JSON.stringify('synthetic-only'));localStorage.setItem('refresh_token',JSON.stringify('synthetic-only'));localStorage.setItem('user',JSON.stringify({_id:'111111111111111111111111',role:'Admin'}));});
  let failSave=true,failPublish=true,saveCalls=0,publishCalls=0,role='Admin';
  const rows=new Map();
  await page.route('**/*',async route=>{
   const req=route.request(),u=new URL(req.url()),p=u.pathname;
   if(u.origin==='http://127.0.0.1:5189')return route.continue();
   if(u.port!=='5000')return route.abort();
   const json=(body,status=200)=>route.fulfill({status,contentType:'application/json',body:JSON.stringify(body)});
   if(p==='/auth/me')return json({user:{_id:'111111111111111111111111',role,name:'Fixture',username:'fixture',email:'fixture@example.invalid',list:[]}});
   if(p.endsWith('/catalog'))return json({modules:[],evaluatorReady:false});
   if(p.endsWith('/bank/import-pdf'))return json({questions:[{...fixture,questionId:'',moduleId:'',referenceAnswer:'',requiredPoints:[]}],warnings:['Page 2: little or no text; check for scanned content.'],pages:[{page:1,text:'Q: Synthetic question without an answer.'}],sourceDocument:'fixture.pdf',sourceVersion:'synthetic-hash'});
   if(p.endsWith('/bank')&&req.method()==='GET')return json([]);
   if(p.endsWith('/bank')&&req.method()==='POST'){
    saveCalls++;await new Promise(resolve=>setTimeout(resolve,350));const q=req.postDataJSON();assert(!('status'in q));
    if(q.questionId==='fixture-2'&&failSave)return json({message:'Synthetic save unavailable'},503);
    const saved={...q,_id:q.questionId==='fixture-1'?'111111111111111111111111':'222222222222222222222222',updatedAt:'2026-01-01T00:00:00.000Z',status:'draft'};rows.set(q.questionId,saved);return json(saved);
   }
   if(p.endsWith('/publish')){
    publishCalls++;const body=req.postDataJSON();assert.equal(body.reviewed,true);assert(body.expectedUpdatedAt);
    if(p.includes('/222222222222222222222222/')&&failPublish)return json({message:'Synthetic publication unavailable'},503);
    return json({published:true});
   }
   return json({notifications:[],users:[],data:[]});
  });
  await page.goto('http://127.0.0.1:5189/admin/interviews',{waitUntil:'domcontentloaded'});
  await page.getByRole('heading',{name:'AI Interview question bank'}).waitFor();
  await page.getByText('AI feedback is unavailable:',{exact:false}).waitFor();
  stage='JSON import';
  const upload=page.getByLabel('Import questions file');
  await upload.setInputFiles({name:'unreviewed.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({questions:[]}))});
  await page.getByText('JSON must be reviewed and include reviewRequired: false.',{exact:false}).waitFor();
  await upload.setInputFiles({name:'reviewed.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({reviewRequired:false,sourceVersion:42,questions:[fixture,{...fixture,questionId:'fixture-2'},{...fixture,questionId:'incomplete',referenceAnswer:''}]}))});
  await page.getByText('3 entries imported locally;', {exact:false}).waitFor();assert.equal(saveCalls,0);assert.equal(publishCalls,0);
  await page.getByRole('button',{name:'Add draft',exact:true}).click();
  await page.getByRole('article',{name:'Question 1',exact:true}).getByRole('button',{name:'Discard local entry',exact:true}).click();
  for(let i=1;i<=3;i++)await page.getByLabel(`Select question ${i}`,{exact:true}).check();
  assert(await page.getByRole('button',{name:'Publish selected revisions',exact:true}).isDisabled());
  const saveButton=page.getByRole('button',{name:'Save selected drafts',exact:true});
  const beforeSize=await saveButton.boundingBox();await page.keyboard.press('Tab');await saveButton.focus();
  assert.equal(await saveButton.evaluate(el=>getComputedStyle(el).outlineStyle),'solid');
  await saveButton.click();
  const saving=page.getByRole('button',{name:'Saving drafts...',exact:true});await saving.waitFor();
  assert.equal((await saving.boundingBox()).width,beforeSize.width);
  assert.equal(await saving.evaluate(el=>getComputedStyle(el).cursor),'default');
  assert.equal(await saving.evaluate(el=>getComputedStyle(el).transitionDuration),'0s');

  await page.getByText('Save results: 1 succeeded, 2 failed.',{exact:false}).waitFor();assert.equal(saveCalls,2);
  stage='save retry and review';failSave=false;
  await page.getByLabel('Select question 1',{exact:true}).uncheck();await page.getByLabel('Select question 3',{exact:true}).uncheck();
  await page.getByRole('button',{name:'Save selected drafts',exact:true}).click();await page.getByText('Save results: 1 succeeded, 0 failed.',{exact:false}).waitFor();
  for(let i=1;i<=2;i++){
   const card=page.getByRole('article',{name:`Question ${i}`,exact:true});
   if(i===2)await card.getByText('Edit / review question',{exact:true}).click();
   await card.getByLabel('I reviewed the saved question, source, answer and evaluation points. It is ready to publish.',{exact:true}).check();
   await page.getByLabel(`Select question ${i}`,{exact:true}).check();
  }
  stage='partial publication';await page.getByRole('button',{name:'Publish selected revisions',exact:true}).click();assert.equal(publishCalls,0);
  await page.getByRole('button',{name:'Confirm publication',exact:true}).click();
  await page.getByText('Publication results: 1 succeeded, 1 failed.',{exact:false}).waitFor();assert.equal(publishCalls,2);
  assert(await page.getByRole('article',{name:'Question 1',exact:true}).getByRole('textbox',{name:/^Reference answer/}).isDisabled());
  failPublish=false;await page.getByRole('button',{name:'Publish selected revisions',exact:true}).click();await page.getByRole('button',{name:'Confirm publication',exact:true}).click();
  await page.getByText('Publication results: 1 succeeded, 0 failed.',{exact:false}).waitFor();
  stage='new immutable revision';await page.getByRole('article',{name:'Question 1',exact:true}).getByRole('button',{name:'Create corrected version',exact:true}).click();
  const copy=page.getByRole('article',{name:'Question 1',exact:true});assert.equal(await copy.getByLabel('Version',{exact:true}).inputValue(),'');assert.equal(await copy.getByLabel('Question ID',{exact:true}).inputValue(),'fixture-1');
  stage='PDF correction and mobile';await upload.setInputFiles({name:'fixture.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-synthetic')});
  await page.getByText('1 entries imported locally; 1 need correction.',{exact:false}).waitFor();
  const pdf=page.getByRole('article',{name:'Question 1',exact:true});assert.equal(await pdf.getByRole('textbox',{name:/^Reference answer/}).inputValue(),'');
  await page.getByText('Extraction report and source pages',{exact:true}).click();await page.getByText('Page 2: little or no text; check for scanned content.',{exact:true}).waitFor();
  await page.emulateMedia({reducedMotion:'reduce'});
  assert.equal(await page.getByRole('button',{name:'Add draft',exact:true}).evaluate(el=>getComputedStyle(el).transitionDuration),'0s');
  await page.emulateMedia({reducedMotion:'no-preference'});
  assert.equal(await page.getByRole('button',{name:'Add draft',exact:true}).evaluate(el=>getComputedStyle(el).transitionDuration.split(',')[0]),'0.16s');
  await page.setViewportSize({width:390,height:844});
  await page.waitForTimeout(400); // Allow the existing sidebar's responsive transition to settle.
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
  const bounds=await pdf.boundingBox();assert(bounds.width<=390);
  const artifactDir=path.join(root,'server/node_modules/.cache/interview-management');fs.mkdirSync(artifactDir,{recursive:true});
  await page.getByRole('heading',{name:'AI Interview question bank'}).scrollIntoViewIfNeeded();
  await page.screenshot({path:path.join(artifactDir,'mobile-import.png'),fullPage:true});
  await pdf.getByRole('textbox',{name:/^Reference answer/}).scrollIntoViewIfNeeded();
  await page.screenshot({path:path.join(artifactDir,'mobile-editor.png'),fullPage:true});
  stage='non-admin page';role='User';page.on('dialog',dialog=>dialog.accept());await page.reload({waitUntil:'domcontentloaded'});
  await page.getByText('Admin access is required to manage interview questions.',{exact:true}).waitFor();
  assert.equal(await page.getByLabel('Import questions file').count(),0);assert.deepEqual(errors,[]);
  console.log(JSON.stringify({passed:true,checks:['JSON/PDF imports do not publish','missing answers remain blank','partial save/publication failures and retry','explicit review/confirmation','immutable published editor/new version','Sarvam unavailable does not block management','390px mobile layout','non-admin UI denied'],saveCalls,publishCalls}));
 }catch(e){console.error(JSON.stringify({passed:false,stage,error:e.message}));process.exitCode=1;}
 finally{if(browser)await browser.close();if(server)await server.close();}
})();
