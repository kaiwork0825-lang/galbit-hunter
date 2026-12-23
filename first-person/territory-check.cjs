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
   const context=document.querySelector('#hud').getContext('2d'),grove=MarshAudio.grove;
   const play=MarshAudio.play,echoes=[];
   MarshAudio.play=(name,...args)=>{
     if(name==='weakHit'||name==='criticalHit')echoes.push(name);
     return play(name,...args)
   };
   function confirm(grade,label,part){
     check(s.flash?.grade===grade&&s.flash.age>.14&&s.flash.age<.32,'arrival and grade '+grade);
     const fill=context.fillText,words=[];
     context.fillText=function(str,...args){words.push(str);return fill.call(this,str,...args)};
     try{
       for(const touch of [false,true]){
         words.length=0;ui.touch=touch;review.draw();
         check(words.includes(label)&&words.includes(part),'visible '+[touch,label,part,words])
       }
       words.length=0;ui.hide=true;review.draw();
       check(!words.includes(label),'hidden HUD')
     }finally{context.fillText=fill;ui.touch=false;ui.hide=false}
   }
   const calls=[];
   MarshAudio.grove=(name,x,z,n,target)=>{
      if(name==='bearRoar'||name==='wolfThreat')calls.push([name,target?.id]);
      return grove(name,x,z,n,target)
   };
   const icon=(a,color)=>{
     const mark=ui.dangerMarks.find(m=>m.id===a.id);
     if(!color){check(!mark,'reset '+a.id);return}
     check(mark?.face===color&&mark.y<mark.headY-6,'overhead '+[ui.mode,ui.playing,ui.hide,a.id,a.pursuit?.stage,s.yaw,s.pitch]+JSON.stringify(mark)+' expected '+color);
     const data=context.getImageData(2*mark.x,2*(mark.y-17),1,1).data;
     check(data[0]===255&&data[1]===(color==='#ffdc31'?220:57),'visible ink '+[...data]);
     check(!c.peril.report&&!c.peril.status,'text in danger strip')
   };
   const yellow='#ffdc31',red='#ff3926';
   const shape=a=>{
     const d=map(a),pos=node=>node.getWorldPosition(v.eye.position.clone()).y-d.rig.position.y;
     // Compare both planted pads with their world-space ground cells.
     // The rig origin is now free to follow the slope of the shoulders.
     const toes=[-1,1].map(s=>{
       const paw=d.rig.getObjectByName('Hip'+s+'/-1').getObjectByName('Paw');
       const b=paw.geometry.boundingBox,sole=b.getCenter(v.eye.position.clone());
       sole.y=b.min.y;paw.localToWorld(sole);
       return sole.y-review.ground.height(sole.x,sole.z)
     });
     return [pos(d.zones.head),Math.max(...toes.map(n=>Math.abs(n))),...d.feet.map(o=>pos(o.mesh)),d.rig.getObjectByName('Jaw').rotation.x]
   };
   const residents=c.marks.filter(o=>!o.storyAnimal&&o.kind==='bear');
   const frame=residents.map(o=>o.scale);
   check(residents.length>=3&&Math.max(...frame)-Math.min(...frame)>.066,'forest variety '+frame);
   const single=mass=>Ecology.stature({kind:'bear',mass,sex:'수컷'});
   check(single(416)-single(255)>.163&&single(338)>1.14,'body mass');
   const sizes=residents.map(o=>[o.id,o.scale]);
   const health=c.frontier.health;
   try{
     v.paint=t=>v.uniforms.clock.value=t;
     let a=start(2619);
     const initial={x:a.x,y:a.y};
     rest(.36);icon(a,yellow);
     rest(.83,false,1);rest(.45);
     check(!ui.dangerMarks.some(m=>m.id===a.id),'boulder covers the head');
     check(gap(a,initial)<.001&&a.pursuit?.stage==='guard','stood still');
     const facing=Math.atan2(c.hero.x-a.x,c.hero.y-a.y);
     check(Math.cos(facing-map(a).yaw)>.996,'facing');
     rest(1.45,false,0,-1);
     check(!a.pursuit&&!c.threat&&health===c.frontier.health,'back away');icon(a);
     a=start(2619);
     rest(.83,false,0,1);rest(.29);
     check(a.pursuit?.stage==='challenge','display on approach '+a.pursuit?.stage);
     const startAt={x:a.x,y:a.y},guard=shape(a);
     icon(a,red);
     rest(1.24);const raised=shape(a);icon(a,red);
     check(raised[0]>guard[0]+.87&&raised[1]<.008&&raised[2]>.719&&raised[3]>.719&&raised[4]>.41,'bear rear and planted hind paws '+raised);
     check(gap(a,startAt)<.001&&c.frontier.health===health,'no damage while standing');
     const chirps=()=>calls.filter(i=>i[1]===a.id).length;
     check(chirps()===1,'one roar during display');
     review.draw(true);review.draw(true);
     check(chirps()===1,'no roar on repaint');
     rest(1.69);check(shape(a)[2]<.17&&chirps()===1,'front paws land before pursuit');
     rest(.21);check(['prowl','warn','rush'].includes(a.pursuit?.stage),'bear takes off '+a.pursuit?.stage);
     a=start(2630,25);
     const low=shape(a);icon(a,yellow);
     rest(3.9);
     check(a.pursuit?.stage==='challenge','hold then howl');
     rest(.92);const howl=shape(a);icon(a,red);
     check(map(a).zones.head.rotation.x<-.76&&howl[0]>low[0]+.085&&howl[4]>.27&&chirps()===1,'wolf raises snout '+howl);
     const base=a.pursuit.route[0];
     check(gap(a,base)<.001,'howl is stationary');
     rest(2.459);
     check(['prowl','warn'].includes(a.pursuit?.stage)&&chirps()===1,'howl then chase');
     c.hero.x=base.x-25.25*8;c.hero.y=base.y;
     rest(.16);check(!a.pursuit&&a.hostileWait>0,'territory end');icon(a);
     a=start(2619);rest(5.14);
     check(a.pursuit?.stage==='challenge','repeat challenge');
     c.hero.x=a.x+22.7*8;
     rest(.13);check(!a.pursuit&&a.hostileWait>0,'break off during display');icon(a);
     rest(.63);check(!map(a).rig.userData.reared&&c.frontier.health===health,'cancel and settle');
     a=start(2619);
     rest(1.25);aim();
     const score=c.total,gold=c.wallet.gold,bodies=c.bodies.length;
     const chest=trace(a,'chest',-6,0,0);
     check(chest==='body','bear shoulder '+chest);
     const rounds=s.ammo;game.act('fire');
     check(a.vitality==null&&s.ammo===rounds-1&&!s.flash.hit&&!s.flash.grade,'arrival clock');
     rest(.32);
     check(s.flash?.hit&&s.flash.zone==='body'&&a.alive&&a.capacity-a.vitality===100&&a.flinch>0,'body hit '+[a.vitality,a.capacity,s.flash?.zone]);
     confirm('normal','몸통 명중','부상');
     check(c.total===score&&c.wallet.gold===gold&&c.bodies.length===bodies,'reward before capture');
     Expedition.save(c);
     const reload=Expedition.read().population;
     check(c.roaming.restore(reload),'wounded census');
     for(const [id,size]of sizes)check(around(id)?.scale===size,'same size after restore '+id);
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
     confirm('critical','치명타','머리');
     a=start(2630,25);rest(1.25);aim();
     const [cy,cz,,ry]=map(a).zones.heart;
     const heart=trace(a,'chest',0,cy-.72*ry,cz);
     check(heart==='heart','live heart '+heart);
     game.act('fire');rest(.32);
     check(s.flash?.zone==='heart'&&s.flash.down&&!a.alive&&c.total===score+2&&c.bodies.length===bodies+2,'heart');
     confirm('weak','약점 명중','심장');
     rest(1.36,true);
     check(!s.flash&&s.aim===1&&echoes.join()==='criticalHit,weakHit','one cue per impact, even across redraws '+echoes);
     check(localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved','save isolation');
     check(v.gpu.getContext().getError()===0,'WebGL');
     return {bear:first,wolf:second,raised,howl,calls}
   }finally{v.paint=paint;MarshAudio.grove=grove;MarshAudio.play=play}
 });
 assert(result.bear[0]>result.wolf[0]);
 console.log('포식자 · 시선, 머무르기, 접근, 후퇴, 추격 해제, 부상 보존, 머리와 심장 명중',result)
}
