// Real keyboard, native composition events and touchscreen in a hidden,
// isolated page. Never read user storage or ask for pointer lock.
const assert=require('node:assert/strict');
module.exports=async({page,ev,key,step})=>{
 for(const k of ['Enter','Enter','k'])await key(k);
 await ev(()=>{
   const {c,s,step,v,core}=review;
   c.runSeed=917;c.frontier.permit=7;c.peril.grace=360;c.roaming.settle();
   c.tale=Tale.create(c,c.tale.events,false);
   const q=c.tale.q;
   Object.assign(q,{chapter:7,index:3,guide:true,rifle:true,
      read:Storyline.chapters.flatMap(ch=>ch.steps).slice(0,-1).map(n=>n.id),
      marks:[],visits:[4,3,2],pin:null,
      fallen:{x:3538,y:333,id:25319,kind:'tiger',coat:'halfear',scale:1.08,face:-1,state:'idle',fall:1,altitude:0,name:'반달귀'}});
   c.tale.cat.bind();Object.assign(c.hero,{x:3541,y:353});review.game.reset();Object.assign(s,{down:1,stowed:true,time:21,permit:7});
   const play=MarshAudio.play;review.graphite=[];
   MarshAudio.play=(k,...args)=>{if(k==='writeGlyph')review.graphite.push(args[0]);play(k,...args)};
   v.paint=t=>v.uniforms.clock.value=t;
   step(.22);core.key('KeyE');step(12.49);core.key('KeyR');step(11.863);
   assertChoice();
   function assertChoice(){if(!c.tale.modal?.offered||q.bookGoodbye!=='hold')throw Error('book was not held')}
   window.readLine=()=>{
      const m=c.tale.modal,o=v.scene.getObjectByName('도윤에게 남긴 쪽지');
      const tin=v.scene.getObjectByName('잔 밑에 접어 둔 쪽지');
      return {addressed:c.tale.q.tinLine,shown:!!o?.visible,inside:!!m?.offered,
         playing:c.parting.writing,book:c.letters.active,end:c.tale.q.closed,
         placed:!!tin?.visible,grants:c.frontier.vouchers,paused:c.paused,
         leftover:v.skipReflection.filter(p=>p.name==='도윤에게 남긴 쪽지').length,
         raw:document.querySelector('#last-word').value}
   };
   const txt=CanvasRenderingContext2D.prototype.fillText;window.lineWords=[];
   CanvasRenderingContext2D.prototype.fillText=function(s,...args){
      if(this.canvas===document.querySelector('#game'))lineWords.push(s);
      return txt.call(this,s,...args)
   }
 });
 const get=()=>ev(()=>readLine());
 const waiting=await get();assert(waiting.inside&&!waiting.playing);
 await page.keyboard.press('k');assert((await get()).playing);
 await page.keyboard.type('WASD eE k n f p ');
 assert.equal((await get()).raw,'WASD eE k n f p ');
 await page.keyboard.press('Escape');await step(.13);
 assert(!(await get()).playing&&(await get()).inside&&!(await get()).addressed);
 const touch=async i=>{
    const b=await ev(i=>{const r=document.querySelector('#field').getBoundingClientRect(),button=review.c.tale.modal.buttons.find(a=>a.i===i);
       return [r.x+(button.x+button.w*.5)*r.width/960,r.y+(button.y+button.h*.5)*r.height/540]
    },i);
    await page.touchscreen.tap(...b)
 };
 await touch(8);assert((await get()).playing);
 const editor=page.locator('#last-word'),box=page.locator('#parting');
 const submit=box.locator('[data-confirm]');
 await editor.fill('한'.repeat(29));
 assert(await submit.isDisabled());
 await page.keyboard.press('Enter');assert((await get()).playing);
 await box.locator('[data-option]').last().tap();
 assert.equal((await get()).raw,'한 번만 더 웃어 봐.');
 await box.locator('[data-erase]').tap();
 assert(await submit.isDisabled());
 const inputSession=await page.context().newCDPSession(page);
 await inputSession.send('Input.imeSetComposition',{text:'그날',selectionStart:2,selectionEnd:2});
 assert(await submit.isDisabled());
 await editor.evaluate(f=>f.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',code:'Enter',isComposing:true,bubbles:true})));
 assert((await get()).playing);
 const line='그날 뒤를 돌아봐 줘서 고마워.';
 await inputSession.send('Input.insertText',{text:line});
 assert.equal(await editor.inputValue(),line);
 await inputSession.detach();
 await page.keyboard.press('Enter');await step(.915);
 const saved=await get();
 assert(saved.inside&&saved.shown&&!saved.playing&&!saved.raw);
 assert.equal(saved.addressed,line);
 assert.equal(saved.grants,waiting.grants);
 const marks=await ev(()=>{
    const {v,step,graphite}=review,find=n=>v.scene.getObjectByName(n);
    const pencil=find('쪽지에 쓰는 오른손');
    const ink=find('보내지 못한 한 줄').material.map;
    const first=ink.version,spots=[];
    for(let n=0;n<97;n++){
       step(.048);
       if(pencil.visible&&pencil.position.z<.011)spots.push(pencil.position.x)
    }
    return [graphite.length,Math.min(...spots),Math.max(...spots),ink.version-first,pencil.visible,v.gpu.getContext().getError()]
 });
 assert.equal(marks[0],line.replaceAll(' ','').length,'no graphite sound over spaces');
 assert(marks[1]<-.095&&marks[2]>.05&&marks[3]>22&&!marks[4]&&!marks[5],JSON.stringify(marks));
 await page.keyboard.press('k');await editor.fill('<img>');await page.keyboard.press('Escape');
 assert.equal((await get()).addressed,line);
 await page.keyboard.press('k');await box.locator('[data-erase]').tap();
 await submit.tap();await step(.08);
 assert(!(await get()).addressed&&!(await get()).shown);
 await touch(8);await editor.fill('너 있는 쪽으로 두 번 불었어. 들었어, 도윤아?');await submit.tap();
 const turn=await ev(()=>{
    const {v,step}=review;
    step(.92);
    const pen=v.scene.getObjectByName('쪽지에 쓰는 오른손');
    let lifted=false,returned=false;
    for(let n=0;n<114;n++){
      step(.042);if(!pen.visible)break;
      if(pen.position.z>.023&&pen.position.y>-.001)lifted=true;
      if(lifted&&pen.position.z<.005&&pen.position.x<-.096&&pen.position.y<.008)returned=true
    }
    return [lifted,returned]
 });
 assert.deepEqual(turn,[true,true]);
 await touch(8);await editor.fill(line);await submit.tap();await step(1.1);
 assert(await ev(()=>review.v.scene.getObjectByName('쪽지에 쓰는 오른손').visible));
 await touch(3);await step(1.36);
 assert(!(await get()).inside&&!(await get()).shown);
 await step(27.7);
 const after=await get();
 assert(after.end&&after.placed&&!after.leftover&&!after.paused);
 assert.equal(after.grants,waiting.grants+2);
 assert.equal(await ev(()=>Expedition.read().frontier.story.tinLine),line);
 await page.keyboard.press('l');await step(.19);await page.keyboard.press('k');await step(.214);
 assert((await get()).book&&await ev(line=>lineWords.includes(line),line));
 assert(await ev(()=>review.c.letters.canWrite));
 // The same slip can be taken back or edited without an ending replay.
 await key('r');assert((await get()).playing);await editor.fill('다음엔 네가 먼저 불어.');await key('Enter');await step(.16);
 assert.equal((await get()).addressed,'다음엔 네가 먼저 불어.');
 assert.equal(await ev(()=>Expedition.read().frontier.story.tinLine),'다음엔 네가 먼저 불어.');
 await key('r');await editor.fill('');await key('Enter');await step(.19);
 assert(!(await get()).addressed&&!(await get()).placed);
 await key('r');await editor.fill('한'.repeat(27)+'👨‍👦');assert(await submit.isEnabled());
 await editor.fill('한'.repeat(28)+'👨‍👦');assert(await submit.isDisabled());
 await key('Escape');await step(.16);
 assert((await get()).book&&!(await get()).addressed);
 await key('r');await editor.fill(line);await submit.click();await step(.18);
 assert.equal((await get()).addressed,line);
 await key('ArrowLeft');await step(.22);await key('r');
 assert(!await ev(()=>review.c.letters.canWrite)&&!(await get()).playing);
 await key('Escape');await key('Escape');await step(.115);
 await ev(()=>review.c.tale.preview('ending'));await step(20.19);
 await page.keyboard.press('k');await step(.42);
 const again=await get();assert(again.inside&&again.shown&&!again.playing&&again.addressed===line);
 await page.keyboard.press('Escape');await step(.217);
 assert.equal((await get()).grants,after.grants);
 await page.reload();await key('Enter');await step(.12);
 assert.equal(await ev(()=>review.c.tale.q.tinLine),line);
 assert(await ev(()=>localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'));
 console.log('한글 조합, 글자 수 제한, 터치와 키보드, 취소와 지우기, 빈 잔, 편지, 한 번만 수령, 회상과 복원')
}
