const assert=require('node:assert/strict');

// Each instance lies on one visible ground step. The pad may move
// across a riser or lift off entirely, but its shadow stays below it.
module.exports=async function contact({ev,key,step}){
 await ev(()=>{TrailPlan.newSeed=()=>917});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.12);
 const data=await ev(()=>{
   const {v,c,game,step,ground:g}=review;
   const {abs,sin,cos,min,max}=Math;
   const check=(ok,why)=>{if(!ok)throw Error(why)};
   c.runSeed=917;c.frontier.permit=7;c.roaming.settle();
   const all=c.marks.slice(),bear=all.find(a=>a.id===5021);
   Object.assign(c.hero,{x:bear.x-40,y:bear.y});
   game.reset();step(.042);
   const layer=v.scene.getObjectByName('발밑에 드리운 그늘');
   check(layer?.isMesh&&v.skipReflection.includes(layer),'missing instanced ground shade');
   const geom=layer.geometry,{tile,pivot,basis}=geom.attributes;
   const eye=v.eye.position;
   let poses=0,cells=0,contact=0,steps=0,diff=0,peak=0,largest=0,faint=0;
   const mix=new Set();
   function read(single=false){
     const n=geom.instanceCount;
     if(n)for(const a of [tile,pivot,basis]){
       const r=a.updateRanges;
       check(!r.length||r.length===1&&r[0].count===n*a.itemSize,'stale upload ranges')
     }
     check(layer.visible===!!n&&n<tile.count,'invalid batch '+n);
     peak=max(n,peak);cells+=n;
     let hi=0,lo=Infinity,count=0;
     for(let i=0;i<n;i++){
       const x=tile.getX(i),y=tile.getY(i),z=tile.getZ(i);
       const ground=g.height(x,z);
       const dy=abs(ground-y);
       check(dy<.0001||g.deck(x,z)&&abs(g.bridgeY-y)<.0001,'off grid '+[x,z,y,ground]);
       check(y>0&&tile.getW(i)>.011&&basis.getX(i)**2+basis.getY(i)**2>0,'bad diameter or alpha');
       check(abs((x*2)%1)===.5&&abs((z*2)%1)===.5,'not single stair');
       if(pivot.getZ(i)>.5){
         contact++;
         if(tile.getW(i)<.25)faint++;
       }else{
         hi=max(y,hi);lo=min(y,lo);count++
       }
     }
     if(single&&hi-lo>.07){steps++;diff=max(diff,hi-lo)}
     return count
   }
   largest=read();c.bodies=[];
   function place(template,x,z,phase=0){
     const a={...template,x:x*8,y:z*8,vx:0,vy:0,state:'idle',flight:0,alive:true,pursuit:null,activity:'idle',phase};
     c.marks=[a];eye.set(x,g.height(x,z)+1.62,z+3);game.animals.update(.414);
     return a
   }
   for(const a of all){
     if(a.storyAnimal||!a.alive||a.kind==='squirrel')continue;
     const x=a.x/8,z=a.y/8;
     if(g.height(x,z)<.36||g.wet(x,z)||g.deck(x,z))continue;
     const actor=place(a,x,z);
     const d=game.animals.ridgeStag(actor);
     if(!d)continue;
     for(let j=0;j<5;j++){
       d.yaw=j*1.179;
       actor.x=8*(x+.37*sin(j*1.47));actor.y=8*(z+.32*cos(j*2.281));
       game.animals.update(.087);
       if(g.wet(actor.x/8,actor.y/8))continue;
       const body=read(true);
       check(body>0,'no body shade '+[actor.kind,x,z]);
       poses++;mix.add(actor.kind)
     }
   }
   // A rearing bear should shed the forepaw shadows. Each height
   // shown here comes from a paw vertex transformed after posing.
   const rising=place(bear,bear.x/8,bear.y/8);
   const paws=()=>{
     const centers=new Set();
     for(let i=0;i<geom.instanceCount;i++)if(pivot.getZ(i)>.5)centers.add(pivot.getX(i)+':'+pivot.getY(i));
     return centers.size
   };
   const rest=paws();
   rising.state='guard';rising.pursuit={stage:'challenge',t:.943,heading:0};
   for(let i=0;i<12;i++)game.animals.update(.03);
   const reared=paws();
   check(rest===4&&reared===2,'paw contact during roar '+[rest,reared]);
   // Deep water and birds aloft must never leave a patch on the lake.
   const duck=all.find(a=>a.kind==='duck'&&g.wet(a.x/8,a.y/8)&&!g.deck(a.x/8,a.y/8));
   check(!!duck,'missing water control');
   place(duck,duck.x/8,duck.y/8);
   check(!read()&&!layer.visible,'shadow on water');
   const crane=place(all.find(a=>a.kind==='crane'),bear.x/8,bear.y/8);
   crane.flight=15;game.animals.update(.25);check(!read()&&!layer.visible,'shadow aloft');
   c.marks=all;eye.set(bear.x/8,12,bear.y/8+1.89);game.animals.update(.21);
   read();check((layer.geometry.instanceCount||0)>0,'empty after return');
   c.marks=[];game.animals.update(0);
   check(!read()&&!layer.visible,'shadow retained after wildlife left');
   check(v.gpu.getContext().getError()===0,'graphics');
   return {poses,cells,steps,diff,contact,faint,peak,largest,rest,reared,kinds:mix.size}
 });
 console.log('동물 발밑 그늘 · 계단과 물가',data);
 assert(data.steps>80&&data.diff>.35&&data.contact>800&&data.faint>15&&data.kinds>=14)
};
