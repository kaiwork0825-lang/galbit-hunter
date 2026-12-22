const assert=require('node:assert/strict');

// Vary scale, orientation, playback rate and distance from the water.
// Use the same posing code as the running game, including zero-time repaints.
module.exports=async function riverMeal(ev){
 const result=await ev(()=>{
   const {c,game,e,v}=review,{animals}=game;
   const {marks,bodies}=c,old=e.position.clone(),angles=e.rotation.clone(),{clock}=v.uniforms,time=clock.value;
   const save={onWild:animals.onWild,onDrop:animals.onDrop,onSplash:animals.onSplash};
   const waves=v.uniforms.impulses.value.map(p=>p.clone());
   const eye=old.clone(),seen=[],cases=[];
   const ensure=(q,msg)=>{if(!q)throw Error(msg+' '+JSON.stringify(cases.at(-1)))};
   const spawned=()=>v.scene.children.filter(o=>o.name==='수달 앞을 가르는 피라미');
   const event=(tag,x,y,z)=>{
     ensure(Marsh.wet(x*8,z*8)&&c.slopeProbe.floorY(x,z)<=0,'dry '+tag);
     if(tag==='drop')ensure(y>0,'negative droplet');
     seen.push(tag)
   };
   animals.onWild=(name,kind,x,z)=>{if(name==='nibble')event('meal',x,0,z)};
   animals.onSplash=(x,z)=>event('wave',x,0,z);
   animals.onDrop=(x,y,z)=>event('drop',x,y,z);
   const count=k=>seen.filter(q=>q===k).length;
   c.bodies=[];c.marks=[];
   const cleanup=()=>{c.marks=[];animals.update(0);ensure(!spawned().length,'orphan fish')};
   try{
     cleanup();
     for(const fps of [15,24,39,60])for(const scale of [.84,1.15])for(const face of [-1,1]){
       const a={uid:'angling'+cases.length,id:1809,kind:'otter',face,scale,x:-2405,y:-422,state:'idle',alive:true,phase:1.73,warning:0};
       const x=a.x/8,z=a.y/8;
       e.position.set(x+face*4.61,1.033,z-.85);
       e.lookAt(x,.08,z+.27);e.updateMatrixWorld();
       c.marks=[a];animals.update(0);seen.length=0;
       const root=v.scene.children.find(o=>o.name==='otter');
       const held=root.getObjectByName('Silver fry');
       const row={fps,face,scale,height:-.2,grip:false,swallow:false,plate:false,look:false};
       cases.push(row);
       for(let i=0;i<fps*5;i++){
         clock.value+=1/fps;animals.update(1/fps);
         const free=spawned()[0],p=root.userData.dart;
         const num=seen.length;
         animals.update(0);
         ensure(seen.length===num,'sound replayed');
         ensure(spawned().length<=1&&!(held.visible&&free?.visible),'duplicate');
         if(free?.visible){
            const {x,y,z}=free.position;
            ensure(Marsh.wet(8*x,8*z)&&c.slopeProbe.floorY(x,z)<=0,'fish crossed bank');
            row.height=Math.max(row.height,y);
            if(y>.055)row.look||=animals.observed(a).leap
         }
         if(!held.visible)continue;
         if(!row.grip){
            ensure(held.getWorldPosition(eye).y<0,'airborne hand-off');row.grip=true
         }
         if(animals.observed(a).fish){
            ensure(!animals.observed(a,{u:0,r:0,crop:.045}).fish,'wrong crop');
            row.plate=true
         }
         if(p>2&&held.scale.x<.34)row.swallow=true
       }
       Object.assign(row,{drops:count('drop'),waves:count('wave'),meals:count('meal')});
       ensure(row.height>.128&&row.height<.154&&row.grip&&row.plate&&row.look,'no leap or grip');
       ensure(row.swallow&&!held.visible&&!spawned()[0]?.visible&&row.meals===1&&row.drops===3&&row.waves>=3,'incomplete');
       ensure(a.x===-2405&&a.y===-422&&a.state==='idle'&&a.alive,'census changed');
       cleanup()
     }
     for(const stop of ['alert','bank','pause','body','stream']){
       const a={uid:'startle',kind:'otter',face:-1,x:-2405,y:-422,state:'idle',phase:.1,alive:true,warning:0};
       e.position.set(-304,1,-53);
       c.marks=[a];animals.update(0);
       const root=v.scene.children.find(o=>o.name==='otter');
       for(let n=0;n<150&&!spawned().some(f=>f.visible);n++)animals.update(.024);
       ensure(spawned().some(f=>f.visible),'never found a fish');
       if(stop==='alert')a.warning=2;
       if(stop==='bank')Object.assign(a,{x:-2392,y:-29});
       if(stop==='body'){a.alive=false;c.bodies=[{...a,fall:.6}]}
       if(stop==='stream')e.position.y=3,e.position.x=0;
       seen.length=0;
       for(let i=0;i<11;i++)animals.update(stop==='pause'&&i===0?3:.05);
       ensure(!spawned().some(o=>o.visible)&&!root.getObjectByName('Silver fry').visible&&!count('meal'),'interrupted '+stop);
       if(stop==='pause'){
         for(let n=0;n<9;n++)animals.update(.05);
         ensure(!spawned().some(o=>o.visible),'another fry appeared in the first second');
         for(let n=0;n<26&&!spawned().some(f=>f.visible);n++)animals.update(.05);
         ensure(spawned().some(f=>f.visible),'fishing never resumes after the pause')
       }
       c.bodies=[];cleanup()
     }
   }finally{
     e.position.copy(old);e.rotation.copy(angles);e.updateMatrixWorld();
     c.bodies=bodies;c.marks=marks;Object.assign(animals,save);
     clock.value=time;waves.forEach((p,i)=>v.uniforms.impulses.value[i].copy(p));
     animals.update(0)
   }
   return [cases.length,Math.min(...cases.map(x=>x.height)),Math.max(...cases.map(x=>x.height)),cases.reduce((n,x)=>n+x.drops,0)]
 });
 assert.equal(result[0],16);
 console.log('여울강 · 15~60fps, 양쪽 진입, 수면 아래 입질, 흔들리는 꼬리, 낙수, 시야와 사진 경계, 경계·뭍·정지·회수·퇴장',result)
}
