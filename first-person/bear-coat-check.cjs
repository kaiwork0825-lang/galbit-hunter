const assert=require('node:assert/strict');

// Inspect the actual cached meshes. A uniform scale alone cannot pass
// the shoulder, silhouette, forearm and ground contact checks together.
module.exports=async function bearCoats({ev,key,step}){
 await ev(()=>{TrailPlan.newSeed=()=>917});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.12);
 const rows=await ev(()=>{
   const {v,c,game,ground}=review;
   const {abs,max,min}=Math,actors=game.animals,eye=v.eye.position,p=eye.clone();
   const check=(ok,desc)=>{if(!ok)throw Error(desc)};
   const mm=x=>Math.round(x*1000);
   c.runSeed=917;c.frontier.permit=7;c.roaming.settle();
   const saved=JSON.stringify(c.roaming.snapshot());
   const floor=ground.height(405,-241),rows=[];
   const low=mesh=>{
     const pos=mesh.geometry.attributes.position;
     let y=Infinity;
     for(let i=0;i<pos.count;i++){
       p.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld);
       y=min(y,p.y-floor)
     }
     return y
   };
   c.bodies=[];c.hero.x=405*8;c.hero.y=-233.8*8;
   const cache=new Map();
   for(const side of [-1,1])for(const id of [5121,2619,5021]){
     check(c.roaming.restore(JSON.parse(saved)),'census restore');
     c.marks=c.roaming.animals;
     const a=c.marks.find(o=>o.id===id);
     Object.assign(a,{x:3240,y:-1928,face:1,vx:0,vy:0,state:'idle',alive:true,pursuit:null,activity:'idle',phase:.63});
     c.marks=[a];eye.set(405,floor+1.63,-233.8);
     actors.update(.43);
     const d=actors.ridgeStag(a),get=name=>d.rig.getObjectByName(name);
     d.yaw=0;actors.update(.34);
     const trunk=get('Flank'),pos=trunk.geometry.attributes.position;
     check(d.body.includes(trunk)&&d.soles.length===4,'missing body, paw or sight mesh');
     check(!cache.has(id)||cache.get(id)===trunk.geometry,'rebuilt coat on restore');
     cache.set(id,trunk.geometry);
     let front=0,hip=0,shoulder=0,rump=0;
     for(let i=0;i<pos.count;i++){
       p.fromBufferAttribute(pos,i);
       if(p.z>4)shoulder=max(shoulder,p.y);
       if(p.z>5&&p.z<15)front=max(front,p.x);
       if(p.z<-4){hip=max(hip,p.x);rump=max(rump,p.y)}
     }
     const arm=get('Hip-1/1').getObjectByName('Thigh').geometry;
     arm.computeBoundingBox();
     const width=arm.boundingBox.max.x-arm.boundingBox.min.x;
     a.pursuit={stage:'challenge',t:1.26};a.state='guard';
     for(let i=0;i<4;i++)actors.update(.095);
     const height=d.zones.head.getWorldPosition(p).y-floor;
     check(d.rig.userData.reared>.9,'did not stand up');
     // The corpse record shares the original identity and stature.
     const body={uid:a.uid,kind:a.kind,coat:a.coat,face:1,x:a.x,y:a.y,scale:a.scale,fall:0};
     c.bodies=[body];c.marks=[];eye.x+=4*side;
     for(let i=0;i<=24;i++){body.fall=i/24;actors.update(1/30)}
     check(d.dead&&d.side===side&&actors.ridgeStag(body)===d,'lost identity during fall');
     const flank=low(trunk),cheek=low(get('Face'));
     const pads=d.soles.map(f=>low(f.mesh)).sort((a,b)=>a-b);
     const rest=[flank,cheek,pads[0],pads[1]].map(mm);
     check(abs(flank)<.025&&abs(cheek)<.042&&pads[0]>-.044&&pads[1]<.048,'gap '+[id,...rest]);
     actors.update(.1);check(abs(low(trunk)-flank)<.0001,'body drifts after landing');
     rows.push({id,side,kg:a.mass,rise:shoulder-rump,front,hip,width,body:mm(2*front*d.k),height:mm(height),rest});
     c.bodies=[]
   }
   return rows
 });
 assert.equal(rows.length,6);
 const [small,medium,large]=rows;
 for(const key of ['kg','rise','front','hip','body','height']){
   assert(small[key]<medium[key]&&medium[key]<large[key],key)
 }
 assert(large.width>small.width&&large.height>2700&&large.body>small.body*1.33);
 console.log('세 체형의 어깨와 앞다리, 기립 높이, 양옆으로 누운 가슴·얼굴·발의 지면 간격(mm)',rows)
};
