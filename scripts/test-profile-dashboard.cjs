// Browser regressions: real client, mocked APIs and socket transport. No database writes.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const root = path.resolve(__dirname, '..');
const { chromium } = require(path.join(root, 'server/node_modules/playwright'));
const id = '0123456789abcdef01234567';
const pixel = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aY2kAAAAASUVORK5CYII=', 'base64');
(async () => {
 let server, browser, stage = "startup";
 try {
  const { createServer } = await import(pathToFileURL(path.join(root, 'client/node_modules/vite/dist/node/index.js')).href);
  process.chdir(path.join(root, 'client'));
  server = await createServer({ root: path.join(root, 'client'), logLevel: 'silent', server: { host: '127.0.0.1', port: 5189, strictPort: true, open: false }, plugins: [{
    name: 'regression-socket', enforce: 'pre', resolveId(id) { if (id === 'socket.io-client') return '\0regression-socket'; },
    load(id) { if (id !== '\0regression-socket') return; return `export function io(){const handlers=new Map();const socket={connected:false,on(n,f){if(!handlers.has(n))handlers.set(n,new Set());handlers.get(n).add(f);return this;},off(n,f){handlers.get(n)?.delete(f);return this;},emit(){return this;},connect(){this.connected=true;return this;},disconnect(){this.connected=false;return this;},listenerCount(n){return handlers.get(n)?.size||0;}};window.__testSocket=socket;return socket;}`; }
  }] });
  await server.listen();
  browser = await chromium.launch({ headless: true, executablePath: process.env.TEST_CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const page = await browser.newPage();
  const unexpectedErrors = [];
  page.on('pageerror', e => unexpectedErrors.push(e.message.replace(/[A-Za-z0-9+\/=_-]{32,}/g,'[redacted]')));
  page.on('response', r => {if(new URL(r.url()).port==='5189'&&r.status()>=400)console.log(JSON.stringify({clientModuleFailure:new URL(r.url()).pathname,status:r.status()}));});
  const pending = new Set();
  page.on('request', r => { if(new URL(r.url()).port === '5000') pending.add(r); });
  page.on('requestfinished', r => pending.delete(r)); page.on('requestfailed', r => pending.delete(r));
  let fixture = { _id:id,name:'Fixture Admin',username:'old-name',email:'fixture@example.invalid',role:'Admin',isActive:true,isVerified:true,avatar:'http://localhost:5000/user/'+id+'/avatar?v=1',bio:'',lists:[],list:[],followers:[],followings:[],skills:[],privacy:{isPublicProfile:true} };
  await page.addInitScript(({id}) => { if(!sessionStorage.getItem('fixture-initialized')){localStorage.setItem('access_token',JSON.stringify('fixture-access'));localStorage.setItem('refresh_token',JSON.stringify('fixture-refresh'));localStorage.setItem('user',JSON.stringify({_id:id,name:'Fixture Admin',role:'Admin'}));sessionStorage.setItem('fixture-initialized','true');}}, {id});
  let authMode='pending', recentMode='pending', growthFails=true, saveFails=true, profileFails=false, saved=false, saves=0, activityCalls=0, oldReadsAfterSave=0, liveCalls=0, liveActive=0, liveMax=0, authStarted=0;
  await page.route('**/*', async route => {
    const request=route.request(), u=new URL(request.url()), p=u.pathname;
    if(u.origin==='http://127.0.0.1:5189')return route.continue();
    if(u.port!=='5000')return route.abort();
    const json = (body,status=200) => route.fulfill({status,contentType:'application/json',body:JSON.stringify(body)});
    if(p==='/auth/me'){authStarted ||= Date.now();if(authMode==='pending')return;return json({user:fixture});}
    if(p.startsWith('/post/user/'))return json([]);
    if(p==='/api/settings/public')return json({login_enabled:true});
    if(p==='/admin/dashboard')return json({totalUsers:7,newUsersToday:1,newUsersThisWeek:1,newUsersThisMonth:1,activeUsersToday:1,usersOnlineNow:0});
    if(p==='/admin/user-growth')return growthFails?json({message:'Fixture unavailable'},503):json({dailyRegistrations:[]});
    if(p==='/admin/content-analytics')return json({learning:{totalCourses:2,totalLessons:3,totalRoadmaps:1},community:{totalPosts:0},certificates:{issued:0},newsletter:{totalArticles:0}});
    if(p==='/admin/recent-users'){if(recentMode==='pending')return;return json({users:[{...fixture,createdAt:'2026-01-01'}]});}
    if(p==='/admin/activity'){activityCalls++;return json({activities:[]});}
    if(p==='/admin/live-users'){liveCalls++;liveActive++;liveMax=Math.max(liveMax,liveActive);await new Promise(resolve=>setTimeout(resolve,12000));liveActive--;return json({users:[]}).catch(()=>{});}
    if(p==='/admin/system-health')return json({backendStatus:'Online',databaseStatus:'Connected',socketIoStatus:'Active',serverUptime:60,memoryUsage:'10'});
    if(p==='/user/myprofile'&&request.method()==='PUT'){
      const body=request.postDataJSON();assert.equal(body.username,'new-name');assert(body.avatar.startsWith('data:image/png'));assert(!('role' in body));assert(!('_id' in body));
      if(saveFails)return json({message:'Profile fixture unavailable'},503);
      saved=true;saves++;fixture={...fixture,username:'new-name',avatar:'http://localhost:5000/user/'+id+'/avatar?v=2'};return json({success:true,user:fixture});
    }
    if(p.endsWith('/avatar'))return route.fulfill({contentType:'image/png',body:pixel});
    if(p==='/user/old-name'){if(saved){oldReadsAfterSave++;return json({message:'User not found'},400);}return json(fixture);}
    if(p==='/user/new-name'||p==='/user/'+id)return profileFails?json({message:'Profile fixture unavailable'},503):json(fixture);
    return json({data:[],users:[],posts:[],sessions:[],notifications:[]});
  });
  await page.goto('http://127.0.0.1:5189/admin/dashboard',{waitUntil:'domcontentloaded'});
  const retryAuth=page.getByRole('button',{name:'Retry session verification',exact:true});await retryAuth.waitFor({timeout:25000}).catch(error=>{console.log(JSON.stringify({authRequestObserved:!!authStarted,pageErrors:unexpectedErrors}));throw error;});
  const authSettledMs=Date.now()-authStarted;
  assert(await page.evaluate(()=>!!localStorage.getItem('access_token')));
  assert(!(await page.getByRole('heading',{name:'Dashboard Overview'}).count()));
  stage='auth retry';authMode='ready';const dashboardStart=Date.now();await retryAuth.click();await page.getByRole('heading',{name:'Dashboard Overview'}).waitFor({timeout:5000});
  const dashboardShellMs=Date.now()-dashboardStart;
  await page.getByRole('button',{name:'Retry user growth',exact:true}).waitFor();
  assert(await page.getByText('Loading recent registrations...', {exact:true}).isVisible());
  stage='growth retry';growthFails=false;await page.getByRole('button',{name:'Retry user growth',exact:true}).click();await page.getByRole('button',{name:'Retry user growth',exact:true}).waitFor({state:'hidden'});
  await page.getByRole('button',{name:'Retry recent registrations',exact:true}).waitFor({timeout:20000});
  const recentSettledMs=Date.now()-dashboardStart;
  stage='recent retry';recentMode='ready';await page.getByRole('button',{name:'Retry recent registrations',exact:true}).click();await page.getByText('fixture@example.invalid',{exact:true}).waitFor();
  assert.equal(liveMax,1);assert.equal(liveCalls,1);assert.equal(activityCalls,0);
  // Client-side navigation unmounts the dashboard without restarting the app.
  stage='profile navigation';await page.evaluate(()=>{history.pushState({},'', '/profile/old-name');window.dispatchEvent(new PopStateEvent('popstate'));});
  stage='open profile editor';await page.getByRole('button',{name:'Edit Profile',exact:true}).first().click({timeout:5000}).catch(async error=>{console.log(JSON.stringify({profilePath:new URL(page.url()).pathname,pageErrors:unexpectedErrors,pendingPaths:[...pending].map(r=>new URL(r.url()).pathname)}));throw error;});
  await page.locator('input[name="username"]').fill('new-name');
  await page.locator('input[type="file"]').setInputFiles({name:'fixture.png',mimeType:'image/png',buffer:pixel});
  stage='save profile';await page.getByRole('button',{name:'Save Changes',exact:true}).click();
  await page.getByText('Profile fixture unavailable',{exact:true}).waitFor();assert(page.url().endsWith('/profile/old-name'));
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('button')).some(b=>b.textContent.trim()==='Save Changes'&&!b.disabled));saveFails=false;await page.getByRole('button',{name:'Save Changes',exact:true}).click();
  await page.waitForURL('**/profile/new-name');await page.getByRole('button',{name:'Edit Profile',exact:true}).first().waitFor();
  assert.equal(saves,1);assert.equal(oldReadsAfterSave,0);
  assert(await page.evaluate(id=>{const u=JSON.parse(localStorage.getItem('user'));return u._id===id&&u.role==='Admin'&&u.username==='new-name'&&localStorage.getItem('access_token')===JSON.stringify('fixture-access')&&localStorage.getItem('refresh_token')===JSON.stringify('fixture-refresh');},id));
  assert.equal(await page.evaluate(()=>window.__testSocket.listenerCount('notificationsCount')),1);
  const callsAfterLeave=liveCalls;await page.waitForTimeout(11000);assert.equal(liveCalls,callsAfterLeave);
  stage='profile read retry';profileFails=true;await page.reload({waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Retry profile',exact:true}).waitFor();assert(page.url().endsWith('/profile/new-name'));profileFails=false;await page.getByRole('button',{name:'Retry profile',exact:true}).click();
  stage='profile refresh';await page.getByRole('button',{name:'Edit Profile',exact:true}).first().waitFor();await page.reload({waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Edit Profile',exact:true}).first().waitFor();assert(page.url().endsWith('/profile/new-name'));
  const refreshStart=Date.now();await page.goto('http://127.0.0.1:5189/admin/dashboard',{waitUntil:'domcontentloaded'});await page.getByRole('heading',{name:'Dashboard Overview'}).waitFor();
  const refreshShellMs=Date.now()-refreshStart;
  stage='in-flight cancellation';await page.evaluate(()=>{history.pushState({},'', '/profile/new-name');window.dispatchEvent(new PopStateEvent('popstate'));});await page.getByRole('button',{name:'Edit Profile',exact:true}).first().waitFor();await page.waitForTimeout(500);assert(![...pending].some(r=>new URL(r.url()).pathname.startsWith('/admin/')));
  assert.equal(unexpectedErrors.length,0);
  console.log(JSON.stringify({authTimeoutSettledMs:authSettledMs,dashboardShellMs,recentTimeoutSettledMs:recentSettledMs,refreshShellMs,profileSaveAndNewRoute:'passed (mocked)',profileSaveAndReadFailureRetry:true,inFlightCancelledOnUnmount:true,identityRoleSessionRetained:true,pollMaxConcurrent:liveMax,pollStoppedOnUnmount:true,socketListenersAfterProfileUpdate:1,unusedActivityRequests:activityCalls,unexpectedPageErrors:unexpectedErrors.length,pendingRequests: [...pending].map(r=>new URL(r.url()).pathname)}));
 } catch(error) { console.error(JSON.stringify({test:'profile/dashboard browser regression',result:'failed',stage,category:error.name,message:String(error.message).split('\n')[0].replace(/https?:\/\/\S+/g,'[url]')}));process.exitCode=1; }
 finally { if(browser)await browser.close();if(server)await server.close(); }
})();
