// All drawing and comparison controls belong to the 3D expedition. Keep
// the existing answer positions and make the chapter reward exactly once.
module.exports=function sheet(file,s,swap,span){
 if(file==='storyline.js'){
   s=swap(s,'갈대 나루의 수진에게 도윤이 남긴 물건 묻기','수진에게 그날 밤의 단서 묻기');
   s=span(s,"'도윤 씨를 데려온 날 이후로 처음 보는군.","      talk('meal','나루지기의 부탁'",`'도윤 씨를 데려온 날 이후로 처음 보는군. 둘이 그토록 자주 앉던 자리, 오늘은 비어 있더군.',
        '물이 차기 전에 베껴 뒀어. 불가에서 장화 자국 두 줄이 겹치더군. 짐승의 오른쪽 앞발에는 발가락이 셋뿐이었어.',
        '그날 도윤 씨가 잃어버린 수첩, 보리한테 물어봐. 배에서 너희 천막을 봤대.'
      ],{next:'보리에게 노란 천막을 본 곳 묻기',choices:['도윤을 덮친 놈을 보셨어요?','그날 밤 발자국이 남았나요?'],answers:[
        '그놈은 못 봤어. 다만 우리가 도윤 씨를 데려오던 아침에 이상한 걸 봤지.',
        '있었지. 자네랑 도윤 씨 장화 자국. 나란히 걷다가 불가에서 갈라지더군.'
      ]}),
`);
   s=swap(s,'기름종이로 감싼 수첩이 있다. 속표지에 오른쪽 앞발 그림이 그려져 있다.',
     '기름종이로 감싼 수첩이 있다. 속표지에 그린 오른발이 수진의 그림과 꼭 닮았다.');
   s=swap(s,'오른발에 발가락 셋. 손끝에 진흙이 묻는다. 도윤아, 놈이 다시 왔어.',
     '수진의 그림도, 네 수첩도, 이 진흙도 같은 자리가 비었어. 도윤아, 놈이 다시 왔어.');
   s=swap(s,'수첩과 같은 오른쪽 앞발은?','두 그림과 같은 자국은?');
   s=swap(s,'수첩 속에는 둥근 발바닥 위로 세 발가락만 찍혀 있다.','수진이 동그라미 친 자리를 보자. 네 번째 발가락 자리가 비었다.');
 }
 if(file==='game.js'){
   s=swap(s,"if(scene.tale.modal){scene.tale.press(...guiPoint(e),e.button);return}",`if(scene.tale.modal){
      if(e.button===0&&scene.sujinTracing?.gripSheet(scene.tale.modal,...guiPoint(e),e.pointerId)){
        if(canvas.isConnected)try{canvas.setPointerCapture(e.pointerId)}catch{}
        return
      }
      scene.tale.press(...guiPoint(e),e.button);return
    }`);
   s=swap(s,"if(scene.tale.modal){canvas.style.cursor=scene.tale.move",`if(scene.tale.modal&&scene.sujinTracing?.pullSheet(scene.tale.modal,...guiPoint(e),e.pointerId)){canvas.style.cursor='grabbing';return}
    if(scene.tale.modal){canvas.style.cursor=scene.tale.move`);
   s=swap(s,'  function release(e){',`  function release(e){
    if(scene.tale.modal&&scene.sujinTracing?.dropSheet(scene.tale.modal,e.pointerId,e.type==='pointercancel')){
      canvas.style.cursor='default';return
    }`);
 }
 if(file==='fieldbook.js'){
   s=swap(s,'    function keyDown(code,reverse=false){',`    function keyDown(code,reverse=false){
      if(s.sujinBook?.key(code)){hits=[];mouse={};trigger=null;return}`);
   s=swap(s,'      parchment(g,rect,cut);',`      parchment(g,rect,cut);
      if(s.sujinBook?.render(g,brush))return;`);
   s=swap(s,'      b.opened=false;b.contact=null;','      s.sujinBook?.close();\n      b.opened=false;b.contact=null;');
 }
 if(file==='storyui.js'){
   s=swap(s,'    text(ch.title,518,108,23,ink,\'left\',235);',`    text(ch.title,518,108,23,ink,'left',235);
    s.sujinBook?.label(i,d);`);
 }
 if(file==='story.js'){
   s=swap(s,'    function scenario(){',`    function scenario(){
      if(t.current.id==='reed'&&q.bridgePair){
        const n=t.current;
        const pair=q.keptGlove?'그 장갑에 수놓은 제비 둘 말이야. 작은 쪽이 도윤 씨래. 넌 늘 돌아와서 자길 기다려 준다고.':
          '다리에 올해도 제비 둘이 왔어. 도윤 씨가 작은 쪽이 자기랬지. 넌 늘 돌아와서 자길 기다려 준다고.';
        return {...n,lines:[pair,...n.lines.slice(1)]}
      }
      if(t.current.id==='reed'&&q.keptGlove){
        const n=t.current;
        return {...n,lines:['그 장갑, 도윤 씨가 새 두 마리 수놓은 거지? 여태 갖고 있었구나.',...n.lines.slice(1)]}
      }`);
   s=swap(s,'      m.time+=dt;',`      m.time+=dt;
      if(m.unfolded)s.sujinTracing?.tick?.(m);`);
   s=swap(s,'      if(modal?.choice!==undefined)q.answers[node.id]=modal.choice;',`      if(modal?.choice!==undefined)q.answers[node.id]=modal.choice;
      if(node.id==='reed'&&modal?.reedStudy)q.reedStudy=modal.reedStudy&3;`);
   s=swap(s,'      if(m.film){StoryFilm.key(s,t,m,code);return}',`      if(m.film){StoryFilm.key(s,t,m,code);return}
      if(s.sujinTracing?.key(m,code))return;`);
   s=swap(s,'if(m.film){StoryFilm.press(s,t,m,x,y,over);return}',`if(m.film){StoryFilm.press(s,t,m,x,y,over);return}
      if(s.sujinTracing?.press(m,over))return;`);
   s=swap(s,'else StoryUI.panel(g,s,t,m,d);',`else{
        if(!m.unfolded)StoryUI.panel(g,s,t,m,d);
        s.sujinTracing?.draw(g,m,d)
      }`);
 }
 return s
}
