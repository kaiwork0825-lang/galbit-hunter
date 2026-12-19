// Bind the shipped simulation to the 3D camera. Keep chapter scripts, encounter
// IDs, transactions, time windows, save migration and modal controls in one place.
// Fail the build if a source hook moves instead of silently shipping stale rules.
function edit(source,begin,end,replacement=''){
 const a=source.indexOf(begin),b=end?source.indexOf(end,a+begin.length):source.length;
 if(a<0||b<0)throw Error('Missing simulation hook '+begin+' .. '+end);
 return source.slice(0,a)+replacement+'\n'+source.slice(b);
}
function patch(s,from,to){
 if(!s.includes(from))throw Error('Missing simulation hook '+from);
 return s.replace(from,()=>to);
}
function simulation(s){
 s=patch(s,"getContext('2d',{alpha:false})","getContext('2d')");
 s=edit(s,'  function depart()', '  function disembark()');
 s=edit(s,'  // Show the opening', "  window.addEventListener('pagehide'",'  scene.awaitDeparture=true;');
 s=edit(s,'  function arrive(){','  function disembark()', '  function arrive(){begin();disembark()}');
 s=edit(s,'  function closeLens()', '  function aim(a)', '  function updateAim(){}');
 s=edit(s,'  function moveDir()', '  function playerStep(dt)', '  function moveDir(){return scene.axis||[0,0]}');
 s=patch(s,'const barrier=Districts.boundary(scene,nx,ny);','const barrier=border(scene,nx,ny);');
 s=patch(s,'&&Districts.allowed(scene,nx,p.y)','&&allowed(nx,p.y)');
 s=patch(s,'&&Districts.allowed(scene,p.x,ny)','&&allowed(p.x,ny)');
 s=patch(s,'if(tracking)speed*=.5;', 'if(tracking)speed*=.5; if(scene.lens)speed*=.35;');
 s=patch(s,'const wantFocus=scene.lens&&focusKey&&!scene.lens.shot;', 'const wantFocus=scene.lens&&focusKey&&!scene.wind;');
 s=patch(s,'if(scene.lens&&Lens.advance(scene,real))closeLens();','');

 // The WebGL field replaces paintField, the cursor-based shot and the overhead
 // walk commands. Keep original window, book, map and inventory input.
 s=edit(s,'  function box(x,y,w,h,c)', '  function guiPoint(e)');
 s=edit(s,'    if(stick.id===e.pointerId){','  canvas.addEventListener(\'pointerleave\'','  });');
 s=edit(s,'    if(scene.arriving){aimEvent(e);disembark();return}', '    const meals=scene.meals;');
 s=edit(s,'    ctrlTap=0;aimEvent(e);','  function release(e)','  });');
 s=patch(s,"  window.addEventListener('keydown',e=>{","  function onKey(e){");
 s=edit(s,'    if(scene.lens?.glass', "    if(k==='KeyL')");
 s=edit(s,"    if(k.startsWith('Control')){","  window.addEventListener('keyup'",'  }');
 s=edit(s,'  function blur(){',null,[
   '  function border(s,x,y){',
   "    return Districts.boundary(s,x,y)||(Districts.index(x,y)?Districts.at(x,y).name+'  ·  통행 허가 획득  ·  1인칭 탐험 준비 중':'');",
   '  }',
   '  function allowed(x,y){return !Districts.index(x,y)&&(scene.returning||scene.approach||!scene.collider?.(x/8,y/8))}',
   '  window.expeditionView={scene,ui,begin,update,hint,pause,proceed,startLesson,leaveLesson,returnHome,bandFor,',
   '    shoot,clearInput,toggleSound,',
   '    start(){scene.awaitDeparture=false;if(scene.resuming)pause(false);else startDay()},',
   '    restart(){if(scene.tutorial)leaveLesson();Expedition.clear();prepare(1)},',
   "    key(code){onKey({code,target:canvas,preventDefault(){}})},",
   '    onKey,render(){main.clearRect(0,0,1920,1080);ui.render()}',
   '  };',
   '})();'
 ].join('\n'));
 return s;
}
module.exports=(source,read)=>{
 const scripts=[];
 for(const [,file] of source.matchAll(/<script src="([a-z]+\.js)(?:\?v=[\d.]+)?"><\/script>/g)){
  if(['opening.js','titlevista.js'].includes(file))continue;
  let s=read('../'+file).replaceAll('\r\n','\n');
  if(file==='game.js')s=simulation(s);
  if(file==='marsh.js'){
    s=patch(s,'window.Marsh={paint','window.Marsh={herbs,bulrushes,paint');
    s=patch(s,'herbSlot(x,y,s);','herbSlot(x,y,s);herbs.at(-1).flower=f;');
  }
  if(file==='roaming.js')s=patch(s,'distance(a,b)/metre','distance(a,b)/8');
  if(file==='journey.js'){
    s=patch(s,'if(Districts.allowed(s,x,y)&&','if(!Districts.index(x,y)&&Districts.allowed(s,x,y)&&');
    s=patch(s,'if(Crossings.at(x,y,-1))return true;', "if(Districts.index(x,y)){reason='통행 허가 획득  ·  다음 지역 준비 중';return false}if(Crossings.at(x,y,-1))return true;");
  }
  // Only the text shown in this edition changes. A materialized footprint
  // and the compass use the same eight source pixels per metre.
  s=s.replaceAll('R로 본부','X로 본부').replaceAll('R을 눌러 본부','X를 눌러 본부')
    .replaceAll('R로 복귀','X로 복귀').replaceAll('R로 야영지','X로 야영지')
    .replaceAll('R  야영지','X  야영지').replaceAll('H로 붕대','V로 붕대')
    .replaceAll('C를 누른 채','C로 은신하고').replaceAll('3 m 이내','3.75 m 이내')
    .replaceAll('3 m 안에','3.75 m 안에').replaceAll('8 m 안에서','10 m 안에서')
    .replaceAll('금빛 표시가 뜬 사슴에 마우스를 올리세요.','화면 중앙에 사슴을 맞추세요.')
    .replaceAll('사슴을 마우스 오른쪽 버튼으로 누르세요.','우클릭으로 조준하세요.')
    .replaceAll('표시된 사슴을 눌러 1인칭으로 보세요.','조준을 눌러 사슴을 살펴보세요.')
    .replaceAll('오른쪽의 추적 버튼','왼쪽의 추적 버튼').replaceAll('쓰러진 사슴을 눌러','쓰러진 사슴 곁에서 조사를 눌러')
    .replaceAll('오른쪽 아래 굽기를','오른쪽 굽기를').replaceAll('오른쪽 아래 배낭을','오른쪽 배낭을')
    .replaceAll('오른쪽 아래 바로 먹기를','오른쪽 음식을').replaceAll('물방울 표시','금빛 표시')
    .replaceAll('원 안에 보이는 사슴을 누르세요.','사슴에 조준하고 사격을 누르세요.')
    .replaceAll('왼쪽 위 의뢰를 눌러','의뢰 버튼을 눌러').replaceAll('주민을 눌러','주민 곁에서 조사 버튼을 눌러')
    .replaceAll('동물을 누르면 조준경이 열립니다.','조준을 누르면 조준경이 열립니다.')
    .replaceAll('원 안의 동물을 눌러 쏘세요.','사격 버튼을 누르세요.')
    .replaceAll('원 밖을 누르면 시야를 닫습니다.','해제로 시야를 닫습니다.')
    .replaceAll('쓰러진 동물을 눌러','쓰러진 동물 곁에서 조사 버튼을 눌러');
  if(file==='equipment.js')s=s.replace('15+n*1.5','(150+15*n)/8').replace('1+n*.4','3+n');
  if(file==='storyui.js')s=s.replaceAll('s.range/10','s.range/8');
  scripts.push(s);
 }
 // Scope *all* storage calls, including settings, notes and field survey data.
 return '(function(localStorage){\n'+scripts.join('\n;\n')+
  "\n})({getItem(k){return window.localStorage.getItem('fp.'+k)},setItem(k,v){window.localStorage.setItem('fp.'+k,v)},removeItem(k){window.localStorage.removeItem('fp.'+k)}});";
};
