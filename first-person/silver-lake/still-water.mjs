import {V} from '../../art/hunter/voxel.mjs';
import {mix,cos,sin,smooth} from '../land.mjs';
import {lens,pen} from '../paint.mjs';
import {passage} from './passage.mjs';

// At the north blind only. A reflex, then an opportunity to let go.
// The live hunt, inventory and damage calculations never run here.
const lake=m=>m?.film==='lakeA';
export const inLine=m=>lake(m)&&!!m.line&&!m.line.done;
const age=m=>m.time-m.line.at;
const off=m=>m.line.stop===undefined?-1:m.time-m.line.stop;
const view=m=>{
 const a=age(m),b=off(m);
 const aim=smooth(.395,.922,a)*smooth(.542,.044,b);
 const down=1-smooth(.068,.476,a)*smooth(1.29,.522,b);
 const open=smooth(0,.376,a)*smooth(7.949,7.342,b);
 const away=smooth(.406,1.828,b)*smooth(7.612,6.243,b);
 return {a,b,aim,down,open,away}
};
function lower(m,choice){
 const l=m.line;
 if(l.stop!==undefined)return;
 l.stop=m.time;l.who=choice?age(m)<2.462?'early':'heard':'wait';
 MarshAudio.play('glassRing',.11)
}
function start(m){
 if(!lake(m)||m.step||m.time<.61||m.line)return;
 m.line={at:m.time,keep:m.follow};
 m.focus=0;m.follow=false;
 MarshAudio.play('glovePick',.196)
}
function key(m,code){
 if(!lake(m))return false;
 if(!inLine(m)){
   if(code==='KeyF'&&!m.line){start(m);return true}
   return false
 }
 if(code==='Escape'){m.line.done=true;m.follow=m.line.keep;MarshAudio.play('glassUp');return true}
 if(off(m)<0&&age(m)>.938&&['KeyF','KeyE','Space','Enter'].includes(code))lower(m,true);
 return true
}
function tick(m,dt){
 if(!inLine(m))return false;
 const a=age(m);
 if(off(m)<0){
   for(const [at,k,pan] of [[.39,'glassUp',.13],[.973,'lakeBeat',0],[1.71,'lakeBeat',0],[2.448,'lakeBeat',0],[2.462,'lakeOar',-.47],[3.204,'lakeBeat',0],[3.89,'lakePin',-.326],[4.478,'lakeBeat',0],[5.107,'lakeOar',-.359]]){
     if(a-dt<at&&a>=at){
        if(k==='lakeOar'&&m.line.oar===undefined)m.line.oar=m.line.at+at;
        MarshAudio.play(k,pan)
     }
   }
   if(a>=5.836)lower(m,false)
 }
 const b=off(m);
 if(b>=.277&&b-dt<.277)MarshAudio.play('lakeOut',.069);
 // At very low frame rates the entire wet stroke can pass between
 // renders. Catch up once, leaving ordinary contact timing to the blade.
 if(b>=.593&&m.line.oar===undefined){
    m.line.oar=m.line.stop+.436;
    MarshAudio.play('lakeOar',-.443)
 }
 if(b>=3.238)m.line.noticed=true;
 if(b>=4.733)m.line.sawSip=true;
 if(b>=7.209&&b-dt<7.209)MarshAudio.play('glassUp');
 if(b>=7.974){
    m.line.done=true;m.follow=true;
    m.age=2.28
 }
 return true
}
function press(m,b){
 if(!lake(m))return false;
 if(b?.i===19){key(m,'KeyF');return true}
 if(!inLine(m))return false;
 if(b?.i===5)key(m,'Escape');
 return true
}
// In the blind the first stroke is behind the cat, to the left of the
// player. Its ear moves before it lifts its muzzle from the lake.
export function oarDelay(m){
 if(!lake(m)||m.line?.oar===undefined)return -1;
 return m.time-m.line.oar-.074
}
export function watchOar(t,head,ear,spine){
 if(t<0||t>5.12)return;
 const turn=smooth(.158,.996,t)*smooth(5.12,3.538,t);
 const tip=smooth(.011,.191,t)*smooth(.546,.188,t)+.627*smooth(.636,.788,t)*smooth(1.12,.804,t);
 const back=smooth(.211,.914,t)*smooth(4.99,3.061,t);
 head.rotation.y+=turn*(-1.096-head.rotation.y+.051*sin(t*3.089));
 head.rotation.z-=.083*turn;
 head.rotation.x-=.109*back;
 spine.rotation.y-=.086*turn;
 ear.rotation.z-=.421*tip;
 ear.rotation.y-=.528*turn+.193*tip;
 const other=head.parent.getObjectByName('Ear-1');
 if(other)other.rotation.y-=.277*back
}
function commit(q,m){
 if(m.replay||!m.line?.noticed||!['heard','early','wait'].includes(m.line.who))return;
 q.crossing=m.line.who;
 if(m.line.sawSip)q.sawSip=true
}
export const lakeVisit={key,tick,press,inLine,commit};
export function readyWeapon(m,s,weapon){
 if(!inLine(m))return;
 const {a,b,aim,down}=view(m);
 if(down<.999)weapon({aim,down,t:m.time,tilt:.009*cos(4.221*a)-.072*smooth(.22,.818,b),rifleId:s.rifleId,optic:s.optic,barrel:s.barrel})
}
const point=V();
export function panAcross(view3,bank,m,origin,at,now,pose){
 if(!inLine(m)){
   // No jump cut back to an empty lake when the glasses return.
   if(bank.riders&&off(m)<18){bank.riders(off(m),now)}
   else if(bank.hull)bank.hull.visible=false;
   return
 }
 const {eye}=view3,{root}=bank;
 const {a,b,open,away}=view(m);
 const recoil=.01*sin(a*9.106)*cos(a*4.769)+.002*sin(a*21.51);
 const close=smooth(.452,.981,a)*smooth(.519,.061,b);
 const pulse=.033*sin(a*3.561)+.029*sin(a*6.631)+recoil;
 // Move onto the shoulder and then clear the barrel. The gun is already
 // below the frame by the time the hidden part of the lake is visible.
 const drawAway=smooth(.212,1.201,oarDelay(m));
 const base=point.set(-.008-.142*pose.bend-.211*drawAway+pulse,.671-.197*pose.bend+.051*drawAway+recoil+.007*sin(a*2.203),-.02).applyMatrix4(root.matrixWorld);
 at.lerp(base,close);
 const lift=smooth(.192,1.871,b)*smooth(7.842,6.311,b);
 origin.y+=1.966*lift;
 let fov=mix(eye.fov,48.69,open);
 fov=mix(fov,24.192,close);
 if(b>=0){
   bank.riders??=passage(view3,m,bank);
   const target=bank.riders(b,now);
   if(__DEBUG__)m.glance=bank.people;
   at.lerp(point.copy(target).applyMatrix4(root.matrixWorld),away);
   fov=mix(fov,14.02-.676*smooth(1.817,3.017,b),away)
 }
 eye.fov=fov;
 eye.position.copy(origin);eye.lookAt(at)
}
const copper='#ffcf83';
function option(g,d,m,touch,label,x=721,w=221){
 const {cut,word}=d,hot=m.hot===19;
 m.buttons.push({x:x-5,y:475,w:w+10,h:59,i:19});
 cut(x,485,w,39,hot?'#90522a':'#211912f1',4);
 if(!touch){
   cut(x+10,493,26,23,copper,2);
   word('F',x+23,505,15,'#382118','center',0)
 }
 word(label,x+w/2+(touch?0:14),505,16,hot?'#fff2ce':copper,'center',1,'journal')
}
function sub(g,d,line,n,t,dur=1.948,tone='#ffebc8'){
 if(!(n>=t&&n<t+dur))return;
 const k=n-t;
 g.save();g.globalAlpha*=smooth(0,.247,k)*smooth(dur,dur-.365,k);
 const w=MenuArt.width(g,line,18,'journal')+44;
 d.cut(480-w*.5,415,w,39,'#1a1211de',4);
 d.word(line,480,435,18,tone,'center',2,'journal');g.restore()
}
export function optionF(g,m,d,touch){
 if(lake(m)&&!m.line&&!m.step&&m.time>=.61)option(g,d,m,touch,'조준경을 든다')
}
export function watchBoat(g,m,d,touch){
 if(!inLine(m))return false;
 const {a,b,aim}=view(m);
 if(aim>.702){
    g.save();
    const matrix=g.getTransform(),p=pen(g.canvas);
    g.setTransform(matrix);lens(p,{aim,kick:0,noHud:true},copper,false,false);
    g.restore()
 }
 if(b<0){
    if(a>=.94)option(g,d,m,touch,'총을 내린다',373,214);
    sub(g,d,'잡았다, 도윤아.',a,.832,1.742);
    sub(g,d,'왼편에서 노가 물을 가른다.',a,2.501,1.923,'#c1e4ce')
 }else{
    sub(g,d,'거기 배가 있었어.',b,1.347,1.708);
    sub(g,d,'‘천천히 마셔. 아직 뜨거워.’',b,4.014,1.719,'#c1e4ce');
    sub(g,d,'넌 늘 한 모금 마셔 보고 줬지.',b,5.762,2.101)
 }
 StoryFilm.button(g,d,m,773,12,172,36,touch?'관찰로 돌아가기':'Esc   관찰로 돌아가기',5);
 return true
}
