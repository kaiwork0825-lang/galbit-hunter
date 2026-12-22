'use strict';
const assert=require('node:assert/strict');

module.exports=async function insideCover({ev,press,tap,fast,replay}){
 const state=()=>ev(()=>{
    const {c,e,v}=review,t=c.tale,m=t.modal,a=m.leaf,buttons=m.buttons.map(b=>b.i);
    if(m.buttons.some(b=>b.x<0||b.x+b.w>960||b.y<0||b.y+b.h>540))throw Error('bad paper button');
    const p=t.places.watch,cam=Math.hypot(e.position.x-p.x/8,e.position.z-p.y/8);
    return {buttons,open:!!a,over:a?.covered!=null,matched:!!m.printRead,
       read:!!t.q.printRead,shared:!!m.showedBook,turn:a?.show!=null,step:m.step,
       actor:[c.hero.x,c.hero.y,review.readHealth(),c.phase,c.now,c.marks.length,c.frontier.permit,c.frontier.vouchers],
       cam,gl:v.gpu.getContext().getError(),yaw:e.rotation.y,
       stored:JSON.stringify([t.q.studies,t.q.read,t.q.printRead,t.q.showedBook,t.q.memories])}
 });
 const start=await state();
 assert.equal(start.step,2);assert(start.buttons.includes(48));
 if(!replay){
    assert(!start.read);
    await press('f');await fast(.874);await press('ArrowLeft');await fast(.232);await press('Escape');
    await fast(.61);
    const back=await state();
    assert(!back.open&&!back.matched&&!back.read&&back.step===2&&back.buttons.includes(48));
    assert.deepEqual(back.actor,start.actor);
    await tap(48)
 }else await press('f');
 await fast(1.21);
 const page=await state();
 assert(page.open&&!page.over&&page.buttons.includes(49)&&page.cam>2.2&&page.cam<2.4&&page.gl===0);
 const quills=await ev(()=>{
    const {scene}=review.v.tracings;
    const mount=scene.getObjectByName('구름재에서 받은 깃'),q=review.c.tale.q;
    return [mount?.visible,mount?.getObjectByName('붉은 실을 감은 깃')?.visible,q.answers?.ledge]
 });
 if(quills[2]!=null)assert.deepEqual(quills.slice(0,2),[true,quills[2]===0]);
 else assert.equal(quills[0],false);
 if(replay)await press('e');else await tap(49);
 await fast(1.719);
 const over=await state();
 assert(over.over&&over.matched&&!over.turn&&over.buttons.includes(52));
 const overlap=await ev(()=>{
    const {eye,ink,old,fresh}=review.v.tracings;
    const point=mesh=>eye.position.clone().set(0,0,0).applyMatrix4(mesh.matrixWorld).project(eye);
    const d=point(old).distanceTo(point(ink));
    return [d,ink.visible,!fresh.visible]
 });
 assert(overlap[0]<.007&&overlap[1]&&overlap[2],JSON.stringify(overlap));
 if(!replay){
   await tap(50);await fast(1.023);const up=await state();
   assert(!up.over&&up.matched&&!up.shared&&up.buttons.includes(49));
   await press('ArrowLeft');await fast(1.674);await tap(52)
 }else await press('e');
 await fast(1.822);
 const side=await state();
 assert(side.shared&&side.turn&&Math.abs(side.yaw-page.yaw)>.623&&!side.gl);
 assert.equal(side.stored,start.stored);
 if(!replay){
    await fast(4.172);
    const landed=await ev(()=>{
      const {c,v,draw}=review,{scene}=v.tracings,q=c.tale.q;
      const old=v.paint,rain=c.weather.rain,answer=q.answers.ledge;
      const insect=scene.getObjectByName('물자리의 푸른 실잠자리');
      function snap(reply,dark=0,rain=0){
        q.answers.ledge=reply;c.weather.rain=rain;
        v.paint=()=>{v.uniforms.night.value=dark};
        draw(true);
        if(!insect.visible)return false;
        const feather=scene.getObjectByName((reply?'연두':'붉은')+' 실을 감은 깃').getObjectByName('흰 날개깃');
        const foot=insect.getWorldPosition(insect.position.clone());
        const tip=feather.localToWorld(foot.clone().set(0,.02,.149));
        return [foot.x,foot.distanceTo(tip)]
      }
      try{return [snap(0),snap(1),snap(0,1),snap(1,0,.88),snap(undefined)]}
      finally{q.answers.ledge=answer;c.weather.rain=rain;v.paint=old;draw(true)}
    });
    assert(landed[0][1]<.0001&&landed[1][1]<.0001&&Math.abs(landed[0][0]-landed[1][0])>.005,JSON.stringify(landed));
    assert.deepEqual(landed.slice(2),[false,false,false]);
    await fast(4.22);
    assert(!await ev(()=>review.v.tracings.scene.getObjectByName('물자리의 푸른 실잠자리').visible));
    console.log('폭포 물가 · 깃 끝과 실잠자리 발 사이 거리',landed[0][1],landed[1][1]);
    await tap(51)
 }else await press('Escape');
 await fast(.613);
 const result=await state();
 assert(result.step===2&&!result.open&&result.buttons.includes(1)&&result.buttons.includes(48));
 assert.equal(start.stored,result.stored);assert.deepEqual(start.actor,result.actor);
 console.log('도윤의 속표지 · 중도 취소, 포개기, 옆자리, 복귀',replay?'회상':'첫 기록',overlap[0],side.cam)
};
