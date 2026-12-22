const assert=require('node:assert/strict');

// Measured at the underside of the visible split hoof, including
// the chest tilt and the leg rotations from the current frame.
module.exports=async function hooves({ev,key,step}){
 await ev(()=>{TrailPlan.newSeed=()=>917});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.12);
 const rows=await ev(()=>{
   const {c,v,game,ground:g}=review;
   const {sin,cos,hypot,abs,min,max,PI}=Math;
   const fail=(ok,why)=>{if(!ok)throw Error(why)};
   const round=x=>Math.round(x*10000)/10000;
   c.runSeed=917;c.frontier.permit=7;c.roaming.settle();
   const routes=[[3490,31],[6638,25],[5040,37],[3474,49],[3436,28],[3451,39],[4205,57],[5013,1]];
   const all=c.marks.slice(),animals=game.animals,eye=v.eye.position;
   const ground=(x,z)=>max(g.height(x,z),g.deck(x,z)?g.bridgeY:0);
   const toe=f=>{
     const {x,y,z}=f.pad.clone().applyMatrix4(f.mesh.matrixWorld);
     return {x,y,z,dy:y-ground(x,z)}
   };
   c.bodies=[];
   function choose(base,state){
     const a={...base,alive:true,state,activity:'idle',warning:0,phase:.17,vx:0,vy:0,pursuit:null,flight:0};
     c.marks=[a];return a
   }
   function pose(a,x,z,yaw,dt){
     a.x=x*8;a.y=z*8;
     eye.set(x,ground(x,z)+1.62,z+5);
     let d=animals.ridgeStag(a);
     if(d?.a!==a){animals.update(dt);d=animals.ridgeStag(a)}
     d.yaw=yaw;animals.update(dt);return d
   }
   const rows=[];
   for(const [id,axis] of routes){
     const base=all.find(b=>b.id===id),x=base.x/8,z=base.y/8,kind=base.kind;
     let rims=0,rimGap=0;
     let contacts=0,step=0,miss=0,drift=0,standing=0,prints=0,beats=0,fore=0,rear=0,air=0,peak=0,sound=0;
     animals.onPlant=(a,u,w)=>{
       const d=animals.ridgeStag(a);
       const feet=d.soles.map(toe),index=feet.findIndex(f=>hypot(f.x-u,f.z-w)<.0001);
       fail(index>=0,'imprint offset '+kind);
       if(index<2)fore++;else rear++;
       prints++;sound=max(sound,abs(feet[index].dy));
       return 'snow'
     };
     animals.onHoof=()=>beats++;
     const stationary=choose(base,'idle');
     for(let i=0;i<16;i++){
       const d=pose(stationary,x+.06*sin(i),z-.064*cos(i),i*PI/8,.42);
       const feet=d.soles.map(toe),ys=feet.map(f=>f.y);
       step=max(step,max(...ys)-min(...ys));
       for(const f of feet){standing++;miss=max(miss,abs(f.dy))}
     }
     for(const rate of [15,24,30,60])for(const sign of [1,-1])for(const run of [true,false]){
       const yaw=PI*axis/32+(sign>0?0:PI),u=sin(yaw),w=cos(yaw);
       const speed=run?base.meta.speed/8:1.27;
       const a=choose(base,run?'run':'walk');a.vx=u;a.vy=w;
       let last,limbs;
       const span=run?6.1:5.68;
       for(let i=0;i<=Math.round(rate*span/speed);i++){
         const s=i*speed/rate-span*.5;
         const d=pose(a,x+u*s,z+w*s,yaw,i?1/rate:.42);
         limbs??=['Top_','Bone_','Shank_'].flatMap(n=>['ForeL','ForeR','RearL','RearR'].map(p=>d.rig.getObjectByName(n+p)));
         const feet=d.soles.map(toe);
         if(i>=3){
           for(const segment of limbs)peak=max(peak,segment.scale.y);
           if(run){
             if(feet.every(f=>f.dy>.045))air++;
             fail(feet.every(f=>f.dy>-.025),'landed below a stair '+[kind,rate,i])
           }else{
             let planted=0;
             for(let j=0;j<feet.length;j++){
               const f=feet[j],q=(d.cycle+(j%2?.5:0)+(j>=2?.19:0))%1;
               if(q>=.62)continue;
               if(kind==='ibex'||kind==='mouflon'){
                 // Both toes must fit. A centred pad alone can still put
                 // half a hoof through a vertical rock face.
                 const {mesh,pad}=d.soles[j],bb=mesh.geometry.boundingBox;
                 for(const a of [-.414,.414])for(const b of [-.43,.43]){
                   const p=pad.clone();
                   p.x+=a*(bb.max.x-bb.min.x);p.z+=b*(bb.max.z-bb.min.z);
                   mesh.localToWorld(p);rims++;
                   rimGap=max(rimGap,abs(p.y-ground(p.x,p.z)))
                 }
               }
               contacts++;miss=max(miss,abs(f.dy));planted++;
               if(q>1.27/rate/(d.pace||d.stride)+.022&&q<.59){
                 const before=last[j];drift=max(drift,hypot(f.x-before.x,f.z-before.z))
               }
             }
             fail(planted>=2,'insufficient stance '+[kind,i])
           }
         }
         last=feet
       }
     }
     rows.push({kind,id,rims,rimGap:round(rimGap),standing,contacts,grade:round(step),miss:round(miss),drift:round(drift),prints,beats,fore,rear,air,sound:round(sound),stretch:round(peak)})
   }
   return rows
 });
 console.table(rows);
 assert.equal(new Set(rows.map(r=>r.kind)).size,6);
 for(const r of rows){
   if(r.kind==='ibex'||r.kind==='mouflon')assert(r.rims===4*r.contacts&&r.rimGap<.01,JSON.stringify(r));
   assert(r.standing===64&&r.contacts>2500&&r.grade>.08,r.kind);
   assert(r.miss<.009&&r.drift<.02&&r.stretch<1.55,r.kind);
   assert(r.sound<.028&&r.beats===r.prints&&r.fore&&r.rear&&r.air,r.kind)
 }
 const slips=await ev(()=>{
   const {s,v,ground}=review,{grit,contact}=v.trackTest;
   const a={alive:true,kind:'ibex',scale:1},events=[];
   const original=MarshAudio.scree;
   const sample={stones:0,pieces:0,hits:0,low:0,near:0};
   const {height}=ground;
   MarshAudio.scree=(x,z,amount)=>events.push({x,z,amount});
   try{
     for(const fps of [12,24,60]){
       grit.clear();
       for(let i=0;i<60;i++){
         const x=-129.75+.5*(i%6),z=-246.25+.5*Math.floor(i/6);
         s.time+=1.7;s.x=x;s.z=z;
         const material=contact(a,x,z,-1.74,true,4.7);
         if(material==='stone')sample.stones++;
         const count=grit.chips.length;
         if(!count)continue;
         if(!['stone','gravel'].includes(material))throw Error('loose stones off rock');
         sample.pieces+=count;
         const h=height(x,z);
         const seen=events.length;
         for(let frame=1;frame<fps*1.35;frame++){
           grit.update(1/fps,false,()=>{},null);
           for(const bit of grit.chips){
             if(bit.y<height(bit.x,bit.z)-.0001)throw Error('chip inside a stair')
           }
         }
         if(grit.chips.length||events.length-seen>count)throw Error('stone replay');
         for(const m of events.slice(seen)){
           if(height(m.x,m.z)<h-.08)sample.low++;
           if(Math.hypot(m.x-x,m.z-z)<.01)throw Error('bounce at toe');
           if(m.amount>0&&m.amount<=1)sample.near++
         }
       }
     }
     sample.hits=events.length;
     return sample
   }finally{grit.clear();MarshAudio.scree=original}
 });
 console.log('구름 폭포 바위와 굴러간 자갈',slips);
 assert(slips.stones>30&&slips.pieces>36&&slips.low>10&&slips.hits===slips.near&&slips.hits===slips.pieces);
};
