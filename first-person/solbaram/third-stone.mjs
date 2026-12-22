import {smooth,mix,angle,atan2} from '../land.mjs';

const radius=.841;
const accept=n=>[0,'KeyE','Enter','Space','Digit1'].includes(n);
export const possible=(s,m)=>m?.node?.id==='water'&&m.at===0&&m.closeView?.[0].cairn&&s.tale.q.sawStone&&!m.rockSeat;
export function touchStone(c,m,k){
 if(!possible(c,m))return false;
 const open=k==='KeyQ'||k===44,a=m.stones;
 const clear=()=>{m.buttons=[];m.cursor=0;m.hot=-1};
 if(!a){
   if(!open)return false;
   if(m.bringStone)return true;
   m.stones={since:m.time};clear();MarshAudio.play('glovePick',.142);
   return true
 }
 if(open||k==='Escape'||k===-1||a.set&&accept(k)&&m.time-a.release>2.05){
   m.stones=null;clear();MarshAudio.play('page',-.17);return true
 }
 if(!a.pick&&accept(k)){
   a.pick=m.time;clear();MarshAudio.play('glovePick',.27)
 }else if(a.pick&&m.time-a.pick>2.114&&a.release==null){
   const other=k==='KeyF'||k==='Digit2'||k===45;
   if(accept(k)||other){
     a.turn=other?'kept':'third';a.release=m.time;clear()
   }
 }
 return true
}
export function pebbleView(m,e){
 const a=m.stones;
 if(!a)return;
 const o=m.closeView[0].cairn,t=m.time-a.since,w=smooth(0,.831,t);
 const since=a.pick?m.time-a.pick:0,lift=smooth(.876,2.18,since);
 const rest=smooth(.185,1.44,m.time-(a.release??Infinity));
 const tilt=lift*(1-rest);
 const yaw=-.844-.236*tilt+.067*rest;
 const x=o.x+.088-.015*tilt,z=o.z+.036;
 const y=o.y+.118+.072*tilt;
 const h=.294-.142*lift+.053*rest;
 const dist=radius-.132*lift+.087*rest;
 const pitch=atan2(-h,dist);
 e.position.x=mix(e.position.x,x+Math.sin(yaw)*dist,w);
 e.position.z=mix(e.position.z,z+Math.cos(yaw)*dist,w);
 e.position.y=mix(e.position.y,y+h,w);
 e.rotation.set(mix(e.rotation.x,pitch,w),e.rotation.y+angle(yaw-e.rotation.y)*w,0,'YXZ');
 e.fov=mix(e.fov,30.7+.328*lift+3.6*rest,w);
 e.updateProjectionMatrix();e.updateMatrixWorld()
}

export function stoneUI(c,m,{g,cut,label,btn}){
 const a=m.stones;
 if(!a)return false;
 const key=k=>c.pointer.touch?'':k+'   ';
 const msg=(v,s=360)=>{
   cut(480-s/2,a.pick?395:29,s,37,'#241911df',4);
   label(v,480,a.pick?414:48,17,'#ffedcc','center',s-18,'journal')
 };
 if(a.release!=null){
    const r=m.time-a.release;
    if(a.set&&r>1.687)msg(a.turn==='third'?'도윤아, 나 왔어.':'아직은… 같이 가자.');
    if(r>2.049)btn(708,472,226,44,key('E')+'수첩으로  ›',0);
    return true
 }
 if(!a.pick||m.time-a.pick>2.114){
   if(!a.pick){
     msg('먼저 온 놈이 두 개. 늦게 온 놈이 하나 더.',414);
     btn(26,472,190,42,key('Esc')+'수첩으로',-1);
     btn(690,472,244,42,key('E')+'붉은 돌 집기',0)
   }else{
     btn(24,472,165,42,key('Esc')+'그만두기',-1);
     btn(440,472,234,42,key('E')+'두 돌 위에 포개기',0);
     btn(684,472,251,42,key('F')+'주머니에 넣기',45)
   }
 }
 return true
}
