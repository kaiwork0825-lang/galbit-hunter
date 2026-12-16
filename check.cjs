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
    await page.addInitScript(()=>{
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
            const play=MarshAudio.play;
            MarshAudio.play=(name,...args)=>{sounds.push(name);play(name,...args)};
            return ui(g,s,actions);
          }});
        }
      });
    });
    const filename=process.argv.includes('--portable')?'갈빛 사냥꾼.html':'index.html';
    await page.goto(pathToFileURL(path.join(__dirname,filename)).href);
    const key=k=>page.keyboard.press(k);
    const tick=seconds=>page.evaluate(seconds=>elapse(seconds),seconds);
    const tap=async k=>{await key(k);await tick(.1)};
    const arrival=async()=>{
      await tick(.25);
      if(await page.evaluate(()=>scene.awaitDeparture))await tap('Enter');
      await tap('Enter');await tap('Enter');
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
      await tap('v');await page.keyboard.down('Shift');await tick(1.2);
      assert.equal(await page.evaluate(()=>scene.hover?.id),id);
      assert.equal(await page.evaluate(()=>scene.band.chance),1);
      await page.mouse.click(x*4,y*4);
      await page.keyboard.up('Shift');await tick(.3);
    };
    const reload=async()=>{
      const sample=()=>page.evaluate(()=>[scene.day,scene.quest.count,scene.quest.done,scene.hero.x,
        scene.hero.y,scene.marks.length,scene.journey.car.fuel,scene.bodies.length,scene.wallet.gold,
        scene.runSeed,scene.quest.route,scene.quest.sites.map(a=>[a.x,a.y,a.found,a.note])]);
      const before=await sample();
      await page.reload();await tick(.1);
      assert(await page.evaluate(()=>scene.paused&&scene.resuming));
      assert.deepEqual(await sample(),before);
      await tap('Enter');
    };
    await tick(.8);
    assert(await page.evaluate(()=>scene.awaitDeparture&&scene.intro===0));
    await page.locator('#depart').click();await tick(.2);
    const hasSound=()=>page.waitForFunction(()=>MarshAudio.state()==='playing'&&level()>.0006,null,{polling:35,timeout:3500});
    await hasSound();
    assert(await page.evaluate(()=>scene.arriving&&scene.intro>0));
    await tap('Escape');await page.locator('#sound').click();await tick(.1);
    await page.waitForFunction(()=>MarshAudio.state()==='muted'&&meter.context.state==='suspended',null,{polling:35,timeout:3000});
    assert.equal(await page.evaluate(()=>level()),0);
    await page.locator('#sound').click();await hasSound();
    await page.evaluate(()=>meter.context.suspend());await tick(.1);
    await page.locator('#sound').click();await hasSound();
    await tap('Escape');
    console.log('Engine, mute, unmute and interrupted playback passed');
    await arrival();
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
    await reload();
    await tap('j');await tick(1);
    assert(await page.evaluate(()=>!scene.journey.mounted));
    await place(102,-56);await tap('j');await tap('1');await tick(3);
    assert(await page.evaluate(()=>scene.journey.shelter?.built));
    await tap('j');await tap('2');await tick(5.5);
    assert.equal(await page.evaluate(()=>scene.journey.mornings),1);
    const initial=await page.evaluate(()=>[scene.runSeed,scene.quest.route[0],scene.quest.route.at(-1)]);
    await tap('Escape');await page.locator('#restart').click();await arrival();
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
        const other=await page.evaluate(()=>scene.marks.find(a=>a.kind==='deer'&&a.id!==scene.quest.targetId).id);
        await look(other);await tick(1.9);
        assert.equal(await page.evaluate(()=>scene.caught),1);assert(!await done());
        await place(265,233);await tap('b');assert(!await page.evaluate(()=>scene.shop));
      }
      await page.evaluate(()=>sounds.length=0);
      await look(q.targetId);
      assert(!await page.evaluate(()=>sounds.includes('report')));
      assert(!await done());await tap('v');await tap('q');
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
      if(day<3){await tap('Enter');await arrival()}
      console.log('Day',day,q.name,'passed');
    }
    assert.deepEqual(errors,[]);
    console.log('Passed',filename);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
