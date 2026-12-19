// Serve stale and fresh copies of the actual standalone release on one origin.
// Keep Chrome's cache enabled, including the ten-minute lifetime of Pages files.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');

module.exports=async function updates(browser){
 const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
 const fresh=read('index.html'),{version}=JSON.parse(read('version.json'));
 const meta='<meta name="game-version" content="'+version+'"';
 assert.match(version,/^[a-f0-9]{16}$/);
 assert(fresh.includes(meta),'version.json matches the game');
 const prior=(version[0]==='0'?'1':'0')+version.slice(1);
 const stale=fresh.replace(meta,meta.replace(version,prior));
 const base='/first-person/';
 let state;
 const server=http.createServer((req,res)=>{
  const {pathname,search}=new URL(req.url,'http://127.0.0.1');
  res.setHeader('Cache-Control','public, max-age=600');
  if(pathname===base+'version.json'){
   state.checks++;
   if(!state.listed){res.writeHead(404);res.end();return}
   res.setHeader('Content-Type','application/json');
   res.end(JSON.stringify({version:state.listed}))
  }else if(pathname===base||pathname===base+'index.html'){
   res.setHeader('Content-Type','text/html; charset=utf-8');
   res.end(search?state.target:state.entry)
  }else{res.writeHead(404);res.end()}
 });
 await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+server.address().port+base;
 const context=await browser.newContext({viewport:{width:800,height:450}});
 async function visit(entry,listed,target,expected){
  state={entry,listed,target,checks:0};
  const page=await context.newPage(),docs=[],errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',req=>{if(req.isNavigationRequest())docs.push(req.url())});
  try{
   await page.goto(url,{waitUntil:'commit'});
   await page.waitForFunction(()=>document.getElementById('boot')?.hidden&&!!window.expeditionView?.scene,
     null,{timeout:15000});
   assert.deepEqual(errors,[]);
   assert.equal(page.url(),url,'original game link restored');
   assert.equal(await page.locator('meta[name="game-version"]').getAttribute('content'),expected);
   assert.equal(docs.length,target?2:1,'only one new document when an update is needed');
   if(target)assert(new URL(docs[1]).search,'fresh request bypasses cached HTML');
   assert(state.checks>0,'version check must bypass the cached manifest');
   if(target)assert.equal(await page.evaluate(()=>localStorage.getItem('fp.check')),'preserved');
   else await page.evaluate(()=>localStorage.setItem('fp.check','preserved'))
  }finally{await page.close()}
 }
 try{
  await visit(stale,prior,null,prior);
  await visit(stale,version,fresh,version);
  await visit(stale,version,stale,prior); // Publication still in progress.
  await visit(stale,null,null,prior); // No manifest, keep playing.
  console.log('기존 주소로 재접속 · 최신판 자동 갱신 · 배포 지연과 버전 확인 실패 시 실행')
 }finally{
  await context.close();
  server.close()
 }
};
