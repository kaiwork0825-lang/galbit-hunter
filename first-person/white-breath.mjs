import {group} from '../art/hunter/voxel.mjs';
import {Blocks} from './blocks.mjs';
import {height,treesNear,blocked,obstacleBetween,snowy,angle,PI,sin,cos,atan2,hypot,abs,clamp} from './land.mjs';
import {earth,impression} from './earth-signs.mjs';

// One unseen visitor in the snow. Choose the side while the hunter
// approaches. Turning the camera after the first noise cannot move it.
export function lookBackSite(eye,yaw,field){
 const trees=[];treesNear(eye.x,eye.z,10.7,trees);
 let best=-Infinity,visit;
 function test(x,z,tree,bank=false){
   const dx=x-eye.x,dz=z-eye.z,d=hypot(dx,dz);
   if(d<3.14||d>9.04||hypot(x-field.x,z-field.z)<3.35)return;
   const at=atan2(dx,-dz),rear=abs(angle(at-yaw-PI));
   if(rear>(bank?1.365:1.115)||!snowy(Land.region(x*8,z*8),x,z))return;
   const h=height(x,z),side=angle(at-yaw)>0?1:-1;
   if(h<.09||abs(eye.y-h)>3.32||blocked(x,z,.371))return;
   // Do not leave a caption for a track that is hidden behind a bank.
   if(obstacleBetween(eye,{x,y:h+.073,z})!==Infinity)return;
   const turn=at+PI+side*.16,ax=sin(turn),az=-cos(turn);
   const steps=[];
   let tilt=0;
   for(let i=0;i<3;i++){
     const k=2-i,u=i===1?.206:-.116,r=k*(.384+.146*k);
     const a=x-ax*r-az*u*side,b=z-az*r+ax*u*side;
     if(height(a,b)<.09||!snowy(Land.region(a*8,b*8),a,b)||blocked(a,b,.241)||hypot(a-field.x,b-field.z)<2.68)return;
     tilt+=abs(height(a,b)-h);
     steps.push({x:a,z:b,yaw:turn+.09*sin(i*4.1)-k*.286*side})
   }
   const score=(tree?3.76:0)-abs(d-4.88)*.49-abs(rear-.526)*1.16-tilt;
   if(score<=best)return;
   const last=steps[2];
   if(obstacleBetween(eye,{x:last.x,y:height(last.x,last.z)+.055,z:last.z})!==Infinity)return;
   best=score;visit={x:last.x,z:last.z,y:height(last.x,last.z),turn,steps,tree}
 }
 for(const tree of trees){
   if(!tree.frost)continue;
   const at=atan2(tree.x-eye.x,eye.z-tree.z);
   for(const i of [-1,1])for(const off of [.56,1.094]){
     const side=(tree.r+off)*i;
     test(tree.x-.89*sin(at)+side*cos(at),tree.z+.89*cos(at)+side*sin(at),tree)
   }
 }
 if(!visit)for(const d of [4.7,5.38,3.54,6.98])for(const off of [-.64,.5,-.36,.884,-.92,.21,.059,-1.09,1.096]){
   const a=yaw+PI+off;
   test(eye.x+d*sin(a),eye.z-d*cos(a))
 }
 // Where the shore narrows, the only dry route can run almost
 // parallel to the water, just behind the listener's shoulder.
 if(!visit)for(const d of [4.273,3.356,5.55,7.88,8.64])for(const off of [1.224,-1.224,1.356,-1.356,.97,-.97,.69,-.69,0]){
   const a=yaw+PI+off;
   test(eye.x+d*sin(a),eye.z-d*cos(a),null,true)
 }
 if(visit&&!visit.tree){
   let near=3.83;
   for(const tree of trees){
     if(!tree.frost)continue;
     const d=hypot(tree.x-visit.x,tree.z-visit.z);
     if(d<near){near=d;visit.tree=tree}
   }
 }
 return visit
}
function press(root,p,i){
 const node=group(root.node,'새로 눌린 눈 '+(i+1)),b=new Blocks(node,root.material,'뒤에 남은 범의 자국',0);
 const side=i===2?.45:.367;
 for(let j=0;j<14;j++){
   const theta=j*2.408,r=side*(.526+.168*cos(j*3.57));
   const x=p.x+sin(theta)*r,z=p.z+cos(theta)*r;
   earth(b,x,z,.047,.054,0xdbecf4,.008);earth(b,x+.013,z,.034,.032,0xfffaf1,.012)
 }
 impression(b,p.x,p.z,p.yaw,i===1?'tiger':'moon',side,'snow');
 for(const mesh of b.flush())mesh.castShadow=false;
 return node
}

const trailTime=[.207,.661,.934];
export function watchRear(b,field,v){
 if(__DEBUG__)v.rearTest=lookBackSite;
 let visit,phase=-1,next=0,prev=-1,marks=[],owner;
 function remove(c){
   if(c.backSnow===visit)c.backSnow=null;
   for(const m of marks){
      m.traverse(o=>{if(o.geometry)o.geometry.dispose()});
      b.node.remove(m)
   }
   visit=null;marks=[];phase=-1
 }
 function tick(c,t){
   const story=c.tale,q=story.q;
   if(owner!==q||prev>t+.07){remove(c);owner=q}
   const dt=clamp(t-prev,0,.158);prev=t;
   if(story.current.id!=='drift'||!story.guided||c.tutorial){
     if(c.backSnow===visit)c.backSnow=null;
     return
   }
   const eye=v.eye.position,yaw=-v.eye.rotation.y;
   const near=hypot(c.hero.x/8-field.x,c.hero.y/8-field.z);
   if(near>17){
     if(phase>=0)remove(c);
     return
   }
   const reading=story.modal?.node?.id==='drift';
   if(phase<0&&q.sawWhiteBreath)return;
   if(phase<0&&near<9.8&&(!story.modal||reading)&&!c.journey.busy&&!c.paused&&!c.book?.opened){
     visit=lookBackSite(eye,yaw,field);
     if(visit)Object.assign(visit,{age:0,held:0,found:false,elapsed:0});
     phase=0;next=t+trailTime[0]
   }
   if(phase<0)return;
   const live=!story.modal&&!c.book?.opened&&!c.paused&&!c.journey.busy;
   if(phase<3&&t>=next&&near<14&&(live||reading&&!story.modal.at)){
     const p=visit?.steps[phase];
     let pan=[-.63,-.39,.211][phase];
     if(p){
       pan=.85*sin(atan2(p.x-eye.x,eye.z-p.z)-yaw);
       marks.push(press(b,p,phase));
       visit.beat=phase+1
     }
     MarshAudio.play('snowProwl',pan,phase===2);
     next=t+(trailTime[++phase]||0)
   }
   if(!visit||!live){if(c.backSnow===visit)c.backSnow=null;return}
   c.backSnow=visit;
   const a=visit;
   a.age+=dt;
   const dx=a.x-eye.x,dz=a.z-eye.z,range=hypot(dx,dz);
   const turn=angle(atan2(dx,-dz)-yaw),drop=atan2(a.y+.035-eye.y,range)-v.eye.rotation.x;
   a.distance=range;a.turnTo=turn;a.lower=drop;
   if(phase<3||range>13.9)return;
   if(!a.awake&&abs(turn)<.64&&range<12.53&&
       obstacleBetween(eye,{x:a.x,y:a.y+.84,z:a.z})===Infinity){
     a.awake=true;a.started=t;
     MarshAudio.grove('rimeBreath',a.x,a.z,.78);
   }
   if(a.awake&&!a.fall&&t-a.started>.393){
     a.fall=true;
     if(!a.tree?.powder?.length){
       // The canopy may not have streamed in on the very first frame.
       const nearby=[];treesNear(a.x,a.z,3.87,nearby);
       const d=o=>hypot(o.x-a.x,o.z-a.z);
       a.tree=nearby.filter(o=>o.powder?.length).sort((p,q)=>d(p)-d(q))[0]
     }
     if(a.tree?.powder?.length)c.looseSnow?.(a.tree,a)
   }
   if(a.found){
     if(!c.lens)a.elapsed+=dt;
     return
   }
   // At high magnification a small turn can put the pad outside the glass.
   const rim=v.eye.fov*PI/360*.71;
   const looking=a.awake&&range<(c.lens?9.83:3.36)&&abs(turn)<.25&&abs(drop)<.191&&
     hypot(turn*cos(v.eye.rotation.x),drop)<rim&&
     obstacleBetween(eye,{x:a.x,y:a.y+.051,z:a.z})===Infinity;
   a.held=clamp(a.held+(looking?dt:-dt*2.46),0,.39);
   if(a.held>=.39){
     a.found=true;a.elapsed=0;q.sawWhiteBreath=true;c.saveRequested=true;
     MarshAudio.play('sketchLine',-.17)
   }
 }
 tick.leave=remove;
 return tick
}
export function rearWords(c){
 const a=c.backSnow;
 if(!a||!a.beat||!c.tale.guided||c.tale.current.id!=='drift'||c.tale.modal||c.threat||c.meals.action)return;
 if(a.found)return a.elapsed<4.48&&['눈 위에 발가락 셋','도윤아. 너도 이 소리에 뒤를 돌아본 거야?'];
 const turn=a.turnTo,far=a.distance>(c.lens?9.83:3.36);
 if(a.age>15&&!c.tracking||a.distance>12.8)return;
 const side=turn>0?'오른쪽':'왼쪽';
 const line=abs(turn)>1.24?side+' 어깨 너머를 돌아보기':
   abs(turn)>.25?side+'으로 조금 더 돌기':far?'소리가 난 자리로 조금 더 다가가기':
   a.lower<-.191?'발밑의 눈을 내려다보기':a.lower>.191?'고개를 조금 들기':'눈에 눌린 자국을 살펴보는 중';
 return [a.awake?'나무 사이에 남은 흰 숨':'등 뒤에서 눈이 눌리는 소리',line]
}
