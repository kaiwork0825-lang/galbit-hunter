import {max,min,round,smooth} from './land.mjs';

// Only a complete Q reading leaves a drawing. Keep an imprint rather
// than a reference to an animal, tree, or the life of a particle.
export function traceBark(c,mark){
 const q=c.tale?.q;
 if(!q||mark.copied||mark.hi-mark.lo<.095)return;
 const low=round((mark.lo-mark.tree.y)*100),high=round((mark.hi-mark.tree.y)*100);
 if(low<30||high>190||!Number.isFinite(low+high))return;
 const zone=Districts.index(mark.x*8,mark.z*8);
 if(zone<0||zone>=8)return;
 const edge=mark.pattern.map(([offset,width])=>round(20+offset*475)+32*round(width*174));
 q.treeStudy={low,high,zone,edge,light:mark.tree.wood===1};
 mark.copied=q.treeStudy;c.saveRequested=true
}
function valid(q){
 const a=q.treeStudy;
 return Number.isInteger(a?.low)&&Number.isInteger(a.high)&&a.low>=30&&a.high<=190&&
   a.high>a.low&&Number.isInteger(a.zone)&&a.zone>=0&&a.zone<8&&Array.isArray(a.edge)&&
   a.edge.length===12&&a.edge.every(i=>Number.isInteger(i)&&i>0&&i<384)?a:null
}

const brown='#593823',ink='#3d291f',pale='#ffebb7',red='#923d24';
// A single ground line and common vertical scale let a reader see
// which mark can be reached without rearing up. Both miniatures use
// the same measurements as the tree in the first person scene.
function woodcut(g,x,y,kind,record,amount=3){
 g.save();g.translate(x,y);
 const b=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))};
 const deer=kind==='deer',light=deer&&record.light;
 const you=kind==='you';
 for(let i=0;i<11;i++)b(-18+i*3,1-(i%3),3+i%5,2,i%3?'#b88952':'#90653c');
 if(you){
   b(-5,-35,11,23,brown);b(-7,-35,4,14,brown);b(5,-35,3,13,brown);
   b(-6,-14,5,14,brown);b(2,-14,4,14,brown);
   b(-8,-2,7,3,ink);b(2,-2,7,3,ink);
   b(-4,-44,9,10,brown);b(-8,-44,18,2,ink);b(-4,-47,10,4,ink);
   b(-4,-31,7,2,'#c77b40');b(-10,-37,4,17,ink);b(-11,-43,2,10,ink);
   for(let i=0;i<6;i++)b(-20+7*i,-48,4,1,red);
   g.restore();return
 }
 b(-11,-61,24,61,ink);b(-9,-61,20,60,light?'#c4a471':'#916239');
 b(-6,-61,14,57,light?'#f6dfb0':'#b77e41');
 for(let i=0;i<9;i++){
   b(i%2?6:-10,-59+7*i,4+i%4,2+(i%3===0),light?'#825e40':'#6d4026');
   b(i%2?-9:8,-58+7*i,2,5,i%2?'#634326':'#815732')
 }
 for(let s of [-1,1]){
   b(10*s-3,-5,7,5,brown);b(12*s-4,-2,9,3,brown)
 }
 if(deer){
   const t=record.high*.239,u=record.low*.239;
   for(let i=0;i<record.edge.length;i++){
     const a=record.edge[i],dx=((a%32)-20)*.23,w=(a>>5)*.87;
     const y=-t+i*(t-u)/12;
     b(dx-w*.5-2,y-1,w+4,3,red);b(dx-w*.5,y,w,2,'#e29237')
   }
   for(let j=0;j<4;j++)b(11+j*3,-t,2,1,red)
 }else{
   for(let j=0;j<3;j++){
     const f=min(1,max(0,amount-j));
     for(let k=0;k<18*f;k++){
       const px=-4+j*6-Math.floor(k*.305),py=-59+2*(j!==1)+k;
       b(px-1,py,4,2,'#64321b');b(px,py,2,2,pale)
     }
   }
 }
 g.restore()
}

export function barkStamp(g,m,x,y){
 g.save();g.translate(x,y);g.scale(.653,.635);
 woodcut(g,0,30,'deer',m.copied);g.restore()
}
export const nickAt=i=>.696+i*.449;
export function treePage(g,q,x,y,w,t){
 const rub=valid(q),progress=[0,1,2].map(i=>smooth(nickAt(i),nickAt(i)+.159,t));
 const amount=progress[0]+progress[1]+progress[2];
 const text=(value,u,v,k,c=ink,width=94)=>{
   g.font=MenuArt.font(k,'journal');g.textAlign='left';g.fillStyle=c;
   g.fillText(value,round(u),round(v),width)
 };
 g.save();g.translate(x,y);g.textBaseline='middle';
 g.fillStyle='#a56838';g.fillRect(-1,1,w+2,123);
 g.fillStyle='#e6c088';g.fillRect(0,0,w,121);
 g.fillStyle='#f5d8a0';g.fillRect(3,3,w/2-6,115);
 g.fillStyle='#eecd94';g.fillRect(round(w/2)+3,3,w/2-6,115);
 g.fillStyle='#996b42';g.fillRect(round(w/2),2,1,117);
 for(let j=0;j<5;j++){
   g.fillStyle=ink;g.fillRect(round(w/2)-9,13+22*j,17,4);
   g.fillStyle='#c39151';g.fillRect(round(w/2)-8,13+22*j,15,1)
 }
 woodcut(g,31,79,rub?'deer':'you',rub);
 woodcut(g,197,79,'den',rub,amount);
 text(rub?'사슴 뿔':'내 키',58,24,16,red);
 text(rub?Districts.areas[rub.zone].name:'눈높이',58,49,13,brown,89);
 text(rub?'넓게 벗겨짐':'모자챙까지',58,71,13,ink,91);
 text('늑대 굴',224,24,16,red);
 text('키보다 높다',224,49,13);
 text('깊은 세 줄',224,71,13);
 g.fillStyle='#be8c51';g.fillRect(11,89,134,1);g.fillRect(180,89,136,1);
 text(rub?'약 '+round(rub.high/5)*5+' cm':'높이 비교',30,104,14,ink,120);
 text('칼집',182,104,13,ink);
 g.fillStyle=brown;g.fillRect(217,96,95,15);
 g.fillStyle='#965233';g.fillRect(219,98,91,11);
 for(let i=0;i<3;i++){
   const x=239+i*23;
   g.fillStyle='#593221';g.fillRect(x,96,4,12);
   g.fillStyle=pale;g.fillRect(x,96,3,round(12*progress[i]))
 }
 g.restore();
 return progress.filter(n=>n>0).length
}

export function treeStrip(g,q,x,y){
 const rub=valid(q),den=q.read.includes('den');
 if(!den&&!rub)return false;
 g.save();g.translate(x,y);g.textBaseline='middle';g.textAlign='left';
 g.fillStyle='#edcd95';g.fillRect(0,0,342,76);
 g.fillStyle='#c29460';g.fillRect(62,7,1,62);g.fillRect(183,7,1,62);
 woodcut(g,33,67,rub?'deer':'you',rub);
 woodcut(g,91,67,den?'den':'you',rub);
 g.fillStyle=red;g.font=MenuArt.font(16,'journal');
 g.fillText(den?'칼집에 옮긴 세 줄':'숲에서 본 흔적',198,24,133);
 g.font=MenuArt.font(14,'journal');g.fillStyle=brown;
 g.fillText(den?rub?'뿔 자국보다 높다':'내 키보다 높다':Districts.areas[rub.zone].name+'  ·  사슴',198,51,133);
 g.translate(147,39);g.scale(1.42,1.42);Trails.imprint(g,den?'moon':'deer',0,0,37);
 g.restore();return true
}
