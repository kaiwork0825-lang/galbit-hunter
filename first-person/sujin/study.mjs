import {smooth,round} from '../land.mjs';
import {tracing} from './impression.mjs';

const cream='#fff1c6',gold='#fac679',maroon='#712e1c',ink='#4d3021';
const labels=['장화 자국','오른쪽 앞발','뒤축의 세 땀'];

export function detail(m,n){
 m.trackPart=m.trackPart===n?0:n;m.studiedAt=m.time;
 m.buttons=[];m.hot=-1;
 MarshAudio.play('oilWipe',n===1?-.21:.21);
 return true
}

// Zoom the actual half of the sheet seen in Sujin's hands. Do not
// reveal which person crossed in front until the mountain hut.
export function study(g,c,m,{cut,word,rect}){
 const q=c.tale.q,known=q.read.includes('cabin')||q.room?.includes(3),detail=m.trackPart||0;
 const mobile=c.pointer.touch,pic=tracing(known),right=detail===2;
 const tag=known?labels[2]:labels[1];
 const t=detail?smooth(.01,.327,m.time-m.studiedAt):0;
 const age=detail?m.time-m.studiedAt:0;
 const face=right?1:0;
 const text=(str,x,y,k,color=cream,align='center')=>word(str,x,y,k,color,align,0,'journal');
 const action=(i,x,y,w,label,on)=>{
   const hot=m.hot===i;
   cut(x,y+3,w,47,'#100b0c9a',5);
   cut(x,y,w,46,hot||on?'#ffc978':'#855735',5);
   cut(x+2,y+2,w-4,42,hot?'#6b3e24':on?'#4b3222':'#261916',4);
   text(label,x+w/2,y+23,17,hot||on?gold:cream);
   m.buttons.push({i,x,y:y-4,w,h:55})
 };
 rect(0,0,960,540,'#160f14c4');
 text('황금 습지    ·    수진의 현장 그림',480,31,22);
 cut(156,64,650,386,'#10090c90',6);cut(155,60,650,386,'#693d25',6);
 cut(157,62,646,382,'#ffda94',4);rect(160,65,640,376,'#eaca93');
 const x=160+face*320*t;
 g.save();g.imageSmoothingEnabled=false;
 g.drawImage(pic,208*face*t,0,416-208*t,248,round(x),65,round(640-320*t),376);
 if(detail){
   const l=right?160:480;
   g.globalAlpha=smooth(.103,.392,age);
   rect(l+6,72,308,362,'#f4dba9');rect(l+12,78,296,350,'#dfb97e');
   rect(l+13,79,294,348,'#f4d9a1');
   const note=known?
     (right?['세 땀','도윤의 장화를 꿰맨 자리다.','그날 내 앞을 가로지른 쪽이','너였구나.']:
       ['그날의 두 사람','갈대 쪽으로 달려가는 자국.','또 한 줄이 내 발끝을 가로질러','짐승 쪽으로 향한다.']):
     (right?['비어 있는 자리','진흙에 둥근 자국이 셋.','네 번째 자리엔 발톱이 스친','흔적조차 없다.']:
       ['두 켤레','내 자국 위로 다른 장화가','비스듬히 찍혀 있다.','우린 같은 쪽을 보고 있었는데.']);
   text(note[0],l+160,137,23,maroon);
   rect(l+43,162,234,1,'#ac773f');
   for(let i=1;i<note.length;i++)text(note[i],l+160,188+34*i,18,ink);
   text(known?'산막에서 돌아와 적었다.':'도윤의 수첩과 대조할 것',l+160,380,16,'#74432f');
   const u=right?(known?287:362):145,v=right?(known?149:104):105;
   const a=160+u*320/208,b=65+v*376/248;
   // A few uneven graphite marks appear where the willow pointer rested.
   const n=round(62*smooth(.253,.876,age));
   for(let i=0;i<n;i++){
     const r=.89+i*.101;
     rect(round(a+(right?32:47)*Math.cos(r)),round(b+(right?37:59)*Math.sin(r)),4,3,'#a14428')
   }
 }
 g.restore();
 // Both halves are large targets. Selecting the same side again lays
 // the original sheet flat. Folding it never submits a quiz answer.
 for(const i of [0,1])m.buttons.push({i:-21-i,x:160+i*320,y:65,w:320,h:376});
 action(-21,116,461,228,(mobile?'':'←   ')+(detail===1?'전체 보기':labels[0]),detail===1);
 action(-8,362,461,236,(mobile?'':'E   ')+'접어서 넣기',false);
 action(-22,616,461,228,(mobile?'':'→   ')+(detail===2?'전체 보기':tag),detail===2)
}
