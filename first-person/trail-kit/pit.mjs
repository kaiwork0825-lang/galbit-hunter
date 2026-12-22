import {T,group} from '../../art/hunter/voxel.mjs';
import {abs,bank,blocked,clamp,cos,deck,hash,height,hypot,limit,max,min,
        protectedSite,sin,smooth,tau,wet,treesNear} from '../land.mjs';
import {Blocks,WOOD} from '../blocks.mjs';
import {goods,refusal,fuel,life} from './catalog.mjs';

const strike=2.22,duration=3.56,scale=.755;
const clock=c=>c.frontier.days*Outposts.cycle*c.dayLength+c.phase;
const trees=[];
const sample=Array.from({length:12},(_,i)=>[.615*sin(i*tau/12),.615*cos(i*tau/12)]);

function test(c,view,x,z){
 const bad=reason=>({x,z,reason});
 if(wet(c.hero.x/8,c.hero.y/8)||wet(x,z)||deck(x,z)||bank(x,z)<1.12)
   return bad('물에서 떨어진 마른 땅을 골라 주세요.');
 if(!Districts.allowed(c,8*x,8*z)||x<limit.west+1||x>limit.east-1||z<limit.north+1||z>limit.south-1)
   return bad('탐험 구역 안에 자리를 잡으세요.');
 if(protectedSite(x,z)||c.fires.near(8*x,8*z,7.6)||[c.camp,...c.journey.camps].some(a=>hypot(a.x/8-x,a.y/8-z)<7.1))
   return bad('야영지와 조사 지점에서 더 떨어져 주세요.');
 if(c.bodies.some(a=>hypot(a.x/8-x,a.y/8-z)<1.92))
   return bad('사냥감에서 떨어진 자리를 골라 주세요.');
 const y=height(x,z);
 let low=y,high=y;
 treesNear(x,z,1.68,trees);
 if(trees.length||blocked(x,z,.46))return bad('나무와 바위를 피해 자리를 골라 주세요.');
 for(const [dx,dz] of sample){
   const u=x+dx,v=z+dz,b=height(u,v);
   if(wet(u,v)||deck(u,v))return bad('마른 땅에서만 불을 피울 수 있어요.');
   if(blocked(u,v,.34)||protectedSite(u,v))return bad('조금 더 탁 트인 자리를 골라 주세요.');
   high=max(high,b);low=min(low,b)
 }
 for(const p of view.coverNear(x,z)){
   if(p.top>y+.073&&hypot(max(0,abs(x-p.x)-p.w),max(0,abs(z-p.z)-p.d))<.54)
     return bad('바위와 덤불을 피해 자리를 골라 주세요.')
 }
 if(high-low>.095)return bad('경사가 완만한 자리를 골라 주세요.');
 return {x,z,y:high,reason:''}
}

// Separate the ring, tinder and three sticks so their shadows settle in
// the same order as the hands. Reuse these geometries after the fire dies.
function buildParts(material){
 const parts=[];
 for(let j=0;j<5;j++){
   const b=new Blocks(new T.Group(),material,'여행자의 작은 불',0);
   if(!j){
     b.brick(0,-.185,0,.91,.232,.92,0x342627);
     for(let n=0;n<12;n++){
       const a=tau*n/12+.1,r=.685+.062*hash(n,84),h=.147+.085*hash(n,91);
       b.local(sin(a)*r,0,cos(a)*r,a);
       b.brick(0,-.218,0,.33,.218+h,.239,0x584d48);
       b.brick(-.014,h*.75,.003,.279,h*.32,.213,[0x87786b,0x76665c,0x948373][n%3]);
       b.brick(-.021,h*1.06,.01,.196,.014,.148,0x958575)
     }
   }else if(j===1){
     for(let n=0;n<41;n++){
       const a=2.4*n,r=.11+.342*hash(n,177);
       b.local(sin(a)*r,.041,cos(a)*r,a);
       b.brick(0,0,0,.217,.042+.056*hash(n,33),.077,[0x5b3927,0x88512a,0xbb8747,0x3f2927][n%4],WOOD)
     }
   }else{
     const a=[.267,.04,1.89][j-2],off=[.241,-.229,.032][j-2],len=j===4?1.027:1.119;
     b.local(sin(a)*off,j===4?.206:.078,cos(a)*off,a);
     b.brick(0,-.035,0,len,.138,.106,0x482823,WOOD);
     b.brick(0,-.008,0,len-.019,.085,.146,0x6d4027,WOOD);
     for(const sign of [-1,1]){
       const e=sign*len/2;
       b.brick(e,-.012,0,.014,.098,.089,0xd2894b,WOOD);
       b.brick(e,.004,0,.021,.067,.048,0x613325,WOOD);
       for(let n=0;n<8;n++)b.brick((n-3.5)*len/8,.096,.029*sign,len/8-.012,.009+.021*hash(n,j),.056,
         n===2||n===5?0x2c1f23:0x8e5631,WOOD)
     }
   }
   const m=b.flush()[0];m.name=['돌 두르기','마른 부스러기','첫 가지','두 번째 가지','세 번째 가지'][j];
   parts.push(m)
 }
 return parts
}

export function pitched(view,c,game){
 const {s}=game;
 const ring=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({transparent:true,opacity:.83,depthWrite:false}),sample.length);
 ring.name='모닥불 놓을 자리';ring.frustumCulled=false;ring.visible=false;
 view.scene.add(ring);view.skipReflection.push(ring);
 const pose=new T.Object3D();
 const active=new Map();
 let choosing=false,owner,parts;
 function prepare(){
   game.lower();game.wind.cancel();
   c.reading=null;c.hintTime=0;c.meals.noticeTime=0;
   if(c.tracking)game.core.key('KeyQ');
   choosing=true;owner=c.frontier.kit;
   game.sound('rustle')
 }
 function cancel(){
   if(!choosing)return false;
   choosing=false;s.spot=null;ring.visible=false;
   game.sound('click');return true
 }
 function locate(){
   const reach=clamp(2.57+.95*s.pitch,1.45,2.65);
   return test(c,view,s.x+sin(s.yaw)*reach,s.z-cos(s.yaw)*reach)
 }
 function confirm(){
   const k=c.frontier.kit;
   if(!choosing||owner!==k)return;
   const reason=refusal(c,goods[0]);
   if(reason){cancel();game.notice(reason);return}
   const a=locate();
   if(a.reason){game.sound('click');return}
   if(k.pits.length>=6){cancel();game.notice('앞서 피운 불이 꺼진 뒤 다시 시도하세요.');return}
   // Charge once, before the placing animation. Like shelter upgrades,
   // a reload restores the completed structure without charging again.
   c.wallet.trail.branches-=fuel;c.wallet.trail.flint--;
   const pit={x:a.x,z:a.z,end:clock(c)+life};
   k.pits.push(pit);
   c.meals.action={type:'kindle',pit,time:0,duration,strike,y:a.y,yaw:s.yaw};
   c.hero.moving=c.hero.running=false;
   c.meals.persist();game.core.clearInput();
   choosing=false;ring.visible=false;s.spot=null;game.sound('rustle')
 }
 function remove(a){
   view.scene.remove(a.node);
   const i=c.fires.all.indexOf(a);
   if(i>=0)c.fires.all.splice(i,1);
   active.delete(a.pit)
 }
 function add(pit){
   parts??=buildParts(view.material);
   const node=group(view.scene,'여행자의 모닥불');
   const base=sample.reduce((top,[dx,dz])=>max(top,height(pit.x+dx,pit.z+dz)),height(pit.x,pit.z));
   node.position.set(pit.x,base,pit.z);node.scale.setScalar(scale);
   for(const piece of parts)node.add(piece.clone());
   const p={x:pit.x*8,y:pit.z*8,name:'여행자의 모닥불',trailFire:true,built:true,
     get remaining(){return max(0,pit.end-clock(c))}};
   const a={node,p,pit,base,level:1,lit:false,portable:true,scale};
   active.set(pit,a);c.fires.all.push(a);return a
 }
 function camp(){
   const a=c.fires?.near();
   if(a?.portable&&a.p.remaining>0&&c.frontier.kit.pits.includes(a.pit))return a.p
 }
 function tick(){
   const k=c.frontier.kit,time=clock(c);
   for(let i=k.pits.length-1;i>=0;i--){
     const p=k.pits[i];
     if(time<p.end&&p.end<=time+life+1)continue;
     const a=active.get(p);
     if(a)remove(a);
     k.pits.splice(i,1);c.saveRequested=true
   }
 }
 function draw(){
   const k=c.frontier.kit;
   const outside=!c.tutorial&&!c.awaitDeparture;
   const ash=view.uniforms.ashRing.value;ash.w=0;
   let closest=22;
   for(const a of active.values())if(!outside||!k.pits.includes(a.pit))remove(a);
   if(!outside){ring.visible=false;return}
   const t=c.journey.rest?.trailTime??clock(c);
   for(const pit of k.pits){
     const remaining=pit.end-t;
     const a=active.get(pit)||add(pit);
     const build=s.craft?.pit===pit;
     const age=build?s.craft.time:duration;
     const d=hypot(s.x-pit.x,s.z-pit.z);
     a.node.visible=d<79&&remaining>0;
     a.lit=a.node.visible&&age>=strike;
     if(!a.node.visible)continue;
     if(d<closest){
       closest=d;
       ash.set(pit.x,a.base,pit.z,smooth(.01,.36,age))
     }
     const heat=.88*smooth(0,9,remaining);
     a.heat=heat;
     if(build)a.struckAt=c.now+strike-age;
     if(a.assembled&&!build)continue;
     a.node.children.forEach((m,j)=>{
       const u=smooth(0,.287,age-[.104,.39,.518,.828,1.11][j]);
       m.visible=u>0;
       if(j===0)m.scale.y=.05+.95*u;
       else{
         m.position.y=(1-u)*(.34+j*.037);
         m.rotation.z=(1-u)*(j%2?.41:-.54);
         m.scale.setScalar(smooth(0,.37,u))
       }
     });
     if(age>=1.5)a.assembled=true
   }
   const a=s.spot;
   ring.visible=!!a&&choosing;
   if(!ring.visible)return;
   ring.material.color.setHex(a.reason?0xff5929:0x95ffc2);
   ring.material.opacity=.87+.115*sin(4*s.t);
   for(const [i,[x,z]] of sample.entries()){
     const u=a.x+x,v=a.z+z;
     pose.position.set(u,max(.032,height(u,v))+.031,v);
     pose.rotation.y=tau*i/sample.length;pose.scale.set(.218,.049,.078);pose.updateMatrix();
     ring.setMatrixAt(i,pose.matrix)
   }
   ring.instanceMatrix.needsUpdate=true
 }
 function update(){
   if(choosing&&(owner!==c.frontier.kit||c.tutorial||c.peril.revive||c.threat?.alive||c.returning))cancel();
   s.spot=choosing?locate():null;
   s.craft=c.meals.action?.type==='kindle'?c.meals.action:null
 }
 return {prepare,cancel,confirm,update,tick,draw,locate,camp,get choosing(){return choosing}}
}
