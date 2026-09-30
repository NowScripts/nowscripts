// Mock-only controller regression checks. Never imports app startup or connects to MongoDB.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
function load(file, mocks = {}) {
  const filename = path.resolve(__dirname, '../src', file);
  const code = ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText;
  const context = { exports: {}, Buffer, console, process, require(name) {
    if (name === 'express-async-handler') return fn => fn;
    if (name in mocks) return mocks[name];
    if (name === '../utils/avatarUrl') return load('utils/avatarUrl.ts');
    if (name === '../utils/ServerError') return load('utils/ServerError.ts');
    if (name === 'mongoose') return require('mongoose');
    if (name === 'google-auth-library') return { OAuth2Client: class {} };
    return {};
  } };
  vm.runInNewContext(code, context);
  return context.exports;
}
const id = '0123456789abcdef01234567';
const user = { _id: id, name: 'Fixture', username: 'new-name', role: 'Admin', isActive: true, updatedAt: new Date('2026-01-01'), email: 'fixture@example.invalid', lists: [] };
const req = extra => ({ userId: id, params: { userId: id }, query: { limit: '5' }, get: () => 'localhost:5000', ...extra });
function response() { return { statusCode: 200, headers: {}, status(n) { this.statusCode = n; return this; }, json(v) { this.body = v; }, send(v) { this.body = v; }, setHeader(k,v) { this.headers[k]=v; }, type(v) { this.contentType=v; return this; }, redirect(v) { this.location=v; } }; }
test('profile save preserves protected fields, returns canonical profile and no inline image', async () => {
  let changes, projection;
  const model = { findOne: () => ({ select: async () => ({ _id: id }) }), findOneAndUpdate: (_filter, update) => {
    changes = update.$set;
    return { select: async p => { projection=p; return { ...user, toObject: () => ({ ...user }) }; } };
  } };
  const controller=load('controllers/user.controller.ts', {'../models/user':model,'../utils/envalid':{}});
  const res=response(); await controller.editUser(req({body:{username:'new-name',avatar:'data:image/png;base64,ZmFrZQ==',role:'Super Admin',_id:'other',isActive:false}}),res);
  assert.equal(changes.username,'new-name'); assert(!('role' in changes));assert(!('_id' in changes));assert(!('isActive' in changes));
  assert(projection.includes('-avatar'));assert(projection.includes('-password'));assert.equal(res.body.user._id,id);assert.equal(res.body.user.role,'Admin');assert.equal(res.body.success,true);
  assert.match(res.body.user.avatar,/^\/\/localhost:5000\/user\/[a-f0-9]+\/avatar\?v=/);assert(!JSON.stringify(res.body).includes('data:image'));
});
test('auth/me keeps active checks and retrieves only a small session projection', async () => {
  let projection;const model={findById:()=>({select:async p=>{projection=p;return user;}})};
  const controller=load('controllers/auth.controller.ts',{'../models/user':model});const res=response();await controller.me(req(),res);
  assert(!projection.split(' ').includes('avatar'));assert(!projection.includes('password'));assert.equal(res.body.user.username,'new-name');assert.equal(res.body.user.role,'Admin');assert.match(res.body.user.avatar,/\/avatar\?/);
  const inactive=load('controllers/auth.controller.ts',{'../models/user':{findById:()=>({select:async()=>({...user,isActive:false})})}});const denied=response();await inactive.me(req(),denied);assert.equal(denied.statusCode,403);
});
test('recent users and activity population omit image data and use actual timestamps', async () => {
  let projection, sort, populated;
  const users={find:()=>({select:p=>{projection=p;return {sort:()=>({limit:()=>({lean:async()=>[user]})})};}})};
  const logs={find:()=>({sort:s=>{sort=s;return {limit:()=>({populate:(_field,p)=>{populated=p;return {lean:async()=>[{_id:'fixture',createdAt:new Date(),userId:user}]};}})};}})};
  const controller=load('controllers/admin.analytics.controller.ts',{'../models/user':users,'../models/activity_log':logs});const recent=response();await controller.getRecentUsers(req(),recent);assert(!projection.includes('avatar'));assert.match(recent.body.users[0].avatar,/\/avatar\?/);
  const activity=response();await controller.getActivity(req(),activity);assert.equal(sort.createdAt,-1);assert(!populated.includes('avatar'));assert(activity.body.activities[0].timestamp);assert.match(activity.body.activities[0].userId.avatar,/\/avatar\?/);
});
test('avatar bytes are served separately with caching and cross-origin image permission', async () => {
  const model={findById:()=>({select:()=>({lean:async()=>({avatar:'data:image/png;base64,ZmFrZQ=='})})})};
  const controller=load('controllers/user.controller.ts',{'../models/user':model});const res=response();await controller.getAvatar(req(),res);
  assert.equal(res.body.toString(),'fake');assert.equal(res.contentType,'image/png');assert.match(res.headers['Cache-Control'],/max-age/);assert.equal(res.headers['Cross-Origin-Resource-Policy'],'cross-origin');
});
