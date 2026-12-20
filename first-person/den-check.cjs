const assert=require('node:assert/strict');
module.exports=async function homes({ev,key}){
 for(const k of ['Enter','Enter','k'])await key(k);
 const result=await ev(()=>{
   const {v,s,c,step}=review,field=v.denReview;
   c.runSeed=917;c.frontier.permit=7;c.roaming.settle();c.peril.grace=490;
   Object.assign(s,{stowed:true,down:1,spent:18,crouch:true,permit:7,time:22});
   const card=Contracts.jobs[42],who=Villagers.spot(card);
   Object.assign(c.hero,{x:who.x+6,y:who.y+12});
   if(!Requests.accept(c,card))throw Error('raccoon');
   const a=Requests.ongoing(c),spot=a.sites.at(-1);
   const count=()=>c.frontier.dens.filter(p=>p.x===spot.x&&p.y===spot.y).length;
   const find=(q,p)=>field.live.get('bed/'+q.kind+'/'+p.x+'/'+p.y);
   const before=count(),steps=[];
   const paint=v.paint;
   let visit,after,orientation,saved,home;
   try{
     v.paint=t=>v.uniforms.clock.value=t;
     for(const p of a.sites){
       Object.assign(c.hero,{x:p.x+2,y:p.y+14});
       for(let i=0;i<15;i++)step(.067);
       steps.push([p.type,!!p.found,count()])
     }
     const node=find(card,spot).node;
     orientation=node.userData.den.turn;
     step(.43);
     visit=count();
     Expedition.save(c);
     saved=Expedition.read().frontier.dens.filter(p=>p.x===spot.x&&p.y===spot.y).length;
     Object.assign(c.hero,{x:230,y:455});field.tick();
     if(node.parent)throw Error('stale den');
     Object.assign(c.hero, {x:spot.x+2,y:spot.y+14});field.tick();
     after=find(card,spot).node.userData.den.turn;
     home=Dens.label(card.kind)
   }finally{v.paint=paint}
   if(!Requests.abandon(c))throw Error('abandon');
   return [before,steps,visit,saved,orientation===after,home,localStorage.getItem('goldmarsh.expedition.v1')]
 });
 console.log('Active den visit, atlas, streaming and return',result);
 assert.deepEqual(result,[0,[['print',true,0],['feed',true,0],['bed',true,1]],1,1,true,'뿌리 밑 굴','2D preserved']);
 const shapes=await ev(()=>{
   const {v,c}=review,{live,tick,dens,obstacle}=v.denReview;
   let count=0,hollow=0,circles=0,vertices=0;
   const kinds={},seeds=[917,2781321,3,173658];
   for(const seed of seeds){
     c.runSeed=seed;
     for(const q of Contracts.jobs){
       if(!q.legend&&q.type!=='den')continue;
       const a=Requests.plan(c,q);if(!a)throw Error('no den plan '+q.name);
       const p=a.sites.at(-1);
       c.frontier.active=a;c.roaming.assign(a);
       Object.assign(c.hero,{x:p.x,y:p.y+18});tick();
       const art=live.get('bed/'+q.kind+'/'+p.x+'/'+p.y);
       if(!art||!art.node.parent)throw Error('missing '+q.name);
       const {x,z,turn,kind}=art.node.userData.den;
       if(x!==p.x/8||z!==p.y/8||kind!==q.kind||!Number.isFinite(turn))throw Error('at '+q.name);
       const v=a.sites.at(-2);
       const dot=(v.x-p.x)*Math.sin(turn)+(v.y-p.y)*Math.cos(turn);
       if(dot/Math.hypot(v.x-p.x,v.y-p.y)<.73)throw Error('reversed '+q.name);
       if(kind==='croc'||Dens.label(kind)===Dens.label('deer')){
         if(art.bodies.length||dens.has(art))throw Error('solid nest');
         hollow++
       }else if(!dens.has(art)||!art.bodies.length)throw Error('absent rock');
       for(const rock of art.bodies){
         if(!obstacle.includes(rock)||!(rock.r>0)||!(rock.top>rock.floor))throw Error('invalid solid');
         if(!c.denBlocked({x:p.x,y:p.y+18,kind},rock.x*8,rock.z*8))throw Error('animal in wall');
         for(const r of [0,.41,.86,1.421,2.127]){
           if(Math.hypot(x+r*Math.sin(turn)-rock.x,z+r*Math.cos(turn)-rock.z)<rock.r+.29)throw Error('opening covered '+q.name)
         }
         circles++
       }
       let points=0;
       art.node.traverse(n=>{
         const coords=n.geometry?.attributes.position;
         if(!coords)return;
         if(!coords.array.every(Number.isFinite))throw Error('invalid point');
         points+=coords.count
       });
       if(points<600||points>36000)throw Error('mesh '+points);
       vertices+=points;
       kinds[kind]=(kinds[kind]||0)+1;count++;
       c.roaming.release(a,false);c.frontier.active=null;
       Object.assign(c.hero,{x:p.x+1610,y:p.y});tick();
       if(art.node.parent||dens.has(art)||art.bodies.some(b=>obstacle.includes(b)))throw Error('solid not retired')
     }
   }
   return {seeds,count,kinds,circles,hollow,vertices}
 });
 console.log('Shelter entrances, solids, departure and vegetation',shapes);
 assert.equal(shapes.count,21*shapes.seeds.length);
 assert.equal(shapes.hollow,6*shapes.seeds.length);
 assert.equal(Object.keys(shapes.kinds).length,12)
}
