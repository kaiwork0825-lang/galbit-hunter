const assert=require('node:assert/strict');
module.exports=async function watch({page,ev,key,step}){
 const press=async(k,d=.093)=>{await key(k);await step(d)};
 const tap=async i=>{
   const [x,y]=await ev(i=>{
     const r=document.querySelector('#field').getBoundingClientRect();
     const b=review.c.tale.modal.buttons.find(b=>b.i===i);
     if(!b||b.x+b.w>960||b.y+b.h>540)throw Error('observation hit target');
     return [r.x+(b.x+.5*b.w)*r.width/960,r.y+(b.y+.5*b.h)*r.height/540]
   },i);
   await page.touchscreen.tap(x,y);await step(.093)
 };
 const go=async(id,dist=2)=>ev(([id,d])=>{
   const {c,step,s}=review,t=c.tale;
   if(t.current.id!==id)throw Error('expected '+id+', got '+t.current.id);
   const p=t.mark();
   Object.assign(c.hero,{x:p.x+3,y:p.y+d*8});
   step(.13);
   if(d<3&&!t.near())throw Error('cannot interact '+id);
   return [c.hero.x,c.hero.y,s.pitch,s.yaw]
 },[id,dist]);
 for(const k of ['Enter','Enter','k'])await key(k);
 await ev(()=>{
   const {v,c,s}=review,t=c.tale;
   c.runSeed=917;c.frontier.permit=3;c.roaming.settle();c.peril.grace=120;
   Object.assign(s,{time:19,stowed:true,down:1,yaw:.197,pitch:-.169});
   Object.assign(t.q,{chapter:3,index:0,read:['den','name'],guide:true,lake:1});
   for(const k in t.places)delete t.places[k];
   // Track actual buffer starts, so muting story panels cannot silently
   // swallow a field sound even when the game requested it correctly.
   const start=AudioBufferSourceNode.prototype.start,grove=MarshAudio.grove;
   const emitted=review.heard=[],samples=review.lapSamples=[];
   let cue;
   AudioBufferSourceNode.prototype.start=function(...args){
     if(cue)emitted.push(cue);
     if(cue==='lapping'||cue==='lapEnd'){
       const k=cue==='lapping';
       if(this.buffer.length!==(k?4440:9440)||this.buffer.sampleRate!==20000)throw Error('bad lap sample');
       const recent=samples.filter(row=>row.k===k).slice(k?-4:-1);
       if(recent.some(row=>row.audio===this.buffer))throw Error('repeated lap');
       samples.push({k,audio:this.buffer})
     }
     return start.apply(this,args)
   };
   MarshAudio.grove=(name,...args)=>{
     cue=name;
     try{return grove(name,...args)}finally{cue=null}
   };
   const environment=MarshAudio.setEnvironment;
   MarshAudio.setEnvironment=(...args)=>{
     review.siteMap=args[2];return environment.apply(MarshAudio,args)
   };
   review.fast=(duration,interval=.05)=>{
     const paint=v.paint;
     try{
       const skip=t=>{v.uniforms.clock.value=t};
       for(let i=0;i<duration-.0001;i+=interval){
         const m=c.tale.modal,dt=Math.min(interval,duration-i);
         v.paint=m?.observation&&!m.replay&&m.sketch===undefined&&m.time+dt>=2.31?paint:skip;
         review.step(dt)
       }
     }finally{v.paint=paint}
     review.draw(true)
   }
 });
 const fast=n=>ev(n=>review.fast(n),n);
 await go('ledge');await press('e');await fast(1.194);
 assert(await ev(()=>{
   const {v,c,heard}=review;
   const plume=v.scene.getObjectByName('은경이 집은 깃털');
   const flag=v.scene.getObjectByName('은경의 길잡이 깃발');
   return c.tale.modal.node.id==='ledge'&&plume.visible&&plume.getObjectByName('흰 날개깃')
     &&flag.visible&&heard.filter(k=>k==='pinFeather').length===1
 }),'the guide shows the same feather as the birds on the ledge');
 await press('Escape');await fast(.98);
 assert(await ev(()=>!review.v.scene.getObjectByName('은경이 집은 깃털').visible));
 for(let i=0;i<5;i++)await press('e');
 assert(await ev(()=>review.c.tale.q.answers.ledge===0),'Eungyeong has given both feathers');
 await go('water',6);
 const state=()=>ev(()=>{
   const r=review.v.scene.getObjectByName('폭포 아래의 바위');
   return [r.userData.pool,r.children.filter(x=>x.name==='물가 할미새'&&x.visible).length]
 });
 assert.equal((await state())[1],5);
 await go('water');await fast(.831);
 const flock=await state();
 assert.equal(flock[0].airborne,5);assert.equal(flock[0].departure,1);
 await fast(2.46);
 assert.equal((await state())[0].landed,2);
 assert(await ev(()=>review.heard.filter(k=>k==='tailCall').length===1),'one audible launch');
 await press('e');
 const alarm=()=>ev(()=>{
   const {c,v}=review,r=v.scene.getObjectByName('폭포 아래의 바위'),m=c.tale.modal;
   const birds=r.children.filter(x=>x.name==='물가 할미새'&&x.visible&&Math.hypot(x.position.x-m.closeView[0].x,x.position.z-m.closeView[0].z)<3);
   return [m.at,!!m.rockSeat,birds.length,!!m.sawAlarm,!!r.getObjectByName('젖은 돌 위의 날벌레')?.visible,
      birds.map(b=>+(b.rotation.y+b.getObjectByName('고개').rotation.y).toFixed(2)),c.hero.x,c.hero.y]
 });
 const original=await alarm();assert.deepEqual(original.slice(0,5),[0,false,0,false,false]);
 await tap(38);await fast(2.332);
 const returned=await alarm();assert.deepEqual(returned.slice(0,5),[0,true,2,false,true]);
 await tap(-1);
 assert.deepEqual(await alarm(),original,'cancelling the vigil puts the notebook back without advancing');
 await press('f');await fast(4.09);
 const settled=await alarm();
 assert.deepEqual(settled.slice(0,5),[0,true,2,false,false]);
 assert(settled[5].every(y=>y>.35),'heads initially to the right '+settled);
 await fast(1.285);const stagger=await alarm();
 assert(stagger[5][0]>.1&&stagger[5][1]<-.3,'the higher perch reacts first '+stagger);
 await fast(.694);const heard=await alarm();
 assert.deepEqual(heard.slice(0,5),[0,true,2,true,false]);
 assert(heard[5].every(y=>y<-1.15),'both face the noise at the flag '+heard);
 await fast(.956);
 assert.equal((await alarm())[2],2);
 await fast(3.468);
 assert.equal((await alarm())[2],0,'both out of the frame');
 assert.deepEqual((await alarm()).slice(-2),original.slice(-2));
 assert(await ev(()=>review.heard.includes('tailContact')),'separate gentle greeting');
 await press('Escape');assert.deepEqual((await alarm()).slice(0,5),[0,false,0,true,false]);
 await press('Escape');assert(await ev(()=>!review.c.tale.modal&&review.c.tale.current.id==='water'));
 assert(!await ev(()=>review.c.tale.q.sawWagtails),'cancelling the field inspection cannot mark the book');
 await press('e');await press('f');await fast(6.421);await tap(0);await fast(.6);
 assert(await ev(()=>{
   const {c,v,e}=review,m=c.tale.modal,p=m.closeView[1],a=c.tale.places.watch;
   const pc=e.position.clone().set(p.x,p.y,p.z).project(e);
   return Math.abs(pc.x+.396)<.015&&a.x===p.x*8&&a.y===p.z*8&&v.scene.getObjectByName('바람을 읽는 붉은 천')
      &&m.at===1
 }),'the second page looks at the real flag');
 const flagState=()=>ev(()=>{
   const {v,c}=review,r=v.scene.getObjectByName('물안개 사이로');
   const w=Moontrail.wind(c),flag=r.getObjectByName('구름재의 낡은 깃발');
   const cloth=flag.getObjectByName('바람을 읽는 붉은 천').children[0];
   const pos=cloth.geometry.attributes.position;
   let movement=0;
   for(let j=0;j<pos.count;j+=9)movement+=pos.getZ(j);
   return [r.userData.watch,flag.visible,cloth.visible,!r.getObjectByName('경계목에 손수건 묶기'),
      w.x*Math.cos(flag.rotation.y)-w.y*Math.sin(flag.rotation.y),movement,c.hero.x,c.hero.y]
 });
 const before=await flagState();await fast(1.852);const after=await flagState();
 assert.deepEqual(after.slice(0,4),[{arrived:true,fled:false},true,true,true]);
 assert(after[4]>.99&&Math.abs(before[5]-after[5])>.001,'cloth follows the scent current');
 assert.deepEqual(before.slice(6),after.slice(6),'listening beside the flag must not move the hunter');
 await press('e');
 const perch=await go('watch');
 assert(await ev(()=>review.c.tale.q.sawWagtails));
 await fast(.52);
 assert(await ev(()=>review.v.scene.getObjectByName('물안개 사이로').userData.watch.fled),'disturbing the lookout');
 await press('e');await press('e');await fast(2.6);
 const locked=()=>ev(()=>{
   const {c,v}=review,m=c.tale.modal,p=m.observation;
   return [m.step,m.focus,m.follow,Math.hypot(m.x-p.x,m.y-p.y),p.x,p.y,v.gpu.getContext().getError()]
 });
 const target=await locked();assert(target[0]===0&&target[1]>0&&target[2]&&target[3]<22&&!target[6],'live ear target '+target);
 await press('a');
 assert(!(await locked())[2],'manual control releases follow');
 // Aim away for more than two complete drinking cycles. The listener
 // may wait as long as they like before aligning the focus ring.
 const patient=await ev(()=>{
   const {c,v,step,e}=review,m=c.tale.modal,paint=v.paint;
   const root=v.scene.getObjectByName(m.observation.place+' · 물가');
   const ear=root.getObjectByName('Ear1'),p=e.position.clone();
   let low=1e3,high=0,minCenter=1e3,past=false,lifts=0,lastY=null,delta=0;
   let count=m.observation.laps,last=-2,entries=0,gap=0;
   const tongue=root.getObjectByName('물에 닿는 혀'),check=p.clone();
   m.x=392;m.y=176;
   v.paint=t=>v.uniforms.clock.value=t;
   try{
     for(let i=0;i<389;i++){
       step(1/20);
       if(m.step!==0)throw Error('ghost focus');
       if(count!==m.observation.laps){
         const y=Math.min(...[-1,1].flatMap(x=>[1,2].map(z=>check.set(x,-2,z).applyMatrix4(tongue.matrixWorld).y)));
         if(!tongue.visible||y>.0011||m.time-last<.209||++count!==m.observation.laps)throw Error('dry or duplicate lap '+[m.time,y,last]);
         if(last>0&&m.time-last<.75)gap=Math.max(gap,m.time-last);
         last=m.time;entries++
       }
       if(m.time<4.9)continue;
       const y=270*(1-p.set(0,3.76,.5).applyMatrix4(ear.matrixWorld).project(e).y);
       low=Math.min(low,y);high=Math.max(high,y);
       if(lastY!==null)delta=Math.max(delta,Math.abs(y-lastY));
       lastY=y;minCenter=Math.min(minCenter,2*m.observation.y);
       const raised=m.observation.contact>.682;
       if(raised&&!past)lifts++;
       past=raised
     }
   }finally{v.paint=paint}
   return [lifts,low,high,minCenter,delta,entries,gap]
 });
 assert(patient[5]>11&&patient[6]>.38&&patient[6]<.55,'lap spacing and tongue contacts '+patient);
 assert(patient[0]>=2&&patient[1]>83&&patient[2]<370&&patient[3]>156&&patient[4]<34,'patient at the falls '+patient);
 console.log('쌍안경 안에서 고개를 든 횟수, 왼쪽 귀와 초점의 화면 높이, 한 프레임 최대 이동',patient.slice(0,5).map(Math.round), '혀가 닿은 횟수',patient[5], '가장 긴 한 모금',patient[6].toFixed(3));
 await press('e');await fast(2.4);
 assert.equal((await locked())[0],1,'can study the paw even after a long wait');
 await press('Escape');
 assert(await ev(()=>!review.c.paused&&!review.c.tale.modal&&!review.v.scene.getObjectByName('오른쪽 앞발 탁본')
    &&!review.c.tale.q.memories.includes('falls')&&!review.c.tale.q.studies?.falls),'cancel cleans up exactly one panel');
 assert.deepEqual(await ev(()=>[review.c.hero.x,review.c.hero.y,review.s.pitch,review.s.yaw]),perch);
 const ledger=()=>ev(()=>{
   const {c}=review,q=c.tale.q,f=c.frontier;
   return [f.permit,f.supply.wood,f.supply.bandage,Gear.rank(c,'scope'),Gear.rank(c,'coat'),
           q.chapter,q.index,q.relics,q.memories,q.read,q.studies]
 });
 async function sighting(id,moon,touch=false){
   if(id)await press('e');else await step(.097);
   const start=await ev(()=>[review.c.phase,review.c.now,review.c.marks.length,review.c.hero.x,review.c.hero.y]);
   const built=await ev(()=>{
     const {c,v}=review,m=c.tale.modal,p=m.observation;
     const cat=v.scene.getObjectByName(p.place+' · 물가').getObjectByName('tiger');
     const paw=j=>cat.getObjectByName('Hip'+j+'/1').getObjectByName('Paw').geometry.attributes.position.count;
     return [m.moon,p.toes,paw(-1),paw(1),m.replay]
   });
   assert.equal(built[0],moon);
   assert.equal(built[1],moon?3:4);
   assert.equal(built[2]<built[3],moon,'the actual right paw matches the trace '+built);
   assert.equal(!!built[4],!id);
   if(touch)await tap(0);else await press('e');
   assert((await locked())[2]);
   if(id==='north'){
     const reed=()=>ev(()=>{
       const stem=review.v.scene.getObjectByName('북쪽 물가의 갈대');
       const tip=stem.getObjectByName('여문 갈대 끝');
       return [stem.rotation.z,tip.rotation.z,review.c.tale.modal.focus]
     });
     await fast(.812);const first=await reed();
     await fast(1.084);const second=await reed();
     assert(first[0]>.32&&first[1]>.07&&second[0]<-.17&&second[1]<-.058,'reeds part before scoring '+[first,second]);
     assert.equal(first[2],0);
     await fast(1.649)
   }else{
     assert(!await ev(()=>!!review.v.scene.getObjectByName('북쪽 물가의 갈대')));
     await fast(3.545)
   }
   assert(await ev(()=>{
     const {c,v}=review,m=c.tale.modal,p=m.observation;
     return p.lapping&&p.contact>-.01&&p.contact<.1&&m.step===0&&m.focus>.62&&
       v.uniforms.impulses.value.some(w=>Math.abs(review.s.time-w.z)<.47)
   }),'laps visibly touch the pond before step one ends');
   await fast(.64);
   assert.equal((await locked())[0],1);
   if(touch)await tap(0);else await press('e');
   // Only the broken ledge at the falls has scree. Test midway through
   // the first splash, then give the paw the original total focus time.
   await fast(.284);
   const slip=await ev(()=>{
     const rock=review.v.scene.getObjectByName('개울에 떨어진 돌');
     if(!rock)return null;
     return [rock.visible,rock.children.filter(n=>n.visible&&n.position.y>0&&n.name==='여울의 물방울').length]
   });
   if(!id||id==='watch')assert(slip?.[0]&&slip[1]>=3,'splash at rock strike '+slip);
   else assert.equal(slip,null);
   await fast(2.556);
   const mark=await locked();
   assert(mark[0]===1&&mark[1]>0&&mark[1]<.5&&mark[3]<8&&Math.abs(mark[4]-240)<10&&Math.abs(mark[5]-135)<10,'focus foot '+mark);
   assert(await ev(()=>review.v.scene.getObjectByName('오른쪽 앞발 탁본').visible));
   await fast(2.12);
   assert.equal((await locked())[0],2);
   assert.deepEqual(await ev(()=>[review.c.phase,review.c.now,review.c.marks.length,review.c.hero.x,review.c.hero.y]),start);
   if(id==='watch'||!id)await require('./inside-cover-check.cjs')({ev,press,tap,fast,replay:!id});
   else assert(!await ev(()=>review.c.tale.modal.buttons.some(b=>b.i===48)));
   if(id==='north')await require('./shoal-check.cjs')({ev,press,fast,tap});
   else assert(!await ev(()=>review.c.tale.modal.buttons.some(b=>b.i===53)));
   if(touch)await tap(1);else await press('e');
   assert(await ev(()=>!review.v.scene.getObjectByName('오른쪽 앞발 탁본')));
 }
 await sighting('watch',true,true);
 assert(await ev(()=>review.c.tale.q.showedBook&&review.c.tale.q.printRead));
 await ev(()=>review.followEvidence('tube'));
 assert(await ev(()=>review.c.tale.modal?.summary&&review.c.tale.q.relics.includes('물가의 초상')));
 const four=await ledger();assert.equal(four[0],4);assert.equal(four[3],1);
 await press('e');await go('lake');await press('e');await fast(.895);
 const research=()=>ev(()=>{
   const {v,c}=review;
   const board=v.scene.getObjectByName('유림의 관찰판'),stick=board.parent.parent.getObjectByName('지도에 댄 나뭇가지');
   const face=board.getObjectByName('손에 펼친 지도'),pic=face.material.map.image;
   const p=face.worldToLocal(stick.getWorldPosition(stick.position.clone()));
   const target=face.userData.targets;
   const x=(p.x/face.geometry.parameters.width+.5)*pic.width;
   const y=(.5-p.y/face.geometry.parameters.height)*pic.height;
   return [board.visible,stick.visible,...target.map(a=>Math.hypot(x-a.x,y-a.y)),c.tale.modal?.at]
 });
 const clear=await require('./reports-check.cjs')({ev,fast,press});
 await fast(1.097);await clear();
 const p1=await research();assert(p1[0]&&p1[1]&&p1[2]<13&&p1[3]>125&&p1[4]===1,'north first '+p1);
 await fast(2.256);const p2=await research();assert(p2[3]<13&&p2[2]>125,'pointing at east '+p2);
 await press('Escape');await fast(.882);
 assert(await ev(()=>review.c.tale.current.id==='lake'&&!review.v.scene.getObjectByName('유림의 관찰판').visible));
 await press('e');await press('e');await press('e');
 assert(await ev(()=>review.c.tale.current.id==='lake'&&review.c.tale.modal.at===1),'skipping the demonstration preserves the second reply');
 await press('e');
 for(const [id,moon] of [['north',false],['south',true]]){
   await go(id);
   const atHide=()=>ev(id=>{
     const {v,c,siteMap:l}=review;
     const bank=id==='north'?'북쪽 물자리':'동쪽 물자리';
     const p=v.scene.getObjectByName(c.tale.current.name)?.userData?.hide;
     if(!v.scene.getObjectByName(bank+' · 모래톱'))return false;
     return c.tale.current.id!==id||!!p&&l.blocked(p.window.x,p.window.z)&&[1.18,1.61].every(h=>
       l.obstacleBetween({x:p.x,y:p.y+h,z:p.z},{...p.water,y:.93})===Infinity)
   },id);
   assert(await atHide(),'stand and crouch see the sandbar through '+id);
   await sighting(id,moon,moon);
   assert(await atHide(),'the sandbar remains after observation')
 }
 await ev(()=>review.followEvidence('smallTracks'));
 await go('compare');await press('e');
 assert(await ev(()=>review.c.tale.q.smallPaw==='lakeA'&&review.c.tale.modal.lines[0].includes('어미 자국')));
 await press('e');
 const watched=await ledger();
 await press('f');await fast(1.341);await tap(-25);await tap(-26);await fast(1.176);
 assert(await ev(()=>{const a=review.c.tale.modal?.glass;return a?.ear&&a.place===1}));
 await press('Escape');
 assert.deepEqual(await ledger(),watched,'studies remain intact after inspecting them');
 await press('1');assert(await ev(()=>review.c.tale.modal.wrong));
 await press('2');assert(await ev(()=>review.c.tale.modal.solved));
 await fast(1.415);const ear=await research();assert(ear[2]>7&&ear[2]<28&&ear[3]>50,'correct ear '+ear);
 await fast(1.402);const toes=await research();assert(toes[3]>19&&toes[3]<49&&toes[2]>50,'correct foot '+toes);
 await fast(1.55);
 await press('e');await press('e');
 assert(await ev(()=>review.c.tale.modal.summary&&review.c.tale.q.relics.includes('호숫가의 탁본 두 장')));
 const five=await ledger();assert.equal(five[0],5);assert.equal(five[4],1);
 await press('e');
 const sounds=await ev(()=>[...new Set(review.heard)]);
 for(const k of ['tailCall','lapping','lapEnd','wetPad','shallows','stoneSlip','plunk','reedBrush'])assert(sounds.includes(k),'missing sound '+k);
 await ev(()=>review.c.tale.preview('falls'));await sighting(null,true);
 assert.deepEqual(await ledger(),five,'no duplicate permits, supplies or relics');
 const save=await ev(()=>{
   const {c}=review;Expedition.save(c);
   const q=Expedition.read().frontier.story;
   if(q.smallPaw!=='lakeA'||!q.showedBook||!q.printRead||!q.sawWagtails)throw Error('missing page memory');
   return [q.chapter,q.memories,q.lake,localStorage.getItem('goldmarsh.expedition.v1'),Object.keys(q.studies||{}).sort(),['falls','lakeA','lakeB'].map(k=>q.studies?.[k]?.length)]
 });
 assert.equal(save[0],5);assert.equal(save[2],1);
 assert(['falls','lakeA','lakeB'].every(id=>save[1].includes(id)));
 assert.equal(save[3],'2D preserved');
 assert.deepEqual(save[4],['falls','lakeA','lakeB']);
 assert.deepEqual(save[5],[7200,7200,7200]);
 console.log('북쪽과 동쪽 관찰막 안내, 검은 귀와 발 끝, 은경의 날개깃 · 구름재 길잡이 깃발 · 할미새 착지와 이륙 · 할미새 5마리 · 깃대 구도 · 망보기 세 곳 · 귀와 발 맞춤 · 취소와 터치 · 잘못 고른 뒤 재대조 · 설산 허가 · 회상과 저장',sounds);
}
