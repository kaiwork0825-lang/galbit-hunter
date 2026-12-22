import {PI,clamp,height,wet,deck,sin,cos,rng} from './land.mjs';

// A few loose fragments roll away from the hoof on a steep tread.
// Keep the same metre grid as the hoof so rocks hit visible steps.
export function looseStone(){
 const chips=[],random=rng(6421);
 let last=-10;
 function kick(x,z,speed,now){
   if(speed<.78||now-last<.39)return;
   const h=height(x,z);
   if(h<=.12||deck(x,z))return;
   let low=h,yaw=0;
   for(let j=0;j<8;j++){
     const q=j*PI/4;
     const y=height(x+.517*sin(q),z+.517*cos(q));
     if(y<low){yaw=q;low=y}
   }
   const rise=h-low,force=clamp(speed*.239,.31,1);
   if(rise<.17||random()>.14+rise+.41*force)return;
   last=now;
   for(let i=0;i<(force>.72?3:2);i++){
     const a=yaw+(random()-.5)*1.29,v=.83+.63*random()+.74*force;
     const radius=.014+.019*random();
     chips.push({x,z,y:h+radius+.003,radius,vx:v*sin(a),vz:v*cos(a),
       vy:.58+.5*random()+force*.61,age:0,hits:0,phase:6.28*random(),shade:i})
   }
 }
 function update(dt,night,cube,mesh){
   if(dt<0||dt>.3){clear();return}
   for(let i=chips.length-1;i>=0;i--){
     const p=chips[i];
     // Substep a slow frame before testing the next block and sounding
     // the first bounce. A second, shorter hop settles in silence.
     const n=Math.ceil(dt*84),t=dt/(n||1);
     for(let j=0;j<n;j++){
       p.age+=t;
       if(p.hits>=2)continue;
       const x=p.x+p.vx*t,z=p.z+p.vz*t;
       let h=height(x,z);
       if(h>p.y){
         p.vx*=-.32;p.vz*=-.32;h=height(p.x,p.z)
       }else {p.x=x;p.z=z}
       p.y+=p.vy*t-4.905*t*t;p.vy-=9.81*t;
       if(p.vy>=0||p.y>h+p.radius)continue;
       if(h<=.04||wet(x,z)||deck(x,z)){p.age=2;break}
       p.y=h+p.radius;
       if(p.hits===0)MarshAudio.scree(x,z,clamp(-p.vy*.279));
       p.hits++;
       p.vy*=-.31;p.vx*=.56;p.vz*=.56
     }
     if(p.age>1.18||p.y<0){chips.splice(i,1);continue}
     const r=p.radius*clamp((1.18-p.age)*3.8);
     if(p.hits<2)p.phase+=dt*14;
     const color=night?0x4e535b:[0x9e9780,0x706856,0xb6ac92][p.shade];
     cube(mesh,p.x,p.y,p.z,2.14*r,1.48*r,1.88*r,color,p.phase,p.phase*.59,p.phase*.3)
   }
 }
 function clear(){chips.length=0;last=-10}
 return {kick,update,clear,chips}
}
