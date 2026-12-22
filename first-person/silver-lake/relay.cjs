// Only commit a sighting once the hunter has recorded both views.
module.exports=function relay(file,s,swap){
 if(file==='storyline.js'){
   s=swap(s,'폭포 아래 바위를 따라가면 낡은 깃대가 보여요. 거기선 사람 냄새가 건너편까지 안 가서 오래 지켜볼 수 있어요.',
    '깃대 뒤에서 망을 보다 범을 보거든, 시각을 적어 두세요. 동쪽 산길에 관측함이 있어요. 호수에서 전보가 올 거예요.');
   s=swap(s,'습지에서 범을 봤다는 그 시각에 저도 여기서 한 마리를 봤어요. 사람들이 두 마리를 헷갈리고 있는 것 같아요.',
    '폭포에서 보신 거예요? 그 시각에 저도 여기서 범이 물을 마시는 걸 봤어요. 제 기록이랑 맞춰 볼까요?');
   s=swap(s,'왼쪽 귀, 끊어진 흰 흉터, 그리고 그 발. 수첩에 눈으로 본 특징을 옮겼다.',
    '눈을 한 번 감은 사이에 사라졌다. 물가에 내려와 있던 시각과 발 모양을 적었다.');
 }
 if(file==='story.js'){
   s=swap(s,'const modal={film,replay};',
     "const modal={film,replay};if(film==='falls')modal.seenAt=replay?q.seenAt:s.sighting?.();");
   s=swap(s,'s.keepStudy?.(q,modal);',
     "if(modal?.film==='falls'&&modal.step===2&&modal.seenAt)q.seenAt=modal.seenAt;s.keepStudy?.(q,modal);");
   // The box accepts a local interaction but never replaces Yurim as the main objective.
   s=swap(s,"if(t.current.id==='hunt'||t.current.id==='echo'",
     "if(s.station?.near(t))return s.station.site;\n      if(t.current.id==='hunt'||t.current.id==='echo'");
   s=swap(s,'function openStep(a){',`function openStep(a){
      if(a?.relay){
        enter({node:{id:'relay',name:a.name},site:a,at:0,lines:['관측함 열기','목격표']});
        MarshAudio.play('page');return
      }`);
   s=swap(s,'const n=scenario();',`let n=scenario();
      if(n.id==='lake'&&q.relayRead)n={...n,lines:[q.printRead?'발가락 셋. 도윤 씨 수첩 그대로네요. 그런데 제 전보도 보셨죠? 같은 시각에 호수에도 범이 있었어요.':
        '관측함에서 제 전보를 읽으셨군요. 여기 보세요. 제가 본 시각이랑 똑같죠? 폭포에서 여기까지는 한참 걸려요.',n.lines[1]
      ]};`);
   s=swap(s,'if(m.summary){close();return}',`if(m.node?.id==='relay'){
        if(!m.at){m.at++;m.time=0;m.buttons=[];over=null;MarshAudio.play('page');return}
        q.relayRead=true;s.saveRequested=true;close();MarshAudio.play('identify');events.hint('같은 시각, 두 마리. 유림을 만나 보자.',2.8);return
      }
      if(m.summary){close();return}`);
   s=swap(s,'if(!m.unfolded)StoryUI.panel(g,s,t,m,d);',`if(m.node?.id!=='relay'&&!m.unfolded)StoryUI.panel(g,s,t,m,d);
        s.station?.draw(g,m,d);`);
   s=s.replaceAll('습지에 범이 나타난 그 시각에 저도 호수에서 한 마리를 봤어요.', '폭포에서 보셨을 때 저도 호수에서 범을 봤어요.');
 }
 if(file==='storyui.js'){
   s=swap(s,'      const close=t.near();\n      const dest=a?.village?',`      const detour=s.station?.detour(t);
      if(detour)text(detour,518,377,15,green,'left',342,'ui');
      const nearby=t.near(),close=nearby&&!nearby.relay;
      const dest=a?.village?`);
   s=swap(s,'vignette(g,m.chapter,309,144,m.time);',`if(m.chapter!==4||!s.station?.summary(g,t.q,309,144))vignette(g,m.chapter,309,144,m.time);`)
 }
 if(file==='audio.js'){
   s=swap(s,"case 'lakeBeat':{",`case 'relayBell':case 'relayTick':{
     const ring=name==='relayBell';
     rustle(out,t,.042,1461,755,.061,.002);
     tone(out,t,.045,481,341,.028,'sine',.002);
     rustle(out,t+.039,.047,2421,1618,.031,.004);
     if(ring)for(const [hz,p]of [[1285,.032],[2003,.009],[3190,.003]]){
       tone(out,t+.058,.53,hz,hz-.94,p,'sine',.002)
     }
     break
   }
   case 'lakeBeat':{`)
 }
 return s
}
