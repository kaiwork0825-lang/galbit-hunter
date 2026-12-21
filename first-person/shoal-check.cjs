const assert=require('node:assert/strict');

module.exports=async({ev,press,fast,tap,replay=false})=>{
 const view=()=>ev(()=>{
   const {c,v,s}=review,t=c.tale,m=t.modal,root=v.scene.getObjectByName('모래톱에 남은 작은 발');
   return {study:m.sketch,hero:[c.hero.x,c.hero.y,s.ammo,s.shots,s.yaw,s.pitch],
     open:!!m.kitPlay,phase:m.step,seen:!!m.kitSeen,marked:t.q.smallPaw||null,
     visible:!!root?.visible,paused:!!c.paused,birds:m.perch!=null,buttons:m.buttons.map(b=>b.i)}
 });
 const before=await view();assert(!before.marked&&before.buttons.includes(53));
 if(replay){
   assert(before.buttons.includes(46));await tap(46);await press('q');
   const bird=await view();assert(!bird.open&&bird.birds);
   await press('Escape');await fast(.24)
 }
 await tap(53);await fast(2.105);await press('f');
 assert((await view()).open);
 await press('Escape');
 const closed=await view();
 assert(closed.phase===2&&!closed.open&&!closed.marked&&!closed.birds&&!closed.visible&&!closed.paused&&!closed.seen);
 assert.deepEqual(closed.hero,before.hero);assert.equal(closed.study,before.study);
 await press('q');
 const result=await ev(speed=>{
   const {c,step,v}=review,m=c.tale.modal,g=v.gpu.getContext();
   const root=v.scene.getObjectByName('모래톱에 남은 작은 발');
   const kit=root.getObjectByName('늦게 따라온 새끼'),dam=root.getObjectByName('물가에서 기다린 어미');
   const pad=kit.getObjectByName('Hip1/1').getObjectByName('Paw');
   const aim=root.parent.getObjectByName('오른쪽 앞발 탁본');
   const k=kit.getObjectByName('Skull'),a=dam.getObjectByName('Skull');
   const at=(o,y,z)=>o.localToWorld(o.position.clone().set(0,y,z));
   let extent=0,touch=0,meet=0,drift=0,visits=0,small=0,blind=0;
   const world=v.paint;
   try{
    v.paint=t=>{v.uniforms.clock.value=t};
    while(m.kitPlay&&m.time-m.kitPlay.at<12.91){
      step(1/speed);
      const t=m.time-m.kitPlay.at;
      if(t>=2.871&&t<=4.431){
        const p=root.worldToLocal(at(pad,-1,0));
        drift=Math.max(drift,Math.hypot(p.x-aim.position.x,p.z-aim.position.z,p.y-.053));
        visits++
      }
      if(t>7.204&&t<7.876){
        const nose=at(a,-1,11),other=at(k,-1,11);
        touch=Math.max(touch,nose.distanceTo(other));
        for(const vtx of [nose,other]){
          vtx.project(v.eye);extent=Math.max(extent,Math.abs(vtx.x),Math.abs(vtx.y))
        }
        meet++;
        if(kit.getObjectByName('Eye1').scale.y<.12)blind++
      }
      if(t>3.71&&t<6.123){
        const stamps=root.parent.children.filter(o=>o.name.startsWith('새끼의 모래 자국')&&o.visible).length;
        small=Math.max(small,stamps);
        if(m.kitSeen||c.tale.q.smallPaw)throw Error('early family record')
      }
    }
    return {visits,meet,drift,extent,touch,blink:blind>0,small,speed,error:g.getError()}
   }finally{v.paint=world}
 },replay?16:36);
 assert(result.visits>16&&result.meet>8&&result.blink&&result.drift<.005&&result.extent<.386&&result.touch<.017&&result.small===6&&result.error===0,JSON.stringify(result));
 assert((await view()).seen&&!(await view()).marked);
 if(replay)await tap(5);else await fast(1.91);
 const after=await view();
 assert(after.seen&&!after.open&&!after.visible&&after.phase===2&&!after.marked&&after.buttons.includes(1));
 assert.deepEqual(after.hero,before.hero);assert.equal(after.study,before.study);
 console.log(replay?'동쪽 새끼 회상':'북쪽 물가 어미와 새끼',result)
}
