import {swimLanes} from './swan-lanes.mjs';
import {min,max,abs,hypot,angle,atan2,clamp,cos,sin,smooth,mix,PI} from './land.mjs';

const space=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const motion=a=>a.state==='fly'&&a.goal?.sail;
const sailId=10040;
const poses=new WeakMap();
export function swanActivity(a){
 const state=poses.get(a);
 if(!state)return;
 const run=motion(a);
 if(run)return run.out&&run.age<1.32?'물을 차는 중':run.duration-run.age<.61?'내려앉는 중':'날아가는 중';
 if(state.headCall>.1)return '무리를 부르는 중';
 if(state.display>.76)return '두 날개를 펼침';
 if(state.display>.1)return '날개를 드는 중'
}
// The two circles are the original 2D binocular rim in 960 by 540
// coordinates. The photo shutter records the rectangular sensor.
export function insideGlass(lens,x,y){
 if(!lens||lens.photo)return true;
 const u=abs(x-.5)*960,w=(y-.5)*540;
 return lens.glass?hypot(u-91,w)<204:hypot(u,w)<216
}

// A normal resident keeps its original ID, scale and hunting hitbox.
// Use the same goal, time, flight and world coordinates that roaming
// snapshots and the other creatures see, including mid-flight saves.
function begin(a,p,out,lane,now,leave){
 const length=space(a,p),x=a.x,y=a.y;
 if(length<.05)return;
 const dx=(p.x-x)/length,dy=(p.y-y)/length;
 const speed=out?76:93,run=out?1.68:.45;
 const duration=length/speed+.5*(run+.84);
 const peak=out?min(53,length*.235):min(154,length*.49);
 const sail={x,y,dx,dy,out,lane,run,age:0,duration,length,peak};
 a.goal={x:p.x,y:p.y,sail};a.state='fly';a.flight=0;
 a.vx=dx;a.vy=dy;a.activity='travel';a.velocity=speed;a.pause=0;
 a.time=a.routeTime=duration;a.nextTask='rest';
 if(out)leave(a,x,y,dx,dy,now,'feather')
}
export function path(s,t){
 const {duration,length,run}=s;
 // The integral of a constant acceleration, cruise and short braking
 // phase. Legs still touch the lake for the first six metres.
 const u=clamp(t,0,duration);
 const end=duration-u,brake=.84;
 const m=u<run?.5*u*u/run:u-.5*run-max(0,brake-end)**2/(2*brake);
 const r=length*clamp(m/(duration-.5*(run+brake)));
 const rise=s.out?smooth(1.271,min(run+1.36,duration*.8),u):smooth(0,min(2.04,duration*.4),u);
 const sink=smooth(.04,min(1.98,duration*.44),end);
 return {x:s.x+s.dx*r,y:s.y+s.dy*r,h:s.peak*rise*sink,air:rise*sink}
}
// Normal flight clears the water immediately. A heavy swan opens its
// wings while feet still meet the water in six alternating strides.
export function splashFeet(d,dt,touch){
 const s=d.rig.userData.shoreRun;
 if(!s){d.kicker=null;return}
 const age=s.age,first=d.kicker!==s;
 if(first){d.kicker=s;d.sailAt=0}
 const before=d.sailAt;d.sailAt=age;
 if(!touch||dt>.25||!dt||age-before>.28)return;
 if(s.out){
   for(let i=0;i<6;i++){
     const at=.294+i*.192;
     if(!(before<at&&age>=at))continue;
     const pad=d.feet[i%2];
     const toe=pad.pad.clone().applyMatrix4(pad.mesh.matrixWorld);
     // The frame may straddle a contact. Subtract the distance travelled
     // since toe-off instead of moving the splash to the next footprint.
     const p=path(s,at),x=toe.x+(p.x-d.a.x)/8,z=toe.z+(p.y-d.a.y)/8;
     if(Marsh.wet(x*8,z*8))touch(x,z,.61+.17*i/5,s.dx,s.dy)
   }
 }
 if(before<s.duration-.24&&age>=s.duration-.24){
   const p=path(s,s.duration-.24);
   touch(p.x/8,p.y/8,.83,s.dx,s.dy)
 }
}
// Rise out of the normal swimming draft as the webs push against
// the surface. The bird rides each alternating step, then tucks the
// feet and settles into its original draft at the far end.
export function skipHeight(d,t){
 const a=d.a,run=motion(a);
 if(!run)return;
 const wet=run.out?1-smooth(.012,.284,run.age)*smooth(.012,.362,a.time):
   max(smooth(.359,.012,run.age),smooth(.342,.012,a.time));
 const stride=sin(PI*(run.age-.294)/.192);
 const bob=run.out?smooth(.012,.284,run.age)*smooth(1.669,1.266,run.age)*(.021*stride*stride-.012):0;
 d.depth=8.2*wet;
 return wet*(.008*sin(3.8*t)-8.2*d.k)+bob
}
function fly(a,dt,now,halt,leave){
 const s=motion(a);
 s.age=min(s.duration,s.age+dt);
 a.time=s.duration-s.age;
 const p=path(s,s.age);
 a.x=p.x;a.y=p.y;a.flight=p.h;
 if(abs(s.dx)>.04)a.face=Math.sign(s.dx);
 if(s.age>=s.duration){
   a.x=a.goal.x;a.y=a.goal.y;
   if(s.out)leave(a,a.x,a.y,s.dx,s.dy,now,'feather');
   halt(a,'rest',s.out?3:12)
 }
 return true
}
export function sails(c,v){
 const q=Contracts.jobs[40];
 let row,party,who,idle,started,settled;
 const role=a=>party?.find(r=>r.bird===a);
 function gather(){
   const active=c.frontier?.permit>=4&&Requests.ongoing(c,q);
   if(!active||!active.home||active.movedOn){
     row=party=who=null;return
   }
   const bird=c.roaming?.animal(sailId);
   if(!bird||!bird.alive){party=null;return}
   if(row===active&&who===bird)return;
   row=active;who=bird;settled=0;
   idle=Number.isFinite(row.sailTime)?clamp(row.sailTime,0,12.31):0;
   started=idle>0;
   const flock=swimLanes(active);
   if(!flock||!flock.lanes.length){party=null;return}
   const others=c.marks.filter(a=>a.kind==='swan'&&a.alive&&a.id<10000&&!a.coat&&!a.storyAnimal);
   if(!others.length){party=null;return}
   party=[{bird,p:flock.rest,index:-1}];
   for(const [index,lane] of flock.lanes.entries()){
     if(!others.length)break;
     const saved=active.sailing?.[index];
     others.sort((a,b)=>space(a,lane.p)-space(b,lane.p));
     const chosen=others.find(a=>a.id===saved)||others[0];
     others.splice(others.indexOf(chosen),1);
     party.push({...lane,bird:chosen,index})
   }
   active.sailing=party.slice(1).map(o=>o.bird.id);
   for(const r of party){
     r.ready=space(r.p,r.bird)<.31;
     r.done=r.index>=0&&!!(active.flew&(1<<r.index));
     r.called=started&&idle>(r.index<0?2.22:r.index===1?.797:.21)
   }
 }
 function update(dt){
   gather();
   if(!party||!dt||c.paused||c.book?.opened||c.tale?.modal||c.journey.busy||!Requests.able(c,q)||c.weather.rain>=.5)return;
   for(const r of party)if(!r.bird.alive||r.bird.warning>0||space(r.bird,r.p)>.31)r.ready=false;
   const dx=who.x-c.hero.x,dy=who.y-c.hero.y;
   const heading=atan2(dx,-dy);
   const watching=Requests.confirm(row)&&hypot(dx,dy)<302&&abs(angle(heading+v.eye.rotation.y))<.868;
   if(!started){
     if(!watching||who.warning>0)return;
     settled+=dt;
     const ready=party.slice(1).some(r=>r.ready&&r.bird.alive);
     if(!ready||!party[0].ready)return;
     if(settled<1.066||settled<2.4&&party.some(r=>!r.ready&&r.bird.alive))return;
     started=true
   }
   idle+=dt;row.sailTime=idle;
   if(idle>12.3){row.movedOn=true;party=null}
 }
 c.followSails=(a,dt,live,now,leave,halt,headFor,good)=>{
   if(motion(a))return fly(a,dt,now,halt,leave);
   if(!party||a.state==='fly'||a.activity==='flee'||a.warning>0||!Requests.able(c,q)||c.weather.rain>=.5)return false;
   const r=role(a);
   if(!r||r.done||!good(a,r.p.x,r.p.y))return false;
   if(!live&&dt<1)return false;
   const target=r.index<0;
   if(space(r.p,a)>.3){
     r.ready=false;
     if(started||a.direct||a.activity==='alert')return false;
     const far=space(r.p,a)>43;
     if(!far){
       if(!a.goal||space(a.goal,r.p)>.1)headFor(a,r.p,'walk',7.41,'rest');
       return false
     }
     if(target&&Requests.confirm(row)&&space(a,c.hero)<190)return false;
     begin(a,r.p,false,r.index,now,leave);return true
   }
   r.ready=true;
   // A noisy approach still goes through notice() and normal escape.
   // No bird is made invulnerable or hidden for the observation.
   if(!target&&started&&idle>=1.074+r.index*.817){
     r.done=true;row.flew=(row.flew||0)|(1<<r.index);
     begin(a,r.end,true,r.index,now,leave);return true
   }
   if(!a.goal||a.state==='walk'){
     halt(a,'rest',1.23);return true
   }
   return false
 };
 function pose(a,d,dt){
   const s=motion(a),r=role(a),lead=r?.index<0;
   const h=d.rig.userData;
   poses.set(a,h);h.shoreRun=s||null;h.headCall=0;
   if(!r||r.done||a.warning>0||a.state==='fly'||!r.ready)return;
   if(!lead||!started&&settled<2.44||started&&idle<2.58)h.morning=false;
   else if(started&&idle<3.3)h.delay=0;
   if(r.end){
     const angleTo=atan2(r.end.dx,r.end.dy);
     const yaw=d.yaw+clamp(angle(angleTo-d.yaw),-1.65*dt,1.65*dt);
     d.yaw=yaw;d.rig.rotation.y=yaw
   }
   if(!started)return;
   const t=idle-(lead?2.117:r.index===1?.693:.106);
   if(t>=0&&t<.58){
     h.headCall=smooth(0,.167,t)*smooth(.568,.251,t);
     if(!r.called&&t>.104){
       r.called=true;
       MarshAudio.grove?.(lead?'lonelySwan':'swanUp',a.x/8,a.y/8,1)
     }
   }
 }
 return {update,pose,get party(){return party},get time(){return idle}}
}

// The photograph can show a whole wing only when the outer primaries
// are within its crop. Check depth after drawing the lake and reeds.
export function visible(p,v,bounds,margin,near){
 const {u,r,crop}=bounds;
 const d=-p.clone().applyMatrix4(v.eye.matrixWorldInverse).z;
 p.project(v.eye);
 const x=.5+p.x*.5,y=.5-.5*p.y;
 return insideGlass(bounds.lens,x,y)&&p.z>0&&p.z<1&&x>u+margin*crop&&x<u+(1-margin)*crop&&y>r+margin*crop&&y<r+(1-margin)*crop&&
    v.covered(x,1-y,.034*crop,.052*crop,d-near,false)<.44
}
export function wingsVisible(rig,v,bounds){
 if(!rig||!(rig.userData.display>.76))return false;
 if(!bounds)return true;
 const a=rig.position.clone(),b=a.clone();
 rig.getObjectByName('Wrist-1').localToWorld(a.set(-16,0,-1));
 rig.getObjectByName('Wrist1').localToWorld(b.set(16,0,-1));
 return visible(a,v,bounds,.019,.234)&&visible(b,v,bounds,.019,.234)&&
   hypot(a.x-b.x,a.y-b.y)>.17*bounds.crop
}
export function companionInFrame(c,v,b){
 const party=Requests.owner(c,b)?.sailing;
 if(!party?.length)return false;
 for(const id of party){
   const flyer=c.roaming.animal(id);
   const s=flyer?.alive&&motion(flyer);
   if(!s?.out||s.age<.298||s.age>s.duration-.42)continue;
   const rig=v.scene.children.find(o=>o.name==='swan'&&o.userData.subject===flyer.uid);
   if(!rig)continue;
   const p=rig.localToWorld(rig.position.clone().set(0,12,0));
   if(visible(p,v,{u:0,r:0,crop:1,lens:c.lens},.083,.43))return true
 }
 return false
}
