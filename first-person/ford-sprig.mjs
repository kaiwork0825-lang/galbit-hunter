import {V,group} from '../art/hunter/voxel.mjs';
import {smooth,sin,cos,clamp} from './land.mjs';
// A sprig tied to the little card is drawn in the print camera, so the
// same two gloves can turn it over. Never manufacture a wildlife photo.
export function sprig(g,m,front=false,progress=1){
 const box=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
 const text=(value,x,y,px,max,color='#57371f')=>{
   g.font=MenuArt.font(MenuArt.fit(g,value,max,px,13,'journal'),'journal');
   g.fillStyle=color;g.textBaseline='middle';g.textAlign='center';g.fillText(value,x,y,max)
 };
 box(0,0,288,198,'#f7e4b8');
 box(9,9,270,180,'#ab7443');box(11,11,266,176,'#fff0c9');
 for(let i=0;i<144;i++)box(13+i*103%255,15+i*i*29%168,2+i%7,1+i%3,'#7d442310');
 function leaf(x,y,dir,size){
   for(let i=0;i<8;i++){
     const px=x+dir*i*size,py=y-i*size,r=i<2?1:i<4?2:i<7?1:0;
     box(px,py-r*size,size,(r*2+1)*size,dir>0?'#5c7348':'#809046');
     box(px,py,size,size,dir>0?'#92a563':'#aaba60')
   }
 }
 function plant(x,y){
   for(let i=0;i<39;i++){
      const dx=Math.floor(3*Math.sin(.16*i));
      box(x+dx,y-i*3,3,4,'#6d713c');
      if(i%5===0&&i>7&&i<32)leaf(x+dx,y-i*3,i%2===0?1:-1,i<19?4:3)
   }
   for(const [u,v] of [[-9,4],[10,-4],[0,-18],[-14,-11]]){
     box(x+u-6,y-106+v,14,6,'#bb5e32');box(x+u-4,y-110+v,10,7,'#e08740');box(x+u-2,y-110+v,4,4,'#ffbd69')
   }
   box(x-8,y-27,21,6,'#a74427');box(x-6,y-26,12,2,'#ed8644');
   for(let i=0;i<6;i++){box(x+2*i,y-23+3*i,5,4,'#c96033');box(x-2*i,y-24+2*i,4,4,'#b94329')}
 }
 if(front){
   plant(65,164);plant(51,155);
   text('강가에서',186,74,21,129);text('선 화',186,115,25,131,'#793a26');
   box(132,93,108,2,'#b38545');return
 }
 plant(58,168);
 text('마지막 나루',179,43,20,163,'#764427');
 box(101,62,154,2,'#bc9158');
 if(m.at<0){
    text('기다리는 사람',178,93,18,146,'#705135');
    text('선 화',179,130,25,155,'#395041')
 }else{
    const name=m.name||'사냥꾼';
    g.font=MenuArt.font(MenuArt.fit(g,name,165,25,13,'journal'),'journal');
    const width=Math.min(165,g.measureText(name).width)+3;
    const nib=178+(progress-.5)*width;
    g.save();g.beginPath();g.rect(0,74,nib,46);g.clip();
    text(name,178,98,25,165,'#204c44');g.restore();
    box(105,122,148,2,'#c7a771');
    text('잘 돌아왔어요.',179,150,18,158,'#914629');
    return (nib-144)*.001
 }
}


// Pivot the pencil at the ink frontier. Coordinates in the card are a
// millimetre per texel. Both hands remain in the same space as the paper.
export function pencil(ctx,wrist){
 const root=group(wrist,'나루의 연필');
 const {box,finish}=ctx.brush(root,'몽당연필');
 box(0,0,0,.003,.007,.003,0x372f2c);
 box(0,.007,0,.006,.005,.006,0xd99b56);
 box(0,.012,0,.009,.006,.009,0xf4c788);
 box(0,.018,0,.012,.092,.012,0x386259);
 box(0,.018,.006,.006,.092,.002,0x589373);
 box(0,.11,0,.013,.013,.013,0xba8753);
 box(0,.123,0,.012,.013,.012,0xa35134);
 finish();root.visible=false;
 const y=V(0,1,0),axis=V();
 return (t,right,x,n)=>{
   root.visible=t>=0&&t<2.12;
   if(!root.visible)return;
   const grasp=smooth(0,.402,t)*smooth(2.12,1.549,t);
   const line=clamp((t-.42)/1.1);
   const a=line*Math.max(3,n)*8.846;
   const z=.004+.024*(1-grasp)+.002*(1+sin(1.77*a));
   const h=.004+.0075*sin(a)+.003*sin(2.01*a);
   const u=x+.002*cos(a*.647);
   const gap=1-grasp;
   root.position.set(u+.19*gap,h-.18*gap,z+.083*gap);
   root.quaternion.setFromUnitVectors(y,axis.set(.634+.081*cos(a),.566,.684+.061*sin(a)).normalize());
   root.scale.setScalar(.94);
   right(u+.051,h-.018,z+.057,grasp,.14+.039*cos(a),.654)
 }
}
