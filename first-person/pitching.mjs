import {T} from '../art/hunter/voxel.mjs';
import {Blocks} from './blocks.mjs';
import {cos,sin,smooth,max,PI} from './land.mjs';

// Keep the kit and the real dyed canvas in a single temporary batch. Each
// range moves from its original vertices, so pausing and redrawing the same
// instant cannot accumulate drift. Shadows and reflections share the pose.
export function pitchTent(node,material,x,y,z,draw){
 const b=new Blocks(node,material,'천막 설치',0),parts=[];
 const positions=b.chunk(0,0).pos;
 draw(b,(name,side=0,row=0)=>{
   parts.push({name,side,row,start:positions.length,base:b.transform.y-y})
 });
 for(let i=0;i<parts.length;i++)parts[i].end=parts[i+1]?.start??positions.length;
 const [mesh]=b.flush(),geometry=mesh.geometry;
 const position=geometry.attributes.position,normal=geometry.attributes.normal;
 position.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage);
 const out=position.array,n=normal.array,rest=out.slice(),norm=n.slice();
 geometry.boundingSphere.radius+=.75;

 // Scale at a local hinge, then rotate around its horizontal axis.
 function pose(p,ox,oy,oz,sx,sy,sz,dx=0,dy=0,dz=0,pitch=0){
   if(!sx&&!sy&&!sz){
     for(let i=p.start;i<p.end;i+=3){out[i]=x;out[i+1]=y;out[i+2]=z}
     return
   }
   const a=cos(pitch),b=sin(pitch);
   const cx=x+ox,cy=y+oy,cz=z+oz;
   for(let i=p.start;i<p.end;i+=3){
     const h=(rest[i+1]-cy)*sy,d=(rest[i+2]-cz)*sz;
     out[i]=cx+dx+(rest[i]-cx)*sx;
     out[i+1]=cy+dy+h*a-d*b;
     out[i+2]=cz+dz+h*b+d*a;
     n[i+1]=Math.round(norm[i+1]*a-norm[i+2]*b);
     n[i+2]=Math.round(norm[i+1]*b+norm[i+2]*a)
   }
 }
 return t=>{
   const spread=smooth(.58,1.4,t);
   const cloth=smooth(.91,1.47,t);
   const rear=smooth(1.68,2.27,t),front=smooth(1.99,2.54,t);
   for(const p of parts){
     const {name,side,row}=p,q=(row+.5)/16;
     switch(name){
       case 'strap':{
         const u=smooth(.27,.67,t-.073*side),k=1-u*u;
         pose(p,.2+.49*side,p.base,1.15,k,k,k,.48*u*side,.19*sin(PI*u),.16*u,.51*u);
         break
       }
       case 'bundle':{
         const k=1-spread;
         pose(p,.2,p.base+.18,1.15,1-spread**5,k,k,-.2*spread,
           (.027-p.base)*spread+.154*sin(PI*spread),-2.57*spread,-5.56*spread);
         break
       }
       case 'floor':
         pose(p,0,0,1.465,smooth(.52,.89,t),spread,spread);
         break;
       case 'pole':{
         // The two poles lie along the groundsheet. Pivot about each foot,
         // with a short recoil as the peg seats in the ground.
         const dt=t-(side>0?.38:0),up=smooth(1.18,2,dt);
         const k=smooth(1,1.4,dt),hit=sin(PI*smooth(1.87,2.12,dt));
         pose(p,0,0,1.46*side,k,k,k,.17*side*(1-up),.215*(1-up)-.054*hit,
           0,side*((up-1)*PI*.5+.026*hit));
         break
       }
       case 'roof':{
         // First pull the ridge up between the poles, then let each roll
         // unwind down the slope. The folded edge follows a shrinking arc.
         const u=smooth(2.14,3.61,t-.073*side);
         const folded=max(0,q-u),turn=folded*14.5;
         const radius=.124-.048*folded;
         const width=.17*(1-smooth(0,.21,u))+radius*sin(turn)-1.76*folded;
         const height=2.288*folded+radius*(1-cos(turn));
         const ripple=.058*sin(13*q-14*t)*sin(PI*u);
         for(let i=p.start;i<p.end;i+=3){
           const d=rest[i+2]-z,along=(d+1.55)/3.1;
           const lift=rear+(front-rear)*along;
           out[i]=x+cloth*(rest[i]-x+side*(width+ripple));
           out[i+1]=y+.25+cloth*(rest[i+1]-y-.25+height-1.98*(1-lift)+ripple);
           out[i+2]=z+d*cloth
         }
         break
       }
       case 'back':{
         const k=smooth(2.49+q*.94,2.81+q*.94,t);
         pose(p,0,(16-row)*.143,-1.5,k,k,k,0,0,-.06*sin(PI*k));
         break
       }
       case 'door':{
         const k=smooth(2.57+q*.94,3.15+.69*q,t);
         pose(p,.84*side*(row+.5)*.11,(16-row)*.143,1.473,k,k,k,0,0,.13*sin(PI*k));
         break
       }
       case 'hem':{
         const k=smooth(3.36,3.73,t-.046*side);
         pose(p,1.76*side,0,0,k,k,k);
         break
       }
       case 'bed':{
         const k=smooth(3.68,4.11,t);
         pose(p,-.27,.15,1.4,k,k,k);
         break
       }
       case 'pillow':{
         const k=smooth(3.94,4.22,t);
         pose(p,-.27,.32,.12,k,k,k,0,.14*sin(PI*k));
         break
       }
       case 'rug':{
         const k=smooth(3.78,4.26,t);
         pose(p,0,.072,.85,k,k,k);
         break
       }
       case 'flag':{
         const k=smooth(3.78,4.39,t);
         pose(p,0,2.59,1.47,k,smooth(3.78,4,t),k,0,0,0,.23*sin(3*PI*k));
         break
       }
       case 'lantern':{
         const k=smooth(4.06,4.58,t),lift=smooth(4.06,4.26,t);
         pose(p,1.19,.96,1.52,lift,lift,lift,(k-1)*.9,(k-1)*.36,
           .19*sin(PI*k),.47*sin(3*PI*k)*(1-k));
         break
       }
     }
   }
   position.needsUpdate=normal.needsUpdate=true
 }
}
