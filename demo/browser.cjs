// Exercise the production HTML with real app inputs in disposable profiles.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {assemble,url}=require('./build.cjs');
const read=name=>fs.readFileSync(path.join(__dirname,name));
const version=JSON.parse(read('version.json')).version;
const base=new URL(url).pathname;
const live=process.argv.includes('--live'),cover=process.argv.includes('--cover');
const local=read('index.html').toString();

async function serve(){
 const poster=cover&&await assemble({test:true,cover:true});
 const html=poster?poster.html:local;
 let stale=!cover;
 const server=http.createServer((req,res)=>{
   const u=new URL(req.url,url),file=u.pathname.slice(base.length)||'index.html';
   const mime={'index.html':'text/html; charset=utf-8','privacy.html':'text/html; charset=utf-8','version.json':'application/json','cover.jpg':'image/jpeg'};
   if(!u.pathname.startsWith(base)||!Object.hasOwn(mime,file)){res.writeHead(404).end();return}
   res.setHeader('Content-Type',mime[file]);
   if(file!=='index.html'){res.end(poster&&file==='version.json'?poster.manifest:read(file));return}
   res.end(stale?html.replace(version,'0000000000000000'):html);
   stale=false
 });
 await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
 return {link:'http://127.0.0.1:'+server.address().port+base,server}
}
function isolate(freeze){
 if(freeze)window.manualFrames=true;
 let active=null;
 const changed=()=>setTimeout(()=>document.dispatchEvent(new Event('pointerlockchange')),0);
 Object.defineProperty(document,'pointerLockElement',{get:()=>active});
 Element.prototype.requestPointerLock=async function(){active=this;changed()};
 document.exitPointerLock=()=>{active=null;changed()}
}
async function visit(browser,link,mobile){
 const mode=mobile?'터치':'PC';
 const page=await browser.newPage({viewport:cover?{width:1200,height:675}:
   mobile?{width:844,height:390}:{width:960,height:540},
   hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1,reducedMotion:cover?'reduce':'no-preference'});
 page.setDefaultTimeout(90000);
 await page.addInitScript(isolate,cover);
 const errors=[],requests=[],docs=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,280))});
 page.on('request',r=>{
   if(r.isNavigationRequest())docs.push(r.url());
   if(/^https?:/.test(r.url()))requests.push(r.url())
 });
 const ready=()=>page.waitForFunction(()=>document.getElementById('boot')?.hidden&&window.expeditionView?.scene?.awaitDeparture);
 const tap=async(x,y)=>{
   const r=await page.locator('#field').boundingBox();
   await page.touchscreen.tap(r.x+r.width*x/960,r.y+r.height*y/540)
 };
 try{
   const response=await page.goto(link,{waitUntil:'commit'});
   assert.equal(response.status(),200);
   await ready();
   assert.equal(page.url(),link);
   if(cover){
     await page.evaluate(async()=>{await document.fonts.ready;review.draw(true)});
     await page.screenshot({path:path.join(__dirname,'cover.jpg'),type:'jpeg',quality:94,clip:{x:0,y:22,width:1200,height:630}});
     console.log('cover.jpg 1200×630');return
   }
   assert.equal(await page.locator('[name=game-version]').getAttribute('content'),version);
   assert.equal(docs.length,!live&&!mobile?2:1,'version update count');
   if(!live&&!mobile)assert(docs[1].includes('demo-update='+version));
   assert.equal(await page.evaluate(()=>typeof window.review),'undefined');
   assert((await page.title()).includes('황금 습지 데모'));
   for(const [prop,value] of [['url',url],['image',url+'cover.jpg']]){
     assert.equal(await page.locator('meta[property="og:'+prop+'"]').getAttribute('content'),value)
   }
   assert(requests.some(r=>r.startsWith(link+'version.json?')));
   console.log(mode,'타이틀',version);
   const start=()=>mobile?tap(480,429):page.keyboard.press('Enter');
   await start();
   await page.waitForFunction(()=>expeditionView.scene.tale.modal?.film==='prologue'&&expeditionView.scene.tale.modal.buttons.length);
   if(mobile)await tap(875,24);else await page.keyboard.press('Enter');
   await page.waitForFunction(()=>!!expeditionView.scene.tutorial?.first);
   if(mobile){
     await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
     await tap(911,36);
     await page.waitForFunction(()=>expeditionView.scene.paused&&!document.getElementById('music-volume').hidden);
     await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>resolve())));
     await tap(216,467)
   }else await page.keyboard.press('k');
   const field=()=>page.waitForFunction(()=>{
     const c=expeditionView.scene;
     return !c.awaitDeparture&&!c.tutorial&&!c.paused&&!c.tale.modal&&c.tale.guided&&c.tale.current.id==='reed'&&
       c.frontier.permit===0&&Districts.allowed(c,c.hero.x,c.hero.y)&&localStorage.getItem('demo.goldmarsh.tutorial.v1')
   });
   await field();
   const seed=await page.evaluate(()=>expeditionView.scene.runSeed);
   await page.reload();await ready();
   assert(await page.evaluate(()=>!!expeditionView.scene.resuming));
   await start();await field();
   assert.equal(await page.evaluate(()=>expeditionView.scene.runSeed),seed);
   assert(await page.evaluate(()=>Object.keys(localStorage).every(k=>k.startsWith('demo.'))));
   assert(requests.every(r=>r.startsWith(link)),requests.join('\n'));
   assert.deepEqual(errors,[]);
   console.log(mode,'프롤로그 → 연습 → 1장 → 새로고침 → 이어하기 통과')
 }catch(e){
   console.error(mode,errors,docs,await page.evaluate(()=>{
     const c=window.expeditionView?.scene;
     return {boot:document.getElementById('loading')?.innerText,mode:c?.mode,film:c?.tale.modal?.film,
       lesson:!!c?.tutorial,paused:c?.paused,ready:c?.awaitDeparture}
   }).catch(()=>null));
   throw e
 }finally{await page.close()}
}
async function run(){
 const {link,server}=live?{link:url}:await serve();
 let browser;
 try{
   browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true,
     args:['--enable-webgl','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-gpu-compositing']});
   if(live){
     const api=await browser.newContext();
     for(const name of ['version.json','cover.jpg','privacy.html','index.html','']){
       const response=await api.request.get(url+name,{timeout:90000});
       assert.equal(response.status(),200,name);
       const data=await response.body();
       assert(data.equals(read(name||'index.html')),'deployed bytes differ for '+name);
       console.log(name||'demo/',response.status(),data.length,'bytes')
     }
     await api.close()
   }
   await visit(browser,link,false);
   if(!cover)await visit(browser,link,true)
 }finally{
   await browser?.close();server?.close()
 }
}
run().catch(e=>{console.error(e);process.exitCode=1});
