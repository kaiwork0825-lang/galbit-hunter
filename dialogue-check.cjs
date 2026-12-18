// Exercise both routes into a conversation with a clean browser profile.
// Run with node check.cjs --dialogue [--portable].
const assert=require('node:assert/strict');
module.exports=async function({page,ev,enter,tick,tap,place,hud,click}){
  await enter();
  await tick(1);
  const assets=await ev(async()=>{
    await Promise.all([residentSheet.decode(),residentActors.decode(),doyunSheet.decode(),hunterSheet.decode(),document.fonts.ready]);
    const g=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
    g.canvas.width=g.canvas.height=240;
    const portraits=[],people=[],issues=[];
    function checkRow(image,row,size,label){
      for(let i=0;i<image.naturalWidth/size;i++){
        g.clearRect(0,0,size,size);
        g.drawImage(image,size*i,row*size,size,size,0,0,size,size);
        const pixels=g.getImageData(0,0,size,size).data;
        let area=0;
        for(let k=0;k<size*size;k++)if(pixels[k*4+3]){
          if(k%size===0||k%size===size-1||k<size||k>=size*(size-1))issues.push('clipped '+label+' '+i);
          area++;
        }
        if(area<450)issues.push('empty '+label+' '+i);
        if(!i&&image===residentActors)people.push(g.canvas.toDataURL());
      }
    }
    for(const a of Villagers.folks){
      g.clearRect(0,0,240,240);
      Conversation.portrait(g,a,0,0,120);
      portraits.push(g.canvas.toDataURL());
      checkRow(residentActors,a.look,64,a.name);
    }
    for(let i=0;i<23;i++)checkRow(doyunSheet,i,80,'Doyun '+i);
    const checkWidth=(str,width,size)=>{
      if(MenuArt.width(g,str,MenuArt.fit(g,str,width,size))>width+.25)issues.push('too wide: '+str);
    };
    for(const q of Contracts.jobs){
      checkWidth(q.name+'  ·  '+Requests.timeLabel(q)+'  ·  '+q.gold+' G',297,15);
      if(new Set([q.story,q.reminder,q.reply].filter(Boolean)).size!==3||MenuArt.wrap(g,'“'+q.story+'”',343,16).length>3)
        issues.push(q.name);
    }
    for(const c of Storyline.chapters)for(const n of c.steps)if(n.person!==undefined){
      if(!n.next)issues.push(n.name);
      checkWidth(n.next,452,16);checkWidth(n.hint,452,16);
      for(const line of [...n.lines,...(n.answers||[])])
        if(MenuArt.wrap(g,line,559,17).length>2)issues.push(line);
    }
    return [residentSheet.currentSrc.startsWith('data:'),residentActors.currentSrc.startsWith('data:'),doyunSheet.currentSrc.startsWith('data:'),
      residentSheet.naturalWidth,residentSheet.naturalHeight,residentActors.naturalWidth,residentActors.naturalHeight,
      doyunSheet.naturalWidth,doyunSheet.naturalHeight,
      new Set(portraits).size,new Set(people).size,issues.slice(0,5)];
  });
  assert.deepEqual(assets,[true,true,true,720,1920,6144,1536,1280,1840,24,24,[]]);
  // Render each resident's real conversation on a throwaway state. Neither
  // inventory numbers nor receipts from these fixtures enter the test run.
  const conversations=await ev(()=>{
    const g=document.createElement('canvas').getContext('2d');
    const s={pointer:{},conversation:{panel:1},frontier:{permit:7},meals:{stock:{raw:0,roast:0}}};
    const b=FieldBook.create(s,{}),issues=[];
    let rows,key,count=0;
    const brush={cut(){},rect(){},word(str,x,y,size,color,align){
      const width=MenuArt.width(g,str,size);
      const l=x-(align==='center'?width/2:align==='right'?width:0),r=l+width;
      if(size<14||l<265||r>842||y-size/2<(s.conversation.last?.objective?.delivery?282:303)||y>480)issues.push([key,'edge',str]);
      for(const a of rows)if(Math.abs(y-a.y)<(size+a.size)/2&&l<a.r&&r>a.l)issues.push([key,str,a.str]);
      rows.push({str,l,r,y,size});
    }};
    function paint(q,stage){
      rows=[];key=q.id+' '+stage;count++;
      b.render(g,brush);
      const {line,objective,rows:speech}=s.conversation.last;
      if(speech.length>2||!objective.text||!rows.some(r=>r.str===objective.text&&r.r<=825))
        issues.push([key,'objective fit',objective.text]);
      const entry=Requests.progress(s,q);
      if(entry.delivery&&!['locked','finished'].includes(stage)){
        if(!rows.some(r=>r.str===entry.name+'  '+entry.count&&r.r<=825))
          issues.push([key,'missing delivery',entry.name,entry.count]);
      }else if(objective.delivery)issues.push([key,'unexpected delivery']);
      if(stage==='offer'&&line!==q.story||stage==='progress'&&line!==q.reminder||stage==='return'&&line!==q.reply)
        issues.push([key,'wrong voice',line]);
      if(stage==='offer'||stage==='return'){
        const steps=Requests.objectives(s,q).filter(o=>!o.done);
        if(!steps.every(o=>objective.text.includes(o.text)))issues.push([key,'missing step']);
      }
    }
    for(const touch of [false,true])for(const q of Contracts.jobs){
      s.pointer.touch=touch;
      Object.assign(b,{contact:Villagers.spot(q),zone:q.zone,row:q.i,choice:0,tab:0});
      Object.assign(s.frontier,{active:null,cleared:[]});
      if(q.legend){
        paint(q,'locked');
        s.frontier.cleared=Array.from({length:5},(_,i)=>'quest-'+(q.zone*10+i));
      }
      s.meals.stock.raw=0;
      paint(q,'offer');
      s.frontier.active={id:q.id,sites:[{found:true},{found:false}]};
      paint(q,'progress');
      if(q.type==='pelt'){
        s.frontier.active.caught=true;
        paint(q,'skin');
        if(s.conversation.last.objective.text!=='무두질 › '+q.who+'에게 가죽 전달')issues.push([key,'wrong handoff']);
      }
      s.frontier.active.fulfilled=true;s.meals.stock.raw=q.amount;
      paint(q,'return');
      s.frontier.active=null;s.frontier.cleared.push(q.id);
      paint(q,'finished');
    }
    return {count,issues:issues.slice(0,10)};
  });
  assert.deepEqual(conversations.issues,[]);
  console.log(conversations.count,'resident dialogue layouts and handoffs passed');
  // Moving one inset over another used to replace the earlier person.
  // Include a branch between the two layers and a camera translation.
  const depth=await ev(()=>{
    const canvas=()=>Object.assign(document.createElement('canvas'),{width:64,height:48});
    const g=canvas().getContext('2d'),out=canvas().getContext('2d',{willReadFrequently:true});
    const layer=Hunter.layer(g);
    g.fillStyle='#224422';g.fillRect(0,0,64,48);g.translate(-100,40);
    const a=layer.at(120,-18,14,14);
    a.fillStyle='#ff0000';a.fillRect(112,-25,19,15);
    g.fillStyle='#ffff00';g.fillRect(117,-25,2,15);
    const b=layer.at(131,-18,14,14);
    b.fillStyle='#0000ff';b.fillRect(126,-25,14,15);
    layer.blit(out,64,48);
    return [4,14,18,22,28,36,48].map(x=>Array.from(out.getImageData(x,20,1,1).data));
  });
  const green=[34,68,34,255],red=[255,0,0,255],blue=[0,0,255,255];
  assert.deepEqual(depth,[green,red,[255,255,0,255],red,blue,blue,green]);
  // Sample a real frame with no code hooks in the shipped game. Check the
  // layer as well as the atlas row, so a return to the coarse grid is caught.
  const fieldCast=()=>ev(()=>{
    const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage;
    const people=new Set(),layers=new Set();
    let doyun=null;
    proto.drawImage=function(img,x,y,...rest){
      if(img===residentActors||img===hunterSheet||img===doyunSheet){
        if(img===residentActors)people.add(y/64);
        if(img===doyunSheet)doyun=Math.floor(y/80/5);
        if(img!==hunterSheet||this.canvas.width===960&&this.canvas.height===540)layers.add(this.canvas);
      }
      return draw.call(this,img,x,y,...rest);
    };
    try{elapse(.1)}finally{proto.drawImage=draw}
    return [[...people].sort((a,b)=>a-b),doyun,layers.size];
  });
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
      const dx=a.x-b.x,dy=a.y-b.y;
      const ux=b.diagonal||!(b.down||b.up)?b.face:0,uy=b.up?-1:b.down?1:0;
      const facing=!dx&&!dy||(dx*ux+dy*uy)>=.92*Math.hypot(dx,dy)*Math.hypot(ux,uy);
      const top=Math.min(y(a)-30*270/v.h,y(b)-32*270/v.h);
      return [a.look,c.active,c.weight,Math.round((x(a)+x(b))*.5),facing,
        b===scene.hero&&!b.moving,top>12.5,Math.max(y(a),y(b))<134,c.sling];
    });
    assert.deepEqual(state,[id,true,1,240,true,true,true,true,1]);
  };
  // World coordinates alone missed the old walk to a staged position and
  // back. Check the boot pivot actually sent to the fine detail canvas.
  await ev(()=>{
    const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage;
    const log=window.bootCheck={count:0,speakers:0,walking:0,worst:0};
    proto.drawImage=function(img,...args){
      const npc=scene.conversation.person;
      const speaker=npc&&img===residentActors&&args[1]===npc.look*64;
      if(npc&&(img===hunterSheet||speaker)&&this.canvas.width===960&&this.canvas.height===540){
        const m=this.getTransform(),p=speaker?npc:scene.hero,c=scene.cam;
        const drift=Math.hypot(m.e/2+c.x-Math.round(p.x),m.f/2+c.y-Math.round(p.y));
        log.worst=Math.max(log.worst,drift);
        if(speaker)log.speakers++;
        else{
          log.count++;
          if(scene.conversation.actor.moving!==p.moving)log.walking++;
        }
      }
      return draw.call(this,img,...args);
    };
    window.stopBootCheck=()=>{proto.drawImage=draw;return log};
  });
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
  prev=await zoom();
  await hud(680,460);
  assert.equal(await ev(()=>scene.tale.current.id),'meal');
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
    const before=await position();
    await tap('e');await tick(1.7);await together(2);
    assert.deepEqual(await position(),before);
    await hud(822,346);await tick(1.27);assert.equal(await zoom(),1);
    assert.deepEqual(await position(),before);
  }
  await ev(()=>{scene.frontier.permit=7;scene.tale.guide(false);scene.hero.viewY=162});
  for(let i=0;i<24;i++){
    const npc=await at(i,i%2?-16:16,11),before=await position();
    if(i%3===0){
      // Check the real scene before opening any conversation. The three
      // people and the player should share the 2x field canvas.
      assert.deepEqual(await fieldCast(),[[i,i+1,i+2],null,1]);
    }
    await tap('e');await tick(1.6);await together(i);
    assert.deepEqual(await ev(()=>[scene.book.contact?.name,scene.book.contact?.job]),[npc.name,npc.job]);
    if(!i){
      await tap('Tab');await tick(1.3);
      assert(await ev(()=>scene.book.opened&&scene.book.row===2&&!scene.book.contact));
    }
    await tap('Escape');await tick(1.2);
    assert.equal(await zoom(),1);assert.deepEqual(await position(),before);
  }
  // Accept while standing still, then walk out of a second conversation
  // immediately, without waiting for the camera to finish returning.
  await at(1,-16.25,13.75);const beforeAccept=await position();
  await tap('e');await tick(1.6);await together(1);
  await hud(415,456);
  assert(await ev(()=>!scene.book.opened&&scene.frontier.active?.id==='quest-0'));
  await tick(1.3);
  assert.deepEqual(await position(),beforeAccept);
  await at(1,15,8);await tap('e');await tick(1.6);await together(1);await tap('Escape');
  await page.keyboard.down('s');await tick(.1);
  assert(await ev(()=>scene.conversation.actor===scene.hero&&scene.hero.moving));
  await tick(1.25);await page.keyboard.up('s');
  assert.equal(await zoom(),1);
  assert(await ev(()=>scene.hero.y>Villagers.folks[1].y+24));
  const boots=await ev(()=>stopBootCheck());
  assert(boots.count>600);
  assert.equal(boots.speakers,boots.count);
  assert.equal(boots.walking,0);assert.equal(boots.worst,0);
  console.log(boots.count,'dialogue frames with no drift relative to the player');
  // Practice is a flashback, so both hunters appear here. Follow the
  // tutorial with the real inputs and check pointing, walking and kneeling.
  await tap('Escape');await click('tutorial');await tick(5.4);
  assert.deepEqual(await fieldCast(),[[],2,1]);
  await tap('q');await page.keyboard.down('d');await tick(.4);
  assert.deepEqual(await fieldCast(),[[],1,1]);
  await tick(.7);await page.keyboard.up('d');await tick(.3);
  assert(await ev(()=>scene.reading?.auto));
  assert.deepEqual(await fieldCast(),[[],3,1]);
  await tick(1.2);await click('skipLesson');
  assert(await ev(()=>!scene.tutorial&&scene.frontier.active?.id==='quest-0'));
  // Read the composited frame. The active card stays put while looking at a
  // track, standing by another resident, or following the chapter as well.
  const frame=()=>ev(()=>{
    const g=document.getElementById('game').getContext('2d'),draw=g.fillText,words=[];
    g.fillText=function(str,x,y,...args){
      words.push({str,x,y});return draw.call(this,str,x,y,...args);
    };
    try{elapse(.1)}finally{delete g.fillText}
    return words;
  });
  const assertTracker=async()=>{
    const words=await frame();
    for(const str of ['첫 물살','청둥오리','0/1'])
      assert(words.some(w=>w.str===str&&w.x<290&&w.y<110),'missing quest tracker '+str);
    assert(!words.some(w=>w.str==='WASD'||w.str==='키 가이드'),'field controls still visible');
  };
  await tick(1.5);await assertTracker();
  await tap('q');await assertTracker();await tap('q');
  await at(2,8,9);
  await ev(()=>{scene.tale.guide(true);scene.placeTime=3;scene.hintTime=2});
  await assertTracker();
  await hud(100,56);
  assert(await ev(()=>scene.book.opened&&!scene.book.contact&&scene.book.row===0&&scene.book.zone===0));
  await tap('n');await tap('Escape');
  const pauseWords=(await frame()).map(w=>w.str);
  assert(pauseWords.includes('키 가이드')&&pauseWords.includes('WASD / 방향키'));
  await tap('Escape');await assertTracker();
  await ev(()=>Requests.abandon(scene));
  assert(!(await frame()).some(w=>w.str==='첫 물살'&&w.x<290&&w.y<110));
  console.log('Tracker, concurrent chapter, notebook shortcut and Esc controls passed');
  console.log('Doyun guided, followed and examined tracks in practice, then the field job resumed');
  console.log('24 portraits, 2304 resident frames, 368 Doyun frames, cancellation, close approaches and field jobs passed');
};
