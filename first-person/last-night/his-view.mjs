import {abs,clamp,damp,min,smooth} from '../land.mjs';
const label='도윤이 본 그날 밤';
export function offerSight(m,wait=0){
 return m?.node?.id==='echo'&&m.solved&&!m.at&&!m.unfolded&&m.time>=wait&&!m.behind
}
const canMove=k=>['ArrowLeft','ArrowRight','KeyA','KeyD','ArrowUp','KeyW'].includes(k);
export function hisView(c,wait=0){
 const offered=m=>offerSight(m,wait);
 let page=null;
 function close(m){
   m.behind.fadeCat?.();
   if(page===m)page=null;
   delete m.behind;m.buttons=[];m.hot=-1;m.cursor=0;
   MarshAudio.play('page',-.16)
 }
 function input(m,k){
   if(!m.behind){
     if((k===84||k==='KeyQ')&&offered(m)){
       m.behind={winter:!!(m.fromBook||c.tale.q.joinedHands||c.tale.q.mendedCuff),age:0,turn:0,goal:0,seeing:0,noticed:false,stepped:-1};
       m.buttons=[];m.hot=-1;MarshAudio.play('mapFold',-.254);return true
     }
     return false
   }
   const w=m.behind;
   if(k==='Escape'||k==='KeyQ'||k===-1){close(m);return true}
   if(w.stepped>=0){
     if(w.winter&&w.ownAt!=null&&w.age-w.ownAt>=1.273&&w.caughtAt==null&&['KeyE','Space','Enter',88].includes(k)){
       w.caughtAt=w.age;m.buttons=[];m.hot=-1
     }
     return true
   }
   if(k==='ArrowLeft'||k==='KeyA'||k===85)w.goal=1;
   if(k==='ArrowRight'||k==='KeyD'||k===86)w.goal=0;
   if(k==='KeyW'||k==='ArrowUp')w.goal=.5;
   if(canMove(k)||k===85||k===86)w.player=false;
   if(['KeyE','Space','Enter',87].includes(k)){
     if(w.noticed){
       w.stepped=w.age;w.from=w.turn;
       MarshAudio.play('storyBoot',-.16)
     }
   }
   return true
 }
 function move(m,x,y){
   const w=m.behind;
   if(!w||w.stepped>=0||y>442||y<74)return;
   if(w.mouse==null)w.mouse=x;
   if(abs(w.mouse-x)>17||w.player){
      w.player=true;w.goal=clamp((679-x)/449)
   }
 }
 function tick(m,dt){
   const w=m.behind;if(!w)return false;
   const prev=w.age,t=w.age+=dt;
   if(w.stepped>=0){
     const u=t-w.stepped;
     w.turn=w.from*(1-smooth(.007,.624,u));
     if(u>.594&&!w.touched){w.touched=true;MarshAudio.play('glovePick',.211)}
     if(u>1.123&&!w.broke){w.broke=true;MarshAudio.play('brushCrash',-.29)}
     if(u>=1.483&&!m.pushedAway){
       m.pushedAway=true;
       if(m.lines?.[1])m.lines=[c.tale.q.heelMatch?'그래서 네 오른발이 내 자국을 가로질렀구나. 날 밀어내려고.':'네가 돌아본 쪽에 내가 서 있었구나. 그날 밤도 놈은 내 뒤에 있었어.','반달귀가 남쪽 늪으로 내려간다. 도윤아, 널 죽인 놈은 내 손으로 잡을게.']
     }
     if(w.winter&&u>=2.718&&w.ownAt==null){
       w.ownAt=t;w.other=0;MarshAudio.play('oilWipe',-.243)
     }
     if(w.ownAt!=null){
       const prior=w.other,passed=t-w.ownAt,a=t-w.caughtAt;
       // Rest at the memory. Even the longest pause cannot cost a rescue.
       const lift=a*min(1,a/.261);
       const v=w.other=w.caughtAt==null?.869*(1-(1-min(1,passed/1.348))**2):
          .869+lift-.603*smooth(.91,2.248,a);
       for(const [time,id,pan] of [[.69,'storyBoot',-.219],[1.236,'glovePick',-.152],
         [2.017,'pinchStem',-.269],[2.317,'thornSlip',-.225],[3.136,'brushCrash',.136]]){
         if(prior<time&&v>=time)MarshAudio.play(id,pan)
       }
       if(prior<4.019&&v>=4.019&&c.tale.q.mendedCuff)MarshAudio.play('needleIn',-.089);
       if(prior<2.211&&v>=2.211&&w.bank){
         const a=w.bank;
         w.fadeCat=MarshAudio.grove('snarl',a.x,a.z,.794,{x:a.x*8,y:a.z*8,stage:true})
       }
       if(prior<3.158&&v>=3.158)w.fadeCat?.();
       if(v>3.538&&!m.missedSleeve){
         m.missedSleeve=true;
         if(m.lines?.[1])m.lines=[c.tale.q.mendedCuff?'여섯 땀. 내가 잡아당겨 보고도 큰소리쳤잖아. 절대 안 끊어진다고.':'네 소매 꿰매 줄 때 큰소리쳤지. 이 실은 절대 안 끊어진다고.','반달귀가 남쪽 늪으로 내려간다. 도윤아, 널 죽인 놈은 내 손으로 잡을게.']
       }
       if(v>=7.818)close(m)
     }else if(!w.winter&&u>=3.871)close(m);
     return true
   }
   if(prev<1.256&&t>=1.256){
     MarshAudio.play('storyBoot',-.718);
     const a=w.bank;
     if(a)MarshAudio.grove('bramble',a.x,a.z,.817)
   }
   w.turn=damp(w.turn,w.goal,5.033,min(.09,dt));
   if(!w.noticed&&w.focus&&t>1.32){
     w.seeing+=min(.079,dt);
     if(w.seeing>.378){w.noticed=true;w.seenAt=t}
   }else if(!w.noticed)w.seeing=0;
   return true
 }
 function draw(g,m,d){
   const w=m.behind;if(!w)return false;
   const {rect,word,cut}=d,t=w.age,small=c.pointer.touch;
   const u=w.stepped<0?-1:t-w.stepped;
   const button=(id,left,y,width,key,words,green=false)=>{
     if(m.fromBook&&d.hit?.(left,y,width,41,()=>{if(m.behind)input(m,id)}))m.hot=id;
     cut(left,y,width,41,m.hot===id?'#7a4a23ee':green?'#203522eb':'#21150feb',4);
     rect(left+7,y+1,width-14,1,green?'#a5d7a8':'#e7b96c');
     word((small?'':key+'   ')+words,left+width/2,y+21,17,green?'#c2f2be':'#ffe9ba','center',1,'journal');
     m.buttons.push({x:left,y,w:width,h:41,i:id})
   };
   const phrase=(name,line,y)=>{
     g.font=MenuArt.font(18,'journal');
     const width=g.measureText(line).width+123,x=480-width/2;
     cut(x,y,width,43,'#190f0cdb',5);
     rect(x+2,y+3,2,37,'#ffcc75');
     word(name,x+21,y+22,17,'#ffc876','left',0,'journal');
     word(line,x+82,y+22,18,'#fff0c8','left',1,'journal')
   };
   m.buttons=[];g.save();
   if(w.ownAt!=null){
     const v=w.other;
     const veil=1-smooth(.012,.554,v)+smooth(6.77,7.592,v)+smooth(2.8,3.084,v)*smooth(3.787,3.324,v);
     if(w.caughtAt==null){
       cut(23,22,214,43,'#1c120fe8',4);
       word('내가 본 그날 밤',129,45,19,'#fcd088','center',1,'journal');
       button(-1,777,22,159,'Esc','돌아가기');
       if(t-w.ownAt>=1.273)button(88,338,454,284,'E','도윤의 소매 잡기',true)
     }
     if(veil>0)rect(0,0,960,540,'rgba(19,11,13,'+clamp(veil)+')');
     if(v>2.325&&v<3.468)phrase('나','도윤아!',421);
     if(c.tale.q.mendedCuff){
       if(v>4.001&&v<5.325)phrase('도윤','또 터지면?',426);
       if(v>5.452&&v<7.501)phrase('나','…몇 번이고 기워 준댔잖아.',426)
     }else if(v>4.122&&v<7.229)phrase('나','눈길에선 네가 잡아 줬는데.',426);
     g.restore();return true
   }
   if(u<0){
     cut(23,22,214,43,'#1c120fe8',4);
     word(label,129,45,19,'#fcd088','center',1,'journal');
     button(-1,777,22,159,'Esc','돌아가기');
     if(w.noticed){
       if(t-w.seenAt<2.996)phrase('도윤','네 뒤에…',381);
       button(87,349,457,262,'E','친구를 밀어내기',true);
       if(w.goal>.5)button(86,733,457,173,'→','친구 보기');
       else button(85,54,457,173,'←','왼쪽 풀숲')
     }else{
       button(85,54,454,173,'←','왼쪽 풀숲');
       button(86,733,454,173,'→','친구 보기');
       if(t>1.31){
         cut(253,454,454,41,'#160f0ace',4);
         word(t>6.168?'왼쪽 풀 사이로 두 눈이 빛난다.':small?'왼쪽으로 고개를 돌려 보세요.':'왼쪽에서 들린 소리   ·   마우스나 ← 로 보기',480,476,17,'#ffd58b','center',1,'journal')
       }
     }
   }
   const veil=1-smooth(0,.544,t)+smooth(1.082,1.436,u);
   if(veil>0)rect(0,0,960,540,'rgba(19,11,13,'+clamp(veil)+')');
   if(u>.063&&u<1.452)phrase('도윤','뒤로 물러서!',424);
   if(w.winter&&u>1.708){
     phrase('나','그때 나도…',254);
   }else if(u>1.708&&u<3.832)phrase('나',c.tale.q.heardTheCub?'그래서 네가 돌아왔구나.':'네가 보고 있던 건 내 뒤였어.',255);
   g.restore();return true
 }
 // The shelf has no live Tale modal. Never send its synthetic page to
 // advance(), even after leaving the last impression on the glove.
 function recall(){
    if(page||c.tale.modal||c.collection?.item!=='겹쳐진 발자국'||!c.tale.q.read.includes('echo'))return;
    page={node:{id:'echo'},solved:true,at:0,time:wait,fromBook:true,buttons:[],hot:-1};
    input(page,'KeyQ')
 }
 function prepare(dt){
    if(!page)return;
    if(c.tale.modal||c.collection?.item!=='겹쳐진 발자국'){close(page);return}
    const n=Math.max(1,Math.ceil(dt*60));
    if(dt>0)for(let i=0;i<n&&page;i++)tick(page,dt/n)
 }
 function bookInput(key){
    if(!page)return false;
    if(['Backspace','KeyN','KeyL'].includes(key))key='Escape';
    input(page,key);return true
 }
 function paintBook(g,d){
    if(!page)return false;
    page.hot=-1;
    return draw(g,page,d)
 }
 return {key:input,press:(m,b)=>input(m,b?.i),draw,tick,move,
   offered:m=>wait===0&&offered(m),prepare,recall,paintBook,bookInput,
   dismiss:()=>{if(page)close(page)},get page(){return page}}

}
