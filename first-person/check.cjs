// Offline Chrome test. Use the art/hunter dependencies, never the user's profile.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.join(__dirname,'../art/hunter')]}));
const build=(...args)=>execFileSync(process.execPath,[path.join(__dirname,'build.cjs'),...args]);
async function main(){
 build('--check');
 const files=fs.mkdtempSync(path.join(os.tmpdir(),'galbit-first-'));
 const file=path.join(files,'check.html');
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',
    args:['--enable-webgl','--enable-unsafe-swiftshader']});
 const errors=[];
 async function open(options={}){
  const page=await browser.newPage(options);
  page.on('pageerror',e=>errors.push(e.message.slice(0,330)));
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,330))});
  await page.addInitScript(()=>{
    window.manualFrames=true;
    localStorage.setItem('untouched','saved');
  });
  await page.goto(pathToFileURL(file).href);
  const ev=(f,a)=>page.evaluate(f,a);
  assert(await ev(()=>!!window.review&&document.getElementById('boot').hidden),'renderer startup');
  return {page,ev,step:n=>ev(n=>review.step(n),n),key:k=>page.keyboard.press(k)}
 }
 try{
  build('--test-page',file);
  const {page,ev,key,step}=await open({viewport:{width:1280,height:720}});
  assert(!fs.readFileSync(path.join(__dirname,'index.html'),'utf8').includes('globalThis.review'));
  await step(.73);
  assert(await ev(()=>review.ui.mode==='ready'&&review.s.time>.69));
  await page.mouse.click(640,614);
  await step(.15);
  assert(await ev(()=>review.ui.playing&&review.s.ammo===5));
  const walk=async t=>{
    await page.keyboard.down('w');await step(t);await page.keyboard.up('w');await step(.23)
  };
  const go=async(x,z,quiet=false)=>{
    const dist=await ev(([x,z])=>{
      const {s}=review;s.yaw=Math.atan2(x-s.x,s.z-z);
      return Math.hypot(x-s.x,z-s.z)
    },[x,z]);
    await walk(dist/(quiet?1.46:2.92));
    assert(await ev(([x,z])=>Math.hypot(review.s.x-x,review.s.z-z)<.11,[x,z]),'walk to '+[x,z])
  };
  const press=async button=>{await page.mouse.down({button});await page.mouse.up({button})};
  const aim=async()=>{
    await ev(()=>{
      const {s,d,e}=review;
      s.yaw=Math.atan2(d.x-s.x,s.z-d.z);
      s.pitch=Math.atan2(d.y+1.01-e.position.y,Math.hypot(d.x-s.x,d.z-s.z))
    });
    await press('right');await page.keyboard.down('Shift');await step(1.1);
    assert(await ev(()=>review.s.hit&&review.s.focus>.93&&review.s.aim===1),'steady on deer')
  };
  const inspect=async()=>{await key('e');await step(.63)};
  await key('q');await inspect();await walk(8.9);
  assert(await ev(()=>Math.abs(review.s.travel-8.9*1.46)<.05&&review.s.z<-11&&review.s.clues.length===1));
  await inspect();await go(-.92,-12.85,true);await inspect();
  assert(await ev(()=>review.s.clues.length===3&&!review.d.escaped));
  await key('m');await step(.1);
  const frozen=await ev(()=>review.s.time);
  await walk(.44);assert.equal(await ev(()=>review.s.time),frozen);
  await key('m');await step(.17);
  await aim();
  assert(await ev(()=>review.e.fov>30&&review.s.ammo===5));
  await press('left');await page.keyboard.up('Shift');await step(3.1);
  assert(await ev(()=>review.s.ammo===4&&review.d.fall===1&&!review.d.packed&&review.game.animal.model.rig.visible));
  await go(-3.27,-13.77);await key('e');
  const beats=await ev(()=>review.s.skin.checks.map(c=>c.start+1.31*c.goal));
  assert(beats.length>=2&&beats.length<=4);
  let last=0;
  for(const t of beats){await step(t-last);await key('e');last=t}
  await step(11.44-last);
  assert(await ev(()=>review.s.quality==='특급'&&review.d.packed&&!review.game.animal.model.rig.visible));
  await go(.82,-12.55);await go(-.63,-.53);await go(-2.45,2.5);await key('e');await step(.1);
  assert(await ev(()=>review.ui.mode==='result'&&review.s.done));
  console.log('OK   tracks, walking, scope, fall, '+beats.length+' skill checks, jeep');
  await key('Enter');await step(.17);
  assert(await ev(()=>!review.d.dead&&!review.s.shots&&review.s.clues.length===0));
  await page.keyboard.down('Shift');await walk(2.35);await page.keyboard.up('Shift');await step(3.3);
  assert(await ev(()=>review.d.escaped&&review.d.trail.length>=4&&!review.s.near));
  await ev(()=>review.game.reset());
  await key('z');await step(.62);
  const fov=await ev(()=>review.e.fov);await page.mouse.wheel(0,-120);
  await page.waitForFunction(()=>review.s.lens>4,null,{timeout:2500});
  await step(.32);assert((await ev(()=>review.e.fov))<fov);
  await key('Space');await step(1.76);assert(await ev(()=>review.s.ammo===4&&!review.d.dead&&review.d.escaped));
  await key('r');await step(2.14);assert(await ev(()=>review.s.ammo===5&&!review.s.aiming));
  await key('Escape');await step(.1);assert(await ev(()=>review.ui.mode==='menu'));
  for(const [x,y] of [[253,143],[250,238],[233,280],[240,188],[243,141]]){
    await page.mouse.click(x*4/3,y*4/3);await step(.1)
  }
  assert(await ev(()=>review.ui.mute&&review.ui.sens===3&&review.v.quality===2&&review.v.mode===2));
  assert(await ev(()=>localStorage.length===1&&localStorage.getItem('untouched')==='saved'));
  console.log('OK   reset, flight trail, miss, zoom, reload, pause, options, storage');
  await page.close();
  const mobile=await open({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const tap=async(x,y)=>{
   const [u,v]=await mobile.ev(([x,y])=>{
     const r=document.querySelector('#field').getBoundingClientRect();return [r.x+x*r.width/960,r.y+y*r.height/540]
   },[x,y]);
   await mobile.page.touchscreen.tap(u,v);await mobile.step(.36)
  };
  await tap(480,463);await tap(222,392);await tap(780,450);await tap(878,444);await tap(103,291);await mobile.step(.68);
  assert(await mobile.ev(()=>review.s.clues.length===1&&review.s.aim===1&&review.s.focus>.93));
  await tap(785,359);assert(await mobile.ev(()=>review.s.ammo===4));
  await tap(907,48);assert(await mobile.ev(()=>review.ui.mode==='menu'));
  assert.deepEqual(errors,[]);
  console.log('OK   touch controls, no browser errors')
 }finally{
  await browser.close();if(fs.existsSync(file))fs.unlinkSync(file);fs.rmdirSync(files)
 }
}
main().catch(e=>{console.error(String(e.stack).slice(0,1200));process.exitCode=1});
