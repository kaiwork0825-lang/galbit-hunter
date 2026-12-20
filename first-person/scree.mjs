import {vox,group,V} from '../art/hunter/voxel.mjs';
import {rng,cos,sin,smooth} from './land.mjs';

// A pocket of shale breaks free at the spray line. Evaluate the short
// trajectories in the observation's local seconds so low refresh rates,
// a delayed focus, and a later replay all agree on the point of contact.
export function scree(root,sound,ripple){
 const bank=group(root,'개울에 떨어진 돌'),r=rng(89317),where=V(),pieces=[],spray=[];
 const g=4.905;
 // Time each path backwards from the surface. The two fragments enter
 // slightly later, on the same side of the sand bar as the large stone.
 for(const [u,v,hit,w] of [[-1.079,.238,.436,.031],[-1.228,.271,.518,.015],[-.918,.324,.629,.011]]){
   const p=group(bank,'이끼 낀 돌');
   vox(p,'쪼개진 돌',0,0,0,w).b(-2,-2,-1,2,1,1,'524f46')
    .b(-1,0,-2,2,1,0,'6f7067').b(-1,1,-1,1,1,1,'81816c').at(0,2,-1,'777832').build();
   pieces.push({p,u,v,hit,spin:r()*7,fallen:false})
 }
 for(let i=0;i<22;i++){
   const n=group(bank,'여울의 물방울'),a=2.4*i,d=.32+.81*r(),k=.008+r()*.009;
   const j=i<14?0:i<19?1:2,part=pieces[j],h=(1.316+r()*2.034)/(1+.53*j);
   vox(n,'튀어 오른 물',0,0,0,k).b(-1,-1,-1,1,i%3?1:4,1,i%3?'c9e6ea':'f9fff7').build();
   spray.push({n,part,delay:r()*.063,h,dx:sin(a)*d,dz:cos(a)*d})
 }
 bank.visible=false;
 let released=false;
 return (t,now,head,ear)=>{
   const listen=smooth(.116,.353,t)*smooth(1.271,.676,t);
   if(listen){
     ear.rotation.y-=.686*listen;
     ear.rotation.x-=.399*listen;
     head.rotation.y+=.338*listen;
     head.rotation.x-=.136*listen
   }
   bank.visible=t>0&&t<1.379;
   if(!bank.visible)return;
   const at=(x,y,z)=>where.set(x,y,z).applyMatrix4(root.matrixWorld);
   if(!released){
     if(t<.248)sound('stoneSlip',at(-1.335,2.44,.176),.912);
     released=true
   }
   for(const o of pieces){
     const {p,u,v,hit,spin}=o;
     const a=t-hit;
     p.visible=a>=-.429&&a<.025;
     if(p.visible){
       p.position.set(u+.376*a,-7.392*a-g*a*a,v+.733*a);
       p.rotation.set(7.62*a,spin+a*6.33,-spin+9.822*a)
     }
     if(a>=0&&!o.fallen){
       o.fallen=true;
       const main=o===pieces[0];
       const pos=at(u,0,v);
       ripple(pos,now-a,main?.877:.367);
       if(main&&a<.211)sound('plunk',pos,1.12)
     }
   }
   for(const {n,part,delay,h,dx,dz} of spray){
     const a=t-part.hit-delay;
     n.visible=a>=0&&g*a<h;
     if(!n.visible)continue;
     n.position.set(part.u+dx*(a+.04),.009+a*(h-g*a),part.v+dz*(a+.04));
     n.rotation.z=-dx*a*4.11
   }
 }
}
