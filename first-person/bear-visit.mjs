import {V,vox} from '../art/hunter/voxel.mjs';
import {hypot,sin,cos,atan2,abs,max,min,clamp,smooth,angle,mix,damp,PI} from './land.mjs';
import {hiveSite,hiveBox} from './maple-hive.mjs';
import {insideGlass} from './lake-sails.mjs';

const gap=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const disturbed=a=>a.warning>0||!a.alive||a.pursuit||a.retreat?.length||
 ['run','snarl','alert','charge'].includes(a.state)||a.activity==='flee';

export function bearVisit(c,v){
 const q=Contracts.jobs[63];
 let ticket,source,site,box,actor,trip,delay=0;
 function clear(){
   box?.dispose();box=null;trip=null;actor=null;delay=0
 }
 function update(dt){
   const active=c.frontier&&Requests.ongoing(c,q);
   const row=active||c.frontier?.log.find(o=>o.id===q.id&&o.survey?.sighting?.incoming);
   if(row!==source){
     clear();ticket=active;source=row;site=null
   }
   if(!row?.home||c.tutorial)return;
   const range=gap(c.hero,row.home)/8;
   if(range>94){
     if(box)clear();
     return
   }
   if(!box&&range<84){
     if(site===null)site=hiveSite(row);
     if(site)box=hiveBox(v,site,!active)
   }
   if(!box)return;
   const b=active&&c.roaming.present(active.target);
   if(actor!==b){
      actor=b;trip=null;
      if(b){
        // Leave the actual forelegs room to land on the shelf. A larger
        // animal stops earlier on exactly the same approach line.
        const back=17*.042*((b.scale||1)-1);
        site.goal={x:8*(site.x-site.dx*back),y:8*(site.z-site.dz*back)}
      }
   }
   if(!b||disturbed(b)||!Requests.able(c,q)||!Requests.confirm(active)){
      if(trip)delay=c.now+4.77;
      trip=null
   }
   box.swarm(c.now,trip?.sniff,c.weather,c.phase/c.dayLength);
 }
 // Solid in both directions, with an escape for an animal already in the
 // footprint of the hive on a resumed journey.
 c.hiveBlocked=(a,x,y)=>{
   if(!box||abs(x/8-site.x)>5||abs(y/8-site.z)>5)return false;
   const extra=a.kind==='bear'?.52*(a.scale||1):a.meta?.bird?.12:.318;
   for(const wall of box.solids){
     const d=(x/8-wall.x)**2+(y/8-wall.z)**2;
     if(d<(wall.r+extra)**2&&(!Number.isFinite(a.x)||d<=(a.x/8-wall.x)**2+(a.y/8-wall.z)**2))return true
   }
   return false
 };
 c.followHoney=(a,dt,walk,halt,good)=>{
   if(!ticket||!box||a!==actor||!Requests.able(c,q)||!Requests.confirm(ticket)||disturbed(a)||dt>.32)return false;
   if(!trip){
     if(ticket.sighting?.honey&&ticket.sighting.incoming||c.now<delay||gap(c.hero,a)>315||gap(a,site.gate)>228||
        !good(a,site.gate.x,site.gate.y)||!good(a,site.goal.x,site.goal.y))return false;
     trip={gate:0,legs:0,sniff:null}
   }
   const r=trip;
   const dest=r.legs?site.goal:site.gate;
   const distance=gap(a,dest);
   if(a.goal===dest&&distance>.015){
      if(r.legs)a.breath=1.95;
      return false
   }
   if(r.aim===dest&&distance>.15){
      // A crowd, slope or a threat interrupted the approach.
      trip=null;delay=c.now+5.3;return false
   }
   if(distance>.15){
      if(!good(a,dest.x,dest.y)){trip=null;return false}
      const pace=clamp(a.pace,8.93,11.41)*(r.legs?.882:1);
      walk(a,dest,'walk',pace,'rest');r.aim=dest;
      return false
   }
   if(!r.legs){
      if((r.gate+=dt)>.91)r.legs=1;
      halt(a,'rest',.8);return true
   }
   r.sniff=(r.sniff??0)+dt;
   halt(a,'rest',1.175);
   if(r.sniff>8.79){
      trip=null;delay=c.now+16
   }
   return true
 };
 function info(){return {ticket,source,site,box,actor,trip}}
 function approach(a){
   return a===actor&&trip&&box&&!disturbed(a)&&Requests.able(c,q)&&Requests.confirm(ticket)?trip:null
 }
 return {update,approach,info,get site(){return site}}
}

let pink;
function joinTongue(head){
 if(!pink){
    vox(head,'꿀을 핥는 혀',0,0,0,.33).b(-2,-1,-2,2,1,2,'ad4844').b(-1,0,-2,1,1,2,'da7568').build();
    pink=head.getObjectByName('꿀을 핥는 혀');head.remove(pink)
 }
 return Array.from({length:5},()=>{const o=pink.clone();o.visible=false;head.add(o);return o})
}
function joints(d){
 const head=d.mouth,rig=d.rig;
 return {head,tongue:joinTongue(head),spine:rig.getObjectByName('Spine'),jaw:head.getObjectByName('Jaw'),
    ears:[head.getObjectByName('Ear1'),head.getObjectByName('Ear-1')],
    legs:[-1,1].map(side=>{
       const hip=rig.getObjectByName('Hip'+side+'/1'),foot=hip.getObjectByName('Foot');
       return {hip,foot,paw:foot.getObjectByName('Paw')}
    }),nose:V(),toe:V(),p:V(),blend:0,last:0}
}
// Keep the claws horizontal as the wrist comes down on the ledge.
// Solve the two actual articulated segments, then counter-rotate the pad.
function touch(r,d,u,k){
 const {hip,foot,paw}=r.leg;
 const sign=smooth(1.28,2.328,u)*smooth(4.588,3.49,u);
 if(sign<=0)return;
 const slide=smooth(2.49,2.86,u)*smooth(3.546,3.042,u);
 const reach=smooth(1.39,2.09,u)*smooth(4.48,3.72,u);
 const lift=smooth(1.28,1.858,u)*smooth(4.58,3.987,u);
 const drop=smooth(1.861,2.338,u)*smooth(3.841,3.355,u);
 const {site}=r,along=(d.rig.position.x-site.x)*site.dx+(d.rig.position.z-site.z)*site.dz;
 const x=((site.apron-.251-.079*slide-along)/d.k-(hip.position.z+6))*reach;
 const y=hip.position.y-1-(.561*lift-.114*drop-(d.rig.position.y-r.site.y)*drop)/d.k;
 const a=-Math.acos(clamp((x*x+y*y-121-49)/154,-1,1));
 const b=-atan2(x,y)+atan2(-7*sin(a),11+7*cos(a));
 const w=smooth(.02,.646,sign)*k;
 hip.rotation.x=mix(hip.rotation.x,b,w);
 hip.rotation.z*=1-w;
 foot.rotation.x=mix(foot.rotation.x,a,w);
 paw.rotation.x=mix(paw.rotation.x,-b-a,w);
 r.ledge=u>=2.34&&u<=3.35&&lift>.99&&k>.988;
 r.scrape=slide
}
const arc=(a,b,c,d,t)=>smooth(a,b,t)*smooth(d,c,t);
export function atHive(d,visit,dt){
 const trip=!d.dead&&visit.approach(d.a);
 if(!trip&&!d.hive)return;
 const r=d.hive??=joints(d),{spine,head,ears}=r;
 if(d.rig.userData.reared>0){r.blend=0;r.ledge=r.tasting=false;for(const o of r.tongue)o.visible=false;return}
 head.position.z=21;
 for(const o of r.tongue)o.visible=false;
 if(trip&&trip!==r.trip){
   const {site,ticket}=visit.info(),p=ticket.sites.at(-1);
   r.leg=r.legs[Number((p.x/8-site.x)*site.dz-(p.y/8-site.z)*site.dx>0)];
   r.side=r.leg===r.legs[0]?-1:1;
   r.site=site;r.trip=trip;r.last=0;r.time=0;r.blend=0
 }
 const at=trip&&trip.sniff!=null;
 r.ledge=false;r.tasting=false;
 r.blend=d.dead?0:damp(r.blend,at?1:0,at?9:17,dt);
 const k=r.blend;
 if(k<.001)return;
 const u=r.time=at?trip.sniff:r.time,side=r.side;
 const sniff=arc(.037,.641,1.07,1.329,u)+.63*arc(1.13,1.312,1.492,1.76,u);
 const taste=arc(1.51,2.364,3.25,3.62,u);
 const blink=arc(3.225,3.685,4.36,6.078,u);
 const shake=arc(3.68,3.98,4.372,5.282,u);
 const listen=arc(4.43,5.21,6.29,7.216,u);
 const check=arc(6.24,6.917,7.411,8.29,u);
 const inhale=.82*sniff+.57*check;
 const twist=sin((u-3.716)*18.411)*shake;
 const h=arc(.0,.381,8.239,8.767,u)*k;
 const lean=smooth(1.17,1.73,u)*smooth(4.448,3.78,u);
 spine.rotation.x=mix(spine.rotation.x,.028*inhale-.055*blink+.038*taste,h);
 spine.rotation.z+=side*(.061*lean+.034*twist)*h;
 spine.position.y+=h*(.72*blink-.37*lean);
 head.rotation.x=mix(head.rotation.x,.005+.222*inhale+.178*taste-.251*blink+.086*twist-.116*listen,h);
 head.rotation.y=mix(head.rotation.y,side*(.071*sin(4.29*u)+.173*taste+.418*listen+.32*twist),h);
 head.rotation.z=mix(head.rotation.z,-.135*side*taste+.37*twist,h);
 head.position.y+=h*(.658-.66*taste+.518*inhale+1.16*blink);
 head.position.z-=h*(1.39+17*(1-.042/d.k)+.32*taste-.54*inhale+2.86*blink+1.18*listen);
 r.jaw.rotation.x+=h*(taste*(.116+.066*sin(u*17))+.159*blink);
 for(let i=0;i<2;i++){
    const ear=ears[i];
    ear.rotation.x-=h*(.71*shake+.4*listen*(i?1:.33));
    ear.rotation.z+=h*.22*shake*sin(u*18.41-i*1.426)
 }
 touch(r,d,u,h);
 if(!at)return;
 const lick=max(arc(1.941,2.228,2.331,2.535,u),arc(2.453,2.698,2.836,2.997,u),arc(2.941,3.154,3.234,3.431,u));
 r.stroke=lick;
 if(lick>.032){
    const {dx,dz,x,z,y,apron}=r.site;
    const point=head.localToWorld(r.nose.set(0,-4.18,12.61));
    const at=clamp((point.x-x)*dz-(point.z-z)*dx,-.308,.096);
    const target=r.p.set(x+dx*(apron-.089)+dz*at,y+.612,z+dz*(apron-.089)-dx*at);
    head.worldToLocal(target);
    for(const [j,o] of r.tongue.entries()){
       const f=lick*(j+.49)/5;
       o.position.set(0,-4.18,12.61).lerp(target,f);
       o.position.y-=.87*sin(PI*f);
       o.visible=true
    }
 }
 r.tasting=taste>.71&&k>.98;
 const site=r.site;
 for(const [when,id,gain] of [[.59,'huffHoney',.83],[2.311,'combTap',.97],[2.86,'hiveBuzz',.92],[3.847,'huffHoney',1.08],[6.93,'bee',.56]]){
   if(r.last<when&&u>=when&&u-when<.291)MarshAudio.grove(id,site.cx,site.cz,gain)
 }
 r.last=u
}

// A glimpse of a resting bear never reveals an arrival bearing. Only
// compare consecutive clear observations of the straight inbound leg.
export function honeyFrame(visit,d,v,lens,view){
 const a=d?.a,r=a&&visit.approach(a);
 if(!r||!view||view.cover>.248)return;
 const active=r.legs&&r.sniff===null&&a.state==='walk'&&a.goal===visit.site.goal;
 const close=r.sniff!==null&&d.hive?.ledge&&d.hive?.tasting;
 if(!active&&!close)return;
 const {x,y,z,dx,dz,apron}=visit.site;
 // Sample the visible face of the box. Using the centre of the wax
 // puts the snout itself ahead of the probe during a close side view.
 const eye=v.eye.position;
 const cross=(eye.x-x)*dz-(eye.z-z)*dx;
 const side=cross>0?1:-1;
 const pt=V(x+dx*(apron+.109)+dz*side*.59,y+.697,z+dz*(apron+.109)-dx*side*.59);
 const depth=-pt.clone().applyMatrix4(v.eye.matrixWorldInverse).z;
 pt.project(v.eye);
 const u=.5+.5*pt.x,h=.5-.5*pt.y;
 const seen=pt.z>0&&pt.z<1&&insideGlass(lens,u,h)&&v.covered(u,1-h,.024,.031,depth-.176,false)<.353;
 if(close&&seen){
   if(d.hive.side!==side||abs(cross)<.47*hypot(eye.x-x,eye.z-z))return;
   const toe=d.hive.leg.paw.localToWorld(V(0,-1,6));
   toe.x+=side*dz*.091;toe.z-=side*dx*.091;
   const dist=-toe.clone().applyMatrix4(v.eye.matrixWorldInverse).z;
   toe.project(v.eye);
   const i=.5+.5*toe.x,j=.5-.5*toe.y;
   if(!insideGlass(lens,i,j)||v.covered(i,1-j,.022,.038,dist-.169,false)>.34)return;
   const crop=min(.969,max(view.crop,2.31*abs(view.x-u),2.38*abs(view.y-h)));
   const left=clamp(.67*view.x+.33*u-.5*crop,0,1-crop);
   const top=clamp(view.y-.48*crop,0,1-crop);
   if(i<left||i>left+crop||j<top||j>top+crop||u<left||u>left+crop||h<top||h>top+crop)return;
   Object.assign(view,{crop,u:left,r:top});
   return 'paw'
 }
 if(active)return seen?'approach':'walk'
}
