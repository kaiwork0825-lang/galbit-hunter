import {visitor} from './visitors.mjs';
import {treesNear,abs,angle,atan2,clamp,cos,sin,PI,mix,hypot,min,max,hash,smooth,damp} from './land.mjs';

const dark=0x161820,navy=0x1b2530,black=0x17131a,beak=0x524944,tip=0x27212a;
const headBlue=0x67829a,back=0x4a697e,flight=0x384b60,cover=0x8297a0;
const throat=0xf5e5bf,breast=0xe4ae72,flank=0xbc6229,foot=0x6b4232;
const sides=[-1,1],u=.0103;

function body(view,index){
 const {mesh,begin,joint,part:b,end}=visitor(view,'솔바람 숲 · 동고비 '+(index+1),75,u);
 mesh.castShadow=true;mesh.receiveShadow=true;
 function pose(p,t){
    const {air,sing,turn,roll,stroke,tilt}=p;
    const breath=sin(5.013*t+.17*sin(2.77*t));
    const beat=sin(stroke),drop=cos(stroke);
    const y=6.13+.141*breath+.251*sing+1.18*air-.883*p.crouch;
    const lean=.021+.048*breath+tilt*.222-sing*.132+air*.023*beat;
    const blink=smooth(.084,.019,abs((t+.182*sin(2*t))%4.614-.623));
    begin(p.x,p.y,p.z,p.yaw,0,p.bank);
    for(const k of sides){
       const x=1.47*k;
       // Curled toes share the local y=0 plane of the sawn branch.
       joint(x,.223+3.66*air,-1.78*air);
       b(0,.149,0,.781,.744,2.61,foot);
       b(.347*k,.084,.828,.448,.608,1.37,foot);
       b(.39*k,-.01,1.484,.441,.406,.457,tip);
       b(0,1.652-.672*air,-.389,.716,3.61-1.47*air,.79,foot,-.381-.754*air)
    }
    joint(0,y,0,lean,0,roll*.19);
    b(0,-.483,-.24,6.86,5.11,9.73,breast);
    b(0,1.668,-.033,7.139,3.43,9.82,back);
    b(0,2.977,.255,5.542,1.883,7.52,headBlue);
    b(0,-1.173,3.614,5.29,4.12,4.119,throat);
    b(0,-.771,-4.827,5.14,4.067,3.18,flank);
    b(0,-2.847,-2.65,4.726,1.33,3.071,breast);
    const f=-lean+.021*breath+.12*sin(2.9*t)*(1-air)+.188*sing-.128*air;
    joint(0,y+.472,-4.348,f,.088*sin(t*3.58),-.039*roll);
    b(0,-.051,-2.828,3.838,1.2,6.966,flight);
    b(0,.508,-2.233,2.866,.645,6.293,back);
    for(const k of sides)b(k*2.035,.118,-4.16,.61,.982,3.633,throat);
    // Fold the long primary feathers along the body or fan them out
    // from the shoulder. Upstroke bends at the wrist.
    for(const k of sides){
       const a=air*(.147+.986*beat),w=air*(1.232+.207*drop);
       joint(k*3.223,y+1.284,1.973,lean-.112+a,k*(-.051-w),k*(.097-1.451*air+.327*drop*air));
       b(k*.13,0,-2.815,1.431,4.126,7.131,back);
       b(k*.173,-.329,-5.12,1.438,2.89,5.55,flight);
       b(k*.832,.483,-1.751,.34,1.84,4.876,headBlue);
       b(k*.97,-.437,-3.038,.317,.541,4.883,cover);
       for(let j=0;j<3;j++){
          const span=3.298+(1-j)*.691+air*(4.339+j*.434);
          b(k*(.196+j*.114),-.966+j*.736,-6.1-span*.393,1.04,.992,span,j===2?flight:navy,.057+j*.084,k*.048*j,air*drop*.367)
       }
    }
    joint(0,y+2.184-2.426*lean,4.559+tilt*.161,tilt-.118-.26*sing+.031*beat*air,turn,roll);
    b(0,.259,0,6.774,5.039,6.031,headBlue);
    b(0,2.359,.405,5.53,1.974,4.998,headBlue);
    b(0,.694,2.74,5.143,2.836,2.71,headBlue);
    b(0,-1.257,2.051,5.53,2.852,4.214,throat);
    b(0,-2.032,.524,6.511,1.699,4.619,throat);
    for(const k of sides){
       b(k*3.12,.177,.547,.821,1.074,6.752,dark,-.109);
       b(k*2.46,.384,3.117,1.119,1.076,2.198,navy);
       b(k*3.334,-.798,.647,.524,1.096,5.607,throat);
       b(k*3.52,.357,1.75,.638,1.29-1.064*blink,1.364,black);
       if(blink<.439)b(k*3.864,.591,2.028,.124,.427,.388,0xfff6dc)
    }
    b(0,.158,4.944,2.01,.864,3.021,tip);
    b(0,.117,6.976,1.076,.665,1.406,navy);
    const jaw=.042+.513*sing;
    b(0,-.552-1.649*sin(jaw),3.567+1.697*cos(jaw),1.489,.724,3.731,beak,jaw);
    if(sing>.08)b(0,-.548-.407*sing,4.218,1.023,.311,1.428,0xd47957,.241*sing);
    end(p)
 }
 return {mesh,pose}
}

const dist=(a,b)=>hypot(b.x-a.x,b.z-a.z);
const pulse=(t,k,d)=>smooth(d,0,abs(t-k));
function clear(from,to,trees){
 const dx=to.x-from.x,dz=to.z-from.z,len=dx*dx+dz*dz;
 for(const tree of trees){
   const k=clamp(((tree.x-from.x)*dx+(tree.z-from.z)*dz)/len);
   const x=from.x+k*dx-tree.x,z=from.z+k*dz-tree.z;
   if(x*x+z*z<(tree.rad+.164)**2)return false
 }
 return true
}
export function pineBirds(view,{s,c},emit){
 const birds=[body(view,0),body(view,1)],near=[];
 let scan=-8,px,pz,shots,last=-1;
 function any(p,tree,t){
    const a=tree.pineSeat;
    if(!a||tree.hidden||a.live||birds.some(b=>b.to===a))return false;
    const d=dist(a,s);
    if(d>23||d<3.647)return false;
    if(p.site&&d<min(10,dist(p.site,s)+2))return false;
    if(p.site){
       const r=dist(a,p.site);
       if(r<4||r>15.5||abs(a.y-p.site.y)>2.44||!clear(p.site,a,near))return false
    }else if(t<p.wait)return false;
    return true
 }
 function choose(p,t,reset){
    let low=Infinity,site;
    for(const tree of near){
      if(!any(p,tree,t))continue;
      const v=tree.pineSeat;
      const d=dist(v,s),front=((s.x-v.x)*sin(v.yaw)+(s.z-v.z)*cos(v.yaw))/d;
      const n=hash(tree.x*2.53,tree.z*.47);
      let rank=d+max(0,-front)*4.32+abs(front-.42)*1.13+n*2.131;
      if(p.site)rank=dist(p.site,v)+.298*d+2.71*n;
      else if(!reset&&d<16&&abs(angle(atan2(v.x-s.x,s.z-v.z)-s.yaw))<1.08)continue;
      if(p!==birds[0]&&birds[0].site){
         const a=birds[0].site;
         if(dist(a,v)<7.3)continue;
         const sep=abs(angle(atan2(v.x-s.x,v.z-s.z)-atan2(a.x-s.x,a.z-s.z)));
         rank+=4.8*max(0,1.573-sep)
      }
      if(rank<low){low=rank;site=v}
    }
    return site
 }
 function clearSeat(p,t){
    if(p.site)p.site.live=false;
    p.mesh.userData.twig=null;p.site=p.to=null;p.wait=t+.374;p.mesh.visible=false;p.mesh.userData.state=null
 }
 function sit(p,site,t){
    p.mesh.userData.twig=site;p.site=site;site.live=true;p.to=null;
    p.start=t;p.move=t+19.44+16.31*hash(site.x,site.z);
    p.phase=8.7*hash(site.z,site.x);
    p.call=0;p.at=t;p.flap=0;
    p.touch=-10;
    p.state={x:site.x,y:site.y,z:site.z,yaw:site.yaw,bank:0,tilt:0,turn:0,
      sing:0,roll:0,air:0,stroke:0,crouch:0}
 }
 function leave(p,to,t){
    const a=p.site;
    p.to=to;p.at=t;p.duration=.311+dist(a,to)/8.3;
    p.direction=atan2(to.x-a.x,to.z-a.z);
    p.mesh.userData.twig=null;p.flap=0;a.live=false
 }
 function fly(p,t){
    const f=p.state,a=p.site,b=p.to,d=t-p.at;
    const k=clamp((d-.097)/p.duration);
    const push=pulse(d,.084,.094);
    const lift=.276*k+.724*k*k*(3-2*k);
    const air=smooth(.006,.152,k)*smooth(1,.819,k);
    const beat=k*p.duration*8.63;
    f.stroke=beat*PI*2;
    const curve=sin(PI*k),q=sin(PI*2*k);
    f.x=mix(a.x,b.x,lift);f.z=mix(a.z,b.z,lift);
    f.y=mix(a.y,b.y,lift)+.656*curve+.031*air*cos(f.stroke-.8);
    f.air=air;f.roll=0;f.bank=-.212*q*air;
    const target=a.yaw+angle(p.direction-a.yaw)*smooth(0,.17,k);
    f.yaw=target+angle(b.yaw-p.direction)*smooth(.768,1,k);
    f.crouch=push;
    f.turn=smooth(.203,0,d)*clamp(angle(p.direction-a.yaw),-.86,.86);
    f.tilt=mix(-.189,.216,k)*air;
    f.sing=0;
    if(k>.017&&p.flap===0){
       p.flap=1;emit('flush',f.x,f.z,.439)
    }
    if(k>=1){if(b.exit){clearSeat(p,t);p.wait=t+15;return}sit(p,b,t);p.touch=t}
 }
 function look(p,t,dt){
    const f=p.state,a=p.site;
    const clock=t+p.phase;
    const amount=a.song?.()||0;
    p.call=damp(p.call,amount,amount>p.call?57:23,dt);
    f.sing=min(1,1.54*p.call);
    const press=smooth(6.51,3.416,dist(s,a));
    const listen=clamp(angle(atan2(s.x-a.x,s.z-a.z)-a.yaw),-1.198,1.198);
    const n=clock%5.956;
    const A=smooth(.426,.59,n)*smooth(1.761,1.583,n);
    const B=smooth(2.483,2.675,n)*smooth(3.578,3.398,n);
    const C=smooth(4.011,4.211,n)*smooth(4.951,4.782,n);
    f.turn=damp(f.turn,mix(.497*A-.703*B+.342*C+.113*sin(3.59*clock),listen,.803*press),17,dt);
    f.roll=.182*A-.107*B+.109*C;
    f.tilt=(.201*A-.167*B+.345*C+.048*sin(2.52*clock))*(1-f.sing)+.231*press;
    f.crouch=.41*pulse(t-p.touch,.104,.171)
 }
 return (t,night,rain)=>{
    const dt=t-last,warp=last<0||dt<0||dt>.734||hypot(s.x-px,s.z-pz)>5.6;
    const shot=!warp&&s.shots>shots;
    last=t;shots=s.shots;px=s.x;pz=s.z;
    const quiet=night>.612||rain>.838;
    const off=Districts.index(s.x*8,s.z*8)!==2||c.tale?.modal?.film||c.awaitDeparture;
    if(warp||off){
       for(const p of birds){clearSeat(p,t);p.wait=-1;p.touch=-10}
       scan=-1
    }
    if(off)return;
    const fresh=scan<=t;
    if(fresh){treesNear(s.x,s.z,32,near);scan=t+.462}
    for(const p of birds){
       if(p.site&&dist(p.site,s)>29.34)clearSeat(p,t);
       if(!p.site&&fresh&&!quiet){
          const site=choose(p,t,warp||p.wait<0);
          if(site)sit(p,site,t)
       }
       if(!p.site)continue;
       const risk=shot||quiet||dist(s,p.site)<(s.track||s.crouch?1.813:3.441+2.97*s.run+.876*s.walk);
       if(fresh&&quiet&&t-p.start>1.2&&dist(s,p.site)>14.41){clearSeat(p,t);continue}
       if(!p.to&&(shot||fresh&&(risk||t>=p.move&&!p.site.song))){
          let next=quiet?null:choose(p,t,false);
          if(!next&&risk){
             const a=p.site,dir=a.yaw;
             // The open side of this bough leads up into the needle fan.
             next={x:a.x+1.064*sin(dir),y:a.y+min(5.23,2.479+a.h*.38),
                z:a.z+1.064*cos(dir),yaw:dir,exit:true}
          }
          if(next)leave(p,next,t);
          else p.move=t+6.04
       }
       if(p.to)fly(p,t);
       else look(p,t,warp?.048:dt);
       if(p.site)p.pose(p.state,t+p.phase)
    }
 }
}
