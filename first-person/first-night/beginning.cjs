const exchange=require('./call.cjs');

// Keep the 2D chapter, advance and replay rules in the upstream script.
// Only the 1P version stops at the two calls and the empty passenger seat.
module.exports=function beginning(s,swap,span){
 const runtime=exchange.toString().replaceAll('\r\n','\n');
 s=swap(s,'m.end=34.5;','answer.init(m);');
 s=swap(s,"if(['Enter','Escape','Space','KeyE'].includes(code))finish(s,t,m);",`
      if(s.portrait?.key(m,code))return;
      if(code==='KeyF'){answer.again(m);return}
      if(code==='KeyO'&&m.pauseAt<2)answer.respond(m);
      if(code==='KeyE'||code==='Space')answer.respond(m);
      if(code==='Enter'||code==='Escape')answer.skip(s,t,m,finish);`);
 s=swap(s,"if(m.film==='prologue'){if(b)finish(s,t,m);return}",
     "if(m.film==='prologue'){if(s.portrait?.tap(m,b?.i))return;if(b?.i===3){answer.again(m);return}if(b?.i===1)answer.skip(s,t,m,finish);else answer.respond(m);return}");
 s=swap(s,"for(const [at,name,pan]of cues.prologue)if(m.time-dt<at&&m.time>=at)play(name,pan,m);","if(m.camera)s.portrait.tick(m,dt);else answer.tick(m,dt,cues.prologue);");
 s=swap(s,"[.7,3.89,'도윤','커피가 식겠어. 오늘도 두 잔이야.']",`
    [.7,3.89,'도윤','찌그러진 쪽이 네 거야. 설탕 두 숟갈 맞지?']`);
 s=swap(s,"[4.1,7.4,'도윤','숲에서 서로 놓치면, 언제처럼 두 번.']","[4.1,7.4,'도윤','숲에서 헤어지면, 알지? 짧게 두 번.']");
 s=swap(s,"[10.1,13.3,'나','먼저 부는 쪽이 내일 아침 커피 사기다.']",`
    [10.03,12.67,'나','네가 먼저 불었으니까 내일 커피도 네가 사.'],
    [12.75,13.91,'도윤','또 나야?']`);
 s=swap(s,"[15.1,17.92,'도윤','잠깐. 저 소리… 우리 발소리랑 겹치잖아.']",
     "[15.07,17.92,'도윤','잠깐. 우린 멈췄는데… 한 걸음 더 들렸어.']");
 s=swap(s,"[21.5,24.3,'나','도윤아.']","[22.9,24.1,'나','도윤아?']");
 s=swap(s,"[25.2,29.45,'','그날 밤, 나는 혼자 돌아왔다.']",`
    [26.54,28.98,'나','대답 좀 해 봐.'],
    [36.54,39.48,'','그날 밤, 내 친구 도윤이 죽었다.'],
    [39.57,42.72,'나','널 죽인 놈을 찾으러 왔어. 내 손으로 끝낼 거야.'],
    [42.84,45.03,'나','우릴 찾은 수진한테 물어보자.']`);
 s=span(s,"[7.55,'whistleup'","]\n  };\n  function start(s,t,m){\n    if(m.film==='prologue')",`
      [7.55,'whistleup',-.28],[9.04,'whistledown',.08],
      [13.347,'rustle',.62],[13.48,'storyBoot',-.19],[13.496,'wings',.55],[13.91,'storyBoot',.06],
      [14.78,'storyPaw',.72],[16.76,'growl',.67],[18.168,'glovePick',-.314],[19.281,'brushCrash',.366],[19.56,'snarl'],
      [24.56,'whistledown',.045],[29.92,'memory'],[36.18,'glovePick',.14],[42.08,'reedGust',-.32]`);
 s=swap(s,"function start(s,t,m){\n    if(m.film==='prologue')",
      'const answer=('+runtime+")(play);\n  function start(s,t,m){\n    if(m.film==='prologue')");
 s=swap(s,"d.rect(0,0,960,32,'#100f14');d.rect(0,508,960,32,'#100f14');",
     "d.rect(0,0,960,32,'#100f14');d.rect(0,508,960,32,'#100f14');\n    if(m.camera){s.portrait.panel(g,d,m);return}\n    answer.prompt(g,d,s,m,button);s.portrait?.panel(g,d,m);");
 s=swap(s,"ease(time,28.18,29.57)","ease(time,28.74,29.74)*(1-ease(time,33.63,34.44)),ease(time,44.51,45.18)");
 s=swap(s,"if(time>29.65){","if(time>29.65&&time<34.49){");
 s=swap(s,"document.pointerLockElement?'클릭 · Enter  건너뛰기':'Esc  건너뛰기'",
     "document.pointerLockElement?'Enter  건너뛰기':'Esc  건너뛰기'");
 s=swap(s,"t.close();t.events.returnAlone();return;",`if(m.firstAnswer&&m.time>=9.04){
        t.q.answeredAtFire=true;
        if(m.askedAgain)t.q.askedAgain=true
      }
      if(m.pauseAt>=3&&m.time>37.36)t.q.keptGlove=true;
      if(m.time<42.8)s.mentor?.alone(t.q);
      t.close();t.events.returnAlone();return;`);
 return s
}
