const assert=require('node:assert/strict');

// Four hooves must remain loaded while a steady muzzle makes contact
// with the water. Test medium and extreme builds in the same locations.
module.exports=async function firstCoats({ev,key,step}){
 await ev(()=>{TrailPlan.newSeed=()=>917});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.12);
 const result=await ev(()=>{
   const {c,e,game}=review,m=game.animals,p=c.slopeProbe;
   const {max,abs,hypot}=Math;
   const check=(ok,why)=>{if(!ok)throw Error(why)};
   const cases=[
     ['deer',14.849,-155.493],['reindeer',118.445,-393.496],
     ['waterdeer',-299.595,-46.14],['ibex',263.789,-427.741],
     ['moose',59.24,-437.484],['mouflon',-309.128,-309.607],
     ['ibex',445.326,-249.748],['moose',64.443,-345.345]
   ];
   c.runSeed=917;c.frontier.permit=7;c.roaming.settle();c.bodies=[];
   let tests=0,largestGap=0,slip=0,contacts=0,revised=0,total=0;
   m.onForage=()=>{};
   const lip=e.position.clone();
   for(const [kind,x,z] of cases)for(const scale of [.648,.748,.832,.94,1,1.15]){
     const young=scale<.85,name=kind+' '+scale;
     const h={kind,uid:'sip'+tests,id:4401,alive:true,x:x*8,y:z*8,face:1,scale,bare:young,young,
       flight:0,phase:.413,warning:0,state:'idle',activity:'rest'};
     const near={x:h.x,y:h.y},anchor={...near};
     e.position.set(x,1.6,z+3);Object.assign(c.hero,{x:near.x,y:near.y+24});
     const safe=(a,x,y)=>Ecology.terrain(a.kind,x,y);
     const goal=c.drinkingStop(h,near,safe,()=>true,()=>false);
     check(goal&&safe(h,goal.x,goal.y)&&Ecology.dist(goal,anchor)<=9.69,'unreachable '+name);
     check(!Ecology.dist(near,anchor)&&!Ecology.dist(h,anchor),'moved before walking');
     if(goal!==near){
       revised++;
       check(!c.drinkingStop(h,near,safe,()=>false,()=>false),'blocked route accepted');
       check(!c.drinkingStop(h,near,safe,()=>true,()=>true),'occupied bank accepted')
     }
     let sips=0,drops=0;
     m.onSip=(x,z,index)=>{
       check(index===sips&&p.floorY(x,z)<=0&&p.height(x,z)<=0&&p.bank(x,z)<0,'dry or duplicated sip '+name);
       sips++
     };
     m.onDrop=(x,y)=>{check(y>.049&&h.state==='alert','detached too soon');drops++};
     c.marks=[h];h.x=goal.x;h.y=goal.y;m.update(0);
     const d=m.ridgeStag(h),get=name=>d.rig.getObjectByName(name);
     const trunk=get('Copper_Pelt');
     check(d.soles.length===4&&d.body.includes(trunk),'bad rig');
     check(!!d.rig.userData.young===young,'age');
     if(young){
       check(!get('Fang_L')&&!get('Tuft')&&!get('Antler_L'),'adult features on calf');
       check(get('Kohl_L').scale.y>1&&get('Flag').scale.z<.9,'young eyes or tail')
     }else if(kind!=='waterdeer')check(get('Antler_L').visible,'adult antler');
     h.state='graze';h.activity='drink';
     const fps=[15,24,30,60,24,30][tests%6];
     let last,measured=0;
     for(let i=0;i<7*fps;i++){
       m.update(1/fps);
       if(d.rig.userData.bend?.bend!==1)continue;
       const spots=d.soles.map(f=>f.pad.clone().applyMatrix4(f.mesh.matrixWorld));
       for(const [j,u] of spots.entries()){
          const floor=max(0,p.height(u.x,u.z));
          if(last)slip=max(slip,u.distanceTo(last[j]));
          largestGap=max(largestGap,abs(u.y-floor));contacts++
       }
       last=spots;measured++
     }
     lip.set(0,-5.84,13.17).applyMatrix4(d.mouth.matrixWorld);
     check(measured>fps&&lip.y>-.015&&lip.y<.021&&sips>=3&&sips<=9,'mouth gap '+[name,measured,lip.y,sips]);
     total+=sips;
     h.state='alert';h.activity='alert';
     for(let i=0;i<fps;i++)m.update(1/fps);
     check(drops===2&&hypot(h.x-goal.x,h.y-goal.y)===0,'lost stance '+name);
     const body={uid:h.uid,kind,x:h.x,y:h.y,scale,bare:h.bare,fall:1,face:h.face};
     c.marks=[];c.bodies=[body];m.update(.07);
     check(m.ridgeStag(body)===d&&d.dead,'identity on landing');
     c.bodies=[];m.update(.1);
     c.bodies=[body];m.update(0);
     check(m.ridgeStag(body).rig.getObjectByName('Copper_Pelt').geometry===trunk.geometry,'reloaded coat');
     c.bodies=[];tests++
   }
   return {tests,contacts,revised,total,largestGap,slip}
 });
 assert.equal(result.tests,48);
 assert(result.revised>0&&result.contacts>21000&&result.largestGap<.009&&result.slip<.001);
 console.log('여섯 종의 어린 개체와 성체 · 물가 선택, 발바닥, 입, 물방울',result)
};
