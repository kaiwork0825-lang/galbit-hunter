import {smooth,max,min} from './land.mjs';
const canLook=m=>m.roomView&&m.detail&&!m.memory&&m.index===1;
const mayClose=(w,age)=>age>(w.night?9.893:w.marked?15.462:12.983);
const gold='#ffda91',ivory='#ffefd2';

export function sillKey(s,t,m,key){
 if(!canLook(m))return false;
 const room=m.roomView,w=room.window;
 const step=key==='KeyE'||key==='Space'||key==='Enter';
 if(!w){
    if(key!=='KeyF')return false;
    const marked=!!t.q.grassMark,at=m.time+max(0,2.198-m.age);
    room.window={at,marked,night:room.dark,give:marked?Infinity:at+1.781,
      end:Infinity,played:{},notes:[],landed:0};
    m.hot=-1;m.buttons=[];
    return true
 }
 if(isFinite(w.end))return true;
 if((key==='KeyF'||key==='Escape')||step&&mayClose(w,m.time-w.give)){
    w.end=m.time;
    w.notes.forEach(stop=>stop?.());
    w.notes.length=0;
    m.hot=-1;m.buttons=[];
    return true
 }
 if(step&&w.marked&&!isFinite(w.give)){
    w.give=max(m.time,w.at+3.06);
    m.hot=-1;m.buttons=[]
 }
 return true
}
export function sillPanel(g,c,m,d){
 if(!canLook(m))return false;
 const {word,rect,cut}=d,touch=c.pointer.touch;
 const btn=(x,y,bw,key,line,i,focus)=>{
   const h=m.hot===i,fill=focus?h?'#fff1bf':'#ecb764':h?'#6a4328':'#271c17ef';
   cut(x-2,y-2,bw+4,45,'#1e140bc7',5);cut(x,y,bw,41,fill,4);
   rect(x+8,y,bw-16,1,focus?'#fff8ca':'#b08352');
   word((touch?'':key+'   ')+line,x+bw*.5,y+21,16,focus?'#321e15':ivory,'center',0);
   m.buttons.push({i,x,y,w:bw,h:41})
 };
 const w=m.roomView.window;
 if(!w){
    btn(582,456,324,'F',c.tale.q.grassMark?'책갈피의 씨앗을 창턱에':'눈 내리는 창밖 살피기',15,false);
    return false
 }
 if(isFinite(w.end))return true;
 btn(783,22,148,'Esc','두 잔으로',9,false);
 const t=m.time-w.at,a=m.time-w.give;
 if(t>2.849&&w.marked&&!isFinite(a))btn(342,460,276,'E','씨앗 털어 주기',16,true);
 const speak=(from,to,name,line)=>{
    if(a<from||a>to)return;
    const fade=smooth(from,from+.21,a)*smooth(to,to-.28,a);
    g.save();g.globalAlpha*=fade;g.font=MenuArt.font(18,'journal');
    const old=name==='도윤';
    const width=Math.round(g.measureText(line).width)+(old?184:121),x=(960-width)>>1;
    cut(x,403,width,49,'#180f11e0',5);
    rect(x+3,408,2,39,name==='도윤'?'#cd9650':'#6891a6');
    word(old?'기억 속 도윤':name,x+26,428,16,old?gold:'#d4edfa','left',0);
    word(line,x+(old?133:78),427,18,ivory,'left',0,'journal');g.restore()
 };
 if(c.tale.q.sawTitPair){
    // He waited at the stump. Here the surviving friend is the patient one.
    if(w.night){
       speak(2.23,5.79,'나','여기도 발자국이 두 줄이네.');
       speak(6.14,9.457,'나',w.marked?'두 몫 털어 놨어. 너 하던 대로.':'둘이 나란히 앉았나 봐. 그루터기에서처럼.')
    }else if(w.marked){
       speak(4.107,6.531,'나','한 마리…');
       speak(10.111,13.876,'나','거봐, 도윤아. 한 마리 더 온댔지?')
    }else{
       speak(4.056,7.019,'나','그땐 네가 기다리자고 했지.');
       speak(8.23,11.164,'나','조금만 더 열어 둘게.')
    }
 }else if(w.night){
    speak(2.23,5.79,'나',w.marked?'내일 아침엔 둘 다 먹을 수 있겠네.':'새 발자국이 두 줄이네. 다들 자러 갔나 보다.');
    speak(6.14,9.457,'나','도윤아, 너도 잘 자.');
 }else if(w.marked){
    speak(4.107,6.531,'나','올해는 혼자 왔네.');
    speak(6.794,9.217,'도윤','닫지 마. 한 마리 더 와.');
    speak(10.111,13.376,'나',c.tale.q.words?.[0]===1?'…늦어도 온다더니.':'…정말 왔다, 도윤아.')
 }else{
    speak(4.056,7.019,'나','너도 이 창문을 기억하나 봐.');
    speak(8.23,11.164,'나','올해는 내가 열어 줄게.')
 }
 if(mayClose(w,a))btn(367,457,226,'E','창 닫기',16,true);
 return true
}
