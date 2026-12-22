import {smooth,sin} from './land.mjs';

export function signalTime(m){
 if(m.film!=='falls'||m.canyonAt===undefined)return -10;
 return m.time-m.canyonAt
}
export const heldOpen=t=>smooth(0,.455,t)*smooth(1.88,1.22,t);

// The lens leaves the face while the hand moves. The brass, knots,
// coat cuff and glove are the very same blocks as in the first scene.
export function handUp(m,bank,eye){
 const a=signalTime(m);
 if(a<0||!bank.call)return;
 const {root,call:{node,response}}=bank,hold=heldOpen(a);
 node.visible=hold>.001;
 if(!node.visible)return;
 const up=smooth(.126,.625,a)*smooth(1.682,1.13,a);
 const note=sin(14.6*(a-.514))*smooth(.498,.55,a)*smooth(1.415,1.257,a);
 const f=eye.fov/49;
 node.position.set((.225-.145*up)*f,(-.41+.287*up+.0027*note)*f,-.467+.136*up);
 node.position.applyQuaternion(eye.quaternion).add(eye.position);
 root.worldToLocal(node.position);
 root.getWorldQuaternion(node.quaternion).invert().multiply(eye.quaternion);
 node.rotateX(.074+.248*up-.019*note);
 node.rotateY(-.671-.128*up);
 node.rotateZ(-.239*(1-up)+.016*note);
 node.scale.setScalar(.768*f);
 response(.041,-.042,-.031,1,-.277,.704)
}

export function respond(m,head,ear,spine){
 const a=signalTime(m);
 if(a<.55)return;
 const start=smooth(.62,1.385,a)*smooth(4.43,2.95,a);
 const tilt=smooth(.806,1.68,a)*smooth(4.07,2.338,a);
 const twitch=smooth(.584,.677,a)*smooth(1.069,.713,a)+.63*smooth(1.252,1.414,a)*smooth(1.795,1.46,a);
 head.rotation.y+=.983*start;
 head.rotation.z+=.091*tilt;
 head.rotation.x-=.081*start;
 spine.rotation.y+=.081*start;
 ear.rotation.z-=.372*twitch;
 ear.rotation.y+=.312*start
}

export function fieldNote(g,m,d,touch){
 if(m.film!=='falls')return;
 const {cut,word,rect}=d;
 const n=signalTime(m);
 if(n<0){
   if(m.step!==0||m.time<1.02)return;
   const b={x:713,y:476,w:237,h:57,i:7};
   m.buttons.push(b);
   cut(b.x+4,b.y+9,b.w-9,b.h-18,'#211c17ee',5);
   const hot=m.hot===7?'#fff6c7':'#ffc879';
   if(!touch){
     cut(731,494,25,22,hot,3);
     word('O',744,505,15,'#34261c','center',0)
   }
   word('짧게 두 번 불기',touch?832:845,506,16,hot,'center',1,'journal');
   return
 }
 if(n>4.55||m.step===2)return;
 const line=n<1.448?'':n<2.529?'바위벽에서 되돌아온 두 음':'…또 네가 옆에 있는 줄 알았어.';
 if(!line)return;
 g.save();
 const accent=n<2.529?'#bdded6':'#ffe3ab';
 const y=394;
 g.globalAlpha*=smooth(1.46,1.74,n)*smooth(4.55,4.132,n);
 const wash=g.createLinearGradient(296,0,664,0);
 for(const [x,c] of [[0,0],[.16,.73],[.53,.89],[.86,.73],[1,0]])wash.addColorStop(x,'rgba(29,21,19,'+c+')');
 rect(296,y-15,368,32,wash);
 word(line,480,y,17,accent,'center',1,'journal');
 g.restore()
}
