const assert=require('node:assert/strict');
module.exports=async function leaves({ev,step,page,key}){
 for(const k of ['Enter','Enter','k'])await key(k);
 const terrain=await ev(()=>{
    const {c,v,s,game,step}=review,t=c.tale;
    c.runSeed=917;c.frontier.permit=1;c.roaming.settle();c.peril.grace=500;
    Object.assign(t.q,{chapter:1,index:2,guide:true,read:['boat','bank']});
    for(const k in t.places)delete t.places[k];
    const s0=t.mark();c.phase=c.dayLength*.324;
    Object.assign(c.hero,{x:s0.x-2,y:s0.y+21});game.reset();
    Object.assign(s,{yaw:.081,pitch:-.393,crouch:false,time:76,spent:23,down:1,stowed:true});
    Object.assign(c.weather,{rain:0,snow:0,cover:.081,fog:.046});
    step(.18);step(.25);
    const make=v.scene.getObjectByName(t.current.name).userData.streamCheck;
    const {floorY}=c.slopeProbe,sites=new Set();
    let tests=0,gap=Infinity,span=Infinity;
    const fade=u=>(u=Math.min(Math.max(0,u),1),u*u*(3-2*u));
    for(let i=0;i<840;i++){
       const p=Tale.locate(i,1,t.current);
       sites.add(p.x+' '+p.y);
       const course=make(p.x/8,p.y/8);
       if(!course)throw Error('no channel at '+i);
       const {u,v,x,z,at}=course;
       const speed=Math.min(.79,course.span/4.25);
       span=Math.min(span,course.span);
       if(floorY(x+u*.485,z+v*.485)>.229)throw Error('bank in lens '+i);
       for(const first of [-1,1])for(let j=0;j<81;j++){
          const now=j*4.341/80;
          let ax,az;
          for(const side of [-1,1]){
             const age=Math.max(0,now-(first===side?0:.449)),q=fade(age/.646);
             const s=speed*(age-.178*(1-Math.exp(-age/.178)));
             const [cx,cz]=at(s),offset=side*(.147-.029*q);
             const dx=cx+offset*v,dz=cz-offset*u;
             tests++;
             if(floorY(dx,dz)>.006||!Marsh.wet(dx*8,dz*8)||Crossings.at(dx*8,dz*8))throw Error('stranded leaf '+i+'/'+j);
             if(side>0)gap=Math.min(gap,Math.hypot(dx-ax,dz-az)-.016);
             ax=dx;az=dz
          }
       }
    }
    return {sites:sites.size,tests,gap,span}
 });
 assert(terrain.sites>=500&&terrain.gap>.187&&terrain.span>1.5,JSON.stringify(terrain));
 console.log('여울강 지도 840개 · 두 출발 순서의 수면, 다리와 간격',terrain);
 const press=async(k,d=.094)=>{await key(k);await step(d)};
 const tap=async(i,d=.071)=>{
    const [x,y]=await ev(i=>{
       const r=document.getElementById('field').getBoundingClientRect();
       const b=review.c.tale.modal.buttons.find(o=>o.i===i);
       if(!b||b.x<0||b.w<100||b.y<0||b.x+b.w>960||b.y+b.h>540)throw Error('leaf key '+i);
       return [r.x+(b.x+.5*b.w)*r.width/960,r.y+(b.y+.5*b.h)*r.height/540]
    },i);
    await page.touchscreen.tap(x,y);await step(d)
 };
 await press('e',.68);
 const view=()=>ev(()=>{
   const {v,c,ui}=review,m=c.tale.modal,r=m?.race;
   return [ui.mode,m?.asking===true,r?.first,m?.raced,m?.solved===true,!!v.scene.getObjectByName('도윤과 나뭇잎 경주')?.visible]
 });
 const still=()=>ev(()=>{
    const {s,c}=review;
    return [s.shots,s.ammo,c.hero.x,c.hero.y,s.yaw,s.pitch,c.now,c.tale.current.id,c.tale.q.read.join('/'),c.frontier.permit]
 });
 const before=await still();
 await press('f',.61);await press('Escape');
 assert.deepEqual(await view(),['panel',true,undefined,undefined,false,false]);
 assert.deepEqual(await still(),before);
 await tap(-71,.95);await tap(-73,.16);
 assert.deepEqual(await view(),['panel',true,1,undefined,false,true]);
 const trace=async first=>ev(first=>{
    const {s,v,e,c,step}=review,m=c.tale.modal;
    const site=v.scene.getObjectByName('도윤과 나뭇잎 경주');
    const leaves=['도윤의 버들잎','내 단풍잎'].map(n=>site.getObjectByName(n));
    const saved=v.paint;
    const contacts=[],seen=[];
    try{
       v.paint=t=>{v.uniforms.clock.value=t};
       let tick=0;
       while(m.race&&tick++<144){
         step(1/24);
         if(!m.race)break;
         for(let k=0;k<2;k++){
           const pt=leaves[k].position,a=pt.clone().project(e);
           if(![a.x,a.y,a.z].every(Number.isFinite)||Math.abs(a.x)>.86||Math.abs(a.y)>.91||a.z>1)throw Error('lost track '+k+'/'+tick+' '+a.toArray());
           if(!m.race.wet[k])continue;
           if(!seen[k]){
              if(pt.y>.025||pt.y<.002)throw Error('contact at '+pt.y);
              contacts.push([k,tick]);seen[k]=true
           }
           if(!Marsh.wet(pt.x*8,pt.z*8))throw Error('on land')
         }
       }
       if(contacts.length!==2||contacts[0][0]!==first||contacts[1][1]-contacts[0][1]<9)throw Error('wrong order '+JSON.stringify(contacts));
       return [m.raced,contacts,s.shots]
    }finally{v.paint=saved}
 },first);
 const red=await trace(1);assert.equal(red[0],'maple');await step(.064);
 await press('f',.66);await press('q',.16);
 const yellow=await trace(0);assert.equal(yellow[0],'willow');await step(.064);
 assert.deepEqual(await still(),before);
 await press('2');assert(await ev(()=>review.c.tale.modal.wrong&&!review.c.tale.q.leafRace));
 await press('1');assert.deepEqual(await view(),['panel',false,undefined,'willow',true,false]);
 await press('e');await step(.18);
 const after=await ev(()=>{
    const {c,s,v}=review;
    Expedition.save(c);
    const q=Expedition.read().frontier.story;
    return [c.tale.current.id,q.leafRace,q.read.filter(x=>x==='reedbed').length,s.shots,
       v.scene.getObjectByName('도윤과 나뭇잎 경주').visible,v.gpu.getContext().getError()]
 });
 assert.deepEqual(after,['burr','willow',1,before[0],false,0]);
 console.log('나뭇잎 경주 · 손에서 물까지, 두 순서, 재시도와 저장, 사냥 시계 보존',red,yellow,after)
}
