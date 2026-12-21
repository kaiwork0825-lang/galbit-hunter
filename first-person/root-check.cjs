const assert=require('node:assert/strict');
module.exports=async function rootCheck(ev){
 const result=await ev(()=>{
   const {game,e,v,c,s}=review,{animals}=game;
   const {marks,bodies,tracking}=c,eye=e.position.clone(),rotation=e.quaternion.clone();
   const {onDig,onWild}=animals,restore={time:s.time,x:s.x,z:s.z,pitch:s.pitch,walk:s.walk};
   const {update,digs,soil}=v.digTest,move=c.hero.moving,first=c.quest.count;
   const paint=(dt,rain=0)=>{soil.count=0;s.time+=dt;update(s.time,{rain,snow:0},false,null)};
   const check=(ok,msg)=>{if(!ok)throw Error('rooting '+msg)};
   c.marks=[];c.bodies=[];let tested=0,maxGap=0,strokes=0;
   try{
     const x=343.25,z=-111.125;
     e.position.set(x,2,z+2);
     Object.assign(s,{x,z,pitch:-.535,walk:0});
     c.hero.moving=false;
     paint(0);
     for(let i=0;i<120;i++){
       const kind=i%2?'boar':'badger',fps=[12,17,23,30,60][Math.floor(i/2)%5];
       const k=[.92,1,1.08][Math.floor(i/10)%3];
       const a={kind,uid:'root.'+i,alive:true,x:x*8,y:z*8,face:1,scale:k,bare:false,
         flight:0,phase:.789*i,warning:0,state:'idle',activity:'rest'};
       c.marks[0]=a;animals.update(0);
       let beat=0,at=Infinity,now=0;
       animals.onWild=cue=>{if(cue==='root')at=now};
       animals.onDig=(...args)=>{
         const [u,y,w,,surface,id,slot,,gap]=args;
         check(c.slopeProbe.height(u,w)===y&&surface==='leaves','soil on slope');
         check(id===kind&&slot===beat,'duplicated stroke '+beat);
         maxGap=Math.max(maxGap,Math.abs(gap));
         if(i>=118)onDig(...args);
         strokes++;beat++
       };
       for(now=-5;now<fps*6;now++){
         if(!now)a.state=a.activity='graze';
         animals.update(1/fps);animals.update(0);
         if(now>=at+.76*fps)break
       }
       check(beat===2,'missed '+[i,kind,k,beat,fps,at]);
       check(a.x===x*8&&a.y===z*8,'simulation moved');
       tested++
     }
     check(digs.length===4,'retention '+digs.length);
     paint(.17);
     check(digs.some(d=>d.bits.some(b=>!b.land&&b.h>d.y+.053)),'no lifted earth');
     paint(.68);
     check(digs.every(d=>d.bits.every(b=>b.land&&b.h===c.slopeProbe.height(b.u,b.w))),'airborne soil');
     c.tracking=true;
     for(const p of digs){
       e.position.set(p.x,p.y+1.11,p.z+1.13);e.lookAt(p.x,p.y+.018,p.z);e.updateMatrixWorld();
       let seen;
       for(let i=0;i<9;i++){paint(.084);seen=game.stepReader(true)}
       check(seen?.m===p&&seen.name===c.species[p.kind].name&&seen.line.includes(p.boar?'코':'앞발'),'unreadable '+p.kind);
       check(!game.stepReader(false),'priority')
     }
     for(let i=0;i<9;i++)paint(1,.02);
     check(digs.length===4,'dry ground');
     for(let i=0;i<13;i++)paint(1,1);
     check(!digs.length&&!soil.count&&!game.stepReader(true),'rain');
     check(first===c.quest.count,'passive quest');
     return {tested,strokes,maxGap}
   }finally{
     c.marks=marks;c.bodies=bodies;c.tracking=tracking;c.hero.moving=move;
     Object.assign(s,restore);e.position.copy(eye);e.quaternion.copy(rotation);
     Object.assign(animals,{onDig,onWild});animals.update(0);paint(0)
   }
 });
 assert.equal(result.strokes,240);
 assert.ok(result.maxGap<.01,JSON.stringify(result));
 console.log('멧돼지 주둥이와 오소리 앞발 · 마른 흙과 빗물, Q 추적',result)
};
