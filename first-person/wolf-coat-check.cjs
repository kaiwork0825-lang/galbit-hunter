const assert=require('node:assert/strict');

module.exports=async function wolfCoats({ev,key,step}){
 await ev(()=>{TrailPlan.newSeed=()=>917});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.12);
 const rows=await ev(()=>{
   const {v,c,game,ground}=review;
   const {abs,max,min}=Math,actors=game.animals,eye=v.eye.position,p=eye.clone();
   const check=(q,msg)=>{if(!q)throw Error(msg)};
   const mm=x=>Math.round(x*1000);
   c.runSeed=917;c.frontier.permit=7;c.roaming.settle();
   const saved=JSON.stringify(c.roaming.snapshot()),cache=new Map(),rows=[];
   const floor=ground.height(405,-241);
   const low=m=>{
     const pos=m.geometry.attributes.position;
     let y=Infinity;
     for(let i=0;i<pos.count;i++){
       p.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld);
       y=min(y,p.y-floor)
     }
     return mm(y)
   };
   c.bodies=[];c.hero.x=405*8;c.hero.y=-233.8*8;
   for(const side of [-1,1])for(const id of [5118,3482,5086]){
     check(c.roaming.restore(JSON.parse(saved)),'census restore');
     const a=c.roaming.animals.find(o=>o.id===id);
     check(a?.kind==='wolf','wolf missing');
     Object.assign(a,{x:3240,y:-1928,face:1,vx:0,vy:0,state:'idle',alive:true,pursuit:null,activity:'idle',phase:.63});
     c.marks=[a];eye.set(405,floor+1.63,-233.8);actors.update(.43);
     const d=actors.ridgeStag(a),get=name=>d.rig.getObjectByName(name);
     d.yaw=0;actors.update(.34);
     const coat=get('Flank'),crest=get('Hackles'),vert=coat.geometry.attributes.position;
     let waist=0,shoulder=0,rise=0;
     for(let i=0;i<vert.count;i++){
       p.fromBufferAttribute(vert,i);
       if(p.z>=5&&p.z<=15){shoulder=max(p.x,shoulder);rise=max(rise,p.y)}
       if(p.z>=-4&&p.z<=-1)waist=max(waist,p.x)
     }
     check(d.body.includes(coat)&&d.body.includes(crest)&&d.soles.length===4,'lost body, paws or target');
     const before=cache.get(id);
     check(!before||before===coat.geometry,'lost cached coat');cache.set(id,coat.geometry);
     check(shoulder>waist,'missing tuck '+[id,shoulder,waist]);
     const up=()=>crest.position.y,rest=up();
     const hz=side<0?15:60,dt=1/hz;
     a.state='guard';a.pursuit={stage:'guard',t:0};
     for(let i=0;i<3*hz;i++){a.pursuit.t+=dt;actors.update(dt)}
     const watch=up(),guarded=d.rig.userData.hackles,quiet=d.zones.head.getWorldPosition(p).y;
     a.pursuit={stage:'challenge',t:0};
     for(let i=0;i<hz;i++){a.pursuit.t+=dt;actors.update(dt)}
     const howl=up(),jaw=get('Jaw').rotation.x;
     const gain=mm(d.zones.head.getWorldPosition(p).y-quiet);
     check(rest+.94<watch&&watch+.35<howl&&gain>70&&jaw>.22,'display '+[id,rest,watch,howl,gain,jaw]);
     a.pursuit=null;a.state='idle';
     for(let i=0;i<hz*2;i++)actors.update(dt);
     check(abs(up()-rest)<.012,'neck still raised after retreat');
     const origin=d.zones.head.getWorldPosition(p).clone();
     for(let i=0;i<8;i++)actors.update(0);
     check(d.zones.head.getWorldPosition(p).distanceTo(origin)<.0001,'repainting advanced the pose');
     const body={uid:a.uid,kind:a.kind,coat:a.coat,face:1,x:a.x,y:a.y,scale:a.scale,fall:0};
     c.bodies=[body];c.marks=[];eye.x+=4*side;
     for(let i=0;i<=hz;i++){body.fall=i/hz;actors.update(dt)}
     check(d.dead&&d.side===side&&actors.ridgeStag(body)===d,'lost identity on landing');
     const pads=d.soles.map(f=>low(f.mesh)).sort((a,b)=>a-b);
     const stopped=[low(coat),low(get('Face')),pads[0],pads[1]];
     check(stopped.every(x=>abs(x)<31),'gap '+[id,...stopped]);
     actors.update(.13);
     check(low(coat)===stopped[0]&&up()===rest,'unstable pose');
     rows.push({id,hz,kg:a.mass,shoulder,waist,rise,width:mm(2*shoulder*d.k),guard:mm(d.k*(watch-rest)),pressure:mm(guarded),gain,stopped});
     c.bodies=[]
   }
   // A large animal can fill the binocular overlap when the hunter
   // crouches, then sidesteps during the howl. Check the projected
   // silhouette in the narrow strip where the icon is actually drawn.
   const {s,step,ui}=review,paint=v.paint;
   const site=JSON.parse(saved);
   site.residents=site.residents.filter(a=>a.id===5086||!['bear','wolf','boar','tiger'].includes(a.kind)||Math.hypot(a.x/8-405,a.y/8+241)>35);
   check(c.roaming.restore(site),'observation restore');
   const wolf=c.roaming.animals.find(a=>a.id===5086),phi=1.16*Math.PI/6;
   Object.assign(wolf,{x:3240,y:-1928,home:{x:3240,y:-1928},state:'idle',activity:'rest',face:-1,
     time:33,vx:0,vy:0,calm:.902,warning:0,pursuit:null,alert:0,worry:0,suspicion:0});
   c.marks=c.roaming.animals;
   c.peril.grace=240;c.frontier.profile.glass=1;
   Object.assign(c.hero,{x:wolf.x+5.63*8*Math.sin(phi),y:wolf.y+5.63*8*Math.cos(phi),moving:false,running:false});
   game.reset();Object.assign(s,{stowed:true,down:1,time:36,spent:26,crouch:true,creep:1,yaw:-phi});
   game.camera(0);game.act('KeyZ');
   s.aim=1;s.aiming=true;s.wasGlass=true;s.zoom=s.lens=2.253;
   s.pitch=Math.atan2(floor+.844-eye.y,5.63);
   game.camera(0);actors.update(.47);
   const main=actors.ridgeStag(wolf);main.yaw=phi-1.36;
   const meshes=[];
   main.rig.traverse(o=>{if(o.isMesh&&['Pinna','Face','Chin','Flank','Hackles'].includes(o.name))meshes.push(o)});
   let hot=0,cool=0,clear=999,smallest=29;
   try{
     v.paint=t=>v.uniforms.clock.value=t;
     for(let i=0;i<201;i++){
       const angle=Math.atan2(wolf.x/8-s.x,s.z-wolf.y/8)-s.yaw;
       const howling=wolf.pursuit?.stage==='challenge'?wolf.pursuit.t:-1;
       const height=.844+.202*ground.smooth(.005,.761,howling)*ground.smooth(3.099,2.42,howling);
       const range=Math.hypot(wolf.x/8-s.x,wolf.y/8-s.z);
       s.yaw+=.436*Math.atan2(Math.sin(angle),Math.cos(angle));
       s.pitch+=.276*(Math.atan2(floor+height-eye.y,range)-s.pitch);
       step(1/24,{x:howling>.26&&howling<2.86?1:0,z:0});
       const stage=wolf.pursuit?.stage;
       if(!['guard','challenge'].includes(stage))continue;
       const icon=ui.dangerMarks.find(m=>m.id===wolf.id);
       check(icon&&icon.face===(stage==='guard'?'#ffdc31':'#ff3926'),'unmarked wolf');
       if(stage==='guard')cool++;else hot++;
       smallest=min(smallest,icon.iconHeight);
       check(!c.peril.status&&!c.peril.report,'text while observing');
       for(const mesh of meshes){
         const vs=mesh.geometry.attributes.position;
         for(let j=0;j<vs.count;j++){
           p.fromBufferAttribute(vs,j).applyMatrix4(mesh.matrixWorld).project(v.eye);
           if(abs(480*(1+p.x)-icon.x)<13)clear=min(clear,270*(1-p.y)-icon.y)
         }
       }
     }
     check(hot>72&&cool>84&&clear>1.8&&smallest<29,'binocular outline '+[hot,cool,clear,smallest])
   }finally{v.paint=paint}
   rows.push({hot,cool,clear,smallest});
   return rows
 });
 console.log('쌍안경의 노란색과 빨간색, 윤곽과의 거리(px)',rows.pop());
 assert.equal(rows.length,6);
 const [small,mid,large]=rows;
 for(const k of ['kg','shoulder','width','rise']){
   assert(small[k]<mid[k]&&mid[k]<large[k],k)
 }
 assert(large.width>1.42*small.width);
 for(let i=0;i<3;i++)assert(Math.abs(rows[i].pressure-rows[i+3].pressure)<13);
 console.log('늑대 세 체형 · 목털이 섰다 가라앉는 높이와 울음, 착지(mm)',rows)
};
