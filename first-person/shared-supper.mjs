import {round,clamp,smooth} from './land.mjs';

// These few seconds happened before the expedition. The equipment and
// real portions in the pack belong to today. Commit only with the journal.
const recall=61,divide=62,accept=63,returning=64,cancel=65;
const chooseAt=4.486,finish=3.54;
const cue=(k,code,id)=>k===code||k===id;
const elapsed=m=>m.time-m.supper.at;
const decided=m=>m.supper.chosen?elapsed(m)-m.supper.chosen:0;
export function supperInput(m,k){
 if(m.node?.id!=='pages'||m.at!==0||!m.closeView)return false;
 const a=m.supper;
 if(!a){
   if(!cue(k,'KeyF',recall))return false;
   m.supper={at:m.time,chosen:0,result:null,played:{}};
   m.buttons=[];m.hot=-1;m.cursor=0;MarshAudio.play('turnTin',-.216);
   return true
 }
 const next=['KeyE','Enter','Space',divide,returning].includes(k);
 const back=cue(k,'Escape',cancel)||k==='KeyF'||k===-1;
 if(back||next&&a.chosen&&decided(m)>=finish){
    if(!back)m.bite=a.result;
    m.time=3.791;m.cupDown=m.cupUp=true;
    m.supper=null;m.buttons=[];m.hot=-1;m.cursor=0;
    MarshAudio.play('tinSet',-.184);
    return true
 }
 if(!a.chosen&&elapsed(m)>=chooseAt){
   if(next||k==='Digit1')a.result='half';
   else if(cue(k,'KeyR',accept)||k==='Digit2')a.result='whole';
   if(a.result){
     a.chosen=elapsed(m);m.hot=-1;m.buttons=[];m.cursor=0
   }
 }
 return true
}
export function dinnerLink(m){return m.node?.id==='pages'&&m.at===0}
export function offerSupper(m,touch,btn,x,y,w){
 btn(x,y,w,38,(touch?'':'F   ')+(m.bite?'그 저녁 다시 떠올리기':'둘이 나눠 먹던 저녁'),recall)
}
const mint='#c9e2b4',paper='#ffeccc',gold='#ffcb70',night='#1c1613e8';
export function supperPage(c,m,{cut,rect,label,button}){
 const a=m.supper;if(!a)return false;
 const t=elapsed(m),r=decided(m),half=a.result==='half';
 const btn=(x,y,w,key,line,id,light=false)=>{
   const hot=button?button(x,y,w,43,id):m.hot===id;
   cut(x,y+3,w,43,'#130f0fd1',4);
   cut(x,y,w,43,light?hot?'#ffdf89':gold:hot?'#835637':night,4);
   rect(x+5,y,w-10,1,light?'#ffeab7':'#cd9454');
   label((c.pointer.touch?'':key+'  ')+line,x+w/2,y+22,17,light?'#351f16':paper,'center',w-13);
   m.buttons.push({x,y,w,h:43,i:id})
 };
 cut(25,23,205,35,night,4);
 label(m.fromBook?'수첩  ·  그해 저녁':'황금 습지  ·  그해 저녁',127,41,15,gold,'center',191,'journal');
 if(m.recorded){
   cut(25,62,205,32,night,3);
   label('다시 보기  ·  기록 유지',127,79,14,mint,'center',188)
 }
 btn(788,19,150,'Esc','기억 접기',cancel);
 const rowed=c.tale.q.ferryHelp==='oar';
 const [speaker,line]=!a.result?
    t<2.367?['나',rowed?'노를 저은 건 넌데 왜 내 밥에 얹어?':'도윤아, 마지막 한 점이잖아.']:
       ['도윤','난 아까 먹었어. 못 봤지?']:
    half?r<1.982?['나','봤지. 너 밥만 두 그릇 먹는 거.']:['도윤','그럼 딱 반만.']:
      r<1.86?['나','다음엔 네가 큰 거 먹어.']:['도윤','그래. 다음에.'];
 const width=clamp(112+line.length*17.8,300,610),x=round((960-width)/2);
 const y=(!a.chosen&&t>=chooseAt||a.chosen&&r>=finish)?393:469;
 const left=y===393?22:x;
 cut(left,y,width,49,night,4);
 rect(left+5,y,width-10,1,'#b4874e');
 label(speaker,left+40,y+25,16,speaker==='나'?gold:mint,'center',57,'journal');
 rect(left+74,y+11,1,26,'#97673e');
 label(line,left+93,y+25,18,paper,'left',width-101,'journal');
 if(!a.chosen&&t>=chooseAt){
    btn(22,459,214,'E','반을 떼어 주기',divide,true);
    btn(248,459,224,'R','못 본 척 받기',accept)
 }else if(a.chosen&&r>=finish){
   const finishLabel=!m.fromBook?'양철잔 내려놓기':m.recorded?'간직한 것들로':'내 수첩에 남기기';
   btn(22,459,249,'E',finishLabel,returning,true);
   if(m.fromBook&&!m.recorded)btn(283,459,206,'Esc','기록 없이 닫기',-1)
 }
 const shade=smooth(.568,.03,t);
 if(shade>0)rect(0,0,960,540,'rgba(31,20,17,'+shade+')');
 return true
}
