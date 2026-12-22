const assert=require('node:assert/strict');
// Three clocks cover slow machines, normal play and high refresh. Run
// against the real story input path, including an abandoned inspection.
module.exports=async({ev,key,page,step})=>{
 await ev(()=>{TrailPlan.newSeed=()=>917});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.12);
 await ev(()=>{
   const r=review,{c,v,game,s}=r;
   c.runSeed=917;c.peril.grace=300;c.frontier.permit=0;c.roaming.settle();
   c.tale=Tale.create(c,c.tale.events,false);
   const t=c.tale,q=t.q;
   Object.assign(q,{guide:true,chapter:0,index:2,read:['reed','meal'],ferryHelp:'oar'});
   const p=t.mark();
   Object.assign(c.hero,{x:p.x+5,y:p.y+18});game.reset();
   Object.assign(s,{down:1,stowed:true,crouch:false,pitch:-.135,yaw:-.069});
   const play=MarshAudio.play;
   r.sounds=[];r.get=name=>v.scene.getObjectByName(name);
   MarshAudio.play=(name,pan,...args)=>{
     if(t.modal?.supper)r.sounds.push([name,pan]);
     return play(name,pan,...args)
   };
   r.snapshot=()=>JSON.stringify([c.hero.x,c.hero.y,s.yaw,s.pitch,s.ammo,
       c.meals.stock,c.frontier.vouchers,c.frontier.pin,c.frontier.permit,review.readHealth()]);
   r.fps=20;r.before='';r.raw=v.paint;
   v.paint=(time,...args)=>{
     if(r.showFrame)return r.raw(time,...args);
     v.uniforms.clock.value=time
   };
   r.skip=n=>{while(n>1e-7){const dt=Math.min(1/r.fps,n);r.step(dt);n-=dt}};
   r.skip(.152)
 });
 const advance=n=>ev(n=>review.skip(n),n);
 const hit=async(k,n=.116)=>{await key(k);await advance(n)};
 const tap=async(i,n=.12)=>{
   const xy=await ev(i=>{
     const b=review.c.tale.modal.buttons.find(b=>b.i===i);
     const f=document.querySelector('#field').getBoundingClientRect();
     if(!b||b.x<0||b.y<0||b.x+b.w>960||b.y+b.h>540)throw Error('control '+i);
     return [f.x+(b.x+b.w*.5)*f.width/960,f.y+(b.y+b.h*.5)*f.height/540]
   },i);
   await page.touchscreen.tap(...xy);await advance(n)
 };
 const select=async(i,k,d)=>i?tap(i,d):hit(k,d);
 const last=()=>ev(()=>Expedition.read()?.frontier.story.lastBite||'-');
 const start=async()=>{
   await hit('e',1.81);
   assert(await ev(()=>{review.before=review.snapshot();return review.c.tale.modal.cupUp}))
 };
 const food=()=>ev(()=>{
    const {get,e}=review;
    const g=get('도윤의 초록 반합'),r=get('붉은 반합');
    const table=g.parent;
    table.updateMatrixWorld(true);
    const pos=node=>node.getWorldPosition(node.position.clone());
    return ['왼쪽','오른쪽'].map(label=>{
      const p=pos(get('불에 구운 고기 '+label));
      const a=p.clone().project(e);
      return [p.distanceTo(pos(g))<p.distanceTo(pos(r))?'green':'red',
        Math.abs(a.x)<.89&&Math.abs(a.y)<.891,p.y-pos(r).y]
    })
 });
 await start();await hit('f',1.74);await hit('Escape');
 assert(await ev(()=>{const {c,get}=review;return c.tale.modal?.at===0&&!c.tale.modal.supper&&
   !get('도윤과 둘이 먹던 저녁')&&!c.paused&&review.before===review.snapshot()}));
 await hit('Escape');assert.equal(await last(),'-');
 const report=[];
 for(const [fps,choice,touch] of [[13,'half',false],[60,'whole',true],[24,'half',true]]){
   await start();
   await ev(fps=>{review.fps=fps;review.sounds=[]},fps);
   await select(touch&&61,'f',4.86);
   const offered=await food();
   assert(offered.every(a=>a[0]==='red'&&a[1]),JSON.stringify(offered));
   assert.equal(await last(),'-');
   const half=choice==='half';
   await select(touch&&(half?62:63),half?'e':'r',1.475);
   await ev(()=>{review.showFrame=true;review.step(.016);review.showFrame=false});
   const height=(await food())[1][2];
   assert(half?height>.199:height<.133,height);
   // A double press cannot dismiss the shot or choose a second portion.
   await hit(half?'r':'e',2.37);
   const portions=await food();
   assert.deepEqual(portions.map(a=>a[0]),['red',half?'green':'red']);
   const sounds=await ev(()=>review.sounds.map(n=>n[0]));
   for(const name of ['chopsticks','riceTouch'])assert.equal(sounds.filter(n=>n===name).length,half?2:1);
   assert(await ev(()=>review.snapshot()===review.before&&!review.c.tale.q.lastBite));
   await select(touch&&64,'e',.13);
   const visible=await ev(()=>{
     const {c,v,get}=review,m=c.tale.modal;
     return [m.bite,!m.supper,!get('도윤과 둘이 먹던 저녁'),c.tale.current.id,v.gpu.getContext().getError()]
   });
   assert.deepEqual(visible,[choice,true,true,'pages',0]);
   await hit('e',.18);
   assert.equal(await last(),'-');
   if(fps===24)await tap(0);
   else await hit('Escape');
   report.push([fps,choice,touch,portions.map(a=>a[0]),Math.round(height*1000)])
 }
 assert.equal(await last(),'half');
 assert(await ev(()=>{const {c}=review;return c.tale.q.read.filter(id=>id==='pages').length===1&&c.tale.current.id==='first'}));
 await page.reload();await step(.1);
 assert(await ev(()=>review.c.resuming&&review.c.tale.q.lastBite==='half'&&
    localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'));
 await key('Enter');await step(.1);
 const dishes=await ev(()=>{
   const r=review,{c,v}=r,t=c.tale,q=t.q;
   q.memories.push('ending');
   const x=[];
   const paint=v.paint;v.paint=u=>{v.uniforms.clock.value=u};
   try{
     for(const lastBite of ['half','whole',null]){
       q.lastBite=lastBite;t.preview('ending');const m=t.modal;
       m.time=15.415;r.step(.137);
       const green=v.scene.getObjectByName('도윤의 초록 반합'),red=v.scene.getObjectByName('붉은 반합');
       const count=k=>k?.children.filter(a=>a.name.startsWith('불에 구운 고기')).length||0;
       x.push([count(green),count(red)]);
       t.close();r.step(.07);
       if(v.scene.getObjectByName('반합 두 개가 놓인 빈자리'))throw Error('supper leaked across replay')
     }
   }finally{v.paint=paint}
   return x
 });
 assert.deepEqual(dishes,[[1,1],[2,0],[0,0]]);
 console.log('반합 두 개 · 숟가락과 손, 접시 사이의 높이(mm), 식량 보존, 수첩과 귀환',report,dishes)
}
