const assert=require('node:assert/strict');

module.exports=async function spoor({page,ev,key,step}){
 for(const k of ['Enter','Enter','k'])await key(k);
 await ev(()=>{
   const {c,s,ui,step}=review;
   c.runSeed=917;c.frontier.permit=7;c.roaming.settle();c.peril.grace=420;
   Object.assign(s,{stowed:true,down:1,spent:18,crouch:true,permit:7,time:22});
   ui.hide=false;
   const job=Contracts.jobs[10],who=Villagers.spot(job);
   Object.assign(c.hero,{x:who.x+5,y:who.y+17});
   if(!Requests.accept(c,job))throw Error('accept otter watch');
   c.hintTime=0;
   const ticket=Requests.ongoing(c);review.ticket=ticket;
   review.moveSign=i=>{
     const p=ticket.sites[i];
     s.yaw=Math.atan2(p.dx,-p.dy)+.735;
     Object.assign(c.hero,{x:p.x-16*Math.sin(s.yaw),y:p.y+16*Math.cos(s.yaw)});
     s.pitch=-.544
   };
   review.moveSign(0);review.cues=[];
   const grove=MarshAudio.grove;
   MarshAudio.grove=(k,...a)=>{review.cues.push(k);return grove(k,...a)};
   step(.28)
 });
 const report=()=>ev(()=>{
   const {c,v,ticket}=review;
   const site=ticket.sites[0],art=v.signReview.live.get(site);
   return [!!art?.node.visible,art?.kind,v.lastSlip?.mark?.type,!!c.reading?.progress,
     site.found,!!v.lastSlip?.site?.note,!!v.lastSlip?.wait,!!v.signReview.live.get(ticket.sites[1])]
 });
 assert.deepEqual(await report(),[true,'otter','print',true,false,true,false,false]);
 await page.keyboard.down('w');await step(.177);await page.keyboard.up('w');
 assert.deepEqual(await report(),[true,'otter',undefined,false,false,false,false,false]);
 await step(.819);
 assert.deepEqual(await report(),[true,'otter','print',false,true,true,false,false]);
 await ev(()=>{review.moveSign(1);review.step(.815)});
 const day=await ev(()=>{
   const {c,ticket,v}=review;
   return [Fauna.period(c),!!v.lastSlip?.wait,!!c.trailGuide?.wait,ticket.sites[1].found,!!ticket.fulfilled]
 });
 assert.deepEqual(day.slice(1),[true,true,false,false]);
 const dusk=await ev(()=>{
   const {c,v,step,ticket,cues}=review;
   c.journey.rest={o:c.camp,from:{x:c.hero.x,y:c.hero.y},t:3.109,sleep:true,started:0,trip:{to:.826,elapsed:0}};
   c.journey.campfire(.021);c.journey.rest=null;c.hintTime=0;review.moveSign(1);
   const paint=v.paint;
   v.paint=t=>v.uniforms.clock.value=t;
   try{for(let k=0;k<18;k++)step(.071)}finally{v.paint=paint}
   review.draw(true);
   const art=v.signReview.live.get(ticket.sites[1]);
   Expedition.save(c);
   return [art?.type,!!art?.node.visible,!!v.lastSlip?.wait,ticket.sites.every(p=>p.found),
     !!ticket.fulfilled,cues.includes('reedBrush'),cues.includes('reedDrop'),
     localStorage.getItem('goldmarsh.expedition.v1')]
 });
 assert.deepEqual(dusk,['grass',true,false,true,false,true,true,'2D preserved']);
 const tested=await ev(()=>{
   const {c,v,s,ticket}=review;
   const g=v.signReview,at=ticket.sites[1];
   if(!Requests.abandon(c)||c.frontier.active)throw Error('abandon watch');
   for(let i=0;i<25;i++)g.draw(false);
   if(g.live.has(at))throw Error('stale sign');
   const missing=[],totals={},shown={};
   for(const job of Contracts.jobs){
     const a=Requests.plan(c,job);
     if(!a)throw Error('plan '+job.name);
     if(!a.sites.length)continue;
     c.frontier.active=a;c.roaming.assign(a);
     for(const [i,p] of a.sites.entries()){
       s.x=p.x/8;s.z=p.y/8;c.hero.x=p.x;c.hero.y=p.y;
       v.uniforms.pressed.value.w=0;g.draw(false);
       totals[p.type]=(totals[p.type]||0)+1;
       if(['grass','print'].includes(p.type)){
         const art=g.live.get(p);
         if(!art?.node.visible||!art.models.length){
           missing.push([job.id,i,p.type,p.x,p.y]);p.found=true;continue
         }
         const {dx,dy}=art.node.userData;
         if(dx*p.dx+dy*p.dy<.99||art.kind!==job.kind)throw Error('bearing '+job.id+' '+i);
         for(const o of art.models){
           const a=o.geometry.attributes.position.array;
           if(!a.length||!a.every(Number.isFinite))throw Error('vertex '+job.name+' '+p.type)
         }
         shown[p.type]=(shown[p.type]||0)+1
       }
       p.found=true
     }
     c.roaming.release(a,false);c.frontier.active=null
   }
   return {totals,shown,missing}
 });
 console.log('Otter inspection and all regional routes',JSON.stringify(tested));
 assert.deepEqual(tested.missing,[]);
 assert.equal(Object.values(tested.totals).reduce((a,b)=>a+b,0),208);
 assert.equal(tested.shown.print,74);assert.equal(tested.shown.grass,19)
}
