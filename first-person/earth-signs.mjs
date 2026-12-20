import {WOOD} from './blocks.mjs';
import {height,deck,bridgeY,grid,sin,cos,max,min,floor} from './land.mjs';

export const bed=(x,z)=>deck(x,z)?bridgeY:height(x,z);

// Clip a stain or a pad to the actual half-metre steps. The outline of
// one impression can cross four different elevations at the bank.
export function earth(b,x,z,w,d,colour,lift=.007){
 const l=x-w/2,r=x+w/2,f=z-d/2,a=z+d/2;
 for(let i=floor(l/grid)*grid;i<r;i+=grid)for(let j=floor(f/grid)*grid;j<a;j+=grid){
   const x0=max(i,l),x1=min(i+grid,r),z0=max(j,f),z1=min(j+grid,a);
   const y=bed(i+.5*grid,j+.5*grid);
   if(y<0||x1-x0<.00001||z1-z0<.00001)continue;
   b.cap((x0+x1)/2,y+lift,(z0+z1)/2,x1-x0,z1-z0,colour,WOOD)
 }
}
const palette={
 red:['#9a321d','#491e18','#cd6735','#72311f'],
 mud:['#493225','#775238','#312522','#b78950'],
 moss:['#403522','#69553a','#2e241c','#90704c'],
 snow:['#7896ae','#d4ebf1','#516980','#f8ffff'],
 wet:['#3b2c26','#846043','#291f1e','#bb8b58']
};
let stencil;
// Stamp the original 2D cut at its actual bearing. The same missing toe,
// split hoof or pair of claw tips is legible here and in the journal.
export function impression(b,x,z,yaw,kind='moon',side=.463,soil='mud',level){
 if(!stencil){
   const c=document.createElement('canvas');c.width=c.height=40;
   stencil=c.getContext('2d',{willReadFrequently:true});stencil.imageSmoothingEnabled=false
 }
 const g=stencil,inks=palette[soil],step=side/22;
 b.reset();g.clearRect(0,0,40,40);
 Footprints.draw(g,{x:20,y:20,kind,dx:sin(yaw),dy:-cos(yaw)},22,inks);
 const pixels=new Uint32Array(g.getImageData(0,0,40,40).data.buffer);
 const edge=parseInt(inks[1].slice(1),16);
 for(let j=0;j<40;j++)for(let i=0;i<40;){
   const v=pixels[j*40+i],start=i++;
   while(i<40&&pixels[j*40+i]===v)i++;
   if(!v)continue;
   const col=(v&255)<<16|v&65280|(v>>16)&255;
   const u=x+((start+i)*.5-20)*step,row=z+(j-19.5)*step,w=(i-start)*step;
   if(level===undefined)earth(b,u,row,w,step,col,col===edge?.025:.018);
   else b.cap(u,level+(col===edge?.003:.001),row,w,step,col,WOOD)
 }
}
