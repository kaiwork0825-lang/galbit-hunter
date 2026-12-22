const assert=require('node:assert/strict');

module.exports=async function listen({ev,key}){
 for(const k of ['Enter','Enter','k'])await key(k);
 const r=await ev(()=>{
   const {c,s,v,step,game,ui}=review;
   const g=document.querySelector('#hud').getContext('2d'),paint=v.paint,text=g.fillText,sound=MarshAudio.grove;
   const words=[],sounds=[];
   const ok=(test,why)=>{if(!test)throw Error(why+' / '+words.join(' / '))};
   const frames=t=>{words.length=0;step(t)};
   try{
     v.paint=t=>v.uniforms.clock.value=t;
     g.fillText=function(a,...t){words.push(a);return text.call(this,a,...t)};
     MarshAudio.grove=(name,x,z,gain,target)=>{
       if(name.startsWith('field'))sounds.push({name,x,z,target});
       return sound(name,x,z,gain,target)
     };
     c.tale.guide(false);
     const q=c.quest,a=c.roaming.animal(q.targetId);
     ok(q.name==='별등이'&&Quests.locked(c,a),'opening quest');
     for(const [i,p] of q.sites.entries()){
       Object.assign(c.hero,{x:p.x,y:p.y+4});
       frames(.782);
       if(i<q.sites.length-1)ok(!v.listenReview,'too early');
       ok(p.found,'missing sign '+i)
     }
     ok(a.awaitCall&&!c.marks.includes(a),'pending animal in the scene');
     c.hintTime=0;c.peril.grace=90;c.tracking=false;
     const home=q.habitat;
     Object.assign(c.hero,{x:home.x,y:home.y+16});
     // Freeze only this stag's walk so the test can isolate octants and
     // time rest exactly. The normal simulation owns the listener and HUD.
     frames(1.52);
     ok(c.trailEar.prompt()&&!c.marks.includes(a)&&!sounds.length,'manual only');
     game.act('KeyE');frames(.552);
     ok(v.listenReview?.ear?.ready&&!c.marks.includes(a),'early reveal');
     frames(.8);
     for(let i=0;c.trailGuide.ear?.turn&&i<12;i++){
       s.yaw+=.51*c.trailGuide.ear.turn;frames(.08)
     }
     ok(c.marks.includes(a)&&!a.awaitCall&&sounds.length===1&&!Quests.locked(c,a),'first rustle');
     ok((a.x-c.hero.x)*Math.sin(s.yaw)-(a.y-c.hero.y)*Math.cos(s.yaw)<0,'visible on arrival');
     c.trailGuide.ear=null;c.trailGuide.soon=0;sounds.length=0;
     const run=c.roaming.step;
     c.roaming.step=()=>{};
     const set=(dx,dz)=>Object.assign(a,{x:c.hero.x+dx,y:c.hero.y+dz,state:'idle',activity:'rest',goal:null,warning:0});
     set(96,0);
     Object.assign(s,{stowed:false,down:0,crouch:false,yaw:0,pitch:-.21});
     frames(.58);
     ok(c.trailGuide.ear?.ready&&!v.listenReview?.point&&!c.tracking,'no Q, no 2m habitat target');
     ui.move.x=.68;frames(.142);
     if(!c.hero.moving){
       ui.move.x=-.68;frames(.142)
     }
     ui.move.x=0;
     ok(!c.trailGuide.ear.still&&words.includes('걸음을 멈추면 자동으로 듣기'),'movement cancels');
     ui.touch=true;frames(.647);
     ok(words.includes('귀 기울이는 중')&&!sounds.length,'listening');
     s.yaw=-.275;frames(.571);
     ok(!sounds.length,'early cue');
     c.alert='물안개 호숫가 발견  ·  지도에 기록했습니다.';c.hintTime=.294;
     frames(.084);
     const cue=c.trailGuide.ear;
     ok(cue.bearing==='동쪽'&&words.includes(cue.heard)&&words.includes('오른쪽으로 돌아보기')&&sounds.length===1&&words.includes(c.alert),'east and discovery');
     const captured=sounds[0],at=captured.target.x;
     set(-103,0);s.yaw=Math.PI/2;frames(.081);
     ok(captured.target.x===at&&cue.bearing==='동쪽'&&words.includes('앞쪽을 천천히 살피세요'),'fixed octant');
     s.yaw=Math.PI;frames(.085);
     ok(words.includes('왼쪽으로 돌아보기'),'turn');
     game.act('aim');frames(.478);
     ok(c.lens&&!words.includes(cue.heard),'lens');
     game.act('aim');frames(.45);ui.touch=false;
     c.tale.guide(true);frames(.14);
     ok(!c.trailEar.view(),'story guide');
     c.tale.guide(false);frames(.081);
     set(0,-214);
     c.tracking=true;s.yaw=1.431;
     review.core.toggleSound();if(!c.muted)review.core.toggleSound();
     frames(1.47);
     const muted=c.trailGuide.ear;
     ok(c.muted&&c.tracking&&muted?.bearing==='북쪽'&&words.includes(muted.heard),'muted Q subtitles');
     set(0,-390);frames(.241);
     ok(!v.listenReview?.ear&&!c.trailGuide?.ear&&!words.includes('귀 기울이는 중'),'out of hearing');
     c.roaming.step=run;
     return [q.name,q.count,sounds.length,captured.name,muted.heard,localStorage.getItem('goldmarsh.expedition.v1')]
   }finally{
     g.fillText=text;v.paint=paint;MarshAudio.grove=sound
   }
 });
 assert.equal(r[5],'2D preserved');
 console.log('Listening key, offscreen arrival, walking reset, later echoes, stationary sound, turn, muted, scope, story, range',r)
}
