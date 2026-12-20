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
  s=patch(s,"if(fill)fx('fill');","if(fill)fx('unstop');");
  s=patch(s,"if(n%2===0)fx('fill');","if(n%2===0)fx('refill'+n);");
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
  s=patch(s,'start:stock.water,next:.5,location','start:stock.water,location');
  s=patch(s,'else{m.held=!t;takeDrink()}','else takeDrink();');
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
  // The pitch rises as air leaves the flask. No cue is queued past the
  // current measured increment, so a predator can interrupt the pour.
  s=patch(s,"      case 'fill':",`      case 'unstop':
        rustle(out,t,.25,980,490,.043,.05);
        tone(out,t+.077,.075,620,305,.026,'triangle',.006);
        tone(out,t+.081,.047,1512,1275,.007);
        break;
      case 'refill2':case 'refill4':case 'refill6':case 'refill8':case 'refill10': {
        const n=Number(name.slice(6))/2;
        if(n===5){
          rustle(out,t,.263,620,1680,.026,.032);
          tone(out,t+.112,.123,366,157,.033,'triangle',.006);
          tone(out,t+.126,.056,1630,1360,.014);
          break
        }
        const base=108+24*n+7*n*n;
        rustle(out,t,.491,459,174,.069,.115);
        rustle(out,t+.028,.428,1285,916,.052,.086);
        for(let j=0;j<8;j++){
          const f=base*random(.81,1.49),when=t+.016+(j+random(0,.89))*.039;
          tone(out,when,random(.05,.153),f,f*random(1.34,1.91),j%3?.011:.032,'sine',.012);
          rustle(out,when+.007,.076,f*2.9,f*5.1,.011,.009)
        }
        break;
      }
      case 'fill':`);
  // A single stream follows the simulation clock. Resume partway through
  // the same sound after a pause, with no future cues left in the queue.
  s=patch(s,'  function setEnvironment(s) {',`  let drinkingClip,flow;
  function waterClip(){
    const rate=24000,clip=ctx.createBuffer(1,rate*3,rate),data=clip.getChannelData(0);
    // Low, wet resonance under a finer hiss of water and overlapping bubbles.
    let low=0,high=0;
    for(let i=0;i<data.length;i++){
      const n=random(-1,1);
      low+=.061*(n-low);
      high+=.36*(n-high);
      data[i]=low*.15+(high-low)*.046;
    }
    for(let i=0;i<430;i++){
      const start=Math.floor(random(0,data.length)),duration=random(.032,.095);
      const freq=random(180,430)*(i%4?1:2.6),peak=random(.012,.05);
      for(let j=0;j<duration*rate;j++){
        const t=j/rate,u=t/duration;
        data[(start+j)%data.length]+=peak*Math.min(1,20*u)*(1-u)**3*Math.sin(6.283*freq*t*(1+.28*u));
      }
    }
    return clip;
  }
  function drinkFlow(a){
    const now=ctx.currentTime;
    if(!(a&&a.time>=a.pourStart&&a.time<a.pourEnd)){
      if(flow){
        ease(flow.gain.gain,0,.014);
        flow.source.stop(now+.08);
        flow=null;
      }
      return;
    }
    const elapsed=a.time-a.pourStart;
    if(!flow){
      const source=ctx.createBufferSource(),gain=ctx.createGain();
      source.buffer=drinkingClip||=waterClip();
      source.loop=true;
      gain.gain.value=0;
      source.connect(gain).connect(volume);
      source.start(now,elapsed);
      flow={source,gain};
    }
    const fullness=1-elapsed/(a.pourEnd-a.pourStart);
    ease(flow.source.playbackRate,(a.type==='sip'?.84:.97)+.07*fullness+.04*Math.sin(elapsed*9),.052);
    ease(flow.gain.gain,Math.min(1,elapsed*12,(a.pourEnd-a.time)*8)*(.6+.22*fullness),.029);
  }

  function setEnvironment(s) {`);
  s=patch(s,'    const car = s.journey.car;',`    drinkFlow(menu?null:s.meals?.action);
    const car = s.journey.car;`);
  s=patch(s,'    active = audible;',`    active = audible;
    if(!active)drinkFlow(null);`);
 }
 return s;
};
