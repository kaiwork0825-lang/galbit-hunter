import {T} from '../art/hunter/voxel.mjs';
import {Blocks,WOOD,LAMP} from './blocks.mjs';
import {PI,clamp,smooth,cos,sin,rng,round} from './land.mjs';

// The construction shot uses the actual lodge, including its roof dye, snow
// and collision boxes. The temporary batch also casts shadows in every pose.
export function buildLodge(b,x,y,z,decor,solid,snow,foldTent,lodge){
 const kit=new Blocks(b.node,b.material,'오두막 짓기',0);
 const vertices=kit.chunk(0,0).pos,parts=[],lights=[];
 const part=(name,side=0,row=0,strip=0)=>{
   parts.push({name,side,row,strip,start:vertices.length})
 };
 lodge(kit,x,y,z,decor,solid,snow,part);
 // A few curls of pale wood flick off the two exposed joints at each strike.
 const random=rng(851);
 kit.local(x,y,z);
 for(const j of [0,3,6,9,12])for(const s of [-1,1])for(let i=0;i<5;i++){
   part('chip',s,j);
   Object.assign(parts[parts.length-1],{vx:s*(random()-.25)*.83,vy:.54+random()*.41,
     vz:.21+random()*.58,spin:(random()-.5)*13,life:.31+random()*.14});
   kit.brick(2.91*s,.316+.208*j,2.45,.04+.06*random(),.032,.044,i%2?0xb37843:0xeabf78,WOOD,true)
 }
 const [mesh]=kit.flush(),geo=mesh.geometry;
 geo.boundingSphere.radius+=1;
 const {position,normal,tint}=geo.attributes;
 for(const attr of [position,normal,tint])attr.setUsage(T.DynamicDrawUsage);
 const out=position.array,n=normal.array,paint=tint.array;
 const rest=out.slice(),norm=n.slice();
 for(let j=0;j<parts.length;j++){
   const p=parts[j];
   p.end=parts[j+1]?.start??out.length;
   let cx=0,cy=0,cz=0;
   for(let i=p.start;i<p.end;i+=3){
     cx+=rest[i];cy+=rest[i+1];cz+=rest[i+2];
     const k=i/3*4;
     if(paint[k+3]===LAMP)lights.push({k,r:paint[k],g:paint[k+1],b:paint[k+2],
       at:5.48+(p.side+1)*.104+(p.name==='lantern'?0:.085)})
   }
   const count=(p.end-p.start)/3;
   p.cx=cx/count;p.cy=cy/count;p.cz=cz/count;
   if(p.name==='post')p.cy=y+.21;
   if(p.name==='lantern')p.cy=y+1.99
 }

 // Pivot about the piece's own centre or hinge. Always transform from the
 // finished pose, including the packed normals, so a pause can't cause drift.
 function pose(p,k,dx,dy,dz,roll=0){
   const c=cos(roll),s=sin(roll);
   for(let i=p.start;i<p.end;i+=3){
     const u=(rest[i]-p.cx)*k,h=(rest[i+1]-p.cy)*k;
     out[i]=p.cx+dx+u*c-h*s;
     out[i+1]=p.cy+dy+u*s+h*c;
     out[i+2]=p.cz+dz+(rest[i+2]-p.cz)*k;
     n[i]=round(norm[i]*c-norm[i+1]*s);
     n[i+1]=round(norm[i]*s+norm[i+1]*c)
   }
 }
 function move(p,u){
   if(p.progress===u)return;
   p.progress=u;
   if(u===0||p.name==='chip'&&u===1){
     // Degenerate faces are invisible in both the colour and shadow passes.
     for(let i=p.start;i<p.end;i+=3){out[i]=p.cx;out[i+1]=p.cy;out[i+2]=p.cz}
     return
   }
   if(u===1){
     out.set(rest.subarray(p.start,p.end),p.start);
     n.set(norm.subarray(p.start,p.end),p.start);
     return
   }
   return true
 }
 return progress=>{
   const t=progress*6.8;
   foldTent(4.65*(1-smooth(0,1.03,t)));
   // The first part of each stroke brings the piece into view. It accelerates
   // down to its seat, then rebounds a little under its own weight.
   function seat(p,start,duration,dy,dx=0,dz=0,tilt=0){
     const u=clamp((t-start)/duration);
     if(!move(p,u))return;
     const a=1-clamp(u/.83)**2,k=smooth(0,.61,u),tap=sin(PI*smooth(.83,1,u));
     pose(p,k,dx*a,dy*(a+.07*tap),dz*a,tilt*a)
   }
   for(const p of parts){
     const {side:s,row:j}=p,delay=s>0?.08:0;
     const timber=1.2+.11*j,roof=3.32+.073*(13-j)+delay;
     switch(p.name){
       case 'foundation':seat(p,.87,.34,-.25);break;
       case 'plank':seat(p,1.01+j*.016,.22,.28,0,.36);break;
       case 'step':seat(p,1.31,.32,.1,0,.52);break;
       case 'wall':seat(p,timber+delay,.28,.35,(j%2?.49:-.49)*s);break;
       case 'chip':{
         const u=clamp((t-timber-.31)/p.life);
         if(move(p,u))pose(p,1-u*u,p.vx*u,p.vy*u-1.17*u*u,p.vz*u,p.spin*u);
         break
       }
       case 'post':{
         // Tip the columns up from the new porch planks, one after the other.
         const u=clamp((t-2.24-delay*2.5)/.69);
         if(move(p,u))pose(p,smooth(0,.36,u),0,0,0,
           s*(1.55*(1-smooth(.08,.81,u))-.035*sin(PI*smooth(.81,1,u))));
         break
       }
       case 'rail':seat(p,2.98+delay,.44,.39,0,.22,-s*.14);break;
       case 'gable':seat(p,2.66+.054*j+delay,.23,.25,j%2?.24:-.24);break;
       case 'window':seat(p,2.55+delay*2,.39,.04,.18*s,.48,s*.08);break;
       case 'side':seat(p,2.55+delay*2,.39,.04,.48*s);break;
       case 'frame':seat(p,2.69,.32,.1,0,.24);break;
       case 'door':seat(p,2.85+j*.052,.28,.22,0,.32,.07);break;
       case 'hinges':seat(p,3.22,.29,0,0,.22);break;
       case 'rafter':seat(p,roof,.21,.28,.16*s,-.41);break;
       case 'shingles':seat(p,roof+.1+.042*p.strip,.21,.24,.19*s,-.17);break;
       case 'eave':seat(p,roof+.26,.19,.13,.06*s,.19);break;
       case 'ridge':seat(p,4.53,.3,.42,0,-.54);break;
       case 'flue':seat(p,4.23+.092*j,.27,.35,0,0,j%2?.075:-.075);break;
       case 'cap':seat(p,4.97,.31,.38);break;
       case 'crate':seat(p,4.32+.06*(s+2.32)+.24*j,.43,.53,0,.26,.065*s);break;
       case 'antlers':seat(p,4.95,.42,.08,0,.68,-.18);break;
       case 'lantern':{
         const u=clamp((t-4.92-delay)/.56);
         if(move(p,u))pose(p,smooth(0,.39,u),0,0,.28*(1-u)**2,s*.38*sin(3*PI*u)*(1-u));
         break
       }
     }
   }
   // The lanterns take first. Light spreads through the panes behind them.
   for(const {k,r,g,b,at} of lights){
     const u=smooth(at,at+.16,t);
     paint[k]=round(45+(r-45)*u);
     paint[k+1]=round(41+(g-41)*u*u);
     paint[k+2]=round(39+(b-39)*u)
   }
   position.needsUpdate=normal.needsUpdate=tint.needsUpdate=true
 }
}
