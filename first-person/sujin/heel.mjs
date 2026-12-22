import {PI,smooth,sin,cos,round,mix} from '../land.mjs';
import {outline,tracing} from './impression.mjs';

const paper='#eed29b',sepia='#523424',clay='#913626',green='#28524e';
function ring(g,x,y,w,h,k=1,col=clay){
 g.fillStyle=col;
 for(let i=0;i<Math.floor(112*k);i++){
   const a=1.733+6.52*i/112,r=1+.022*sin(9*a);
   g.fillRect(round(x+w*r*cos(a)),round(y+h*sin(a)),2,2)
 }
}
function label(g,s,x,y,size,c=sepia){
 g.fillStyle=c;g.font=MenuArt.font(size,'journal');
 g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y)
}
// A split image actually printed on the reverse faces of both folds.
// Keep the three red stitches identical to the mark from the first day.
export function reverse(){
 const page=document.createElement('canvas');page.width=236;page.height=274;
 const g=page.getContext('2d');
 g.fillStyle=paper;g.fillRect(0,0,236,274);
 for(let i=0;i<12;i++){
   g.fillStyle='#94543148';g.fillRect(9,9+i*23,218,1);
   g.fillStyle='#fee8bb99';g.fillRect(9,10+i*23,218,1)
 }
 for(let k=0;k<450;k++){
   g.fillStyle=k%2?'#fff0d540':'#74543524';g.fillRect((k*89)%232,(k*1411)%274,2+k%4,1)
 }
 g.fillStyle='#ad7a4a69';
 g.fillRect(116,0,3,274);g.fillRect(0,135,236,2);
 label(g,'첫눈 오던 날',118,26,21,green);
 outline(g,67,130,7.24,'patched',0);
 ring(g,92,180,24,26);
 label(g,'뒤축이',170,92,18);
 label(g,'또 벌어졌다.',170,121,16);
 label(g,'세 땀.',167,170,22,clay);
 label(g,'고맙다.',166,198,18,clay);
 label(g,'도윤',152,245,21,sepia);
 return page
}
export function bindReverse(parent,paste,drawing,j){
 const face=document.createElement('canvas');
 face.width=118;face.height=274;
 const g=face.getContext('2d');
 g.drawImage(drawing,j<0?0:118,0,118,274,0,0,118,274);
 const mesh=paste(parent,face,'지도 뒤의 세 땀',.124*j,0,-.0056,.25,.602);
 mesh.rotation.x=PI
}
export const flipped=m=>m?.detail&&m.index===3&&m.heelAt!==undefined;
export const turnTime=m=>flipped(m)?m.age-m.heelAt:-1;

export function leafTurn(m,sides,hands,grip,hinge,k,u){
 const read=m?.film==='cabin'&&m.detail&&m.index===3;
 const time=read?turnTime(m):-1;
 // The hand changes grip halfway up the edge. Lower the map with
 // the last face still in hand, then return it to its pegs.
 const rest=hinge.userData;
 const reach=smooth(.18,.77,k);
 if(read){
    rest.open=smooth(.119,1.382,u);
    rest.pinch=smooth(0,.338,time)*smooth(1.576,1.218,time);
    rest.flip=smooth(.277,1.236,time)
 }else if(k<=0)rest.open=rest.pinch=rest.flip=0;
 const flip=(rest.flip||0)*(read?1:smooth(.02,.987,k)),roll=sin(flip*PI);
 const pinch=read?rest.pinch:Math.max((rest.pinch||0)*k,roll);
 const open=read?rest.open:(rest.open||0)*smooth(0,.44,k);
 hinge.rotation.x=-PI*flip;
 hinge.position.z=-.068*roll;
 for(const j of [-1,1]){
   const i=(j+1)/2;
   const angle=j<0?.13+.77*k*(1-open):-.095-1.13*k*(1-open);
   sides[i].rotation.y=angle;
   // Both thumbs stay on the near face. As the paper turns the
   // original left and right edges recede to the opposite depth.
   hands[i].rotation.y=angle*cos(flip*PI);
   hands[i].rotation.x=-.243*roll;
   hands[i].position.z=hinge.position.z;
   grip[i](j*(.248+.014*roll),-.234*(1-pinch),.013+.018*roll,reach,-.19-.167*roll,1.13)
 }
}
export function reveal(g,c,m,d){
 const {cut,word,rect}=d;
 if(!flipped(m))return;
 const time=turnTime(m),touch=c.pointer.touch;
 if(!m.heelCompare){
   if(time<1.016)return;
   const x=102,y=477,w=344;
   m.buttons.push({i:10,x,y,w,h:42});
   cut(x,y,w,42,m.hot===10?'#805133f3':'#2a1c14ec',4);
   rect(x+5,y,w-10,2,'#b98441');
   word((touch?'':'F     ')+'수진의 그림과 맞춰 보기',x+w/2,y+21,17,'#ffda91','center',1,'journal');
   return
 }
 const age=m.age-m.heelCompare;
 const k=smooth(.352,1.66,age),mark=smooth(1.63,2.267,age);
 rect(0,0,960,540,'#0d0b0bc7');
 cut(68,70,824,372,'#170f0d',7);
 cut(68,64,824,371,'#a26434',7);
 cut(74,70,812,359,paper,4);
 g.save();g.imageSmoothingEnabled=false;
 const sx=78,sy=74;
 // Use the original field sheet. There is no second, re-drawn path.
 g.drawImage(tracing(false),0,0,209,248,sx,sy,294,349);
 rect(376,74,3,350,'#95563a');
 g.drawImage(tracing(false),106,64,73,79,391,119,238,258);
 label(g,'겹쳐 찍힌 두 발',511,96,18);
 label(g,'지도에 그린 장화',752,96,18,green);
 outline(g,741,217,9.27,'patched',0,'#966839');
 const ox=391+(141-106)*238/73,oy=119+(93-64)*258/79;
 const roll=.97*k;
 g.save();g.translate(mix(741,ox,k),mix(217,oy,k)-48*sin(PI*k));
 g.rotate(roll);
 const scale=mix(9.27,1.29*238/73,k);
 g.scale(scale,scale);
 g.fillStyle='#ffdfa65c';g.fillRect(-9,-13,18,27);
 g.globalAlpha=.84;outline(g,0,0,1,'patched',0,green);
 g.restore();
 ring(g,sx+142*294/209,sy+94*349/248,29,24,k);
 ring(g,778,281,34,31,mark);
 ring(g,ox+scale*(3.7*cos(roll)-6.5*sin(roll)),oy+scale*(3.7*sin(roll)+6.5*cos(roll)),18,19,mark);
 label(g,'세 땀',750,340,18,clay);
 if(age>1.626&&!m.heelSound){m.heelSound=true;MarshAudio.play('sketchLine',-.139)}
 label(g,age>1.64?'도윤의 장화가 내 자국을 가로질렀다.':'그림에 번진 게 바느질 자국이라면…',627,400,18,green);
 g.restore();
 word('그날 밤    ·    두 사람의 장화',480,32,22,'#ffdfa6','center',1,'journal');
 cut(356,461,248,43,'#e4b269',5);
 word((touch?'':'E    ')+'지도로 돌아가기',480,483,18,sepia,'center',0,'journal');
 m.buttons.length=0;m.buttons.push({x:356,y:461,w:248,h:43,i:10})
}
