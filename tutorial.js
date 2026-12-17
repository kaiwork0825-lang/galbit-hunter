// A short practice walk beside the southern bridge. The lesson uses the same
// observations, first-person view, fall animation and pelt checks as a hunt.
(() => {
  'use strict';
  const {hypot}=Math;
  const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y);
  function create(first){
    return {first,result:null,pelt:null,roasted:false,ate:false,drank:false,filled:false,quick:false,chapter:0,flash:0,
      plan:{entrance:'지프 동쪽 풀밭',steps:[0,6],route:[
        [274,471],[246,451],[205,444],[178,440],[178,382],[178,354],
        [207,337],[256,325],[284,320],[314,311]
      ]}};
  }
  function stage(s){
    const t=s.tutorial;
    if(t.pelt){
      if(!t.roasted||s.meals.cook)return 5;
      if(!t.ate||s.meals.action?.type==='eat')return 6;
      return t.filled?8:7;
    }
    if(s.work||s.bodies.length)return 4;
    if(s.lens)return 3;
    return s.quest.count;
  }
  function goal(s){
    if(s.work||s.lens||s.tutorial.result)return null;
    if(s.tutorial.pelt)return s.tutorial.ate&&!s.tutorial.filled&&!s.meals.source?Supplies.river:null;
    if(s.bodies.length)return s.bodies[0];
    return Quests.confirmed(s.quest)?s.marks[0]:Quests.next(s.quest);
  }
  function evidence(s){
    const a=Quests.next(s.quest);
    if(a?.evidence&&distance(s.hero,a)<=TrailGuide.reach)return a.evidence;
  }
  function ready(s,animal,band){
    return Quests.target(s,animal)&&band.chance===1&&(s.pointer.touch||s.focus>=.8);
  }
  function canView(s,subject){
    if(!Quests.confirmed(s.quest)||!Quests.target(s,subject))return false;
    const d=distance(s.hero,subject);
    return d>=22&&d<=132;
  }
  function tick(s,dt,announce){
    const t=s.tutorial,next=stage(s);
    if(next!==t.chapter){
      t.flash=next>t.chapter?.85:0;
      t.chapter=next;
    }
    t.flash=Math.max(0,t.flash-dt);
    const line=instruction(s);
    if(t.said!==line.text){
      t.said=line.text;
      announce('튜토리얼 '+(next+1)+'단계. '+line.title+'. '+line.text);
    }
  }

  // Give one instruction at a time. A step advances on the real game event,
  // not on a key press, so an early click or a cancelled reading is harmless.
  function instruction(s){
    const t=s.tutorial,touch=s.pointer.touch,p=s.hero,q=s.quest;
    const go=touch?'drag':'WASD',action=touch?'tap':'E';
    const cue=(title,text,key,icon)=>({title,text,key,icon});
    if(t.result)return cue('연습 완료','연습을 마쳤어요.','Enter','hide');
    if(t.pelt)return cooking(s,cue,go);
    if(s.work){
      const w=s.work,c=w.active,press=touch?'화면을 누르세요.':'E를 누르세요.';
      if(w.item)return cue('가죽 보관','주머니에 가죽을 담고 있어요.','','bag');
      if(c?.waiting)return cue('지금 눌러 보세요','바늘이 흰색에 멈췄어요. '+press,action,'hide');
      if(w.retry>0)return cue('다시 해볼까요?','금색에 닿을 때까지 기다려 보세요.',action,'hide');
      if(c)return cue('타이밍 맞추기','빨간 바늘이 금색에 오면 '+press,action,'hide');
      if(w.checks.every(c=>c.result))return cue('무두질 마무리','잘했어요! 게이지가 차면 가죽을 얻어요.','','hide');
      return cue('무두질 연습','금색은 성공, 흰색은 완벽이에요.',action,'hide');
    }
    if(s.lens){
      if(s.lens.shot)return cue('사격 연습','잠시 후 일반 화면으로 돌아가요.','','deer');
      if(touch)return cue('사격 연습','원 안에 보이는 사슴을 누르세요.','tap','deer');
      if(s.focus<.8||s.hover&&s.band.chance<1)return cue('숨 참기','Shift를 길게 눌러 보세요.','Shift','breath');
      if(!s.hover)return cue('사격 연습','커서를 사슴에 맞춰 보세요.','mouse','deer');
      return cue('사격 연습','Shift를 누른 채 왼쪽 클릭하세요.','mouse','deer');
    }
    if(s.bodies.length){
      if(s.approach)return cue('무두질 준비','사슴 옆으로 다가가고 있어요.','','hide');
      if(touch)return cue('가죽 얻기','쓰러진 사슴을 눌러 무두질을 시작하세요.',action,'hide');
      if(!s.near)return cue('가죽 얻기','쓰러진 사슴 곁으로 이동하세요.',go,'hide');
      return cue('가죽 얻기','E를 눌러 무두질을 시작하세요.','E','hide');
    }
    const a=goal(s),d=distance(p,a);
    if(Quests.confirmed(q)){
      if(d>132)return cue('사슴에게 다가가기',touch?'왼쪽을 끌어 사슴 가까이 가세요.':'C를 누른 채 사슴에게 조금 더 다가가세요.',touch?go:'C','deer');
      if(d<22)return cue('사슴과 거리 두기','사슴이 잘 보이도록 조금만 물러나세요.',go,'deer');
      if(touch)return cue('사슴 확인','표시된 사슴을 눌러 1인칭으로 보세요.',action,'deer');
      if(!s.hover)return cue('사슴 확인','금빛 표시가 뜬 사슴에 마우스를 올리세요.','aim','deer');
      return cue('1인칭으로 보기','사슴을 마우스 오른쪽 버튼으로 누르세요.','rightMouse','deer');
    }
    const first=!q.count,icon=first?'hoof':'fur';
    if(s.reading)return cue('자동 조사 중','붉은 원이 찰 때까지 잠시 기다리세요.','',icon);
    if(d<=TrailGuide.reach)return cue('흔적 살피기','여기서 0.6초간 멈추면 자동으로 조사해요.','',icon);
    if(first&&!t.triedTracking&&!p.moving)
      return cue('붉은 발자국',touch?'오른쪽의 추적 버튼을 눌러 보세요.':'Q를 눌러 추적 모드를 켜 보세요.','Q','glass');
    if(!first&&p.y>375)return cue('발자국 따라가기','나무다리를 건너 사슴 털을 찾아보세요.',go,'fur');
    return cue(first?'첫 발자국':'두 번째 단서',(touch?'왼쪽을 끌어 ':'WASD로 ')+(first?'발자국':'털 뭉치')+' 옆에 멈추세요.',go,icon);
  }

  function cooking(s,cue,go){
    const m=s.meals,t=s.tutorial,c=m.cook,touch=s.pointer.touch,a=m.action;
    if(c){
      if(c.stage==='setup'||c.stage==='close')return cue('모닥불 요리',c.stage==='setup'?'돗자리와 화로를 펼치고 있어요.':'화로를 정리하고 있어요.','','fire');
      if(c.stage==='idle')return cue('고기 굽기',touch?'아래 굽기 시작을 누르세요.':'G를 누르면 짧은 노래가 시작돼요.','G','fire');
      if(c.stage==='song'){
        if(m.ready)return cue('지금 꺼내세요!',touch?'지금 꺼내기 버튼을 누르세요!':'끝음이 울렸어요. 지금 G를 누르세요!','G','roast');
        return cue('끝음 기다리기','마지막 음표 옆의 별이 빛날 때까지 기다리세요.','','fire');
      }
      if(c.outcome==='roast')return cue('요리 성공','잘 익은 고기를 배낭에 담았어요.','','roast');
      return cue(c.outcome==='char'?'조금 늦었어요':'조금 빨랐어요','생고기가 준비됐어요. 다시 구워 보세요.','G','raw');
    }
    if(!t.roasted)return cue('생고기 획득',touch?'오른쪽 아래 굽기를 누르세요.':'G로 이 자리에서 화로를 펼쳐 보세요.','G','raw');
    if(a?.type==='eat')return cue('포만감 회복','잘 익은 고기를 먹으면 포만감이 55 올라요.','','roast');
    if(!t.ate){
      if(m.pack)return cue('배낭에서 먹기','잘 익은 고기를 고르고 먹기를 누르세요.','E','roast');
      return cue('배낭 열기',touch?'오른쪽 아래 배낭을 누르세요.':'I로 배낭을 열어 구운 고기를 찾아보세요.','I','pack');
    }
    if(a?.type==='drink')return cue('물 한 모금','물 100 mL를 마셔 수분이 10 올랐어요.','','drop');
    if(a?.type==='fill')return cue('수통 채우기','수통에 물을 1,000 mL까지 담고 있어요.','','water');
    if(a?.type==='sip')return cue('수분 회복','수통에서 꺼내 마신 만큼 수분이 올라요.','','water');
    if(!t.filled){
      if(!m.source)return cue('물가 찾기',touch?'왼쪽을 끌어 물방울 표시로 가세요.':'WASD로 물방울 표시가 있는 물가로 가세요.',go,'drop');
      if(!t.drank)return cue('물 마시기',touch?'마시기를 눌러 한 모금 마셔 보세요.':'물가에서 F를 눌러 한 모금 마셔 보세요.','F','drop');
      return cue('수통 채우기',touch?'채우기를 눌러 물을 담아 보세요.':'T를 눌러 수통에 물을 담으세요.','T','water');
    }
    if(m.wheel)return cue('바로 먹기','수통을 골라 물을 마셔 보세요.','Alt','water');
    return cue('바로 먹기',touch?'오른쪽 아래 바로 먹기를 누르세요.':'Alt를 누른 채 수통을 가리키고 놓으세요.','Alt','water');
  }

  // These hints stay alongside the next action. Reading them never
  // costs the player a timing window or requires dismissing a popup.
  function provisionTip(s){
    const t=s.tutorial,m=s.meals;
    if(t&&!t.pelt&&!s.lens&&!Quests.confirmed(s.quest)){
      if(s.tracking)return '걸음이 절반으로 느려져요. '+(s.pointer.touch?'다시 눌러 끄세요.':'Q로 끌 수 있어요.');
      if(s.quest.count)return (s.pointer.touch?'추적 버튼을':'Q를')+' 누르면 자국이 다시 보여요.';
      return '발자국에서 3 m 이내에 0.6초간 멈추세요.';
    }
    if(!t?.pelt||m.cook||m.action)return '';
    if(!t.roasted)return '본편 무두질로 얻을 확률은 '+Math.round(Supplies.dropRate*100)+'%예요.';
    if(!t.ate)return '허기지면 스태미너 회복이 느려져요.';
    if(t.filled)return '배낭에서는 마실 양을 고를 수 있어요.';
    if(!m.source)return '목이 마르면 달릴 때 더 빨리 지쳐요.';
    if(!t.drank)return '본편에서는 길게 눌러 여러 모금 마셔요.';
    return '강이나 폭포에서도 물을 담을 수 있어요.';
  }

  // The first round holds inside the success band. The second tries a moving
  // needle, and a miss repeats only that round without damaging practice gear.
  function checks(){
    return [0.42,0.68].map((center,i)=>({
      start:i?5.65:1.1,sweep:i?2.65:3.75,center,zone:.094,perfect:.017,
      pos:0,result:null,warned:false,waiting:false
    }));
  }
  function workDelta(w,dt){
    if(w.retry>0){w.retry=Math.max(0,w.retry-dt);return 0}
    const c=w.checks[0];
    if(!c.result){
      const stop=c.start+c.center*c.sweep;
      if(w.t+dt>=stop){c.waiting=true;return Math.max(0,stop-w.t)}
    }
    return dt;
  }
  function retry(w,c,fx){
    w.retry=.95;w.t=c.start-.5;
    c.pos=0;c.warned=false;c.waiting=false;
    w.active=null;w.feedback=null;
    fx('tick');
  }
  window.Tutorial={create,stage,goal,evidence,canView,ready,tick,instruction,provisionTip,checks,workDelta,retry};
})();
