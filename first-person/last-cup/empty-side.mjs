import {greeting} from './greeting.mjs';
import {quillCount} from '../two-quills.mjs';
import {foldOver} from './overleaf.mjs';
import {V} from '../../art/hunter/voxel.mjs';
import {glove} from '../wool-glove.mjs';
import {fieldBrush} from '../field-hands.mjs';
import {sin,cos,abs,smooth,max,min,obstacleBetween,blocked,floorY} from '../land.mjs';

// Choose a clear place beside the crouching hunter, not a fixed
// coordinate. The last encounter can end on either bank of the fen.
export function beside(eye,path){
 const forward=V();eye.getWorldDirection(forward);
 const l=Math.hypot(forward.x,forward.z)||1;
 const x=forward.x/l,z=forward.z/l,from=eye.position,goal=V(),right=V();
 let best=Infinity,pick=1.34;
 for(const j of [1,-1])for(const lean of [1.47,1.27,1.691,1.92,2.15]){
    const angle=j*lean,a=x*cos(angle)+z*sin(angle),b=z*cos(angle)-x*sin(angle);
    const score=abs(lean-1.47)*.452+(j<0?.131:0);
    let rank=score;
    for(const r of [1.043,2.397,4.23]){
       goal.set(from.x+a*r,from.y+.036*r,from.z+b*r);
       if(obstacleBetween(from,goal)<Infinity)rank+=1.84;
       if(blocked(goal.x,goal.z,.318))rank+=.732;
       const high=floorY(goal.x,goal.z);
       rank+=max(0,high-from.y+.52)*.95;
       if(path&&goal.distanceTo(path.p)<1.876)rank+=1.862;
       for(const side of [-1,1]){
          right.set(goal.x+side*b*.377,goal.y-.26,goal.z-side*a*.377);
          if(obstacleBetween(from,right)<Infinity)rank+=.717
       }
    }
    if(rank<best){best=rank;pick=angle}
 }
 return {yaw:pick,rank:best}
}

const moment=12.297;
const play=(id,pan)=>MarshAudio.play(id,pan);
const gesture=(a,start,top,leave,end)=>smooth(start,top,a)*(1-smooth(leave,end,a));
function lastGesture(c,m){
 const replay=m.replay&&c.tale.q.bookGoodbye;
 const q=c.tale.q;
 // A browser may have kept the story after running out of space for
 // the portrait. Recall the gesture independently of that large image.
 const wave=m.replay&&typeof q.bookWave==='boolean'?q.bookWave:
    (q.finalQuills??quillCount(q))===2||!!q.portraitWave;
 return {delay:0,choice:replay||'',age:0,cued:{},done:false,wave}
}
export function bookSide(c){
 const goal=V(),p=V(),head=V();
 const choose=(m,v)=>{
   const a=m.lastLook;
   if(!a||a.choice||a.done)return false;
   a.choice=v;a.age=0;
   m.hot=-1;m.buttons=[];
   return true
 };
 function tick(m,dt){
   if(m.time<moment||m.lastLook?.done)return false;
   if(m.replay&&!['show','hold'].includes(c.tale.q.bookGoodbye))return false;
   const a=m.lastLook??=lastGesture(c,m);
   const delta=min(dt,max(0,m.time-moment));
   m.time=moment;a.delay+=delta;
   if(!a.choice)return true;
   a.age+=delta;
   const t=a.age,give=a.choice==='show',side=(a.place?.yaw||1)>0?-1:1;
   const cue=(key,time,name,pan)=>{
     if(t<time||a.cued[key])return;
     a.cued[key]=true;
     if(t-time<.163)play(name,pan)
   };
   cue('cloth',.118,'emptySleeve',.23);
   cue('hinge',.511,'bookCrease',.416);
   if(give){
     cue('out',1.015,'bookCoat',side*.122);
     if(a.wave){
       cue('lift',1.963,'emptySleeve',.282);
       cue('hello',4.857,'glovePick',.27)
     }
     cue('grass',3.61,'reedGust',side*.528);
     cue('back',5.322,'emptySleeve',side*.249);
     cue('grip',5.816,'bookCrease',.017)
   }else{
     cue('wool',1.111,'bookCoat',.052);
     cue('paper',1.343,'bookCrease',-.046);
     cue('back',4.971,'emptySleeve',.263)
   }
   if(t>=(give?6.963:5.125)){
      if(!give)m.time=13.081;
      a.done=true;
      if(!m.replay){
         const q=c.tale.q;
         q.bookGoodbye=a.choice;
         q.bookWave=give&&a.wave;
         q.finalQuills=quillCount(q)
      }
   }
   return true
 }
 function key(m,k){
    const a=m.lastLook;
    if(!a||a.done||k==='Escape'||k==='Enter')return false;
    if(k==='KeyE'||k==='Space')choose(m,'show');
    if(k==='KeyR')choose(m,'hold');
    return true
 }
 function press(m,b){
    if(!m.lastLook||m.lastLook.done||b?.i===4||b?.i===2)return false;
    if(b?.i===21||b?.i===22)choose(m,b.i===21?'show':'hold');
    return true
 }
 function draw(g,m,d){
   const a=m.lastLook;
   if(!a||a.done)return false;
   if(!a.choice){
     const mobile=c.pointer.touch;
     for(const [x,code,label,i] of [[225,'E','옆에 보여 주기',21],[491,'R','가슴에 안기',22]]){
       const hi=m.hot===i,light=hi||m.hot<0&&i===21;
       const b=x+11;
       d.cut(x,432,244,51,hi?'#795132f6':'#1e1612ef',6);
       d.rect(x+8,432,228,1,light?'#ffce84':'#855638');
       if(!mobile){
         d.cut(b,443,37,29,light?'#ffda94':'#d6be99',3);
         d.word(code,b+18,458,17,'#2e1913','center')
       }
       d.word(label,x+(mobile?122:141),458,19,light?'#ffe9bf':'#e6d0ae','center',0,'journal');
       m.buttons.push({x,y:423,w:244,h:68,i})
     }
     return true
   }
   const lines=a.choice==='show'?
      [[.529,2.682,'나','야, 이것 좀 봐.'],[4.486,6.638,'나',a.wave?'나 여기 있어, 도윤아.':'…버릇이 돼서.']]:
      [[1.613,4.684,'나','잡았어. 도윤아, 내가 잡았어.']];
   StoryFilm.caption(g,d,lines.find(([l,r])=>a.age>=l&&a.age<r),a.age);
   return true
 }
 function pose(m,eye,book,view,path){
   const a=m.lastLook;
   if(!a||a.done&&a.choice==='show')return;
   const tail=a.done?max(0,m.time-13.081):0;
   const t=a.age+tail,wait=a.delay+tail,show=a.choice==='show';
   const node=book.node;
   if(!a.grasp&&!a.hello){
      a.place=beside(eye,path);
      if(a.wave)a.hello=greeting(fieldBrush(view.material),node);
      else a.grasp=glove(fieldBrush(view.material),node,1)
   }
   const hold=!show&&!!a.choice;
   const raise=show?gesture(t,.263,1.867,4.965,6.873):0;
   const extend=show?gesture(t,.651,2.133,4.681,6.253):0;
   const breathe=sin(1.94*wait)*.0028;
   const drawNear=hold?smooth(1.569,2.484,t):0;
   const up=hold?smooth(1.719,3.192,t):0;
   const folded=hold?smooth(.648,1.79,t):0;
   const shut=hold?gesture(t,.132,.699,1.357,2.222):0;
   if(hold){
      a.folder??=foldOver(fieldBrush(view.material),node);
      a.folder(t)
   }
   const fingers=show?gesture(t,.126,.621,5.857,6.829):0;
   a.grasp?.(.31-.029*drawNear,-.128+.027*drawNear,.009,
      fingers,-.31+.124*fingers,.887);
   const alpha=a.place.yaw*raise;
   const side=alpha>=0?1:-1;
   eye.getWorldDirection(head);
   const len=Math.hypot(head.x,head.z)||1;
   const x=head.x/len,z=head.z/len;
   const lift=raise*.076+up*.069;
   eye.position.y+=lift;
   eye.position.x+=z*side*.071*raise;
   eye.position.z-=x*side*.071*raise;
   const delta=raise+up;
   goal.set(x*cos(alpha)+z*sin(alpha),
      head.y/len*(1-delta)+(-.031+.017*sin(1.492*t))*raise-.036*up,
      z*cos(alpha)-x*sin(alpha)).add(eye.position);
   eye.lookAt(goal);
   eye.fov+=8.07*raise+8.774*up;
   const drift=gesture(t,.15,.73,1.27,1.951);
   // Keep the book in the hands during the turn. Its worn front edge
   // tilts towards the unoccupied place instead of facing the viewer.
   p.set(side*(.067*drift+.052*raise)+.127*folded+.017*drawNear,
     -.024*drift-.109*raise-.068*extend-.19*drawNear-.043*shut+breathe-.149*smooth(.032,.781,tail),
     -.037*drift-.081*raise-.158*extend+.116*drawNear-.212*shut);
   const wave=a.wave&&show?gesture(t,1.369,2.691,4.268,5.446):0;
   const local=head.set(book.dx*(1-folded)-.167*wave,.008-.022*wave,-.508+book.dz*(1-folded));
   local.y+=.0015*sin(1.85*moment);
   node.position.copy(local.add(p).applyQuaternion(eye.quaternion)).add(eye.position);
   node.quaternion.copy(eye.quaternion);
   node.rotateX(-.055-.21*extend-.196*drift-.483*drawNear);
   node.rotateY(.012*sin(.937*moment)-side*(.331*raise+.162*drift)+.152*drawNear);
   node.rotateZ(.005*sin(1.85*moment)+side*(.085*drift-.054*extend)-.049*drawNear);
   a.hello?.(eye,t,fingers)
 }
 return {tick,pose,key,press,draw}
}
