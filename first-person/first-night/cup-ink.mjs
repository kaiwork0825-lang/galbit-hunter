import {angle,abs,sin,smooth,round} from '../land.mjs';

const paper='#fff0cc',gold='#ffcf70',mint='#b9deb4',ink='#291912';
export function drawCup(c,g,d,m,scene,pad){
 const {a}=scene,{cut,rect,word}=d,touch=c.pointer.touch;
 const meet=a.age-a.meet,toast=a.age-a.toast;
 const key=k=>touch?'':k+'   ';
 function button(id,x,y,w,label,main=false){
   const hover=m.hot===id;
   cut(x-2,y-2,w+4,47,'#140e0fc5',4);
   cut(x,y,w,41,main?hover?'#ffe8b1':'#f1bc67':hover?'#593522':'#241710e8',4);
   rect(x+6,y,w-12,1,main?'#fff0bc':'#986641');
   word(label,x+w*.5,y+21,15,main?ink:paper,'center',0);
   m.buttons.push({i:id,x,y,w,h:42})
 }
 function talk(speaker,line,y){
   g.save();g.font=MenuArt.font(18,'journal');
   const w=round(g.measureText(line).width)+122;
   const x=round((960-w)/2);
   cut(x,y,w,49,'#180f12de',5);
   rect(x+3,y+4,2,41,'#bd874c');
   word(speaker,x+21,y+25,16,speaker==='도윤'?gold:mint,'left',0);
   word(line,x+78,y+25,18,paper,'left',0,'journal');
   g.restore()
 }
 g.save();
 const fade=smooth(.005,.441,a.age)*smooth(5.46,4.847,toast);
 if(fade<1){
   g.globalAlpha=1-fade;rect(0,0,960,540,'#261910');g.globalAlpha=fade
 }
 button(27,770,23,164,key('Esc')+(meet<0?'기억 접기':'잔 내려놓기'));
 if(meet<0){
   cut(29,24,266,64,'#211611db',4);
   word('두 사람의 첫 사냥',49,45,18,gold,'left',0,'journal');
   word('몇 해 전  ·  황금 습지',49,68,14,paper,'left',0);
   const since=a.age-a.at,hearing=since>.427&&since<3.477;
   if(hearing){
     const bearing=angle(scene.goal()-a.yaw),pan=sin(bearing),behind=abs(bearing)>1.99;
     const side=abs(pan)<.295?behind?'뒤쪽':'앞쪽':(pan<0?'왼쪽':'오른쪽')+(behind?' 뒤':'');
     const x=round(480+pan*211);
     g.save();g.globalAlpha*=smooth(.43,.567,since)*smooth(3.47,2.537,since);
     cut(x-105,92,210,39,'#211618e8',4);
     word('짧은 두 음  ·  '+side,x,113,16,gold,'center',0);
     g.restore()
   }
   if(a.age<2.693&&a.age-a.since>1.632)talk('나','도윤아? 어디 갔어?',370);
   else if(a.age>6.43&&a.age<10.497&&scene.distance()>4.5&&abs(angle(scene.goal()-a.yaw))>.72)talk('나','호루라기다. 소리 나는 쪽으로 가 보자.',370);
   if(a.stuck>.63||a.age>27)button(30,31,109,193,key('R')+'처음 자리로');
   if(since>.422)button(29,716,412,211,key('F')+'소리 쪽 보기');
   if(a.age-a.since>1.713&&!a.waitReply)button(28,716,467,211,key('O')+(a.first?'신호 보내기':'먼저 불러 보기'),true);
   if(a.waitReply)word('두 음이 끝나면 답한다',822,488,15,paper,'center',2);
   if(touch){
     const cx=round(pad?.x??115),cy=round(pad?.y??416);
     g.save();g.globalAlpha*=.73;cut(cx-48,cy-48,96,96,'#231813a9',12);
     const x=round(cx+(pad?.u||0)*33),y=round(cy-(pad?.w||0)*33);
     cut(x-20,y-20,40,40,'#f8d38e',9);g.restore();
     word('왼쪽은 걷기  ·  오른쪽은 둘러보기',480,500,15,paper,'center',2)
   }else{
     cut(29,464,328,43,'#1d1311c9',4);
     word('WASD  걷기     마우스  ·  방향키  둘러보기',193,486,14,paper,'center',0)
   }
 }else{
   if(toast<.118){
     if(meet<2.324)talk('도윤',a.first==='me'?'네가 불어서 찾았다!':'야, 널 얼마나 찾았는지 알아?',404);
     else if(meet<5.223)talk('나','다음에 또 헤어지면 이렇게 두 번이야.',404);
     else talk('도윤','그럼 먼저 부른 쪽이 커피 사기다.',404);
     if(meet>5.231&&toast<0)button(28,381,475,198,key('E')+'잔 맞대기',true)
   }else if(toast>1.346&&toast<2.713){
     talk(a.first==='me'?'도윤':'나','방금 네가 먼저 불었지?',428)
   }else if(toast>=2.713){
     talk(a.first==='me'?'나':'도윤','야, 내일부터지!',428)
   }
 }
 g.restore()
}
