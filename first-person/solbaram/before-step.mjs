import {haltHand} from '../last-signal/halt-hand.mjs';
import {smooth} from '../land.mjs';

const episode=m=>m?.rockSeat?m.time-m.rockSeat.at:-1;
export function beforeStep(view){
 let hand;
 return function reach(m){
    const t=episode(m);
    if(t<5.294||t>8.18){hand?.(0);return}
    const a=m.rockSeat;
    if(!a.fabric){a.fabric=true;MarshAudio.play('glovePick',.52)}
    const inFrame=smooth(5.305,5.697,t)*smooth(8.11,7.592,t);
    if(!hand)hand=haltHand(view,true);
    hand(inFrame,smooth(6.118,6.68,t)*smooth(7.693,7.171,t),smooth(5.54,5.927,t),t);
    if(inFrame>.937)m.stopHand=true
 }
}

export function firstHush(g,m,cut,label){
 const t=episode(m);
 if(t<3.917||t>8.653)return;
 // A warm border and the earlier date mark this involuntary memory.
 // The birds keep their exact position, beat, and call through it.
 g.save();
 g.globalAlpha*=smooth(3.917,4.673,t)*smooth(8.653,8.146,t);
 const glow=g.createRadialGradient(480,258,131,480,256,559);
 glow.addColorStop(0,'#ffb44a07');glow.addColorStop(.746,'#e5943335');glow.addColorStop(1,'#3e271cbb');
 g.fillStyle=glow;g.fillRect(0,0,960,540);
 g.save();g.globalAlpha*=smooth(6.162,5.762,t);
 cut(32,22,256,35,'#281910da',4);
 label('도윤과 처음 이 길을 걷던 날',161,40,16,'#ffda9d','center',238,'journal');
 g.restore();
 if(t>5.66){
   g.globalAlpha*=smooth(5.67,5.971,t)*smooth(8.18,7.802,t);
   cut(615,29,311,40,'#211712dc',6);
   label('도윤',660,50,16,'#ffc986','center',66);
   label('쉿. 새들이 어딜 보나 봐.',804,50,17,'#fff0c4','center',211,'journal')
 }
 g.restore()
}
