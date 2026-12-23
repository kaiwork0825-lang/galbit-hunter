import {min,round,smooth,cos,sin,PI} from './land.mjs';
import {ink,ivory,gold} from './paint.mjs';

const tiers={
  normal:{life:.93,mark:.34,color:'#fff7d9',edge:'#947f62',base:'#211b18e6'},
  weak:{life:1.23,mark:.48,color:'#ffdc66',edge:'#d28b2c',base:'#301d0eeb'},
  critical:{life:1.38,mark:.57,color:'#ff8658',edge:'#de5637',base:'#361519ef'}
};

// Only the shot's own receipt can start a cue. Age counts playing seconds
// after contact, independent of travel time, slow breathing and redraws.
export function advanceImpact(s,dt,sound){
 const f=s.flash;
 if(!f)return;
 f.age+=dt;
 if(!f.hit&&f.impact){
   const vital=f.zone==='head'||f.zone==='heart';
   f.hit=true;f.age=0;
   f.grade=!vital?'normal':f.radius2<=.5**2?'critical':'weak';
   if(vital)sound(f.grade==='critical'?'criticalHit':'weakHit')
 }
 if(f.age>(f.hit?tiers[f.grade].life:2))s.flash=null
}

const sides=[-1,1];
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const flecks={
 normal:[0xefcca1,0xc18f56,0x965d3e],
 weak:[0xffedaf,0xffb83c,0xea8733],
 critical:[0xffedbb,0xff7043,0xf64a25,0xffbd67]
};
export function impactFlecks(f,cube,sparks){
 if(!f?.hit||still)return;
 const critical=f.grade==='critical',normal=f.grade==='normal';
 const u=f.age/(normal?.205:critical?.354:.277);
 if(u>=1)return;
 // Short ballistic arcs from the actual surface, scaled down at close
 // range. The reticle is the only screen-space part of the effect.
 const scale=min(1,f.distance/12),colors=flecks[f.grade],point=f.point;
 const count=normal?5:critical?13:9;
 for(let i=0;i<count;i++){
   const a=i*2.399,r=scale*(.05+u*(.18+.033*(i%6)))*(critical?1.22:1);
   const w=.022*scale*(1-u)*(1+.21*(i%3));
   cube(sparks,point.x+r*cos(a),point.y+r*sin(a)+scale*(.24*u-.35*u*u),point.z+sin(i*1.23)*r*.64,
     w*(critical?2.3:1.42),w,w,colors[i%colors.length],u,sin(i*1.23),a)
 }
}

function reticle(p,s,style){
 const {g,rect,diamond}=p,f=s.flash,t=f.age;
 if(t>=style.mark||s.aim<.71)return;
 const weak=f.grade==='weak',critical=f.grade==='critical';
 const close=still?1:smooth(0,.113,t);
 const fade=smooth(style.mark,style.mark*.5,t)*smooth(.71,.92,s.aim);
 g.save();g.globalAlpha*=fade;
 const offset=round((1-close)*(critical?9:6));
 for(const i of sides)for(const j of sides){
   const dot=(x,y,w,c)=>rect(480+i*x-(w>>1),270+j*y-(w>>1),w,w,c);
   if(weak){
     // Four inward-facing gold corners. The open centre stays clear.
     const k=13+offset;
     for(const n of [4,2])for(let u=0;u<8;u++){
       const c=n===4?ink:u<3?ivory:style.color;
       dot(k-u,k,n,c);dot(k,k-u,n,c)
     }
     diamond(480+i*(k+4),270+j*(k+4),2,ink);
     diamond(480+i*(k+4),270+j*(k+4),1,gold)
   }else{
     const start=7+offset,end=start+(critical?10:6);
     for(const outline of [true,false])for(let k=start;k<end;k++){
       const size=critical&&k>start+1?4:2;
       dot(k,k,size+(outline?2:0),outline?ink:critical&&k>start+2?'#ff562c':ivory)
     }
     if(critical){
       const k=end+3;
       diamond(480+i*k,270+j*k,4,ink);
       diamond(480+i*k,270+j*k,3,style.color);
       diamond(480+i*k,270+j*k,1,ivory);
       if(!still&&t<.31){
         const u=smooth(0,.36,t),r=round(23+26*u);
         for(const d of [-1,1]){
           dot(r+d*8,r-d*8,round(3-2*u),d>0?gold:style.color)
         }
       }
     }
   }
 }
 if(critical&&!still){
   // A brief reflection travels along the engraved brass, outside
   // the glass. It never brightens the landscape or moves the camera.
   const r=234+round(s.kick*12),arc=.25*smooth(0,.12,t);
   for(let i=0;i<4;i++){
     const a=PI*(i+.5)/2;
     p.ring(480,270,r,3,a-arc,a+arc,'#de5336');
     p.ring(480,270,r,1,a-arc*.55,a+arc*.55,'#ffcf76')
   }
 }
 g.restore()
}

// Tiny enamel marks, one per grade. Readable even without colour or sound.
function emblem(p,x,y,grade,color){
 const {rect,diamond}=p;
 if(grade==='normal'){
   for(const i of sides)for(const j of sides)for(let k=2;k<6;k++)rect(x+i*k-1,y+j*k-1,2,2,color);
   return
 }
 if(grade==='weak'){
   diamond(x,y,10,color);diamond(x,y,7,'#633b18');diamond(x,y,3,ivory);
   for(const i of sides){
     rect(x+i*8-1,y-1,3,3,'#633b18');rect(x-1,y+i*8-1,3,3,'#633b18')
   }
   return
 }
 for(const i of sides)for(const j of sides)for(let k=2;k<9;k++){
   const w=k<6?4:2;
   rect(x+i*k-(w>>1),y+j*k-(w>>1),w,w,'#fb5635')
 }
 rect(x-1,y-12,3,25,color);rect(x-11,y-1,23,3,color);
 diamond(x,y,8,color);diamond(x,y,5,'#ffdd82');diamond(x,y,2,ivory)
}

export function drawImpact(p,s){
 const {g,text,bevel,rect}=p,f=s.flash,style=tiers[f.grade];
 reticle(p,s,style);
 const t=f.age,alpha=smooth(.012,.077,t)*smooth(style.life,style.life-.23,t);
 if(!alpha)return;
 const normal=f.grade==='normal',critical=f.grade==='critical';
 const part={head:'머리',heart:'심장',limb:'다리',body:'몸통'}[f.zone];
 const label=normal?part+' 명중':critical?'치명타':'약점 명중';
 const detail=normal?f.down?'사냥 성공':'부상':part;
 const size=normal?15:critical?21:18;
 const rise=still?0:round(5*smooth(.145,0,t));
 const y=344+round(37*smooth(0,.91,s.aim))+rise;
 const h=normal?15:critical?21:19;
 const width=(str,n,bold)=>{g.font=(bold?'700 ':'400 ')+n+'px Galmuri,monospace';return Math.ceil(g.measureText(str).width)};
 g.save();g.globalAlpha*=alpha;
 const lead=normal?30:42,w=width(label,size,true),info=width(detail,15,false);
 const half=round((lead+w+info+42)/2),x=480-half;
 bevel(x-1,y-h-1,2*half+2,2*h+4,ink,5);
 bevel(x,y-h,2*half,2*h,style.edge,5);
 bevel(x+1,y-h+1,2*half-2,2*h-2,style.base,4);
 if(!normal){
   const length=round(half*(still?1:smooth(0,.18,t))*.71);
   rect(480-length,y-h,2*length,1,critical?'#ffb67f':ivory);
   for(const i of sides){
     const a=480+i*(half+5);
     rect(a,y,13*i,2,ink);rect(a,y,13*i,1,style.color);
     p.diamond(a+14*i,y,3,ink);p.diamond(a+14*i,y,2,style.color)
   }
 }
 emblem(p,x+(normal?16:22),y,f.grade,style.color);
 text(label,x+lead,y,size,style.color,'left',true,1);
 rect(x+lead+w+13,y-7,1,15,style.edge);
 text(detail,x+lead+w+26,y+1,15,ivory,'left',false,1);
 g.restore()
}
