import {smooth,PI,sin,cos,mix,round,clamp} from '../land.mjs';
import {outline} from './impression.mjs';

const cx=i=>i?685:270,cy=246,k=8.02;
const ink='#583922',blue='#215551',rust='#963522';
const inside=(x,y)=>x>=74&&x<=888&&y>=111&&y<=381;
const side=x=>x<480?0:1;
const sheet=(x,y,o)=>Math.abs(x-o.x)<172&&Math.abs(y-o.y)<104;
const drawTime=m=>m.time;

function location(m){
 const a=m.carbon;
 if(a.grip)return a;
 const t=smooth(0,a.once?.592:.338,drawTime(m)-a.time);
 return {x:mix(a.x,cx(a.selected),t),y:mix(a.y,cy,t)-(a.once?46:19)*sin(t*PI),t}
}
export function align(m,i){
 const p=m.carbon?location(m):{x:478,y:373};
 const once=!m.carbon;
 m.carbon={x:p.x,y:p.y,time:drawTime(m),selected:i,once,grip:null};
 m.cursor=i;
 if(!once)MarshAudio.play('page',i?.14:-.14)
}
export function turn(m,code){
 if(!m.carbon)return false;
 const j=['ArrowLeft','KeyA','Digit1'].includes(code)?0:['ArrowRight','KeyD','Digit2'].includes(code)?1:null;
 if(j===null)return false;
 if(j!==m.carbon.selected)align(m,j);
 return true
}

// Pressing a drawing is a close look, never an answer. Drag with the
// original grip offset so the paper doesn't jump at touchdown.
export function gripSheet(m,x,y,id){
 const a=m?.carbon;
 if(!a||!inside(x,y))return false;
 if(a.grip)return true;
 const p=location(m);
 if(!sheet(x,y,p))align(m,side(x));
 else {
   a.x=p.x;a.y=p.y;a.grip={id,x:x-p.x,y:y-p.y}
 }
 return true
}
export function pullSheet(m,x,y,id){
 const a=m?.carbon;
 if(!a?.grip||a.grip.id!==id)return false;
 a.x=clamp(x-a.grip.x,219,741);
 a.y=clamp(y-a.grip.y,168,338);
 return true
}
export function dropSheet(m,id,cancel){
 const a=m?.carbon;
 if(!a?.grip||a.grip.id!==id)return false;
 align(m,cancel?a.selected:side(a.x));return true
}
function circle(rect,x,y,w,h,phase,c){
 for(let i=0;i<round(phase*104);i++){
   const a=2.03+i*.064,q=1+.018*sin(a*11);
   rect(round(x+w*q*cos(a)),round(y+h*sin(a)),3,3,c)
 }
}

export function compare(g,c,m,d){
 const {cut,word,rect}=d;
 const txt=(v,x,y,size=18,col=ink)=>word(v,round(x),round(y),size,col,'center',0,'journal');
 const a=m.carbon,q=c.tale.q;
 const {x,y,t}=location(m);
 const hot=t===1,correct=a.selected===q.lake;
 const seen=hot?drawTime(m)-a.time-(a.once?.592:.338):0;
 const trace=smooth(.13,.65,seen);
 g.save();
 rect(0,0,960,540,'#120d13be');
 cut(56,70,848,366,'#1f130e',7);
 cut(56,63,848,367,'#955731',8);
 cut(62,68,836,354,'#653721',4);
 for(let i=0;i<2;i++){
   const u=cx(i);
   cut(u-201,74,403,341,'#e4c896',4);
   rect(u-186,126,373,1,'#aa7e4e');
   rect(u-186,367,373,1,'#a77d4e');
   txt(i?'동쪽 물자리':'북쪽 물자리',u,101,21,a.selected===i?rust:ink);
   txt(i?'두 번째 관찰':'첫 번째 관찰',u,389,16,ink);
   g.save();g.translate(u,cy);g.scale(k,k);
   StoryArt.comparison(g,c.tale,'pair',i,0);g.restore()
 }
 for(let j=0;j<11;j++){
   rect(472,92+29*j,13,10,'#281d1a');
   rect(460,95+29*j,37,5,'#955332');
   rect(464,95+29*j,30,2,'#c1884f')
 }
 g.save();g.translate(x,y);g.rotate(.028*(1-(t||0)));
 rect(172,-97,6,210,'#391e1961');
 rect(-164,108,336,6,'#391e1961');
 // The ordinary bevel is three overlapping opaque fills. Wash this
 // tracing only once so the unmatched fourth toe remains visible.
 rect(-170,-98,342,202,'#fff2bc46');
 rect(-165,-102,332,4,'#ffe5a7e0');
 rect(-165,104,332,4,'#ffe5a7e0');
 rect(-170,-98,3,202,'#ffe5a7e0');rect(169,-98,3,202,'#ffe5a7e0');
 rect(-164,-96,330,2,'#936b4b');rect(-164,99,330,1,'#996141');
 for(let i=0;i<4;i++)rect(-160+i*6,-99,6,22-5*i,'#bd7c35');
 g.globalAlpha=.83;
 outline(g,-11*k,k,k*.7,'moon',0,blue);
 // The logger's notch above the left ear stays transparent. A solid
 // fourth pad or ink across that gap shows where the woodsman disagrees.
 rect(round(k*14),round(-10*k),round(k*5),3,blue);
 rect(round(k*14),round(-10*k),3,round(k*4),blue);
 rect(round(k*17),round(-9*k),3,round(k*3),blue);
 rect(round(k*17),round(-9*k),round(k*3),3,blue);
 rect(round(k*17),round(-6*k),round(k*3),3,blue);
 g.globalAlpha=1;
 if(trace>0){
   const color=correct?blue:rust;
   circle(rect,k*(-11+8*.7),k*(1-3*.7),19,24,trace,color);
   circle(rect,k*17.2,-8.12*k,26,23,smooth(.42,.92,seen),color)
 }
 rect(-134,64,270,30,'#f5dda8');
 txt('수진의 탁본     ·     한솔의 그림',0,84,15,blue);g.restore();
 if(visibleMatch(m,seen))MarshAudio.play('sketchLine',a.selected?.14:-.14);
 txt('도윤의 기록을 두 그림에 맞춰 보자.',480,34,21,'#ffe6b6');
 const reaction=correct?'빈자리가 같다. 왼쪽 귀도 반달만큼 파였다.':'발가락이 하나 더 있다. 왼쪽 귀도 멀쩡하다.';
 txt(seen>.619?reaction:'기름종이를 옮겨 발자국과 귀를 겹쳐 보자.',480,455,19,seen>.619?(correct?'#b8edc9':'#ffd390'):'#ffe7c4');
 const button=(x,w,id,label)=>{
   const lit=m.hot===id;
   m.buttons.push({i:id,x,y:481,w,h:43});
   cut(x-2,479,w+4,47,'#1b1512',4);
   cut(x,481,w,43,lit?'#ffe09c':id===-8?'#d7aa63':'#493325',4);
   txt(label,x+w/2,503,17,lit||id===-8?'#392317':'#ffde9f')
 };
 button(155,184,-11,c.pointer.touch?'‹    북쪽에 맞추기':'←    북쪽에 맞추기');
 button(353,254,-8,c.pointer.touch?'돌아가서 답하기':'E    돌아가서 답하기');
 button(621,184,-12,c.pointer.touch?'동쪽에 맞추기    ›':'동쪽에 맞추기    →');
 g.restore()
}
function visibleMatch(m,t){
 if(t<=.48||m.carbon.whispered)return false;
 m.carbon.whispered=true;return true
}
