const assert=require('node:assert/strict');
module.exports=async function rubCheck(ev){
 const result=await ev(()=>{
   const {c,s,v,game,e}=review,{animals}=game,{bark,marks:signs,update}=v.rubTest;
   const {marks,bodies,tracking}=c,eye=e.position.clone(),rotation=e.quaternion.clone();
   const {onRub,onHoof,onWild}=animals,move=c.hero.moving,first=c.quest.count;
   const old={time:s.time,x:s.x,z:s.z,pitch:s.pitch,walk:s.walk};
   const {height}=c.slopeProbe;
   const paint=(dt,rain=0)=>{bark.count=0;s.time+=dt;update(s.time,{rain,snow:0},false,null)};
   const check=(ok,msg)=>{if(!ok)throw Error('antler '+msg)};
   const pos=e.position.clone(),base={kind:'deer',x:-2553,y:-1038,face:-1,scale:1,alive:true,flight:0,phase:1,
     bare:false,warning:0,state:'idle',activity:'rest',time:11};
   const rates=[12,17,23,30,60];
   let tests=0,bites=0,frames=0,off=0,wall=0;
   try{
     c.marks=[];c.bodies=[];animals.onHoof=animals.onWild=null;
     e.position.set(base.x/8-2,2,base.y/8-3);
     Object.assign(s,{x:e.position.x,z:e.position.z,pitch:.03,walk:0});
     c.hero.moving=false;
     paint(0);
     const spawn=(id,change={})=>{
       const a={...base,uid:'rack.'+id,...change};
       c.marks[0]=a;animals.update(.01);
       return a
     };
     const center=spawn('origin'),initial=animals.antlerPatch(center);
     check(initial,'missing trunk');
     const {tree}=initial;
     for(const change of [{bare:true},{storyAnimal:true},{time:.4},{warning:.8},{state:'run'},{activity:'drink'}]){
       const a=spawn('skip.'+Object.keys(change)[0],change);
       check(!animals.rubbing(a),'unexpected '+JSON.stringify(change))
     }
     for(let n=0;n<168;n++){
       const radius=tree.rad+.815+Math.floor(n/24)*.115,angle=n*Math.PI/12;
       const x=tree.x+Math.sin(angle)*radius,z=tree.z+Math.cos(angle)*radius;
       const a=spawn(n,{x:x*8,y:z*8}),shot=animals.rubbing(a);
       if(!shot)continue;
       const fps=rates[tests%5];
       const hoof=[],rig=v.scene.children.find(o=>o.name==='deer'&&o.userData.subject===a.uid);
       rig.traverse(o=>{
         if(!o.name.startsWith('Split_hoof_'))return;
         if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
         hoof.push(o)
       });
       check(hoof.length===4,'hooves');
       let beats=0,samples=0;
       animals.onRub=(r,dot,begin,i)=>{
         if(begin){check(i===beats,'order '+n);beats++}
         const {wall:depth,across}=r.touch;
         wall=Math.max(wall,Math.abs(depth));
         check(across<=r.tree.rad*1.08&&depth>=0&&depth<.01,'rack '+n);
         check(dot.y<=r.tree.y+r.tree.h*.1875+.03&&dot.y>r.tree.y+.42,'height');
         for(const o of hoof){
           const box=o.geometry.boundingBox;
           box.getCenter(pos);pos.y=box.min.y;pos.applyMatrix4(o.matrixWorld);
           off=Math.max(off,Math.abs(pos.y-height(pos.x,pos.z)))
         }
         samples++;frames++
       };
       for(let j=0;j<fps*7.6;j++){
         animals.update(1/fps);
         const before=samples;
         if(j%3===0)animals.update(0);
         check(samples===before,'render repeated stroke');
         if(!animals.rubbing(a))break
       }
       check(beats===6&&samples>fps*2.25&&!animals.rubbing(a),'missed '+[n,beats,samples]);
       check(a.x===x*8&&a.y===z*8&&a.state==='idle','simulation');
       tests++;bites+=beats
     }
     const a=spawn('last');
     animals.onRub=onRub;
     for(let i=0;i<192;i++){
        animals.update(.042);paint(.042);
        if(!animals.rubbing(a))break
     }
     check(signs.length===1,'sign count');
     const m=signs[0];
     check(m.hi-m.lo>.17&&m.bits.length>4&&m.bits.every(b=>b.landed&&Math.abs(b.ry-height(b.rx,b.rz))<.004),'chips');
     const read=(side,track=true)=>{
       e.position.set(m.x-side*m.ux*1.75,m.y+.08,m.z-side*m.uz*1.75);
       e.lookAt(m.x,m.y,m.z);e.updateMatrixWorld();c.tracking=track;
       let seen;
       for(let i=0;i<16;i++){paint(.08);seen=game.stepReader(true)}
       return seen
     };
     check(!read(-1),'hidden side');
     check(read(1,false)?.bark,'prompt');
     const seen=read(1);
     check(seen?.m===m&&seen.where==='뿔을 비빈 자리'&&seen.name===c.species.deer.name,'reading');
     check(!game.stepReader(false),'priority');
     const warn=spawn('warning');
     for(let i=0;i<112&&!animals.rubbing(warn)?.raking;i++)animals.update(.04);
     check(animals.rubbing(warn)?.raking,'interruption setup');
     warn.warning=1;
     let extra=0;animals.onRub=()=>extra++;
     for(let i=0;i<17;i++)animals.update(.04);
     check(!animals.rubbing(warn)&&!extra,'warning');
     for(let j=0;j<264;j++)paint(.32,1);
     check(!signs.length&&!bark.count&&!game.stepReader(true),'weather');
     check(first===c.quest.count,'quest progress');
     return {tests,bites,frames,off,wall}
   }finally{
     Object.assign(c,{marks,bodies,tracking});c.hero.moving=move;
     Object.assign(s,old);e.position.copy(eye);e.quaternion.copy(rotation);
     Object.assign(animals,{onRub,onHoof,onWild});animals.update(0);paint(0)
   }
 });
 assert.ok(result.tests>=26&&result.off<.006&&result.wall<.01,JSON.stringify(result));
 console.log('수사슴 · 뿔과 네 발의 접촉, 나무 조각의 착지와 Q 추적',result)
};
