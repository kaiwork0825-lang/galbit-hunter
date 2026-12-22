import {attachSign,liftBoard} from './solbaram/piled-sign.mjs';
import {T,V,group,vox} from '../art/hunter/voxel.mjs';
import {grip} from './craft-tools.mjs';
import {sin,cos,smooth,damp,clamp,PI,mix} from './land.mjs';

export function charcoalPass(c){
 const m=c.tale.modal;
 if(m?.node?.id!=='name'||m.at!==2)return null;
 m.handTime??=c.now-m.time;
 const end=m.handEnd=6.477,t=c.now-m.handTime;
 return {t,end,lean:smooth(.03,.96,t)*smooth(end,end-1.14,t),distance:1.29,turn:.25,tilt:.373,
   name:'한솔의 목탄화',verb:t<1.2?'발자국 확인':t<3.96?'얼굴 그리기':'왼쪽 귀 표시'}
}
const W=320,H=176,bw=14.47,bh=7.966;
function canvas(){
 const sheet=document.createElement('canvas');sheet.width=W;sheet.height=H;
 const g=sheet.getContext('2d');g.imageSmoothingEnabled=false;return g
}
function mark(t){
 const k=clamp((t-1.056)/2.976);
 const a=PI*6*k;
 const sweep=[233-54*cos(a)+.78*sin(12*a),29+91*k+4*sin(a*2)];
 if(t<=4.032)return sweep;
 const finish=clamp((t-4.239)/.443);
 const angle=2.09-finish*PI*2.138;
 const bend=smooth(4.032,4.241,t);
 return [mix(sweep[0],268+21*cos(angle),bend),mix(sweep[1],32+20*sin(angle),bend)]
}
// The small woodcut is the very one used in the lake's two comparison
// cards. The hunter's three-toed print is visible before the first stroke.
export function sketch(){
 const source=canvas(),mask=canvas(),sheet=canvas(),page=canvas();
 source.save();source.translate(154,82);source.scale(6.675,5.91);
 StoryArt.comparison(source,{q:{lake:0}},'pair',0,0);
 source.restore();
 page.fillStyle='#efcf93';page.fillRect(0,0,W,H);
 page.fillStyle='#e5be80';page.fillRect(0,0,155,H);
 page.fillStyle='#f5d7a3';page.fillRect(6,0,147,H);
 page.fillStyle='#ae7241';page.fillRect(156,0,2,H);
 page.fillStyle='#c9904f';page.fillRect(161,0,1,H);
 page.drawImage(source.canvas,0,0,155,H,0,0,155,H);
 page.font=MenuArt.font(17,'journal');page.fillStyle='#66341c';
 page.textAlign='center';page.fillText('오른쪽 앞발',79,149);
 page.fillStyle='#9d5633';page.fillRect(181,153,108,2);
 const texture=new T.CanvasTexture(sheet.canvas);
 texture.colorSpace=T.SRGBColorSpace;
 texture.magFilter=T.NearestFilter;texture.minFilter=T.LinearMipmapLinearFilter;
 let previous=-1;
 function draw(t){
   const value=clamp((t-1.056)/3.791);
   if(value===previous)return;
   previous=value;
   sheet.drawImage(page.canvas,0,0);
   if(value){
     mask.clearRect(0,0,W,H);mask.lineJoin=mask.lineCap='round';
     mask.lineWidth=42;mask.strokeStyle='#fff';mask.beginPath();mask.moveTo(...mark(1.056));
     for(let i=0;i<Math.min(4.032,t)-1.056;i+=.013)mask.lineTo(...mark(1.056+i));
     mask.stroke();
     mask.globalCompositeOperation='source-in';mask.drawImage(source.canvas,0,0);
     mask.globalCompositeOperation='source-over';
     sheet.drawImage(mask.canvas,169,0,151,H,169,0,151,H);
     if(t>4.256){
       sheet.strokeStyle='#933e21';sheet.lineWidth=3;
       sheet.beginPath();sheet.moveTo(...mark(4.256));
       for(let i=4.256;i<Math.min(t,4.71);i+=.014)sheet.lineTo(...mark(i));
       sheet.stroke()
     }
     if(value>=1){
       sheet.fillStyle='#783a1e';sheet.font=MenuArt.font(20,'journal');sheet.textAlign='center';
       sheet.fillText('반달귀',235,148)
     }
   }
   texture.needsUpdate=true
 }
 return {texture,draw}
}

export function woodcutter(a,waist,head,c){
 const {hands,move}=grip(waist);
 const board=group(hands[1],'한솔의 목탄화',-8.44,2.84,-.28);
 const backing=vox(board,'나무껍질 화판',0,0,0,.121);
 backing.b(-63,-36,-7,64,36,-2,'563421',2).b(-62,-35,-4,62,35,-1,'bb7542',1)
   .b(-60,-33,-2,60,34,0,'d9a768');
 for(let i=0;i<3;i++)backing.b(-3,-26+25*i,0,4,-23+25*i,2,'8c4d24');
 backing.b(-51,-44,-5,-43,-32,-3,'a04326').build();
 attachSign(board);
 const {texture,draw}=sketch();
 const page=new T.Mesh(new T.PlaneGeometry(bw,bh),new T.MeshLambertMaterial({map:texture}));
 page.name='세 발가락과 반달 모양의 귀';page.position.z=.074;board.add(page);
 const pencil=group(waist,'한솔의 목탄');
 const lead=vox(pencil,'그을린 가지',0,0,0,.216);
 lead.b(0,0,0,1,4,1,'251c1a').b(-1,3,-1,2,18,2,'352525',1)
   .b(-1,15,-1,2,32,2,'66402c',1).b(-1,13,-1,2,18,2,'ba8546',1)
   .b(0,4,1,2,12,2,'805640').build();
 const tip=V(),diff=V(),up=V(0,1,0);
 let holding=0,lean=0,paint=0,previous=-1;
 function pose(now,dt,d,talking){
   const m=c.tale.modal;
   const active=talking&&m?.person===a&&m.node.id==='name';
   const act=active&&charcoalPass(c);
   const t=act?.t||0;
   if(active)paint=t;
   holding=damp(holding,active?1:0,8.45,dt);
   lean=damp(lean,act?.lean||0,11,dt);
   board.visible=holding>.011;
   pencil.visible=board.visible;
   if(!board.visible){previous=-1;return}
   liftBoard(board,head,active?m:null,c,dt);
   const reach=smooth(.427,1.085,t)*smooth(5.075,4.618,t);
   const x=8.77-.75*lean,breath=.17*sin(now*1.72);
   const y=2.96+1.83*holding-.36*lean+breath;
   move(1,x,y,11.77+.66*holding+.64*lean,-.29-.124*lean,-.023+.019*lean,.028*cos(now*1.39));
   const [px,py]=mark(t);
   const tx=(px/W-.5)*bw,ty=(.5-py/H)*bh;
   const u=hands[1];
   tip.set(tx,ty,.108).add(board.position).applyQuaternion(u.quaternion).add(u.position);
   move(0,mix(-9.56,tip.x-5.49,reach),mix(1.04+breath,tip.y-2.551,reach),mix(7.16,tip.z+1.87,reach),-.098,-.21,.26);
   head.rotation.x+=lean*.474+.042*reach*cos(t*11);
   head.rotation.y+=.053*lean+.039*reach*tx;
   if(active&&previous>=0&&t>previous&&t-previous<.29){
     for(const point of [1.02,1.994,2.97,4.034]){
       if(previous<point&&t>=point)MarshAudio.play('sketchLine')
     }
   }
   previous=t
 }
 function rig(){
   if(!board.visible)return;
   const scale=Math.max(.014,smooth(.01,.91,holding));board.scale.setScalar(scale);
   const reach=smooth(.427,1.085,paint)*smooth(5.075,4.618,paint);
   const [px,py]=mark(paint);
   const h=hands[0],u=hands[1];
   tip.set((px/W-.5)*bw,(.5-py/H)*bh,.11).add(board.position).applyQuaternion(u.quaternion).add(u.position);
   pencil.position.set(2.81,3.96,1.96).add(h.position).lerp(tip,reach);
   diff.copy(h.position).sub(pencil.position);
   pencil.scale.set(scale,scale*(diff.length()+1.72)/6.91,scale);
   pencil.quaternion.setFromUnitVectors(up,diff.normalize());
   draw(paint)
 }
 return {pose,rig}
}
