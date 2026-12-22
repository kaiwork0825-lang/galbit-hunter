import {smooth,PI,sin,cos} from '../land.mjs';
import {outline} from '../sujin/impression.mjs';

const ink='#573622',clay='#8f3822',blue='#315759';
function woodcut(g,x,y,k){
 g.save();g.translate(x,y);g.scale(k,k);
 StoryArt.comparison(g,{q:{lake:0}},'pair',0,0);
 g.restore()
}
export function loggerStrip(g,x,y){
 g.save();g.fillStyle='#ebc88e';g.fillRect(x,y,342,76);
 g.fillStyle='#9b7049';g.fillRect(x+157,y+3,1,70);
 woodcut(g,x+71,y+43,3.35);
 g.font=MenuArt.font(18,'journal');g.textAlign='left';g.fillStyle=clay;
 g.fillText('한솔의 목탄화',x+173,y+29);
 g.font=MenuArt.font(15,'journal');g.fillStyle=ink;
 g.fillText('반달귀  ·  왼쪽 귀',x+173,y+55);
 g.restore();return true
}
export function halfMoon(g,m,d,t){
 const {cut,rect,word}=d;
 const type=(v,x,y,k,color=ink)=>word(v,x,y,k,color,'center',0,'journal');
 const slide=smooth(.29,1.641,t),ease=sin(slide*PI),trace=smooth(1.79,2.52,t);
 g.save();
 cut(78,82,803,350,'#120e0de8',9);
 cut(78,75,803,349,'#7e4f32',9);
 cut(84,81,791,337,'#e2b676',6);
 cut(91,86,289,325,'#f3d4a1',4);
 cut(387,86,482,325,'#e4c896',4);
 for(let i=0;i<11;i++){
   rect(376,94+30*i,12,9,'#4f331e');
   rect(368,94+30*i,32,5,'#8e4020');
   rect(371,94+30*i,27,1,'#d57a42')
 }
 for(let i=0;i<7;i++)rect(100,140+36*i,258,1,'#b685525c');
 rect(405,140,441,1,'#8a5836a6');
 type('도윤의 수첩',232,115,21,blue);
 type('한솔의 목탄화',623,115,21);
 type('오른쪽 앞발',229,341,18,blue);
 type('발가락 하나가 없다.',229,369,17);
 const C=596,H=259,k=10.89;
 woodcut(g,C,H,k);
 // The tiny paw in the original logger's woodcut is scaled to 70%.
 // Register the oil-paper tracing onto its exact ink centre and scale.
 outline(g,227,228,k*.7,'moon',0,'#a27347');
 const X=227+(C-11*k-227)*slide,Y=228+(H+k-228)*slide-48*ease;
 g.save();
 g.translate(X,Y);g.rotate(-.041*(1-slide)+.19*ease);
 g.globalAlpha=.793-.24*slide;
 cut(-97,-89,193,183,'#83543656',4);
 cut(-101,-93,194,182,'#ffebbb',5);
 rect(-95,-86,182,1,'#aa743e');
 rect(-95,80,182,1,'#aa743e');
 outline(g,0,0,k*.7,'moon',0,blue);
 g.restore();
 if(trace>0){
   for(const [x,y,h,w]of [[C-11*k+8*k*.7,H+k-3*k*.7,29,24],[C+17*k,H-8.66*k,32,34]]){
     for(let i=0;i<Math.ceil(108*trace);i++){
       const a=2.08+.061*i,r=1+.017*sin(a*11);
       rect(Math.round(x+w*r*cos(a)),Math.round(y+r*h*sin(a)),3,3,clay)
     }
   }
   g.globalAlpha=trace;
   type('세 발가락',480,385,18,blue);
   type('왼쪽 귀가 반달 모양',714,385,18,clay)
 }
 g.restore();
 if(t>1.687&&!m.charcoalMatched){m.charcoalMatched=true;MarshAudio.play('sketchLine',-.24)}
 word('솔바람 숲   ·   반달귀',480,39,21,'#ffedcc','center',1,'journal')
}
