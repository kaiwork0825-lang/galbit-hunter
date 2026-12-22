const assert=require('node:assert/strict');
module.exports=async function shelter({page,ev,key,step}){
 const press=async(k,d=.105)=>{await key(k);await step(d)};
 const tap=async(i,d=.106)=>{
   const p=await ev(i=>{
     const {buttons}=review.c.tale.modal;
     const b=buttons.find(b=>b.i===i),r=document.querySelector('#field').getBoundingClientRect();
     if(!b||b.x<0||b.y<0||b.x+b.w>960||b.y+b.h>540)throw Error('invalid lodge hit target '+JSON.stringify(b));
     return [r.x+(b.x+b.w*.5)*r.width/960,r.y+(b.y+Math.min(b.h*.5,16))*r.height/540]
   },i);
   await page.touchscreen.tap(...p);await step(d)
 };
 const near=async id=>ev(id=>{
   const {c,step}=review,t=c.tale;
   if(id!==t.current.id)throw Error('expected '+id+', got '+t.current.id);
   const p=t.mark();
   Object.assign(c.hero,{x:p.x+6,y:p.y+13});step(.13);
   if(!t.near())throw Error('unreachable '+id)
 },id);
 await ev(()=>{
   const start=AudioBufferSourceNode.prototype.start,stop=AudioBufferSourceNode.prototype.stop;
   const logs=review.logs={voices:[],active:0,max:0,boots:0};
   AudioBufferSourceNode.prototype.start=function(...args){
     const a=this.buffer;
     if(a?.sampleRate===20000&&[262540,183260].includes(a.length)){
       let sum=0,peak=0;
       const samples=a.getChannelData(0);
       for(const x of samples){sum+=x*x;peak=Math.max(peak,Math.abs(x))}
       const edge=Math.abs(samples[0]-samples.at(-1));
       this.woodFire=true;logs.active++;logs.max=Math.max(logs.max,logs.active);
       logs.voices.push([a.length,this.loop,args[1],Math.sqrt(sum/a.length),peak,edge])
     }else if(a?.sampleRate===24000&&a.length===10080&&review.c.tale.modal?.film==='cabin')logs.boots++;
     return start.apply(this,args)
   };
   AudioBufferSourceNode.prototype.stop=function(...args){
     if(this.woodFire){logs.active--;this.woodFire=false}
     return stop.apply(this,args)
   }
 });
 for(const k of ['Enter','Enter','k'])await key(k);
 await ev(()=>{
   const {c,s}=review,t=c.tale;
   c.runSeed=917;c.frontier.permit=5;c.roaming.settle();c.peril.grace=170;
   Object.assign(s,{time:23,stowed:true,down:1,yaw:-.138,pitch:-.216});
   Object.assign(t.q,{chapter:5,index:0,guide:true});
   for(const k in t.places)delete t.places[k];
   const play=MarshAudio.play;
   review.cues=[];
   MarshAudio.play=(name,...args)=>{review.cues.push(name);return play(name,...args)}
 });
 await near('hut');await press('e');
 const assess=interval=>ev(interval=>{
   const {v,step,c}=review;
   const paint=v.paint;v.paint=t=>v.uniforms.clock.value=t;
   let clouds=0;
   try{
     for(let n=0;n<interval;n++){
       step(.05);clouds=Math.max(clouds,v.scene.getObjectByName('대피소에서 나눈 입김').count)
     }
   }finally{v.paint=paint}
   review.draw(true);
   const model=v.scene.getObjectByName('산막 열쇠를 건네다');
   const mill=v.scene.getObjectByName('백준의 커피 분쇄기');
   const hand=model.getObjectByName('오른손 장갑');
   const shank=model.getObjectByName('손가락 사이 황동 열쇠');
   return {clouds,crank:mill.getObjectByName('분쇄기 손잡이').rotation.y,belt:mill.parent.getObjectByName('분쇄기를 매단 가죽끈').visible,
     giving:model.visible,hand:hand.visible,held:model.userData.holding,received:model.userData.given,
     y:shank.position.y,z:shank.position.z,obtained:c.tale.q.relics.includes('황동 열쇠'),at:c.tale.modal?.at}
 },interval);
 const grinder=await assess(22),coffee=await assess(23);
 assert(!coffee.obtained&&!coffee.giving&&!grinder.belt&&coffee.crank>grinder.crank+3.379&&coffee.clouds+grinder.clouds>0);
 await press('e');
 const before=await assess(25);
 assert(before.giving&&before.belt&&!before.hand&&!before.obtained);
 const transfer=await assess(19);
 assert(transfer.hand&&transfer.held===1&&transfer.received<.13);
 const given=await assess(17);
 assert(given.received===1&&Math.abs(given.y-14.61)<.02&&given.z>transfer.z+1.5&&!given.obtained,JSON.stringify({transfer,given}));
 await press('Escape');
 assert(await ev(()=>!review.c.tale.q.relics.includes('황동 열쇠')&&!review.c.tale.q.cabin&&
   review.c.tale.current.id==='hut'&&!review.v.scene.getObjectByName('산막 열쇠를 건네다').visible));
 await assess(19);
 await press('e');await press('e');await press('e');
 assert(await ev(()=>review.c.tale.modal?.at===1&&review.c.tale.current.id==='hut'));
 await press('e');
 assert(await ev(()=>review.cues.includes('lodgeKey')&&review.cues.includes('ringGrip')));
 assert(await ev(()=>review.c.tale.q.relics.includes('황동 열쇠')&&!review.c.tale.q.cabin),'key before revealing the house');
 await near('drift');for(let i=0;i<27;i++)await step(.094);
 const trail=await ev(()=>{
   const {v,c}=review,route=v.scene.getObjectByName('흰 숨').userData.trackway;
   const stride=i=>Math.hypot(route[i].x-route[i-1].x,route[i].z-route[i-1].z);
   return [route.length,stride(7)<stride(1),c.tale.q.cabin==null,review.cues.filter(k=>k==='snowProwl').length]
 });
 assert.deepEqual(trail,[8,true,true,3]);
 await press('e');await press('e',.7);
 assert(await ev(()=>{
   const {v,c}=review,m=c.tale.modal,p=m.closeView[1];
   return p.x*8===c.tale.q.cabin.x&&v.scene.getObjectByName('도윤의 산막 굴뚝')&&m.at===1
 }),'the seeded chimney appears on the second page');
 await press('e');await near('cabin');
 const progress=()=>ev(()=>{
   const {c}=review,q=c.tale.q;
   return [c.frontier.permit,q.chapter,q.index,q.room,q.relics,q.rifle,q.memories,
      c.frontier.supply.wood,c.frontier.supply.bandage]
 });
 const aim=()=>ev(()=>[review.c.hero.x,review.c.hero.y,review.s.pitch,review.s.yaw]);
 const outside=await aim();
 const grade=await ev(()=>{
   const {c}=review;
   const {bank,floorY,lodgeSeat,onLodgeWood}=c.slopeProbe;
   const node=Storyline.chapters[5].steps.find(p=>p.id==='cabin');
   const seen=new Set();let stairs=0,high=0;
   for(let i=0;i<700;i++){
     const point=Tale.locate(i,5,node),key=point.x+','+point.y;
     if(seen.has(key))continue;
     seen.add(key);
     const {x,z,flight:f}=lodgeSeat(point);
     if(f){
       stairs++;
       if(!onLodgeWood(x,z+f.length*.43)||onLodgeWood(x+1.31,z+.34)||
           bank(x,z+f.length)<.33||Crossings.at(x*8,(z+f.length)*8,3))
         throw Error('invalid entrance '+key)
     }
     let last=floorY(x,z);
     for(let j=1;j<20;j++){
       const h=floorY(x,z+j*.303);
       high=Math.max(high,Math.abs(h-last));last=h
     }
   }
   const entry=lodgeSeat(c.tale.q.cabin);
   return [seen.size,stairs,high,entry.flight?.n]
 });
 assert(grade[0]>630&&grade[1]>260&&grade[1]<grade[0]&&grade[2]<.31&&grade[3]>6,JSON.stringify(grade));
 await ev(()=>{
   const {c,v,s,step}=review,p=c.tale.q.cabin;
   const was={x:c.hero.x,y:c.hero.y},angle=s.yaw,paint=v.paint;
   const yaw=-.066,reach=5.61;
   s.yaw=yaw;
   Object.assign(c.hero,{x:p.x-8*reach*Math.sin(yaw),y:p.y+8*reach*Math.cos(yaw)});
   v.paint=t=>v.uniforms.clock.value=t;
   try{
     for(let i=0;i<54&&c.hero.y-p.y>4;i++)step(.063,{x:0,z:.781});
     if(c.hero.y>p.y+4||!c.tale.near()||!c.slopeProbe.onLodgeWood(s.x,s.z))throw Error('blocked upper boardwalk exit '+JSON.stringify([c.hero.x,c.hero.y,p.x,p.y]));
   }finally{
     Object.assign(c.hero,was);s.yaw=angle;
     v.paint=paint;step(.16)
   }
 });
 const doorOpen=()=>ev(()=>{
   const {c,v}=review,m=c.tale.modal,o=v.lodge.stage;
   const prop=n=>o.getObjectByName(n);
   return [m.unlocking>0,prop('회전하는 열쇠 구멍')?.rotation.z||0,
     prop('문빗장')?.position.x??0,prop('안쪽으로 열리는 산막 문')?.rotation.y??0,
     !!prop('눈 묻은 산막 입구')?.visible,m.buttons.map(b=>b.i),m.visited.length]
 });
 await press('e',1.096);
 const closed=await doorOpen();
 assert(closed[0]&&closed[4]&&closed[1]===0&&closed[3]===0&&closed[6]===0);
 assert.deepEqual(closed[5],[7,9]);
 await tap(9);
 assert(await ev(()=>!review.c.tale.modal&&!review.v.lodge&&!review.cues.includes('doorOpen')&&!review.cues.includes('doorClose')));
 assert.deepEqual(await aim(),outside);
 await press('e',.295);
 await ev(()=>{for(let i=0;i<14;i++)review.step(.115)});
 const twisted=await doorOpen();
 assert(twisted[1]<-1.39&&twisted[2]<closed[2]-.064&&twisted[3]===0,JSON.stringify(twisted));
 await ev(()=>{for(let i=0;i<14;i++)review.step(.118)});
 const pushing=await doorOpen();
 assert(pushing[1]===0&&pushing[3]>.434&&pushing[3]<1.35&&pushing[4],JSON.stringify(pushing));
 await step(1.429);
 const inside=await doorOpen();
 assert(!inside[0]&&!inside[4]&&inside[6]===0);
 assert.deepEqual(inside[5],[0,1,2,3,4,9]);
 await press('Escape');
 for(const mode of ['touch','key','jump']){
   await ev(()=>review.c.openedPorch=null);
   await press('e',.246);
   assert((await doorOpen())[0]);
   if(mode==='touch')await tap(7);
   else await press(mode==='jump'?'5':'e');
   assert(!(await doorOpen())[4]);
   assert(await ev(()=>{const m=review.c.tale.modal;return !m.detail&&!m.walking&&!m.visited.length&&m.entered}));
   if(mode==='jump'){
     assert(await ev(()=>review.c.tale.modal.lock>0));
     await press('ArrowRight')
   }
   else await press('Escape')
 }
 const active=()=>ev(()=>{const m=review.c.tale.modal;return [m.index,!!m.detail,!!m.walking,!!m.memory]});
 const item=async(i,d=.257)=>ev(([i,d])=>{
   const {v,c,step}=review,m=c.tale.modal;
   step(m.walkSpan+d);
   if(!m.detail||m.index!==i||!v.lodge)throw Error('failed to view '+i)
 },[i,d]);
 assert.deepEqual(await active(),[0,false,false,false]);
 await tap(4);assert(await ev(()=>review.c.tale.modal.lock>0));
 await tap(1);await item(1,.022);
 const cups=()=>ev(()=>{
   const o=review.v.lodge.stage,a=o.getObjectByName('찌그러진 양철잔'),b=o.getObjectByName('도윤의 양철잔');
   return [a.position.x-b.position.x,a.position.y-b.position.y]
 });
 const stacked=await cups();
 await step(.39);const lifted=await cups();
 await step(.631);const moving=await cups();
 await step(.704);const settled=await cups();
 assert(stacked[1]>.07&&lifted[1]>stacked[1]&&moving[0]<-.21&&settled[1]===0,'lift, move and rest');
 await tap(8,.68);
 assert.deepEqual((await progress())[3],[1]);
 await tap(2);await item(2,.28);
 await press('Escape',.58);
 assert(await ev(()=>review.c.tale.modal.film==='cabin'&&!review.c.tale.modal.detail&&!review.c.paused));
 await press('Escape');
 assert(await ev(()=>!review.v.lodge&&!review.c.tale.modal&&!review.c.paused));
 assert.deepEqual(await aim(),outside);
 assert.deepEqual(await ev(()=>{Expedition.save(review.c);return Expedition.read().frontier.story.room}),[1]);
 await press('e',1.03);
 assert.deepEqual(await active(),[0,false,false,false]);
 await press('3');await item(2,.23);
 await step(.506);await step(.612);await step(.611);
 await press('e');assert((await active())[1],'finish wipe before confirming');
 await press('e',.47);
 for(const i of [3,0,4]){
   if(i===4)await press('e');else await tap(i);
   await item(i);
   await step(.68);await step(.92);
   if(i===3)await tap(8,1.42);
   await tap(8,.65)
 }
 assert((await active())[3],'the diary opens the memory');
 await step(8.39);
 await ev(()=>review.followEvidence('oldPost'));
 assert(await ev(()=>review.c.tale.modal?.summary&&review.c.tale.special&&Armory.current(review.c)===4));
 const earned=await progress();
 assert.deepEqual(earned.slice(0,4),[6,6,0,[1,2,3,0,4]]);
 await press('e');
 const sound=await ev(()=>[...new Set(review.cues)]);
 const logs=await ev(()=>review.logs);
 assert.equal(logs.max,2,'one fire with two recordings');
 assert.deepEqual(logs.voices.slice(0,2).map(a=>a[0]),[262540,183260]);
 for(const [len,loop,offset,rms,peak,seam] of logs.voices){
   assert(loop&&offset>=0&&offset<len/20000);
   assert(rms>.003&&rms<.009&&peak<.1&&seam<.003,'audio range '+[len,rms,peak,seam])
 }
 assert(logs.boots>=2,'floor boards use location takes');
 console.log('장작불 단일 재생, 두 녹음의 연결부와 음량, 산막 장화',logs.max,logs.boots);
 for(const cue of ['bitSlide','barrelCatch','bitOut','hingeWood','doorOpen','tinLift','tinSet','hearthHiss','oilWipe','boardStep','mapFold','memory','doorClose'])assert(sound.includes(cue),cue);
 await ev(()=>review.c.tale.preview('cabin'));await step(.862);
 assert(await ev(()=>review.c.tale.modal.visited.length===0));
 await tap(1);await item(1,2);await tap(8,.491);await tap(9);
 assert.deepEqual(await progress(),earned,'a replay cannot change the tale');
 assert(await ev(()=>{
   const {v,c}=review;Expedition.save(c);
   const save=Expedition.read().frontier.story;
   return v.gpu.getContext().getError()===0&&!v.lodge&&!c.tale.modal&&!c.paused&&save.room.length===5&&save.chapter===6&&
      save.memories.includes('cabin')&&save.rifle&&localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'
 }));
 console.log('산막 680곳의 계단과 경사',grade);console.log('설산 열쇠 · 흰 숨 발걸음 · 산막 · 양철잔 동작 · 5개 유품 · 원작 대사와 회상 · 엽총 · 단풍령 허가 · 별도 저장',sound)
}
