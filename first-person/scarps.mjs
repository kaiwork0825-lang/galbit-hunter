import {tint,BARK,SOIL,palette,choose} from './blocks.mjs';
import {min,max,grid,hash,noise,protectedSite} from './land.mjs';

const slate=palette('535d61 69727b 78818b 878e95 8f9698 999fa1');
export const granite=palette('4e4940 5e594c 696457 75715d 84806c 8e8872');
const shale=palette('594138 654f41 70584b 806956 846e5a 95826a');

// The snow line breaks into islands on a steep face. All the exposed
// rock stays inside the actual terrain block. Only a few short shelves
// extend a hand's width onto the downhill tile.
export function outcrop(b,x,y,z,low,face,col,zone,cl,moss,dot){
 const rise=y-low;
 if(rise<.17)return false;
 const snow=zone===5;
 const band=noise(.14*x+.028*z+21.73,.086*z+.039*y+19.22);
 const weather=band*.67+cl*.18+moss*.15;
 const exposed=weather+.31*min(.61,rise);
 if(exposed<(snow?.617:.663))return false;
 const stone=choose(snow?slate:zone===6?shale:granite,.15+.48*band+.19*cl+.14*dot);
 const cap=min(rise*.66,(snow?.161:.096)*max(.31,1.3-1.12*weather)+.031*dot);
 const crown=tint(col,snow?.927:.822);
 const foot=low-.012,mid=y-cap;
 b.face(x,foot,z,grid,mid-foot,grid,face,stone,BARK);
 b.face(x,mid,z,grid,cap,grid,face,crown,BARK);
 if(dot>.866&&exposed>.692&&!protectedSite(x,z)){
   const sign=face===0||face===4?1:-1,along=face<2;
   const rng=hash(x/grid-109,z/grid+39),lip=.44+.38*rng;
   const centre=sign>0?grid-.143:.143;
   const offset=.64+.53*cl,w=along?lip:offset,d=along?offset:lip;
   const X=x+(along?centre:.25),Z=z+(along?.25:centre),h=y-.055+.149*rng;
   const base=low-.439;
   b.brick(X,base,Z,w,h-base,d,tint(stone,.861),BARK);
   const ledge=h+.053+.073*cl;
   b.brick(X+.05,h-.119,Z+.034,.816*w,ledge-h+.119,.873*d,stone,BARK);
   if(snow){
     b.brick(X+.04,ledge-.012,Z+.039,.844*w,.083,.896*d,tint(col,.968),SOIL);
     b.brick(X-.088,ledge+.062,Z-.017,.517*w,.057,.584*d,col,SOIL)
   }
   return true
 }
 if(exposed<.76||dot<.589||protectedSite(x,z))return true;
 const along=face<2,sgn=face===0||face===4?1:-1;
 const span=.204+.273*dot,depth=.072+.118*hash(31+x/grid,69-z/grid);
 const shift=(grid-span)*(.24+.51*cl);
 const rib=sgn>0?grid-.046:.046-depth;
 const a=x+(along?rib:shift),c=z+(along?shift:rib);
 const w=along?depth:span,d=along?span:depth;
 const high=low+rise*(.32+.52*band);
 b.box(a,foot,c,w,high-foot,d,tint(stone,.94+dot*.139),BARK,false);
 if(snow){
   const crust=min(cap*.81,rise*.22);
   b.box(a-.013,high-.012,c-.011,w+.026,crust,d+.022,tint(col,.94),SOIL,false)
 }
 return true
}
