// Optional local regression check. Requires Playwright and Chrome.
// No test hooks are shipped inside the game.
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');

async function run(){
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1920,height:1080}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.context().setOffline(true);
    const expansion=process.argv.includes('--frontier'),walk=process.argv.includes('--walk');
    const menus=process.argv.includes('--menus'),story=process.argv.includes('--story');
    const dialogue=process.argv.includes('--dialogue'),multiple=process.argv.includes('--multiple');
    const tracking=process.argv.includes('--tracking');
    await page.addInitScript(seed=>{
      let now=performance.now(),queue=[];
      // The simulation subdivides every 100 ms sample into 60 Hz updates.
      window.requestAnimationFrame=fn=>queue.push(fn);
      window.elapse=seconds=>{
        for(let i=0;i<Math.ceil(seconds*10);i++){
          now+=100;const next=queue;queue=[];
          for(const f of next)f(now);
        }
      };
      window.sounds=[];
      // Monitor the final mix, downstream of the limiter. Recording game
      // events alone cannot detect a suspended or disconnected audio graph.
      const connect=AudioNode.prototype.connect;
      AudioNode.prototype.connect=function(dest,...args){
        if(dest===this.context.destination){
          const meter=window.meter=this.context.createAnalyser();
          meter.fftSize=8192;
          connect.call(this,meter);
        }
        return connect.call(this,dest,...args);
      };
      window.level=()=>{
        if(!window.meter||meter.context.state!=='running')return 0;
        const v=new Float32Array(meter.fftSize);
        meter.getFloatTimeDomainData(v);
        return Math.sqrt(v.reduce((n,x)=>n+x*x,0)/v.length);
      };
      Object.defineProperty(window,'MarshUI',{
        configurable:true,
        set(ui){
          Object.defineProperty(window,'MarshUI',{value:(g,s,actions)=>{
            window.scene=s;
            if(seed)TrailPlan.newSeed=()=>seed;
            const play=MarshAudio.play;
            MarshAudio.play=(name,...args)=>{sounds.push(name);play(name,...args)};
            return ui(g,s,actions);
          }});
        }
      });
    },tracking?806:walk||menus?917:story?1229:dialogue||multiple?31:expansion?1512:null);
    const filename=process.argv.includes('--portable')?'갈빛 사냥꾼.html':'index.html';
    await page.goto(pathToFileURL(path.join(__dirname,filename)).href);
    if(!expansion&&!walk&&!menus&&!story&&!dialogue&&!multiple&&!tracking){
      // Exercise the actual embedded art with networking disabled. A stale
      // coordinate table can otherwise show a neighbour's head or empty frame.
      await page.evaluate(async()=>{
        const image=document.getElementById('hunterSheet');
        await image.decode();
        if(!image.currentSrc.startsWith('data:image/webp'))throw Error('External hunter sheet');
        const {clips,rects}=HunterFrames;
        const width=image.naturalWidth,height=image.naturalHeight;
        const g=Object.assign(document.createElement('canvas'),{width,height}).getContext('2d');
        g.drawImage(image,0,0);
        const pixels=g.getImageData(0,0,width,height).data;
        let index=0;
        for(const [name,c] of Object.entries(clips)){
          if(c.start!==index)throw Error('Bad clip offset '+name);
          for(let j=0;j<c.n*c.views*c.variants;j++){
            const a=rects[index++],[x,y,w,h]=a;
            if(a.length!==10||!a.every(Number.isInteger)||x<1||y<1||x+w>=width||y+h>=height)
              throw Error('Invalid hunter frame '+name+' '+j);
            const occupied=(x,y)=>pixels[(y*width+x)*4+3]!==0;
            let l=w,r=-1,t=h,b=-1;
            for(let dy=0;dy<h;dy++)for(let dx=0;dx<w;dx++)if(occupied(x+dx,y+dy)){
              l=Math.min(l,dx);r=Math.max(r,dx);t=Math.min(t,dy);b=Math.max(b,dy);
            }
            if(l||t||r!==w-1||b!==h-1)throw Error('Unmatched hunter pixels '+name+' '+j);
          }
        }
        if(index!==rects.length)throw Error('Unindexed hunter frames');
      });
    }
    const key=k=>page.keyboard.press(k);
    const tick=seconds=>page.evaluate(seconds=>elapse(seconds),seconds);
    const rightClick=async()=>{await page.mouse.down({button:'right'});await page.mouse.up({button:'right'});await tick(.1)};
    const tap=async k=>{await key(k);await tick(.1)};
    const hold=async(k,t)=>{await page.keyboard.down(k);await tick(t);await page.keyboard.up(k);await tick(.1)};
    const click=async(id)=>{await page.locator('#'+id).click();await tick(.1)};
    const hud=async(x,y)=>{await page.mouse.click(x*2,y*2);await tick(.1)};
    const quick=async(id,click=false)=>{
      await page.keyboard.down('Alt');await tick(.1);
      const p=await page.evaluate(id=>scene.meals.wheel.points.find(a=>a.key===id),id);
      await page.mouse.move(p.x*2,p.y*2);await tick(.1);
      if(click)await hud(p.x,p.y);
      await page.keyboard.up('Alt');await tick(1.4);
    };
    const arrival=async()=>{
      await tick(.25);
      if(await page.evaluate(()=>scene.awaitDeparture))await tap('Enter');
      if(await page.evaluate(()=>scene.tale.modal?.film==='prologue'))await tap('Enter');
      if(await page.evaluate(()=>scene.arriving))await tap('Enter');
      if(await page.evaluate(()=>scene.mode==='ready'))await tap('Enter');
      assert.equal(await page.evaluate(()=>scene.mode),'play');
    };
    // Put the player at a known test site. The observations, timing checks,
    // focus, interactions, return route and trades all use the game controls.
    const place=async(x,y)=>page.evaluate(([x,y])=>{
      Object.assign(scene.hero,{x,y,moving:false});
      const cx=Math.max(Land.west,Math.min(Land.east-480,x-240));
      const cy=Math.max(Land.north,Math.min(Land.south-270,y-162));
      Object.assign(scene.cam,{x:Math.round(cx),y:Math.round(cy),rawX:cx,rawY:cy});
      scene.pointer.inside=false;elapse(.2);
    },[x,y]);
    const look=async id=>{
      const a=await page.evaluate(id=>scene.marks.find(a=>a.id===id),id);
      await place(a.x+79,a.y+15);
      const [x,y]=await page.evaluate(id=>{
        const a=scene.marks.find(a=>a.id===id);
        return [a.x-scene.cam.x,a.y-a.meta.center-scene.cam.y];
      },id);
      await page.mouse.move(4*x,4*y);
      await rightClick();await page.keyboard.down('Shift');await tick(1.2);
      assert.equal(await page.evaluate(()=>scene.hover?.id),id);
      assert.equal(await page.evaluate(()=>scene.band.chance),1);
      await page.mouse.click(x*4,y*4);
      await page.keyboard.up('Shift');await tick(.3);
    };
    const reload=async()=>{
      const sample=()=>page.evaluate(()=>[scene.day,scene.quest.count,scene.quest.done,scene.hero.x,
        scene.hero.y,scene.marks.length,scene.journey.car.fuel,scene.bodies.length,scene.wallet.gold,
        scene.runSeed,scene.quest.route,scene.quest.sites.map(a=>[a.x,a.y,a.found,a.note]),
        scene.hero.stamina,scene.hero.exhausted,scene.hero.recovery,scene.meals.stock,scene.meals.fullness,scene.meals.hydration]);
      const before=await sample();
      await page.reload();await tick(.1);
      assert(await page.evaluate(()=>scene.paused&&scene.resuming&&opening.hidden&&!scene.awaitDeparture));
      assert.deepEqual(await sample(),before);
      await tap('Enter');
    };
    if(expansion||walk||menus||story||dialogue||multiple||tracking){
      const ev=(fn,arg)=>page.evaluate(fn,arg);
      const enter=async()=>{
        await arrival();
        if(await ev(()=>!!scene.tutorial))await click('skipLesson');
        await tick(.3);
      };
      await require(tracking?'./tracking-check.cjs':multiple?'./multiple-check.cjs':dialogue?'./dialogue-check.cjs':story?'./story-check.cjs':menus?'./menu-check.cjs':walk?'./walk-check.cjs':'./frontier-check.cjs')({
        page,ev,enter,tick,key,tap,hold,place,hud,click,reload,right:rightClick
      });
      assert.deepEqual(errors,[]);
      console.log('Passed',tracking?'tracking':multiple?'concurrent requests':dialogue?'dialogue':story?'story campaign':menus?'menus':walk?'field walk':'regional campaign',filename);
      return;
    }
    await tick(.8);
    const waitFor = f=>page.waitForFunction(f,null,{polling:40,timeout:16000});
    const checkMotion=async()=>{
      await waitFor(()=>!titleVista.hidden&&!depart.hidden);
      const changed=await page.evaluate(()=>{
        const ctx=titleVista.getContext('2d');
        const read=([x,y,w,h])=>new Uint32Array(ctx.getImageData(x,y,w,h).data.buffer);
        const areas=[[202,227,273,71],[30,222,50,41],[104,127,55,108]];
        const before=areas.map(read);
        elapse(.9);
        return areas.map((area,i)=>read(area).reduce((n,p,j)=>n+(p!==before[i][j]),0));
      });
      assert(changed.every(n=>n>15),'Still lake, fire or hunter: '+changed);
    };
    await waitFor(()=>film.currentTime>0 && !film.paused);
    assert(await page.evaluate(()=>!opening.hidden&&depart.hidden&&film.duration===10&&playfield.inert));
    await tap('w');await tap('v');
    assert(await page.evaluate(()=>scene.awaitDeparture&&scene.intro===0&&scene.phase===0&&!scene.lens));
    await tap('Escape');
    await waitFor(()=>!titleArt.hidden && !depart.hidden);
    await checkMotion();
    assert(await page.evaluate(()=>scene.awaitDeparture&&film.paused));
    await tap('Enter');await tick(.1);
    assert(await page.evaluate(()=>opening.hidden&&!scene.awaitDeparture&&scene.tale.modal?.film==='prologue'
      &&!scene.arriving&&!scene.tutorial&&scene.intro===0));
    // Test the title button on a second fresh launch. The story suite
    // separately checks resuming this exact prologue after a reload.
    await page.evaluate(()=>{scene.awaitDeparture=true;localStorage.clear()});
    await page.reload();
    await waitFor(()=>film.currentTime>=7.54&&!depart.hidden);
    await waitFor(()=>film.ended&&!titleArt.hidden);
    await checkMotion();
    await tick(12);
    await checkMotion();
    assert(await page.evaluate(()=>scene.awaitDeparture&&scene.intro===0&&scene.now===0&&scene.phase===0));
    await page.getByRole('button',{name:'지금 플레이'}).click();await tick(.2);
    assert(await page.evaluate(()=>opening.hidden&&titleVista.hidden&&!playfield.inert&&!scene.awaitDeparture&&!scene.paused&&film.paused));
    console.log('10s intro, shortcut, animated title and one-click start passed');
    const hasSound=()=>page.waitForFunction(()=>MarshAudio.state()==='playing'&&level()>.0006,null,{polling:35,timeout:3500});
    assert(await page.evaluate(()=>scene.tale.modal?.film==='prologue'&&!scene.arriving&&!scene.tutorial));
    await tick(.6);
    await hasSound();
    await tap('Escape');
    assert(await page.evaluate(()=>scene.arriving&&scene.intro>0&&!scene.tale.modal&&!scene.tutorial
      &&scene.tale.films.includes('prologue')));
    await hasSound();
    await tap('Escape');await page.locator('#sound').click();await tick(.1);
    await page.waitForFunction(()=>MarshAudio.state()==='muted'&&meter.context.state==='suspended',null,{polling:35,timeout:3000});
    assert.equal(await page.evaluate(()=>level()),0);
    await page.locator('#sound').click();await hasSound();
    await page.evaluate(()=>meter.context.suspend());await tick(.1);
    await page.locator('#sound').click();await hasSound();
    await tap('Escape');
    console.log('Engine, mute, unmute and interrupted playback passed');
    // Play through onboarding with the real inputs, including a missed
    // check, without repositioning the player or writing to the expedition.
    await tick(5.5);
    assert(await page.evaluate(()=>scene.tutorial?.first&&scene.tutorial.memory&&!scene.tutorial.buddy&&!scene.arriving&&scene.phase===0));
    const atBridge=await page.evaluate(()=>localStorage.getItem('goldmarsh.expedition.v1'));
    assert.equal(JSON.parse(atBridge).frontier.story.memories[0],'prologue');
    await tap('m');
    assert(await page.evaluate(()=>scene.atlas.opened&&skipLesson.hidden));
    await tap('m');
    await page.mouse.move(960,540);await rightClick();assert(!await page.evaluate(()=>scene.lens));
    await tap('q');await hold('d',1.1);await tick(.2);
    assert(await page.evaluate(()=>scene.reading?.auto&&scene.quest.count===0));
    await tick(.8);
    assert.equal(await page.evaluate(()=>scene.quest.count),1);
    await tap('q');await hold('a',1.5);await hold('w',2.1);await hold('d',.5);
    await tick(.9);
    assert(await page.evaluate(()=>scene.quest.count===2&&!scene.tracking));
    const [mx,my]=await page.evaluate(()=>{
      const a=scene.marks[0];return [4*(a.x-scene.cam.x),4*(a.y-a.meta.center-scene.cam.y)];
    });
    await page.mouse.move(mx,my);await tap('v');assert(!await page.evaluate(()=>scene.lens));
    await rightClick();assert(await page.evaluate(()=>scene.lens&&!scene.walk));
    await rightClick();assert(await page.evaluate(()=>!scene.lens&&!scene.walk&&!scene.caught));
    await rightClick();await tick(.7);
    await page.mouse.click(mx,my);
    assert(await page.evaluate(()=>scene.lens&&!scene.lens.shot));
    await tap('Escape');await tap('Escape');
    await page.keyboard.down('Shift');await tick(1.3);
    assert(await page.evaluate(()=>scene.focus===1&&!scene.hero.running&&scene.hero.stamina===1));
    await page.mouse.click(mx,my);await page.keyboard.up('Shift');await tick(2.2);
    assert(await page.evaluate(()=>scene.bodies.length===1&&!scene.caught&&!scene.quest.done));
    await hold('w',.5);await hold('d',1.8);await tap('e');await tick(4);
    const stop=await page.evaluate(()=>scene.work.t);
    await tick(1.2);assert(await page.evaluate(t=>scene.work.active.waiting&&scene.work.t===t,stop));
    await tap('e');await tick(5.3);
    assert(await page.evaluate(()=>scene.work.retry>0&&scene.work.checks[0].result==='perfect'&&!scene.work.damage));
    await tick(1.6);
    const wait=await page.evaluate(()=>{
      const a=scene.work.checks[1];return a.start+a.center*a.sweep-scene.work.t;
    });
    await tick(wait-.05);await tap('e');await tick(4.3);
    assert(await page.evaluate(()=>scene.tutorial?.pelt&&scene.meals.stock.raw===1&&!scene.tutorial.result));
    await tap('g');await tick(1);await tap('g');await tick(6.3);
    assert(await page.evaluate(()=>scene.meals.cook.outcome==='char'&&scene.meals.stock.char===1&&scene.meals.stock.raw===1));
    await tick(.8);await tap('g');await tick(4.9);
    assert(await page.evaluate(()=>scene.meals.ready));
    await tap('g');await tick(4.2);
    assert(await page.evaluate(()=>sounds.includes('scorch')&&sounds.includes('wellDone')&&scene.meals.stock.roast===1));
    await tap('i');await tap('e');await tick(1.5);
    assert(await page.evaluate(()=>scene.tutorial.ate&&scene.meals.fullness===77&&!scene.meals.stock.roast));
    await hold('s',1.4);await tap('f');await tick(1);
    assert(await page.evaluate(()=>scene.meals.hydration===42&&scene.meals.source==='개울'));
    await tap('t');await tick(2);
    assert.equal(await page.evaluate(()=>scene.meals.stock.water),1000);
    await quick('water');
    assert(await page.evaluate(()=>scene.meals.stock.water===800&&scene.meals.hydration===62));
    assert(await page.evaluate(()=>scene.tutorial?.result&&!scene.wallet.items.length&&!scene.wallet.gold
      &&!scene.phase&&!scene.score&&!scene.atlas.data.habitats.length));
    assert.equal(await page.evaluate(()=>localStorage.getItem('goldmarsh.expedition.v1')),atBridge);
    await click('finishLesson');
    assert(await page.evaluate(()=>!scene.tutorial&&!scene.arriving&&!scene.tale.modal&&scene.tale.guided
      &&scene.quest.count===0&&scene.quest.sites.length===3&&Expedition.read().arrival===undefined));
    assert(await page.evaluate(()=>scene.meals.stock.water===400&&!scene.meals.stock.raw&&!scene.meals.stock.char));
    console.log('All nine tutorial stages, charcoal retry, practice satchel and restoration passed');
    // Exercise all 8 x 8 start and habitat combinations for each contract.
    const verified=await page.evaluate(()=>{
      let tested=0;
      for(let day=1;day<=3;day++)for(let pair=0;pair<64;pair++){
        const seed=((pair<<((day-1)*6))|(Math.imul(pair+1,2654435761)<<18))>>>0;
        const q=Quests.make(day,seed);
        const check=(ok,why)=>{if(!ok)throw Error('day '+day+', seed '+seed+': '+why)};
        check(q.plan&&q.sites.length===day+2,'missing trail');
        check(JSON.stringify(q.plan)===JSON.stringify(TrailPlan.generate(day,seed)),'unstable route');
        for(const a of [...q.sites,q.habitat]){
          check(Marsh.shore(a.x,a.y)>0&&!Crossings.at(a.x,a.y)&&!Journey.clearing(a.x,a.y),'inaccessible evidence');
        }
        for(let i=1;i<q.route.length;i++){
          const [x,y]=q.route[i-1],[u,v]=q.route[i],len=Math.hypot(u-x,v-y);
          check(len>0,'duplicate step');
          for(let j=0;j<=len;j++){
            const px=x+(u-x)*j/len,py=y+(v-y)*j/len;
            check(!Marsh.wet(px,py)&&!Terrain.reserve(px,py),'invalid crossing');
          }
        }
        tested++;
      }
      return tested;
    });
    console.log(verified,'terrain routes passed');
    assert.deepEqual(await page.evaluate(()=>[game.width,game.height]),[1920,1080]);
    // Space has no field movement. Only moving on foot consumes stamina.
    const start=await page.evaluate(()=>[scene.hero.x,scene.hero.y]);
    await tap('Space');await hold('Shift',1.3);
    assert.deepEqual(await page.evaluate(()=>[scene.hero.x,scene.hero.y]),start);
    assert(await page.evaluate(()=>!scene.focus&&scene.hero.stamina===1));
    await page.keyboard.down('Shift');await page.keyboard.down('d');await tick(.5);
    assert(await page.evaluate(x=>scene.hero.running&&scene.hero.x>x+40&&scene.hero.stamina<1&&!scene.focus,start[0]));
    await tick(7.2);await page.keyboard.up('d');await page.keyboard.up('Shift');
    assert(await page.evaluate(()=>scene.hero.exhausted&&!scene.hero.running&&!scene.hero.stamina));
    await reload();await tick(9);
    assert(await page.evaluate(()=>scene.hero.stamina===1&&!scene.hero.exhausted));
    await place(...start);
    await page.keyboard.down('c');await page.keyboard.down('Shift');await hold('d',.5);
    assert(await page.evaluate(()=>scene.hero.sneak&&scene.hero.stamina===1));
    await page.keyboard.up('Shift');await page.keyboard.up('c');await place(...start);
    console.log('Sprint, exhaustion, recovery, stealth, and stamina save passed');
    // A camp can be unpacked with an empty grill. A cancelled selection
    // must not spend a portion, even if Alt is released after Escape.
    await tap('g');await tick(1.2);
    assert(await page.evaluate(()=>scene.meals.cook.stage==='idle'&&!scene.meals.stock.raw));
    await tap('g');await tick(.65);
    assert(await page.evaluate(()=>!scene.meals.cook&&!scene.meals.stock.roast));
    const heldStock=await page.evaluate(()=>scene.meals.stock);
    await page.keyboard.down('Alt');await tick(.1);
    await page.mouse.move(960,336);await tap('Escape');await page.keyboard.up('Alt');
    assert.deepEqual(await page.evaluate(()=>scene.meals.stock),heldStock);
    assert(await page.evaluate(()=>!scene.meals.modal&&!scene.meals.action));
    // Force the two boundary values only inside the loot roll. Everything
    // from deploying the equipment to drinking from the flask uses inputs.
    assert.deepEqual(await page.evaluate(()=>{
      const m=scene.meals,random=Math.random;
      try{
        return [.749,.75,.31].map(value=>{Math.random=()=>value;return m.harvest()});
      }finally{Math.random=random}
    }),[true,false,true]);
    await page.evaluate(()=>scene.meals.recover({fullness:21,hydration:16}));
    await tap('g');await tick(1);await tap('g');await tick(.8);await tap('g');
    assert(await page.evaluate(()=>scene.meals.cook.outcome==='early'&&scene.meals.stock.raw===2));
    await tick(1);await tap('g');await tick(4.9);await tap('g');await tick(4.3);
    assert(await page.evaluate(()=>scene.meals.stock.roast===1&&scene.meals.stock.raw===1));
    await tap('g');await tick(1);await tap('g');await tick(10.1);
    assert(await page.evaluate(()=>scene.meals.stock.char===1&&!scene.meals.stock.raw));
    await reload();
    await tap('i');await hud(229,217);await hud(712,423);await tick(1.4);
    assert(await page.evaluate(()=>scene.meals.fullness>74&&!scene.meals.stock.roast));
    await quick('berry',true);
    assert.equal(await page.evaluate(()=>scene.meals.stock.berry),1);
    await tap('i');await hud(449,333);await hud(728,342);await hud(715,422);await tick(1.5);
    assert.equal(await page.evaluate(()=>scene.meals.stock.water),100);
    await place(299,386);
    const hydration=await page.evaluate(()=>scene.meals.hydration);
    await hold('f',.65);await tick(1);
    assert(Math.abs(await page.evaluate(()=>scene.meals.hydration)-hydration-20)<.2);
    const falls=await page.evaluate(()=>Terrain.falls.map(f=>[f.x,f.y+f.h+4]));
    for(const [x,y] of falls){
      await place(x,y);assert.equal(await page.evaluate(()=>scene.meals.source),'폭포');
    }
    await tap('t');await tick(.72);await tap('Escape');
    const partial=await page.evaluate(()=>scene.meals.stock.water);
    assert(partial>100&&partial<1000);
    await tick(2.1);assert.equal(await page.evaluate(()=>scene.meals.stock.water),partial);
    await tap('Escape');await tick(1.5);await reload();
    assert.equal(await page.evaluate(()=>scene.meals.stock.water),1000);
    await place(...start);
    console.log('Random loot, early, done, burnt, food, quick-use, water and three waterfalls passed');
    // Maps freeze the world. The text editor must own the keyboard.
    await tap('m');
    const t=await page.evaluate(()=>scene.phase);
    await page.mouse.click(800,440);
    await page.locator('#mapnote').fill('강을 건너는 여울');
    await tap('Enter');await tick(.2);
    assert.equal(await page.evaluate(()=>scene.phase),t);
    await tap('m');await reload();
    assert.equal(await page.evaluate(()=>scene.atlas.data.notes[0].text),'강을 건너는 여울');
    await tap('j');await tap('1');await tick(1);
    await page.keyboard.down('w');await tick(1.4);await page.keyboard.up('w');await tick(.45);
    assert(await page.evaluate(()=>scene.journey.car.driving&&scene.hero.y<360&&scene.journey.car.fuel<1));
    await tap('m');await tick(.2);
    assert(await page.evaluate(()=>scene.atlas.opened&&scene.journey.car.driving));
    await tap('m');
    await reload();
    await tap('Escape');
    const beforePractice=await page.evaluate(()=>localStorage.getItem('goldmarsh.expedition.v1'));
    await click('tutorial');await tick(5.3);
    assert(await page.evaluate(()=>scene.tutorial?.buddy&&!scene.tutorial.first&&!scene.journey.mounted));
    await tap('q');await hold('d',.7);await tap('e');await tick(1.4);await tap('Escape');
    assert.equal(await page.evaluate(()=>localStorage.getItem('goldmarsh.expedition.v1')),beforePractice);
    await click('tutorial');await tick(5.3);
    assert(await page.evaluate(()=>scene.tutorial&&!scene.quest.count));
    await click('skipLesson');
    assert(await page.evaluate(()=>!scene.tutorial&&scene.journey.car.driving&&scene.hero.y<360));
    console.log('Menu replay, restart, skip and suspended jeep passed');
    await tap('j');await tick(1);
    assert(await page.evaluate(()=>!scene.journey.mounted));
    await place(102,-56);await tap('j');await tap('1');await tick(3);
    assert(await page.evaluate(()=>scene.journey.shelter?.built));
    await tap('j');await tap('2');await tap('1');await tick(5.5);
    assert.equal(await page.evaluate(()=>scene.journey.mornings),1);
    const initial=await page.evaluate(()=>[scene.runSeed,scene.quest.route[0],scene.quest.route.at(-1)]);
    await tap('Escape');await click('restart');
    assert(await page.evaluate(()=>scene.resetAsked&&scene.paused));
    await tap('Escape');
    assert(await page.evaluate(()=>!scene.resetAsked&&scene.paused));
    assert.equal(await page.evaluate(()=>scene.runSeed),initial[0]);
    await click('restart');await click('confirmRestart');
    assert(await page.evaluate(()=>scene.tale.modal?.film==='prologue'&&!scene.arriving&&!scene.tutorial));
    await arrival();
    assert.equal(await page.evaluate(()=>scene.tutorial),null);
    const reroll=await page.evaluate(()=>[scene.runSeed,scene.quest.route[0],scene.quest.route.at(-1)]);
    initial.forEach((v,i)=>assert.notDeepEqual(v,reroll[i]));
    console.log('Map, storage, driving and camping passed');
    for(let day=1;day<=3;day++){
      const q=await page.evaluate(()=>scene.quest);
      const count=()=>page.evaluate(()=>scene.quest.count);
      const done=()=>page.evaluate(()=>scene.quest.done);
      assert.ok(q.plan&&q.seed);
      assert.equal(q.sites.length,day+2);
      assert(q.sites.every(b=>b.evidence?.id===q.targetId));
      for(const [i,b] of q.sites.entries()){
        assert.deepEqual(q.route[b.step],[b.x,b.y]);
        assert.deepEqual([b.evidence.x,b.evidence.y,b.evidence.type,b.evidence.sign],[b.x,b.y,b.type,i]);
        if(i)assert(b.evidence.time>q.sites[i-1].evidence.time);
      }
      if(day===1){
        // A different deer can be taken but cannot finish the assignment.
        // E skins a nearby carcass before inspecting tracks. In some routes
        // (e.g. seed 6) the crossing deer rests on the first clue.
        const other=await page.evaluate(()=>scene.marks.find(a=>a.kind==='deer'&&a.id!==scene.quest.targetId&&
          scene.quest.sites.every(b=>Math.hypot(a.x-b.x,a.y-b.y)>50)).id);
        await look(other);await tick(1.9);
        assert.equal(await page.evaluate(()=>scene.caught),1);assert(!await done());
        await place(265,233);await tap('b');assert(!await page.evaluate(()=>scene.shop));
      }
      await page.evaluate(()=>sounds.length=0);
      await look(q.targetId);
      assert(!await page.evaluate(()=>sounds.includes('report')));
      assert(!await done());await rightClick();await tap('q');
      for(let i=0;i<q.sites.length;i++){
        const b=q.sites[i];
        await place(b.x+8,b.y+2);await tap('e');await tick(1.2);
        assert.equal(await count(),i+1);
        if(i===0){
          await tap('e');await tick(1.25);
          assert.equal(await count(),1);
          await reload();await tap('q');
        }
      }
      await tap('q');await look(q.targetId);
      assert(await done());
      assert(await page.evaluate(()=>scene.lens?.shot?.body&&sounds.includes('report')&&sounds.includes('impact')));
      await tick(1.91);await tap('b');assert(!await page.evaluate(()=>scene.shop));
      const body=await page.evaluate(()=>scene.bodies.at(-1));
      assert.equal(body.fall,1);assert.equal(body.coat,q.coat);
      await reload();await place(body.x+15,body.y+2);await tap('e');await tick(.4);
      const n=await page.evaluate(()=>scene.work.checks.length);
      assert(n>=2&&n<=4);
      for(let i=0;i<n;i++){
        const dt=await page.evaluate(i=>{
          const a=scene.work.checks[i];
          return a.start+a.center*a.sweep-scene.work.t;
        },i);
        if(dt>.05)await tick(dt-.05);
        await key('e');
      }
      await tick(await page.evaluate(()=>11.65-scene.work.t));
      assert.equal(await page.evaluate(()=>scene.wallet.items[0].coat),q.coat);
      await tap('r');
      for(let i=0;i<19&&!await page.evaluate(()=>scene.fieldDone);i++)await tick(4);
      assert(await page.evaluate(()=>scene.fieldDone&&scene.home));
      const value=await page.evaluate(()=>scene.wallet.gold+scene.wallet.items.reduce((sum,item)=>sum+Pelts.price(item),0));
      await tap('b');await page.locator('#all').click();await tap('b');
      assert.equal(await page.evaluate(()=>scene.wallet.gold),value);
      await tap('Enter');assert.equal(await page.evaluate(()=>scene.mode),day<3?'next':'win');
      assert.equal(await page.evaluate(()=>scene.wallet.gold),value+q.reward);
      if(day<3){
        if(day===1)await tap('Enter');else await click('next');
        await arrival();
      }
      console.log('Day',day,q.name,'passed');
    }
    await tap('Enter');
    assert(await page.evaluate(()=>scene.frontier.settled&&scene.mode==='play'&&scene.book.opened&&!scene.fieldDone));
    await tap('n');await reload();
    assert(await page.evaluate(()=>scene.frontier.settled&&!scene.fieldDone&&scene.quest.done));
    assert.deepEqual(errors,[]);
    console.log('Passed',filename);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
