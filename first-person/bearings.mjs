import {PI,atan2,round,sin,cos,clamp} from './land.mjs';

export const points=['북','북동','동','남동','남','남서','서','북서'];
export const bearing=yaw=>points[(round(yaw*4/PI)%8+8)%8];
export function windAt(c){
 if(!c.tale?.q?.read.includes('post')||c.tutorial)return;
 const w=Moontrail.wind(c);
 const yaw=atan2(w.x,-w.y);
 return {yaw,strength:w.strength,name:bearing(yaw)}
}

// The atlas is north-up. Reading the optical axis instead of the last
// walking direction also works when standing still or moving sideways.
export function survey(eye){
 function view(zoom){
   const yaw=-eye.rotation.y,F=Math.atan(1/eye.projectionMatrix.elements[0]);
   const reach=clamp(22+zoom*5,25,66);
   return {yaw,F,reach,dir:bearing(yaw),dx:sin(yaw),dy:-cos(yaw)}
 }
 function sector(g,x,y,zoom){
   const {yaw,F,reach:r}=view(zoom);
   g.save();
   g.translate(x,y);g.rotate(yaw);
   const fall=g.createRadialGradient(0,0,3,0,0,r);
   fall.addColorStop(0,'#ffb33bda');fall.addColorStop(.6,'#ffc75c8a');
   fall.addColorStop(1,'#fff5ad24');
   const a=-PI*.5-F,b=a+2*F;
   g.beginPath();g.moveTo(0,0);g.arc(0,0,r,a,b);g.closePath();
   g.fillStyle=fall;g.fill();
   g.strokeStyle='#7b3d20a3';g.lineWidth=1;g.stroke();
   g.beginPath();g.arc(0,0,r-1,a,b);
   g.lineWidth=2;g.strokeStyle='#fff2a8';g.stroke();
   g.beginPath();g.moveTo(0,-21);g.lineTo(7,-8);
   g.lineTo(0,-11);g.lineTo(-7,-8);g.closePath();
   g.lineJoin='round';g.lineWidth=3;g.strokeStyle='#432619';g.stroke();
   g.fillStyle='#ff8a39';g.fill();
   g.beginPath();g.moveTo(0,-21);g.lineTo(0,-11);g.lineTo(-7,-8);g.closePath();
   g.fillStyle='#ffeeaf';g.fill();g.restore()
 }
 return {view,sector}
}

// This points downwind, along the same vector used for the scented cloth
// and scent detection. Only hunters who read the marker can interpret it.
export function windStrip(p,c,yaw,x,y){
 const w=windAt(c);
 if(!w)return;
 const {g,text,bevel,rect}=p;
 bevel(x,y,113,23,'#211515d9',3);
 g.save();g.translate(x+15,y+11);g.rotate(w.yaw-yaw);
 rect(-1,-4,2,10,'#ffe5ac');
 for(let k=0;k<5;k++)rect(-k,-7+k,2*k+1,1,'#f49c66');
 for(const s of [-1,1])for(let k=0;k<3;k++)rect(s*(3-k)-1,3+k,2,2,'#e07846');
 g.restore();
 text('바람',x+30,y+12,12,'#e3c498');
 text(w.name+'쪽',x+62,y+12,12,'#fff3d4');
 for(let i=0;i<3;i++)rect(x+96+i*4,y+13-i*3,2,4+i*3,w.strength>.19+i*.256?'#f5c077':'#816851')
}
