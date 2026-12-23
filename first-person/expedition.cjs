// Bind the shipped simulation to the 3D camera. Keep chapter scripts, encounter
// IDs, transactions, time windows, save migration and modal controls in one place.
// Fail the build if a source hook moves instead of silently shipping stale rules.
const mealRules=require('./meal-rules.cjs');
const onFoot=require('./on-foot.cjs');
function edit(source,begin,end,replacement=''){
 const a=source.indexOf(begin),b=end?source.indexOf(end,a+begin.length):source.length;
 if(a<0||b<0)throw Error('Missing simulation hook '+begin+' .. '+end);
 return source.slice(0,a)+replacement+'\n'+source.slice(b);
}
function patch(s,from,to){
 if(!s.includes(from))throw Error('Missing simulation hook '+from);
 return s.replace(from,()=>to);
}
function weather(s){
 // Give each pair of fronts one dry passage over the lowlands. Vary the
 // crossover by expedition and pair, keeping both ends clear so wind and
 // rain still ease in and out. Time advances across sleep and save/restore.
 s=patch(s,'const time=mod(s.phase+[0,143,47][s.day-1]+s.journey.mornings*58,282);',
   `const span=fronts.at(-1)[0],period=2*span;
    const elapsed=s.phase+s.journey.mornings*s.dayLength*Outposts.cycle+[0,143,47][s.day-1];
    const offset=mod(elapsed,period);
    const angle=(s.runSeed&255)*PI/128+2.4*F(elapsed/period)+s.day;
    const split=span*(1+.16*sin(angle));
    const dry=offset<split;
    const time=dry?span*offset/split:span*(offset-split)/(period-split);`);
 s=patch(s,'const rain=val(1)*(1-hill),','const rain=dry?0:val(1)*(1-hill),');
 return patch(s,'w.cover=mix(w.cover,val(4),lerp);',
   'w.cover=mix(w.cover,val(4)*(dry?mix(.54,1,hill):1),lerp);');
}
function simulation(s){
 s=patch(s,"getContext('2d',{alpha:false})","getContext('2d')");
 s=edit(s,'  function depart()', '  function disembark()');
 s=edit(s,'  // Show the opening', "  window.addEventListener('pagehide'",'  scene.awaitDeparture=true;');
 s=edit(s,'  function arrive(){','  function disembark()', '  function arrive(){begin();disembark()}');
 s=edit(s,'  function closeLens()', '  function aim(a)', '  function updateAim(){}');
  // With no interaction, leave the current field message and its timer alone.
  s=patch(s,"    if(!b){hint('쓰러진 동물 가까이에서 E를 누르세요');return}","    if(!b)return;");
  s=patch(s,"      if(!body&&scene.tracking){hint('주변의 흔적에 더 가까이 다가가세요.');return}\n","");
 // E and touch both select the nearest body with Pelts.select. Keep the
 // hunter at the point of interaction, even during the last frames of a fall.
 // Pelts.start and the original work clock still own every timing check.
 s=edit(s,'    let face=hero.x<=b.x?1:-1;', '    clearInput();pelts.start(b);',`
    clearInput();scene.hintTime=0;scene.reward=null;
    scene.approach=b;
    workIfReady();
  }
  function workIfReady(){
    const b=scene.approach;
    if(!b)return;
    if(scene.threat?.alive){clearInput();hint('추격을 벗어난 뒤 무두질하세요.',2.6);return}
    if(!scene.bodies.includes(b)){clearInput();return}
    if(b.fall<1||missiles.length)return;
 `);
 s=edit(s,'  function moveDir()', '  function playerStep(dt)', '  function moveDir(){return scene.approach?[0,0]:scene.axis||[0,0]}');
 s=patch(s,'function shoot(animal,band){','function shoot(animal,band,vital){');
 s=patch(s,'vital:animal.storyAnimal?Lens.vitals(scene,animal):null','vital:animal.storyAnimal?vital:null');
 s=patch(s,'&&Districts.allowed(scene,nx,p.y)','&&allowed(nx,p.y)');
 s=patch(s,'&&Districts.allowed(scene,p.x,ny)','&&allowed(p.x,ny)');
 // The field uses eight source pixels per metre. Apply the demo's pace once,
 // before the original collision and injury checks.
 s=edit(s,"    const run=(held('Shift')", '    if(scene.frontier.injury>0)speed',`
    const careful=p.sneak||scene.tracking||scene.meals.consuming;
    const aiming=!scene.meals.consuming&&(scene.lens||scene.lowering);
    const run=held('Shift')&&hypot(x,y)>.08&&!p.exhausted&&!careful&&!aiming&&
      !scene.reading&&!scene.approach&&!scene.returning;
    const pace=aiming?1.15:careful?1.46:run?5.43:2.92;
    const stride=run?1.18:careful?.72:.89;
    let speed=scene.returning?65*(water?.69:1):8*pace*(water?.67:1);
 `);
 // A boot only advances to the next footfall on contact.
 s=patch(s,'p.stride+=hypot(p.x-px,p.y-py)', 'if(!scene.airborne)p.stride+=hypot(p.x-px,p.y-py)');
 s=patch(s,'*(run?.206:.245);','*Math.PI/(8*stride);');
 s=patch(s,"if(!p.sneak)fx(wet?'splash':'step',p.x,tracking);","fx(wet?'splash':'step',undefined,!!(careful||aiming));");
 s=edit(s,'  // Rest starts after a short delay.', '  function moveDir()',`
  function stamina(dt){
    const p=hero;
    const rate=p.running?-.106*(scene.meals.thirsty?1.55:1)*Gear.power(scene,'pack'):
      .108*(scene.meals.hungry?.52:1);
    p.stamina=clamp(p.stamina+dt*rate,0,1);
    p.exhausted=p.stamina===0||p.exhausted&&p.stamina<.31;
  }`);
 s=patch(s,'const wantFocus=scene.lens&&focusKey&&!scene.lens.shot;', 'const wantFocus=scene.lens&&focusKey&&!scene.wind;');
 s=patch(s,'scene.focus=clamp(scene.focus+(wantFocus?real/1.15:-real/.68),0,1);',
   'scene.focus+=((wantFocus?1:0)-scene.focus)*(1-Math.exp(-real*(wantFocus?4.5:6)));');
 s=patch(s,'      playerStep(real);\n      stamina(real);',
   '      const travelTime=real*(1-.68*scene.focus);\n      playerStep(travelTime);\n      stamina(travelTime);\n      if(hero.moving)scene.near=pelts.select(hero.x,hero.y,true);');
 s=patch(s,'if(scene.lens&&Lens.advance(scene,real))closeLens();','');
 // B and the headquarters signpost give directions. The in-person stall
 // runs all transactions through the original campaign wallet.
 s=edit(s,'  function shop(value) {','  function sell(index)',`  function shop(value){
   if(value)scene.findTrader?.()
  }`);

 // The WebGL field replaces paintField, the cursor-based shot and the overhead
 // walk commands. Keep original window, book, map and inventory input.
 s=edit(s,'  function box(x,y,w,h,c)', '  function guiPoint(e)');
 s=edit(s,'    if(stick.id===e.pointerId){','  canvas.addEventListener(\'pointerleave\'','  });');
 // Scrolling and a second finger can deliver non-cancelable starts.
 // Pointer input already handled the tap. Keep the click guard on normal starts.
 s=patch(s,"canvas.addEventListener('touchstart',e=>e.preventDefault()", "canvas.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()}");
 s=edit(s,'    if(scene.arriving){aimEvent(e);disembark();return}', '    const meals=scene.meals;');
 s=edit(s,'    ctrlTap=0;aimEvent(e);','  function release(e)','  });');
 s=patch(s,"  window.addEventListener('keydown',e=>{","  function onKey(e){");
 s=edit(s,'    if(scene.lens?.glass', "    if(k==='KeyL')");
 s=edit(s,"    if(k.startsWith('Control')){","  window.addEventListener('keyup'",'  }');
 s=edit(s,'  function blur(){',null,[
   '  function allowed(x,y){return Districts.allowed(scene,x,y)&&(scene.returning||scene.approach||!scene.collider?.(x/8,y/8))}',
   '  window.expeditionView={scene,ui,begin,update,hint,pause,proceed,startLesson,leaveLesson,returnHome,bandFor,',
   '    shoot,clearInput,toggleSound,',
   '    sell(i){if(Armory.counter(scene))pelts.trade(i)},',
   '    stored(){return pelts.stored()},collect(){if(Armory.counter(scene))return pelts.collect()},',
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
  if(file==='game.js'){
    s=patch(s,'if(near||journey.shelter)scene.warmth=', 'if(near||journey.shelter||scene.fires?.near())scene.warmth=');
    s=patch(s,"  canvas.addEventListener('pointermove',e=>{",`  canvas.addEventListener('pointermove',e=>{
    if(scene.tale.modal?.behind||scene.hisView?.page){
      scene.pointer.touch=e.pointerType==='touch'||e.pointerType==='pen';
      if(scene.hisView?.page&&!scene.pointer.touch)scene.hisView.move(scene.hisView.page,...guiPoint(e))
    }`);
    s=patch(s,'      if(e.button===2)scene.book.close();else scene.book.press',`      if(e.button===2&&scene.hisView?.page){scene.hisView.dismiss();return}
      if(e.button===2)scene.book.close();else scene.book.press`);
    s=simulation(s);
    s=patch(s,'      expedition={state:{...scene}', '      scene.mentor?.practice(first);\n      expedition={state:{...scene}');
    s=patch(s,'    if(first||scene.arriving){','    scene.mentor?.returnToField(first);\n    if(first||scene.arriving){')
  }
  if(file==='trailguide.js'){
    s=patch(s,'    listen(s,v,fx);','    if(!s.trailEar?.advance(v,dt))listen(s,v,fx);');
    // Do not automatically crouch to reread a fleeing stride right in
    // the middle of a 1.25 second listen. Distant trails stay intact.
    s=patch(s,"if(!v.clue&&v.tier!=='quiet'&&!s.tutorial&&!v.stop&&now>=v.search){",
      "if(!v.ear&&!v.clue&&v.tier!=='quiet'&&!s.tutorial&&!v.stop&&now>=v.search){");
    s=patch(s,"else if(v.clue||v.tier==='quiet'||v.stop)v.flight=null;",
      "else if(v.ear||v.clue||v.tier==='quiet'||v.stop)v.flight=null;")
  }
  if(file==='quests.js'){
    s=patch(s,"return '이 일대에 산다. 멈춰서 주변 소리를 들어 보자.';",
      "return s.trailEar?.view()?.line||'서식지에서 멈추면 자동으로 소리를 듣습니다.';")
  }
  if(file==='expedition.js'){
    // A full origin quota must never turn a picture into lost progress.
    s=patch(s,'try{localStorage.setItem(key,JSON.stringify(p));s.saveError=false}',`s.walletNotSaved=false;
    try{localStorage.setItem(key,JSON.stringify(p));s.saveError=false}`);
    s=patch(s,'catch{s.saveError=true}',`catch{
      try{
        localStorage.setItem(key,JSON.stringify(p,(k,v)=>k==='fieldPlate'?undefined:v));
        s.saveError=false
      }catch{
        if(!p.frontier.story?.firePortrait){s.saveError=true;return}
        s.walletNotSaved=true;
        try{
          localStorage.setItem(key,JSON.stringify(p,(k,v)=>
              k==='fieldPlate'||k==='firePortrait'||k==='portraitWave'||k==='sparePhoto'?undefined:v));
          s.saveError=false
        }catch{s.saveError=true}
      }
    }`)
  }
  if(file==='requests.js'){
    s=patch(s,'    if((a.watch+=dt)>=watchSeconds){',
      '    s.fieldEye?.sample(a,q,s.hover,dt,watchSeconds);\n    if((a.watch+=dt)>=watchSeconds){');
    s=patch(s,'window.Requests={ongoing,','window.Requests={watchSeconds,ongoing,');
    // The existing history keeps its ID, weather, day, first site and home.
    // Compact evidence belongs to this report only, never to a live target.
    s=patch(s,'c.log.unshift({id:q.id,day:', 'c.log.unshift({id:q.id,survey:s.reports?.remember(q,a),day:')
  }
  // The field overlay uses the original sprite and ink tables. The 2D
  // menus keep their own context, hit regions and event handling.
  if(file==='hud.js')s=patch(s,'  window.MarshUI=','  window.FieldInk={icons,ink};\n  window.MarshUI=');
  if(file==='lens.js')s=patch(s,'window.Lens={vitals,','window.Lens={binocularMask,rim,vitals,');
  if(file==='frontier.js')s=patch(s,"trophy:'',pin:-1","trophy:'',pin:-1,waypost:null");
  if(file==='atlas.js'){
    s=require('./waypost.cjs')(s,patch);
    s=patch(s,'  function chart(){','  function chart(W=640,H=360,west=Land.west,north=Land.north,unit=(Land.east-west)/W){');
    s=patch(s,'window.Atlas={create};','window.Atlas={create,chart};');
    s=patch(s,'s.lens.glass?2:1','s.lens.glass&&!s.lens.photo?2:1');
    s=patch(s,'if(s.tale?.guided&&x>=670){',`if(s.tale?.guided&&x>=670){
          if(s.fenAtlas?.choose(x,y,center))return;`);
    s=patch(s,'const t=s.tale,n=t.current;',`const t=s.tale,n=t.current;
        if(!s.fenAtlas?.panel(g,{actionAt,cut,print,fitText,ink,teal,brown,muted})){`);
    s=patch(s,"fitText(dest,790,334,225,16,brown,'center');","fitText(dest,790,334,225,16,brown,'center');}");
  }
  // p reaches 1 before nightfall. Keep the full clock for the 3D sky,
  // including saved runs and the interpolated hour during a camp stay.
  if(file==='daylight.js'){
    s=patch(s,'return {height,side,p,amber:', 'return {hour:t,height,side,p,amber:');
    // Keep the original pixel canvas, trees, cloud and weather passes.
    // The field compass supplies its ephemeris for the two sky layers.
    s=patch(s,'width=168,height=36){','width=168,height=36,field){');
    s=patch(s,'const {p,amber,night}=s.sun;', 'const {p}=s.sun,{amber,night}=field?.sky||s.sun;');
    s=patch(s,'    if(night>.25){','    if(field)field.stars(h,box,field.sky);\n    else if(night>.25){');
    s=patch(s,'    const x=6+p*84,y=19-sin(PI*p)*12.5;',
      '    if(field)field.discs(h,box,disk,field.sky);\n    else {\n    const x=6+p*84,y=19-sin(PI*p)*12.5;');
    s=patch(s,'    const far=rgb(tone([116,134,114]', '    }\n    const far=rgb(tone([116,134,114]');
  }
  if(file==='weather.js')s=weather(s);
  if(file==='moontrail.js'){
    // The tiger may hear the last whistle during its normal patrol.
    // Leave charge, injury, terrain and ordinary detection to Moontrail.
    s=patch(s,"      if(a.mode==='patrol'){\n        if(a.alert<.49)",
       "      if(s.lastSignal?.steer(a,dt,aware,walk,change,pursuitSound))return;\n      if(a.mode==='patrol'){\n        if(a.alert<.49)");
    s=patch(s,"if(pursuit())return [n==='echo'",`if(n==='charcoal'&&s.extraStep?.heard)return [
        q.turnedAtKiln?'돌아보니 멎은 소리':'마지막 한 걸음',
        t.near()?(s.pointer.touch?'숯가마 조사하기':'E로 숯가마 조사하기'):'숯가마 입구로 다가가기'];
      if(pursuit())return [n==='echo'`);
    // Keep the 2D patrol clock, territory, wind, earshot and tracks. Feed
    // the original stride routine only walkable segments in the 3D grove.
    s=patch(s,"    function walk(a,to,speed,dt,style='walk'){",`    function walk(a,to,speed,dt,style='walk'){
      if(s.grovePaths)return s.grovePaths.hunt(a,to,speed,dt,style,stride);
      return stride(a,to,speed,dt,style)
    }
    function stride(a,to,speed,dt,style){`);
    s=patch(s,'        actor=q.beast;','        actor=q.beast;s.grovePaths?.enter(actor);');
    s=patch(s,"      if(!Object.hasOwn(actor,'meta'))","      s.grovePaths?.enter(actor);\n      if(!Object.hasOwn(actor,'meta'))");
    s=patch(s,"      const sight=(h.sneak?48:86)",`      const sight=d<86&&s.grovePaths&&!s.grovePaths.sight(a,h)?0:(h.sneak?48:86)`);
    s=patch(s,"if(dist(a,h)<20&&!s.lens?.shot){","if(dist(a,h)<20&&!s.lens?.shot&&(!s.grovePaths||s.grovePaths.sight(a,h,.166))){");
    // Keep a coarse bearing at the moment a sound was heard. It must
    // not follow the animal, survive standing up or leak onto the map.
    s=patch(s,'let examining,progress=0;', 'let examining,progress=0,echoAt=0,heardFrom=null;');
    s=patch(s,'          if(d<355){',`          echoAt=still;heardFrom=d<355?dir:null;
          if(d<355){`);
    s=patch(s,'get shadow(){return q.shadow}',`get shadow(){return q.shadow},get glimmer(){return glimmer},get scatter(){return scatter},
      get listen(){
        if(!still||current()!=='hunt'||!t.guided)return null;
        return {still,heard,age:still-echoAt,bearing:heard?heardFrom:null}
      },
      get tread(){return live()&&t.guided?examining:null},
      get reading(){return live()&&t.guided&&examining?progress:0}`);
    s=patch(s,'    function rustle(a){',`    function pursuitSound(name,a){
      if(!a)return;
      if((name==='pad'||name==='prowl')&&s.extraStep?.quiet(a))return;
      if((name==='pad'||name==='prowl')&&Marsh.wet(a.x,a.y))name='squelch';
      if(name==='squelch'&&a.kind==='tiger'&&Marsh.shore(a.x,a.y)<-13)name='bowWater';
      window.MarshAudio?.grove?.(name,a.x/8,a.y/8,1,a)
    }
    function rustle(a){`);
    for(const [cue,point,name] of [
      ['step','q.shadow?','pad'],['wings','a','flush'],['step','shadow','pad'],['rustle','shadow','prowl'],
      ['growl','shadow','rumble'],['rustle','a','prowl'],['growl','a','rumble'],['growl','a','rumble'],['snarl','a','snarl']
    ])s=patch(s,"io.fx('"+cue+"',"+point+".x)","pursuitSound('"+name+"',"+point.replace('?','')+")");
    s=patch(s,"pursuitSound('pad',q.shadow);glimmer=1.5;",`if(!s.extraStep?.heard&&!s.extraStep?.land())pursuitSound('pad',q.shadow);
        glimmer=1.5;`);
    // Already within the warning distance, the cat snarls on its next update.
    // A separate growl would be emitted a few milliseconds earlier.
    s=patch(s,"change('stalk',9.5);rustle(a);pursuitSound('rumble',a)","change('stalk',9.5);rustle(a);if(d>=65)pursuitSound('rumble',a)");
    s=patch(s,"io.fx(wet?'splash':walking?'rustle':'growl',actor.x)","pursuitSound(wet?'squelch':walking?'prowl':'rumble',actor)")
  }
  s=mealRules(file,s,patch,edit);
  if(file==='audio.js'){
    // Same stamp and interval as the field book, with a felt pad under
    // the book. Keep the transient below nearby birds and turning pages.
    s=patch(s,"tone(out,t,.17,186,41,.16,'triangle');","tone(out,t,.16,164,63,.063,'triangle',.007);");
    s=patch(s,"rustle(out,t,.09,1540,233,.115);","rustle(out,t,.093,1180,315,.054,.009);");
    s=patch(s,"rustle(out,t+.064,.16,3450,630,.052);","rustle(out,t+.062,.147,2370,612,.026,.018);");
    s=patch(s,"chime(out,t,554,.075,.48);chime(out,t+.16,831,.055,.72);","chime(out,t,554,.045,.48);chime(out,t+.16,831,.032,.72);");
    // Let the title decide whether this gesture enables sound or starts
    // play. A capturing autostart would turn the first click into mute.
    s=patch(s,'function activate(e) {','function activate(e) {\n    if(window.expeditionView?.scene.awaitDeparture)return;');
    s=patch(s,"      case 'bolt':",`      case 'nick':
        rustle(out,t,.113,2140,351,.097,.017);
        tone(out,t+.009,.067,418,190,.022,'triangle');
        rustle(out,t+.022,.14,3220,1188,.053,.013);
        tone(out,t+.095,.052,144,109,.041);break;
      case 'sketchMatch':
        chime(out,t+.027,554,.022,.34);chime(out,t+.183,831,.014,.457);break;
      case 'inscribe':
        tone(out,t,.061,197,109,.031,'triangle');
        for(const [at,len,freq] of [[.03,.15,2783],[.157,.099,2401],[.302,.144,3057],[.437,.219,2448]]){
          rustle(out,t+at,len,freq,1163,.047,.017);
          rustle(out,t+at+.017,len*.81,1402,2178,.023,.011)
        }
        tone(out,t+.582,.063,322,166,.024,'triangle');break;
      case 'glassUp':
      case 'glassDown': {
        const lift=name==='glassUp',cloth=soft?.38:1;
        rustle(out,t,.27,lift?460:1010,lift?1240:410,.047*cloth,.061);
        rustle(out,t+.092,.29,lift?1340:780,lift?910:350,.028*cloth,.092);
        tone(out,t+.18,.081,182,112,.018*cloth,'sine',.006);
        rustle(out,t+.203,.073,2010,1250,.027*cloth,.003);
        break;
      }
      case 'glassRing':
        rustle(out,t,.098,760,1510,.018,.024);
        tone(out,t+.047,.039,843,396,.006,'triangle',.004);
        rustle(out,t+.058,.044,2270,1660,.015,.003);
        break;
      case 'bolt':`);
    s=require('./environment-sound.cjs')(s,patch,edit);
    s=require('./grove-sound.cjs')(s,patch);
    s=require('./last-cup/sounds.cjs')(s,patch);
  }
  if(file==='terrain.js'){
    // Keep the two lists of lake basins from the map generator. Vegetation
    // above the bank alone cannot tell a woodland pond from a fast stream.
    s=patch(s,'  function ellipse(','  const basins=[];\n  function ellipse(');
    for(const key of ['p','e'])s=patch(s,'])ellipse(bed,...'+key+');',
      ']){basins.push('+key+');ellipse(bed,...'+key+')}');
    s=patch(s,'window.Terrain={shore,','window.Terrain={basins,shore,')
  }
  s=onFoot(file,s,patch,edit);
  if(file==='pelts.js')s=patch(s,'if(!s.shop||!bag.length)return;','if(!Armory.counter(s)||!bag.length)return;');
  if(file==='outposts.js')s=patch(s,"option('trade','가죽 거래',bag+pelts.stored()+'장')","option('trade','상인 위치 안내','태수')");
  if(file==='leatherui.js'){
    // Keep the hands visible between the timing dial and the status bar.
    s=patch(s,'const x=480+183*w.side, y=240;','const x=143, y=225;');
    s=patch(s,'const x=480+w.side*183;','const x=143;');
    s=patch(s,'plate(278,397,404,96);','g.translate(0,32);plate(278,397,404,96);');
  }
  if(file==='tutorial.js')s=patch(s,'사슴 옆으로 다가가고 있어요.','사슴이 쓰러지면 무두질을 시작해요.');
  if(file==='storyfield.js')s=patch(s,"t.events.fx('howl',a.x);","s.wolfSignal(a);");
  if(file==='storyline.js')s=patch(s,'이 자국의 가장자리는 아직 무너지지 않았다. 그날 밤의 짐승이 다시 이곳을 지나갔다.','오른발에 발가락 셋. 손끝에 진흙이 묻는다. 도윤아, 놈이 다시 왔어.');
  if(file==='story.js'){
    s=patch(s,"events.homecoming();events.hint('마지막 발자국  ·  수첩에 마지막 장을 남겼습니다',4);",
      "events.homecoming();s.lastCup?.arrive(q);events.hint('수첩에 마지막 장을 남겼다. 본부 모닥불 곁에 도윤의 잔이 있다.',6);");
    s=patch(s,"if(modal.film)StoryFilm.leave(s,t,modal);","if(modal.tin)s.lastCup.leave(modal);else if(modal.film)StoryFilm.leave(s,t,modal);");
    s=patch(s,"if(m.film)StoryFilm.tick(s,t,m,dt);","if(m.tin){s.lastCup.tick(m,dt);return}\n      if(m.film)StoryFilm.tick(s,t,m,dt);");
    s=patch(s,"    function scenario(){",`    function scenario(){
      if(t.current.test==='pair'&&q.smallPaw===(q.lake===0?'lakeB':'lakeA')){
        const n=t.current;
        return {...n,lines:['이 작은 것까지 그려 오셨네요. 어미 자국 안에 쏙 들어갔네. 도윤 씨가 찾던 범은 어느 쪽이었죠?',
          '맞아요. 귀가 패이고 오른발에 발가락이 셋. 새끼를 데리고 있던 범은 네 개가 다 있었죠. 끝까지 살펴봐 주셔서 고마워요.',n.lines[1]]}
      }`);
    s=patch(s,"      if(n.test)return {...n,lines:n.lines};",`      if(n.id==='echo'&&q.snowWalk)return {...n,lines:[
        '내가 멈춘 뒤에 딱 한 걸음. 네가 따라온 줄 알았어. 눈길에서 내 자국만 골라 밟던 그때처럼.',
        n.lines[1]
      ]};
      if(n.id==='charcoal'&&q.joinedHands)return {...n,lines:[
        '내가 멈추고 한 발 더. 눈길에서 내 손을 잡아 주던 네가 꼭 저렇게 따라왔잖아.',n.lines[1]
      ]};
      if(n.id==='lake'&&q.printRead)return {...n,lines:[q.showedBook?
        '여기까진 도윤 씨 그림이고… 이쪽부터 직접 그리셨군요. 습지에 범이 나타난 그 시각에 저도 호수에서 한 마리를 봤어요.':
        '도윤 씨 그림대로 발가락이 셋이네요. 그런데 습지에 범이 나타난 그 시각에 저도 호수에서 한 마리를 봤어요.',n.lines[1]
      ]};
      if(n.id==='ledge')return {...n,lines:[
         '오늘은 두 분이시죠? 도윤 씨가 다음엔 친구랑 온대서, 모자에 꽂을 깃을 두 개 골라 뒀어요.',
         '폭포에선 물소리에 범 발소리가 묻혀요. 할미새가 먼저 날아오를 거예요. 바위 곁 낡은 깃대 뒤에서 보세요.'
      ],choices:['반달귀가 도윤이를 죽였습니다.','…오늘은 저 혼자예요.'],answers:[
         '…미안해요. 빨간 건 도윤 씨가 골랐어요. 친구가 멀리서도 자길 알아본다고. 둘 다 가져가세요.',
         '그럼 빨간 건 여기 묶어 둘게요. 도윤 씨가 오시면 멀리서도 알아보시겠죠.'
      ]};
      if(n.id==='den'&&q.sawReturn)return {...n,lines:[
        '돌아온 늑대가 쓰러진 놈의 귀에 코를 댔다. 나도 그날 네 이름을 부르고 한참 기다렸어, 도윤아.',
        '내 키보다 높은 곳에 세 줄. 칼집에 간격을 새겼다. 이 숲에서 오래 일한 한솔에게 보여 주자.'
      ]};
      if(n.id==='pack'&&q.sawFleeingWolf)return {...n,lines:[
        '늑대가 돌아본 쪽에 둥근 발자국이 있다. 오른발에 발가락 셋. 놈은 서쪽 굴로 갔다.'
      ]};
      if(n.id==='mill'&&q.sawFlight)return {...n,lines:[
        '강까지 새들이 밀려갔다고요? 어젯밤엔 늑대들이 그랬어요. 마을 안까지 뛰어들더니 죄다 숲 쪽을 돌아봤어요.',
        '이렇게 뻣뻣한 털은 늑대 것이 아니에요. 북서쪽 굴로 가 보실래요? 늑대들이 달아난 길을 거슬러 가면 돼요.'
      ]};
      if(n.id==='bank'&&q.sawBankCrow)return {...n,lines:[
        '사슴 목덜미에 이빨 자국이 두 개. 까마귀가 쪼던 흙을 걷어 내니 물속까지 이어진 홈이 보인다.',n.lines[1]
      ]};
      if(n.id==='boat'&&q.sawPass)return {...n,lines:[
        '자네도 봤나? 풀밭이 쫙 갈라지더니 그물이 팽팽해지더군. 걷어 보니 이 굵은 털만 한 줌 걸렸어.',n.lines[1]
      ]};
      if(n.test)return {...n,lines:n.lines};`);
    // The marker is on the open apron. Both the apron and the dome
    // remain examinable from a boot length outside the kiln wall.
    s=patch(s,'      if(s.tracking&&a?.village)return null;',`      if(s.tracking&&a?.village)return null;
      if(t.current.id==='charcoal'&&a&&Math.hypot(s.hero.x-a.x,s.hero.y-a.y+16.856)<29.6)return a;`);
    s=patch(s,'function tickModal(dt){\n      const m=t.modal;',`function tickModal(dt){
      const m=t.modal;
      if(s.backtrack?.tick(m,dt))return;
      if(s.trailMemory?.tick(m,dt))return;
      if(s.hisView?.tick(m,dt))return;`);
    s=patch(s,'      if(m.film)StoryFilm.render(g,s,t,m,d);',`      if(m.tin){s.lastCup.draw(g,m,d);return}
      if(s.backtrack?.draw(g,m,d))return;
      if(s.trailMemory?.draw(g,m,d))return;
      if(s.hisView?.draw(g,m,d))return;
      if(m.film)StoryFilm.render(g,s,t,m,d);`);
    s=patch(s,'else StoryUI.panel(g,s,t,m,d);',`else StoryUI.panel(g,s,t,m,d);
      s.extraStep?.panel(g,m,d);`);
    s=patch(s,'      if(m.film){StoryFilm.key(s,t,m,code);return}',`      if(m.tin){s.lastCup.key(m,code);return}
      if(m.film){StoryFilm.key(s,t,m,code);return}
      if(s.backtrack?.key(m,code))return;
      if(s.trailMemory?.key(m,code))return;
      if(s.hisView?.key(m,code))return;
      if(s.supperInput?.(m,code))return;
      if(s.bankInput?.(m,code))return;
      if(s.listenWest?.(m,code))return;
      if(s.stillStone?.(m,code))return;
      if(s.takeReed?.(m,code))return;
      if(s.floatLeaf?.(m,code))return;
      if(s.inspectPair?.(m,code))return;`);
    s=patch(s,'      if(m.film){StoryFilm.press(s,t,m,x,y,over);return}',`      if(m.tin){s.lastCup.press(m,over);return}
      if(m.film){StoryFilm.press(s,t,m,x,y,over);return}
      if(s.backtrack?.press(m,over))return;
      if(s.trailMemory?.press(m,over))return;
      if(s.hisView?.press(m,over))return;
      if(s.supperInput?.(m,over?.i))return;
      if(s.bankInput?.(m,over?.i,true))return;
      if(s.listenWest?.(m,over?.i))return;
      if(s.stillStone?.(m,over?.i))return;
      if(s.takeReed?.(m,over?.i))return;
      if(s.floatLeaf?.(m,over?.i))return;
      if(s.inspectPair?.(m,over?.i))return;`);
    s=patch(s,"      if(m.film)StoryFilm.move(s,t,m,x,y);","      if(m.film)StoryFilm.move(s,t,m,x,y);\n      if(m.behind&&!s.pointer.touch)s.hisView?.move(m,x,y);\n      if(m.west&&!s.pointer.touch)s.westMouse?.(m,x,y);");
    s=patch(s,"      if(node.id==='lair'){","      if(node.id==='water'&&modal?.sawAlarm)q.sawWagtails=true;\n      if(node.id==='bank'&&modal?.sawEyes)q.sawEyes=true;\n      if(node.id==='first'&&modal?.sawPass)q.sawPass=true;\n      if(node.id==='pages'&&modal?.grassMark)q.grassMark=true;\n      if(node.id==='pack'&&modal?.heardTheCub)q.heardTheCub=true;\n      if(node.id==='den'&&modal?.laces)q.laces=modal.laces;\n      if(node.id==='den'&&modal?.mendedCuff)q.mendedCuff=true;\n      if(node.id==='pages'&&modal?.howFound&&!modal.replay)q.firstSignal=modal.howFound;\n      if(node.id==='pages'&&modal?.bite&&!modal.replay)q.lastBite=modal.bite;\n      if(node.id==='echo'&&modal?.pushedAway){q.pushedAway=true;if(modal.missedSleeve&&(q.joinedHands||q.mendedCuff))q.missedSleeve=true}\n      if(node.id==='drift'&&modal?.front){q.snowWalk=modal.front;if(modal.readHeel)q.readHeel=modal.readHeel;if(modal.heldGlove)q.joinedHands=true;if(modal.sawTitPair)q.sawTitPair=true}\n      if(node.id==='reedbed'&&modal?.raced)q.leafRace=modal.raced;\n      if(node.id==='reedbed'&&modal?.raced&&q.stemStory)q.shortStem=true;\n      s.chapterPath?.stamp(node,modal);\n      if(node.id==='lair'){");
    s=patch(s,'if(modal?.choice!==undefined)q.answers[node.id]=modal.choice;',`if(node.id==='meal'&&modal?.choice!==undefined)q.ferryHelp=modal.node.food&&modal.choice===0?modal.node.food:'oar';
      if(modal?.choice!==undefined)q.answers[node.id]=modal.choice;`);
    s=patch(s,'      if(m.summary){close();return}',`      if(m.handEnd&&s.now-m.handTime<m.handEnd-.42){
        m.handTime=s.now-m.handEnd;m.buttons=[];over=null;return
      }
      if(m.summary){close();return}`);
    s=patch(s,'if(node.film)add(q.memories,node.film);','if(node.film){s.keepStudy?.(q,modal);add(q.memories,node.film)}');
    // Keep the two pitches learned in the main game but let a pencil
    // stroke replace the second loud confirmation during an inspection.
    s=patch(s,"MarshAudio.play('identify');m.asking=false;","MarshAudio.play(m.closeView?'sketchMatch':'identify');m.asking=false;");
    s=patch(s,"MarshAudio.play('identify');\n        events.hint('수첩 갱신","MarshAudio.play(modal?.closeView||modal?.person?'inscribe':'identify');\n        events.hint('수첩 갱신");
  }
  if(file==='conversation.js'){
    s=patch(s,'    // Keep only the ink during the exit,',`    if(s.speechPanel?.(g,s,{cut,rect,word},{person,line,choices,cursor,tag,page,hit,objective},alpha))return;
    // Keep only the ink during the exit,`);
    s=patch(s,'g.createRadialGradient(480,167,111,480,180,482)','g.createRadialGradient(304,203,137,313,206,636)');
    s=patch(s,'const h=R(25*ease(amount,0,.67));','const h=R(14*ease(amount,0,.67));');
    s=patch(s,'approach=1.55,release=1.16','approach=1.12,release=.781');
  }
  if(file==='fieldbook.js'){
    s=patch(s,'      b.time+=dt;', '      b.time+=dt;s.letters?.tick();');
    s=patch(s,'    function talk(g,brush,hit){','    function talk(g,brush,hit){\n      if(s.witness?.talk(g,brush,hit))return;');
    s=patch(s,'      b.opened=false;b.contact=null;','      s.witness?.close();\n      b.opened=false;b.contact=null;');
    s=patch(s,'      parchment(g,rect,cut);','      parchment(g,rect,cut);\n      if(s.chapterPath?.render(g,brush))return;');
    s=patch(s,'      b.opened=false;b.contact=null;','      if(s.chapterPath?.active)s.chapterPath.hide();\n      b.opened=false;b.contact=null;');
    s=patch(s,'        line=q.reply;',`        line=q.reply;
        if(q.type==='watch'&&ticket.sighting?.reply){
          info.title='내가 본 모습';info.text=ticket.sighting.reply
        }`);
    s=patch(s,"if(Requests.complete(s,q)){b.notice='이미 보상을 받은 의뢰입니다.';return}","if(Requests.complete(s,q)){s.reports.show(q);return}");
    s=patch(s,"const label=done?'보상 수령 완료':", "const label=done?'현장 기록 펼치기':");
    s=patch(s,"()=>go(q),true,done||!Requests.available(s,q)&&!locked);","()=>go(q),true,!done&&!Requests.available(s,q)&&!locked);");
    s=patch(s,'        button(520,425,338,42,q.legend',`        button(520,425,146,42,(s.pointer.touch?'':'F  ')+'현장 기록',()=>s.reports.show(q));
        button(673,425,185,42,q.legend`);
    s=patch(s,'      parchment(g,rect,cut);','      parchment(g,rect,cut);\n      if(s.reports?.render(g,brush)||s.letters?.draw(g,brush))return;');
    s=patch(s,'    function keyDown(code,reverse=false){','    function keyDown(code,reverse=false){\n      if(s.reports?.key(code)){hits=[];mouse={};trigger=null;return}\n      if(code==="KeyF"&&b.receipt&&!b.tab){s.reports.show(b.receipt);return}');
    s=patch(s,'      b.opened=false;b.contact=null;', '      if(s.reports?.active)s.reports.hide();\n      b.opened=false;b.contact=null;');
    s=patch(s,'    function keyDown(code,reverse=false){',`    function keyDown(code,reverse=false){
      if(s.letters?.key(code)){hits=[];mouse={};trigger=null;return}
      if(s.collection?.key(code)){hits=[];mouse={};trigger=null;return}`);
    s=patch(s,'      parchment(g,rect,cut);',`      if(s.collection?.render(g,brush))return;
      parchment(g,rect,cut);`);
    s=patch(s,'      b.opened=false;b.contact=null;',`      s.letters?.hide();
      if(s.collection?.active)s.collection.hide();
      b.opened=false;b.contact=null;`);
    s=patch(s,'    function keyDown(code,reverse=false){','    function keyDown(code,reverse=false){\n      if(s.chapterPath?.key(code)){hits=[];mouse={};trigger=null;return}');
    s=patch(s,'    function keyDown(code,reverse=false){','    function keyDown(code,reverse=false){\n      if(s.witness?.key(code)){hits=[];mouse={};trigger=null;return}');
    s=patch(s,"['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(code)){b.choice=1-b.choice;", "['KeyW','KeyS','ArrowUp','ArrowDown','KeyA','KeyD','ArrowLeft','ArrowRight'].includes(code)){b.choice=1-b.choice;");
  }
  if(file==='storyui.js'){
    s=patch(s,"    button(99,424,168,29,'이야기',","    if(!s.chapterPath?.tabs(b,d)){\n    button(99,424,168,29,'이야기',");
    s=patch(s,"    rule(100,461,342);","    }\n    rule(100,461,342);");
    s=patch(s,"text('마지막 발자국',100,112,24,ink);",`text('마지막 발자국',100,112,22,ink);
    s.letters?.tab(d);`);
    s=patch(s,"text(q.closed?'완결':(q.chapter+1)+'장  /  8',441,111,16,green,'right');",
      "if(!s.witness?.label(i,d))text(q.closed?'완결':(q.chapter+1)+'장  /  8',333,111,16,green,'right');");
    s=patch(s,"    text((i+1)+'장  ·  '+Districts.areas[i].name,518,69,18,green);", "    if(s.witness?.archive(g,b,d,i))return;\n    text((i+1)+'장  ·  '+Districts.areas[i].name,518,69,18,green);");
    s=patch(s,"t.guided?'길잡이 끄기':'길잡이 켜기'","t.guided?'의뢰로 전환':'메인으로 복귀'");
    s=patch(s,'      for(let j=0;j<q.relics.length;j++){','      if(!s.collection?.shelf(b,d))for(let j=0;j<q.relics.length;j++){');
    s=patch(s,"text('남겨 둔 기록',518,309,18,green);",
      "text('남겨 둔 기록',518,309,18,green);s.witness?.returnNote(i,d);");
    s=patch(s,'vignette(g,i,518,134,b.time);',`if(!s.fenAtlas?.book(g,i,d)){
      if(!s.studyStrip?.(g,q,i,518,134))vignette(g,i,518,134,b.time);`);
    s=patch(s,'lines(ch.lead,518,231,342,16,21,dull);','lines(now?s.recap?.(step.id,q)||ch.lead:ch.lead,518,231,342,16,21,dull);}');
    s=patch(s,'    if(m.summary){\n      rect(0,0,960,540,',`
    if(s.fieldNotes?.(g,s,t,m,{cut,rect,label,panel,btn}))return;
    if(m.summary&&s.chapterPath?.finish(g,t,m,{cut,rect,label,panel,btn}))return;
    if(m.summary){
      rect(0,0,960,540,`);
  }
  if(file==='snowcabin.js'){
    s=patch(s,'  function key(s,t,m,code){',`  function key(s,t,m,code){
    if(s.photoKey?.(s,m,code))return;
    if(s.sillKey?.(s,t,m,code))return;
    if(s.engravingKey?.(m,code))return;`);
    s=patch(s,'  function press(s,t,m,x,y,b){',`  function press(s,t,m,x,y,b){
    if(m.index===0&&m.detail&&m.roomView?.wallet){
       const which={9:'Escape',12:'KeyF',42:'KeyR'}[b?.i];
       if(which){key(s,t,m,which);return}
       if(m.walletAt||m.roomView.pin)return
    }
    if(m.roomView?.window||b?.i===15){
       if(b)key(s,t,m,b.i===9?'Escape':b.i===15?'KeyF':'KeyE');return
    }
    if(b?.i===14&&m.roomView?.carving){key(s,t,m,'KeyR');return}
    if(b?.i===13||m.roomView?.carving){key(s,t,m,'KeyF');return}`);
    s=patch(s,"      if(!m.visited.includes(i))m.visited.push(i);",`      if(i===2&&!m.replay&&m.roomView?.carveAt!=null)t.q.keptCarving=true;
      if(i===1&&!m.replay&&m.roomView?.watched)t.q.winterWindow=m.roomView.watched;
      if(!m.visited.includes(i))m.visited.push(i);`);
    s=patch(s,"    MarshAudio.play('doorOpen');",`    m.unlocking=s.lodgeThreshold&&!m.replay&&!m.visited.length&&s.openedPorch!==t.q?s.lodgeThreshold:0;
    if(!m.unlocking)MarshAudio.play('doorOpen');`);
    s=patch(s,'  function tick(s,t,m,dt){',`  function cross(s,t,m){
    if(m.time<2.99)MarshAudio.play('doorOpen');
    m.unlocking=0;m.entered=true;s.openedPorch=t.q;
  }
  function tick(s,t,m,dt){
    if(m.roomView?.pin)s.photoTick(s,m);
    if(m.unlocking&&m.time>=m.unlocking)cross(s,t,m);`);
    s=patch(s,"    if(m.walking)return;\n    if(['Enter'",`    if(m.unlocking){
      const proceed=['Enter','KeyE','Space'].includes(code);
      if(!proceed&&!/^Digit[1-5]$/.test(code))return;
      cross(s,t,m);
      if(proceed)return
    }
    if(m.walking)return;
    if(['Enter'`);
    s=patch(s,'    if(m.walking)return;\n    if(m.detail||m.memory||',`    if(m.unlocking){if(b?.i===7)cross(s,t,m);return}
    if(b?.i===7||m.walking)return;
    if(m.detail||m.memory||`);
    s=patch(s,"leave(){MarshAudio.play('doorClose')}","leave(s,t,m){if(!m.unlocking||m.time>3.13)MarshAudio.play('doorClose')}");
    s=patch(s,'  function render(g,s,t,m,d){',`  function render(g,s,t,m,d){
    if(s.lodgePanel?.(g,s,t,m,d))return;`);
    s=patch(s,"if(F(h.stride/PI)!==F((h.stride-step*.12)/PI))MarshAudio.play('step',(h.x-240)/260);",
      "if(F(h.stride/(PI*2.35))!==F((h.stride-step*.12)/(PI*2.35)))MarshAudio.play('boardStep',(h.x-240)/320);");
    s=patch(s,"MarshAudio.play(m.index===2?'wrap':'page');","if(m.index===0||m.index===4)MarshAudio.play('page');");
    s=patch(s,`      StoryFilm.campsite(b,7.6+m.age*.06,{close:.45,night:.36});
      StoryFilm.present(g);d.rect`,`      if(!m.clearing){
        StoryFilm.campsite(b,7.6+m.age*.06,{close:.45,night:.36});
        StoryFilm.present(g)
      }
      d.rect`);
    s=patch(s,"      StoryFilm.caption(g,d,row,m.age);",`      if(m.clearing){
        const veil=1-ease(m.age,0,.574)+ease(m.age,8.179,8.79);
        d.rect(0,0,960,540,'rgba(53,30,22,'+veil+')')
      }
      StoryFilm.caption(g,d,row,m.age);`);
    s=patch(s,'window.SnowCabin={start','window.SnowCabin={pages,illustration,sketch,start');
    s=patch(s,'m.index=i;m.walking=true;m.age=0;',`m.index=i;m.walking=true;m.age=0;
    m.walkSpan=hypot(m.hero.x-objects[i][2],m.hero.y-objects[i][3])/137;`);
  }
  if(file==='storywatch.js'){
    s=patch(s,`const can=m.step?m.age>2.7:m.age>2.1;`,`if(m.canyonAt!==undefined&&!m.step){
      const age=m.time-m.canyonAt;
      if(age>=.484&&age-dt<.484)MarshAudio.play('canyonCall',.076);
      if(age>=1.687&&age-dt<1.687)MarshAudio.play('glassUp',.16,true);
      if(age<3.15)return
    }
    const can=m.step?m.age>2.7:m.age>2.1;`);
    s=patch(s,`m.follow=false;
    if(['KeyA','ArrowLeft'].includes(code))m.x-=22;`,`if((code==='KeyO'||code==='KeyF')&&m.film==='falls'){
      if(m.canyonAt===undefined&&m.time>=1.02&&m.step===0){
        m.canyonAt=m.time;
        if(!m.replay)m.sketch=undefined;
        MarshAudio.play('glovePick',.23)
      }
      return
    }
    m.follow=false;
    if(['KeyA','ArrowLeft'].includes(code))m.x-=22;`);
    s=patch(s,`if(b||m.step===2)key(s,t,m,'KeyE');`,`if(b?.i===7){key(s,t,m,'KeyF');return}
    if(b||m.step===2)key(s,t,m,'KeyE');`);
    s=patch(s,'  function target(m){',`  function target(m){
    if(m.observation?.step===m.step)return m.observation;`);
    s=patch(s,'  function render(g,s,t,m,d){',`  function render(g,s,t,m,d){
    if(s.watchOverlay?.(g,s,t,m,d))return;`);
    s=patch(s,"MarshAudio.play(lake(m)?'leaves':'wake');","MarshAudio.play('glassUp');");
    s=patch(s,"else m.follow=true;","else if(!m.follow){m.follow=true;MarshAudio.play('glassRing')}");
    s=patch(s,"m.follow=false;MarshAudio.play('identify');","m.follow=false;if(m.step===1)MarshAudio.play('sketchMatch');");
  }
  if(file==='afterword.js'){
    // The field director supplies the live scene beneath the original
    // script, letterbox, page art, credits and replay/skip hit areas.
    s=patch(s,'}else if(u<35){','}else if(u<35&&!m.clearing){');
    s=patch(s,"    }else{\n      d.rect(0,0,960,540,'#151416');",
      "    }else if(u>=35){\n      d.rect(0,0,960,540,'#151416');");
    s=patch(s,"[6.75,'charcoal'],[8.48,'charcoal'],[10.22,'charcoal']",
      "...Array.from({length:7},(_,j)=>[5.89+5.47*j/7,'sketchLine',j%2?.39:.21])");
    s=patch(s,"[14.3,'kindle']","[14.3,'hearthHiss',-.18]");
    s=patch(s,"[25.9,'leaves']","[25.9,'reedGust',.31]");
    s=require('./last-cup/ending.cjs')(s,patch);
    s=patch(s,'window.Afterword={start','window.Afterword={engraving,notebook,start');
    s=patch(s,"'Esc  기록 후 건너뛰기'","document.pointerLockElement?'Enter  기록 후 건너뛰기':'Esc  기록 후 건너뛰기'");
  }
  if(file==='doyun.js'){
    s=edit(s,'    const d=hypot(h.x-b.x,h.y-b.y);','    const reading=s.reading',
      '    const path=s.mentor.follow(b,h,dt);');
    s=patch(s,"if(part===1||part===7)MarshAudio.play('whistledown',-.18);","b.call=part===1||part===7;b.blowing=false;");
    s=patch(s,'clamp(min((4.6-b.time)*3.5,(b.time-3.15)*3.5));',
      'clamp(min(((b.call?3.16:4.6)-b.time)*3.5,(b.time-(b.call?1.69:3.15))*3.5));');
    s=patch(s,'window.Doyun={draw,tick,prompt,append,arrival};','window.Doyun={draw,tick,prompt,append,arrival,lines,memories};')
  }
  if(file==='storyfilm.js'){
    s=patch(s,'}else director(m).key(s,t,m,code);','}else if(!s.watchInput?.key(m,code))director(m).key(s,t,m,code);');
    s=patch(s,'    director(m).press(s,t,m,x,y,b);','    if(!s.watchInput?.press(m,b))director(m).press(s,t,m,x,y,b);');
    s=patch(s,'director(m).tick(s,t,m,dt);return','director(m).tick(s,t,m,dt);s.watchInput?.tick(m);return');
    s=patch(s,"[.28,'kindle'],[2.7,'leaves']","[.28,'hearthHiss',-.21],[2.7,'reedGust',.28]");
    s=patch(s,"const play=(name,pan=0)=>MarshAudio.play(name,pan);",`const play=(name,pan=0,m)=>{
    if(m?.clearing?.voice&&(name==='growl'||name==='snarl'||name==='wings'||name==='rustle'))return m.clearing.voice(name);
    MarshAudio.play(name,pan)
  };`);
    s=patch(s,">=at)play(name,pan);",">=at)play(name,pan,m);");
    s=patch(s,"'Esc  건너뛰기'","document.pointerLockElement?'클릭 · Enter  건너뛰기':'Esc  건너뛰기'");
    s=patch(s,'const line=prologue(canvas,m);\n    present(g);',`const line=m.clearing?script.find(([a,b])=>time>=a&&time<b):prologue(canvas,m);
    if(!m.clearing)present(g);`);
    s=require('./first-night/beginning.cjs')(s,patch,edit);
  }
  if(file==='marsh.js'){
    s=patch(s,'window.Marsh={paint','window.Marsh={herbs,bulrushes,paint');
    s=patch(s,'herbSlot(x,y,s);','herbSlot(x,y,s);herbs.at(-1).flower=f;');
  }
  if(file==='threats.js'){
    s=patch(s,'if(!passable(a,x,y))return false;', 'if(!passable(a,x,y)||!io.clearTrunk(a,x,y))return false;')
  }
  if(file==='roaming.js'){
    // The first survey follows the green-headed drake. Preserve older
    // populations as saved and leave the rest of the census untouched.
    s=patch(s,"[31,34].includes(detail.key))a.sex=","[0,31,34].includes(detail.key))a.sex=");
    s=patch(s,"(b.x-x)**2+(b.y-y)**2<r*r)return true;",
      "(b.x-x)**2+(b.y-y)**2<r*r&&(!(a.kind==='reindeer'||b.kind==='reindeer')||!s.ridgeGap||(b.x-x)**2+(b.y-y)**2<s.ridgeGap(a,b)**2))return true;");
    s=patch(s,"      headFor(a,best,'walk',pace,visit);",
      "      const stop=now>0&&visit==='drink'&&s.drinkingStop?s.drinkingStop(a,best,good,clear,occupied):best;\n      headFor(a,stop||best,'walk',pace,stop?visit:'forage');");
    s=patch(s,'function advance(a,dt,live){',`function advance(a,dt,live){
      if(a.kind==='duck'&&s.followMallard?.(a,dt,live,halt,headFor,good))return;
      if(a.kind==='swan'&&s.followSails?.(a,dt,live,now,leave,halt,headFor,good))return;
      if(live&&a.kind==='reindeer'&&s.followHerd?.(a,dt,headFor,halt,good))return;
      if(live&&a.id===10070&&s.followFord?.(a,dt,walk,halt,good))return;
      if(live&&a.id===10063&&s.followHoney?.(a,dt,headFor,halt,good))return;
      if(live&&a.id===8712&&s.followFlight?.(a,dt,headFor,halt,good))return;
      if(live&&a.id===8713&&s.followDen?.(a,dt,headFor,halt,good))return;
      if(live&&a.id===10033&&s.followSpring?.(a,dt,headFor,halt,good))return;`);
    s=patch(s,'const encounter={fx,walk,ripple,burst,halt};',
      'const encounter={fx,walk,ripple,burst,halt,clearTrunk:(a,x,y)=>!s.grovePaths||s.grovePaths.clear(a,x,y)};');
    // Reject roots only after placement. The original census, home sites,
    // contract evidence and random stream must agree with the 2D reserve.
    s=patch(s,'    function settle(){',`    function placeResident(a){
      if(s.grovePaths?.stand(a,good))locate(a)
    }
    function placeResidents(){for(const a of animals)placeResident(a)}
    function settle(){`);
    s=patch(s,'Dens.settle(s,animals,populated,leave,now);\n      }',
      'Dens.settle(s,animals,populated,leave,now);\n      }\n      placeResidents();');
    s=patch(s,'return {animals,traces,animal,step,sentry,','return {animals,traces,animal,step,sentry,placeResidents,');
    s=patch(s,'a.calm=0;a.time=52;', 'a.calm=0;a.time=52;placeResident(a);');
    s=patch(s,'a.face=sites.at(-1).dx>0?1:-1;', 'a.face=sites.at(-1).dx>0?1:-1;placeResident(a);');
    s=patch(s,'const dx=a.goal.x-a.x,dy=a.goal.y-a.y,d=hypot(dx,dy)||.0001;',`const corner=(live||now>0)&&a.state!=='fly'?s.grovePaths?.toward(a,good):null;
      if(corner===false){a.detour=true;halt(a,'rest',1.48);return}
      const aim=corner||a.goal;
      const dx=aim.x-a.x,dy=aim.y-a.y,d=hypot(dx,dy)||.0001,span=dt;
      if(corner&&!corner.last&&d<dt*a.velocity)dt=d/a.velocity;`);
    s=patch(s,'if(m>=d||a.time<=0){',`if(dt<span&&span-dt>.000001&&a.time>0)return advance(a,span-dt,live);
      if((m>=d&&(!corner||corner.last))||a.time<=0){`);
    s=patch(s,'function takeOff(a,point,speed){',`function takeOff(a,point,speed){
      if(now>0&&s.grovePaths)point=s.grovePaths.landing(a,point,good);`);
    s=patch(s,'distance(a,b)/metre','distance(a,b)/8');
    s=patch(s,'return Ecology.terrain(a.kind,x,y);',
     'return Ecology.terrain(a.kind,x,y)&&!s.denBlocked?.(a,x,y)&&!s.hiveBlocked?.(a,x,y);');
    // Nearby steps and wings now come from each posed rig. Preserve the
    // distant tracking cues without doubling up on the old blanket bursts.
    s=patch(s,"fx('alert',a.x)","MarshAudio.wild('stir',a.kind,a.x/8,a.y/8)");
    s=patch(s,"fx(flying?'wings':'scatter',a.x)","MarshAudio.wild('flee',a.kind,a.x/8,a.y/8)");
  }
  if(file==='outposts.js'){
    // Charge and persist once, before the first frame. A reload in the
    // middle of construction resumes at the completed, paid-for shelter.
    s=patch(s,"j.message=o.level+'단계  ·  '+perks[o.level];fx('identify');break;",`{
          const level=o.level,duration=[0,0,3.8,4.4,4.8,6.8][level];
          const p=s.hero,dx=(p.x-o.x)/8,dz=(p.y-o.y)/8;
          // Preserve the approach unless the new footprint covers it.
          const inside=level===5&&Math.abs(dx+.75)<3.49&&dz<-.96||
            level===4&&Math.abs(dx-4.95)<.9&&Math.abs(dz-.8)<.9||
            level===3&&Math.abs(dx+4.3)<1.52&&Math.abs(dz-.49)<.97||
            level===2&&Math.abs(dx-2.25)<1.25&&Math.abs(dz+.49)<.82;
          if(inside){p.x=o.x;p.y=o.y+21}
          p.moving=p.running=false;
          s.saveRequested=true;pelts.save();close();
          j.rest={o,t:0,build:{site:o,level,time:0,duration}};
          s.hintTime=s.placeTime=0;
          return true
        }`);
  }
  if(file==='journey.js'){
    // Construction uses Journey's clock and input lock. Keep it separate
    // from refuelling and sleeping so it never moves the clock to dawn.
    s=patch(s,'if(item.destination)Land.prepareArrival',`if(!sleep&&!o.built)api.rest.pitch={site:o,time:0,duration:5.6,ignite:4.72};
          if(item.destination)Land.prepareArrival`);
    s=patch(s,'const t=r.t+=dt;',`const t=r.t+=dt;
      if(r.build){
        const b=r.build;
        b.time=t;
        if(t>=b.duration){
          api.rest=null;s.saveRequested=true;
          const message=Outposts.levels[b.level]+' 완성  ·  '+Outposts.perks[b.level];
          fx('identify');hint(message,3.8);report(message);resume();
        }
        return
      }
      if(r.pitch){
        const p=r.pitch;
        if(p.time<2&&t>=2)fx('tentPole',o.x-18);
        if(p.time<2.38&&t>=2.38)fx('tentPole',o.x-4,true);
        if(p.time<2.5&&t>=2.5)fx('tentCloth',o.x-8);
        if(p.time<3.71&&t>=3.71)fx('tentTie',o.x-16);
        if(p.time<4.26&&t>=4.26)fx('tentLamp',o.x);
        p.time=t
      }`);
    s=patch(s,'if(t>=1.62&&!r.lit)', 'if(t>=(r.pitch?.ignite??1.62)&&!r.lit)');
    s=patch(s,'if(t>=(r.sleep?5.36:2.6)){','if(t>=(r.sleep?5.36+(r.trip.destination?0:3):(r.pitch?.duration??2.6))){');
    s=patch(s,'if(t>4.4){p.up=false;', 'if(t>4.4&&t<5.36){p.up=false;');
    s=patch(s,'p.y+=min(1,(t-4.4)/.9)*12}', 'p.y+=min(1,(t-4.4)/.9)*12}else if(t>=5.36){p.moving=false;p.y+=12}');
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
  s=require('./solbaram/route.cjs')(file,s,patch);
  s=require('./silver-lake/visit.cjs')(file,s,patch);
  s=require('./sujin/binding.cjs')(file,s,patch,edit);
  s=require('./sujin/heel.cjs')(file,s,patch);
  s=require('./silver-lake/relay.cjs')(file,s,patch);
  s=require('./ferry/threads.cjs')(file,s,patch);
  s=require('./fen-route.cjs')(file,s,patch);
  s=require('./rifle-rules.cjs')(file,s,patch);
  s=require('./territory.cjs')(file,s,patch,edit);
  s=require('./resilience.cjs')(file,s,patch);
  s=require('./inquiry/route.cjs')(file,s,patch);
  s=require('./trail-kit/rules.cjs')(file,s,patch);
  s=require('./trail-kit/rest.cjs')(file,s,patch);
  s=require('./trail-kit/quick.cjs')(file,s,patch,edit);
  s=require('./cold-sound.cjs')(file,s,patch);
  s=require('./quarry.cjs')(file,s,patch);
  scripts.push(require('./armory-book.cjs')(file,s,patch,edit));
 }
 // Scope *all* storage calls, including settings, notes and field survey data.
 return '(function(localStorage){\n'+scripts.join('\n;\n')+
  "\n})({getItem(k){return window.localStorage.getItem('fp.'+k)},setItem(k,v){window.localStorage.setItem('fp.'+k,v)},removeItem(k){window.localStorage.removeItem('fp.'+k)}});";
};
