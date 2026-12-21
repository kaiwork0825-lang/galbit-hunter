import {T,group,vox,V} from '../art/hunter/voxel.mjs';
import {grip} from './craft-tools.mjs';
import {sin,cos,smooth,clamp,damp,round,mix} from './land.mjs';

// The source game's surveyor draws the same terrain as M, at the local
// scale of a single field sheet. No secrets or live animal positions are
// exposed by the guides; they only mark places already in their dialogue.
export function chart(w,h,x,y,unit,scale=3){
 const canvas=document.createElement('canvas');
 canvas.width=w*scale;canvas.height=h*scale;
 const g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
 const terrain=Atlas.chart(w,h,x,y,unit);
 g.drawImage(terrain,0,0,w*scale,h*scale);
 g.fillStyle='#f7e8b52b';g.fillRect(0,0,w*scale,h*scale);
 const here=p=>({x:round((p.x-x)*scale/unit),y:round((p.y-y)*scale/unit)});
 const mark=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(round(x),round(y),w,h)};
 const line=(x,y,u,v,r,c)=>{
   const n=Math.max(1,Math.hypot(u-x,v-y));
   for(let j=0;j<=n;j+=1.25)mark(mix(x,u,j/n)-r*.5,mix(y,v,j/n)-r*.5,r,r,c)
 };
 const label=(word,x,y,w,col='#6b381e',size=22)=>{
   const a=clamp(round(x-w*.5),3,canvas.width-w-3),b=clamp(round(y-15),3,canvas.height-33);
   mark(a-2,b+2,w+4,30,'#794522');
   mark(a,b,w,30,'#ffe6ae');
   g.font=MenuArt.font(size,'journal');g.textBaseline='middle';g.textAlign='center';g.fillStyle=col;
   g.fillText(word,a+w*.5,b+15,w-3)
 };
 const title=(name,at='east')=>{
   const x=at==='east'?canvas.width-68:66,y=24;
   mark(x-58,y-18,116,36,'#f7cc73');
   mark(x-56,y-16,112,32,'#53311f');
   g.font=MenuArt.font(22,'journal');g.fillStyle='#ffeec5';g.textAlign='center';g.textBaseline='middle';
   g.fillText(name,x,y,102)
 };
 return {canvas,g,here,line,label,title,mark}
}
export function rosette(g,x,y,ink,r=17){
 g.save();g.beginPath();g.arc(x,y,r,0,Math.PI*2);
 g.fillStyle='#ffeab5';g.fill();g.lineWidth=4;g.strokeStyle=ink;g.stroke();g.restore()
}
export function drawHide(d,origin,first){
 const {x,y}=origin,ink=first?'#185349':'#8b3022';
 rosette(d.g,x,y,ink,17);
 d.mark(x-10,y-7,20,16,ink);
 d.mark(x-13,y-10,26,5,ink);
 d.mark(x-7,y-3,14,5,'#ffe2af');
 if(first)d.mark(x-4,y+5,8,2,'#ffde89');
 else for(const j of [-1,1])d.mark(x+4*j-2,y+5,4,2,'#ffde89');
 d.label(first?'북쪽':'동쪽',first?x+61:x-61,y,64,ink)
}
function stick(waist){
 const node=group(waist,'지도에 댄 나뭇가지');
 const oak=vox(node,'나무 지시봉',0,0,0,.148);
 oak.b(-1,0,-1,2,38,2,'6e3624').b(-2,33,-2,3,59,3,'98532f',1)
   .b(-2,29,-2,3,33,3,'e8ac45',1).b(-2,1,-2,3,4,3,'be4224',1)
   .b(0,-2,0,1,1,1,'452623').build();
 return node
}
// The drawing is replaced only on a page turn or when a new playthrough
// changes the hides. Both the pointing tip and wrist follow the board's
// transformed paper, including the brief handover from a previous pose.
export function fieldBoard(waist,name,w=16.16,h=10.66){
 const {hands,move}=grip(waist),palm=hands[1],notes=palm.getObjectByName('Notes');
 const board=group(palm,name,-w*.5-.85,h*.5-1.37,1.708);
 const plank=vox(board,'가죽을 덧댄 조사판',0,0,0,.136);
 const a=round(w*.5/.136),b=round(h*.5/.136);
 plank.b(-a-4,-b-4,-9,a+4,b+4,-3,'64341b',2)
   .b(-a-3,-b-3,-4,a+3,b+3,-1,'af6c31',2)
   .b(-a-1,-b-1,-1,a+1,b+1,1,'efcd8f',1)
   .b(-7,b-1,-2,8,b+5,3,'674527',1)
   .b(-2,b,2,3,b+4,4,'dac178').build();
 const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial());
 face.name='손에 펼친 지도';face.position.set(0,0,.154);board.add(face);
 const pointer=stick(waist),tip=V(),direction=V(),up=V(0,1,0);
 let card=null,last=null,amount=0,tracing=0,age=0,lean=0,episode=null;
 board.visible=pointer.visible=false;
 function rig(){
   if(!board.visible)return;
   const k=Math.max(.01,smooth(.006,.89,amount));
   board.scale.setScalar(k);
   const arm=hands[0];
   calcTip();
   pointer.position.set(1.68,4.36,2.72).add(arm.position).lerp(tip,tracing);
   direction.copy(arm.position).sub(pointer.position);
   pointer.scale.set(k,k*1.842,k);
   pointer.quaternion.setFromUnitVectors(up,direction.normalize())
 }
 function calcTip(){
   const p=card.point;
   tip.set((p.x/card.canvas.width-.5)*w,(.5-p.y/card.canvas.height)*h,.21+(card.liftTip||0));
   tip.add(board.position).applyQuaternion(palm.quaternion).add(palm.position)
 }
 function pose(t,dt,session,source,build,focus){
   if(session){
     if(source!==last){
       last=source;card=build();
       const map=new T.CanvasTexture(card.canvas);
       map.colorSpace=T.SRGBColorSpace;map.magFilter=T.NearestFilter;
       face.material.map?.dispose();face.material.map=map;face.material.needsUpdate=true;
       face.userData.targets=card.targets||[]
     }
     if(episode!==session){episode=session;age=0}
     age+=dt;
     const e=card.update?.(age,session);
     if(e)face.material.map.needsUpdate=true
   }else{episode=null;age=0}
   amount=damp(amount,session?1:0,8.136,dt);
   board.visible=pointer.visible=amount>.013;
   if(notes)notes.visible=!board.visible;
   if(!board.visible)return false;
   lean=damp(lean,focus,10.21,dt);
   const z=12.48+.471*lean,shiver=.096*sin(t*1.78);
   move(1,8.831,4.147+shiver-.26*lean,z,-.137-.068*lean,-.031+.024*sin(t),.018*sin(t*1.043));
   calcTip();
   tracing=damp(tracing,session?card.press:0,13,dt);
   const r=tracing;
   // Guide the pointer across the sheet with the elbow kept clear of the
   // lower edge. The far bank is reached with the stick, not the sleeve.
   const east=smooth(-4.8,5.76,tip.x);
   const x=clamp(-11.18+east*2.01+.151*tip.x,-12.1,-7.84);
   const tuck=card.lowerHand||0;
   const y=clamp(tip.y-4.1+3.49*east,4.03,8.68)-tuck;
   const zHand=clamp(tip.z+2.93-.49*east,14.38,16.441);
   move(0,mix(-11.952,x,r),mix(2.89,y,r),mix(11.836,zHand,r),-.114,.103,.156);
   return {press:r,tip,lean,age}
 }
 return {pose,rig,board}
}
