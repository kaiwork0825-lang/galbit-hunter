const assert=require('node:assert/strict');
module.exports=async function lumber({ev,key,page,step}){
 for(const k of ['Enter','Enter','k'])await key(k);
 const press=async(k,dt=.088)=>{await key(k);await step(dt)};
 const tap=async i=>{
   const xy=await ev(i=>{
     const r=document.querySelector('#field').getBoundingClientRect();
     const b=review.c.tale.modal.buttons.find(b=>b.i===i);
     if(!b||b.x<550||b.y<14||b.y+b.h>528||b.x+b.w>955)throw Error('button '+i);
     return [r.x+(b.x+b.w*.5)*r.width/960,r.y+(b.y+b.h*.5)*r.height/540]
   },i);
   await page.touchscreen.tap(...xy);await step(.064)
 };
 await ev(()=>{
   const {c,v,s,step}=review;
   c.runSeed=917;c.peril.grace=300;c.frontier.permit=2;c.roaming.settle();
   c.tale=Tale.create(c,c.tale.events,false);
   Object.assign(c.tale.q,{chapter:2,index:0,guide:true,read:['burr'],relics:['검은 띠가 있는 털']});
   review.saved=()=>{Expedition.save(c);return Expedition.read().frontier.story};
   const cues=review.cues=[];
   for(const name of ['grove','play']){
     const original=MarshAudio[name];
     MarshAudio[name]=(k,...args)=>{if(['glassClink','openPacket','sketchLine'].includes(k))cues.push(k);return original(k,...args)}
   }
   review.find=k=>v.scene.getObjectByName(k);
   review.at=(person,x,z)=>{
     c.conversation=Conversation.create(c);
     const a=Villagers.spot({zone:2,person});
     Object.assign(c.hero,{x:a.x+x,y:a.y+z});
     Object.assign(s,{yaw:Math.atan2(-x,z),pitch:-.137,time:31,down:1,stowed:true,permit:2});
     step(.119)
   };
   review.studying=n=>{
     const paint=v.paint;v.paint=t=>v.uniforms.clock.value=t;
     try{for(let i=0;i<n;i++)step(.05)}finally{v.paint=paint}
   };
   review.at(1,2,19)
 });
 await press('e');await ev(()=>review.studying(49));await step(.05);
 const sample=await ev(()=>{
   const {c,e,find,cues}=review;
   const packet=find('기록판의 표본 봉투'),tuft=find('검은 띠가 있는 털'),glass=find('수의사의 황동 돋보기');
   const pt=o=>o.getWorldPosition(e.position.clone()).project(e);
   return [c.tale.modal?.node.id,packet.visible,tuft.children.length,glass.visible,cues.slice(),pt(tuft).x,pt(glass).x]
 });
 assert.deepEqual(sample.slice(0,5),['mill',true,1,true,['openPacket','glassClink']]);
 assert(sample[5]<0&&Math.abs(sample[6]-sample[5])<.36);
 const optic=await ev(()=>{
   const {c,e,s,v,find}=review,{glass,power}=c.tale.modal.readingLens;
   const canvas=v.gpu.domElement;
   const q=document.createElement('canvas');
   q.width=canvas.width;q.height=canvas.height;
   const ctx=q.getContext('2d',{willReadFrequently:true});
   const snap=k=>{
     c.tale.modal.readingLens.power=k;
     v.paint(s.time,true,c.weather);
     ctx.drawImage(canvas,0,0);
     return ctx.getImageData(0,0,q.width,q.height).data
   };
   const off=snap(0),on=snap(power);
   const p=glass.getWorldPosition(e.position.clone()).project(e);
   let inside=0,outside=0;
   for(let n=0;n<off.length;n+=4){
     if(Math.abs(off[n]-on[n])+Math.abs(off[n+1]-on[n+1])+Math.abs(off[n+2]-on[n+2])<12)continue;
     const x=(n/4)%q.width-q.width*.5*(p.x+1),y=Math.floor(n/4/q.width)-q.height*.5*(1-p.y);
     if(Math.hypot(x,y)<q.height*.192)inside++;else outside++
   }
   return [find('재인의 늑대 털 표본').visible,inside,outside,v.gpu.getContext().getError()]
 });
 assert(optic[0]&&optic[1]>52&&optic[2]<6&&optic[3]===0,'magnification stays within glass '+optic);
 await ev(()=>review.studying(34));await step(.06);
 const crossed=await ev(()=>{
   const {e,c,find}=review,glass=c.tale.modal.readingLens.glass;
   const point=(o,x=0,y=0,z=0)=>o.localToWorld(e.position.clone().set(x,y,z)).project(e);
   const a=point(glass),b=point(find('회색 겉털과 엷은 속털'),-3.4,-3.88,.67);
   return [a.x,b.x,a.y,b.y]
 });
 assert(Math.abs(crossed[0]-crossed[1])<.101&&Math.abs(crossed[2]-crossed[3])<.18,'wolf fur '+crossed);
 console.log('돋보기 안팎의 변화',optic);
 await tap(0);await press('e');await step(1.39);
 assert(await ev(()=>review.c.tale.current.id==='pack'&&!review.find('기록판의 표본 봉투').visible));
 await ev(()=>{
   const q=review.c.tale.q;q.index=5;q.read.push('pack','den','resin','scratch');
   review.at(2,6,18);
   review.ink=()=>{
      const paper=review.find('세 발가락과 반달 모양의 귀').material.map.image;
      const p=paper.getContext('2d').getImageData(169,0,151,158).data;
      let n=0;
      for(let i=0;i<p.length;i+=4)if(p[i]<162)n++;
      return n
   }
 });
 await press('e',1.23);const clean=await ev(()=>review.ink());
 await tap(0);await tap(0);await ev(()=>review.studying(54));await step(.042);
 const part=await ev(()=>review.ink());
 assert(part>clean+600);
 await tap(-1);await ev(()=>review.studying(21));
 assert(await ev(()=>!review.saved().relics.includes('한솔의 목탄화')&&!review.c.paused&&!review.find('한솔의 목탄화').visible));
 await press('e',1.3);
 assert.equal(await ev(()=>review.ink()),clean);
 await press('e');await press('e');
 const done=await ev(()=>{
    const {cues,find,ink,studying,e,c}=review;cues.length=0;studying(106);
    const b=find('세 발가락과 반달 모양의 귀'),center=b.getWorldPosition(e.position.clone()).project(e);
    if(Math.abs(center.x)>.46||Math.abs(center.y)>.55||c.tale.modal.at!==2)throw Error('page location');
    return [ink(),cues.filter(k=>k==='sketchLine').length]
 });
 assert(done[0]>part+900&&done[1]===4);
 await step(1.64);
 assert(await ev(()=>review.c.speakerLine.line.includes('구름 폭포')));
 await press('e');await press('e');await press('e');
 assert(await ev(()=>{
    const {c,saved,v}=review,story=saved();
    return c.tale.modal?.summary&&c.frontier.permit===3&&story.chapter===3&&
      story.relics.filter(k=>k==='한솔의 목탄화').length===1&&v.gpu.getContext().getError()===0&&
      localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'
 }));
 console.log('재인의 표본과 황동 돋보기 · 목탄 선과 귀 표시 · 중단, 다시 그리기, 구름 폭포 허가',{clean,part,done})
}
