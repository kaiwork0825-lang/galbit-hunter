import {V,group} from '../art/hunter/voxel.mjs';
import {abs,max,min,PI,smooth,clamp,sin,cos,hypot,wet,deck,height,floorY,angle,atan2} from './land.mjs';
import {maple,willow} from './stream-leaves.mjs';
import {insideGlass} from './lake-sails.mjs';
import {otterPhoto} from './otter-catch.mjs';

const land=.816,grip=2.264,loose=4.079;
const alive=d=>d.a.alive&&!d.dead&&d.alert<.224&&d.walk<.31&&
  !(d.a.warning>0)&&d.a.activity!=='flee'&&d.a.state!=='run';
const crest=(a,b,c,d,t)=>smooth(a,b,t)*smooth(d,c,t);

// Reserve a wet stretch on both sides of the otter's muzzle. The two
// leaves can pass the nose, including their edges, without crossing
// a root, dock or raised sandbar. The animal's path is never adjusted.
function bend(v,d){
 const x=sin(d.yaw),z=cos(d.yaw);
 const reach=.511*d.k/.018;
 const allowed=(u,w)=>wet(u,w)&&!deck(u,w)&&height(u,w)<=0&&floorY(u,w)<=0&&
   !v.coverNear(u,w).some(o=>o.top>.022&&abs(u-o.x)<o.w+.048&&abs(w-o.z)<o.d+.048);
 for(const turn of [0,.276,-.276,.571,-.571]){
   const a=d.yaw+turn,dx=sin(a),dz=cos(a);
   const u=d.x+reach*x,w=d.z+reach*z;
   const path=(k,out)=>[u+dz*k+dx*out,w-dx*k+dz*out];
   let clean=true;
   for(let i=-14;i<=14&&clean;i++)for(const h of [-.06,.122,.272,.413]){
     const p=path(i*.081,h);
     if(!allowed(...p)){clean=false;break}
   }
   if(clean){
     const side=(d.a.id%2===0?1:-1);
     return {path,side,yaw:d.yaw,ox:d.x,oz:d.z}
   }
 }
}

// There is only one little race in the water at a time. Both meshes live
// in world space, outside the animal rig and the marksman's hit geometry.
export function otterLeaves(c,v,splash){
 const end=9.356;
 let pair,red,gold,clock=0,cool=0,r,note;
 const at=V(),tip=V(),aim=V(),away=V();
 function objects(){
   if(pair)return;
   pair=group(v.scene,'여울강 물 위의 경주');
   red=maple(pair);gold=willow(pair);
   red.scale.setScalar(1.093);gold.scale.setScalar(1.107);
   red.castShadow=gold.castShadow=false;
   pair.visible=false
 }
 function stop(){
   if(r)r.d.rig.userData.pendingLeaf=false;
   r=null;
   if(pair)pair.visible=false
 }
 function release(){
   if(!r||r.dropped)return;
   r.dropped=max(r.t,.00001);
   r.d.rig.userData.pendingLeaf=false;
   r.from=red.position.clone();
   r.tilt=red.rotation.clone();
   const p=r.bend.path(-r.bend.side*.548,.186);
   away.set(p[0],0,p[1]).sub(r.from);away.y=0;
   if(away.length()>.001)away.normalize()
 }
 function start(d){
   const lane=bend(v,d);
   if(!lane){cool=clock+2.345;return}
   objects();pair.visible=red.visible=gold.visible=true;
   d.rig.userData.pendingLeaf=true;
   r={d,bend:lane,t:0,look:0,next:0,first:!c.tale.q.leafOtter,
      jaw:d.rig.getObjectByName('Jaw'),back:d.rig.getObjectByName('Spine')};
   cool=clock+38.63
 }
 function cue(m,k,leaf,size){
   if(m[k])return;
   m[k]=true;
   const p=leaf.position;
   splash(p.x,p.z,size,'otter');
   MarshAudio.grove('float',p.x,p.z,k==='fell'?.66:.88)
 }
 function drift(m){
   const t=m.t,{path,side,yaw}=m.bend;
   // A narrow willow leaf passes just beyond the orange leaf. For a
   // moment both stems are in line. Then a whisker touches one of them.
   const advance=smooth(-1.7,7.493,t);
   const [a,b]=path(side*(1.012-2.037*advance),.301+.024*sin(t*2.12));
   const height=.008+.002*sin(t*4.71);
   gold.position.set(a,height+.912*(1-smooth(-.217,.625,t))-.082*smooth(7.345,9.187,t),b);
   gold.rotation.set(.047*cos(t*4),yaw-.7+.761*t,.054*sin(t*2)+.98*(1-smooth(0,.661,t)),'YXZ');
   if(t>=.635&&!m.light){m.light=true;splash(a,b,.096,'otter')}
   if(!m.dropped){
     if(m.flee)return;
     if(t>=grip)return;
     const touch=smooth(0,land,t),flow=clamp((grip-t)/(grip+.16));
     const [x,z]=path(side*.951*flow,.098+.046*flow*sin(4.79*t));
     red.position.set(x,.011+.002*sin(5*t)+1.397*(1-touch),z);
     red.rotation.set(.069*sin(5*t)+1.158*(1-touch),yaw+PI+side*(.43+flow*1.6),.071*cos(t*6)+.717*(1-touch),'YXZ');
     if(t>=land)cue(m,'fell',red,.173);
     return
   }
   const elapsed=t-m.dropped,p=m.from,q=m.tilt;
   const drop=.096+Math.sqrt(max(0,p.y-.011)/3.886);
   const air=smooth(0,drop,elapsed);
   const u=1-Math.exp(-.332*max(0,elapsed-drop));
   const slip=min(1,elapsed/drop);
   red.position.copy(p).addScaledVector(away,.316*drop*slip*slip*(2-slip)+.925*u);
   red.position.y=p.y+(.01-p.y)*(.647*slip+.353*air)+.0017*sin(t*4.31)*air-.094*smooth(8.338,end,t);
   red.rotation.set(q.x*(1-air)+.044*sin(4.71*t)*air,q.y+side*(air*.61+u*1.451),
      q.z*(1-air)+sin(PI*slip)*.313+air*.052*cos(t*4.91),'YXZ');
   if(elapsed>=drop)cue(m,'backIn',red,.255)
 }
 function begin(dt){
   clock+=dt;
   if(!r)return;
   if(r.t>end||dt>.31||c.tale?.modal||!c.marks.includes(r.d.a)||hypot(r.d.x-c.hero.x/8,r.d.z-c.hero.y/8)>33){
     stop();return
   }
   r.t+=dt;drift(r)
 }
 function pose(d,dt,swim,near){
   if(!(dt>0&&dt<.31))return;
   const t=d.rig.userData.dart;
   if(!r&&clock>=cool&&near&&swim&&t>2.225&&t<2.586&&alive(d)&&c.weather.rain<.665&&
      !c.tale.modal&&!c.journey.busy&&Districts.index(d.a.x,d.a.y)===1&&
      (d.a.id===10010||c.tale.q.leafOtter||c.tale.q.leafRace||c.tale.q.words?.[1]===1)){
      start(d);if(r)drift(r)
   }
   if(!r||r.d!==d)return;
   const {side,ox,oz}=r.bend,u=r.t;
   if(r.flee||u>4.511)return;
   if(!swim||!alive(d)||hypot(d.x-ox,d.z-oz)>.183||!near){
     r.flee=true;
     release();return
   }
   // First follow the moving stem. Brace with the hind legs, lift it
   // with a small roll of the muzzle and turn back into the current.
   const h=d.mouth,nod=crest(1.632,2.088,2.23,2.58,u);
   const lift=crest(grip,2.919,3.658,4.41,u);
   const chase=crest(.652,1.283,1.69,2.393,u);
   const peek=crest(2.39,3.127,3.438,4.236,u);
   const open=crest(1.99,2.114,2.237,2.34,u)+crest(3.87,4.072,4.18,4.318,u);
   const yaw=atan2(v.eye.position.x-d.x,v.eye.position.z-d.z);
   const toward=clamp(angle(yaw-d.yaw),-.96,.96);
   const twist=side*.514*chase+toward*.704*peek;
   const tilt=sin(u*12.8)*.126*crest(2.861,3.054,3.293,3.752,u);
   r.back.rotation.x+=.031*nod-.129*lift;
   r.back.rotation.y+=twist*.172;
   r.back.position.y+=1.297*lift;
   h.rotation.y+=twist*.83;
   h.rotation.x+=.068*nod-.145*lift;
   h.position.y+=.83*lift;
   h.rotation.z+=.127*side*peek+tilt;
   r.jaw.rotation.x+=.176*open;
   // The root follows the waterline and bobs with each stroke. Correct
   // just the remaining difference between the lower lip and the stem.
   const adjust=crest(1.738,2.197,4.089,4.497,u);
   if(adjust>0){
      h.updateWorldMatrix(true,false);
      tip.set(0,-3.923,10.183).applyMatrix4(h.matrixWorld);
      const dy=max(0,.016+.091*lift-tip.y)*adjust/d.k;
      r.back.position.y+=dy*.48;h.position.y+=dy*.52
   }
 }
 // Pin the very end of the stem to the posed jaw after its world
 // transform has been updated. This works even for a smaller animal.
 function hold(d,drop){
   if(!r||r.d!==d||r.dropped||r.t<1.782)return;
   const t=r.t,{side,yaw}=r.bend;
   const reach=smooth(1.782,grip,t),lift=smooth(grip,2.844,t);
   at.set(0,-3.923,10.183).applyMatrix4(d.mouth.matrixWorld);
   const heading=aim.set(0,0,1).transformDirection(d.mouth.matrixWorld);
   const a=atan2(heading.x,heading.z),shift=angle(a-yaw);
   // Tilt the blade only as far as the free end can clear the water.
   const sag=min(.068+lift*(.415+.074*sin(t*9.69)),max(0,at.y-.01)/.228);
   const turn=yaw+PI+shift+side*(.429-.857*lift);
   red.rotation.set(red.rotation.x*(1-reach)-sag*reach,
        turn+(1-reach)*angle(red.rotation.y-turn),
        red.rotation.z*(1-reach)+(.103*side+.131*sin(t*12.6))*lift,'YXZ');
   tip.set(0,.002,.106).multiply(red.scale).applyQuaternion(red.quaternion);
   at.sub(tip);
   red.position.lerp(at,reach);
   if(!r.lifted&&t>2.73){
      r.lifted=true;
      drop?.(red.position.x,red.position.y,red.position.z,2,yaw);
      MarshAudio.grove('swimStroke',d.x,d.z,.532,d.a)
   }
   if(t>=loose)release()
 }
 function see(dt){
   if(!r||r.look>=3||r.dropped||r.t<2.721||r.t>4.014||!(dt>0)||!alive(r.d)||c.book.opened||c.paused||c.tale.modal||c.threat?.alive)return;
   if(clock<r.next)return;
   r.next=clock+.092;
   const p=aim.copy(red.position),depth=-p.applyMatrix4(v.eye.matrixWorldInverse).z;
   if(depth<.37||depth>(c.lens?27:11.356))return;
   p.copy(red.position).project(v.eye);
   const x=.5+.5*p.x,y=.5-.5*p.y;
   if(p.z<=0||p.z>=1||x<.082||x>.918||y<.128||y>.871||!insideGlass(c.lens,x,y))return;
   const patch=clamp(.051/(depth*Math.tan(v.eye.fov*PI/360)),.005,.217);
   if(v.covered(x,1-y,patch/v.eye.aspect,patch,depth-.074,true)>.35)return;
   r.look++;
   if(r.look!==3)return;
   if(r.first){
     c.tale.q.leafOtter=true;c.saveRequested=true;
     const line=c.tale.q.leafRace==='maple'?'이번에도 내 단풍잎을 가져갔어.':'도윤아. 커피는 저 녀석한테 사야겠다.';
     note={at:clock,line}
   }
 }
 function activity(a){
   if(a?.kind!=='otter'||!a.alive||a.warning>0||a.state==='run')return;
   if(!r||r.d.a!==a||!alive(r.d)||r.look<3||r.t<2.73||r.t>5.21){
     const fish=otterPhoto(a,v);
     if(fish==='held')return '피라미를 먹는다';
     if(fish==='dip')return '물속을 뒤진다';
     if(fish==='leap')return '물고기를 쫓는다';
     return
   }
   return r.dropped?'단풍잎을 놓았다':'단풍잎을 입에 문다'
 }
 function line(){
   if(note&&clock-note.at<3.315&&!c.tale.modal&&!c.threat?.alive&&!c.work&&!c.returning&&!c.meals.action)return note.line
 }
 function caption(p,ui){
   const s=line();
   if(!s||c.lens||ui.hide||ui.kit||ui.mode!=='play'||c.hintTime>0)return;
   p.bevel(281,115,398,36,'#211714eb',4);
   p.text(s,480,134,16,'#ffdfad','center',false,1)
 }
 return {begin,pose,hold,see,activity,caption,line,
   remove(d){if(r?.d===d)stop()},...(__DEBUG__?{info:()=>({r,red,gold,note,clock})}:{})}
}
