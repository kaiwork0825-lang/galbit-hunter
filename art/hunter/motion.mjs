// The game uses a fixed three-quarter field camera. Model coordinates are
// voxels relative to the point on the ground between the hunter's boots.
import {V,TAU,mix,sin,cos,max,min,abs} from './voxel.mjs';
import {reach} from './model.mjs';

const ease=(t,a=0,b=1)=>{
  const u=min(1,max(0,(t-a)/(b-a)));
  return u*u*(3-2*u);
};
const travel=[-6,-28,-53,-132,-191];
const sights=[-6,-50,-93,-137,-184];

// Frame counts are per direction. Cycles end immediately before the next
// copy of their first frame. One-shot actions include both endpoints.
export const clips={
  idle:    {n:27,dirs:5,gun:true},
  walk:    {n:16,dirs:5,gun:true,move:true},
  run:     {n:16,dirs:5,gun:true,move:true},
  low:     {n:18,dirs:5,gun:true,low:true},
  sneak:   {n:16,dirs:5,gun:true,low:true,move:true},
  raise:   {n:10,dirs:5,gun:true,aim:true,once:true},
  brace:   {n:10,dirs:5,gun:true,aim:true,once:true,low:true},
  rest:    {n:12,dirs:5},
  stroll:  {n:12,dirs:5,move:true},
  step:    {n:10,once:true},
  driver:  {n:1},
  door:    {n:12,once:true},
  sit:     {n:16},
  call:    {n:10,once:true},
  inspect: {n:28,once:true},
  lower:   {n:10,once:true},
  scrape:  {n:16},
  pocket:  {n:26,once:true},
  unfold:  {n:12,once:true},
  turn:    {n:18},
  roast:   {n:16,once:true},
  early:   {n:12,once:true},
  char:    {n:12,once:true},
  eat:     {n:20,once:true},
  sip:     {n:16,once:true},
  fill:    {n:24,once:true},
  bandage: {n:22,once:true},
  glass:   {n:8,dirs:5,once:true},
  sling:   {n:13,dirs:5,gun:true,once:true},
  listen:  {n:36,dirs:5,gun:true}
};
export function adjustUpper(h,lean,yaw,tilt,chin){
  const {torso,head}=h;
  torso.rotation.set(lean,yaw,tilt,'YXZ');
  torso.position.copy(V(0,15,0).sub(V(0,15,0).applyQuaternion(torso.quaternion)));
  head.rotation.x=chin;
}
export function leg(h,b,foot,angle=0,pole=V(b.s*.14,0,1)){
  const sole=foot.clone().sub(h.pelvis.position);
  reach(b.thigh,b.shin,V(b.s*4.38,14.35,.35*b.s),sole,pole,6.15,5.55,6.1,5.35);
  b.shoe.position.copy(sole);
  b.shoe.rotation.set(angle,b.s*.16,0,'YXZ');
}
function carry(h,name,c,u,dir){
  const walking=!!c.move, pace=sin(TAU*u),sweep=cos(TAU*u);
  const low=c.low?1:0,fast=name==='run'?1:0;
  const aim=c.aim?ease(u):0;
  const clock=c.aim?.15+u*.3:3*u;
  h.pose(clock,+walking,aim,walking?.55:1,u);
  const {torso,pelvis,head,rifle}=h;
  if(fast||low){
    const drop=low*5.7+fast*(2.25*pace*pace-1.45);
    pelvis.position.y=pelvis.position.y*(low?.62:1)-drop;
    const lean=torso.rotation.x+fast*.16+low*(.24-.15*aim);
    adjustUpper(h,lean,torso.rotation.y,torso.rotation.z,head.rotation.x-.71*(lean-.03));
    rifle.rotation.z+=(1-aim)*(fast*(.10+.055*sweep)-low*.044);
    rifle.position.y+=fast*.8*pace;
    for(const b of h.legs){
      const s=b.s, lift=walking?max(0,s*sweep):0;
      const z=walking?pace*s*(fast?7:4.2):s*(low?3.2:1.1);
      leg(h,b,V(s*(low?5.49:4.98),3+lift*(fast?5.4:1.72)+fast*1.45*sweep*sweep,z),
        lift*(.16-pace*s*.26));
    }
    if(fast)for(const strand of h.scarf){
      strand[0].rotation.y-=.19;strand[0].rotation.z-=.17;
    }
  }
  return mix(travel[dir],sights[dir],aim);
}

// Keep the glove on its target while the hips lower and the head turns.
// Arms are attached to the torso, but contact points are in model space.
export function hand(h,index,target){
  const {torso,pelvis,legs,palms}=h,b=legs[index],p=palms[index];
  const dest=target.clone().sub(pelvis.position).sub(torso.position)
    .applyQuaternion(torso.quaternion.clone().invert());
  reach(b.sleeve,b.cuff,V(b.s*9,27,0),dest,V(b.s*.65,-1,-.39),7.35,9.25,7.2,9.4);
  p.position.copy(dest);
  p.rotation.set(.11,0,.08*b.s);
}
function free(h,name,c,u,dir){
  h.pose(3*u,+!!c.move,0,c.move||c.once?.55:1,u);
  const {pelvis,head}=h;
  const wave=sin(TAU*u);
  let az=travel[dir],right=V(-10,13.5,4),left=V(10,13.5,4);
  if(c.move){
    right.z+=6*wave;left.z-=6*wave;
    right.y+=abs(wave)*1.8;left.y+=abs(wave)*1.8;
  }
  if(name==='step'){
    const step=1-ease(u),flex=sin(Math.PI*u);
    pelvis.position.y-=1.8*flex;
    for(const b of h.legs){
      leg(h,b,V(b.s*5,3+step*(b.s>0?6:9),b.s*(1+4*flex)),step*.12);
    }
    right=V(-12,14+5*flex,5);
    left=V(12,14+6*step,6);
    az=-10-14*flex;
  }else if(name==='driver'){
    az=-53;right=V(-5,32.5,14);left=V(7,31,11);
    head.rotation.y=.04;
  }else if(name==='door'){
    // Reach back towards the outer corner of the swinging jeep door.
    const push=ease(u,.08,.7),leave=ease(u,.7,1),grip=ease(u,0,.33)-leave;
    az=-10-98*push+55*leave;
    adjustUpper(h,.04+.06*grip,.16*grip,0,-.045*grip);
    right.lerp(V(-5,25+7*push,18-6*push),grip);
    left.lerp(V(12,15,5),grip);
    head.rotation.y+=.13*grip;
  }else if(name==='glass'){
    const a=ease(u);
    az=mix(az,sights[dir],a);
    right=V(-10+4*a,14+20*a,5+6*a);left=V(10-4*a,14+20*a,5+6*a);
  }else if(name==='sit'||name==='call'){
    const a=name==='call'?ease(u):0;
    az=-61;pelvis.position.y=-4;
    adjustUpper(h,.13-.06*a,-.08,0,-.10);
    for(const b of h.legs)leg(h,b,V(5*b.s,3,8+2*b.s));
    right=V(-8,13+18*a,10-1*a);left=V(7,12,11);
    head.rotation.x-=.07*a;
  }else if(!c.dirs){
    const pose=action(h,name,u);
    ({right,left,az}=pose);
  }
  hand(h,0,right);hand(h,1,left);
  return az;
}

// The near hand guides the rifle around to the outside of the pack. After
// releasing it, the hunter rests that hand on the strap and nods occasionally.
function conversation(h,name,u,dir){
  const idle=name==='listen',t=idle?u:0;
  const lift=idle?1:ease(u,0,.52),back=idle?1:ease(u,.23,.85),release=idle?1:ease(u,.62,1);
  const {head,rifle}=h;
  h.pose(t*3,0,0,.63,t);
  const nod=ease(t,.29,.36)-ease(t,.36,.48);
  head.rotation.y-=.21*lift;
  head.rotation.x+=.16*nod+.09*(lift-release);
  const old=rifle.position.clone(),roll=sin(Math.PI*back);
  rifle.position.set(mix(old.x,-12,lift)-2*roll,mix(old.y,21,back)+5*roll,mix(old.z,-10.5,back));
  rifle.rotation.set(mix(-.08,0,lift),mix(-.41,1.84,back),mix(.258,1.18,lift)+.37*roll,'YZX');
  const grip=x=>V(x,-1.12,0).applyQuaternion(rifle.quaternion).add(rifle.position);
  const rest=V(-7.8,24+.35*sin(TAU*t),7);
  const right=grip(-.8).lerp(rest,release);
  right.x-=sin(release*Math.PI)*4;
  hand(h,0,right);
  hand(h,1,grip(10.6).lerp(V(10,14,4),idle?1:ease(u,0,.39)));
  // Start on the idle view so shouldering the rifle never turns a hunter
  // who approached from the north or south into a side-on silhouette.
  return mix(travel[dir],[-6,-33,-64,-132,-184][dir],lift);
}
export function pose(h,name,dir,frame){
  const c=clips[name],u=frame/(c.once?c.n-1:c.n);
  const talking=name==='sling'||name==='listen';
  h.rifle.visible=!!c.gun;
  for(const palm of h.palms){
    const parent=c.gun&&!talking?h.rifle:h.torso;
    if(palm.parent!==parent)parent.add(palm);
    palm.rotation.set(0,0,0);
  }
  const az=talking?conversation(h,name,u,dir):c.gun?carry(h,name,c,u,dir):free(h,name,c,u,dir);
  // A walking or tool cycle can repeat several times in one breath.
  if(!['idle','low','rest','sit','roast','listen'].includes(name))h.eyes.scale.y=1;
  h.rig.updateMatrixWorld(true);
  return az;
}

// Lower onto the near knee, brace on the front one and lean from the hips.
// This same stance is used for tracks, working leather and collecting water.
export function kneel(h,low,bend,push=0){
  h.pelvis.position.set(0,-7.07*low-.48*push,low*1.85);
  adjustUpper(h,.025+bend*.83,-.07-.15*bend,.04*low,.04-.07*bend);
  h.head.rotation.y=.11;
  for(const b of h.legs){
    const rear=b.s<0;
    leg(h,b,V(b.s*5,3+low*(rear?1:.03),b.s*(1+low*(rear?6.7:9))),
      rear?low*.98:0,V(b.s*.19,rear?-low*1.96:low*.74,1));
  }
}
function action(h,name,u){
  const {head,pelvis}=h;
  let az=-61, right=V(-10,14,4), left=V(10,14,4);
  const wave=sin(TAU*u),bob=cos(TAU*u);
  if(['inspect','lower','scrape','pocket','fill'].includes(name)){
    const inspect=name==='inspect',water=name==='fill',work=name==='scrape',pack=name==='pocket';
    const press=work?.5-.5*bob:0;
    const start=work||pack?1:ease(u,0,water?.21:inspect?.34:.85);
    const end=pack?ease(u,.33,1):water?ease(u,.73,1):inspect?ease(u,.68,.98):0;
    const bend=work?.92+.08*press:pack?.92*(1-ease(u,.09,.56)):
      water?ease(u,.02,.23)-ease(u,.73,.96):inspect?ease(u,.07,.42)-ease(u,.64,.91):ease(u,.06,1)*.92;
    const low=start-end;
    kneel(h,low,bend,press);
    az=-60-6*bend;
    left.lerp(V(7,inspect?11:3.1,inspect?12:20),bend);
    right.lerp(V(-6,3.2,16),bend);
    if(inspect){
      const brush=ease(u,.4,.59)-ease(u,.6,.86);
      right.y-=.48*brush;right.z+=4.8*brush;
      head.rotation.x+=.12*bend;
    }else if(work){
      right.z+=6*press;right.y+=max(0,-wave)*2-.52*press;
    }else if(pack){
      const lift=ease(u,.12,.46),fold=ease(u,.4,.72),tuck=ease(u,.72,.87),leave=ease(u,.84,.99);
      right.set(-5+3*lift-7*fold,3+lift*12+fold*4-tuck*6,16+lift*2-fold*14);
      right.lerp(V(-10,14,4),leave);
      left.lerp(V(5,16,10),lift*(1-leave));
      head.rotation.x+=.22*lift*(1-leave);
    }else if(water){
      right.y+=.64*sin(u*TAU*3)*bend;right.z+=2.6*bend;
    }
  }else if(['unfold','turn','roast','early','char'].includes(name)){
    const success=name==='roast',sad=name==='char',turning=name==='turn';
    const lift=turning||name==='unfold'?0:ease(u);
    const low=name==='unfold'?ease(u):success?1-lift:1;
    kneel(h,low,.25*low+(sad?.42:.14)*lift);
    az=-49+(success?38:0)*lift;
    const grip=V(-3,20+(turning?1.5*wave:0),15.4+(turning?.72*bob:0));
    // Turn the crank, then swing the finished joint upwards in an arc.
    right.lerp(grip,low);
    left.lerp(V(7,11,11),low);
    if(success){
      const jump=max(0,sin(Math.PI*(u-.19)/.74))*ease(u,.19,.52);
      pelvis.position.y+=jump*8;
      head.rotation.x=-.19*lift;
      right.lerp(V(-17,40+jump*8,5),lift);
      left.lerp(V(16,33+jump*8,6),lift);
      h.eyes.scale.y=1-.8*lift;
    }else if(!turning&&name!=='unfold'){
      right.lerp(V(-4,sad?8:11,sad?17:15),lift);
      head.rotation.x+=.14*lift;
    }
  }else if(name==='bandage'){
    const a=ease(u,0,.22)-ease(u,.81,1),q=u*5*Math.PI;
    kneel(h,.42*a,.17*a);
    az=-25;
    left.lerp(V(0,18,9),a);
    right.lerp(V(-3+3*cos(q),18+4*sin(q),13),a);
    head.rotation.x=.27*a;
  }else{
    const drink=name==='sip',a=ease(u,0,.26)-ease(u,.78,1);
    az=-36;head.rotation.x=(drink?-.19:.045)*a;
    right.lerp(V(-3,32+(drink?1.25:1.1*sin(u*6*Math.PI)),10),a);
    left.lerp(V(6,18,8),a);
  }
  return {right,left,az};
}
