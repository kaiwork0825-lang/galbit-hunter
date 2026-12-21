const assert=require('node:assert/strict');
module.exports=async function sill({page,key,ev,step}){
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.122);
 await ev(()=>{
   const {c,s,game}=review;
   c.runSeed=917;c.peril.grace=500;c.frontier.permit=5;c.roaming.settle();
   c.tale=Tale.create(c,c.tale.events,false);
   Object.assign(c.tale.q,{guide:true,chapter:5,index:2,read:['reed','meal','pages','first','hut','drift'],relics:['황동 열쇠','기름종이 수첩'],words:[2],grassMark:true});
   const p=c.tale.mark();Object.assign(c.hero,{x:p.x+2,y:p.y+21});game.reset();
   c.phase=c.dayLength*.39;c.sun=Daylight.path(.39);
   Object.assign(c.weather,{rain:0,snow:.6,wind:.406,cover:.4,fog:.19});
   Object.assign(s,{down:1,stowed:true,time:19,spent:26,pitch:-.17,yaw:-.066});
   game.camera(0);
   const cues=review.winCues=[],audio=MarshAudio.play;
   MarshAudio.play=(name,...args)=>{if(/^sill|^sash/.test(name))cues.push(name);return audio(name,...args)};
   MarshAudio.sillBird=(i,pan)=>{cues.push('call'+i);return ()=>cues.push('off'+i)}
 });
 const tick=(duration,paint=false)=>ev(([duration,paint])=>{
    const {v,c,step}=review;
    const draw=v.interior,paintWorld=v.paint;
    try{
       v.interior=()=>{};v.paint=t=>v.uniforms.clock.value=t;
       for(let i=0;i<duration-.00001;i+=.05)step(Math.min(.05,duration-i));
    }finally{v.interior=draw;v.paint=paintWorld}
    if(paint)review.draw(true);
    const m=c.tale.modal,w=m?.roomView?.window,room=m?.roomView;
    if(!room)return {film:m?.film};
    const {birds,lift,reed}=v.lodge.sill;
    const grains=v.lodge.stage.children.filter(o=>o.name==='창턱에 떨어진 씨앗'&&o.visible);
    return {active:!!w,age:m.age,index:m.index,detail:m.detail,seen:room.watched,
      time:m.time,t:m.time-w?.at,a:m.time-w?.give,night:w?.night,
      stored:c.tale.q.winterWindow,x:lift.position.y,mark:reed.visible,grains:grains.length,
      birds:birds.map(b=>b.root.visible?[...b.root.position.toArray(),b.tip.visible,b.tip.getWorldPosition(b.target.clone()).distanceTo(b.target)]:null),
      landed:w?.landed,cues:review.winCues,tracks:v.lodge.stage.getObjectByName('창턱에 두 줄로 남은 발자국').visible,
      buttons:m.buttons.map(b=>b.i),error:v.gpu.getContext().getError()}
 },[duration,paint]);
 const press=async(k,d=.12)=>{await key(k);return tick(d,true)};
 const tap=async(i,d=.1)=>{
   const xy=await ev(i=>{
     const m=review.c.tale.modal,btn=m.buttons.find(o=>o.i===i);
     if(!btn||btn.x<0||btn.x+btn.w>960||btn.y<0||btn.y+btn.h>540)throw Error('invalid button '+i);
     const area=document.querySelector('#field').getBoundingClientRect();
     return [area.x+(btn.x+btn.w*.5)*area.width/960,area.y+(btn.y+btn.h*.5)*area.height/540]
   },i);
   await page.touchscreen.tap(...xy);return tick(d,true)
 };
 await tick(.334);await press('e',.323);await press('e',.72);
 const home=await press('2',3.69);
 assert(home.index===1&&home.detail&&home.buttons.includes(15),JSON.stringify(home));
 // Opening then immediately cancelling must not move the sash or cue an incoming bird.
 await press('f',.062);
 const cancelled=await press('Escape',.136);
 assert(!cancelled.active&&!cancelled.cues.length&&cancelled.detail,JSON.stringify(cancelled));
 // Visit the same two cups without a reed. No seed can be conjured by
 // pressing E. A second call must never start during an early retreat.
 await ev(()=>{review.c.tale.q.grassMark=false});
 const plain=await press('f',3.27);
 assert(!plain.mark&&!plain.buttons.includes(16));
 const solo=await press('e',5.86);
 assert(solo.active&&solo.seen==='single'&&!solo.stored&&!solo.grains&&solo.landed===1);
 assert.deepEqual(solo.cues.filter(k=>k.startsWith('call')),['call0']);
 const leave=await press('f',1.72);
 assert(!leave.active&&leave.detail&&!leave.stored);
 await ev(()=>{
    const {c,winCues}=review;
    c.tale.q.grassMark=true;winCues.length=0;
    c.phase=c.dayLength*1.103;c.sun=Daylight.path(1.103)
 });
 await tick(.3,true);
 const moon=await press('f',3.128);
 assert(moon.night&&moon.tracks&&moon.mark,JSON.stringify(moon));
 const night=await press('e',11.036);
 assert(night.grains===9&&night.seen==='moon'&&!night.birds.some(Boolean));
 assert(!night.cues.some(k=>k.startsWith('call')||k==='sillWing'));
 assert(!night.stored&&night.buttons.includes(16)&&night.error===0);
 await press('e',1.79);
 await ev(()=>{
    const {c,winCues}=review;winCues.length=0;
    c.phase=c.dayLength*.39;c.sun=Daylight.path(.39)
 });
 await tick(.32,true);
 const ready=await tap(15,3.22);
 assert(ready.active&&ready.mark&&!ready.night&&ready.buttons.includes(16)&&ready.x>1.55,JSON.stringify(ready));
 const shake=await tap(16,.738);
 assert(shake.grains>1&&shake.grains<9&&shake.mark,JSON.stringify(shake));
 await key('e');
 const perched=await tick(3.828-shake.a);
 assert(perched.grains===9&&!perched.mark&&perched.landed===1&&Math.abs(perched.birds[0][1]-1.169)<1e-5&&!perched.birds[1],JSON.stringify(perched));
 const peck=await tick(3.531+2.913-perched.a);
 assert(peck.birds[0][4]<.0008,JSON.stringify(peck));
 const left=await tick(.082);
 assert(left.grains===8&&left.birds[0][3],JSON.stringify(left));
 const both=await tick(9.286-left.a,true);
 assert(both.landed===2&&both.seen==='pair'&&!both.stored&&both.birds.every(Boolean),JSON.stringify(both));
 assert.deepEqual(both.cues.filter(k=>k.startsWith('call')),['call0','call1','call2']);
 const again=await tick(8.65+2.456-both.a);
 assert(again.birds[1][4]<.0008,JSON.stringify(again));
 const picked=await tick(.082);
 assert(picked.grains===7&&picked.birds[1][3]&&picked.cues.filter(k=>k==='sillPick').length===2);
 // The same day and the same pair can recall the stop at the stump.
 // Listen for the line on the actual HUD. Neither branch should skip
 // a seed or need to revisit this window just to update the journal.
 const words=await ev(()=>{
    const {c}=review,proto=CanvasRenderingContext2D.prototype,draw=proto.fillText,said=[];
    proto.fillText=function(line,...args){said.push(line);return draw.call(this,line,...args)};
    try{
       review.draw(true);const then=said.splice(0);c.tale.q.sawTitPair=true;
       review.draw(true);
       return [then.some(s=>s==='…정말 왔다, 도윤아.'),said.includes('거봐, 도윤아. 한 마리 더 온댔지?'),!said.includes('기억 속 도윤')]
    }finally{proto.fillText=draw}
 });
 assert.deepEqual(words,[true,true,true]);
 const back=await tap(9,.057);
 for(let i=0;i<2;i++)assert(back.birds[i]&&Math.abs(picked.birds[i][0]-back.birds[i][0])<.019);
 const away=await tick(.283);
 assert(away.birds.every(b=>b&&b[1]>1.242));
 const twoCups=await tick(1.49,true);
 assert(!twoCups.active&&twoCups.detail&&twoCups.birds.every(b=>!b)&&!twoCups.grains&&!twoCups.stored);
 assert.equal(twoCups.cues.filter(k=>k.startsWith('off')).length,3);
 await press('e',.41);
 assert.equal(await ev(()=>review.c.tale.q.winterWindow),'pair');
 console.log('산막 창가 · 터치와 키보드, 두 번의 부리 접촉과 새소리, 도중 취소, 두 잔 기록 확인');
};
