// A return visit is attached to the guide's ordinary contact, alongside
// her work. The current story objective and the selected job stay intact.
const title='도윤의 붉은 깃',end=7.232;
const waiting=(c,p=c.book.contact)=>{
 const q=c.tale.q;
 return !c.tutorial&&p?.zone===3&&p.person===0&&c.book.opened&&
    q.answers?.ledge===1&&q.read.includes('ledge')&&q.read.includes('watch')&&!q.returnedQuill
};
function firstWords(q){
 if(q.closed)return '반달귀를 잡으셨다면서요. 도윤 씨한텐 벌써 얘기하셨어요? 그분이 제일 기뻐하겠어요.';
 if(q.showedBook)return '폭포는 보셨어요? 그분은 물안개가 걷히면 꼭 옆을 돌아보더라고요. 친구랑 같이 봐야 하는데, 하면서요.';
 return '밤이면 이걸 풀어서 말렸다가 아침에 다시 묶어요. 산길에서 제일 잘 보이는 쪽으로요. 도윤 씨는 언제쯤 오세요?'
}
export function ridgeReturn(c){
 let scene;
 const current=()=>waiting(c)&&scene?.person===c.book.contact?scene:null;
 function close(){
   if(scene)c.speakerLine=null;
   scene=null
 }
 function open(){
   if(!waiting(c))return;
   scene={person:c.book.contact,cursor:0,step:0,at:c.now,asked:firstWords(c.tale.q)};
   c.speakerLine=null;
   MarshAudio.play('glovePick',-.172)
 }
 function motion(){
   const m=current();
   if(!m||m.step!==2)return;
   const t=c.now-m.at;
   return {t,end}
 }
 function next(i){
   const m=current();
   if(!m)return;
   if(i<0){close();MarshAudio.play('page');return}
   if(m.step===2&&c.now-m.at<end-.42){
     m.at=c.now-end;
     return
   }
   if(m.step===0){
     m.choice=i;
     m.step=i?3:1
   }else if(m.step===1)m.step=2;
   else{
     if(m.step===2){
       // Keep the first reply: the letter remembers both visits.
       const q=c.tale.q;
       if(q.closed)q.finalQuills??=1;
       q.returnedQuill=true;
       c.saveRequested=true
     }
     close();c.book.close();return
   }
   m.cursor=0;m.at=c.now;c.speakerLine=null;
   MarshAudio.play('emptySleeve',.155)
 }
 function key(code){
   if(!waiting(c))return false;
   const m=current();
   if(!m){
      if(code!=='KeyF')return false;
      open();return true
   }
   if(['Escape','KeyF','KeyN','Tab','Backspace'].includes(code))next(-1);
   else if(['Enter','KeyE','Space'].includes(code))next(m.cursor);
   else if(m.step===0){
     if(code==='Digit1'||code==='Digit2')next(+code[5]-1);
     else if(/^Arrow|^Key[ASDW]$/.test(code))m.cursor=1-m.cursor
   }
   return true
 }
 function talk(g,d,hit){
   if(!waiting(c))return false;
   const m=current(),touch=c.pointer.touch;
   if(!m){
     const x=27,y=27,w=229,h=44,hot=hit(x,y,w,h,open);
     d.cut(x,y+3,w,h,'#211512ab',5);
     d.cut(x,y,w,h,hot?'#ffdd92':'#aa743e',5);
     d.cut(x+2,y+2,w-4,h-4,hot?'#67472a':'#251914f5',4);
     d.word((touch?'':'F   ')+'도윤 소식 전하기',x+w/2,y+22,17,'#ffdf9d','center',0,'journal');
     return false
   }
   const q=c.tale.q;
   const said=q.closed?'그놈한테 도윤이를 잃었어요.':q.read.includes('echo')?'절 구하다가 반달귀한테… 죽었어요.':'도윤이는 못 와요. 반달귀가 죽였어요.';
   const stay='그 깃, 조금만 더 달아 두실래요?';
   const {step}=m;
   const line=step===0?m.asked:step===1?
      (q.closed?'…그래서 그 먼 길을 갔다 오셨군요. 제가 여태 이걸 못 드리고… 잠깐만요.':
       '…그날 두 분이냐고 물었을 때, 한참 산길만 보고 계시던 게 생각나요. 매듭이 젖었네. 잠깐만요.'):
      step===2?'빨간 건 도윤 씨가 골랐어요. 자기가 어디 서 있든 친구가 이걸 보고 제일 먼저 손을 흔든다고요.':
      '그럴게요. 밤에는 안에 들여놔요. 그래야 내일 아침에도 바람에 잘 펴져요.';
   const choices=step===0?[said,stay]:[step===1?'붉은 깃 받기':step===2?'수첩에 간직하기':'다음에 다시 오기'];
   Conversation.panel(g,c,d,{
      person:m.person,line,cursor:m.cursor,tag:'구름재  ·  못다 한 말',page:title,choices,
      objective:step===1||step===3?{title:'내가 한 말',text:step===1?said:stay}:null,
      hit(x,y,w,h,i){
        const over=hit(x,y,w,h,()=>next(i));
        if(over&&i>=0)m.cursor=i;
        return over
      }
   });
   return true
 }
 return {talk,key,close,motion,get active(){return current()}}
}
