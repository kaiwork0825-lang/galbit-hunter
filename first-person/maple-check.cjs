const assert=require('node:assert/strict');
module.exports=async function maple({page,ev,key,step}){
 const press=async(k,d=.101)=>{await key(k);await step(d)};
 const tap=async(i,d=.11)=>{
   const point=await ev(i=>{
     const {buttons}=review.c.tale.modal,b=buttons.find(b=>b.i===i);
     const r=document.querySelector('#field').getBoundingClientRect();
     if(!b||b.x<0||b.y<0||b.x+b.w>960||b.y+b.h>540)throw Error('field note touch control '+JSON.stringify(b));
     return [r.x+(b.x+b.w*.5)*r.width/960,r.y+(b.y+b.h*.5)*r.height/540]
   },i);
   await page.touchscreen.tap(...point);await step(d)
 };
 for(const k of ['Enter','Enter','k'])await key(k);
 await ev(()=>{
   const {c,s,step,v}=review,t=c.tale;
   c.runSeed=917;c.frontier.permit=6;c.roaming.settle();c.peril.grace=300;
   Object.assign(s,{time:21,stowed:true,down:1,pitch:-.07,permit:6});
   Object.assign(t.q,{chapter:6,index:0,guide:true,read:['cabin'],relics:['접힌 지도']});
   for(const k in t.places)delete t.places[k];
   const p=t.mark();Object.assign(c.hero,{x:p.x+8,y:p.y+14});step(.08);
   review.find=name=>v.scene.getObjectByName(name);
   review.cues=[];
   for(const k of ['play','grove']){
     const play=MarshAudio[k];
     MarshAudio[k]=(name,...a)=>{review.cues.push(name);return play(name,...a)}
   }
 });
 const guide=async()=>ev(()=>{
   const {c,find}=review;
   const m=c.tale.modal;
   const map=find('가을에게 내민 접힌 지도'),branch=find('가을이 짚은 길'),tail=find('접어 둔 붉은 손수건');
   return {id:c.tale.current.id,page:m?.at,map:!!map?.visible,pointer:branch?.visible,
     open:map?.userData.open,angle:tail?.userData.downwind,cloth:tail?.visible,point:branch?.userData.trace,
     kept:c.tale.q.relics.includes('접힌 지도'),sealed:c.tale.q.read.includes('ridge')}
 });
 const count=async n=>ev(n=>{
   const {v,step,draw}=review,paint=v.paint;
   try{
     v.paint=t=>v.uniforms.clock.value=t;
     for(let j=0;j<n;j++)step(.052)
   }finally{v.paint=paint}
   draw(true)
 },n);
 await press('e');await press('e');
 await count(28);
 const trace=await guide();
 assert(trace.id==='ridge'&&trace.page===1&&trace.map&&trace.pointer&&trace.point>.96&&trace.kept&&trace.open===1&&!trace.sealed,JSON.stringify(trace));
 await count(34);assert((await guide()).pointer);
 await count(34);
 const air=await guide();
 assert(air.cloth&&air.angle>.998&&!air.pointer&&!air.map&&!air.sealed&&air.kept);
 assert(await ev(()=>['mapTap','mapFold','silkWind'].every(k=>review.cues.includes(k))),JSON.stringify(await ev(()=>review.cues)));
 await press('Escape',.44);
 const canceled=await guide();
 assert(!canceled.cloth&&!canceled.map&&!canceled.pointer&&!canceled.sealed&&canceled.kept);
 await press('e');await press('e');
 await tap(0);assert(!(await guide()).map);
 await press('e');
 assert(await ev(()=>review.c.tale.current.id==='post'&&review.c.tale.q.read.includes('ridge')&&review.c.tale.q.relics.includes('접힌 지도')));
 await ev(()=>{
   const {c,step}=review,p=c.tale.mark();
   Object.assign(c.hero,{x:p.x+8,y:p.y+14});step(.18)
 });
 const tied=()=>ev(()=>review.find('경계목에 손수건 묶기').visible);
 assert(!await tied());
 await press('e',.566);assert(await tied());
 await press('Escape');assert(!await tied(),'abandoning the knot leaves the post bare');
 await press('e',.418);await step(.789);await step(.635);await step(.825);
 const windTest=await ev(()=>{
   const {c,find}=review,w=Moontrail.wind(c),node=find('경계목에 손수건 묶기');
   const a=node.rotation.y;
   return [Math.cos(a)*w.x-Math.sin(a)*w.y>.99,find('갈대숲 멧새').userData.startled,
    node.getObjectByName('왼손 장갑').visible,c.tale.modal.closeView.length,c.tale.modal.time,c.tale.modal.flush?.age]
 });
 assert.deepEqual(windTest.slice(0,4),[true,6,false,2],'a visible downwind tail and six birds '+windTest);
 await tap(0);await tap(0);
 assert(await tied());
 await ev(()=>{
   const {c,s,step,game}=review,t=c.tale,p=t.mark(),h=c.hero;
   if(t.current.id!=='charcoal')throw Error('missed charcoal');
   // Walk from the post, through the autumn woods and back to the
   // crossed heel. Sample the same 3D collider at half-metre intervals.
   function route(to){
     const gap=4;
     const open=[{x:h.x,y:h.y,cost:0,rank:0}],seen=new Map();
     const valid=(x,y)=>Districts.index(x,y)===6&&!c.collider(x/8,y/8);
     for(let i=0;i<16000&&open.length;i++){
       const a=open.pop();
       if(Math.hypot(a.x-to.x,a.y-to.y)<5.89){
         const result=[];
         for(let b=a;b.parent;b=b.parent)result.push(b);
         return result.reverse()
       }
       for(const dx of [-gap,0,gap])for(const dy of [-gap,0,gap]){
         if(!dx&&!dy)continue;
         const x=a.x+dx,y=a.y+dy,code=x+8192*y;
         const cost=a.cost+Math.hypot(dx,dy);
         if(seen.get(code)<=cost||!valid(x,y)||!valid(x-dx*.5,y-dy*.5))continue;
         if(dx&&dy&&(!valid(x-dx,y)||!valid(x,y-dy)))continue;
         const node={x,y,cost,parent:a,rank:cost+1.29*Math.hypot(x-to.x,y-to.y)};
         seen.set(code,cost);
         let l=0,r=open.length;
         while(l<r){const q=(l+r)>>1;if(open[q].rank<node.rank)r=q;else l=q+1}
         open.splice(l,0,node)
       }
     }
     throw Error('no route to '+[to.x,to.y])
   }
   if(!c.tracking)game.act('KeyQ');
   review.walkTo=(pt,stop)=>{
     const path=route(pt);
     for(const a of path){
       if(Math.hypot(pt.x-h.x,pt.y-h.y)<stop)break;
       for(let j=0;j<49;j++){
         const dx=a.x-h.x,dy=a.y-h.y;
         if(Math.hypot(dx,dy)<.42)break;
         s.yaw=Math.atan2(dx,-dy);
         game.update(1/60,{x:0,z:1},true)
       }
     }
     step(.105);
     if(!t.near())throw Error('route stopped '+[pt.x,pt.y,h.x,h.y])
   };
   review.walkTo(p,23.5);
   const a=t.q.shadow;
   if(!a||c.extraStep.heard)throw Error('premature contact or no pursuit');
   s.yaw=Math.atan2(a.x-h.x,h.y-a.y)+2.72
 });
 await step(.54);
 const contacts=()=>ev(()=>review.cues.filter(k=>k==='storyPaw').length);
 assert.equal(await contacts(),0,'allow the last bootfall to finish');
 await step(.24);
 assert.equal(await contacts(),1);
 await ev(()=>{
   const {s,c}=review,a=c.tale.q.shadow,h=c.hero;
   if(!c.extraStep.speaking)throw Error('no room reserved for the direction cue');
   if(c.extraStep.turned||!c.extraStep.origin)throw Error('no direction to follow');
   s.yaw=Math.atan2(a.x-h.x,h.y-a.y)
 });
 await step(.473);
 assert(await ev(()=>{
   const {c,v}=review;
   const leaves=v.scene.getObjectsByProperty('name','밟힌 낙엽이 튀어 오른 자리');
   Expedition.save(c);
   return leaves.some(l=>l.visible&&l.position.y>0)&&c.tale.q.turnedAtKiln&&
       Expedition.read().frontier.story.turnedAtKiln
 }),'look back at falling leaves, remember the sound in the journal');
 await press('e',.264);await press('Escape');
 await press('e',.163);await step(1.045);
 assert(await ev(()=>review.find('숯을 긁던 쇠갈퀴')&&review.c.tale.modal.cinder));
 await press('e');
 assert(await ev(()=>review.c.tale.modal.showTracks));
 const paths=await ev(()=>{
    const {c,e,step,isBlocked}=review,t=c.tale,m=t.modal;
    const p=t.mark(),x=p.x/8,z=p.y/8,plan=review.find(m.node.name).userData;
    const b=m.closeView[1],old=t.q.boots[b.step];
    if(!old||b.x!==old.x/8||b.z!==old.y/8)throw Error('not a step '+JSON.stringify(b));
    for(let j=0;j<12;j++){
       step(.051);
       if(!Number.isFinite(e.position.y)||isBlocked(e.position.x,e.position.z,.17))throw Error('camera inside kiln')
    }
    let checked=0,hits=0;
    const h=c.hero,start=[h.x,h.y];
    // Test the walking interaction, which is suppressed while inspecting.
    try{
      t.modal=null;
      for(let j=0;j<96;j++){
         const yaw=j*Math.PI/48,u=Math.sin(yaw),v=Math.cos(yaw);
         const ax=x+u*3.511,az=z-2.107+v*3.511;
         if(isBlocked(ax,az,.28))continue;
         h.x=ax*8;h.y=az*8;
         if(!t.near())throw Error('unreachable edge '+[j,h.x,h.y]);
         const trail=Array.from({length:6},(_,k)=>({x:h.x+u*(5-k)*14,y:h.y+v*(5-k)*14}));
         const shot=plan.backTrail(h,trail);
         if(shot.step<0)continue;
         for(let i=0;i<=8;i++){
            const r=shot.radius*(1+.112*i/8),x1=shot.x+Math.sin(shot.yaw)*r,z1=shot.z+Math.cos(shot.yaw)*r;
            if(isBlocked(x1,z1,.171)||Math.hypot((x1-x)/2.403,(z1-z+2.107)/1.89)<1)hits++;
            checked++
         }
      }
      const wet=plan.backTrail(h,[{x:p.x,y:p.y-50,wet:true}]);
      if(wet.step!==-1)throw Error('missing dry trail fallback')
    }finally{t.modal=m;[h.x,h.y]=start}
    return [checked,hits]
 });
 assert(paths[0]>405&&paths[1]===0,'kiln lean '+paths);
 console.log('숯가마 외벽과 실제 뒤축 · 96방향',paths);
 assert.equal(await contacts(),1,'reopening the charcoal kiln should not repeat the last contact');
 await press('e');
 const crossing=await ev(()=>{
   const {c,game,walkTo}=review,t=c.tale,q=t.q;
   Expedition.save(c);
   const stored=Expedition.read().frontier.story.overlap;
   const overlap=q.overlap;
   if(!overlap||stored?.x!==overlap.x||!q.boots.some(b=>b.x===overlap.x&&b.y===overlap.y&&b.over))throw Error('no overprint');
   if(!c.tracking)game.act('KeyQ');
   walkTo(overlap,15.3);
   return [q.heard,overlap.x,overlap.y]
 });
 assert(crossing[0]);
 await press('e',.52);await step(.722);
 assert.deepEqual(await ev(()=>{
   const {c,find,v}=review;
   if(c.extraStep.speaking)throw Error('stale caption covers the overprint');
   const mark=find('나를 쫓는 발자국').userData.crossed;
   return [c.tale.modal.asking&&c.tale.modal.brushed&&v.uniforms.pressed.value.w>0,mark.x,mark.y]
 }),crossing);
 await tap(0);
 assert(await ev(()=>review.c.tale.modal.wrong&&!review.c.tale.q.read.includes('echo')));
 await tap(1);await press('e',.334);
 const eyes=()=>ev(()=>review.find('단풍 사이로 낮아지는 두 눈')?.visible);
 assert(await eyes());
 const watch=()=>ev(()=>{
   const {find}=review,node=find('단풍 사이로 낮아지는 두 눈'),skull=node.getObjectByName('Skull');
   const stem=find('살짝 들리는 개암나무 가지');
   return [node.position.x,node.position.z,skull.rotation.y,stem.rotation.z,
     !!node.getObjectByName('Ear1')&&!!node.getObjectByName('Switch0')&&!!node.getObjectByName('낙엽 사이로 비치는 눈빛')&&stem.visible]
 });
 const facing=await watch();await step(1.417);
 const fleeing=await watch();
 assert(facing[4]&&fleeing[4]&&Math.hypot(facing[0]-fleeing[0],facing[1]-fleeing[1])>1.31&&
     Math.abs(facing[2]-fleeing[2])>.38&&Math.abs(facing[3]-fleeing[3])>.001,
     'the head turns, the animal moves off and the hazel reacts '+[facing,fleeing]);
 await step(1.194);assert(!await eyes());
 await press('e');await press('e');
 await ev(()=>review.followEvidence('redLint',true));
 assert(await ev(()=>{
   const {c,v,find}=review,q=c.tale.q;
   return !c.paused&&!c.tale.modal&&!c.extraStep.origin&&q.chapter===7&&c.frontier.permit===7&&c.frontier.profile.aid===1&&
    !find('단풍 사이로 낮아지는 두 눈')&&!q.overlap&&q.boots.length===0&&v.uniforms.pressed.value.w===0&&
    q.relics.includes('겹쳐진 발자국')&&!v.gpu.getContext().getError()&&
    localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'
 }),'one reward, no lost prints on retry or leaked effects');
 const cues=await ev(()=>[...new Set(review.cues)]);
 for(const name of ['mapFold','oilWipe','reedGust','flockRise','prowl','rumble','seal'])assert(cues.includes(name),name);
 console.log('단풍령 · 매듭 취소 · 여섯 멧새 · 뒤늦은 한 걸음과 돌아보기 · 숯가마 · 도보로 돌아와 대조 · 터치 오답과 재시도 · 늪 허가',cues)
}
