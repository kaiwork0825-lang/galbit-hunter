const assert=require('node:assert/strict');
module.exports=async function trail({page,ev,key,step}){
 for(const k of ['Enter','Enter','k'])await key(k);
 const log=await ev(()=>{
   const {c,s,step,game,core,v}=review,render=v.paint;
   const check=(p,msg)=>{if(!p)throw Error(c.tale.current.id+' '+msg)};
   c.runSeed=917;c.peril.grace=500;c.frontier.permit=7;c.roaming.settle();
   const original=structuredClone(c.tale.q);
   const journal=data=>{
     c.frontier.story=data;
     return c.tale=Tale.create(c,c.tale.events,false)
   };
   const stand=(p,d=15)=>{
     Object.assign(c.hero,{x:p.x+3,y:p.y+d,moving:false,running:false});
     game.reset();Object.assign(s,{stowed:true,down:1,spent:11,time:18,yaw:-.056,pitch:-.1});
     game.camera(0);step(.24)
   };
   const save=()=>{Expedition.save(c);return Expedition.read().frontier.story};
   const chapters=Storyline.chapters,marks=[],formerly=[],tasks=[];
   const read=i=>chapters.slice(0,i).flatMap(ch=>ch.steps.map(n=>n.id));
   const oldWoods=[90,-280,3],oldLake=[220,-200,3];
   try{
     v.paint=t=>v.uniforms.clock.value=t;
     // Completed permits, rewards and two old end stamps keep their meaning.
     for(let chapter=0;chapter<8;chapter++){
       const walks=[];
       if(chapter>2)walks[2]={points:[[...oldWoods]],metres:20};
       if(chapter>4)walks[4]={points:[[...oldLake]],metres:37};
       const old=read(chapter).filter(id=>!chapters.flatMap(ch=>ch.steps).some(n=>n.id===id&&(n.work||n.evidence||n.handover)));
       const prior={...structuredClone(original),chapter,index:0,read:old,walks};
       delete prior.trailRevision;
       const gear=JSON.stringify([c.frontier.supply,c.frontier.vouchers,c.frontier.permit]);
       const t=journal(prior),tmp=save(),again=journal(structuredClone(tmp));
       check(again.current.id===chapters[chapter].steps[0].id&&t.q.trailRevision===1,'legacy bookmark');
       for(const i of [2,4])if(chapter>i)check(again.q.walks[i].points[0][2]===5,'legacy stamp '+i);
       check(again.q.read.join()===old.join()&&gear===JSON.stringify([c.frontier.supply,c.frontier.vouchers,c.frontier.permit]),'invented reward');
       const first=again.current,area=Districts.areas[chapter],target=again.mark();
       check(again.lead()===target&&first.hint.includes(area.village)&&first.hint.includes(target.name),'wrong chapter destination');
       const firstLine=chapter?chapters[chapter-1].steps.at(-1).next:first.hint;
       check(firstLine.endsWith(first.hint)&&(!chapter||firstLine.startsWith(area.name)),'different objective on arrival');
       const reason=chapter?Storyline.trail[chapter-1][2]:Storyline.trail[0][1];
       check(MenuArt.wrap(document.querySelector('#hud').getContext('2d'),reason,342,16,'journal').length<=2,'handoff too long');
       formerly.push(first.id)
     }
     for(let i=0;i<7;i++){
       const list=chapters[i].steps;
       const start=list.findIndex(n=>n.evidence),task=list[start+1],boss=list.at(-1);
       check(start===list.length-3&&task.work&&boss.referral,'missing investigation '+i);
       check(task.next===boss.hint,'evidence points to a different task '+task.id);
       const first=chapters[i+1].steps[0],listener=Villagers.spot({zone:i+1,person:first.person});
       check(boss.lines.at(-1).includes(listener.name)&&boss.lines.at(-1).includes(Districts.areas[i+1].village),'missing lead '+listener.name);
       for(let j=start;j<list.length;j++){
          const n=list[j];
          const a=journal({...structuredClone(original),chapter:i,index:j,guide:true,seenAt:'4일차   19:51',read:read(i).concat(list.slice(0,j).map(k=>k.id))});
          const p=a.mark();
          const t=journal(structuredClone(save()));
          check(t.current.id===n.id&&t.mark().x===p.x&&t.mark().y===p.y,'restore');
          check(Districts.index(p.x,p.y)===i,'wrong district');
          if(p.village){
             stand(p,43);
             const pin=v.missionFlags.find(z=>z.name===p.name);
             check(pin?.story&&!!pin.turn===!!n.referral,'main badge '+p.name+' '+JSON.stringify(v.missionFlags));
             marks.push(pin.name)
          }
          stand(p);
          check(t.near()&&t.interact(),'interact');
          step(.33);
          if(n.evidence){
            check(t.modal.closeView?.length>=2&&t.lead(),'evidence not present');
          }
          if(n.work){
            const m=t.modal;
            check(!m.asking&&!m.solved,'skipped instructions');
            core.key('KeyE');step(.08);
            check(m.asking&&m.buttons.length===4,'three choices and exit');
            for(const pick of [0,1,2].filter(k=>k!==m.test[2])){
              const b=m.buttons.find(b=>b.i===pick);
              t.press(b.x+4,b.y+10,0);step(.04);
              check(m.wrong&&m.tried===pick&&m.asking&&!m.solved,'wrong answer accepted')
            }
            core.key('Digit'+(m.test[2]+1));step(.04);
            check(!m.asking&&!m.wrong&&m.solved&&m.at===1,'retry failed');
            tasks.push(n.id)
          }
          core.key('Escape');step(.11);
          check(!c.paused&&!t.modal&&!save().read.includes(n.id)&&t.current.id===n.id,'cancel advanced story')
       }
     }
     const who=Villagers.folks[0],atSujin=()=>{
       stand(who,58);return v.missionFlags.find(a=>a.id===0)
     };
     const t=journal({...structuredClone(original),guide:true});
     check(atSujin()?.story,'first meeting');
     t.guide(false);
     const clean=atSujin();check(!clean?.story&&clean?.offer,'villager offer');
     const f=c.frontier,all=Contracts.jobs.filter(n=>Villagers.spot(n)===who);
     const job=all.find(n=>n.type!=='food'&&!n.legend);
     f.cleared=all.filter(n=>n!==job).map(n=>n.id);
     f.active={id:job.id,sites:[],fulfilled:false};
     check(!atSujin(),'active but not ready');
     f.active.fulfilled=true;
     check(atSujin()?.report&&atSujin().turn,'return');
     f.cleared.push(job.id);f.active=null;
     check(!atSujin(),'completed');
     f.cleared=[];
     t.guide(true);stand(who,-95);
     check(!v.missionFlags.some(n=>n.id===0),'through a wall');
     review.openBoard=()=>{
       const t=journal({...structuredClone(original),index:5,guide:true,read:['reed','meal','pages','first','silt']});
       stand(t.mark());core.key('KeyE');step(.12);core.key('KeyE');step(.2)
     };
     review.openBoard();
     return [formerly,tasks,marks]
   }finally{v.paint=render}
 });
 const tap=async i=>{
   await step(.17);
   const point=await ev(i=>{
     const m=review.c.tale.modal,b=m.buttons.find(a=>a.i===i);
     const r=document.querySelector('#field').getBoundingClientRect();
     return [r.x+(b.x+b.w/2)/960*r.width,r.y+(b.y+b.h/2)/540*r.height]
   },i);
   await page.touchscreen.tap(...point);await step(.15)
 };
 await tap(2);
 assert(await ev(()=>review.c.tale.modal.wrong));
 await tap(1);
 assert(await ev(()=>review.c.tale.modal.solved));
 await key('Escape');await step(.08);
 assert(await ev(()=>!review.c.tale.modal&&!review.c.paused&&review.c.tale.current.id==='overlay'&&
    localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'));
 console.log('이전 수첩, 증거와 오답, 다시 열기, 대화와 머리 표식, 터치',log)
}
