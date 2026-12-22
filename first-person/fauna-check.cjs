// Drive the actual rigs in isolation. Substitute the output callbacks only,
// so the animals still have to produce contacts and locate them in the world.
module.exports=async function faunaCheck(ev){
 const result=await ev(()=>{
   const {c,v,e,game}=review,{animals}=game,{clock,impulses}=v.uniforms;
   const marks=c.marks,bodies=c.bodies,eye=e.position.clone(),time=clock.value;
   const waves=impulses.value.map(p=>p.clone()),audio={};
   const totals={wild:0,paw:0,hoof:0,forage:0,wade:0};
   const deer=['deer','waterdeer','moose','reindeer','mouflon','ibex'];
   const birds=['crane','duck','swan','pheasant'];
   // Dry feeding, then a single alarm. Crocodiles are quiet on land.
   const expected={
     rabbit:['nibble','snuffle'],snowhare:['nibble','snuffle'],fox:['snuffle','bark'],
     boar:['root','grunt'],badger:['root','snuffle'],otter:['nibble','snuffle'],
     beaver:['nibble','snuffle'],raccoon:['root','snuffle'],squirrel:['nibble','snuffle'],
     wolf:['snuffle','bark'],bear:['root','grunt'],buffalo:['nibble','grunt'],
     lynx:['snuffle','snuffle'],leopard:['snuffle','snuffle'],tiger:['snuffle','snuffle'],croc:[]
   };
   for(const k of deer)expected[k]=['pluck','sniff'];
   for(const k of birds)expected[k]=['peck','call'];
   let a,stage,rig;
   const events=[];
   function check(ok,why){
     if(!ok)throw Error([a?.kind,stage,why,events.join(',')].join(' '));
   }
   const count=name=>events.filter(k=>k===name).length;
   function advance(n,dx=0){
     for(let i=0;i<n;i++){
       a.x+=dx;clock.value+=.05;animals.update(.05)
     }
     rig.traverse(o=>check(o.matrixWorld.elements.every(Number.isFinite),'invalid pose '+o.name));
     const prior=events.length;
     animals.update(0);
     check(events.length===prior,'event replayed on redraw')
   }
   function act(state,n,extra={},dx=0){
     stage=state;events.length=0;
     Object.assign(a,{state,activity:state,flight:0,vx:Math.sign(dx),vy:0},extra);
     advance(n,dx)
   }
   try{
     c.marks=[];c.bodies=[];
     for(const key of Object.keys(totals)){
       const play=MarshAudio[key];
       check(typeof play==='function','missing '+key);
       audio[key]=play;
       MarshAudio[key]=(...args)=>{
         const offset=key==='wild'?2:key==='paw'||key==='forage'?1:0;
         const x=args[offset],z=args[offset+1];
         check(Math.hypot(x-a.x/8,z-a.y/8)<5,'misplaced '+key);
         if(key==='wild'||key==='paw')check(args[offset-1]===a.kind,'wrong species');
         events.push(key==='wild'||key==='forage'?args[0]:key);
         totals[key]++
       }
     }
     for(const [kind,[meal,alarm]] of Object.entries(expected)){
       const bird=birds.includes(kind),stag=deer.includes(kind);
       const contact=stag||kind==='buffalo'?'hoof':'paw';
       e.position.set(244/8,1.61,509/8);
       a={kind,uid:'test.'+kind,alive:true,x:244,y:480,face:1,scale:1,bare:false,
         flight:0,phase:0,warning:0,state:'idle',activity:'rest'};
       stage='create';events.length=0;
       c.bodies.length=0;c.marks[0]=a;animals.update(0);
       rig=v.scene.children.find(o=>o.name===kind&&o.isGroup);
       check(rig&&rig.visible,'missing animal');
       const head=rig.getObjectByName(stag?'Poll':bird?'BillTip':'Nose')||rig.getObjectByName('Skull');
       check(head,'missing head');
       const start=head.matrixWorld.clone();
       act('idle',62,{activity:'rest'});
       check(!start.equals(head.matrixWorld),'no resting movement');
       check(bird?count('preen')===1:!events.length,'rest');
       act('graze',104,{activity:'forage'});
       check(meal?count(meal)>0:!events.length,'missing meal');
       act('alert',25);
       check(alarm?count(alarm)===1:!events.length,'alarm count');
       if(kind==='duck')check(events.length===1,'overlapping alarm');
       if(kind==='crane'){
         const bill=rig.getObjectByName('Mandible'),eye=rig.getObjectByName('Head');
         act('graze',52);
         const rest=eye.matrixWorld.clone();
         act('alert',7);
         check(!count('call')&&bill.rotation.x<.05&&!eye.matrixWorld.equals(rest),'watch without repeating the alarm');
         act('graze',242);
         act('alert',7);
         check(count('call')===1&&bill.rotation.x>.11,'new alarm after a full stretch of quiet');
         advance(12);check(Math.abs(bill.rotation.x)<.003,'bill closes after an alarm')
       }
       act('graze',44,{activity:'drink'});
       check(events.every(k=>bird&&k==='peck'||k==='wade'),'food sound while drinking');
       act('walk',48,{},.4);
       check(count(contact)>=2,'missing steps');
       act('idle',12);
       check(!events.length,'sound after stopping');
       if(bird){
         act('fly',40,{flight:12},.4);
         check(count('wing')>=2&&events.every(k=>k==='wing'),'airborne footfall or no wingbeat');
         check(rig.getObjectByName('Wing1')?.visible,'wings still folded')
       }
       // Place the beak, tail or snout over the centre of the southern
       // pool. No walking inputs here, so footsteps cannot fake the splash.
       if(['crane','swan','duck','otter','beaver','croc'].includes(kind)){
         e.position.set(351/8,1.61,462/8);
         act('idle',18,{x:351,y:436});
         act(kind==='beaver'?'alert':kind==='croc'?'submerged':'graze',100);
         check(count('wade')>=1,'missing water contact');
         if(kind==='beaver'||kind==='croc')check(count('wade')===1,'repeated splash');
         const wake=v.uniforms.swimmers.value[0];
         act('walk',24,{},.26);
         if(kind==='crane')check(!wake.z&&!wake.w,'wader leaves a swimming wake');
         else if(kind==='croc'){
           const bow=v.uniforms.riverLanes.value[0];
           check(bow.w>.12&&Math.sin(bow.z)>.91&&bow.x>a.x/8,'wake must follow the advancing snout');
           check(!wake.z&&!wake.w,'no second wake from the tail');
         }else check(wake.z<-.15&&Math.abs(wake.w)<.001,'wake must trail the swimmer');
         act('idle',54);
         if(kind==='crane'){
           const drive=animals.onDrive,marks=[];
           animals.onDrive=(x,z,k,dx,dz)=>marks.push([x,z,k,dx,dz]);
           try{
             const one=rig.getObjectByName('Hock-1'),two=rig.getObjectByName('Hock1');
             for(let i=1;i<=26;i++){
               const remaining=26-i;
               act('fly',1,{flight:Math.min(15,1.27*i,1.27*remaining),velocity:7,goal:{x:a.x+(remaining+1)*.35,y:a.y}},.35);
               if(i===2)check(one.rotation.x<two.rotation.x-.44,'legs push together');
               if(i===13){
                 check(marks.length===2&&marks.every(q=>q[2]>.5&&q[3]>.5),'push off the surface');
                 check(Math.hypot(marks[0][0]-marks[1][0],marks[0][1]-marks[1][1])>.09,'same toe twice');
                 check(!one.rotation.x&&!two.rotation.x,'hocks fail to straighten')
               }
             }
             act('idle',12);
             check(marks.length===4&&marks[2][2]<marks[0][2],'quiet landing');
             act('idle',3,{x:244,y:480});act('fly',4,{flight:12},.4);
             check(marks.length===4,'splash over dry ground')
           }finally{animals.onDrive=drive}
         }
         check(!wake.z&&!wake.w&&v.uniforms.riverLanes.value.every(p=>p.w===0),'wake remains after stopping')
       }
       c.marks.length=0;c.bodies[0]=a;a.alive=false;
       act('walk',12,{fall:1,vx:1});
       check(!events.length,'stale movement signal after fall');
       const fallen=head.matrixWorld.clone();
       act('alert',16);
       check(!events.length&&fallen.equals(head.matrixWorld),'fallen animal still active');
       c.bodies.length=0;animals.update(0);
       check(!rig.parent,'rig not released')
     }
     check(Object.keys(expected).length===26&&Object.values(totals).every(n=>n>0),'coverage');
     return {species:Object.keys(expected).length,...totals}
   }finally{
     c.marks=marks;c.bodies=bodies;e.position.copy(eye);
     clock.value=time;impulses.value.forEach((p,i)=>p.copy(waves[i]));
     Object.assign(MarshAudio,audio);animals.update(0)
   }
 });
 // Exercise the real audio closure separately. A motion callback can be
 // correct even if a missing dependency breaks synthesis on the first call.
 const voices=await ev(async()=>{
   const {hero}=review.c,x=hero.x/8,z=hero.y/8;
   const start=AudioBufferSourceNode.prototype.start,found=[];
   const animals=['crane','swan','duck','pheasant','fox','wolf','boar','buffalo','bear'];
   let target;
   AudioBufferSourceNode.prototype.start=function(...args){
     const b=this.buffer;
     if(target&&b&&[20000,24000].includes(b.sampleRate)&&!this.loop&&b.duration<1){
       const duck=target==='duck';
       if(duck&&b.sampleRate!==20000)throw Error('old duck call over recording');
       let peak=0;
       for(const value of b.getChannelData(0))peak=Math.max(peak,Math.abs(value));
       if(!(peak>.1&&peak<1.3))throw Error('invalid voice '+target);
       found.push(target)
     }
     return start.apply(this,args)
   };
   try{
     await new Promise(r=>setTimeout(r,620));
     for(const [i,kind] of animals.entries()){
       const cue=i<4?'call':i<6?'bark':'grunt';
       target=kind;
       MarshAudio.wild(cue,kind,x+1,z-88);
       MarshAudio.wild(cue,kind,x+1,z-3);
       MarshAudio.wild(cue,kind,x+1,z-3);
       target=null;
       await new Promise(r=>setTimeout(r,610))
     }
   }finally{AudioBufferSourceNode.prototype.start=start}
   if(found.join()!==animals.join())throw Error('voice mix '+found.join());
   return found.length
 });
 result.voices=voices;
 console.log('동물별 휴식 · 먹이 · 경계 · 보행 · 비행 · 물 접촉 · 사후 정지',result)
}
