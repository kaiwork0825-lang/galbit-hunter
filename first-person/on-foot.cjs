// The parked jeep is scenery in the first-person edition. Adapt the shared
// scripts at build time, leaving the original game and its saves untouched.
module.exports=function onFoot(file,s,patch,edit){
 const replace=(from,to='')=>{s=patch(s,from,to)};
 const block=(start,end,text)=>{s=edit(s,start,end,text)};
 if(file==='journey.js'){
  replace('const {hypot,min,max,round:R,abs,sin,cos,PI}=Math;','const {hypot,min,max,abs,PI}=Math;');
  block('  const unit=', '  const locations=');
  block("    const car={id:'jeep'}", '      get shelter()',[
   "    const car=Object.freeze({id:'jeep',...Arrival.park,hx:1,hy:0,speed:0,driving:false,ride:null});",
   '    const camps=locations.map(([id,x,y,name])=>({id,x,y,name,field:true}));',
   '    const isCamp=o=>o===s.camp||camps.includes(o);',
   '    const api={car,camps,reset,near,open,close,back,choice,buttons,step,prompt,campfire,',
   '      get mounted(){return false},get busy(){return !!api.rest},'
  ].join('\n'));
  block('      Object.assign(car,', '      for(const c of camps)');
  replace('      treads.length=0;noise=track=0;\n');
  block('      if(car.driving)return car;', '      return candidates.sort',
   '      const candidates=[...camps,s.camp].filter(o=>dist(o,s.hero)<(o.field?50:38));');
  replace('      if(car.driving)return car;\n');
  replace('      if(car.driving){leave();return}\n');
  replace('s.threat?.alive&&o!==car&&!Threats.safe(s)','s.threat?.alive&&!Threats.safe(s)');
  replace("if(!o){hint('지프나 야영지 옆에서 J를 누르세요.", "if(!isCamp(o)){hint('본부나 쉼터 옆에서 J를 누르세요.");
  replace('o===car?66:o.field?50:38','o.field?50:38');
  replace("report(o===car?'지프 관리':o.name||'남쪽 야영지')","report(o.name||'남쪽 야영지')");
  block('    function bring(){', '    function choice(i){',[
   '    function buttons(){',
   '      return isCamp(api.panel)?Outposts.menu(s,api,api.panel,pelts):[];',
   '    }'
  ].join('\n'));
  replace("drive:'주유가 필요합니다.',");
  block("          fuel:car.fuel", "        return;", "        })[item.id];");
  block("        case 'drive':","        case 'put':");
  replace("        case 'recover':bring();break;\n");
  block('    function startRide(', '    function campfire(dt)');
  replace(' 도착  ·  지프는 주차한 곳에 있습니다.','에 도착했습니다.');
  block('      for(const a of treads)', '      if(api.rest)campfire(dt);');
 }
 if(file==='outposts.js'){
  replace('지프 없이 구간 이동 · 물 보급','빠른 이동 · 물 보급');
  replace("option('recover','지프 회수 · 주유','본부 서쪽'),");
  replace('    const c=s.frontier,w=c.supply.wood,', '    if(o!==s.camp&&!j.camps.includes(o))return [];\n    const c=s.frontier,w=c.supply.wood,');
 }
 if(file==='journeyui.js'){
  block('  function fuel(', '  // The card shows');
  replace(',car=o===s.journey.car,',',');
  block('    if(car){', '      const scale=o.level', '    {');
  block('      fuel:j.car.fuel', "      put:'가죽 주머니", "      take:'이곳에 맡긴 가죽이 없습니다.',");
  block("      drive:'움직이는 지프", "      time:'새벽");
  block("      recover:'지프", '      base:Frontier');
  replace(' 지프는 두고 갑니다.');
  replace('지프와 모든 쉼터','모든 쉼터');
  replace(',car=o===j.car,',',');
  replace("car?'야영 지프':");
  block('    if(car){', '    rect(walletX-31,', "    word('목재 '+s.frontier.supply.wood,walletX-43,101,16,cream,'right');");
  block('    if(car){', '      word(j.sub?(base?', '    {');
  replace('j=s.journey,car=j.car;', 'j=s.journey;');
  block('    if(car.driving){', '      const o=j.prompt();','    {');
  replace('z<(o===car?178:154)?z+36:z-(o===car?113:85)','z<154?z+36:z-85');
  replace("o===car?'지프':");
 }
 if(file==='atlas.js'){
  block('    const shortcuts=[', '      album=false;selected=o===s.hero?',[
   '    const shortcuts=[',
   "      {id:'self',text:'내 위치',x:53,w:133,color:'#ef7134'},",
   "      {id:'base',text:'본부',x:192,w:121,color:'#ffcf5a'}",
   '    ];',
   '    function locate(id){',
   "      const o=id==='self'?s.hero:s.camp;"
  ].join('\n'));
  block('      const car=s.journey.car;', '      const obstacles=[...pins];',[
   '      const pins=shortcuts.map(a=>{',
   "        const self=a.id==='self',[x,y]=xy(self?s.hero:s.camp);",
   '        const dir=self&&Atlas.survey?.view(view.zoom);',
   "        return {...a,x,y,w:self?113:72,text:dir?'나 · '+dir.dir:a.text};",
   '      }).filter(p=>inside(p.x,p.y,X-1,Y-1,WW+2,HH+2));'
  ].join('\n'));
  replace("const dir=(id==='jeep'?car.x<=s.hero.x:car.x>s.hero.x)?-1:1;",'const dir=x<X+WW/2?1:-1;');
  replace('      const obstacles=[...pins];',[
   '      const obstacles=[...pins];',
   "      const here=pins.find(p=>p.id==='self');",
   '      if(here&&Atlas.survey){',
   '        const {dx,dy,reach}=Atlas.survey.view(view.zoom);',
   '        for(const r of [17,reach*.72])obstacles.push({x:here.x+dx*r,y:here.y+dy*r});',
   '      }'
  ].join('\n'));
  replace('      for(const p of pins)reserve(p.x,p.y,13,13);',[
   '      for(const p of pins)reserve(p.x,p.y,13,13);',
   "      const eye=pins.find(p=>p.id==='self');",
   '      if(eye&&Atlas.survey){',
   '        const {dx,dy}=Atlas.survey.view(view.zoom);',
   '        reserve(eye.x+dx*15,eye.y+dy*15,14,14)',
   '      }'
  ].join('\n'));
  replace('      for(const {x,y,a,b} of pins){',
    '      if(eye)Atlas.survey?.sector(g,eye.x,eye.y,view.zoom);\n      for(const {x,y,a,b} of pins){');
  replace("locate(pin.ride?'jeep':pin.id)",'locate(pin.id)');
  block("        }else if(id==='jeep'){",'        }else{');
  replace('a,b,color,ride}=p','a,b,color}=p');
  replace("symbol(ride?'jeep':id,", 'symbol(id,');
  replace("print(ride?'나 · 지프':p.text,", 'print(p.text,');
  replace("id==='jeep'?teal:");
  replace("symbol(id,x+19,442);print(text,x+36,442,", "symbol(id,x+36,442);print(text,x+55,442,");
  replace('내 위치나 지프, 본부를','내 위치나 본부를');
  replace("selected===s.journey.car?'지프':");
  replace('내린 뒤 길잡이에서 확인하세요.','길잡이에서 확인하세요.');
  block('          }else if(selected===s.journey.car){','          }else{');
 }
 if(file==='pausemenu.js'){
  replace('걷기 · 운전','걷기');
  s=s.replaceAll('지프 · 야영지','본부 · 쉼터');
 }
 if(file==='moontrail.js')replace('지프에서 내려 단풍길을','단풍길을');
 if(file==='game.js'){
  replace(',car=journey.car,',',');
  s=s.replaceAll(';car=journey.car;',';');
  block('        Object.assign(car,', '        Object.assign(cam,');
  block("    if(car.driving){hint('J로 내린 뒤",'    if(scene.home)');
  replace('car.driving?139-33*hero.travelY:');
  replace('*(car.driving?.55:1)');
  replace('car.driving=false;missiles=[];','missiles=[];');
  replace('scene.work||journey.busy||car.driving','scene.work||journey.busy');
  replace('    if(car.driving)journey.travel(real,...moveDir());\n    else{','    {');
  block('    if(!scene.paused&&playMode()&&car.driving){', "    if(k==='Enter'){");
  replace('    if(scene.arriving&&!scene.awaitDeparture)sound.drive(value?undefined:scene.intro);\n');
  s=s.replaceAll('sound.drive();','');
 }
 if(file==='audio.js'){
  // Keep the ending film's one-shot effects, but allocate no motor or
  // rolling audio buffer during field play.
  replace('marshTimer, engine, engineClip;', 'marshTimer;');
  replace('let motor, throttle, showers,','let showers,');
  replace('ctx = engine = active = null;', 'ctx = active = null;');
  replace('    rollingEngine();\n');
  block('    const car = s.journey.car;', '    const focus = menu');
  block('  // A single short buffer', '  // Sixteen short beats');
  replace('setEnvironment, drive, state', 'setEnvironment, state');
 }
 if(file==='roaming.js'){
  block('      const c=s.journey.car;', '      return Ecology.terrain');
  block('        const jeep=s.journey.car;', '        if((best&&best.score>=score)', '        const score=r+cos(angle-away)*101;');
 }
 if(file==='hud.js')replace("        if(s.journey.car.driving)avoid(s.hintTime>0?[244,427,472,91]:[332,475,296,43]);\n        else if(s.mode==='ready')", "        if(s.mode==='ready')");
 if(file==='expedition.js'){
  // Old driving saves already recorded the hunter's live position in
  // hero. Do not let stale car coordinates or fuel invalidate a run.
  replace('||!inWorld(p.car)');
  block('      const {x,y,hx,hy,fuel,reserve,driving,spin}=journey.car;', '      Object.assign(p,{phase');
  replace('car:{x,y,hx,hy,fuel,reserve,driving,spin},');
  replace('    Object.assign(j.car,p.car);\n');
  // Static body plus hunter radius in map pixels. Move only if the
  // returning hunter overlaps the jeep at the original parking site.
  replace('    if(j.car.driving)Object.assign(s.hero,{x:j.car.x,y:j.car.y});',[
   '    const park=Arrival.park,pawn=s.hero;',
   '    if(Math.abs(pawn.x-park.x)<20&&Math.abs(pawn.y-park.y)<12)',
   '      pawn.y=park.y+(pawn.y>park.y?12:-12);'
  ].join('\n'));
  replace('home:!j.car.driving&&','home:');
  replace('if(!q.done&&!j.car.driving)','if(!q.done)');
 }
 if(file==='pelts.js'){
  // The leather ledger persists separately from expedition saves.
  // Fold the retired trunk into the bag once, preserving all item IDs.
  replace('    s.wallet=load();',[
   '    s.wallet=load();',
   '    if(s.wallet.stores.jeep){',
   '      s.wallet.items=s.wallet.stores.jeep.concat(s.wallet.items);',
   '      delete s.wallet.stores.jeep;',
   '      save(s.wallet);',
   '    }'
  ].join('\n'));
 }
 return s
};
