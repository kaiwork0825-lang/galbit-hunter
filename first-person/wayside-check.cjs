const assert=require('node:assert/strict');
module.exports=async function fires({page,ev,step,key}){
 await ev(()=>{TrailPlan.newSeed=()=>917});
 for(const k of ['Enter','Enter','k'])await key(k);
 const result=await ev(()=>{
   const {c,s,step,game,core,v}=review;
   const check=(b,msg)=>{if(!b)throw Error('불가 '+msg)};
   const before=v.paint;
   const rows=[];
   c.peril.grace=500;
   function stand(x,z){
     Object.assign(c.hero,{x:x*8,y:z*8,moving:false});
     game.reset();Object.assign(s,{yaw:-.32,pitch:-.224,stowed:true,down:1,spent:36});
     game.camera(0);step(.146)
   }
   try{
     v.paint=t=>v.uniforms.clock.value=t;
     stand(c.camp.x/8,c.camp.y/8+1);
     c.journey.open(c.camp);c.journey.choice(c.journey.buttons().findIndex(o=>o.id==='time'));c.journey.choice(3);
     step(8.913);
     check(!c.journey.rest&&c.cold,'밤');
     const pits=c.fires.settlements;
     check(pits.length===8&&pits.slice(1).every(a=>!a.lit&&!a.node.visible),'잠긴 마을');
     c.frontier.permit=7;c.roaming.settle();
     const log=()=>JSON.stringify([c.frontier.supply,c.wallet.gold,c.frontier.vouchers,c.tale.q.read,c.journey.camps.map(a=>[a.level,a.fire])]);
     const start=log();
     for(const [id,a]of pits.entries()){
        const {x,z}=a.pit;
        check(a.p.zone===id&&a.base>.03&&!Marsh.wet(x*8,z*8),'마른 땅 '+id);
        check(!review.isBlocked(x,z,.14),'가로막힌 자리 '+id);
        const nearest=Math.min(...Villagers.folks.map(w=>Math.hypot(w.x/8-x,w.y/8-z)));
        check(nearest>2,'주민과 겹침 '+id);
        stand(x+1.6,z+3.4);
        check(!c.fires.near()&&!c.home&&!c.journey.shelter,'거리 '+id);
        c.warmth=.4;step(.45);check(c.warmth<.4,'추위 '+id);
        stand(x+.44,z+2.16);
        const after=c.warmth;step(.524);
        check(c.fires.near()===a&&a.lit&&a.node.visible&&a.node.children.length,'불 없음 '+id);
        check(c.warmth>after+.1&&c.warmth<after+.108,'회복 속도 '+id+' '+[after,c.warmth]);
        const point=v.uniforms.bonfire.value;
        check(Math.abs(point.x-x)+Math.abs(point.y-.49-a.base)+Math.abs(point.z-z)<.001&&v.uniforms.firelight.value>.45,'빛 '+id);
        check(v.scene.getObjectByName('불티').count&&v.scene.getObjectByName('불길과 숯불').count>60,'불티 '+id);
        step(3.39);
        check(c.warmth===1,'상한 '+id);
        rows.push([id,Math.round(nearest*100),Math.round(a.base*100)])
     }
     check(start===log(),'비용이나 퀘스트');
     check(localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved','본편 저장');
     return rows
   }finally{v.paint=before}
 });
 assert.equal(result.length,8);
 await step(.18);assert.equal(await ev(()=>review.v.gpu.getContext().getError()),0);
 console.log('여덟 마을 모닥불, 밤에 접근과 이탈, 체온과 광원, 보급 보존',result)
}
