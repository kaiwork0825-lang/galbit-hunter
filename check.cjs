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
    const arrival=async()=>{await tick(.25);await tap('Enter');await tap('Enter')};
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
        scene.hero.y,scene.marks.length,scene.journey.car.fuel,scene.bodies.length,scene.wallet.gold]);
      const before=await sample();
      await page.reload();await tick(.1);
      assert(await page.evaluate(()=>scene.paused&&scene.resuming));
      assert.deepEqual(await sample(),before);
      await tap('Enter');
    };
    await arrival();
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
    await tap('Escape');await page.locator('#restart').click();await arrival();
    console.log('Map, storage, driving and camping passed');
    for(let day=1;day<=3;day++){
      const q=await page.evaluate(()=>scene.quest);
      const count=()=>page.evaluate(()=>scene.quest.count);
      const done=()=>page.evaluate(()=>scene.quest.done);
      assert.equal(q.sites.length,day+2);
      assert(q.sites.every(b=>b.evidence?.id===q.targetId));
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
      for(let i=0;i<11&&!await page.evaluate(()=>scene.fieldDone);i++)await tick(4);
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
