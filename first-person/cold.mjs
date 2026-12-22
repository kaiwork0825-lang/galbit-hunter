import {sin,cos,PI,clamp,damp,smooth,rng,hypot} from './land.mjs';

// Cold belongs to the hunter, not the biome or a particular hour. The
// physical tremor uses real seconds even while the world slows to focus.
export function chill(s,c,dt,hold,sound){
 const active=!c.tutorial&&c.warmth>0&&Math.round(c.warmth*100)<=30&&!c.peril.revive;
 if(!active&&!s.chill)return;
 const f=s.chill??={clock:0,cold:0,ice:0,when:.21,growl:.1,breath:10,count:0};
 f.clock+=dt;
 const low=active?clamp(1-c.warmth/.30):0;
 f.cold=damp(f.cold,active?.66+.34*low:0,active?6.1:3.35,dt);
 f.ice=damp(f.ice,active?.74+.26*low:0,active?1.86:1.32,dt);
 if(!active&&f.ice<.004){s.chill=null;return}
 f.breath+=dt;
 const busy=c.journey.busy||c.journey.rest||c.tale.modal||c.conversation.active||c.work||s.meal||s.fill||s.craft||s.whistling;
 if(!active||busy||hold||s.focus>.11){
   f.breath=10;
   if(f.when<f.clock+.18)f.when=f.clock+.18;
   return
 }
 if(f.clock>=f.when){
   f.count++;f.breath=0;
   const rush=clamp(.7*s.run+1-s.stamina);
   f.when=f.clock+3.73+.334*sin(f.count*3.618)-1.37*rush-.27*low;
   const ear=c.trailGuide?.ear;
   if(ear&&(ear.active||ear.heard&&c.now-ear.at<2.25))return;
   if(f.clock>=f.growl&&!c.lens&&!s.track){
     sound('shiver');f.growl=f.clock+14.48+2.46*cos(f.count*.83)-4.35*low
   }else sound('coldAir')
 }
}
export function unsteady(f,hold,aim,creep){
 const t=f.clock;
 const weight=f.cold*aim*(1-.34*creep)*(1-.57*hold);
 // A low component follows the shoulders. The small, quicker motion
 // is modulated by individual shivers. Never inject random screen jitter.
 const pulse=.66+.24*cos(3.46*t)+.1*cos(9.23*t+.38);
 const q=t*25.17+.83*sin(2.146*t);
 f.pitch=weight*(.0033*sin(4.19*t)+pulse*(.00328*sin(q)+.00105*cos(1.424*q)));
 f.turn=weight*(.00341*sin(3.79*t+.64)+pulse*(.0026*cos(.896*q)+.0012*sin(1.27*q)));
 return f
}

// Emit into the scene at the lips. As soon as a puff has left the mouth
// it keeps its own momentum and the local wind, even when the hunter turns.
export function coldAir(view,game,swarm,cube){
 const mesh=swarm(26,.072);mesh.name='사냥꾼의 입김';
 const drops=Array.from({length:26},()=>({birth:-100}));
 let previous,serial=0,last=-1;
 function draw(night){
   const {s,c}=game,f=s.chill;
   if(!f)return;
   if(previous!==f){
     for(const p of drops)p.birth=-100;
     previous=f;last=-1
   }
   const now=f.clock,age=f.breath;
   const eye=view.eye.position,wind=Moontrail.wind(c);
   if(age<.83&&s.aim<.45&&now-last>=.028){
     const u=serial++,a=s.yaw+.073*sin(3.7*u)-.127;
     const vx=sin(a),vz=-cos(a),fall=sin(s.pitch)*.76;
     const gust=.066+.246*wind.strength,k=1+.332*sin(5.82*u);
     const x=eye.x+vx*.173+vz*.021,y=eye.y-.146+fall*.18,z=eye.z+vz*.173-vx*.021;
     Object.assign(drops[u%drops.length],{birth:now,u,x,y,z,vx,vz,fall,
       dx:wind.x*gust,dz:wind.y*gust,size:(.071+.074*sin(PI*age/.83))*k});
     last=now
   }
   const color=night?0xc0d5f3:0xf2f9ff;
   const alpha=1-smooth(.1,.55,s.aim);
   mesh.material.opacity=alpha*(.044+.042*f.cold);
   if(alpha<=.004)return;
   for(const a of drops){
     const t=(now-a.birth)/1.183;
     if(t<0||t>=1)continue;
     const plume=.346*(1-(1-t)**3),flow=t*(.464+.526*t);
     const u=sin(a.u*7.163),h=cos(a.u*1.683);
     const x=a.x+a.vx*plume+a.dx*flow+t*(.134*u-.067);
     const z=a.z+a.vz*plume+a.dz*flow+.12*t*h;
     const y=a.y+plume*a.fall+.164*t*t+.045*h*t+.037*sin(t*5.17+u);
     const distance=hypot(x-eye.x,z-eye.z);
     const r=a.size*sin(PI*t)**.72*(.738+.64*t)*smooth(.15,.33,distance)*(.58+.42*f.cold);
     if(r<.006)continue;
     cube(mesh,x,y,z,r,r*.607,r*.876,color,u*.43,.8*h+t,t*.43+h)
   }
 }
 return {mesh,draw}
}

// Two static layers are grown once at HUD resolution. Constant branch
// positions keep the ice from aliasing when the camera moves.
let fog,crystal;
function texture(seed,flowers){
 const canvas=document.createElement('canvas');
 canvas.width=960;canvas.height=540;
 const g=canvas.getContext('2d'),random=rng(seed);
 function rime(x,y,a,length,stage){
   const step=2,count=Math.floor(length/step);
   const depth=stage?3:2;
   for(let i=0;i<count;i++){
     const k=i/count;
     a+=.097*(random()-.5);
     x+=step*cos(a);y+=step*sin(a);
     if(x<0||x>960||y<0||y>540)break;
     const opacity=(stage===2?.65:stage?.49:.39)*(.48+.52*random())*(1-.55*k);
     g.globalAlpha=opacity;
     g.fillStyle='#f4fdff';
     const size=stage===2&&k<.57?depth:2;
     g.fillRect(Math.floor(x/2)*2,Math.floor(y/2)*2,size,size);
     if(stage&&i>2&&i%4===2){
       const n=length*(1-k)*(.33+.28*random());
       rime(x,y,a+.94,n,stage-1);
       rime(x,y,a-.97,n*(.4+.6*random()),stage-1)
     }
   }
 }
 if(!flowers){
   for(const [cx,cy,r] of [[0,0,269],[940,-14,291],[11,540,296],[924,556,243]]){
     const fade=g.createRadialGradient(cx,cy,1,cx,cy,r);
     fade.addColorStop(0,'#f2ffff9c');fade.addColorStop(.59,'#d1edfd37');fade.addColorStop(1,'#c3eaff00');
     g.fillStyle=fade;g.fillRect(0,0,960,540)
   }
   for(const [x,y,u,v] of [[0,0,92,0],[960,0,857,0],[0,0,0,47],[0,540,0,466]]){
     const fade=g.createLinearGradient(x,y,u,v);
     fade.addColorStop(0,'#f0fcffac');fade.addColorStop(.19,'#e8f8ff6f');fade.addColorStop(.61,'#ccedf628');fade.addColorStop(1,'#c4e6f400');
     g.fillStyle=fade;g.fillRect(0,0,960,540)
   }
 }
 for(const [x,y,dx,dy,n] of [[0,0,1,0,960],[960,0,0,1,540],[960,540,-1,0,960],[0,540,0,-1,540]]){
    for(let u=random()*18;u<n;u+=flowers?12+random()*38:2+random()*11){
      const corner=1-smooth(36,231,Math.min(u,n-u));
      const a=Math.atan2(dy,dx)+PI/2+(random()-.5)*1.72;
      const len=(flowers?19+47*random():5+29*random())*(.55+.98*corner);
      rime(x+u*dx,y+u*dy,a,len,flowers?2:1)
    }
 }
 return canvas
}
export function frost(g,s){
 const f=s.chill;
 if(!f||f.ice<.006)return;
 fog??=texture(80977,false);
 crystal??=texture(61919,true);
 g.save();
 const alpha=g.globalAlpha;
 g.globalAlpha=alpha*clamp(f.ice)*.914;
 g.imageSmoothingEnabled=false;
 g.drawImage(fog,0,0);
 g.globalAlpha=alpha*smooth(.09,.94,f.ice)*.947;
 g.drawImage(crystal,0,0);
 g.restore()
}
export function coldRim(g,s){
 const f=s.chill;
 if(!f||f.ice<.023)return;
 g.save();g.globalAlpha*=f.ice;
 const fog=g.createRadialGradient(480,270,163,480,270,224);
 fog.addColorStop(0,'#adcddd00');fog.addColorStop(.63,'#bdd9ef28');
 fog.addColorStop(1,'#f0faffae');
 g.beginPath();g.arc(480,270,220,0,2*PI);g.fillStyle=fog;g.fill();
 g.restore()
}
