import {T} from '../../art/hunter/voxel.mjs';
import {PI,sin,smooth} from '../land.mjs';

// A drawing scratched under the binding of Hansol's board. One texture
// supplies both sides of the encounter, including the optional close look.
let backing;
export function reverse(){
 if(backing)return backing;
 const c=backing=document.createElement('canvas'),g=c.getContext('2d');
 c.width=384;c.height=202;
 g.imageSmoothingEnabled=false;
 const box=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(Math.round(x),Math.round(y),w,h)};
 box(0,0,384,202,'#bf894f');
 for(let i=0;i<178;i++){
   const v=112.35*sin(19.72*i);
   box(i*41%397-43,(47*i+161)%201,35+Math.round(Math.abs(v)),i%7?1:3,i%3?'#87522f2c':'#fddb9b41')
 }
 box(9,9,364,184,'#5c3524');box(9,7,364,183,'#daa669');
 box(13,10,355,179,'#f4d69a');box(14,9,354,4,'#fff0bf');box(15,180,351,7,'#e8bd7e');
 box(164,12,2,173,'#d8ad73');box(166,12,2,173,'#ffedba');
 for(const x of [27,351])for(const y of [19,170]){
    box(x-2,y,11,6,'#bd7a45');box(x,y-2,7,9,'#54362c');box(x,y-2,5,3,'#91785b')
 }
 const ink='#4f392e',r='#a3482c';
 function rock(x,y,w,h,k,fill){
    for(let i=0;i<h;i+=2){
       const u=Math.sin(Math.PI*(i+1)/h),s=Math.round(w*(.367+.633*Math.sqrt(u)));
       const a=Math.round(x-s+3*Math.sin(i*.17));
       box(a,y+i,s*2,2,i<2||i>=h-2?k:fill);
       box(a,y+i,3,2,k);box(a+s*2-3,y+i,3,2,k);
       if(i>3&&i<h-3&&i%4===0)box(a+5,y+i,Math.round(.67*s),2,k+'67')
    }
 }
 for(let j=0;j<4;j++)for(let i=0;i<20;i++)box(36+j*28+i,158+2*sin(j*8+i*.43),2,2,ink);
 rock(88,118,53,38,ink,'#927454');
 rock(90,89,36,31,ink,'#f9e5ab');
 for(let i=1;i<69;i++){
   if(i%6>3)continue;
   const a=i*2*PI/68;
   box(95+22*Math.cos(a),73+13*sin(a),3,3,r)
 }
 for(let i=0;i<25;i++)box(143-i,33+i,3,2,r);
 box(118,46,3,12,r);box(119,55,12,3,r);
 const text=(t,x,y,k,c)=>{g.fillStyle=c;g.font=MenuArt.font(k,'journal');g.textAlign='center';g.fillText(t,x,y)};
 text('구름 폭포',259,48,24,ink);
 box(211,60,101,2,r);
 text('먼저 오면 두 개.',263,91,20,ink);
 text('늦게 오면 하나 더.',263,123,20,ink);
 text('도윤',310,163,21,r);
 return c
}
export function attachSign(board){
 const map=new T.CanvasTexture(reverse());
 map.colorSpace=T.SRGBColorSpace;map.magFilter=T.NearestFilter;map.minFilter=T.LinearMipmapLinearFilter;
 const face=new T.Mesh(new T.PlaneGeometry(14.52,7.82),new T.MeshLambertMaterial({map}));
 face.name='화판 뒤에 붙인 두 돌 그림';face.position.z=-.91;face.rotation.x=PI;
 board.add(face)
}
export function readSign(g,m,d,t){
 const rise=smooth(0,.47,t),appear=smooth(.36,1.1,t);
 const {word,cut,rect}=d;
 const label=(txt,x,y,k,col='#ffebc6')=>word(txt,x,y,k,col,'center',0,'journal');
 g.save();g.globalAlpha*=rise;
 g.translate(480,259+11*(1-rise));g.rotate((1-rise)*-.071);
 g.scale(.963+.037*rise,.963+.037*rise);
 g.imageSmoothingEnabled=false;
 cut(-355,-174,710,376,'#180f0bf2',12);
 cut(-355,-184,710,368,'#522f20',11);cut(-350,-181,700,360,'#92603c',7);
 g.drawImage(reverse(),-338,-178,676,356);
 g.restore();
 label('솔바람 숲   ·   한솔의 화판 뒤쪽',480,43,19);
 if(appear>.01){
    g.save();g.globalAlpha*=appear;
    cut(266,382,429,40,'#2c201af1',5);
    label('도윤아, 거기 아직 두 개야?',480,402,19,'#ffde95');g.restore()
 }
 if(t>.79&&!m.sawStone){
    m.sawStone=true;MarshAudio.play('glovePick',-.14)
 }
}
export function liftBoard(board,head,m,c,dt){
 const turned=m?.node?.id==='name'&&m.at===2&&m.choice!==undefined;
 const r=turned?c.now-m.askedAt:-1;
 const shudder=m?.choice===0?smooth(.1,.53,r)*smooth(2.6,.681,r):0;
 const down=m?.choice===1?smooth(.1,.413,r)*smooth(2.229,.76,r):0;
 head.rotation.x+=.195*shudder-.086*down;
 head.rotation.y+=.235*shudder+.091*down;
 if(turned&&r>.539&&!m.shiftBoard){m.shiftBoard=true;MarshAudio.play('openPacket',.147)}
 const progress=smooth(.522,1.791,r);
 const arc=sin(progress*PI);
 board.rotation.x=-PI*progress-.037*arc;
 board.rotation.z=-.031*progress-.119*arc;
 board.position.y=2.84+.882*progress+2.3*arc;
 board.position.z=-.28+.77*progress+1.86*arc
}
