// A fresh, isolated field page. Exercise the visible rigs and their spatial
// audio events together, keeping the system cursor out of the simulation.
module.exports=async function groveCheck({ev,key,step,page}){
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.1);
 const result=await ev(()=>{
   const {s,c,e,v,draw,game,ui}=review;
   const check=(ok,why)=>{if(!ok)throw Error('grove: '+why)};
   check(ui.playing&&!c.tutorial,'entered field');
   const find=name=>v.scene.getObjectByName(name);
   const squirrel=find('청설모'),family=find('오리 가족'),waves=find('오리 가족의 잔물결'),flock=find('기러기 떼');
   const meshes=[squirrel,family,waves,flock];
   check(meshes.every(m=>m?.isInstancedMesh),'all visitors and wakes');
   const paint=v.paint,voice=MarshAudio.grove,marks=c.marks,glass=c.frontier.profile.glass;
   const calls=[],count=name=>calls.filter(k=>k.name===name).length;
   const state=m=>m.userData.state;
   const quick=t=>{v.uniforms.clock.value=t;v.beforePaint[0](e.position,t)};
   function move(x,y){
     c.hero.x=x;c.hero.y=y;s.x=x/8;s.z=y/8;
     e.position.set(s.x,s.y+1.08,s.z);e.updateMatrixWorld()
   }
   function visit(x,y,t,yaw,pitch,ground=.54){
     s.y=ground;
     move(x,y);
     Object.assign(s,{crouch:true,creep:1,walk:0,run:0,track:false,stowed:true,time:t,yaw,pitch});
     Object.assign(c.weather,{cover:.08,rain:0,wind:.14,wet:0,fog:0,snow:0,pulse:0});
     c.sun=Daylight.path(.19);
     game.camera(0);draw(true);calls.length=0
   }
   function tick(n){
     for(let j=0;j<n;j++){
       c.now+=.05;s.time+=.05;draw(false,.05);
       for(const m of meshes)check(m.count<=m.instanceMatrix.count,m.name+' instance overflow')
     }
   }
   function render(){
     v.paint=paint;
     const before=calls.length;
     draw(true);draw(true);
     check(calls.length===before,'no duplicate calls on frozen display');
     check(v.gpu.getContext().getError()===0,'WebGL draw');
     for(const m of meshes)if(m.visible)check(m.instanceMatrix.array.every(Number.isFinite),m.name+' pose');
     v.paint=quick
   }
   try{
     c.marks=[];v.paint=quick;
     MarshAudio.grove=(name,x,z,gain=1)=>{
       check([x,z,gain].every(Number.isFinite)&&gain>0,'finite audio position');
       calls.push({name,x,z,t:s.time});voice(name,x,z,gain)
     };
     // Quietly approach the birch pair to the east of the first bridge.
     visit(317,336,24,1.997,-.377,1.056);
     c.frontier.profile.glass=1;game.act('KeyZ');
     check(c.lens?.glass,'observation through field glasses');
     s.aim=1;game.camera(0);
     check(e.fov<30,'magnified field');
     const nut=squirrel.userData,home=nut.home;
     check(squirrel.visible&&state(squirrel)==='eat'&&home.x===339/8&&home.z===346/8,'birch feeding site');
     const screen=squirrel.position.clone().project(e);
     check(screen.z<1&&Math.hypot(screen.x,screen.y)<.19,'squirrel centered in binoculars');
     let chew=0;
     for(let i=0;i<36;i++){tick(1);chew=Math.max(chew,nut.bite)}
     const bites=count('nibbleNut');
     check(chew>.52&&bites>=2&&bites<=5,'mouth and nibbling');
     check(calls.filter(a=>a.name==='nibbleNut').every(a=>Math.hypot(a.x-home.x,a.z-home.z)<.03),'nibble location');
     render();game.lower();s.aim=0;game.camera(0);
     move(339,335);tick(2);
     check(state(squirrel)==='watch'&&!count('scold'),'crouched observer');
     s.crouch=false;s.creep=0;tick(2);
     check(state(squirrel)==='bolt'&&count('scold')===1,'alarm on close approach');
     tick(26);
     check(state(squirrel)==='climb'&&squirrel.position.y>home.y+.25,'land on trunk');
     tick(20);render();
     const scratches=count('claw');
     check(state(squirrel)==='cling'&&squirrel.position.y>nut.tree.y+1.8&&
       Math.hypot(squirrel.position.x-nut.tree.x,squirrel.position.z-nut.tree.z)<.4,'trunk grip');
     check(count('scold')===1&&scratches>=2&&scratches<=6&&count('nibbleNut')===bites,'claws replace feeding');

     // Feed undisturbed, then startle all four ducklings. Every wake
     // should remain attached to the same individual through the turn.
     visit(160,439,34,-.43,-.28);
     const chicks=family.userData.chicks;
     check(family.visible&&state(family)==='swim'&&chicks.length===4,'family of five');
     tick(60);render();
     check(state(family)==='feed'&&count('hen')===1&&count('peep')===2&&count('dabble')===1,'feed and answer');
     check(waves.visible&&waves.count===5&&waves.geometry.getAttribute('flow').getZ(0)<1,'five wakes and feeding ring');
     const before=chicks.map(a=>[a.x,a.z]);
     s.shots++;tick(18);render();
     check(state(family)==='flee'&&count('hen')===2,'one warning call');
     for(const [i,a] of chicks.entries()){
       const m=waves.instanceMatrix.array,k=(i+1)*16;
       check(a.fear>.95&&Math.hypot(a.x-before[i][0],a.z-before[i][1])>.02,'chick follows '+i);
       check(Math.hypot(m[k+12]-a.x,m[k+14]-a.z)<.001,'chick wake '+i)
     }
     const peeps=count('peep');

     // The next flight starts from a world-space origin set by the
     // observer's position. Turning the camera must not move the flock.
     visit(160,439,96,Math.PI/2,.29);
     const lead=flock.userData;
     check(state(flock)!=='away'&&flock.count>=84,'formation in view');
     const z=lead.z,x=lead.x,parts=flock.count;
     s.yaw-=.73;game.camera(0);draw(false,0);
     check(lead.x===x&&lead.z===z,'world anchored flight');
     tick(40);render();
     check(Math.abs(lead.z-z)>14&&Math.abs(lead.z-z)<17,'flight speed');
     tick(120);
     const honks=count('geese');
     check(honks>=3&&honks<=4,'staggered geese calls');
     c.weather.rain=1;tick(2);render();
     check(!flock.count&&state(flock)==='away'&&!family.visible,'heavy rain shelter');
     return {bites,scratches,peeps,geese:parts/12,honks}
   }finally{
     v.paint=paint;c.marks=marks;MarshAudio.grove=voice;
     if(glass===undefined)delete c.frontier.profile.glass;else c.frontier.profile.glass=glass
   }
 });
 console.log('청설모 먹이와 나무타기 · 오리 네 마리와 어미의 먹이·도주 · 기러기 편대와 울음',result)
};
