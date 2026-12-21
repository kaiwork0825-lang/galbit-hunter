import {V} from '../art/hunter/voxel.mjs';
import {mix,smooth,sin,cos,round} from './land.mjs';
import {binocularRim} from './optics.mjs';
import {fishers} from './willow-perch.mjs';

const east=m=>m?.film==='lakeB'&&m.step===2;
const active=m=>east(m)&&m.perch!==undefined;
const span=12.72;
function leave(m){
 m.perch=undefined;m.perchSeen=true;MarshAudio.play('glassDown',-.07)
}
function key(m,k){
 if(!east(m))return false;
 if(active(m)){
   if(k==='Escape'||(m.time-m.perch>.37&&['KeyE','Enter','Space','KeyF'].includes(k)))leave(m);
   return true
 }
 if(k!=='KeyF')return false;
 m.perch=m.time;m.birdCue=true;MarshAudio.play('glassUp',-.24);
 return true
}
function press(m,b){
 if(!east(m))return false;
 if(active(m)){
   if(b?.i===5||b?.i===47)leave(m);
   return true
 }
 if(b?.i===46)return key(m,'KeyF');
 return false
}
function tick(m){
 if(!active(m))return;
 if(m.time-m.perch>=span)leave(m)
}
export const eastBank={key,press,tick};

// A fold in the glass covers the change in bearing. No free-look state
// is borrowed from the hunter or from the earlier two focus targets.
export function perchCamera(v,c,m,bank){
 if(m.film!=='lakeB')return;
 const {root}=bank;
 const eye=v.eye,aim=V(),look=V();
 let pair;
 return now=>{
   if(!active(m)){
     if(pair)pair.node.visible=false;
     if(east(m)&&m.age>.293&&!m.birdCue){
       m.birdCue=true;
       const p=m.replay?c.tale.mark(Storyline.chapters[4].steps[2],4):c.hero;
       const h=-eye.rotation.y+.942;
       MarshAudio.habitat('fisher',p.x/8+2.32*sin(h),p.y/8-2.32*cos(h),.853)
     }
     return
   }
   pair??=fishers(v,c,m,root);
   const t=m.time-m.perch;
   pair.node.visible=true;pair.pose(t,now);
   const zoom=smooth(.35,3.97,t),near=smooth(3.81,6.36,t),pull=smooth(8.23,12.19,t);
   const shake=.0034*sin(t*2.38)+.00167*sin(4.53*t);
   const radius=4.117;
   const x=mix(-.102,.007,zoom)+.031*pull+.012*sin(.991*t)+shake;
   aim.set(x,.991+.038*zoom+.008*near+shake+.004*cos(2.68*t),.002);
   look.set(.071+shake*1.3,1.74+.073*pull+shake,radius);
   aim.applyMatrix4(pair.node.matrixWorld);
   look.applyMatrix4(pair.node.matrixWorld);
   eye.position.copy(look);eye.lookAt(aim);
   eye.fov=12.79-5.08*zoom-1.345*near+2.636*pull
 }
}

export function watchPerch(g,c,m,d){
 if(!active(m))return false;
 const {cut,word,rect}=d,t=m.time-m.perch;
 g.save();
 binocularRim(g);
 const fade=smooth(0,.375,t)*smooth(span,span-.34,t);
 const touch=c.pointer.touch;
 StoryFilm.button(g,d,m,761,12,174,38,touch?'기록으로 돌아가기':'Esc   탁본으로',5);
 const bite=c.tale.q.lastBite;
 const line=t<.46?'':t<2.6?'가지 끝에서 대답이 왔다.':t<8.04?'':bite==='half'?
   t<10.03?'“그럼 딱 반만.”':'그게 네 반찬 전부였지.':
   bite==='whole'?t<10.03?'“다음엔 네가 큰 거 먹어.”':'그다음이 올 줄 알았어.':
   t<10.03?'넌 늘 큰 쪽을 내게 줬지.':'나보다 네가 더 배고팠으면서.';
 if(line){
   const w=t<2.6?276:332;
   cut(480-w/2,433,w,39,'#151512da',5);
   word(line,480,452,18,'#ffeacc','center',1,'journal')
 }
 if(fade<1)rect(0,0,960,540,'rgba(8,12,12,'+(1-fade)+')');
 g.restore();return true
}

export function perchOffer(g,c,m,d){
 if(!east(m)||active(m))return;
 const label=m.perchSeen?'물총새 다시 보기':'물총새 쪽을 본다';
 StoryFilm.button(g,d,m,91,388,316,50,(c.pointer.touch?'':'F     ')+label,46);
 const {word,cut,rect}=d;
 if(m.sharedFish){
    cut(72,319,354,56,'#17180fdb',4);
    const bite=c.tale.q.lastBite;
    word(bite==='half'?'한 점만 있어도 둘이 먹었는데.':bite==='whole'?'약속했지. 다음 한 점은 네 몫이야.':
      '도윤아. 다음 한 점은 네 몫이야.',249,346,16,'#ffeab5','center',1,'journal')
 }else if(!m.perchSeen){
    cut(142,328,210,45,'#1b211edb',4);
    for(let j=-2;j<=2;j++){
      const h=round(9+5*sin(j*1.6+m.time*5.6));
      rect(172+j*4,350-h*.5,2,h,'#9dcbae')
    }
    word('오른편에서 새소리',262,350,16,'#ffe6b1','center',1,'journal')
 }
}
