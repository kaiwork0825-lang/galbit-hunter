const assert=require('node:assert/strict');

module.exports=async function testTerritory({page,key,ev,step}){
 await ev(()=>TrailPlan.newSeed=()=>917);
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.12);
 const result=await ev(()=>{
   const {c,s,v,game,core,ui,step}=review,paint=v.paint;
   c.runSeed=917;c.frontier.permit=2;c.roaming.settle();
   const original=JSON.stringify(c.roaming.snapshot());
   const around=id=>c.marks.find(a=>a.id===id);
   const check=(x,why)=>{if(!x)throw Error('포식자 · '+why)};
   const rest=(dur,shift=false,x=0,z=0)=>{
     for(let t=0;t<dur-.0001;t+=.04)step(Math.min(.04,dur-t),{x,z,shift})
   };
   function start(id,angle=0,range=8.91){
     game.lower();
     check(c.roaming.restore(JSON.parse(original)),'census');
     const a=around(id),phi=angle*Math.PI/18;
     Object.assign(c.hero,{x:a.x-range*8*Math.sin(phi),y:a.y+range*8*Math.cos(phi),moving:false,running:false,cool:0});
     game.reset();Object.assign(s,{time:51,spent:67,yaw:phi,pitch:-.117,stowed:true,down:1,crouch:false,creep:0});
     c.hintTime=0;game.camera(0);
     rest(.16);
     check(a.pursuit?.stage==='guard'&&a===c.threat,'guard '+[id,a.x,a.y,c.threat?.id,a.pursuit?.stage]);
     return a
   }
   const gap=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y)/8;
   const turn=(a,point)=>{
      const e=v.eye.position,x=point.x-e.x,z=point.z-e.z;
      s.yaw=Math.atan2(x,-z);s.pitch=Math.atan2(point.y-e.y,Math.hypot(x,z));
      game.camera(0);game.target();
      const h=game.animals.sight();
      return h?.a===a?h.zone:'out'
   };
   const aim=()=>{game.act('aim');rest(1.07,true);check(s.aim>.97&&s.focus>.94,'steady lens')};
   const map=a=>game.animals.ridgeStag(a);
   function trace(a,name,x,y,z){
     const node=map(a).zones[name],p=node.localToWorld(v.eye.position.clone().set(x,y,z));
     return turn(a,p)
   }
   const health=c.frontier.health;
   try{
     v.paint=t=>v.uniforms.clock.value=t;
     let a=start(2619);
     const initial={x:a.x,y:a.y};
     rest(.83,false,1);rest(.45);
     check(gap(a,initial)<.001&&a.pursuit?.stage==='guard','stood still');
     const facing=Math.atan2(c.hero.x-a.x,c.hero.y-a.y);
     check(Math.cos(facing-map(a).yaw)>.996,'facing');
     rest(1.45,false,0,-1);
     check(!a.pursuit&&!c.threat&&health===c.frontier.health,'back away');
     a=start(2619);
     rest(.83,false,0,1);rest(.29);
     check(['prowl','warn'].includes(a.pursuit?.stage),'earlier aggression on approach '+a.pursuit?.stage);
     a=start(2630,25);
     rest(3.9);
     check(a.pursuit?.stage==='prowl','hold then chase');
     const base=a.pursuit.route[0];
     c.hero.x=base.x-25.25*8;c.hero.y=base.y;
     rest(.16);check(!a.pursuit&&a.hostileWait>0,'territory end');
     a=start(2619);
     rest(1.25);aim();
     const score=c.total,gold=c.wallet.gold,bodies=c.bodies.length;
     const chest=trace(a,'chest',-6,0,0);
     check(chest==='body','bear shoulder '+chest);
     const rounds=s.ammo;game.act('fire');
     check(a.vitality==null&&s.ammo===rounds-1,'arrival clock');
     rest(.32);
     check(s.flash?.hit&&s.flash.zone==='body'&&a.alive&&a.capacity-a.vitality===100&&a.flinch>0,'body hit '+[a.vitality,a.capacity,s.flash?.zone]);
     check(c.total===score&&c.wallet.gold===gold&&c.bodies.length===bodies,'reward before capture');
     Expedition.save(c);
     const reload=Expedition.read().population;
     check(c.roaming.restore(reload),'wounded census');
     const rem=around(a.id);
     check(rem.vitality===a.vitality&&rem.capacity===a.capacity,'injury persistence');
     const first=[a.capacity,a.vitality];
     a=start(2630,25);rest(1.25);aim();
     const b=trace(a,'chest',-6,0,0);
     check(b==='body','wolf flank '+b);
     game.act('fire');rest(.32);
     check(a.alive&&a.capacity<a.vitality+101&&a.capacity<first[0]&&a.vitality>0,'wolf survives');
     const second=[a.capacity,a.vitality];
     // Use the current world transforms. The wolf and bear have different
     // skull heights, looking directions and animated shoulder positions.
     a=start(2619);rest(1.25);aim();
     check(trace(a,'head',0,.71,2)==='head','live skull');
     game.act('fire');rest(.33);
     check(s.flash?.zone==='head'&&s.flash.down&&!a.alive&&c.total===score+1&&c.bodies.length===bodies+1,'head');
     a=start(2630,25);rest(1.25);aim();
     const heart=trace(a,'chest',0,-1.49,8.39);
     check(heart==='heart','live heart '+heart);
     game.act('fire');rest(.32);
     check(s.flash?.zone==='heart'&&s.flash.down&&!a.alive&&c.total===score+2&&c.bodies.length===bodies+2,'heart');
     check(localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved','save isolation');
     check(v.gpu.getContext().getError()===0,'WebGL');
     return {bear:first,wolf:second}
   }finally{v.paint=paint}
 });
 assert(result.bear[0]>result.wolf[0]);
 console.log('포식자 · 시선, 머무르기, 접근, 후퇴, 추격 해제, 부상 보존, 머리와 심장 명중',result)
}
