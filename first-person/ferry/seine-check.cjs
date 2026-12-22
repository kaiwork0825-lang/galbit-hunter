const assert=require('node:assert/strict');
module.exports=async function test({ev,key}){
 await key('Enter');await key('Enter');await key('k');
 const got=await ev(()=>{
   const {v,c,s,core,step,ui,e}=review,t=c.tale,q=t.q;
   c.runSeed=917;c.frontier.permit=1;c.roaming.settle();c.peril.grace=260;
   Object.assign(q,{chapter:1,index:0,guide:true,read:['reed','meal','pages','first'],traces:['first','bank','reedbed','burr']});
   const paint=v.paint;v.paint=time=>v.uniforms.clock.value=time;
   const at=id=>{
     if(t.current.id!==id)throw Error('river '+id+' expected');
     const p=t.mark();Object.assign(c.hero,{x:p.x+6,y:p.y+14});step(.352)
   };
   const k=(code='KeyE',dt=.134)=>{core.key(code);step(dt)};
   const check=(ok,why)=>{if(!ok)throw Error('river '+why)};
   const part=id=>v.scene.getObjectByName(id);
   const go=dt=>{while(dt>.0001){const f=Math.min(dt,.094);step(f);dt-=f}};
   const saved=()=>{Expedition.save(c);return Expedition.read().frontier.story};
   try{
     const drip=MarshAudio.drip;let clicks=0;
     MarshAudio.drip=(...a)=>{if(Math.hypot(a[0]-t.mark().x/8,a[1]-t.mark().y/8)<.05)clicks++;return drip(...a)};
     at('boat');k();go(6.01);
     k('Digit2');go(2.13);
     const hand=part('그물을 받친 왼손'),drop=part('매듭에 고인 강물');
     check(hand.visible&&drop.visible&&t.modal.handEnd>4.9,'grip');
     check(t.modal.feltSlip&&!saved().tiedNet&&!q.netMemory,'wait for completion');
     go(1.02);
     check(!drop.visible&&clicks===1,'falling bead '+clicks);MarshAudio.drip=drip;
     k('Escape');go(.49);
     check(!hand.visible&&!drop.visible&&!saved().read.includes('boat')&&!c.paused,'cancel net');
     k();k('Digit1');go(1.19);
     k();check(!hand.visible&&t.modal.at===0&&t.modal.choice===0,'skip net');
     k();k();check(saved().answers.boat===0&&saved().tiedNet&&!saved().netMemory,'turn in');
     at('bank');k();k();go(.957);k();
     at('reedbed');k();k('Digit3');
     check(t.modal.asking&&t.modal.wrong&&!q.read.includes('reedbed'),'retry');
     k('Digit1');k();
     at('burr');k();go(3.286);k();go(1.39);
     const p=part('도윤이 접어 둔 털 표본'),a=part('여울강 표본지');
     const projection=node=>node.localToWorld(e.position.clone().set(0,-.188,0)).project(e);
     const A=projection(a),B=projection(p);
     check(a.visible&&p.visible&&t.modal.both&&A.x>-.91&&B.x<.172&&B.x>A.x+.21&&Math.max(Math.abs(A.y),Math.abs(B.y))<.65,'align '+[A.x,A.y,B.x,B.y]);
     const cap=c.meals.capacity;k('Escape');
     check(!p.visible&&!saved().pairedFur&&!saved().read.includes('burr')&&c.meals.capacity===cap,'cancel both');
     k();k();go(1.47);k();
     review.followEvidence('netShred');
     check(q.pairedFur&&t.modal.summary&&c.meals.capacity===cap+250&&c.frontier.permit===2,'reward');
     k();check(t.current.id==='mill'&&ui.mode==='play','forest');
     at('mill');k();
     check(t.modal.lines.join(' ').includes('빨간 실')&&t.modal.lines[0].includes('북서쪽'),'recognition');
     go(2.783);k();go(1.678);
     const note=part('재인이 묶어 준 붉은 실'),wolf=part('재인의 늑대 털 표본'),letter=part('기록판의 표본 봉투');
     const where=(obj,y)=>obj.localToWorld(e.position.clone().set(0,y,0)).project(e);
     const one=where(note,-.18),two=where(letter,-3.75);
     check(note.visible&&!wolf.visible&&t.modal.alongside&&one.x>-.9&&two.x<.14&&two.x-one.x>.21&&Math.abs(one.y)<.62,'paired at vet '+[one.x,one.y,two.x,two.y]);
     k('Escape');go(.41);check(!q.millStory&&!note.visible&&t.current.id==='mill','cancel at vet');
     q.sawFlight=true;k();
     check(t.modal.lines[0].includes('새들이')&&t.modal.lines[1].includes('종이'),'both leads');
     k();k();check(saved().millStory&&t.current.id==='pack','our story');
     return [saved().chapter,q.relics.filter(z=>z==='검은 띠가 있는 털').length,Math.round(480*(B.x-A.x))]
   }finally{v.paint=paint}
 });
 assert.deepEqual(got.slice(0,2),[2,1]);console.log('젖은 그물과 도윤의 표본 · 중단과 재시도 · 숲 허가 · 표본 간격',got)
}
