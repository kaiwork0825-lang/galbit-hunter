const assert=require('node:assert/strict');
module.exports=async function harvest({page,ev,key,step}){
 for(const k of ['Enter','Enter','k'])await key(k);
 await ev(()=>{
   const {c,s,game,step,v,ui}=review;
   c.runSeed=917;c.frontier.permit=7;c.roaming.settle();c.peril.grace=440;
   c.journey.rest={o:c.camp,from:{x:c.hero.x,y:c.hero.y},t:3.109,sleep:true,started:0,trip:{to:.083,elapsed:0}};
   c.journey.campfire(.021);c.journey.rest=null;
   Object.assign(s,{time:21,permit:7,stowed:true,crouch:true,down:1,spent:15});
   ui.hide=false;
   review.fast=(n,dt=.041)=>{
     const paint=v.paint;v.paint=t=>v.uniforms.clock.value=t;
     try{for(let k=0;k<n;k++)step(dt)}finally{v.paint=paint}
   };
   review.visit=p=>{
     s.yaw=Math.atan2(p.dx,-p.dy)+.674;
     c.hero.x=p.x-15*Math.sin(s.yaw);c.hero.y=p.y+15*Math.cos(s.yaw);
     s.pitch=-.513
   };
   review.startSample=id=>{
     const q=Contracts.jobs[id],who=Villagers.spot(q);
     Object.assign(c.hero,{x:who.x+3,y:who.y+14});
     if(!Requests.accept(c,q))throw Error('cannot start '+q.name);
     const a=Requests.ongoing(c);
     c.hintTime=0;
     review.visit(a.sites[0]);review.fast(21);
     if(!a.sites[0].found||a.fulfilled||s.specimen)throw Error('footprint first '+q.name);
     review.visit(a.sites[1]);
     return a
   };
   review.startSample(15);
   step(.291)
 });
 const state=()=>ev(()=>{
   const {c,s,v}=review,a=Requests.ongoing(c),p=a.sites[1];
   const node=v.signReview.live.get(p)?.node,rig=v.handScene.getObjectByName('현장 채집');
   return [p.found,a.fulfilled,!!s.specimen,!!s.specimen?.ready,node?.getObjectByName('바람을 받는 뜯긴 풀잎')?.visible,
     !!s.specimen&&rig?.getObjectByName('뜯긴 풀잎')?.visible]
 });
 assert.deepEqual(await state(),[false,false,true,false,true,false]);
 await page.keyboard.down('w');await step(.353);
 assert.deepEqual(await state(),[false,false,false,false,true,false]);
 await page.keyboard.up('w');await step(.827);
 assert.deepEqual(await state(),[true,true,true,true,false,true]);
 const fields=await ev(()=>{
   const {c,v,s,fast,startSample}=review;
   const records=[];
   const keys=[15,12,43,61,30,3,22,46,55,72];
   for(const id of keys){
     const card=Contracts.jobs[id];
     const a=id===15?Requests.ongoing(c):startSample(id);
     if(id!==15)fast(22);
     if(!a.fulfilled||!s.specimen?.ready||s.specimen?.card!==card)throw Error('missing '+id+' '+[a.sites[1].found,c.threat?.kind,s.near,c.hintTime,c.phase,c.alert]);
     fast(42);
     const rig=v.handScene.getObjectByName('현장 채집'),envelope=rig.getObjectByName('종이 표본 봉투');
     const plant=card.type==='plant',strip=rig.getObjectByName('종이 띠 2');
     if(plant===envelope.visible||strip.visible!==plant||!plant&&!rig.getObjectByName('밀랍 봉인').visible)
       throw Error('sample props '+card.name);
     if(!rig.visible||rig.getObjectByName('현장 채집 기록').material.map.image.width!==480)throw Error('paper');
     const node=v.signReview.live.get(a.sites[1]).node;
     if(node.children.some(n=>n.name.startsWith('바람을 받는')&&n.visible||n.name==='작은 표본 자국'&&n.visible))throw Error('double pickup');
     Expedition.save(c);
     if(!Expedition.read().frontier.active?.fulfilled)throw Error('lost sample');
     fast(42);
     if(s.specimen||!Requests.ready(c,card))throw Error('finish '+card.name);
     const person=Villagers.spot(card);Object.assign(c.hero,{x:person.x,y:person.y+14});
     const start=c.wallet.gold;
     if(!Requests.claim(c,card)||c.wallet.gold-start!==card.gold||Requests.claim(c,card))throw Error('reward '+card.name);
     records.push(card.name)
   }
   Expedition.save(c);
   if(localStorage.getItem('goldmarsh.expedition.v1')!=='2D preserved')throw Error('save prefix');
   return records
 });
 assert.equal(fields.length,10);console.log('채취 중단, 다시 조사, 표본 10종, 전달과 저장',fields)
}
