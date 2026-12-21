import {atan2,hypot,damp,mix,smooth,clamp,angle,abs,min} from './land.mjs';

export const traceSite=m=>m?.node?.id==='first'&&m.solved&&!m.asking&&m.at===1&&m.closeView?.[2]?.fringe;
const next=k=>['KeyE','Enter','Space','Digit1',0].includes(k);
export function listenWest(m,k){
 const site=traceSite(m);
 if(!site||m.unfolded)return false;
 const start=k==='KeyQ'||k===39;
 if(!m.west){
   if(!start)return false;
   m.west={since:m.time,aim:0,dial:0,grip:0,hint:-8,player:false};
   m.cursor=0;m.hot=-1;m.buttons=[];
   MarshAudio.play('mapFold',-.293);
   return true
 }
 const w=m.west;
 if(k==='Escape'||k===-1||start||next(k)){
   m.west=null;m.buttons=[];m.cursor=0;m.hot=-1;
   if(next(k))return false;
   MarshAudio.play('page',-.153);return true
 }
 if(k===40||k==='ArrowLeft'||k==='KeyA')w.aim=-1;
 if(k===41||k==='ArrowRight'||k==='KeyD')w.aim=1;
 if(k==='ArrowUp'||k==='KeyW')w.aim=0;
 return true
}

export function westMouse(m,x,y){
 // Merely opening the scene via its right hand button shouldn't make
 // the player turn right. Only use a deliberate sweep across the scene.
 const w=m.west;if(!w||y>462||y<66)return;
 if(w.point!=null&&(abs(x-w.point)>18||w.player)){
   w.player=true;
   w.aim=clamp((x-480)/264,-1,1)
 }else if(w.point==null)w.point=x
}

export function westView(m,e,dt){
 const w=m.west;if(!w)return;
 const {base,eye,turn,delta,focus,path}=traceSite(m);
 const t=m.time-w.since;
 const up=smooth(0,.837,t);
 w.dial=damp(w.dial,w.aim,8.7,dt);
 const heading=base+delta*w.dial;
 const held=abs(w.dial-turn)<.43;
 w.grip=held&&t>.994?w.grip+min(dt,.12):0;
 if(w.grip>.197&&w.passed==null)w.passed=t;
 const age=t-(w.passed??1e3);
 const follow=smooth(.018,2.316,age);
 // Keep the chosen side of the frame and follow the parting stems with
 // the eyes. Turn away at any moment and the movement continues out of view.
 const end=path[8],x=mix(focus.x,end.x,follow),z=mix(focus.z,end.z,follow);
 const dy=mix(focus.y,end.y,follow)+.734-eye.y;
 const yaw=atan2(x-eye.x,eye.z-z),pitch=atan2(dy,hypot(x-eye.x,z-eye.z));
 const centre=heading+angle(yaw-heading)*smooth(.141,.827,turn*w.dial);
 if(held&&age>.14&&age<2.93&&abs(angle(yaw-centre))<.205){
   w.seen=(w.seen||0)+min(dt,.13);
   if(w.seen>.831)m.sawPass=true
 }
 e.position.lerp(eye,up);
 e.rotation.set(mix(e.rotation.x,pitch,up),e.rotation.y+angle(-centre-e.rotation.y)*up,0,'YXZ');
 e.fov=mix(e.fov,49.25-12.2*smooth(.344,1.928,t)*smooth(.079,.769,turn*w.dial),up);
 e.updateProjectionMatrix();e.updateMatrixWorld()
}

export function westPage(c,m,{g,cut,label,btn}){
 const w=m.west;if(!w)return false;
 const s=traceSite(m),t=m.time-w.since,u=t-w.hint;
 const age=t-(w.passed??1e3),touch=c.pointer.touch;
 const paper='#ffe8bf';
 const nudge=w.passed==null&&(u>=0&&u<2.741||t>3.66);
 if(nudge){
   const left=s.turn<0;
   const phrase=left?'‹   왼쪽에서 풀이 스친다':'오른쪽에서 풀이 스친다   ›';
   const x=left?28:719;
   cut(x,124,213,37,'#201718cf',5);label(phrase,x+106,143,16,paper,'center',198,'journal')
 }
 const turning=w.passed==null||age>3.752;
 if(touch||turning){
   const key=v=>touch?'':v;
   btn(21,475,164,43,key('Esc   ')+'수첩 펴기',-1);
   btn(762,475,177,43,key('E   ')+'기록하기  ›',0);
   btn(308,475,159,43,key('←    ')+'왼쪽 보기',40);
   btn(493,475,159,43,key('→    ')+'오른쪽 보기',41)
 }
 if(age>2.214&&age<7.361){
   g.save();g.globalAlpha*=smooth(2.214,2.693,age)*smooth(7.361,6.889,age);
   const text=m.sawPass?'도윤아, 바로 앞이야.':'소리가 서쪽으로 멀어진다.';
   cut(318,382,324,43,'#1d1512db',5);
   label(text,480,404,18,paper,'center',300,'journal');g.restore()
 }
 return true
}
