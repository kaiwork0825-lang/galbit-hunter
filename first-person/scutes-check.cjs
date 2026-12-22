const assert=require('node:assert/strict');

module.exports=async function scutes({ev,key,step}){
 await ev(()=>{TrailPlan.newSeed=()=>917});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.13);
 const rows=await ev(()=>{
   const {game,c,v,ground:g}=review,actors=game.animals,eye=v.eye.position;
   const {min,max,hypot,abs,round}=Math,check=(q,m)=>{if(!q)throw Error(m)};
   const p=eye.clone(),mm=y=>round(y*1000);
   c.runSeed=917;c.frontier.permit=7;c.roaming.settle();
   const source=c.marks.slice(),river=source.find(a=>a.id===1810);
   const floor=(x,z)=>max(0,g.height(x,z),g.floorY(x,z));
   // Use the visible block top on a bank. The bridge deck remains
   // well above the bed of the stream, even on a map cell marked dry.
   let x,z,y;
   function low(mesh){
      const vertices=mesh.geometry.attributes.position;
      let bottom=Infinity;
      for(let i=0;i<vertices.count;i++){
         p.fromBufferAttribute(vertices,i).applyMatrix4(mesh.matrixWorld);
         bottom=min(bottom,p.y-y)
      }
      return mm(bottom)
   }
   const width=mesh=>{
     mesh.geometry.computeBoundingBox();
     const box=mesh.geometry.boundingBox;
     return box.max.x-box.min.x
   };
   const rows=[];
   c.bodies=[];
   for(const hz of [15,60])for(const id of [6628,1810,6640]){
     const dt=1/hz,deck=hz===15;
     [x,z]=deck?[-29.75,-22.75]:[-320.75,-55.75];
     y=deck?floor(x,z):g.height(x,z);
     for(let u=-1;u<=1;u+=.5)for(let w=-2.5;w<=2.5;w+=.5)
       check(g.deck(x+u,z+w)===deck&&abs((deck?floor:g.height)(x+u,z+w)-y)<.005,'flat patch moved '+[x,z,u,w]);
     const a={...source.find(o=>o.id===id),x:x*8,y:z*8,state:'idle',activity:'rest',pursuit:null,
       warning:0,vx:0,vy:0,face:1,phase:.54,alive:true};
     check(a.kind==='croc','wrong animal');
     c.marks=[a];eye.set(x,y+1.62,z+7);
     Object.assign(c.hero,{x:8*x,y:8*(z+7),moving:false,running:false});
     actors.update(.52);
     const d=actors.ridgeStag(a),get=name=>d.rig.getObjectByName(name);
     const back=get('Flank'),jaw=get('Chin'),scales=get('Scales');
     const tail=Array.from({length:6},(_,i)=>get('Switch'+i).getObjectByName('Tail'));
     check(d.soles.length===4&&d.body.includes(scales)&&d.body.includes(jaw)&&d.body.includes(back),'aim geometry');
     d.yaw=0;
     actors.update(.423);
     let sole=0,chin=1e3,belly=1e3;
     for(let i=0;i<hz*3;i++){
       if(i===hz){
         a.state='snarl';a.pursuit={stage:'warn',dx:0,dy:1,swivel:1,t:1.34}
       }
       if(a.pursuit)a.pursuit.t-=dt;
       if(i===2*hz){a.state='idle';a.pursuit=null}
       actors.update(dt);
       chin=min(chin,low(jaw));belly=min(belly,low(back));
       for(const leg of d.soles)sole=max(sole,abs(low(leg.mesh)));
     }
     check(sole<4&&chin>=-4&&belly>=-4,'contact '+[id,sole,chin,belly]);
     const rest=tail.map(low);
     check(rest.every(v=>v>-4&&v<25),'raised tail '+[id,rest]);
     const widthMM=mm(width(back)*d.k),snout=mm(width(scales)*d.k),keel=mm(width(tail[0])*d.k);
     const body={uid:a.uid,kind:a.kind,coat:a.coat,face:1,x:a.x,y:a.y,scale:a.scale,fall:0};
     c.bodies=[body];c.marks=[];eye.x=x+(hz===15?-4:4);
     for(let i=0;i<=hz;i++){body.fall=i/hz;actors.update(dt)}
     const gap=[low(back),low(scales)];
     check(d.dead&&actors.ridgeStag(body)===d&&abs(gap[0])<=5&&abs(gap[1])<=5,'fall '+[id,gap]);
     let sunk=0;d.rig.traverse(o=>{if(o.isMesh)sunk=min(sunk,low(o))});
     check(sunk>=-5,'buried '+[id,sunk]);
     c.bodies=[];actors.update(dt);
     Object.assign(a,{x:river.x,y:river.y,face:-1,state:'submerged',pursuit:null});
     const x0=a.x/8,z0=a.y/8;
     c.marks=[a];eye.set(x0+9,1.78,z0+3);
     Object.assign(c.hero,{x:eye.x*8,y:eye.z*8});
     actors.update(.5);
     const dive=actors.ridgeStag(a),keels=v.uniforms.riverTail.value;
     const crest=dive.rig.getObjectByName('Switch3');
     check(!keels[0].w,'teleport splash');
     a.pursuit={stage:'guard',t:0,swivel:1};
     let sweep=0,flow=0,distance=0;
     for(let i=0;i<hz*4;i++){
       a.pursuit.t+=dt;actors.update(dt);
       sweep=max(sweep,keels[0].w);
       if(keels[0].w>.046){
         p.set(0,6,-4).applyMatrix4(crest.matrixWorld);
         distance=max(distance,hypot(p.x-keels[0].x,p.z-keels[0].y));
       }
     }
     check(sweep>.32&&distance<.001&&keels[0].w<.036,'turn and stillness '+[id,hz,sweep,distance,keels[0].w]);
     a.pursuit={stage:'prowl',t:0,swivel:1};a.vx=.949;a.vy=.316;
     for(let i=0;i<hz*2;i++){
       a.pursuit.t+=dt;a.x+=a.vx*dt*6.4;a.y+=a.vy*dt*6.4;
       actors.update(dt);flow=max(flow,v.uniforms.riverLanes.value[0].w)
     }
     const wave=mm(v.uniforms.riverWidth.value.x);
     check(flow>.27&&flow<.33&&wave>185,'size and movement '+[id,flow,wave]);
     const mark=p.set(0,6,-4).applyMatrix4(crest.matrixWorld).clone();
     for(let i=0;i<6;i++)actors.update(0);
     check(p.set(0,6,-4).applyMatrix4(crest.matrixWorld).distanceTo(mark)<.0001,'drift while paused');
     c.marks=[];actors.update(dt);
     check(!keels[0].w&&!v.uniforms.riverLanes.value[0].w,'orphaned ripple');
     rows.push({id,hz,kg:a.mass,widthMM,snout,keel,sole,chin,belly,sunk,wave,sweep:mm(sweep)})
   }
   return rows
 });
 for(const k of ['widthMM','snout','keel','wave']){
   assert(rows[0][k]<rows[1][k]&&rows[1][k]<rows[2][k],k);
   for(let j=0;j<3;j++)assert.equal(rows[j][k],rows[j+3][k])
 }
 console.log('악어 세 체형 · 넓이와 턱 접지(mm) · 기슭과 물살',rows)
};
