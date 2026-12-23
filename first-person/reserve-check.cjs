// Offline regional walks. Only the survey seed, the chapter permit and the
// observer's starting position are chosen here. Wildlife, clocks, collisions
// and resident interaction use the running first-person build.
const assert=require('node:assert/strict');
module.exports=async function reserves({ev,key,page,step}){
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.14);
 const press=async k=>{await key(k);await step(.07)};
 const click=async id=>{
   const point=await ev(id=>{
     const hit=review.ui.buttons.find(b=>b.id===id);
     const b=document.getElementById('field').getBoundingClientRect();
     return hit&&[b.x+b.width*(hit.x+hit.w*.5)/960,b.y+b.height*(hit.y+hit.h*.5)/540]
   },id);
   assert(point,'missing '+id);
   await page.mouse.click(...point);await step(.07)
 };
 await ev(()=>{
   const {c}=review;
   if(!review.ui.playing||Districts.open(c,1))throw Error('starting permit');
   if(!Districts.boundary(c,-2398,-49))throw Error('delta opened prematurely')
 });
 await press('Escape');await press('2');
 assert.equal(await ev(()=>review.ui.guide),1);
 await press('ArrowRight');assert.equal(await ev(()=>review.ui.guide),2);
 await click('guide0');await click('reset');
 assert(await ev(()=>review.ui.confirm&&review.ui.buttons.length===2));
 const sens=page.getByRole('slider',{name:'시점 감도'});
 assert.equal(await page.getByRole('slider').count(),0,'ranges hidden on confirmation');
 await press('Escape');
 assert(await ev(()=>!review.ui.confirm&&review.ui.mode==='menu'));
 assert.equal(await page.getByRole('slider').count(),2);
 assert.equal(await sens.inputValue(),'100');
 const pausedFrame=await ev(()=>review.v.gpu.info.render.frame);
 const box=await sens.boundingBox();
 await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
 await page.mouse.down();
 await page.mouse.move(box.x-20,box.y+box.height/2,{steps:6});
 await page.mouse.up();
 assert.equal(await sens.inputValue(),'30');
 await key('End');await click('sensUp');
 assert.equal(await sens.inputValue(),'170');
 await click('sens');await click('sensDown');await key('ArrowRight');
 assert.equal(await sens.inputValue(),'96');
 assert.deepEqual(await ev(()=>[review.ui.guide,review.ui.music,review.ui.sens]),[0,20,96]);
 assert.equal(await ev(()=>review.v.gpu.info.render.frame),pausedFrame,'slider leaves the paused landscape in place');
 await click('hide');await click('resume');
 assert(await sens.isHidden());
 assert(await ev(()=>{
   const {ui,s}=review,prefs=JSON.parse(localStorage.getItem('fp.view.v1'));
   const turn=dx=>document.dispatchEvent(new MouseEvent('mousemove',{movementX:dx}));
   const before=s.yaw;
   turn(40);const delta=s.yaw-before;turn(-40);
   return ui.playing&&ui.simple&&prefs.simple&&prefs.sensPercent===96&&prefs.musicPercent===20&&
     Math.abs(Math.sin(delta)-Math.sin(40*.00213*.96))<1e-8
 }),'saved sensitivity scales actual camera movement');
 await press('h');await press('h');await press('q');
 assert(await ev(()=>!review.ui.hide&&review.s.track));
 await press('q');
 const result=await ev(()=>{
   const {s,c,e,v,draw,game,step}=review;
   const check=(ok,why)=>{if(!ok)throw Error('reserve: '+why)};
   const find=name=>v.scene.getObjectByName(name);
   const emit=MarshAudio.grove,events=[];
   MarshAudio.grove=(name,...args)=>{events.push(name);emit(name,...args)};
   const paint=v.paint;
   function visit(x,y,yaw=0,pitch=-.12,time=.21){
     v.paint=paint;
     Object.assign(c.hero,{x,y,moving:false});
     Object.assign(s,{yaw,pitch,crouch:true,creep:1,down:1,stowed:true});
     step(.065);
     c.sun=Daylight.path(time);
     Object.assign(c.weather,{cover:.09,rain:0,wind:.18,wet:0,fog:.08,snow:0,pulse:0});
     draw(true);
     check(v.gpu.getContext().getError()===0,'invalid frame at '+x+','+y);
     v.scene.traverseVisible(o=>{
       if(o.geometry?.boundingSphere)check(isFinite(o.geometry.boundingSphere.radius),'geometry '+o.name)
     });
     v.paint=t=>{v.uniforms.clock.value=t}
   }
   function frame(dt){
     c.now+=dt;s.time+=dt;draw(false,dt)
   }
   c.runSeed=917;c.frontier.permit=1;c.roaming.settle();
   visit(-2392,-29);
   check(Discoveries.near(c)?.id===1,'original survey point');
   const hull=find('복만의 쪽배'),rope=find('닻줄');
   check(hull?.parent.visible&&rope,'mooring');
   hull.updateWorldMatrix(true,false);
   const pos=hull.getWorldPosition(e.position.clone());
   check(pos.y>.001&&pos.y<.113&&Marsh.wet(pos.x*8,pos.z*8),'keel above water');
   const start=hull.rotation.x,slack=rope.rotation.x;
   for(let i=0;i<280;i++)frame(.05);
   check(events.includes('mooring')&&Math.abs(start-hull.rotation.x)>.0001&&Math.abs(slack-rope.rotation.x)>.00001,'animated line');
   check(!Marsh.wet(-2411,-57)&&Crossings.at(-2411,-57)?.approach,'walkable landing');
   // Leave the streaming range so the first idle cycle starts when seen.
   visit(-1831,-261);
   const a=c.marks.find(a=>a.kind==='otter'&&a.id===1809);
   check(a&&a.alive,'original otter');
   visit(a.x-51,a.y-42);
   const otter=v.scene.children.find(o=>o.name==='otter'&&Math.abs(o.position.x-a.x/8)<.01);
   const fry=otter?.getObjectByName('Silver fry');
   check(fry,'fish in real otter rig');
   let count=0,size=0;
   for(let i=0;i<150;i++){
     frame(1/30);
     if(fry.visible){count++;size=Math.max(size,fry.scale.x)}
   }
   check(count>25&&count<75&&size>.95&&!fry.visible,'catch and swallow '+[count,size,fry.visible,a.x,a.y,a.state]);
   check(v.uniforms.impulses.value.slice(4).some(r=>Math.abs(r.x-a.x/8)<.72&&r.w>=.34),'fishing ripple');
   c.frontier.permit=2;c.roaming.settle();
   visit(-2421,-1163);
   const bird=find('오색딱따구리');
   check(bird?.visible&&bird.userData.tree?.wood===2,'pine visitor');
   const at=bird.position.clone(),before=events.length;
   for(let i=0;i<130;i++)frame(1/30);
   const taps=events.slice(before).filter(n=>n==='tapBark').length;
   check(taps===11&&bird.position.y>at.y+.11&&bird.userData.state==='listen','drum and climb '+[taps,bird.userData.state,bird.position.y-at.y]);
   s.shots++;
   for(let i=0;i<16;i++)frame(1/30);
   check(bird.userData.state==='fly'&&bird.position.distanceTo(at)>.5&&events.includes('chip'),'disturbed bird takes flight');
   c.frontier.permit=3;c.roaming.settle();
   visit(-2821,-2368,.86,.12,.62);
   const falls=Terrain.falls.find(f=>f.x===-2650),spray=find('폭포 물보라');
   check(spray?.visible&&spray.geometry.instanceCount>20,'mist bank in cloud gorge');
   check(v.uniforms.sprayLine.value.every((p,i)=>p.x*8===falls.veils[i][0]&&p.y*8===falls.veils[i][1]),'sources match each curtain');
   visit(-2910,-2470,1.22);
   check(Discoveries.near(c)?.id===3,'mill sketch');
   const wheel=find('물레바퀴'),splash=find('바퀴에 맺힌 물방울');
   wheel.updateWorldMatrix(true,false);
   const axle=wheel.getWorldPosition(e.position.clone()),angle=wheel.rotation.z;
   check(Marsh.wet(axle.x*8,axle.z*8)&&axle.y>1.8&&axle.y<2.12,'wheel contacts stream');
   check(Crossings.at(-2902,-2465)?.approach&&!Marsh.wet(-2902,-2465),'inspection walkway');
   let drops=0;
   for(let i=0;i<155;i++){frame(1/30);drops=Math.max(drops,splash.count)}
   const paddles=events.filter(n=>n==='paddle').length;
   check(paddles>=4&&paddles<=7&&events.includes('axle')&&wheel.rotation.z-angle>2.5&&drops>12,'blade splash '+[paddles,drops,wheel.rotation.z-angle]);
   visit(-2112,-1026);
   check(!spray.visible&&v.uniforms.lip.value.z===0,'clear distant spray');
   c.frontier.permit=4;c.roaming.settle();
   visit(169,-2598,-1.41,-.069,.23);
   const buoy=find('낚시찌'),rod=find('초승달 대나무 낚싯대'),light=v.uniforms.jetty.value;
   check(Discoveries.near(c)?.id===4&&Crossings.at(165,-2598)?.approach,'lake jetty and journal');
   buoy.updateWorldMatrix(true,false);
   const label=buoy.getWorldPosition(e.position.clone());
   check(Marsh.wet(label.x*8,label.z*8)&&Math.abs(label.y)<.09,'float over open water');
   check(light.w<.04,'daylight lamp');
   c.sun=Daylight.path(1.03);
   let bite=0,depth=0;
   for(let i=0;i<149;i++){
     frame(1/30);
     if(rod.userData.state==='bite')bite++;
     depth=Math.min(depth,buoy.position.y)
   }
   const floatEvents=events.filter(n=>n==='float').length;
   check(floatEvents===3&&depth<-.09&&light.w>.75&&bite>12&&bite<45,'float, rod and guide light '+[floatEvents,depth,light.w,bite]);
   c.phase=.04*c.dayLength;
   const white=c.marks.find(a=>a.kind==='swan'&&a.id===4206);
   check(white&&white.alive,'lake swan in resident census');
   visit(white.x+36,white.y+79,-.39,-.046,.04);
   const sails=v.scene.children.find(o=>o.name==='swan'&&o.userData.subject===white.uid);
   const wing=sails.getObjectByName('Wing1'),left=sails.getObjectByName('Wing-1');
   let spread=0,wetBeats=0;
   const onSplash=game.animals.onSplash;
   game.animals.onSplash=(x,z,power,kind)=>{
     if(kind==='swan'&&power===.42&&Math.hypot(x-white.x/8,z-white.y/8)<.25)wetBeats++;
     onSplash(x,z,power,kind)
   };
   for(let i=0;i<250;i++){
     frame(1/30);
     if(sails.userData.display>.84&&wing.visible&&left.visible&&wing.scale.x>.8&&left.scale.x>.8)spread++
   }
   game.animals.onSplash=onSplash;
   check(spread>39&&wetBeats===2&&!wing.visible&&!left.visible&&!white.flight,'morning swan '+[spread,wetBeats,white.flight,white.state]);
   c.frontier.permit=5;c.roaming.settle();
   visit(2455,-2392,.164,.092,.16);
   check(Discoveries.near(c,64)?.id===5,'wind bell survey');
   check(v.uniforms.alpine.value>.98&&v.uniforms.peaks.value.image.width===2048,'high mountain horizon');
   const bell=find('바람종'),clapper=find('바람종 추');
   let angleAtStrike=0,bodySwing=0;
   for(let i=0;i<126;i++){
     const before=events.length;frame(1/30);
     if(events.slice(before).includes('bell'))angleAtStrike=Math.abs(clapper.rotation.z);
     bodySwing=Math.max(bodySwing,Math.abs(bell.rotation.z))
   }
   check(angleAtStrike>.34&&bodySwing>.017,'clapper contacts bronze '+[angleAtStrike,bodySwing]);
   visit(2953,-2916,.714,-.07,.137);
   const track=find('눈 위의 발자국'),powder=find('전나무에서 떨어지는 눈');
   const prior=events.length;
   Object.assign(s,{crouch:false,creep:0,track:false});
   let flakes=0;
   for(let i=0;i<71;i++){
     step(.05,{x:0,z:1,shift:false});
     flakes=Math.max(flakes,powder.count)
   }
   const prints=track.userData.prints;
   check(prints>=7&&prints<=14&&track.visible&&track.geometry.instanceCount<=216,'fresh boot prints '+prints);
   check(flakes>12&&events.slice(prior).includes('bough')&&events.slice(prior).includes('settle'),'fir discharges powder '+[flakes,events.slice(prior)]);
   c.weather.snow=1;
   for(let i=0;i<116;i++)frame(.125);
   check(!track.visible&&track.userData.prints===0,'snow fills the trail');
   c.frontier.permit=6;c.roaming.settle();
   visit(2610,-1472,.01,.11,.15);
   const rain=find('단풍비');
   let leaves=0,feeding=0;
   c.weather.wind=.51;
   for(let i=0;i<141;i++){
     frame(.05);
     leaves=Math.max(leaves,rain.userData.state.active)
   }
   check(leaves>9&&events.includes('sift'),'real leaf fall '+leaves);
   visit(3570,-1144,.01,-.12,.26);
   check(Discoveries.near(c,64)?.id===6,'hive survey');
   const bees=find('마지막 꿀을 모으는 벌');
   for(let i=0;i<190;i++){
     frame(.045);
     feeding=Math.max(feeding,bees.userData.state.feeding);
     check(bees.count<=bees.instanceMatrix.count,'bee capacity')
   }
   check(feeding>=2&&events.includes('bee'),'nectar stop and fly-by '+feeding);
   c.weather.rain=.54;
   for(let i=0;i<90;i++)frame(.05);
   check(bees.count===0,'bees shelter in rain');
   c.weather.rain=0;c.sun=Daylight.path(1.13);
   for(let i=0;i<90;i++)frame(.05);
   check(!bees.visible,'bees settle at night');
   c.sun=Daylight.path(.14);
   let departures=0;
   for(let i=0;i<84;i++){
     frame(.05);departures=Math.max(departures,bees.userData.state.away)
   }
   check(bees.visible&&departures>2,'bees leave at daybreak '+JSON.stringify([departures,bees.count,bees.userData.state]));
   c.frontier.permit=7;c.roaming.settle();
   visit(3599,186,-1.79,.043,1.11);
   check(Discoveries.near(c,64)?.id===7,'guardian survey target');
   const temple=find('범바위 수호목'),moth=find('등불의 밤나방'),tags=temple.children.filter(o=>o.name==='나루의 나무패');
   check(tags.length===3&&light.x>445&&light.w>.51&&moth.visible&&moth.count===15,'lamp and moths at night');
   c.weather.wind=.39;
   let knocks=0;
   for(let i=0;i<380;i++){
     const log=events.length;frame(.025);
     if(!events.slice(log).includes('charm'))continue;
     const [l,m,r]=tags.map(o=>Math.sin(o.rotation.x));
     const gap=Math.min(.149+.375*(m-l),.149+.299*(r-m));
     check(gap<.14&&gap>.116,'tags must touch '+gap);knocks++
   }
   check(knocks>0,'no wooden chime');
   c.weather.rain=1;frame(.2);check(!moth.visible,'moths in the rain');
   c.sun=Daylight.path(.24);c.weather.rain=0;frame(.2);
   check(light.w===0&&!moth.visible,'shrine daylight');
   visit(3920,-109,-2.79,-.168,.941);
   const bat=find('물 위를 스치는 박쥐'),startCalls=events.length;
   check(Math.hypot(light.x-s.x,light.z-s.z)>48,'lamp remains at the shrine');
   s.time=26.39;
   let drifts=0,lowest=99;
   for(let i=0;i<152;i++){
     frame(1/24);
     const pass=bat.userData.state;
     if(!pass)continue;
     check(bat.count<=bat.instanceMatrix.count&&pass.y>=.045,'bat span and altitude');
     if(pass.y<.31){
       check(Marsh.wet(pass.x*8,pass.z*8)&&!Crossings.at(pass.x*8,pass.z*8),'bat dipped over a path');
       drifts++;lowest=Math.min(lowest,pass.y)
     }
   }
   check(drifts>4&&events.slice(startCalls).includes('bat'),'bat glide over real water '+drifts);
   s.shots++;frame(.06);check(!bat.visible,'bats startled by a shot');
   c.sun=Daylight.path(.435);frame(.06);check(!bat.visible,'bats in daytime');
   visit(2996,119,.34,-.21,.335);
   check(light.w===0,'lamp leaks beyond the shrine');
   check(find('가라앉은 나무배')&&Marsh.wet(3008,100)&&!Crossings.at(3008,100)&&
      !c.collider(3008/8,100/8),'wreck must not change the ferry channel');
   v.paint=paint;MarshAudio.grove=emit;
   check(Object.keys(localStorage).filter(x=>x.startsWith('goldmarsh.')).every(k=>localStorage[k]==='2D preserved'),'save separation');
   return {drifts,lowest,knocks,leaves,feeding,prints,flakes,spread,wetBeats,bite,paddles,drops,taps,otter:count,events:events.filter(n=>n==='mooring').length}
 });
 console.log('야외 안내 · 일시정지 · 여울강 부두와 수달 · 잣나무의 딱따구리 · 구름 폭포와 물레방아 · 은달 호수의 입질과 고니 · 별빛 설산 눈길과 종탑 · 단풍령 단풍비와 벌통 · 범바위 수호목과 박쥐, 나무배',result)
};
