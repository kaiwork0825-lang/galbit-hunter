// Drive the population, including the ordinary stride accumulator.
module.exports=async function trunks({ev,key,step}){
 await ev(()=>{TrailPlan.newSeed=()=>917;review.start(true)});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.1);
 const result=await ev(()=>{
   const {c,step}=review,env=MarshAudio.setEnvironment;
   let land;
   MarshAudio.setEnvironment=(a,b,g,t)=>{land=g;env(a,b,g,t)};
   step(.09);MarshAudio.setEnvironment=env;
   const {treesNear}=land,trees=[];
   const check=(ok,msg)=>{if(!ok)throw Error(msg)};
   const survey=()=>{c.frontier.permit=7;c.roaming.settle();c.peril.grace=800};
   survey();
   const x=397.625,z=-354.375;
   treesNear(x,z,.01,trees);
   check(trees.length===1,'pine fixture');const tree=trees[0];
   function path(dt,save){
     let a=c.marks.find(a=>a.kind==='reindeer');
     const end={x:(x+4.37)*8,y:(z+.198)*8},uid=a.uid;
     Object.assign(a,{x:(x-4.01)*8,y:(z+.22)*8,face:1,warning:0,suspicion:0,calm:60,pause:0,
       state:'walk',activity:'flee',goal:end,home:{x:x*8,y:z*8},nextTask:'rest',velocity:10.16,
       routeTime:7,time:16,breath:21,vx:1,vy:0,flight:0});
     Object.assign(c.hero,{x:x*8,y:(z+4.79)*8});
     const start=c.roaming.now;
     let travelled=0,gap=Infinity,restored=false;
     check(!c.grovePaths.clear(a,end.x,end.y),'charge through tree');
     while(a.goal&&c.roaming.now<start+9){
       const u=a.x,w=a.y;
       c.roaming.step(dt);
       const d=Math.hypot(a.x-u,a.y-w)/8;
       check(d<=dt*1.27+.0001,'jump '+d);
       travelled+=d;
       gap=Math.min(gap,Math.hypot(a.x/8-x,a.y/8-z)-tree.r);
       if(save&&!restored&&travelled>3.02){
         const b=JSON.parse(JSON.stringify(c.roaming.snapshot()));
         const p=[a.x,a.y];
         check(c.roaming.restore(b),'restore walk');
         a=c.marks.find(o=>o.uid===uid);
         check(a&&Math.hypot(a.x-p[0],a.y-p[1])<.003,'moving on load');
         restored=true
       }
     }
     check(save===restored,'no mid-step save');
     check(gap>.326&&travelled>8.422&&travelled<10.9&&Math.hypot(a.x-end.x,a.y-end.y)<.05,
       'blocked or missed route '+[gap,travelled,a.x-end.x,a.y-end.y]);
     return [gap,travelled,c.roaming.now-start].map(x=>+x.toFixed(3))
   }
   const legs=[path(1/60,false),path(.067,true),path(.14,false)];
   const seeds=[917,142,9,73208,1,46,3914,5829,41,12177,116,727037822];
   const failures=[];
   let census=0,checks=0,steps=0;
   function audit(tag,near=false){
     for(const a of c.marks){
       if(!a.alive||a.storyAnimal||a.state==='fly'||a.flight)continue;
       if(near&&Math.hypot(a.x-c.hero.x,a.y-c.hero.y)>352)continue;
       checks++;if(near)steps++;
       const u=a.x/8,w=a.y/8;
       treesNear(u,w,1.8,trees);
       for(const b of trees){
         const gap=Math.hypot(u-b.x,w-b.z)-b.r;
         if(gap<0&&failures.length<10)failures.push([tag,c.runSeed,a.kind,a.uid,u,w,+gap.toFixed(3)])
       }
     }
   }
   for(const n of seeds){
     TrailPlan.newSeed=()=>n;review.start(true);survey();
     check(c.runSeed===n&&!c.tutorial,'seed '+n);
     census+=c.marks.length;
     audit('first');
     for(const region of [1,2,5,6]){
       const a=c.marks.find(q=>q.alive&&q.area===region);
       check(a,'empty reserve '+region);
       Object.assign(c.hero,{x:a.x,y:a.y+38});
       for(let i=0;i<86;i++){
         c.roaming.step(.098);
         audit('walk',true)
       }
     }
     c.roaming.pass(1280,true);
     const snap=JSON.parse(JSON.stringify(c.roaming.snapshot()));
     audit('camp');
     check(c.roaming.restore(snap),'restore after camp');
     audit('load')
   }
   check(!failures.length,JSON.stringify(failures));
   return {legs,seeds:seeds.length,census,steps,checks}
 });
 console.log('Trunks, ground motion and rest',JSON.stringify(result))
};
