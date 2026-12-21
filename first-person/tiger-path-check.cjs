const assert=require('node:assert/strict');
// Keep the original five landmarks and stride accumulation in the tests.
// Only the start of each patrol and the charge setup are staged here.
module.exports=async function tiger({ev,key,step}){
 await ev(()=>{TrailPlan.newSeed=()=>917;review.start(true)});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.128);
 const response=await ev(()=>{
 const {c,game,step}=review;
 const t=c.tale;
 Object.assign(t.q,{chapter:7,index:2,guide:true,closed:false,visits:[2,3,4],marks:[]});
 c.frontier.permit=7;c.roaming.settle();t.cat.bind();
 const a=t.cat.actor,x=427.625,z=-34.375;
 const test=(offset,cover,run=true)=>{
    const bank=z+offset;
    Object.assign(c.hero,{x:(x+1.06)*8,y:bank*8,moving:false,sneak:true,running:false});
    game.reset();Object.assign(c.frontier,{health:100,bleed:0,injury:0});
    c.home=false;c.journey.shelter=null;c.peril.grace=0;c.threat=null;
    Object.assign(a,{x:(x-4.98)*8,y:bank*8,wait:0,alert:1,mode:'snarl',state:'snarl',time:.01,spot:0,vx:0,vy:0,face:1});
    Threats.begin(c,.01);
    const status=[!!Threats.safe(c),!!c.peril.safe,!c.grovePaths.sight(a,c.hero),!c.grovePaths.clear(a,c.hero.x,c.hero.y)];
    let elapsed=0;
    if(run)for(;elapsed<84;elapsed++){t.cat.step(1/60,1/60);if(a.mode==='escape')break}
    const hp=c.frontier.health;
    return [offset,cover,status,elapsed,a.mode,a.x/8-x,a.y/8-bank,hp]
 };
 const data=[test(0,true)];
 for(const k of [2.1,-2.1,3.5,-3.5,5,-5]){
   const free=test(k,false,false);
   if(!free[2][3]&&!free[2][0]){data.push(test(k,false));break}
 }
 return data
});
 assert.equal(response.length,2);
 const [covered,open]=response;
 assert.deepEqual(covered[2],[false,false,true,true]);
 assert(covered[5]<-.676&&covered[7]===100&&covered[4]==='escape','trunk failed');
 assert.deepEqual(open[2],[false,false,false,false]);
 assert(open[7]<100&&open[4]==='escape','open path');
 console.log('반달귀 돌진 후 체력',covered[7],open[7]);
 const out=await ev(()=>{
 const {c,step}=review;
 const old=MarshAudio.setEnvironment;let land;
 MarshAudio.setEnvironment=(a,b,g,t)=>{if(g)land=g;old(a,b,g,t)};
 step(.08);
 MarshAudio.setEnvironment=old;
 const stats=[],bins=[],tracks=[],fails=[];
 let blocked=0,paths=0,steps=0,overlaps=0,buried=0,inside=0,stuck=0;
 for(const seed of [917,714,132,211,500,18,228,570,1207,392,1217,98,...Array.from({length:108},(_,i)=>100001+i*3027)]){
    c.runSeed=seed;delete c.frontier.story;c.marks=c.marks.filter(a=>!a.storyAnimal);c.tale=Tale.create(c,c.tale.events,false);
    const t=c.tale,q=t.q;
    Object.assign(q,{chapter:7,index:1,visits:[],closed:false,guide:true});
    c.frontier.permit=7;t.cat.bind();
    const sites=t.cat.sites(),a=t.cat.actor;
    for(const s of sites){
       land.treesNear(s.x/8,s.y/8,2,bins);
       if(bins.some(o=>Math.hypot(o.x-s.x/8,o.z-s.y/8)<o.r+.48))buried++
    }
    let touched=0;
    for(const start of sites)for(const finish of sites){
       if(start===finish)continue;
       Object.assign(a,{x:start.x,y:start.y,stride:0,wait:0,spot:finish.id,mode:'patrol'});
       if(!c.grovePaths.clear(a,a.x,a.y)){const entry=c.grovePaths.landing({...a,storyAnimal:false},a,()=>true);a.x=entry.x;a.y=entry.y}paths++;
       if(!c.grovePaths.clear(a,finish.x,finish.y))blocked++;
       const initial=Math.hypot(a.x-finish.x,a.y-finish.y),uid=a.uid;
       let length=0;
       let resting=false,near=100,hit;
       for(let i=0;i<195;i++){
         const lastX=a.x,lastY=a.y;
         t.cat.pass(.33);steps++;
         const d=Math.hypot(a.x-lastX,a.y-lastY);
         if(d>22*.33+.00001||a.uid!==uid)throw Error('patrol speed or identity');
         length+=d;
         const x=a.x/8,z=a.y/8;
         land.treesNear(x,z,2,bins);
         for(const o of bins){
            const d=Math.hypot(x-o.x,z-o.z)-o.r;
            if(d<0)inside++;
            if(d<.479)overlaps++;
            if(d<near){near=d;hit=[o.x,o.z,o.r]}
         }
         if(a.wait>0){
            if(Math.hypot(a.x-finish.x,a.y-finish.y)<10)resting=true;
            break
         }
       }
       if(length+10<initial)throw Error('patrol stopped early');
       if(!resting){stuck++;if(fails.length<5)fails.push([seed,start.id,finish.id,a.x,a.y])}
       if(near<.479)touched++;
       if(near<.08&&tracks.length<4)tracks.push([seed,start.id,finish.id,start.x,start.y,finish.x,finish.y,hit,near])
    }
    if(touched)stats.push([seed,touched])
 }
 return {paths,blocked,steps,overlaps,inside,buried,stuck,stats,tracks,fails}
});
 assert.equal(out.paths,2400);assert(out.blocked>0);
 assert(!out.inside&&!out.overlaps&&!out.stuck,JSON.stringify(out));
 console.log('범바위 늪 · 활동지 120세트',out)
}
