import {smooth} from '../land.mjs';
import {inspectTin} from './keepsake.mjs';

const lines=[
 [.42,2.65,'도윤','그 잔, 곰이 밟았다며?'],
 [2.73,4.78,'나','집채만 한 놈이었지.'],
 [6.491,8.993,'도윤','그 곰도 너랑 같은 장화를 신네?'],
 [9.29,11.874,'나','…봤으면 좀 일으켜 주지 그랬냐.'],
 [12.035,14.573,'도윤','웃느라 힘이 안 들어가서.']
];
const sounds=[
 [.27,'hearthHiss',-.19],[2.648,'reedGust',.306],[5.285,'glovePick',-.158],
 [8.318,'tinLift',-.277],[11.811,'glovePick',-.3],[12.163,'friendLaugh',.206],
 [12.809,'ownLaugh',-.102],[14.429,'reedGust',.48]
];

// The cut belongs to a real homecoming. Loading a closed save, watching
// the ending again or turning back to the stump never takes control.
export function lastCup(game,ui){
 const {c,s}=game;
 let pending,near,still=0,laughed=false;
 function arrive(q){pending=q;near=null;laughed=false}
 function prepare(dt){
    const q=c.tale.q;
    if(pending&&ui.mode==='play'){
       if(pending===q&&q.closed&&c.home&&c.hero.x===c.camp.x&&Math.abs(c.hero.y-c.camp.y-17)<.1){
          Object.assign(s,{yaw:Math.atan2(1.237,17/8-.442),pitch:-.451,stowed:true,down:1,creep:0,crouch:false});
          game.camera(0);s.near=game.prompt();c.hintTime=0;near=q;still=0
       }
       pending=null
    }
    if(near&&(near!==q||!q.closed||c.tutorial)){near=null;return}
    if(!near||ui.mode!=='play')return;
    still+=dt;
    if(c.hero.moving||s.aiming||s.track||!inspectTin(c,s)||still>16)near=null
 }
 function open(){
    c.tale.play('prologue',true);
    Object.assign(c.tale.modal,{tin:true,end:15.332,prompt:0,air:0,waited:0,tipped:false})
 }
 function key(m,code){
   if(code==='Escape'||code==='Enter'){c.tale.close();return}
   if(code!=='KeyE'&&code!=='Space')return;
   if(m.prompt){m.prompt=0;m.tipped=true;m.buttons=[];m.hot=-1}
   else if(m.time>=4.56)m.early=true
 }
 function press(m,b){
    if(b?.i===1)key(m,'Escape');
    else if(m.prompt||b?.i===2)key(m,'KeyE')
 }
 function tick(m,dt){
    const previous=m.time-dt;
    m.air+=dt;
    if(!m.tipped&&m.time>=4.911){
       m.waited+=m.time-4.911;m.time=4.911;m.prompt=4;
       if(m.early)key(m,'KeyE')
    }
    for(const [at,fx,pan] of sounds)if(previous<at&&m.time>=at)MarshAudio.play(fx,pan);
    if(m.time>=m.end)c.tale.close()
 }
 function leave(m){
   MarshAudio.play('finishPour');
   if(m.time>=14.39){laughed=true;near=c.tale.q;still=0}
 }
 function draw(g,m,d){
    const t=m.time,mobile=c.pointer.touch;
    d.rect(0,0,960,32,'#100f14');d.rect(0,508,960,32,'#100f14');
    StoryFilm.caption(g,d,lines.find(([a,b])=>t>=a&&t<b),t);
    g.save();g.globalAlpha=Math.max(1-smooth(0,.56,t),smooth(14.479,15.31,t));
    d.rect(0,0,960,540,'#100f14');g.restore();
    if(m.prompt){
       const w=mobile?259:236;
       StoryFilm.button(g,d,m,480-w/2,447,w,mobile?54:42,mobile?'잔을 뒤집어 보기':'E   잔을 뒤집어 보기',2)
    }
    StoryFilm.button(g,d,m,790,8,159,mobile?47:31,mobile?'돌아가기':'Esc  돌아가기',1)
 }
 return {arrive,prepare,open,press,tick,key,draw,leave,
   get byTin(){return near===c.tale.q&&!c.tale.modal},
   get lastThought(){return laughed?'…너 웃는 소리, 오랜만이다.':c.tale.q.tinLine?'쪽지를 접어 네 잔 밑에 뒀어.':
      c.tale.q.missedSleeve&&c.tale.q.mendedCuff?'이번엔 내가 기운 데가 안 풀리게 두 번 묶었어.':
      c.tale.q.missedSleeve?'네 소매에서 풀린 실, 여기에 묶어 뒀어.':'커피가 다 식었어, 도윤아.'}
 }
}
