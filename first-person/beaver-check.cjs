// The underside of the blade and the centre of the ripple meet on one
// frame. Sweep direction, animal size, update rate and distance from bank.
module.exports=async function checkBeaver({ev}){
 const stats=await ev(()=>{
   const {v,game,ground,c,e}=review,{animals}=game;
   const {clock,impulses}=v.uniforms,waves=impulses.value.map(p=>p.clone());
   const save={marks:c.marks,bodies:c.bodies},eye=e.position.clone(),time=clock.value;
   const old=animals.onSplash,wild=animals.onWild,paw=animals.onPaw;
   const stats={strikes:0,wet:0,bank:0,turns:0,maxError:0,maxTip:0,low:10,high:0};
   const lake=(x,z)=>ground.wet(x,z)&&ground.floorY(x,z)<=0&&ground.height(x,z)<=0;
   let a,rig,tail,frame,count,who,id=0,redraw;
   const check=(ok,why)=>{if(!ok)throw Error(why+' · '+who+' · '+frame)};
   const at=(x=0,y=-1,z=-17)=>eye.clone().set(x,y,z).applyMatrix4(tail.matrixWorld);
   function one(dt,advance=0){
     frame++;
     if(advance){
       a.x+=advance*a.vx;a.y+=advance*a.vy
     }
     const n=count;
     clock.value+=dt;animals.update(dt);
     if(count>n){
       const before=at();redraw=true;animals.update(0);redraw=false;
       check(before.distanceTo(at())<.00004,'pose changed on repaint')
     }
   }
   function create(scale,face,phase,x=351/8,z=436/8){
     a={kind:'beaver',uid:'paddle.'+(++id),alive:true,scale,face,phase,x:x*8,y:z*8,
       state:'idle',activity:'rest',warning:0,vx:0,vy:0,flight:0};
     count=frame=0;c.marks=[a];c.bodies=[];
     e.position.set(x,1.51,z+4);
     animals.update(0);
     rig=v.scene.children.find(o=>o.name==='beaver'&&o.isGroup&&o.visible);
     check(rig,'beaver missing');tail=rig.getObjectByName('Switch0');
   }
   try{
     animals.onPaw=animals.onWild=null;
     animals.onSplash=(x,z,k,kind,fan)=>{
       if(kind!=='beaver'||k<.9)return;
       check(!redraw,'hit on repaint');
       check(lake(x,z),'spray over land');
       const p=at(),tip=at(0,-1,-21),err=Math.hypot(p.x-x,p.z-z,p.y);
       stats.maxError=Math.max(stats.maxError,err);
       stats.maxTip=Math.max(stats.maxTip,Math.abs(tip.y));
       check(err<.0006&&Math.abs(tip.y)<.02,'blade missed the surface');
       check(Math.abs(Math.hypot(fan.dx,fan.dz)-1)<1e-5&&fan.size===a.scale,'fan direction');
       const width=at(4).sub(at(-4));
       check((fan.dx*width.x+fan.dz*width.z)/width.length()>.99,'spray across blade');
       check(impulses.value.slice(4).some(q=>q.x===x&&q.y===z&&q.w===k),'ripple elsewhere');
       count++;stats.strikes++
     };
     for(const hz of [4,7,12,24,30,60,119]){
       for(const face of [-1,1])for(const scale of [.735,1,1.25])for(const phase of [0,1,3.7]){
         who=[hz,face,scale,phase].join('/');
         create(scale,face,phase);
         for(let i=0;i<hz;i++)one(1/hz);
         check(at().y<0&&count===0,'resting blade above water');
         // Fill every spare ripple slot before each frame. The important
         // stroke still needs to sound when a flock takes off nearby.
         a.state=a.activity='alert';
         let high=-1,low=1;
         for(let i=0;i<2*hz;i++){
           for(const q of impulses.value.slice(4))q.z=clock.value;
           one(1/hz);
           const h=at().y/scale;
           high=Math.max(high,h);low=Math.min(low,h)
         }
         stats.high=Math.max(stats.high,high);stats.low=Math.min(stats.low,low);
         check(high>.135&&low<-.054&&count===1,'single hit '+[count,high,low]);
         stats.wet++;
         a.state='idle';a.activity='rest';
         for(let i=0;i<hz;i++)one(1/hz);
         a.state='run';a.activity='flee';a.vx=-face*.42;a.vy=.9075;
         for(let i=0;i<hz;i++)one(1/hz,.72/hz);
         check(count===2,'new warning during turn '+count);stats.turns++
       }
     }
     // Simulate an old save restored in the middle of a warning, followed
     // by a quiet stretch on bare soil. Neither should replay the stroke.
     who='bank';
     create(1,1,1);
     a.state='alert';one(.22);one(1.19);
     for(let i=0;i<30;i++)one(.05);
     check(count===0,'stale strike after a time skip');
     for(let i=-1;i<=1;i+=2){
       create(1,i,.4,244/8,480/8);
       for(let n=0;n<12;n++)one(.05);
       a.state='alert';
       for(let n=0;n<33;n++)one(.05);
       check(!count,'on land');stats.bank++
     }
     for(let i=-1;i<=1;i+=2){
       let x,z;
       scan:for(z=43;z<68;z+=.25)for(x=10;x<71;x+=.125){
         if(lake(x,z)&&lake(x-.059*i,z-.06)&&
           [.48,.65].every(w=>[0,.15,.29].every(h=>!lake(x-i*w,z-h))))break scan
       }
       check(z<68,'test shoreline');
       create(1,i,.66,x,z);
       for(let n=0;n<16;n++)one(.05);
       a.state='alert';
       for(let n=0;n<30;n++)one(.05);
       check(!count,'dry blade from water');stats.bank++
     }
     return stats
   }finally{
     Object.assign(c,save);e.position.copy(eye);
     clock.value=time;impulses.value.forEach((p,i)=>p.copy(waves[i]));
     animals.onSplash=old;animals.onWild=wild;animals.onPaw=paw;
     animals.update(0)
   }
 });
 console.log('비버 꼬리와 수면, 방향 전환과 물가',stats)
};
