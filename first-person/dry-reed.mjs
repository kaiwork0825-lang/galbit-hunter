import {abs,sin,cos,smooth,max,min,mix} from './land.mjs';
import {V} from '../art/hunter/voxel.mjs';

// The frayed red thread is the same repair wool as the yellow shelter.
// Project the same little panicle into later views of the field book.
export function pressedReed(ctx,parent){
 const strip=ctx.brush(parent,'말려 둔 갈대 한 줄기');
 const {box}=strip;
 for(let i=0;i<12;i++){
   const x=i<5?0:(i-4)*.0013;
   box(x,-.115+.018*i,0,.0048,.021,.004,i%4?0xb37635:0xb8883b);
   if(i===3||i===4)box(-.003-.003*(i-3),-.114+i*.018,.001,.005,.021,.004,0xd8a344)
 }
 for(let i=0;i<7;i++){
   const x=.005+.003*i,y=.056+i*.013;
   box(x,y,.001,.006,.016,.004,0xdfaa48);
   for(const side of [-1,1]){
      for(let j=0;j<(6-i)*.44;j++){
         const tx=x+side*(.006+j*.006),ty=y+.004*j;
         box(tx,ty,.0025,.006,.012,.004,side<0?0xf6d67a:0xe99c41);
         box(tx,ty+.01,.004,.004,.006,.002,(i+j)%2?0xf7e4a8:0xffcf77)
      }
   }
 }
 for(let j=0;j<5;j++){
    box(.001-.001*j,-.049+.004*j,.003,.014,.004,.01,j%2?0xb93f27:0x7b2d22);
    box(-.006-j*.003,-.04+j*.004,.003,.006,.005,.009,0xc54124)
 }
 box(-.018,-.019,.004,.008,.004,.007,0xfa8d49);
 return strip.finish()
}

// No permanent object or notebook change until the base game accepts
// the oilskin. Going back to the field cancels the entire inspection.
const next=k=>k===0||['KeyE','Enter','Digit1','Space'].includes(k);
export function takeReed(m,k){
 if(m.node?.id!=='pages'||m.at!==1||!m.closeView)return false;
 const cue=k==='KeyF'||k===37;
 const a=m.stalk;
 if(!a){
    if(!cue||m.grassMark)return false;
    m.stalk={pick:m.time,start:m.time+max(0,3.854-m.time)*.48,put:Infinity};
    m.hot=-1;m.cursor=0;m.buttons=[];
    MarshAudio.play('rustle',-.22);
    return true
 }
 const done=m.time-a.put>=2.26;
 if(done){
   m.grassMark=true;
   return cue
 }
 if(cue&&!isFinite(a.put)&&m.time>a.start+.07&&!a.release){
    a.release=m.time;MarshAudio.play('pinchStem',-.28);return true
 }
 if(k==='Escape'||k===-1||cue||a.release&&next(k)){
   if(isFinite(a.put))m.grassMark=true;
   m.time=unfoldTime(m);m.stalk=null;
   m.hot=-1;m.cursor=0;m.buttons=[];
   MarshAudio.play('rustle',-.22);
   return true
 }
 if(next(k)){
    if(!isFinite(a.put)){
       a.put=max(a.start+1.905,m.time);
       m.hot=-1;m.cursor=0;m.buttons=[]
    }else if(m.time-a.put>.26){
       m.time=a.put+2.28;m.grassMark=true;m.hot=-1;m.cursor=0;m.buttons=[]
    }
 }
 return true
}
export function unfoldTime(m){
 const a=m?.stalk;
 if(!a||a.pick>=3.854)return m?.time||0;
 if(m.time>=a.start)return 3.854+m.time-a.start;
 return a.pick+(m.time-a.pick)/.48
}
export function reedNote(c,m){
 if(m.node?.id!=='pages'||m.at!==1)return;
 const heard=c.tale.q.words?.[0]===2;
 if(m.grassMark)return {done:true,line:heard?
   '네가 내 양말 말려 주려고 챙긴 거라며. 한 줄기만 가져갈게.':
   '마른 갈대 한 줄기를 수첩에 끼웠다. 오른쪽 앞발을 그려 놓은 바로 그 장에.'};
 if(!m.stalk)return {search:true,title:heard?'윤호가 말한 풀 꺼내기':'껍질 틈의 마른 풀'};
 const placing=isFinite(m.stalk.put)||!!m.stalk.release;
 return {placing,line:heard?
   '“장화에 물고기라도 들어 있냐?” 그렇게 놀려 놓고, 밤새 내 양말을 뒤집어 말려 줬지.':
   '겉은 다 젖었는데 안쪽은 바삭하다. 도윤은 개울만 건너면 내 양말부터 불가에 걸었다.'}
}

export function foldedReed(ctx,root,packet,leaf,x,y,z){
 const press=pressedReed(ctx,leaf);
 press.position.set(.135,-.011,-.023);
 press.rotation.set(0,Math.PI,.176);
 press.scale.setScalar(.921);
 const sprig=pressedReed(ctx,root);
 const straw=ctx.brush(root,'장작 밑에 받치던 마른 풀',x-.06,y+1.021,z+.319);
 const shades=[0xbb7233,0xb9843a,0xcda759,0x96702e,0x996337];
 for(let j=0;j<17;j++){
   const px=.0088*(j-8),w=.083+.022*cos(j*21),pz=.011*sin(j*1.68);
   for(let k=-5;k<=5;k++){
      const a=px*(.71+.031*k*k);
      straw.box(a,k*w*.19,pz,.009,.023,.008,shades[(j+5+Math.floor(abs(k)*.51))%5])
   }
   if(j%3===1)straw.box(px,w*.94,pz,.018,.044,.011,0xdeaf58)
 }
 for(let j=0;j<4;j++)straw.box(0,-.048+.006*j,.018,.117,.006,.011,j%2?0x872a1f:0xbd5328);
 const grass=straw.finish();
 const seeds=Array.from({length:4},(_,j)=>{
    const f=ctx.brush(root,'풀에서 떨어진 씨앗');
    f.box(0,0,0,.008,.011,.006,0x9c6836);
    f.box(.003,.01,.002,.006,.011,.004,j%2?0xffdc94:0xfece6a);
    return f.finish()
 });
 const p=V(),q=V(),turnTo=press.quaternion.clone();
 function frame(m,found,grasp,lift,touch,turn,open){
    const a=m?.stalk,k=a?m.time-a.put:-1;
    const r=a?.release?min(1.88,a.release-a.start)-(m.time-a.release)*1.785:a?m.time-a.start:-1;
    if(a?.release&&r<=0){m.time=unfoldTime(m);m.stalk=null}
    if(k>=2.26)m.grassMark=true;
    const pinned=!!m?.grassMark;
    grass.visible=true;
    sprig.visible=!found&&!pinned;
    press.visible=pinned;
    for(const f of seeds)f.visible=false;
    if(found)return;
    // Transfer the left hand from the book to the split in the bark.
    const lx=-.13+.184*touch*cos(turn),ly=-.119+.019*open,lz=.059-.173*sin(turn);
    const shift=smooth(0,.77,r)*(1-smooth(.04,1.521,k));
    packet.position.x+=.172*shift;
    packet.position.y-=.241*shift;
    packet.rotation.z-=.224*shift;
    if(!sprig.visible){grasp(lx,ly,lz,lift,-.161,.741);return}
    const near=smooth(.068,.892,r)*(1-smooth(1.611,2.248,k)),pull=smooth(.939,1.774,r),tuck=smooth(.152,1.691,k);
    p.set(x-.067-.035*pull,y+1.048-.143*pull+.042*sin(pull*Math.PI),z+.353+.352*pull);
    sprig.rotation.set(-.209*pull,-.082*pull,.071+.27*pull+.045*sin(3.7*r)*pull);
    if(k>0){
       press.updateWorldMatrix(true,false);
       press.getWorldPosition(q);
       press.getWorldQuaternion(turnTo);
       sprig.quaternion.slerp(turnTo,tuck);
       p.lerp(q,tuck);p.y+=.082*sin(Math.PI*tuck);p.z+=.112*sin(Math.PI*tuck);
       sprig.scale.setScalar(1-.079*tuck)
    }else sprig.scale.setScalar(1);
    sprig.position.copy(p);
    // The same left glove follows the red tie from the notch to the
    // page. Lift the wrist over the book before sliding back to its edge.
    if(near>0){
       q.set(p.x-.012-.01*tuck,p.y-.099,p.z-.007+.087*tuck);
       packet.worldToLocal(q);
       const arc=sin(near*Math.PI);
       grasp(mix(lx,q.x,near)-.096*arc,mix(ly,q.y,near)+.073*arc,
         mix(lz,q.z,near)+.126*arc,lift,mix(-.161,.162-.367*pull-.222*tuck,near),.741)
    }else grasp(lx,ly,lz,lift,-.161,.741);
    if(!a||a.release)return;
    if(r>.934&&!a.pinch){a.pinch=true;MarshAudio.play('pinchStem',-.371)}
    if(r>1.143&&!a.flake){a.flake=true;MarshAudio.play('rustle',-.397)}
    if(k>1.235&&!a.card){a.card=true;MarshAudio.play('mapFold',-.28)}
    for(let j=0;j<seeds.length;j++){
       const v=r-1.174-.087*j,f=seeds[j];
       if(v<0||v>.622)continue;
       f.visible=true;
       f.position.set(x-.104+(.041*j-.122)*v+.042*sin(8*v+2*j),y+1.084-.853*v*v-.339*v,z+.413+.132*v+.029*j);
       f.rotation.z=v*(4+j);
    }
 }
 return frame
}
