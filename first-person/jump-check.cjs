const assert=require('node:assert/strict');
module.exports=async({page,key,ev,step},open)=>{
 await ev(()=>{TrailPlan.newSeed=()=>917});
 for(const k of ['Enter','Enter','k']){await key(k);await step(.05)}
 const clear=await ev(()=>{
   const {c,s,game,ground:g}=review;
 c.runSeed=917;c.frontier.permit=7;c.roaming.settle();c.peril.grace=600;c.tale.guide(false);
 const bridge=g.bridges[0];
 const near=(b,side,d,post,fraction=.5)=>{
  const {dx,dy}=b,len=b.length/8,posts=Math.max(2,Math.round((len-.6)/2.8)),gap=(len-.6)/posts;
  const a=.3+(post+fraction)*gap,cross=side*((b.r-1)/8-d);
  const x=b.x/8+dx*a+dy*cross,z=b.y/8+dy*a-dx*cross;
  Object.assign(c.hero,{x:x*8,y:z*8});game.reset();
  const yaw=Math.atan2(dy*side,dx*side);s.yaw=yaw;s.pitch=-.69;s.spent=60;game.camera(0);
  return {x,z,yaw}
 };
 const tick=(n,m=0,r=false)=>{const input={x:0,z:m,shift:r};for(let i=0;i<n;i++)game.update(1/60,input,true)};
 const across=(b,side)=>+(((b.r-1)/8-side*((s.x-b.x/8)*b.dy-(s.z-b.y/8)*b.dx))).toFixed(3);

   near(bridge,-1,1.52,1);
   c.hintTime=0;
   const clicks=[],play=MarshAudio.play;
   MarshAudio.play=(id,...args)=>{
     if(['bootsDown','leap','splash','step','report'].includes(id))clicks.push([id,c.touchMaterial||null]);
     return play(id,...args)
   };
   review.jumping={near,across,tick,b:bridge,clicks};
   tick(3);
   return [s.y,g.bridgeY,s.ammo,s.shots]
 });
 assert.equal(clear[0],clear[1]);
 await page.keyboard.down('w');await key('Space');await step(.218);
 const z=await ev(()=>{
    const {s,c}=review;
    return [s.y,!!s.air,!!c.airborne,!!c.meals.source,c.hero.stride]
 });
 assert(z[0]>clear[0]+.6&&z[1]&&z[2]&&!z[3]);
 await key('Space');await key('f');await key('g');await step(.248);
 await page.keyboard.up('w');
 const top=await ev(()=>[review.s.y,review.c.hero.stride,!!review.c.meals.action,!!review.c.meals.cook]);
 assert(top[0]-clear[0]>.81&&top[0]-clear[0]<.96&&z[4]===top[1]&&!top[2]&&!top[3]);
 await step(.48);
 const rope=await ev(()=>{
   const {c,s,jumping:j,ground:g}=review;
   return [s.y,g.railTop(s.x,s.z),s.perch,!!c.airborne,s.ammo,s.shots,j.clicks.slice(),!!c.meals.source]
 });
 assert.deepEqual(rope,[rope[1],rope[1],1,false,clear[2],clear[3],[['leap',null],['bootsDown','deck']],false]);
 await page.keyboard.down('d');await key('Space');await step(.418);
 await page.keyboard.up('d');await step(.584);
 const post=await ev(()=>{
    const {s,ground:g,c}=review;
    return [s.y,g.railTop(s.x,s.z),s.perch,c.onRail]
 });
 assert(post[0]-rope[0]>.33);assert.deepEqual(post,[post[1],post[1],1,true]);
 await page.keyboard.down('w');await key('Space');await step(.66);
 await page.keyboard.up('w');await step(.5);
 const splash=await ev(()=>{
   const {s,c,jumping:j}=review;return [s.land?.kind,s.splash?.force,j.clicks.slice(),s.perch,!!c.airborne,!!c.hero.aloft]
 });
 assert.equal(splash[0],'water');assert(splash[1]>.75);
 assert.deepEqual(splash[2].map(q=>q[0]),['leap','bootsDown','leap','bootsDown','leap','bootsDown']);
 assert.deepEqual(splash.slice(3),[0,false,false]);
 const edges=await ev(()=>{
    const {c,s,jumping:{near,tick,b,across},game,ground:g}=review;
    near(b,-1,1.52,1,.5);tick(74,1);
    const wall=across(b,-1);
    near(b,-1,1.52,1,.5);game.act('Space');tick(22,1);tick(72);
    const off=across(b,-1);tick(46,1);const stay=across(b,-1);
    tick(35,-1);const away=across(b,-1);
    near(b,-1,1.52,1,.5);game.act('aim');tick(42);game.act('Space');tick(16);
    const jump=[!!s.air,!!c.lens,s.shots];
    game.reset();const reset=[!!c.airborne,!!c.onRail,!!s.air,!!s.land,!!c.hero.aloft];
    const ward=g.bridges.find(q=>q.x===2858&&q.y===-2635);
    let gaps=0,closed=0;
    if(ward){
      const n=Math.max(2,Math.round((ward.length/8-.6)/2.8));
      for(let i=0;i<n;i++){
        near(ward,1,0,i,.5);
        const top=g.railTop(s.x,s.z);
        if(i%2===0&&top===-Infinity)gaps++;
        else if(i%2&&top>g.bridgeY)closed++;
        else throw Error('unexpected boardwalk rail '+i)
      }
    }
    return [wall,off,stay,away,jump,reset,gaps,closed]
 });
 assert(edges[0]>.32&&edges[1]>.24&&edges[1]<.37&&edges[2]>=edges[1]-.008&&edges[3]>.95,JSON.stringify(edges));
 assert.deepEqual(edges[4],[true,false,0]);assert(!edges[5].some(Boolean)&&edges[6]>0&&edges[7]>0);
 console.log('도약과 키 반복, 밧줄과 기둥에 착지, 물보라, 열린 난간, 조준 중 탄약 유지',rope.slice(0,4),post,edges);
 const ridge=await ev(()=>{
   const {game,ground:g,s,c,jumping:{tick},v,step}=review;
   const place=(x,z,yaw=0)=>{
     Object.assign(c.hero,{x:x*8,y:z*8});game.reset();s.yaw=yaw;
     s.spent=30;game.camera(0)
   };
   place(24,53);step(.085);
   const rocks=new Set();
   for(let x=14;x<37;x++)for(let z=43;z<64;z++)for(const b of v.coverNear(x,z))if(b.stone)rocks.add(b);
   for(const b of rocks){
     const {x,z,top}=b;
     if(top<g.floorY(x,z)+.21||g.blocked(x,z)||g.deck(x,z)||g.wet(x,z))continue;
     for(let k=0;k<8;k++){
       const yaw=k*Math.PI/4,dx=Math.sin(yaw),dz=-Math.cos(yaw);
       const u=x-1.34*dx,w=z-1.34*dz,y=g.floorY(u,w);
       if(top<y+.22||top>y+.859||g.wet(u,w)||g.deck(u,w))continue;
       if([0,.19,.38,.54,.79,1].some(t=>g.blocked(u+t*1.34*dx,w+t*1.34*dz)))continue;
       place(u,w,yaw);game.act('Space');tick(25,1);tick(42);
       if(s.perch!==2||Math.abs(s.y-top)>.03||Math.hypot(s.x-x,s.z-z)>.15)continue;
       const cap=s.y;
       tick(40,-1);tick(39);
       if(s.perch||s.air||Math.abs(g.floorY(s.x,s.z)-s.y)>.017)continue;
       return [rocks.size,y,cap,x,z]
     }
   }
   return [rocks.size]
 });
 assert.equal(ridge.length,5,'boulder landing '+JSON.stringify(ridge));
 console.log('낮은 바위에 올라섰다가 내려오기',ridge);
 const atlas=await ev(()=>{
   const {jumping:{near,tick},s,c,game,ground:g}=review;
   const gaps=[],miss=[];
   let count=0;
   for(const [i,b] of g.bridges.entries()){
     const length=b.length/8,n=Math.max(2,Math.round((length-.6)/2.8)),gap=(length-.6)/n;
     for(const side of [-1,1])for(const fraction of [0,.5]){
       const k=Math.max(1,Math.floor(n/2))-(fraction?1:0);
       const pt=near(b,side,0,k,fraction),y=g.railTop(pt.x,pt.z,.152);
       const opening=g.boardwalkExit(b,side,.3+(k+fraction)*gap,.152);
       if(opening){if(y!==-Infinity)gaps.push([i,side]);continue}
       near(b,side,1.42,k,fraction);tick(2);
       game.act('Space');tick(27,1);tick(46);count++;
       if(s.perch!==1||Math.abs(y-s.y)>.013||!Number.isFinite(y))miss.push([i,side,fraction,y,s.y,s.perch])
     }
   }
   return [g.bridges.length,count,gaps,miss]
 });
 assert.deepEqual(atlas.slice(2),[[],[]]);assert(atlas[0]===39&&atlas[1]>=152);
 console.log('실제 지도 다리와 양쪽 밧줄, 기둥',atlas);
 if(open){
   await page.close();
   const touch=await open({hasTouch:true,viewport:{width:844,height:390},isMobile:true,deviceScaleFactor:1});
   await touch.page.touchscreen.tap(422,331);
   await touch.key('Enter');await touch.step(.23);
   const point=await touch.ev(()=>{
     const {ui,s,c}=review;
     const b=ui.buttons.find(q=>q.id==='Space'),r=document.getElementById('field').getBoundingClientRect();
     if(!b)throw Error('missing jump '+ui.mode+' '+ui.buttons.map(o=>o.id));
     const hit=ui.buttons.filter(o=>o!==b&&o.x<b.x+b.w&&o.x+o.w>b.x&&o.y<b.y+b.h&&o.y+o.h>b.y);
     if(hit.length)throw Error('touch intersection '+hit.map(o=>o.id));
     return [r.x+(b.x+b.w/2)*r.width/960,r.y+(b.y+b.h/2)*r.height/540,s.y]
   });
   await touch.page.touchscreen.tap(point[0],point[1]);await touch.step(.34);
   assert(await touch.ev(y=>!!review.s.air&&review.s.y>y+.8&&!review.s.shots,point[2]),'touch jump');
   await touch.step(.8);assert(await touch.ev(()=>!review.s.air&&!review.s.shots),'touch landing');
   await touch.page.close();
   console.log('터치 점프 및 버튼 간격')
 }
};
