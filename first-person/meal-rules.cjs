// Adapt the original inventory, need meters and tutorial in memory. A serving
// is booked once, at the same point as before, so resuming a save mid-bite
// cannot spend a second portion or drop a previously granted recovery.
module.exports=function mealRules(file,s,patch,edit){
 if(file==='game.js'){
  // Cooking, pouring into the canteen and first aid still require a stop.
  // While eating or drinking use the regular world tick, including collision,
  // weather, daylight, wildlife, danger and quest progression.
  s=patch(s,'if(meals.cook||meals.action){','if(meals.cook||(meals.action&&!meals.consuming)){');
  s=patch(s,'    meals.step(real);\n    if(scene.tutorial)Weather.step',`
    meals.step(real);
    if(scene.tutorial?.result){
      Tutorial.tick(scene,real,report);
      storage.set('tutorial.v1',2);
      return;
    }
    if(scene.tutorial)Weather.step`);
  s=patch(s,'function returnHome(){','function returnHome(){\n    if(scene.meals.action)return;');
  s=patch(s,'function proceed(){','function proceed(){\n    if(scene.meals.action&&!scene.paused)return;');
 }
 if(file==='supplies.js'){
  // A mountain spring is above river level and exists only on this expedition.
  // Use the same eligibility test for HUD, keyboard, touch and waterAction.
  s=patch(s,'  function source(p){',`  const springs=new WeakMap();
  function source(p){
    if(p.aloft)return '';
    if(springs.get(p)?.())return '옹달샘';`);
  s=patch(s,'window.Supplies={create,', 'window.Supplies={bindSpring:(p,read)=>springs.set(p,read),create,');
  // A single water track follows the actual progress of the hands.
  s=patch(s,"if(fill)fx('fill');",'');
  s=patch(s,"if(n%2===0)fx('fill');",'');
  s=patch(s,"+' mL');fx('bag');changed();","+' mL');changed();");
  s=patch(s,'      dismiss();stop();m.noticeTime=0;',`
      const site=s.pickFireSite();
      if(!site){say('물 밖의 평평한 땅에 화로를 펼쳐 주세요.');return}
      dismiss();stop();m.noticeTime=0;`);
  s=patch(s,"m.cook={stage:'setup'","m.cook={site,stage:'setup'");
  s=patch(s,"c.stage='result';c.outcome=result;c.time=0;","c.removedAt=c.time;c.stage='result';c.outcome=result;c.time=0;");
  s=patch(s,'      get capacity(){',`      get consuming(){
        const a=m.action;
        return !!a&&(a.type==='eat'||a.type==='sip'||a.type==='drink');
      },
      refusal(key){
        if(key==='water')return round(m.hydration)>=100?'수분이 충분해요.':'';
        return foods[key]?.food&&round(m.fullness)>=100?'지금은 배가 불러요.':'';
      },
      get capacity(){`);
  s=patch(s,'sipAmount(amount=200){return min(', "sipAmount(amount=200){return m.refusal('water')?0:min(");
  s=patch(s,'      if(!stock[key]){mistake',`      const reason=m.refusal(key);
      if(reason){mistake(reason);return}
      if(!stock[key]){mistake`);
  s=edit(s,'      if(!water&&m.fullness>=99.95','      dismiss();stop();');
  // Use one timeline for the hand pose, head motion and audio cues.
  s=patch(s,'    function use(key,from,amount=200){',`    const drinking={pourStart:.52,pourEnd:2.57,duration:3};
    const eating={beats:[.70,1.59,2.48],duration:3.25};
    const meat={...eating,toss:3.22,duration:3.95};
    function use(key,from,amount=200){`);
  s=patch(s,'duration:water?1:1.27,from',`...(water?drinking:key==='roast'||key==='char'?meat:eating),from,amount:water?sip:1`);
  s=patch(s,"changed();fx(water?'sip':'munch');",'changed();');
  s=patch(s,"      changed();fx('sip');",'      changed();');
  s=patch(s,'if(fill?stock.water===m.capacity:m.hydration>=100)',"if(fill?stock.water===m.capacity:m.refusal('water'))");
  // A single press scoops one portion. Holding F cannot book another portion
  // after walking away from the bank with the water already in hand.
  s=patch(s,'duration:fill?1.95:.92','...(fill?{duration:1.95}:drinking)');
  s=patch(s,'start:stock.water,next:.5,location',"start:stock.water,location,spot:location==='옹달샘'?springs.get(s.hero)?.():null");
  s=patch(s,'else{m.held=!t;takeDrink()}','if(!fill)takeDrink();');
  s=edit(s,'    function refresh(a,dt){',"      if(a.type==='fill'){",`    function refresh(a,dt){
      const before=a.time;
      a.time+=dt;
      // Emit only on crossing a contact frame, so pause and interruptions
      // stop future sounds without having to cancel a Web Audio schedule.
      if(m.consuming){
        if(a.time+1e-9>=a.duration)a.time=a.duration;
        const crossed=time=>before+1e-9<time&&a.time+1e-9>=time;
        for(const at of a.beats||[])if(crossed(at))fx('munch');
        if(a.toss){
          if(crossed(a.toss))fx('boneToss');
          if(crossed(a.toss+.46))fx('boneLand');
        }
      }`);
  s=patch(s,'      if(m.action){refresh(m.action,dt);return}',`      if(m.action){
        if(m.consuming)m.source=source(s.hero);
        refresh(m.action,dt);return
      }`);
  // One grill session can cook the whole stack. Retain the stove transform,
  // posture and coals while carrying the last skewer out of view.
  s=patch(s,"    function grill(){",`    function startPortion(c){
      if(!stock.raw){packUp();return}
      c.stage='song';c.beat=-1;c.time=0;c.outcome='';c.removedAt=0;
      report('노래가 끝날 때 고기를 꺼내세요.');
    }
    function grill(){`);
  s=edit(s,"      if(c.stage==='idle'&&!stock.raw)","      }else if(c.stage==='song'){",`      if(c.stage==='idle'){
        startPortion(c);
      }else if(c.stage==='result'&&c.time>.8&&stock.raw&&(!t||c.outcome!=='roast')){
        c.stage='exchange';c.time=0;`);
  s=patch(s,"}else if(c.stage==='result'&&c.time>3.35)packUp();",`}else if(c.stage==='exchange'&&c.time>=.42)startPortion(c);
      else if(t&&c.stage==='result'&&c.time>3.35)packUp();`);
  s=patch(s,"m.cook=null;use('roast','fire');",`if(m.refusal('roast')){report(m.refusal('roast'));return}
          m.cook=null;use('roast','fire');`);
 }
 if(file==='tutorial.js'){
  s=s.replaceAll('한 모금 마셔 보세요.','물을 마셔 보세요.');
  s=patch(s,'본편에서는 길게 눌러 여러 모금 마셔요.','한 번 떠서 3초 동안 물을 마셔요.');
 }
 if(file==='fieldnotes.js'){
  s=patch(s,'F를 길게 누르면 물을 마십니다.','F를 누르면 3초 동안 물을 마십니다.');
  s=patch(s,'마시기를 길게 누르면 물을 마십니다.','마시기를 누르면 3초 동안 물을 마십니다.');
 }
 if(file==='backpack.js'){
  // Keep the original beat game and its touch targets below the spit.
  s=edit(s,'      const m=s.meals,c=m.cook,v=CampArt.view(s);',"      if(c.stage==='close'||c.stage==='setup')return;",`      const m=s.meals,c=m.cook;
      const footY=215,px=512,top=420;`);
  s=patch(s,"        if(b.message)word(b.message,center,364",`        if(m.refusal(item))word(m.refusal(item),center,364,15,red);
        else if(b.message)word(b.message,center,364`);
  s=patch(s,"const detail=!info?'':selected==='water'?", "const detail=!info?'':m.refusal(selected)|| (selected==='water'?");
  s=patch(s,"R(m.hydration+info.drink)):'');","R(m.hydration+info.drink)):''));");
  s=patch(s,"if(c.stage==='close'||c.stage==='setup')return;", "if(c.stage==='close'||c.stage==='setup'||c.stage==='exchange')return;");
  s=edit(s,"        word(win||late?'배낭에 보관'", "            const retry=!win&&m.stock.raw;",`        const more=!s.tutorial&&m.stock.raw>0;
        const eat=win&&!s.tutorial&&!m.refusal('roast');
        word(more?'남은 생고기 '+m.stock.raw+'개':win||late?'배낭에 보관':'다시 구울 수 있어요',659,y+28,15,cream,'right');
        if(c.time>.8){
          const by=y+height-45;
          if(more){
            tag('grill',289,by,eat?111:185,34,'또 굽기',true,'G');
            if(eat)tag('eatNow',406,by,122,34,'바로 먹기',false,'E');
            tag('close',eat?534:482,by,eat?137:189,34,'그만두기',false,'Esc');
          }else if(eat){
            tag('grill',297,by,174,34,'보관하고 접기',false,'G');
            tag('eatNow',480,by,182,34,'바로 먹기',true,'E');
          }else{`);
  s=patch(s,"const textX=R(x+w/2+(shift?13:0));","const textX=R(x+w/2+(shift?button==='Esc'?22:13:0));");
  s=patch(s,"word(win?'잘익었다!'","word(win?'잘 익었다!'");
 }
 if(file==='audio.js'){
  // One bite per cue instead of the overhead edition's triple crunch.
  s=edit(s,"      case 'munch':","      case 'fill':",`      case 'munch':
        rustle(out,t,.104,3300,620,.155,.008);
        rustle(out,t+.055,.152,1410,340,.11,.025);
        tone(out,t+.093,.114,176,92,.046,'triangle');
        break;
      case 'boneToss':
        rustle(out,t,.19,560,2530,.126,.052);
        rustle(out,t+.066,.23,1520,610,.071,.04);
        break;
      case 'boneLand':
        tone(out,t,.088,410,157,.092,'triangle');
        tone(out,t+.067,.061,337,128,.042,'triangle');
        rustle(out,t,.174,1880,390,.139,.006);
        break;`);
  s=patch(s,'    const car = s.journey.car;',`    surroundings?.canteen(menu?null:s.meals?.action);
    const car = s.journey.car;`);
  s=patch(s,'    active = audible;',`    active = audible;
    if(!active)surroundings?.canteen(null);`);
 }
 return s;
};
