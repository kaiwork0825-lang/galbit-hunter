import {V} from '../art/hunter/voxel.mjs';
import {clamp,smooth,abs,angle,atan2,sin,PI,hypot,mix} from './land.mjs';
import {observingBank} from './bank-eyes.mjs';

const read=k=>[0,'KeyE','Enter','Space','Digit1'].includes(k);
function reset(m){m.buttons=[];m.cursor=0;m.hot=-1}
export function bankInput(m,k,mouse=false){
 if(!observingBank(m)||!m.bankOffer)return false;
 const start=k==='KeyQ'||k===42;
 if(!m.tide){
   if(!start)return false;
   m.tide={...m.bankOffer,since:m.time,nose:V(),source:V(),left:V(),right:V(),box:V(),aa:V(),bb:V(),bubble:-100};
   reset(m);MarshAudio.play('glovePick',-.21);return true
 }
 const w=m.tide;
 if(k===-1||k==='Escape'||start||w.found!=null&&read(k)){
    m.tide=null;reset(m);MarshAudio.play('page',-.188);
    return true
 }
 if(w.found!=null)return true;
 if(k===43||!mouse&&read(k)){
    if(w.canSee){
       m.sawEyes=true;w.found=m.time;reset(m);
       MarshAudio.play('pinchStem',-.13);
       return true
    }
 }
 if(!mouse&&!read(k)||m.time-w.since<.7)return true;
 w.missed=m.time;return true
}

export function bankView(m,e){
 const w=m.tide;
 if(!w)return;
 const t=m.time-w.since;
 const sit=smooth(0,1.256,t),close=smooth(1.041,2.846,t);
 const x=w.aim.x-w.eye.x,z=w.aim.z-w.eye.z;
 const yaw=atan2(x,-z)+.062*(1-close)*sin(1.416*t);
 const pitch=atan2(.058-w.eye.y,hypot(x,z));
 const study=clamp(2*atan2(.756,w.far)*180/PI,14.32,37.61);
 const flinch=w.found==null?0:smooth(.096,.739,m.time-w.found);
 e.position.lerp(w.eye,sit);
 e.position.y+=.42*sin(PI*sit)+.184*flinch;
 e.rotation.set(mix(e.rotation.x,pitch,sit)-.016*flinch,
    e.rotation.y+angle(-yaw-e.rotation.y)*sit,0,'YXZ');
 e.fov=mix(e.fov,42.43+(study-42.43)*close+3.96*flinch,sit);
 e.updateProjectionMatrix();e.updateMatrixWorld();
 // Test the visible eyes, not the whole rectangular water pane.
 w.box.copy(w.left).lerp(w.right,.5).project(e);
 w.canSee=w.shown&&w.box.z>0&&w.box.z<1&&abs(w.box.x)<.93&&abs(w.box.y)<.77;
 if(!w.canSee)return;
 const u=w.aa.copy(w.left).project(e),v=w.bb.copy(w.right).project(e);
 w.size=clamp(abs(u.x-v.x)*240+58,68,137);
 w.cx=(1+w.box.x)*480;w.cy=(1-w.box.y)*270
}

export function bankPage(c,m,{g,cut,label,btn}){
 const w=m.tide;
 if(!w)return false;
 const t=m.time-w.since,touch=c.pointer.touch;
 const note=(y,width,line,c='#ffecc6')=>{
   cut(480-width*.5,y,width,38,'#201914da',4);
   label(line,480,y+19,17,c,'center',width-26,'journal')
 };
 const since=m.time-w.found;
 if(w.found!=null){
    if(since<3.66)note(398,382,'조금만 더 들어갔어도…');
    btn(711,472,218,44,(touch?'':'E   ')+'수첩으로  ›',0);
    return true
 }
 btn(25,472,167,44,(touch?'':'Esc   ')+'몸 일으키기',-1);
 if(touch||t<2.15||t>5.786){
    note(31,touch?298:382,touch?'수면 위로 올라온 눈을 짚어 보세요.':'물 위에 눈이 보이면 클릭하거나 E')
 }
 if(m.time-w.missed<1.63)note(395,389,'숨을 내쉰 자리에서 파문이 퍼진다.');
 if(t>=1.12&&!touch)btn(753,472,179,44,'E   눈 확인',43);
 if(w.canSee){
    const x=clamp(w.cx-w.size,7,953-2*w.size),y=clamp(w.cy-43,80,371);
    m.buttons.push({x,y,w:2*w.size,h:86,i:43})
 }
 return true
}
