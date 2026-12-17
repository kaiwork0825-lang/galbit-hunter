// Exercise both routes into a conversation with a clean browser profile.
// Run with node check.cjs --dialogue [--portable].
const assert=require('node:assert/strict');
module.exports=async function({page,ev,enter,tick,tap,place,hud}){
  await enter();
  await tick(1);
  const assets=await ev(async()=>{
    await Promise.all([residentSheet.decode(),residentActors.decode(),hunterSheet.decode(),document.fonts.ready]);
    const g=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
    g.canvas.width=g.canvas.height=240;
    const portraits=[],people=[],issues=[];
    for(const a of Villagers.folks){
      g.clearRect(0,0,240,240);
      Conversation.portrait(g,a,0,0,120);
      portraits.push(g.canvas.toDataURL());
      for(let i=0;i<36;i++){
        g.clearRect(0,0,240,240);
        g.drawImage(residentActors,64*i,a.look*64,64,64,0,0,64,64);
        const pixels=g.getImageData(0,0,64,64).data;
        let area=0;
        for(let k=0;k<4096;k++)if(pixels[k*4+3]){
          if(k%64===0||k%64===63||k<64||k>=4032)issues.push('clipped '+a.name+' '+i);
          area++;
        }
        if(area<450)issues.push('empty '+a.name+' '+i);
        if(!i)people.push(g.canvas.toDataURL());
      }
    }
    for(const q of Contracts.jobs){
      const meta=q.name+'  ·  '+q.time+'  ·  '+q.gold+' G';
      if(MenuArt.width(g,meta,MenuArt.fit(g,meta,297,15))>297.25)issues.push(meta);
    }
    const lines=Contracts.jobs.map(q=>q.story);
    for(const c of Storyline.chapters)for(const n of c.steps)if(n.person!==undefined)
      lines.push(...n.lines,...(n.answers||[]));
    for(const line of lines)if(MenuArt.wrap(g,line,559,17).length>3)issues.push(line);
    return [residentSheet.currentSrc.startsWith('data:'),residentActors.currentSrc.startsWith('data:'),
      residentSheet.naturalWidth,residentSheet.naturalHeight,residentActors.naturalWidth,residentActors.naturalHeight,
      new Set(portraits).size,new Set(people).size,issues.slice(0,5)];
  });
  assert.deepEqual(assets,[true,true,720,1920,2304,1536,24,24,[]]);
  const zoom=()=>ev(()=>480/(scene.conversation.view()?.w||480));
  const position=()=>ev(()=>[scene.hero.x,scene.hero.y,scene.cam.x,scene.cam.y,scene.hero.viewY]);
  const at=async(i,dx,dy)=>{
    const a=await ev(i=>Villagers.folks[i],i);
    await place(a.x+dx,a.y+dy);
    await tick(.65);
    return a;
  };
  const together=async id=>{
    const state=await ev(()=>{
      const c=scene.conversation,a=c.person,b=c.actor,v=c.view(),cam=scene.cam;
      if(!a||!b||!v)return null;
      const x=(o)=>(o.x-cam.x-v.x)*480/v.w,y=(o)=>(o.y-cam.y-v.y)*270/v.h;
      return [a.look,c.active,c.weight,Math.round((x(a)+x(b))*.5),b.face===Math.sign(a.x-b.x),
        Math.abs(x(a)-x(b))>75,Math.min(y(a),y(b))>106,Math.max(y(a),y(b))<152,b.sling];
    });
    assert.deepEqual(state,[id,true,1,240,true,true,true,true,1]);
  };
  // Seed 31 places a real deer print underneath the first conversation.
  const first=await ev(()=>scene.quest.sites[0]);
  await place(first.x+8,first.y+2);
  assert.equal(await ev(()=>scene.tale.near()?.look),0);
  await tap('q');await tap('e');await tick(1.25);
  assert(await ev(()=>scene.tracking&&scene.quest.count===1&&!scene.tale.modal&&!scene.book.opened));
  await tap('q');
  assert.equal(await ev(()=>scene.tale.near()?.look),0);
  await at(0,-17,14);
  const start=await position();
  await tap('n');await tick(.6);
  assert.equal(await zoom(),1);
  await tap('n');await tap('e');
  const time=await ev(()=>scene.phase);
  let prev=1;
  for(let i=0;i<14;i++){
    const z=await zoom();
    assert(z>prev&&z-prev<.24,'camera push '+i);
    prev=z;await tick(.1);
  }
  await tick(.3);await together(0);
  assert.deepEqual(await position(),start);
  await hud(404,460);
  assert(await ev(()=>scene.tale.modal.choice===0));
  await together(0);
  await tap('e');await together(0);
  assert.equal(await ev(()=>scene.phase),time);
  await hud(680,460);
  assert.equal(await ev(()=>scene.tale.current.id),'meal');
  prev=3.22;
  for(let i=0;i<11;i++){
    const z=await zoom();
    assert(z<prev&&prev-z<.31,'camera return '+i);
    prev=z;await tick(.1);
  }
  await tick(.2);
  assert.equal(await zoom(),1);
  assert.deepEqual(await position(),start);
  console.log('Chapter choices, continuous zoom and exact return passed');
  await at(2,8,9);
  await tap('e');await tick(.55);
  const peak=await zoom();
  await tap('Escape');
  assert((await zoom())<peak&&(await zoom())>1);
  await tap('e');await tick(1.7);await together(2);
  await page.mouse.click(900,840,{button:'right'});await tick(1.4);
  assert.equal(await zoom(),1);
  assert.equal(await ev(()=>scene.tale.current.id),'meal');
  // Directly north or south, including the full lead of the field camera.
  for(const [dy,y] of [[-31,202],[31,88],[0,162]]){
    await ev(y=>scene.hero.viewY=y,y);await at(2,0,dy);
    await tap('e');await tick(1.7);await together(2);
    await hud(822,346);await tick(1.27);assert.equal(await zoom(),1);
  }
  await ev(()=>{scene.frontier.permit=7;scene.tale.guide(false);scene.hero.viewY=162});
  for(let i=0;i<24;i++){
    const npc=await at(i,i%2?-16:16,11),before=await position();
    await tap('e');await tick(1.6);await together(i);
    assert.deepEqual(await ev(()=>[scene.book.contact?.name,scene.book.contact?.job]),[npc.name,npc.job]);
    if(!i){
      await tap('Tab');await tick(1.3);
      assert(await ev(()=>scene.book.opened&&scene.book.row===2&&!scene.book.contact));
    }
    await tap('Escape');await tick(1.2);
    assert.equal(await zoom(),1);assert.deepEqual(await position(),before);
  }
  // Walk immediately instead of waiting for the camera to finish returning.
  await at(1,15,8);await tap('e');await tick(1.6);await together(1);
  await hud(415,456);
  assert(await ev(()=>!scene.book.opened&&scene.frontier.active?.id==='quest-0'));
  await page.keyboard.down('s');await tick(1.35);await page.keyboard.up('s');
  assert.equal(await zoom(),1);
  assert(await ev(()=>scene.hero.y>Villagers.folks[1].y+24));
  console.log('24 portraits, 864 gesture frames, cancellation, close approaches and field jobs passed');
};
