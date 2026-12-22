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
       {
         const art=g.live.get(p);
         if(!art?.node.visible||!art.models.length){
           missing.push([job.id,i,p.type,p.x,p.y]);p.found=true;continue
         }
         const {dx,dy}=art.node.userData;
         if(dx*p.dx+dy*p.dy<.99||art.kind!==job.kind)throw Error('bearing '+job.id+' '+i);
         const time=s.time;
         for(const t of [0,.238,.611,1.823]){
           s.time=time+t;art.update?.(art,c,s,t<.61,.56);
           art.node.updateWorldMatrix(true,true);
           art.node.traverse(o=>{
             if(!o.matrixWorld.elements.every(Number.isFinite))throw Error('sign pose '+job.name+' '+p.type)
           })
         }
         s.time=time;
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
 assert.deepEqual(tested.shown,{print:74,grass:19,branch:9,soil:6,fur:19,bark:3,feather:8,feed:25,scat:6,bed:21,kill:18});
 assert.deepEqual(tested.shown,tested.totals);

 const observed=await ev(()=>{
   const {c,s,game,v,e,step,ui}=review;
   const g=document.querySelector('#hud').getContext('2d'),paint=v.paint,text=g.fillText;
   const labels=[];
   const title=Contracts.jobs[40],who=Villagers.spot(title);
   Object.assign(c.hero,{x:who.x-4,y:who.y+9});
   if(!Requests.accept(c,title))throw Error('accept swan watch');
   const a=Requests.ongoing(c);
   c.journey.rest={o:c.camp,from:{x:c.hero.x,y:c.hero.y},t:3.109,sleep:true,started:0,trip:{to:.084,elapsed:0}};
   c.journey.campfire(.021);c.journey.rest=null;c.hintTime=0;
   c.frontier.profile.glass=1;
   const swan=c.roaming.animal(a.target),trail=[];
   const near=p=>Object.assign(c.hero,{x:p.x+2,y:p.y+12});
   const frames=(n,look=false)=>{
     for(let j=0;j<n;j++){
       labels.length=0;
       if(look){
         const v=game.animals.center(swan).sub(e.position);
         s.yaw=Math.atan2(v.x,-v.z);s.pitch=Math.atan2(v.y,Math.hypot(v.x,v.z))
       }
       step(.033)
     }
   };
   try{
     v.paint=t=>v.uniforms.clock.value=t;
     g.fillText=function(x,...a){labels.push(x);return text.call(this,x,...a)};
     for(const p of a.sites){near(p);frames(29);trail.push(p.found)}
     if(!Requests.confirm(a)||a.fulfilled)throw Error('unobserved '+trail);
     review.startObservation(swan);game.animals.update(0);
     game.act('KeyZ');frames(17,true);
     if(c.hover!==swan||!labels.includes(title.name))throw Error('swan in frame '+labels);
     const first=a.watch;
     s.yaw+=.621;frames(4);
     const lost=[a.watch,labels.includes('시선 벗어남')];
     ui.touch=true;frames(22,true);
     const resumed=[a.watch,labels.includes(title.name),a.fulfilled];
     frames(49,true);
     return [trail,first,lost,resumed,!!a.fulfilled,labels.includes('관찰 완료'),review.cues.includes('looseWing')]
   }finally{ui.touch=false;g.fillText=text;v.paint=paint}
 });
 assert.deepEqual(observed[0],[true,true]);
 assert(observed[1]>.26&&observed[1]<.782);
 assert.deepEqual(observed[2],[0,true]);
 assert(observed[3][0]>.3&&observed[3][0]<.85&&observed[3][1]&&!observed[3][2]);
 assert.deepEqual(observed.slice(4),[true,true,true]);
 console.log('새벽 고니 · 시선 이탈 · 손에 든 쌍안경에서 다시 2초 · 터치',observed)
}
