const assert=require('node:assert/strict');

module.exports=async function cairn({key,ev}){
 for(const k of ['Enter','Enter','k'])await key(k);
 const rows=await ev(()=>{
   const {v,c,core,game,step}=review;
   const start=v.paint,clacks=[],play=MarshAudio.play;
   const arms=[];
   MarshAudio.play=function(n,...rest){
      if(n==='cairnMeet')clacks.push(c.now);
      return play.call(this,n,...rest)
   };
   function press(code='KeyE',n=.121){
      core.key(code);time(n)
   }
   function time(n){for(let i=0;i<n-.00001;i+=.05)step(Math.min(.05,n-i))}
   function check(v,where){
      if(!v){
        const m=c.tale.modal;
        throw Error('돌 쌓기 '+where+' '+JSON.stringify([c.tale.current.id,m?.at,m?.choice,m?.buttons?.map(b=>b.i),m?.stones?.turn,m?.bringStone,c.tale.q.bringStone]))
      }
   }
   const tap=i=>{
     const t=c.tale,b=t.modal.buttons.find(v=>v.i===i);
     check(b&&t.modal.buttons.every(b=>b.x>=0&&b.y>=0&&b.x+b.w<=960&&b.y+b.h<=540),'버튼 '+i);
     t.press(b.x+b.w*.5,b.y+b.h*.5,0);time(.178)
   };
   const save=()=>{Expedition.save(c);return Expedition.read().frontier.story};
   function here(){
      const t=c.tale,p=t.mark();
      Object.assign(c.hero,{x:p.x+2,y:p.y+19});
      game.reset();time(.391);
      check(t.near(),'자리');press()
   }
   try{
     v.paint=t=>v.uniforms.clock.value=t;
     for(const answer of [0,1,2]){
        c.frontier.story=null;
        const t=c.tale=Tale.create(c,c.tale.events,false),q=t.q;
        c.runSeed=917;c.frontier.permit=2;c.roaming.settle();c.peril.grace=500;
        Object.assign(q,{guide:true,chapter:2,index:5,read:['reed','meal','pages','first','boat','bank','reedbed','burr','mill','pack','den'],sawEyes:true});
        c.pointer.touch=answer===1;
        here();press();press();press();
        check(t.modal.choice==null&&t.modal.at===2&&!q.answers.name,'그리기 건너뛰기는 대답이 아님');
        if(answer===1)tap(1);else press('Digit1');
        time(2.058);
        const m=t.modal;
        check(m.choice===(answer%2)&&m.answer.includes(answer%2?'옷깃':'웃는'),'한솔의 대답');
        const card=v.scene.getObjectByName('화판 뒤에 붙인 두 돌 그림');
        check(card&&Math.abs(card.parent.rotation.x+Math.PI)<.012,'돌 그림 뒷면');
        if(answer===0){
           press('KeyF',.386);press('Escape');check(!m.sawStone,'스치고 넘김');
           press('KeyF',1.362);press('KeyF');press('Escape');
           check(!q.read.includes('name')&&!save().sawStone,'대화 중단');
           here();press();press();press();press('Digit1')
        }
        if(answer===0){press('KeyF',1.468);press('Escape')}
        if(answer===1){tap(-8);time(1.18);tap(-8)}
        check(!save().sawStone&&q.answers.name===undefined,'기록 전');
        press();check(t.modal.lines[t.modal.at].includes('은경'),'다음 안내인');press();
        check(q.answers.name===answer%2&&!!q.sawStone===(answer!==2)&&t.current.id==='ledge','기록');
        press();here();for(let j=0;j<8&&t.modal;j++)press();
        check(t.current.id==='water','은경의 안내');
        q.traces.push('water');here();
        if(answer===2){
           press('KeyQ');check(!t.modal.stones&&!t.modal.buttons.some(b=>b.i===44),'보지 않은 화판');
           press();press();check(t.current.id==='watch'&&!q.bringStone,'건너뛰기');
           arms.push([2,'skip']);continue
        }
        const before=[c.hero.x,c.hero.y,c.frontier.health];
        press('KeyQ');press('KeyE',2.451);press('Escape');check(!t.modal.stones&&!t.modal.bringStone,'집기 취소');
        tap(44);tap(0);time(2.391);
        const rock=v.scene.getObjectByName(t.current.name).getObjectByName('붉은 조약돌');
        check(rock?.visible&&rock.position.y>.21,'집어 올리기');
        if(answer)tap(45);else press();
        time(.37);check(!t.modal.bringStone,'아직 손에 들고 있음');
        time(2.138);
        check(clacks.length===1,'돌마찰음 누락 또는 중복');
        const chosen=answer?'kept':'third';
        check(t.modal.bringStone===chosen&&!q.bringStone&&
          (answer?!rock.visible:(rock.visible&&Math.abs(rock.position.y-.155)<.0001)),'손에서 놓기');
        press();press('KeyF',8.902);
        check(t.modal.stopHand&&t.modal.sawAlarm&&t.modal.rockSeat,'기억 이어보기');
        press();check(!save().bringStone,'최종 기록 전에 수첩 열기');
        check(before.join('/')===[c.hero.x,c.hero.y,c.frontier.health].join('/'),'몸 위치');
        press();const result=save();
        check(result.firstAlarm&&result.bringStone===chosen&&t.current.id==='watch','다음 장면');
        check(!v.gpu.getContext().getError(),'그리기');
        arms.push([answer,result.bringStone,result.firstAlarm])
     }
   }finally{v.paint=start;MarshAudio.play=play}
   return arms
 });
 assert.deepEqual(rows,[[0,'third',true],[1,'kept',true],[2,'skip']]);
 console.log('한솔과 나눈 대화 · 화판, 세 번째 돌 두 갈래, 할미새, 건너뛰기, 취소와 저장',rows)
}
