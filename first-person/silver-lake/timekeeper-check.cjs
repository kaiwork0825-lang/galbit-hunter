const assert=require('node:assert/strict');
module.exports=async function relay({ev,key,page,step}){
 for(const code of ['Enter','Enter','k'])await key(code);
 const result=await ev(()=>{
   const {v,c,core,step}=review,t=c.tale,q=t.q;
   const test=(state,msg)=>{if(!state)throw Error(msg)};
   const k=(key='KeyE',dt=.155)=>{core.key(key);step(dt)};
   const saved=()=>{Expedition.save(c);return Expedition.read().frontier.story};
   c.peril.grace=420;c.frontier.permit=3;c.roaming.settle();
   Object.assign(q,{chapter:3,index:2,guide:true,read:['reed','water','name'],traces:['water']});
   const site=t.mark(),place=p=>{Object.assign(c.hero,{x:p.x-6,y:p.y+18});step(.116)};
   const paint=v.paint;v.paint=t=>v.uniforms.clock.value=t;
   try{
     place(site);
     k();k('KeyE',4.21);k('Escape');
     test(!saved().seenAt&&!q.read.includes('watch')&&t.current.id==='watch','cancelled observation');
     k();const at=t.modal.seenAt;test(at===c.sighting(),'not current time');
     k('KeyE',4.31);k('KeyE',5.03);k();
     review.followEvidence('tube');
     test(t.modal.summary&&saved().seenAt===at&&t.current.id==='lake','observation');
     k();const stock=[c.frontier.supply.wood,c.frontier.supply.bandage,q.read.length].join();
     c.sun=Daylight.path(.394);t.preview('falls');step(.061);
     test(t.modal.seenAt===at&&c.sighting()!==at,'actual time changed on replay');
     k('KeyE',4.316);k('KeyE',5.03);k();test(!t.modal&&saved().seenAt===at,'replay');
     const p=c.station.site;
     const toYurim=()=>t.lead()===t.mark()&&t.lead().name==='유림';
     test(toYurim()&&c.station.point(t)===p&&c.station.detour(t).startsWith('선택'),'main and optional directions');
     place(t.mark());test(toYurim()&&!c.station.detour(t),'optional detour');
     k();test(t.modal.person&&t.modal.node.id==='lake'&&t.modal.lines[0].includes('시각'),'fallback without relay');
     k('Escape');place(p);
     const read=()=>{test(t.near()===p,'no prompt');k();test(t.modal?.node?.id==='relay','relay')};
     read();k();k('Escape');test(!saved().relayRead&&t.current.id==='lake'&&toYurim()&&c.station.detour(t).includes('전보 읽기'),'cancel');
     const old=[c.hero.x,c.hero.y,review.s.yaw,review.s.pitch,review.s.ammo,review.readHealth()];
     const sounds=[],play=MarshAudio.play;
     MarshAudio.play=(name,...a)=>{if(name.startsWith('relay'))sounds.push(name);return play(name,...a)};
     read();
     const roll=v.scene.getObjectByName('달물 연구소의 전보');
     test(roll&&t.modal.closeView?.length===1,'spool');
     const paper=()=>roll.children.filter(v=>v.visible).length,stages=[];
     for(let i=0;i<139;i++){
       step(1/60);stages.push(paper())
     }
     MarshAudio.play=play;
     test(stages.every((n,i)=>!i||n>=stages[i-1])&&new Set(stages).size===11,'roller '+[...new Set(stages)]);
     test(sounds.filter(x=>x==='relayTick').length===9&&sounds.filter(x=>x==='relayBell').length===1,'printing '+sounds);
     test(t.modal.buttons.every(b=>b.x>=0&&b.y>=0&&b.x+b.w<=960&&b.y+b.h<=540),'buttons');
     t.press(698,450,0);step(.22);test(t.modal.at===1,'touch');
     step(.63);test(!roll.visible,'strip clears slot');
     t.press(530,456,0);step(.24);
     const after=[c.hero.x,c.hero.y,review.s.yaw,review.s.pitch,review.s.ammo,review.readHealth()];
     test(old.every((v,i)=>Number.isFinite(v)&&Math.abs(v-after[i])<.0001),'hunter moved '+old+' / '+after);
     test(!t.modal&&saved().relayRead&&toYurim()&&!c.station.detour(t)&&!t.near(),'committed');
     test(stock===[c.frontier.supply.wood,c.frontier.supply.bandage,q.read.length].join(),'duplicate reward');
     place(t.mark());k();test(t.modal.lines[0].includes('전보'),'recognition');
     for(let i=0;i<7&&t.modal;i++)k();
     test(saved().chapter===4&&t.current.id==='north'&&saved().seenAt===at,'onward');
     return {at,path:t.current.id,read:q.relayRead,print:new Set(stages).size,sounds:sounds.length}
   }finally{v.paint=paint}
 });
 await page.reload();await step(.122);
 assert.deepEqual(await ev(()=>{const t=review.c.tale;return [t.current.id,t.q.seenAt,t.q.relayRead]}),[result.path,result.at,true]);
 console.log('관측 시각, 회상, 관측함 건너뛰기, 취소, 전보 대조, 저장과 복원',result)
};
