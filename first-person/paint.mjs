import {clamp,round,cos,sin,tau} from './land.mjs';

export const paper='#ffefd0',ivory='#fff7dc',gold='#ffcd69',brass='#c28545',muted='#d8b384',
 bark='#301f1a',ink='#160f15',red='#ff9562',mint='#a7dfb7';
export function pen(canvas){
 const g=canvas.getContext('2d');
 g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))};
 function text(t,x,y,size=14,c=paper,align='left',bold=false,shadow=0,maxWidth=960){
  g.font=(bold?'700 ':'400 ')+size+'px Galmuri,monospace';
  g.textAlign=align;g.textBaseline='middle';
  x=round(x);y=round(y);
  if(shadow){g.fillStyle='#160e13';g.fillText(t,x+shadow,y+shadow,maxWidth);g.fillText(t,x,y+shadow,maxWidth)}
  g.fillStyle=c;g.fillText(t,x,y,maxWidth)
 }
 function diamond(x,y,r,c){
  for(let j=-r;j<=r;j++){const n=r-Math.abs(j);rect(x-n,y+j,2*n+1,1,c)}
 }
 function bevel(x,y,w,h,c,b=4){
  rect(x,y+b,w,h-2*b,c);
  for(let i=1;i<=b;i+=2){
    const k=b-i+1;rect(x+k,y+i-1,w-2*k,2,c);rect(x+k,y+h-i-1,w-2*k,2,c)
  }
 }
 function plaque(x,y,w,h,selected=false,rivets=false){
  bevel(x-1,y+2,w+2,h+1,'#1a1015a6');
  bevel(x,y,w,h,ink);bevel(x+1,y+1,w-2,h-2,selected?gold:'#936334');
  bevel(x+2,y+2,w-4,h-4,selected?'#7a3e21':'#493020');
  bevel(x+3,y+3,w-6,h-6,selected?'#62331c':'#281b18');
  rect(x+5,y+2,w-10,1,selected?'#ffc660':'#c08b51');
  if(rivets)for(const i of [x+7,x+w-8])for(const j of [y+7,y+h-8]){
   rect(i-1,j,3,3,ink);rect(i-1,j-1,3,3,brass);rect(i-1,j-1,2,1,gold)
  }
 }
 function key(k,x,y,w=19){
  const h=17;
  bevel(x-w/2-1,y-h/2-1,w+2,h+3,ink,2);
  bevel(x-w/2,y-h/2,w,h,'#b98551',2);
  bevel(x-w/2,y-h/2,w,h-2,'#ffe6b7',2);
  text(k,x,y-.3,12,'#36211d','center',true)
 }
 function ring(x,y,r,w,a,b,c){
  g.beginPath();g.lineWidth=w;g.strokeStyle=c;g.arc(x,y,r,a,b);g.stroke()
 }
 function vignette(amount,r1=100,r2=554,color='#150f16'){
   if(amount<.002)return;
   const grad=g.createRadialGradient(480,270,r1,480,270,r2);
   grad.addColorStop(0,color+'00');grad.addColorStop(.57,color+'66');grad.addColorStop(1,color+'ff');
   g.save();g.globalAlpha*=clamp(amount);rect(0,0,960,540,grad);g.restore()
 }
 function bar(x,y,w,f,c,h=5){
   rect(x-1,y-1,w+2,h+2,ink);rect(x,y,w,h,'#503833');rect(x,y,w*clamp(f),h,c);
   rect(x,y,w*clamp(f),1,'#ffffff66')
 }
 return {g,rect,text,diamond,bevel,plaque,key,ring,vignette,bar}
}

// Pixel brass reticle. The angular size of the live 3-D field changes with
// the eye, so a running deer stays in the very same spot during the zoom.
export function lens(p,s,hitColor,mobile,far){
 const {g,rect,text,ring,diamond,vignette,bar}=p,x=480,y=270;
 const opacity=clamp((s.aim-.702)/.156);
 if(!opacity)return;
 const R=222+round(20*(1-opacity))+round(s.kick*12);
 g.save();g.globalAlpha*=opacity;
 g.beginPath();g.rect(-1,-1,962,542);g.arc(x,y,R,0,tau,true);g.fillStyle='#0e0d12';g.fill('evenodd');
 vignette(.94,144,R+5,'#100f14');
 for(const [r,w,c] of [[R+20,2,'#2a2222'],[R+13,11,'#251e1e'],[R+12,2,'#5f432d'],[R+9,1,'#ac8048'],[R+4,7,'#100e12'],[R,2,'#08090e']])ring(x,y,r,w,0,tau,c);
 ring(x,y,R+13,2,3.37,4.67,'#d0a96c');ring(x,y,R+11,1,3.52,4.82,'#7b5836');
 ring(x,y,R-8,2,3.36,4.63,'#fff3c535');
 const metal='#201a18';
 for(let i=0;i<72;i++){
   const a=i*tau/72,len=i%9===0?8:i%3===0?4:2;
   const c=i%9===0?'#f2c47e':'#896648';
   for(let j=0;j<len;j++)rect(x+cos(a)*(R+6+j),y+sin(a)*(R+6+j),i%9?1:2,i%9?1:2,c)
 }
 for(const a of [-1,1]){
   rect(x+a*9,y,207*a,.83,metal);
   rect(x,y+a*9,.84,208*a,metal);
   rect(x+a*113,y-2,108*a,5,metal);rect(x-2,y+a*125,5,96*a,metal);
   for(let i=1;i<6;i++){
    const l=i%2===0?5:3;
    rect(x+i*18*a,y-l,1,2*l+1,metal);rect(x-l,y+i*18*a,2*l+1,1,metal)
   }
 }
 // Four short arcs show the true projected grouping without masking
 // the centre of a distant animal. Fade them as the hunter settles.
 if(!s.noHud&&s.cone>0){
   const spread=s.cone*270*s.zoom/.543;
   if(spread>4){
     g.globalAlpha=opacity*clamp((spread-4)/5)*.66;
     for(let i=0;i<4;i++){
       const a=tau*(i+.5)/4;
       ring(x,y,spread,2,a-.23,a+.23,ink);
       ring(x,y,spread,1,a-.22,a+.22,ivory)
     }
     g.globalAlpha=opacity
   }
 }
 diamond(x,y,3,ink);diamond(x,y,2,hitColor);
 if(s.hit&&!s.noHud){
   const w=far?98:49;
   rect(496,286,w,17,'#181311be');
   text(Math.round(s.range)+' m'+(far?' · 원거리':''),496+w/2,295,12,hitColor,'center',true)
 }
 if(s.tag>0){
  for(const i of [-1,1])for(const j of [-1,1])for(let k=5;k<11;k++)rect(x+i*k,y+j*k,2,2,gold)
 }
 if(!s.noHud){
   if(!mobile){
     if(s.cone>0)text(Armory.guns[s.rifleId].name,41,480,15,ivory,'left',true,1);
     text('× '+s.zoom.toFixed(1)+'   휠로 배율 조절',41,503,13,muted,'left',false,1)
   }
   if(s.hit){const w=40+s.label.length*14;bevelTag(p,s.label,x,y-168,w);diamond(x-w/2+11,y-168,2,gold)}
   const c=s.exhausted?red:s.focus>.18?mint:paper;
   const label=s.exhausted?'호흡 회복 중':s.focus>.18?'숨 고르기':mobile?'숨을 고르세요':'Shift   숨 고르기';
   if(!mobile){text(label,x,y+182,13,c,'center',true,1);bar(x-50,y+195,100,s.breath,c,3)}
 }
 g.restore()
}
function bevelTag(p,t,x,y,w){
 p.bevel(x-w/2,y-11,w,22,'#211819cf',4);p.text(t,x+3,y+1,13,paper,'center',true)
}
