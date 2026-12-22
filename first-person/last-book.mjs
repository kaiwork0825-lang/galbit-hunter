import {quillCount,quillHolder} from './two-quills.mjs';
import {habitatStamp} from './fen-stamps.mjs';
import {winterInk,bindingShade,lastReed} from './binding.mjs';
import {pageMark} from './river-ink.mjs';
import {T,group} from '../art/hunter/voxel.mjs';
import {fieldBrush} from './field-hands.mjs';
import {glove} from './wool-glove.mjs';
import {clamp,PI,sin,cos,smooth,mix} from './land.mjs';

function leaf(width,height){
 const a=document.createElement('canvas');a.width=width;a.height=height;
 const g=a.getContext('2d');g.imageSmoothingEnabled=false;return g
}
// A series of shallow sweeps follows the grain of the paper. Only graphite
// touched by a sweep is revealed. The original drawing remains pixel exact.
function stroke(k){
 const a=7*PI*k;
 return [51-43*cos(a)+1.67*sin(8*a),10+66*k+2.1*sin(2*a)+1.313*sin(7*a)]
}
function tape(g,order){
 if(order.length!==3||order.some(id=>!Number.isInteger(id)||id<0||id>4))return;
 g.save();
 g.translate(297,162);g.rotate(.043);
 const b=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 b(-29,-103,64,217,'#754b2e4a');
 b(-30,-107,61,216,'#ba8a50');
 b(-29,-106,59,214,'#f7da99');
 for(const x of [-27,26])for(let j=0;j<27;j++)b(x,8*j-103,1,4,'#924a27aa');
 for(let i=0;i<3;i++){
   const y=(i-1)*65;
   g.save();g.translate(0,y);
   g.rotate([-.127,.071,-.089][i]);g.scale(1.357,1.357);
   habitatStamp(g,order[i]);g.restore();
   if(i!==2){
     b(-3,y+29,7,2,'#9c592d');b(-1,y+31,3,2,'#9c592d')
   }
 }
 for(const sign of [-1,1]){
    b(-14,sign*103-4,28,7,'#8a6238');b(-14,sign*103-4,28,4,'#d4ad6e')
 }
 g.restore()
}
export function pages(q={}){
 const source=leaf(480,270),image=leaf(102,84),paper=leaf(756,340);
 const sheet=leaf(756,340),mask=leaf(102,84);
 Afterword.notebook(source,5.1);
 Afterword.engraving(image);
 paper.drawImage(source.canvas,51,46,378,170,0,0,756,340);
 function line(g,v,x,y,size,ink='#54301f'){
   g.font=MenuArt.font(size,'journal');g.textAlign='center';g.fillStyle=ink;
   g.fillText(v,x,y)
 }
 line(paper,'도윤의 그림',184,38,24);
 line(paper,'반달귀',566,38,24);
 line(paper,'오른쪽 앞발  ·  바깥 발가락이 없다',191,311,18,'#77462a');
 pageMark(paper,q);
 winterInk(paper,q);bindingShade(paper,q);
 tape(paper,q.visits||[]);
 const texture=new T.CanvasTexture(sheet.canvas);
 texture.colorSpace=T.SRGBColorSpace;texture.generateMipmaps=false;
 texture.magFilter=texture.minFilter=T.LinearFilter;
 let prev=-1;
 function redraw(t){
   const k=clamp((t-5.89)/5.47),label=smooth(10.85,11.47,t);
   if(prev===k+label)return;
   prev=k+label;
   sheet.drawImage(paper.canvas,0,0);
   if(k>0){
     let art=image.canvas;
     if(k<1){
       mask.clearRect(0,0,102,84);mask.lineWidth=18;mask.lineCap='round';mask.lineJoin='round';
       mask.beginPath();mask.moveTo(...stroke(0));
       for(let i=0;i<k*290;i++)mask.lineTo(...stroke(i/290));
       mask.lineTo(...stroke(k));mask.stroke();
       mask.globalCompositeOperation='source-in';mask.drawImage(image.canvas,0,0);
       mask.globalCompositeOperation='source-over';
       art=mask.canvas
     }
     sheet.drawImage(art,417,36,298,256)
   }
   if(label>0){
     sheet.globalAlpha=label;
     line(sheet,'왼쪽 귀에 반달이 졌다',566,311,19,'#764323');
     sheet.globalAlpha=1
   }
   texture.needsUpdate=true
 }
 return {texture,redraw}
}
export function charcoalPencil(ctx,book,name){
 const child=group(book,name);
 const {box,finish}=ctx.brush(child,'짧아진 목탄 연필');
 for(let i=0;i<32;i++){
   const h=i<2?.004:i<4?.008:.012;
   box(i*.004,-i*.0019,.004+i*.0044,h,h,h,i<2?0x3a2f2b:i<4?0xdca866:i<29?0x653827:0x261d21);
   if(i>3&&i<29)box(i*.004,-i*.0019+.009,.006+i*.0044,.006,.003,.009,0xba7a41)
 }
 finish();
 const write=glove(ctx,child,1);
 write(.056,-.074,.064,1,-.47,.653);
 return child
}
function pencil(ctx,book){
 const child=charcoalPencil(ctx,book,'그림을 새기는 오른손');
 return t=>{
   const lift=smooth(5.298,5.873,t)*(1-smooth(11.37,12.09,t));
   child.visible=lift>.001;
   if(!child.visible)return;
   const k=clamp((t-5.89)/5.47),[x,y]=stroke(k),h=1-lift;
   child.position.set(.627*((417+x*298/102)/756-.5)+.183*h,.282*(.5-(36+y*256/84)/340)-.227*h,
    .008+.064*h+.002*sin(74*t));
   child.rotation.set(.04*sin(t*4),-.088*sin(k*7*PI),.1*sin(t*1.81)+.254*h)
 }
}
export function lastBook(view,root,q){
 const ctx=fieldBrush(view.material);
 const {box,node,finish}=ctx.brush(root,'마지막 수첩');
 box(0,-.156,-.026,.669,.309,.022,0x583023);
 box(0,-.152,-.015,.654,.302,.011,0xa66138);
 for(const d of [-1,1]){
   box(.16*d,-.146,-.011,.315,.293,.011,0xad7443);
   box(.16*d,-.144,-.007,.312,.288,.009,0xe9c788);
   box(.162*d,-.143,-.005,.308,.286,.01,0xe6c485);
   box(.31*d,-.14,.001,.016,.281,.005,0xbb854e)
 }
 box(.249,-.173,-.013,.019,.041,.003,0x9f321e);
 box(.255,-.173,-.011,.004,.041,.002,0xdb5c2d);
 finish();
 const count=q.finalQuills??quillCount(q);
 const edge=count?group(node,'마지막 장의 깃',.224,.018,-.018):null;
 const quills=edge?quillHolder({material:view.material,brush:ctx.brush},edge):null;
 if(edge)edge.scale.setScalar(.706);
 const {texture,redraw}=pages(q);
 const spread=new T.Mesh(new T.PlaneGeometry(.627,.282),new T.MeshBasicMaterial({map:texture}));
 spread.userData.visits=(q.visits||[]).slice();spread.name='도윤의 그림 옆에';spread.position.z=.006;node.add(spread);
 const grasp=glove(ctx,node,-1);
 grasp(-.312,-.114,.011,1,-.179,.873);
 const sketch=pencil(ctx,node),reed=lastReed(ctx,node,q);
 view.skipReflection.push(node);
 const dx=edge?-.044:0,dz=edge?-.072:0;
 return {node,dx,dz,frame(eye,t){
   const lift=smooth(1.98,3.64,t),sink=smooth(13.12,14,t);
   node.visible=lift>0&&sink<1;
   if(!node.visible)return;
   const close=smooth(3.32,5.16,t),breath=sin(1.85*t);
   const y=mix(-.57,-.193,lift)+.201*close-.233*sink;
   node.position.set(-.056*(1-close)-.044*sink+dx*close,y+.0015*breath,-.627+.119*close-.025*sink+dz*close);
   node.position.applyQuaternion(eye.quaternion).add(eye.position);
   node.quaternion.copy(eye.quaternion);node.rotateX(-.41+.355*close-.36*sink);
   node.rotateY(.148*(1-close)+.012*sin(t*.937));node.rotateZ(.068*(1-close)+.005*breath+.05*sink);
   redraw(t);sketch(t);reed?.(t);
   quills?.(count,t,.087*sin(2.213*t))
 },release(){
   const i=view.skipReflection.indexOf(node);
   if(i>=0)view.skipReflection.splice(i,1);
   texture.dispose();spread.material.dispose()
 }}
}
