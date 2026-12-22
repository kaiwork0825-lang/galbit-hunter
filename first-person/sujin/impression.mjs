import {T,V,group,vox} from '../../art/hunter/voxel.mjs';
import {grip} from '../craft-tools.mjs';
import {sin,cos,smooth,mix,rng,damp} from '../land.mjs';

// One tracing, different readings. The boots do not change when later
// chapters reveal who knotted the missing piece of the sole back on.
const sheets=new Map(),paper='#eed29b',ink='#49321e',red='#913d26';
export function outline(g,x,y,k,type,angle=0,color=ink){
 g.save();
 g.translate(x,y);g.rotate(angle);g.scale(k,k);
 if(type!=='patched')StoryArt.paw(g,type,color);
 else{
    StoryArt.paw(g,'boot',color);
    g.fillStyle=paper;
    g.fillRect(2,6,3,3);
    for(let i=0;i<3;i++){
      g.fillRect(2-i,5+i,4,1);
      g.fillStyle=red;g.fillRect(5-i,5+i,2,1);
      g.fillStyle=paper
    }
 }
 g.restore()
}
export function tracing(known=false){
 if(sheets.has(known))return sheets.get(known);
 const image=document.createElement('canvas');image.width=416;image.height=248;
 const g=image.getContext('2d'),r=rng(7883);
 g.imageSmoothingEnabled=false;
 const bar=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
 const label=(txt,x,y,size,col=ink)=>{g.fillStyle=col;g.font=MenuArt.font(size,'journal');g.textAlign='center';g.fillText(txt,x,y)};
 const arc=(x,y,a,b,color,width=.96)=>{
   g.beginPath();g.strokeStyle=color;g.lineWidth=width;
   g.ellipse(x,y,a,b,-.17,.12,6.11);g.stroke()
 };
 bar(0,0,416,248,paper);
 for(let i=0;i<900;i++)bar(Math.floor(r()*416),Math.floor(r()*248),Math.floor(r()*5)+1,1,r()>.47?'#633e231e':'#ffecd246');
 for(let j=0;j<7;j++){
   bar(1,j*41,414,1,'#965c282a');
   bar(0,j*41+1,416,1,'#fff6d03d')
 }
 for(const i of [8,409])bar(i,8,1,232,'#a06338b8');
 for(const i of [8,239])bar(8,i,401,1,'#a06338b8');
 bar(9,9,398,29,'#cc945331');bar(10,38,397,1,'#91633b');
 label('불이 꺼진 자리',111,30,17);
 label(known?'뒤축의 바느질':'오른쪽 앞발',318,30,17);
 for(let j=0;j<4;j++){
   bar(210+j,2,1,245,['#b98a4e61','#94532170','#fff6d5b9','#fff2cb71'][j])
 }
 // Fire stones and the river's edge at the side of the tent.
 for(let i=0;i<10;i++){
   const a=i*.628;bar(53+22*cos(a),77+13*sin(a),8,5,'#8e6e47')
 }
 bar(44,75,28,3,'#725437');
 for(let i=0;i<4;i++){
   for(let j=0;j<42;j++)bar(10+j*4,193+i*3+sin(j*.27)*4+.21*j,4,1,'#547a7096')
 }
 for(let j=0;j<3;j++)bar(30+j*4,191-4*j,2,10+4*j,'#7b7c49');
 outline(g,155,180,1.04,'boot',-.46,'#916439');
 outline(g,129,150,1.23,'boot',-.051,'#765134');
 outline(g,143,114,1.23,'boot',.21);
 outline(g,62,162,1,'boot',.9,'#8c603e');
 outline(g,99,128,1.27,'boot',.88,'#77543a');
 outline(g,141,93,1.29,'patched',.97,'#563622');
 outline(g,178,79,1.3,'moon',-2.17);
 arc(143,106,27,35,'#803e24',1.29);
 if(!known){
   for(let i=0;i<8;i++){
     g.beginPath();g.fillStyle='#9d653123';
     g.ellipse(131+r()*18,94+r()*27,7+9*r(),11+9*r(),r()*2,0,6.283);g.fill()
   }
   for(let j=0;j<80;j++)bar(122+r()*38,87+31*r(),1+r()*4,1,'#d4ac71ae')
 }
 arc(145,105,28,35,red,1.41);
 for(let i=0;i<14;i++)bar(166+4*i,125-i*2,2,1,red);
 if(known){
   outline(g,271,119,4.46,'patched',0);
   outline(g,357,119,3.49,'boot',0,'#86613b');
   arc(287,149,16,14,red,2);
   label('도윤',273,194,16,red);label('나',357,194,16)
 }else{
   outline(g,318,121,5.63,'moon',0);
   arc(362,104,17,21,red,1.72);
   for(let j=0;j<6;j++)bar(362,126+j*6,1,3,red);
   label('비어 있던 자리',327,187,15,red)
 }
 label(known?'도윤이 내 앞을 가로질렀다':'누구의 발이 먼저였을까',110,228,15);
 label(known?'벌어진 뒤축을 꿰맨 세 땀':'발톱은 보이지 않음',317,228,15);
 sheets.set(known,image);return image
}
export function report(c){
 const m=c.tale.modal;
 if(m?.node?.id!=='reed'||m.at!==1||m.choice===undefined)return;
 m.handTime??=c.now-m.time;
 const end=m.handEnd=5.89,t=c.now-m.handTime;
 return {t,end,lean:smooth(.09,1.3,t)*smooth(end,end-1.01,t),distance:1.193,turn:.272,tilt:.362,
   name:'수진이 간직한 현장 그림',verb:t<1.45?'그림 펴기':(m.choice===0)===(t<3.41)?'빠진 발가락':'겹친 장화 자국'}
}

export function sujin(a,waist,head,c){
 const {hands,move}=grip(waist);
 const board=group(hands[1],'수진이 간직한 그림',-8.87,2.63,-.16);
 const back=vox(board,'기름종이와 붉은 실',0,0,0,.105);
 back.b(-73,-44,-2,73,44,0,'c08b47',1).b(-72,-43,-1,72,43,0,'e4bd83',1)
   .b(-66,40,-2,-59,47,1,'863421',1).b(-63,40,-2,-61,44,1,'d76b37',1).build();
 let holding=0,atlas,old=-1;
 const staff=waist.parent.getObjectByName('Walking staff');
 const wood=group(waist,'수진의 버드나무 가지');
 const stick=vox(wood,'끝이 가는 버들가지',0,0,0,.112);
 stick.b(-1,0,-1,1,8,1,'402820').b(-2,8,-2,2,39,2,'d18a49')
    .b(-2,38,-2,2,170,2,'9d5b31').b(-2,104,-2,2,111,2,'5d3127').b(-2,154,-2,2,163,2,'6e3c23').build();
 const point=V(),tip=V(),to=V(),up=V(0,1,0),start=V();let gesture=0;
 function pose(now,dt,d,talking){
   const m=c.tale.modal,act=talking&&m?.person===a&&report(c);
   const t=act?.t||0,lean=act?.lean||0;
   holding=damp(holding,act?1:0,8.4,dt);
   board.visible=holding>.02;
   if(staff)staff.rotation.z=-.237*smooth(.01,.96,holding);
   wood.visible=board.visible&&t>1.05&&t<5.31;
   if(!board.visible){old=-1;return}
   if(!atlas){
     atlas=new T.CanvasTexture(tracing());atlas.colorSpace=T.SRGBColorSpace;
     atlas.magFilter=T.NearestFilter;atlas.minFilter=T.LinearMipmapLinearFilter;
     const image=new T.Mesh(new T.PlaneGeometry(14.91,8.9),new T.MeshLambertMaterial({map:atlas}));
     image.position.z=.09;image.name='교차한 두 사람과 한 마리';board.add(image)
   }
   const show=smooth(.29,1.24,t);gesture=smooth(1.18,1.97,t)*smooth(5.25,4.72,t);
   const breath=.19*sin(now*1.66);
   move(1,8.3-.35*lean,-1+6.43*show+breath,7.38+4.43*show+.26*lean,
     -1.16+.805*show-.04*lean,.098-.123*lean,.22*(1-show)+.022*sin(now));
   board.scale.setScalar(smooth(0,.88,holding));
   const read=smooth(2.84,3.89,t),switchTo=m?.choice===0?1-read:read;
   point.set(mix(-2.75,5.21,switchTo),.61+.11*sin(t*2),.38);
   // Stay outside the left edge of the page with a bent elbow.
   // The tip travels farther than the wrist, as on a real pointer.
   move(0,mix(-10.86,-13.32+2.61*switchTo,gesture),mix(1.51+breath,2.741+.34*breath,gesture),
     mix(7.32,11.54+.27*sin(now*2),gesture),-.229,.248,-.097-.086*switchTo);
   head.rotation.x+=.392*lean;head.rotation.y+=.08*lean+.091*gesture*switchTo;
   for(const at of [.58,1.94,3.84]){
     if(old>=0&&t-old<.4&&old<at&&t>=at)MarshAudio.play(at<1?'page':'sketchLine')
   }
   old=t
 }
 function rig(){
   if(!wood.visible)return;
   tip.copy(point).add(board.position).applyQuaternion(hands[1].quaternion).add(hands[1].position);
   start.copy(hands[0].position);start.y+=.71;start.z+=.88;
   // Lower the whole twig beyond the page between gestures. The grip
   // slides as the angle changes. The wood itself never stretches.
   wood.position.set(start.x+5.01,start.y-11.03,start.z+3.86).lerp(tip,gesture);
   wood.position.z+=Math.sin(Math.PI*gesture)*3.12;
   to.copy(start).sub(wood.position);
   wood.quaternion.setFromUnitVectors(up,to.normalize())
 }
 return {pose,rig}
}
