import {V} from '../../art/hunter/voxel.mjs';
import {angle,atan2,clamp,height,hypot,max,min,mix,round,sin,smooth} from '../land.mjs';

// Once Doyun has passed, bend toward the next right impression in the
// actual strip of snow. Never move the hiker, the trail or the speaker.
export function snowHeel(a,traces){
 let pause=null;
 const spot=V();
 const next=()=>{
    if(a.age-a.give<4.61||isFinite(a.finish))return;
    const j=clamp(2*round((a.j+2)/2),2,10);
    const print=traces.marks[j+12];
    return print?.seen===1?print.p:null
 };
 function open(){
    const p=next();
    if(!p)return false;
    a.auto=false;a.speed=0;
    const x=p.x+p.x0*.039,z=p.z+p.z0*.039;
    spot.set(x,height(x,z)+.001,z);
    const dx=spot.x-a.x,dz=spot.z-a.z,r=hypot(dx,dz)||1;
    const lean=min(.55,max(0,r-.513));
    const x0=a.x+lean*dx/r,z0=a.z+lean*dz/r;
    const y0=max(height(x0,z0)+.714,spot.y+.697,a.y+.64);
    const d=hypot(r-lean,y0-spot.y);
    pause={since:a.age,at:-1,amount:0,x0,y0,z0,zoom:clamp(39/d,28,44),repeat:!!a.heardHeel,waitKey:true};
    a.manual=-1;
    MarshAudio.play('glovePick',-.172);
    return true
 }
 function lift(){
    if(!pause||pause.at>=0)return;
    pause.at=a.age;pause.start=pause.amount;
    MarshAudio.companion('snow',a.x,a.z,.478,true)
 }
 function key(code){
    if(!pause)return code==='KeyQ'&&open();
    if(['Escape','KeyQ','KeyR','KeyF','Space','KeyE','Enter'].includes(code)){
       lift();
       if(code==='KeyF')a.follow=true;
       if(code==='KeyR')a.follow=false;
       if(['Space','KeyE','Enter'].includes(code))a.auto=true
    }
    return true
 }
 function tick(w,turn,look){
    const b=pause;
    if(!b)return false;
    const t=a.age-b.since;
    if(w<=.28)b.waitKey=false;
    if(!b.waitKey&&w>.28||t>1.94&&Math.abs(turn)+Math.abs(look)>.061)lift();
    b.amount=b.at<0?smooth(.04,1.042,t):b.start*smooth(.748,0,a.age-b.at);
    if(b.at>=0&&b.amount<.001){pause=null;return false}
    if(b.at<0){
       if(!b.crouch&&t>.373){
         b.crouch=true;MarshAudio.companion('snow',a.x,a.z,.717,true)
       }
       if(t>1.571)a.readHeel=true;
       if(t>3.429)a.heardHeel=true
    }
    return true
 }
 function frame(eye){
    const b=pause;if(!b||b.amount<=0)return;
    const k=b.amount,age=a.age-b.since;
    const ease=smooth(0,1,k);
    const pos=eye.position;
    pos.x=mix(pos.x,b.x0,k);pos.z=mix(pos.z,b.z0,k);
    pos.y=mix(pos.y,b.y0+.005*sin(age*2.7),k);
    const dx=spot.x-pos.x,dz=pos.z-spot.z;
    const yaw=atan2(dx,dz),pitch=atan2(spot.y-pos.y,hypot(dx,dz));
    eye.rotation.set(mix(eye.rotation.x,pitch-.046,k),eye.rotation.y+angle(-yaw-eye.rotation.y)*k,
       eye.rotation.z*(1-k)+.012*sin(age*1.26)*k,'YXZ');
    eye.fov=mix(eye.fov,b.zoom,ease)
 }
 function hints(tab,speak,key){
    if(!pause){
       if(next())tab(32,34,461,219,key('Q')+'뒤축 들여다보기');
       return false
    }
    const t=a.age-pause.since;
    if(pause.at<0){
       tab(32,34,461,219,key('Q')+'일어서기');
       tab(28,341,461,278,key('E')+'따라 걷기',true);
       if(!pause.repeat&&t>1.201&&t<3.26)speak('도윤','왜, 또 터졌어?');
       else if(!pause.repeat&&t>=3.26&&t<6.314)speak('나','아니. 내가 꿰맨 데, 아직 멀쩡해.')
    }
    return true
 }
 return {key,tick,frame,hints,get active(){return !!pause},get amount(){return pause?.amount||0}}
}
