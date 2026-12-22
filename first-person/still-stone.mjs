import {firstHush} from './solbaram/before-step.mjs';
import {billNote} from './wagtail.mjs';
import {sin,cos,atan2,smooth,clamp,PI} from './land.mjs';
import {group} from '../art/hunter/voxel.mjs';
import {Blocks,WOOD} from './blocks.mjs';

const warning=5.26;
const inspecting=m=>m?.node?.id==='water'&&m.at===0&&m.closeView;
const age=m=>m.time-m.rockSeat.at;
const next=k=>k===0||['KeyE','Enter','Space','Digit1'].includes(k);

// Folding the notebook changes the view, never the hunter's position.
// Leave both original pages available even when the player slips away.
export function stillStone(m,k){
 if(!inspecting(m))return false;
 const sit=k==='KeyF'||k===38;
 if(!m.rockSeat){
    if(!sit)return false;
    m.rockSeat={at:m.time,last:-.02};m.buttons=[];m.cursor=0;m.hot=-1;
    MarshAudio.play('glovePick',.14);
    return true
 }
 if(sit||k==='Escape'||k===-1||next(k)){
   m.rockSeat=null;m.buttons=[];m.cursor=0;m.hot=-1;
   if(next(k))return false;
   MarshAudio.play('glovePick',-.18)
 }
 return true
}
export function stonePlan(m,p){
 if(!m.rockSeat)return p;
 const t=age(m),at=smooth(0,1.18,t),look=smooth(5.42,6.89,t);
 return {...p,y:p.y+.263,yaw:.119+.018*at-.068*look,radius:1.714-.177*at,
   h:.212-.021*at,fov:29.65-1.1*at+1.38*look,bias:.027*at+.063*look}
}
export function stonePage(c,m,{g,cut,label,btn}){
 if(!m.rockSeat)return false;
 const t=age(m),touch=c.pointer.touch;
 const paper='#ffe8c0';firstHush(g,m,cut,label);
 g.save();
 if(t<2.46||t>7.56||touch){
    g.globalAlpha*=touch?1:Math.max(smooth(2.46,1.776,t),smooth(7.56,8.17,t));
    btn(23,478,151,41,(touch?'':'Esc   ')+'수첩 펴기',-1);
    btn(737,478,200,41,(touch?'':'E   ')+(t<5.44?'건너편 보기':'새가 본 쪽 보기')+'  ›',0)
 }
 g.restore();
 if(t>=5.29&&t<7.43){
    g.save();g.globalAlpha*=smooth(5.29,5.62,t)*smooth(7.43,7.031,t);
    cut(28,353,157,32,'#251b15c9',5);label('‹   돌 구르는 소리',106,370,15,paper,'center',139,'journal');
    g.restore()
 }
 if(t>8.426){
    g.save();g.globalAlpha*=smooth(8.426,8.884,t)*smooth(14,13.24,t);
    cut(273,403,414,58,'#211b15de',6);
    label('날기 직전, 둘 다 왼쪽을 봤다.',480,421,17,paper,'center',384,'journal');
    label('아직도 네 손이 가슴에 닿는 것 같아.',480,444,16,'#efbd7d','center',384,'journal');
    g.restore()
 }
 return true
}

function midge(b){
 const n=group(b.node,'젖은 돌 위의 날벌레');
 const small=new Blocks(n,b.material,'하루살이',0);
 small.brick(0,.004,0,.006,.006,.018,0x3e291d,WOOD,true);
 for(const j of [-1,1]){
   small.brick(.006*j,.009,.005,.009,.002,.014,0xd0bb7e,WOOD,true);
   small.brick(.008*j,.008,.012,.006,.002,.009,0xf8edc1,WOOD,true)
 }
 small.flush();
 n.visible=false;
 return n
}

export function waitForFlock(b,birds){
 let prey;
 return function wait(m,clock){
   if(!m?.rockSeat){
     if(prey)prey.visible=false;
     return false
   }
   const watch=m.rockSeat,t=age(m),prev=watch.last;
   if(prev>10.27)return true;
   const struck=u=>prev<u&&t>=u&&t-prev<.652;
   const front=birds[0].p,flag=m.closeView[1];
   const angle=atan2(flag.x-front.x,flag.z-front.z);
   if(struck(warning))MarshAudio.grove('stoneSlip',front.x+sin(angle)*11,front.z+cos(angle)*11,1.03);
   if(struck(warning+.576))MarshAudio.grove('wetPad',front.x+sin(angle)*12,front.z+cos(angle)*12,.904);
   if(t>warning+.546&&prev<7.45&&t<7.49)m.sawAlarm=true;
   const jump=smooth(2.763,2.996,t),pick=smooth(3.231,3.414,t)*smooth(3.607,3.46,t);
   prey??=midge(b);
   prey.visible=t<3.441;
   if(prey.visible){
      const u=smooth(1.128,2.75,t);
      prey.position.set(front.x+.376-.144*u,front.y+.009+.075*(1-u)*(.6+.4*cos(t*15.76)),front.z+.121-.152*u);
      prey.rotation.set(.12*sin(38*t),.73+.322*sin(t*13),.42*cos(39*t))
   }
   if(struck(3.423))MarshAudio.grove('probeBark',front.x+.242,front.z,.463);
   for(let i=0;i<2;i++){
      const bird=birds[i],p=bird.p;
      const landed=t-(i?.917:1.856),takes=t-(i?6.924:7.434);
      const approach=clamp(-landed/.843),leave=clamp(takes/2.665);
      const high=i===1,step=high?0:sin(PI*jump);
      const frozen=smooth(0,.117,t-warning-(high?.057:.248));
      const pivot=smooth(5.655,5.934,t);
      const watchOther=smooth(2.43,2.718,t)*smooth(5.614,5.412,t);
      const hop=high?sin(PI*watchOther):sin(PI*pivot);
      const air=approach*(1.72+approach*1.66);
      const out=leave*(6.89+5.22*leave);
      const x=p.x-air+out+(high?0:-.071+.142*jump-.022*pivot);
      const y=p.y+.773*approach+.102*sin(PI*approach)+.074*step+.051*hop+4.33*leave+.167*sin(15*leave);
      const z=p.z+.277*approach-.334*out+(high?0:-.163+.052*jump);
      const launch=Math.max(-landed-.024,takes);
      const flight=landed<.43?1.728:1.896;
      const hush=frozen*smooth(-.012,-.184,takes);
      const facing=high?.71-.138*smooth(.87,1.359,t)+.183*watchOther-1.607*smooth(5.37,5.63,t):1.143-.194*jump-1.824*pivot;
      const glance=high?-.557*frozen:-(1.048-.327*pivot)*frozen;
      const sing=high?billNote(t-1.215,false)+billNote(t-6.645):0;
      const action={facing,hush,sing,hop:step+hop,look:glance,peck:high?.347*smooth(2.273,2.772,t)*smooth(4.85,4.456,t):pick,
        swallow:high?0:smooth(3.552,3.751,t)*smooth(4.146,3.777,t)};
      const scale=(1+.081*cos(bird.phase))*smooth(1,.726,approach)*smooth(1,.754,leave);
      bird.pose(clock,x,y,z,scale,launch,flight,.238*approach-.227*leave,.407*hush,action);
      bird.voice.x=8*x;bird.voice.y=8*z;
      if(struck(high?.596:1.537)||struck(high?6.941:7.452))MarshAudio.habitat('rush',x,z,(high?.44:.61)*(t<3?.828:1.133));
      if(high&&(struck(1.215)||struck(6.645)))MarshAudio.grove(t<3?'tailContact':'tailCall',x,z,t<3?.992:1.021,bird.voice)
   }
   watch.last=t;
   return true
 }
}
