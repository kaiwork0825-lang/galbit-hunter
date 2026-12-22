const assert=require('node:assert/strict');

// Sample the finished meshes. Do not use the animation targets to
// decide whether the visible sole is planted.
module.exports=async function paws({ev,key,step}){
 await ev(()=>{TrailPlan.newSeed=()=>917});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.12);
 const data=await ev(()=>{
   const {v,c,game,ground}=review;
   const {sin,cos,abs,hypot,max,min,PI}=Math;
   const {height,deck,bridgeY}=ground;
   const eye=v.eye.position;
   c.runSeed=917;c.frontier.permit=7;c.roaming.settle();
   const species=['bear','wolf','lynx','leopard','tiger','buffalo','boar','badger','fox'];
   const subjects=c.marks.filter(a=>species.includes(a.kind)&&!a.storyAnimal);
   c.bodies=[];
   function stage(animal,state='idle'){
     const a={...animal,alive:true,state,activity:'idle',warning:0,pursuit:null,phase:.52,flight:0,vx:0,vy:0};
     c.marks=[a];
     return a
   }
   function place(a,x,z,yaw,dt){
     a.x=x*8;a.y=z*8;eye.set(x,2,z+3);
     let d=game.animals.ridgeStag(a);
     if(d?.a!==a){game.animals.update(dt);d=game.animals.ridgeStag(a)}
     d.yaw=yaw;game.animals.update(dt);
     return d
   }
   function contact(d){
     const paws=[];
     for(const e of [1,-1])for(const s of [1,-1]){
       const leg=d.rig.getObjectByName('Hip'+s+'/'+e)||d.rig.getObjectByName('Leg'+s+'/'+e);
       const p=leg.getObjectByName('Paw');
       const b=p.geometry.boundingBox,centre=b.getCenter(eye.clone());
       centre.y=b.min.y;
       const {x,y,z}=p.localToWorld(centre);
       const soil=deck(x,z)?max(height(x,z),bridgeY):max(0,height(x,z));
       paws.push({x,y,z,e,s,soil,miss:abs(y-soil)})
     }
     return paws
   }
   const samples=Object.fromEntries(species.map(k=>[k,{count:0,miss:0,peak:0,grade:0}]));
   for(const subject of subjects){
     const a=stage(subject),row=samples[a.kind];
     for(let j=0;j<8;j++){
       const x=subject.x/8+.631*sin(j*PI*1.68),z=subject.y/8-.815*cos(j*PI*.648);
       if(height(x,z)<.24)continue;
       // Use the same terrain and tree clearance as initial placement.
       const seat={kind:a.kind,scale:a.scale,x:x*8,y:z*8,alive:true};
       if(['fox','boar','badger'].includes(a.kind))c.grovePaths.stand(seat,()=>true);
       const d=place(a,seat.x/8,seat.y/8,j*.7738,.4);
       const paws=contact(d),h=paws.map(p=>p.soil);
       row.grade=max(row.grade,max(...h)-min(...h));
       for(const p of paws){
         row.miss+=p.miss;row.peak=max(row.peak,p.miss);row.count++
       }
     }
   }
   const round=n=>Math.round(10000*n)/10000;
   for(const row of Object.values(samples)){
     row.miss=round(row.miss/row.count);row.grade=round(row.grade);row.peak=round(row.peak)
   }
   const paths=[[5121,2.5,1.47],[5003,.36,1.25],[5113,2.09,2.12],[5806,5.89,1.14],
     [2607,.06,1.55],[3459,2.78,1.9],[5021,3.41,1.41],[5819,-.14,1.6],[5812,.02,2.78],[6607,.84,1.32]];
   // At these two sizes the same uphill forepaw just clears the
   // corner of a maple ridge and lands on the next voxel.
   paths.push([5806,5.89,1.14,1.171],[5806,5.89,1.14,1.23]);
   const walking={load:0,miss:0,skid:0,maxError:0,highStep:0,pitch:0,routes:0};
   for(const [id,az,speed,size] of paths){
     const a=stage(subjects.find(o=>o.id===id),'walk');
     if(size)a.scale=size;
     const x=a.x/8,z=a.y/8,dx=sin(az),dz=cos(az),dt=1/45;
     a.vx=dx;a.vy=dz;walking.routes++;
     let previous;
     for(let j=0;j<314;j++){
       const u=(j-158)*dt*speed;
       const d=place(a,x+u*dx,z+u*dz,az,dt),now=contact(d);
       if(j>30&&height(d.x,d.z)>.29){
         walking.pitch=max(walking.pitch,abs(d.rig.getObjectByName('Spine').rotation.x));
         for(let i=0;i<4;i++){
           const p=now[i],q=previous[i];
           if(abs(p.y-q.y)>walking.highStep){
             walking.highStep=abs(p.y-q.y);
             walking.stepAt=[id,j,i,round(a.scale),round(x),round(z),round(d.cycle%1),
               round(q.y),round(p.y),round(q.soil),round(p.soil),round(d.pace)]
           }
           const phase=(d.cycle+(p.s>0?.5:0)+(p.e<0?.19:0))%1;
           if(phase<.047||phase>.58)continue;
           walking.load++;walking.miss+=p.miss;
           walking.maxError=max(walking.maxError,p.miss);
           walking.skid=max(walking.skid,hypot(p.x-q.x,p.z-q.z))
         }
       }
       previous=now
     }
   }
   walking.miss/=walking.load;
   for(const k in walking)if(typeof walking[k]==='number')walking[k]=round(walking[k]);
   // The two bears filmed from the hunter's camera, at the same range.
   const pairs=[],flat=[];
   // Height above the two hind pads works on either hill. Compare
   // the length of the rise only on a common horizontal surface.
   for(const level of [false,true])
   for(const [id,angle] of [[5121,6],[5021,13]]){
     const a=stage(subjects.find(o=>o.id===id),'alert');
     const yaw=level?0:angle*PI/9,x=level?265/8:a.x/8,z=level?221/8:a.y/8;
     Object.assign(c.hero,{x:(x+sin(yaw)*9.5)*8,y:(z+cos(yaw)*9.5)*8});
     a.pursuit={stage:'challenge',t:0};
     const rear={id,kg:a.mass,ankle:0,height:0,lift:0};
     for(let i=0;i<80;i++){
       a.pursuit.t=i/24;
       const d=place(a,x,z,yaw,1/24);
       const pads=contact(d);
       if(level&&pads.some(p=>abs(p.soil-.63)>.001))throw Error('uneven calibration site');
       if(i===5)rear.start=d.zones.head.getWorldPosition(eye.clone()).y;
       if(i===40){
         const h=d.zones.head.getWorldPosition(eye.clone()).y;
         rear.height=round(h-(pads[2].soil+pads[3].soil)/2);
         rear.lift=round(h-rear.start);
         delete rear.start
       }
       if(i>=25&&i<55){
         rear.ankle=max(rear.ankle,pads[2].miss,pads[3].miss);
         if(min(pads[0].miss,pads[1].miss)<.525)throw Error('front paws clamped to snow '+id)
       }
       if(i===79)rear.landed=round(max(...pads.map(p=>p.miss)))
     }
     rear.ankle=round(rear.ankle);(level?flat:pairs).push(rear)
   }
   // The guard must pivot on planted pads. Measure the visible centres
   // and compare every landing with the two field callbacks, even if a
   // frame passes the exact instant that divides one stride from the next.
   const turns={samples:0,atRest:0,maxSlide:0,falls:0,clock:{}};
   const oldPlant=game.animals.onPlant,oldPaw=game.animals.onPaw;
   try{
     for(const fps of [60,30,24,15])for(const id of [5021,5121,2619,3459,2630,2606])
     for(const hill of [false,true])for(const side of [-1,1]){
       const a=stage(subjects.find(o=>o.id===id),'alert'),dt=1/fps;
       a.activity='stalk';
       const x=hill?a.x/8:265/8,z=hill?a.y/8:221/8;
       const yaw=side<0?PI/2:0,want=yaw+side*3.131;
       Object.assign(c.hero,{x:8*(x+9.5*sin(want)),y:8*(z+9.5*cos(want))});
       const d=place(a,x,z,yaw,dt),marks=[],sounds=[],drag=[0,0,0,0];
       let last=contact(d),pair=0,lastStep=0,lift=0;
       game.animals.onPlant=(actor,u,v,q,right)=>{if(actor===a)marks.push([u,v,right]);return 'snow'};
       game.animals.onPaw=(kind,u,v,speed,len,soil)=>sounds.push([u,v,soil]);
       a.pursuit={stage:'guard',t:0};
       for(let i=0;i<3*fps;i++){
         const n=marks.length;
         a.pursuit.t=i*dt;game.animals.update(dt);
         const feet=contact(d);
         const on=feet.filter(p=>p.miss<.035);
         if(on.length<2)throw Error('no support '+[id,fps,i,side]);
         if(on.length===2&&on[0].s!==on[1].s&&on[0].e!==on[1].e)pair++;
         for(let j=0;j<4;j++){
           const p=feet[j],q=last[j];
           lift=max(lift,p.miss);
           if(p.miss<.035&&q.miss<.035)drag[j]+=hypot(p.x-q.x,p.z-q.z);
           if(p.y<p.soil-.015)throw Error('below stair '+[id,i,side,fps,p.y-p.soil])
         }
         if(n!==marks.length){
           const [u,v,right]=marks[n],noise=sounds[n],toe=feet[right?1:0];
           if(!noise||noise[0]!==u||noise[1]!==v||noise[2]!=='snow'||
              hypot(toe.x-u,toe.z-v)>.001||toe.miss>.021)throw Error('late paw '+[id,i,fps,right,toe.miss]);
           lastStep=i*dt
         }
         last=feet
       }
       if(pair<.46*fps||lift<.088||marks.length!==10||sounds.length!==10||
          a.x!==x*8||a.y!==z*8||abs(d.yaw-want)>.002)throw Error('guard '+[fps,id,pair,lift,marks.length,sounds.length,d.yaw,want]);
       turns.samples++;turns.falls+=sounds.length;
       turns.maxSlide=max(turns.maxSlide,...drag);
       if(!hill)turns.atRest=max(turns.atRest,...drag);
       if(!hill&&fps===60)turns.clock[id]=round(lastStep);
       // Step sideways during the display. The neck can still follow,
       // while the planted feet and hips must not swivel in place.
       a.pursuit={stage:'challenge',t:1};
       c.hero.x=a.x-68;c.hero.y=a.y;
       for(let i=0;i<fps;i++){game.animals.update(dt);a.pursuit.t+=dt}
       if(abs(d.yaw-want)>.002||marks.length!==10)throw Error('sliding through display '+id)
     }
   }finally{game.animals.onPlant=oldPlant;game.animals.onPaw=oldPaw}
   turns.maxSlide=round(turns.maxSlide);turns.atRest=round(turns.atRest);
   // Test visible pads, not the nominal phase. Some frames cross a
   // ledge with both toes clear, in which case there is no thump.
   const bound={routes:0,beats:0,pads:0,peak:0,mean:0,suspensions:0};
   try{
     const routes=[[2601,1.7,8.5],[2620,3.4,5.5],[2627,.31,7.4],
       [2632,1.05,5.5],[3401,.615,8.5],[3430,4.755,7.4]];
     for(const fps of [15,24,45,60])for(const [id,az,speed] of routes){
       const a=stage(subjects.find(s=>s.id===id),'run'),dt=1/fps;
       const x=a.x/8,z=a.y/8;
       a.vx=sin(az);a.vy=cos(az);
       let last=-1,heard,track,count=0;
       game.animals.onPlant=(_,x,z)=>{track={x,z};return 'grass'};
       game.animals.onPaw=(kind,x,z,speed,len,soil)=>{heard={x,z,soil}};
       for(let j=0;j<fps*2;j++){
         heard=track=null;
         const f=(j*dt-1)*speed;
         const d=place(a,x+f*a.vx,z+f*a.vy,az,dt);
         if(!d.pawRun||d.pawRun.weight<.48){last=-1;continue}
         const feet=contact(d),beat=Math.floor(d.pawRun.phase*2);
         if(feet.every(p=>p.miss>.019))bound.suspensions++;
         if(!!track!==!!heard)throw Error('unpaired step '+[id,fps,j]);
         if(heard){
           const p=feet.find(f=>hypot(f.x-heard.x,f.z-heard.z)<.0001);
           if(!p||heard.x!==track.x||heard.z!==track.z||heard.soil!=='grass'||
             last===beat||p.miss>.0261)throw Error('footfall '+[id,fps,j,p?.miss]);
           last=beat;count++;bound.beats++;bound.peak=max(bound.peak,p.miss)
         }
         if(j>fps*.41&&height(d.x,d.z)>.29)for(const p of feet){
           const u=(d.pawRun.phase+2-(p.e>0?.5:0)-(p.e*p.s<0?.079:0))%1;
           if(u>.067&&u<d.pawRun.hold){bound.pads++;bound.mean+=p.miss}
         }
       }
       if(count<5)throw Error('quiet path '+[id,fps,count]);
       bound.routes++
     }
   }finally{game.animals.onPlant=oldPlant;game.animals.onPaw=oldPaw}
   bound.mean=round(bound.mean/bound.pads);bound.peak=round(bound.peak);
   // This bank rises a metre within a single cell. A small animal
   // must stand on one side and turn along it, in either direction.
   const bank={seats:0,routes:0,peak:0},good=()=>true;
   for(const kind of ['badger','fox','boar'])for(const scale of [.91,1.14]){
     const a=stage(subjects.find(s=>s.kind===kind));
     Object.assign(a,{scale,x:229.486*8,y:43.482*8});
     if(!c.grovePaths.stand(a,good)||a.x>229.5*8)throw Error('resting across bank '+kind);
     for(let i=0;i<8;i++){
       const d=place(a,a.x/8,a.y/8,i*PI/4,.4);
       bank.peak=max(bank.peak,...contact(d).map(p=>p.miss));
       bank.seats++
     }
     for(const side of [-1,1]){
       a.x=(229.5-2.01*side)*8;a.y=43.48*8;
       a.goal={x:(229.5+2.5*side)*8,y:43.5*8};
       for(let n=0;n<9;n++){
         const pt=c.grovePaths.toward(a,good);
         if(!pt||(pt.x/8-229.5)*side>=0)throw Error('crossed ledge '+kind);
         a.x=pt.x;a.y=pt.y;
         if(pt.last){bank.routes++;break}
       }
     }
   }
   bank.peak=round(bank.peak);
   return {samples,walking,pairs,flat,turns,bound,bank}
 });
 console.log('고개를 들고 선 동물과 접지 오차(m)',data);
 for(const [species,row] of Object.entries(data.samples)){
   assert(row.count>=100&&row.grade>(species==='badger'?.17:.18)&&row.miss<.008&&row.peak<.064,species+' '+JSON.stringify(row))
 }
 assert(data.bank.seats===48&&data.bank.routes===12&&data.bank.peak<.062,JSON.stringify(data.bank));
 const g=data.bound;
 assert(g.routes===24&&g.beats>186&&g.pads>360&&g.mean<.013&&g.suspensions>35,JSON.stringify(g));
 const w=data.walking;
 assert(w.load>5340&&w.routes===12&&w.miss<.009&&w.skid<.003&&w.highStep<.185&&w.pitch>.495&&w.maxError<.061,JSON.stringify(w));
 const t=data.turns;
 assert(t.samples===96&&t.falls===960&&t.atRest<.01&&t.maxSlide<.08&&
   t.clock[5021]>t.clock[5121]&&t.clock[5121]>t.clock[3459],JSON.stringify(t));
 const [small,big]=data.pairs;
 assert(big.kg>small.kg&&big.height>small.height+.53&&data.flat[1].lift>data.flat[0].lift+.18);
 for(const b of [...data.pairs,...data.flat])assert(b.ankle<.015&&b.lift>.68&&b.landed<.036,JSON.stringify(b))
};
