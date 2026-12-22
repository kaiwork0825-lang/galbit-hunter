// Extend the 2D closing film in memory. The field director owns the
// sky, cups and animal. The original finish path still issues rewards.
module.exports=function goodbye(s,patch){
 s=patch(s,`m.time=m.replay?5.1:0;m.end=46;`,`m.time=m.replay?5.1:0;m.end=46;
    m.hold=0;m.offered=false;m.sent=false;m.flow=15.571;`);
 s=patch(s,`for(const [at,fx,pan]of cues)if(m.time>=at&&m.time-dt<at)MarshAudio.play(fx,pan);`,`if(s.bookSide?.tick(m,dt))return;
    const last=m.time-dt;
    if(!m.sent&&m.time>=18.705){
      m.hold+=m.time-18.705;m.time=18.705;m.offered=true;
      if(m.buffered){m.sent=true;m.offered=false}
    }
    if(m.time>=m.flow&&m.time<17.471){
       MarshAudio.play('campPour',.199,m.time-m.flow);
       m.flow=Infinity
    }
    for(const [at,fx,pan]of cues)if(m.time>=at&&last<at)MarshAudio.play(fx,pan);`);
 s=patch(s,`[19.6,'whistledown',-.29]`,`[14.882,'tinLift',.51],[18.399,'tinSet',.73],[19.6,'whistledown',.064]`);
 s=patch(s,`    if(['Enter','Escape','Space','KeyE'].includes(code))StoryFilm.finish(s,t,m,true);`,`    if(s.bookSide?.key(m,code))return;
    if(code==='KeyO'){if(m.time>=40)return;code='KeyE'}
    if(s.parting?.writing)return;
    if(code==='KeyK'&&m.offered){s.parting?.edit(m);return}
    if(code==='KeyE'||code==='Space'){
      if(m.offered){m.sent=true;m.offered=false;return}
      if(m.time<40){
        if(m.time>18.168&&m.time<18.705)m.buffered=true;
        return
      }
    }
    if(['Enter','Escape','Space','KeyE'].includes(code))StoryFilm.finish(s,t,m,true);`);
 s=patch(s,`function press(s,t,m,x,y,b){if(b)key(s,t,m,'Enter')}`,`function press(s,t,m,x,y,b){
      if(s.bookSide?.press(m,b))return;
      if(b?.i===8)key(s,t,m,'KeyK');
      else if(b?.i===4||b?.i===2)key(s,t,m,'Enter');
      else if(b?.i===3&&m.offered)key(s,t,m,'KeyE')
   }`);
 s=patch(s,`[25.9,'reedGust',.31]`,`[23.706,'farWings',.612],[25.9,'reedGust',.31]`);
 s=patch(s,`[10.12,13.8,'','도윤의 그림 옆에 오늘 본 얼굴을 남겼다.']`,`[8.546,11.926,'나','왼쪽 귀에 반달. 수염은… 이만큼.']`);
 s=patch(s,`[23.35,27.4,'','숲은 오래도록 아무 대답도 하지 않았다.'],`,``);
 s=patch(s,`[15.18,18.76,'나','내일 아침 커피는 내가 살게.']`,`[15.022,18.486,'나','내일 아침 커피는 내가 살게.']`);
 s=patch(s,`[30.2,34.32,'','산길에 두 줄의 바퀴 자국이 길게 남았다.']`,`[30.16,34.32,'나','설탕은 두 숟갈. 기억하고 있어.']`);
 s=patch(s,`    StoryFilm.caption(g,d,captions.find(([a,b])=>u>=a&&u<b),u);`,`    let caption=captions.find(([a,b])=>u>=a&&u<b);
    if(caption?.[0]===15.022&&s.trailMemory?.coffee)caption=[caption[0],caption[1],'나',s.trailMemory.coffee];
    if(!s.bookSide?.draw(g,m,d))StoryFilm.caption(g,d,caption,u);
    if(m.offered){
      const mobile=s.pointer.touch;
      const x=340,y=442;
      const col=m.hot===3?'#ffe1a5':'#ffc779';
      d.cut(x,y,280,47,'#191416ed',5);
      d.cut(x+10,y+9,mobile?61:83,29,col,3);
      d.word(mobile?'터치':'O  ·  클릭',x+(mobile?40:51),y+24,15,'#33251d','center');
      d.word('도윤을 두 번 부르기',x+(mobile?172:182),y+24,17,'#ffedce','center',1,'journal');
      m.buttons.push({x:x-19,y:y-9,w:318,h:65,i:3});s.parting?.button(g,d,m,mobile)
    }
    if(u>19.591&&u<20.99){
      for(let i=0;i<2;i++){
        const k=u-19.591-i*.367;
        if(k<=0||k>=.921)continue;
        g.save();g.globalAlpha=min(1,12*k,4*(.921-k));
        for(let j=0;j<5;j++){
           const h=[3,5,8,5,3][j];
           d.rect(462+i*22+j*3,421+4*i-h,2,h*2,'#ffc779')
        }
        g.restore()
      }
    }`);
 s=patch(s,`  function move(){}
  function leave(){}
  function render(g,s,t,m,d){
    const u=m.time,b=StoryFilm.canvas;`,`  function move(){}
  function leave(s,t,m){if(m.flow===Infinity)MarshAudio.play('finishPour')}
  function render(g,s,t,m,d){
    const u=m.time,b=StoryFilm.canvas;`);
 return s
}
