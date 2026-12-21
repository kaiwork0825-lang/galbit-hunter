const assert=require('node:assert/strict');
module.exports=async function atTheBank(ev){
 const observations=await ev(()=>{
   const {c,e,v,game}=review,animals=game.animals;
   const {marks,bodies}=c,eye=e.position.clone(),{onSip,onDrop,onForage}=animals;
   const cases=[
     ['deer',14.849,-155.493,1],['reindeer',118.445,-393.496,.95],
     ['waterdeer',-299.595,-46.14,.95],['ibex',263.789,-427.741,1],
     ['moose',59.24,-437.484,1],['mouflon',-309.128,-309.607,1],
     ['ibex',445.326,-249.748,.95],['moose',64.443,-345.345,.95]
   ];
   const list=[],p=c.slopeProbe;
   c.bodies=[];c.marks=[];
   animals.onForage=()=>{};
   try{
     for(const [i,[kind,x,z,k]] of cases.entries()){
       const h={kind,uid:'sip'+i,alive:true,x:x*8,y:z*8,face:1,scale:k,bare:false,
         flight:0,phase:.413,warning:0,state:'idle',activity:'rest'};
       const events=[],drips=[];
       let tick=0;
       const fps=[30,17,48][i%3];
       e.position.set(x,1.57,z+3);
       animals.onSip=(x,z,index)=>{
          if(p.bank(x,z)>=0||p.floorY(x,z)>0||p.height(x,z)>0)throw Error('dry ripple '+kind);
          if(index!==events.length)throw Error('repeated sip '+kind);
          events.push(tick)
       };
       animals.onDrop=(x,y,z)=>drips.push([tick,y]);
       c.marks[0]=h;animals.update(0);
       const rig=v.scene.children.find(o=>o.isGroup&&o.name===kind),head=rig.getObjectByName('Poll'),lip=eye.clone();
       const at=[h.x,h.y];
       const pose=(frames)=>{
         for(let n=0;n<frames;n++){
            tick++;animals.update(1/fps);
            const count=events.length+drips.length;animals.update(0);
            if(count!==events.length+drips.length)throw Error('duplicated callback on paint');
            lip.set(0,-5.84,13.17).applyMatrix4(head.matrixWorld);
            if(!Number.isFinite(lip.y))throw Error('invalid jaw')
         }
       };
       h.state='graze';h.activity='drink';pose(fps*7);
       const y=lip.y,count=events.length;
       h.state='alert';h.activity='alert';pose(fps);
       if(at[0]!==h.x||at[1]!==h.y||count!==events.length||lip.y<.44)throw Error('lost alarm or anchor '+JSON.stringify([i,kind,at,h.x,h.y,count,events,lip.toArray(),rig.position.toArray()]));
       if(drips.some(([t,y])=>!(y>.049&&t>fps*7)))throw Error('droplet before release');
       const dry={...h,x:244,y:480,uid:'dry'+i,state:'graze',activity:'drink'};
       c.marks[0]=dry;e.position.set(244/8,1.6,509/8);
       for(let j=0;j<106;j++)animals.update(.04);
       if(events.length!==count)throw Error('drinking away from water');
       list.push([kind,y,count,drips.length])
     }
   }finally{
     c.marks=marks;c.bodies=bodies;e.position.copy(eye);
     Object.assign(animals,{onSip,onDrop,onForage});animals.update(0)
   }
   return list
 });
 for(const [kind,y,n,d] of observations){
    assert(y>-.015&&y<.021&&n>=3&&n<=9&&d===2,JSON.stringify([kind,y,n,d]))
 }
 console.log('여섯 종 · 수면 접촉과 들숨, 메마른 땅에서 억제, 경계할 때 물방울',observations.length)
}
