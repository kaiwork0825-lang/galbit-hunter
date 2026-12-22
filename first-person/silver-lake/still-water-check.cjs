const assert=require('node:assert/strict');
module.exports=async({ev,key,page,step})=>{
 for(const code of ['Enter','Enter','k'])await key(code);
 await ev(()=>{
   const {v,c,s,step}=review,t=c.tale;
   const paint=v.paint;
   v.paint=(time,...a)=>window.needLake?paint(time,...a):v.uniforms.clock.value=time;
   c.peril.grace=499;c.frontier.permit=4;c.roaming.settle();
   Object.assign(t.q,{chapter:4,index:1,guide:true,read:['reed','name','watch','lake'],traces:['north'],lake:1});
   const p=t.mark();Object.assign(c.hero,{x:p.x+4,y:p.y+17});step(.178);
   window.score=[];
   for(const fn of ['grove','play']){
     const f=MarshAudio[fn];MarshAudio[fn]=(...a)=>{score.push(a[0]);return f(...a)}
   }
   window.lake=()=>{
      const m=t.modal;
      return [m?.film,m?.line?.who,m?.line?.noticed,m?.line?.done,m?.step,t.current.id,t.q.crossing,!!v.scene.getObjectByName('은달 호수 · 호수를 건너는 두 사람'),m?.moon,s.ammo,c.shots,s.aim]
   };
   window.saveLake=()=>{Expedition.save(c);return Expedition.read().frontier.story.crossing}
 });
 const press=async(k,n=.141)=>{await key(k);await step(n)};
 const tap=async i=>{
   const b=await ev(i=>review.c.tale.modal.buttons.find(b=>b.i===i),i);
   assert(b&&b.w>=118,'touch '+i+' absent');
   await page.touchscreen.tap(b.x+b.w*.5,b.y+b.h*.5);await step(.099)
 };
 const state=()=>ev(()=>lake());
 await press('e',.74);const base=await state();
 assert(base[0]==='lakeA'&&base[8]===false,'unscarred tiger '+base);
 await press('f',1.15);await press('f',1.43);
 assert.equal((await state())[1],'early');
 assert(await ev(()=>score.filter(x=>x==='lakeOar').length===1&&review.c.tale.modal.line.oar!==undefined));
 await press('Escape');assert((await state())[3],'single ESC returns to binoculars');
 await press('Escape');assert.equal((await state())[0],undefined);
 assert.equal(await ev(()=>saveLake()),undefined);
 assert(!(await state())[7],'cancel releases rear boat');
 await ev(()=>{review.c.tale.q.lake=0});
 await press('e',.89);await press('f',9.394);
 assert.deepEqual((await state()).slice(1,3),['wait',true]);
 assert(await ev(()=>{
   const c=review.c,m=c.tale.modal,test={...c.tale.q,read:['lake','north']};
   c.northBank.commit(test,m);
   return test.crossing==='wait'&&!test.sawSip&&!c.letters.pageFor(test,4).join('').includes('한 모금')
 }),'the last sip stays out of an interrupted memory');
 assert((await state())[8],'other tiger');
 await tap(5);await tap(5);
 assert.equal(await ev(()=>saveLake()),undefined);
 await ev(()=>{review.c.tale.q.lake=1;window.score.length=0});
 await press('e',1.236);await tap(19);await ev(()=>{for(let n=0;n<70;n++)review.step(2.878/70)});
 const interruption=await ev(()=>{
    const m=review.c.tale.modal;
    const earlier=score.slice(),n=m.observation.laps;
    for(let i=0;i<11;i++)review.step(.04);
    return [earlier.includes('lapping'),earlier.includes('lakeOar'),n,m.observation.laps,m.observation.lapping]
 });
 assert(interruption[0]&&interruption[1]&&interruption[2]>0&&interruption[3]===interruption[2]&&!interruption[4],'oar interrupts lapping '+interruption);
 assert((await state())[4]===0&&!await ev(()=>review.c.tale.modal.sketch),'no gun or boat in sketch');
 await tap(19);
 const test=await ev(()=>{
   const {c,step,v}=review,m=c.tale.modal;
   let frames=0,largest=0,reach=0,lip=0,cups=0,wet=0,both=0,ix=0,rim=0;
   const get=(o,n)=>o.getObjectByName(n);
   for(let rate of [24,60,30,15,48]){
     for(let i=0;i<Math.round(rate*1.522);i++){
       step(1/rate);
       const info=m.glance;
       if(!info)throw Error('missing boat');
       const {hull,people:{back,bow,lift,grab,release},tip}=info;
       hull.updateMatrixWorld(true);
       if(tip.y<0)wet++;
       if(grab===1&&!release)both++;
       for(const hunter of [back,bow]){
         const waist=get(hunter,'Waist');
         for(const palm of waist.children.filter(a=>a.name==='Palm')){
           const p=palm.getWorldPosition(palm.position.clone());hull.worldToLocal(p);
           reach=Math.max(reach,palm.userData.reach);
           largest=Math.max(largest,p.distanceTo(palm.userData.dest));
         }
       }
       if(lift===1){
          const cup=get(hull,'양철잔 하나'),mouth=get(back,'Mouth');
          const a=cup.localToWorld(tip.clone().set(0,.1008,-.0924)),b=mouth.localToWorld(tip.clone().set(0,0,1));
          lip=Math.max(lip,a.distanceTo(b));cups++;
       }
       frames++
     }
   }
   return {frames,largest,reach,lip,cups,wet,both,sound:score.filter(k=>/^lake/.test(k)||k==='swanFeet'||k==='shallows')}
 });
 assert(test.wet>10&&test.cups>9&&test.both>6&&test.largest<.0001&&test.lip<.00001&&test.reach<17.6,JSON.stringify(test));
 assert(test.sound.filter(k=>k==='lakeTin').length===1&&test.sound.includes('lakeOar'));
 assert.deepEqual((await state()).slice(1,3),['heard',true]);
 await ev(()=>{window.needLake=true;review.step(.511);window.needLake=false});
 assert.equal(await ev(()=>review.c.tale.modal.sketch?.length),7200,'returned portrait');
 await step(3.31);assert.equal((await state())[4],1);
 await press('e',5.08);assert.equal((await state())[4],2);
 await press('e');const result=await state();
 assert.equal(result[5],'south');assert.equal(await ev(()=>saveLake()),'heard');
 assert.deepEqual(result.slice(9),base.slice(9),'no ammunition or view change');
 assert.equal(result[7],false,'releases boat');
 await press('e');
 await ev(()=>review.c.tale.preview('lakeA'));await step(.72);
 await press('f',1.12);await press('f',11.68);
 await press('e',5.69);await press('e');assert.equal(await ev(()=>saveLake()),'heard','replay immutable');
 await page.reload();await step(.257);
 assert.equal(await ev(()=>review.c.tale.q.crossing),'heard');
 assert(await ev(()=>{
    const c=review.c,q=c.tale.q,text=()=>c.letters.pageFor(q,4).join('');
    if(!q.sawSip||!text().includes('한 모금')||!text().includes('노가 물을'))return false;
    if(c.letters.pageFor(q,7).length||!c.letters.pageFor({...q,chapter:7},7).join('').includes('호수에서 본 배'))return false;
    return true
 }),'a warm cup on the lake and a wider look on the final hunt');
 console.log('조준경 밖의 두 사람 · 양쪽 범, 키와 터치, 두 겹 취소, 양철잔과 노, 다시 보기, 저장',test)
}
