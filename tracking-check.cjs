// Play the new guide with real keys. Only approach positions, a controlled
// sound source and an escape stimulus are staged in the disposable test page.
const assert=require('node:assert/strict');
module.exports=async function({page,ev,enter,tick,tap,hold,place,reload}){
  await enter();
  const sites=await ev(()=>{
    const q=Contracts.jobs[4],s=scene;
    const {x,y}=Villagers.spot(q);Object.assign(s.hero,{x,y});
    if(!Requests.accept(s,q))throw Error('Cannot start the boar hunt');
    return s.frontier.active.sites;
  });
  const [a,b]=sites;
  const approach=(site,d)=>place(site.x-d,site.y);
  const first=()=>ev(()=>scene.frontier.active.sites[0].found);
  const walk=async()=>{
    await approach(a,101);
    const before=await ev(()=>scene.hero.x);
    await hold('d',.6);
    return (await ev(()=>scene.hero.x)-before)/.6;
  };
  const normal=await walk();
  await tap('q');
  assert(await ev(()=>scene.observation>0&&scene.observation<1));
  const slow=await walk();
  assert(Math.abs(normal-55)<1e-5 && Math.abs(slow*2-normal)<1e-5,normal+' '+slow);
  assert(await ev(()=>scene.tracking&&scene.observation===1));
  await tap('q');await tick(.4);
  assert(await ev(()=>!scene.tracking&&scene.observation===0));
  const lighting=await ev(()=>{
    const c=document.createElement('canvas');c.width=1920;c.height=1080;
    const g=c.getContext('2d',{willReadFrequently:true});
    const alpha=(x,y)=>g.getImageData(x,y,1,1).data[3];
    TrailLight.vignette(g,1);
    const fade=[alpha(960,540),alpha(200,540),alpha(5,5)];
    g.clearRect(0,0,c.width,c.height);
    TrailLight.glow(g,40,40,17,1);
    return [...fade,alpha(40,40)];
  });
  assert(lighting[0]===0&&lighting[1]>60&&lighting[2]>210&&lighting[3]>=24&&lighting[3]<=26,lighting);
  console.log('Walking at',normal,slow,'pixels/s, vignette and glow alpha',lighting);
  await approach(a,31);await tick(.8);
  assert(!await first()&&!await ev(()=>!!scene.reading));
  await approach(a,29);await tick(.2);
  assert(await ev(()=>scene.reading?.auto&&scene.reading.progress>.5));
  await hold('a',.25);await tick(.7);
  assert(!await first()&&!await ev(()=>!!scene.reading));
  await approach(a,20);await tick(.3);
  assert(!await first());
  await tick(.1);
  assert(await first());
  const valid=()=>ev(()=>{
    const s=scene,v=s.trailGuide,marks=v.wave?.marks;
    return marks?.length>=4&&marks.length<=5&&marks.every(p=>p.id===v.id&&p.time<v.clue.time)&&
      marks.slice(1).every((p,i)=>marks[i].time<p.time);
  });
  assert(await valid(),'Expected a chronological wave from one animal');
  await tick(3.8);assert(!await ev(()=>scene.trailGuide.wave));
  await tap('q');assert(await valid());await tap('q');
  await ev(()=>Expedition.save(scene));await reload();
  await tap('q');assert(await valid(),'Recall on a resumed expedition');await tap('q');
  console.log('3 m boundary, movement cancellation, 0.6 s stop, wave expiry and replay after reload passed');
  const other=await ev(()=>{
    const s=scene,q=Contracts.jobs[2],{x,y}=Villagers.spot(q);
    Object.assign(s.hero,{x,y});
    if(!Requests.accept(s,q))throw Error('Second job not accepted');
    return s.frontier.otherJobs[0].sites[0];
  });
  await approach(other,10);await tick(.9);
  assert(await ev(()=>!scene.frontier.otherJobs[0].sites[0].found));
  await ev(()=>Requests.track(scene,Contracts.jobs[2]));
  await tick(.8);
  assert(await ev(()=>scene.frontier.active.sites[0].found));
  await ev(()=>Requests.track(scene,Contracts.jobs[4]));
  await approach(b,13);await tick(.7);
  assert(await ev(()=>scene.frontier.active.sites.every(p=>p.found)));
  console.log('Only the selected job auto-inspects, with Q off');
  const cues=await ev(()=>{
    const s=scene,v=s.trailGuide,a=v.animal,h=s.hero,where={x:a.x,y:a.y};
    const changes=[],sounds=[];
    const sample=d=>{
      Object.assign(a,{x:h.x+d,y:h.y});
      v.wave=null;v.nextSound=v.soon=0;
      TrailGuide.step(s,.8,(cue,x)=>sounds.push([cue,x>h.x]));
      TrailGuide.recall(s);
      changes.push([v.tier,v.wave?.style||null,!!v.echo]);
    };
    for(const d of [505,390,260,150])sample(d);
    Object.assign(a,where);
    return {changes,sounds};
  });
  assert.deepEqual(cues.changes,[['prints','prints',false],['brush','brush',false],['listen',null,true],['quiet',null,false]]);
  assert(cues.sounds.length===1&&cues.sounds[0][1]);
  console.log('Distant prints, brush, directional sound and quiet approach passed',cues.sounds);
  await ev(()=>{
    const s=scene,a=s.trailGuide.animal;
    s.roaming.spook(a.x+15,a.y-25,40);
  });
  await tick(4.4);
  const strides=await ev(()=>{
    const s=scene,v=s.trailGuide;
    const prints=s.roaming.traces.filter(p=>p.id===v.id&&p.running&&!p.covered);
    if(prints.length<3)return [];
    // Keep the fleeing animal well beyond the last mark while inspecting it.
    s.roaming.step=()=>{};
    const p=prints[0];Object.assign(v.animal,{x:p.x+550,y:p.y});
    Object.assign(s.hero,{x:p.x-2,y:p.y});
    v.search=0;
    return prints.slice(1).map((p,i)=>Ecology.dist(p,prints[i]));
  });
  assert(strides.length>=2&&strides.some(d=>Math.abs(d-14*1.65)<.01),JSON.stringify(strides));
  await tick(.7);
  assert(await ev(()=>scene.trailGuide.wave?.style==='flight'));
  const print=await ev(()=>scene.trailGuide.lastRun);
  await tick(2);
  assert(await ev(n=>scene.trailGuide.lastRun===n&&!scene.reading,print));
  console.log('Fresh running strides and no repeated inspections while stationary passed');
  const art=await ev(()=>{
    const c=document.createElement('canvas');c.width=c.height=48;
    const g=c.getContext('2d',{willReadFrequently:true}),hashes=new Set();
    for(const kind of Object.keys(Fauna.species)){
      for(let i=0;i<32;i++){
        g.clearRect(0,0,48,48);
        const angle=i*Math.PI/16;
        Footprints.draw(g,{kind,x:24,y:24,dx:Math.sin(angle),dy:-Math.cos(angle)},24,Footprints.warm);
        const alpha=new Uint32Array(g.getImageData(0,0,48,48).data.buffer);
        if(alpha.filter(Boolean).length<50)throw Error('Missing toes '+kind);
        if(!i)hashes.add(alpha.join(','));
      }
    }
    return hashes.size;
  });
  assert.equal(art,26);
  console.log('26 distinct track silhouettes and 32 headings per species passed');

  // Walk two straight, unobstructed paths with the same starting phase.
  // Frames 4 and 12 of the 16-frame gait are the two boot contacts.
  await ev(()=>{
    const play=MarshAudio.play;
    window.contacts=[];
    MarshAudio.play=(name,pan,soft)=>{
      if(name==='step'||name==='splash'){
        const h=scene.hero;
        contacts.push({name,soft,frame:Math.floor(h.stride*8/Math.PI)%16});
      }
      play(name,pan,soft);
    };
  });
  const start=async x=>{
    await place(x,316);
    await ev(()=>{scene.hero.stride=0;contacts.length=0});
  };
  for(const [x,sound,count] of [[140,'step',12],[856,'splash',8]]){
    for(const tracking of [false,true]){
      if((await ev(()=>scene.tracking))!==tracking)await tap('q');
      await start(x);await hold('d',2.8);await tick(.5);
      const hits=await ev(()=>contacts);
      assert.equal(hits.length,tracking?count/2:count);
      assert(hits.every((h,i)=>h.name===sound&&h.soft===tracking&&h.frame===(i%2?12:4)));
    }
  }
  await tap('q');await start(140);
  await page.keyboard.down('d');
  await tick(.3);await tap('q');await tick(.6);await tap('q');await tick(.4);
  await page.keyboard.up('d');await tick(.5);
  assert.deepEqual(await ev(()=>contacts.map(h=>h.soft)),[false,true,true,false,false]);
  await start(140);await page.keyboard.down('c');await hold('d',1.2);await page.keyboard.up('c');
  assert.equal(await ev(()=>contacts.length),0);
  await start(140);await page.keyboard.down('Shift');await hold('d',1);await page.keyboard.up('Shift');
  assert.deepEqual(await ev(()=>contacts.map(h=>h.frame)),[4,12,4,12,4,12]);
  console.log('Dry and wet footfalls, mid-stride Q changes, stops, silent sneaking and sprinting passed');
};
