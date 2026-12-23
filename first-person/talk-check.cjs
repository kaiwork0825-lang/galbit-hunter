const assert=require('node:assert/strict');
module.exports=async function talk({ev,key,step,page}){
 for(const k of ['Enter','Enter','k'])await key(k);
 const press=async(k,dt=.104)=>{await key(k);await step(dt)};
 // An empty E press must neither display a hint nor replace one already up.
 const field=()=>ev(()=>{
   const {c,s,ui}=review;
   return [ui.mode,c.tracking,!!s.near,!!c.approach,!!c.work,c.alert,c.hintTime]
 });
 // A deer can leave a real track at the starting point. Stand on clear
 // ground before testing an empty E press, with normal tracking enabled.
 await ev(()=>{
   const {c,game}=review,h=c.hero;
   c.runSeed=917;c.roaming.settle();
   for(const [dx,dz]of [[0,0],[0,48],[-24,48],[24,48],[48,-48]]){
     const x=h.x+dx,y=h.y+dz;
     if(!c.roaming.near(x,y,42)&&!c.collider(x/8,y/8)){
       Object.assign(h,{x,y});game.reset();return
     }
   }
   throw Error('no empty ground for E')
 });
 await step(.12);
 assert(await ev(()=>{const {c}=review;return !c.roaming.near(c.hero.x,c.hero.y,26)}),'empty ground for E');
 for(const tracking of [false,true]){
   if(tracking)await ev(()=>review.core.hint('수첩 갱신',2));
   const before=await field();
   assert.deepEqual(before.slice(0,5),['play',tracking,false,false,false]);
   await key('e');await key('e');
   assert.deepEqual(await field(),before,'empty E changed the field or its hint');
   await press('q')
 }
 async function tap(i){
  const xy=await ev(i=>{
    const b=review.c.tale.modal.buttons.find(b=>b.i===i);
    const r=document.querySelector('#field').getBoundingClientRect();
    if(!b||b.y<14||b.y+b.h>526||b.x<541||b.x+b.w>954)throw Error('tap area '+i);
    return [r.x+(b.x+b.w/2)*r.width/960,r.y+(b.y+b.h/2)*r.height/540]
  },i);
  await page.touchscreen.tap(...xy);await step(.085)
 }
 const stats=await ev(async()=>{
  await document.fonts.ready;
  const {c,s,e,v,step,ui}=review;
  c.runSeed=917;c.peril.grace=300;c.frontier.permit=7;c.roaming.settle();
  c.tale=Tale.create(c,c.tale.events,false);
  Object.assign(c.tale.q,{guide:false,chapter:1,index:0});
  const artist=v.paint;v.paint=t=>v.uniforms.clock.value=t;
  review.rig=a=>v.scene.children.find(o=>o.isGroup&&o.position.x===a.x/8&&o.position.z===a.y/8&&o.getObjectByName('Eyes'));
  review.at=(a,dx=3,dz=18)=>{
    c.book.close();c.tale.close();c.conversation=Conversation.create(c);
    Object.assign(c.hero,{x:a.x+dx,y:a.y+dz});
    Object.assign(s,{yaw:Math.atan2(-dx,dz),pitch:-.15,permit:7,down:1,stowed:true});
    step(.15)
  };
  const g=document.createElement('canvas').getContext('2d');
  let identity,low=540,high=0,widest=0;
  const frame={rect(){},cut(x,y,w,h){
    low=Math.min(low,y);high=Math.max(high,y+h);
    if(y<12||y+h>528||x<524||x+w>951)throw Error([identity,'cut',x,y,w,h])
  },word(str,x,y,n,color,align,shift,face){
    const w=MenuArt.width(g,str,n,face);
    const edge=x-(align==='center'?w/2:align==='right'?w:0);
    widest=Math.max(widest,Math.ceil(edge+w));
    if(y<25||y>515||edge<550||edge+w>929)throw Error([identity,'word',str,x,y,n,edge+w])
  }};
  const poses=[],seen=new Set();
  for(const a of Villagers.folks){
    for(const [dx,dz] of [[5,20],[-16,-7],[13,-16]]){
      review.at(a,dx,dz);
      const before=[c.hero.x,c.hero.y,c.phase,c.frontier.health];
      c.book.open(a);step(.115);step(1.06);step(.098);
      const rig=review.rig(a);
      if(!rig?.visible||c.storyFacing?.person!==a||!c.speakerLine||c.book.contact!==a||ui.mode!=='panel')throw Error('contact '+a.name);
      const pos=rig.getObjectByName('Eyes').getWorldPosition(e.position.clone()).project(e);
      if(!(pos.x>-.77&&pos.x<-.12&&pos.y>.033&&pos.y<.595))throw Error('framing '+[a.name,pos.x,pos.y]);
      if(JSON.stringify(before)!==JSON.stringify([c.hero.x,c.hero.y,c.phase,c.frontier.health]))throw Error('moved '+a.name);
      poses.push(pos)
    }
    for(const q of Contracts.jobs.filter(q=>Villagers.spot(q)===a)){
      identity=a.name+' '+q.name;seen.add(q.key);
      c.book.zone=q.zone;c.book.row=q.i;c.book.render(g,frame);
      const last=c.conversation.last;
      for(const line of [q.story,q.reply,q.reminder]){
        c.speechPanel(g,c,frame,{...last,line},1)
      }
    }
  }
  if(seen.size!==80||poses.length!==72)throw Error('coverage '+[poses.length,seen.size]);
  review.at(Villagers.spot({zone:1,person:2}),-23,-9);
  c.tale.q.guide=true;
  const rope=review.rig(Villagers.spot({zone:1,person:2})).getObjectByName('손질하는 그물');
  const cues=[],grove=MarshAudio.grove;
  MarshAudio.grove=(name,...args)=>{cues.push(name);return grove(name,...args)};
  const spans=[];
  const palms=rope.parent.children.filter(j=>j.name==='Palm');
  for(let j=0;j<87;j++){
    step(.05);
    spans.push(palms[1].position.x-palms[0].position.x);
    if(rope.count>rope.instanceMatrix.count||rope.count<170||!rope.instanceMatrix.array.every(Number.isFinite))
      throw Error('stretched net')
  }
  if(Math.max(...spans)-Math.min(...spans)<5||!cues.includes('drawCord')||!cues.includes('corkTap'))throw Error('mending net '+[spans[0],Math.max(...spans),cues]);
  MarshAudio.grove=grove;
  review.before=[s.yaw,s.pitch,c.hero.x,c.hero.y,c.phase,c.weather.fall];
  v.paint=artist;
  return {poses:poses.length,contracts:seen.size,low,high,widest}
 });
 await press('e',.031);await step(1.24);
 assert(await ev(()=>{
   const {c,rig,before,step}=review,d=c.conversation,m=c.tale.modal,a=m.person;
   if(!d.active||d.weight<.999||a?.name!=='복만'||m.node.id!=='boat'||!c.speakerLine)throw Error([d.active,d.weight,a?.name,m.node.id,!!c.speakerLine]);
   const snag=rig(a).getObjectByName('복만의 그물에 걸린 털');
  if(!snag?.visible)throw Error('missing fur at the net');
  const sample=snag.position.clone();
  const mouth=rig(a).getObjectByName('Mouth'),samples=new Set();
   const start=c.weather.fall;
   for(let j=0;j<9;j++){step(1/58);samples.add(mouth.scale.y.toFixed(3))}
   step(7.36);step(.11);
   if(sample.distanceTo(snag.position)<.12)throw Error('fur must follow the moving knot');
  if(samples.size<5||mouth.scale.y>=.34||c.phase!==before[4]||c.weather.fall<=start+7)throw Error([samples.size,mouth.scale.y,c.phase,before[4],c.weather.fall,start]);return true
 }),'talk, then wait for a choice');
 await tap(1);
 await step(2.137);
 assert(await ev(()=>review.c.tale.modal.choice===1&&!review.c.speakerLine&&review.c.tale.modal.feltSlip),'wet knot before the reply');
 await step(3.352);
 assert(await ev(()=>review.c.speakerLine?.line.includes('검은 줄')&&!review.c.tale.q.tiedNet),'wait for Bokman');
 await tap(0);
 assert(await ev(()=>review.c.tale.modal.at===1&&review.c.conversation.last.objective.title==='다음 목표'));
 await tap(-1);await step(.93);
 assert(await ev(()=>{
   const {c,s,before}=review;
   return !c.tale.modal&&!c.book.opened&&!c.paused&&!c.speakerLine&&!c.storyFacing&&
    s.yaw===before[0]&&s.pitch===before[1]&&c.hero.x===before[2]&&c.hero.y===before[3]&&c.weather.fall>before[5]+8
 }),'touch dismissal returns to the same viewpoint');
 await press('e',1.26);await tap(0);await step(.678);
 await tap(0);
 assert(await ev(()=>review.c.tale.modal?.at===0&&review.c.speakerLine?.line.includes('놓아도 돼')),'tap skips the grip without losing the reply');
 await tap(-1);await step(.973);
 assert(await ev(()=>!review.c.tale.q.tiedNet&&!review.c.tale.modal&&!review.c.paused),'cancel after skipping');
 await press('e',1.21);await press('ArrowDown');await press('Enter');
 assert(await ev(()=>review.c.tale.modal?.choice===1));
 await press('e');
 assert(await ev(()=>review.c.tale.modal?.at===0&&review.c.speakerLine?.line.includes('검은 줄')),'skip only the gesture');
 await press('e');await press('e');await step(.93);
 assert(await ev(()=>review.c.tale.current.id==='bank'&&!review.c.paused));
 await ev(()=>{review.at(Villagers.spot({zone:0,person:1}));review.c.tale.q.guide=false});
 await press('e',1.24);await press('ArrowDown');
 assert(await ev(()=>review.c.book.choice===1&&review.c.book.contact?.name==='윤호'));
 await press('Enter');
 assert(await ev(()=>review.c.book.opened&&!review.c.book.contact));
 await press('Escape',.96);
 assert(await ev(()=>!review.c.book.opened&&!review.c.paused&&!review.c.storyFacing));
 await press('e',1.16);await press('e',.84);
 assert(await ev(()=>!review.c.book.opened&&Requests.tickets(review.c).length===1&&
   review.v.gpu.getContext().getError()===0&&localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'));
 console.log('Village conversations, replies, resident portraits, book, touch, atmosphere, return',stats)
}
