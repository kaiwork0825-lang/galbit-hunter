import {Blocks,WOOD,tint} from './blocks.mjs';
import {abs,cos,hash,sin,wreck} from './land.mjs';

// The two horn holes are openings in the planks: water and the far gunwale
// stay visible through them. The stern lies almost entirely underwater.
const wet=0x3c3328,oak=0x674735,raw=0xb78a58,cedar=0x865b35,tar=0x382e28;
export function ferryWreck(view){
 const b=new Blocks(view.scene,view.material,'가라앉은 나무배',0);
 b.local(wreck.x,0,wreck.z,wreck.yaw);
 const p=(x,y,z,w,h,d,c)=>b.brick(x,y,z,w,h,d,c,WOOD,true);
 for(let i=-10;i<=10;i++){
   const u=i*.225,beam=.921-.102*u*u,high=.179-.053*u+.021*u*u;
   p(u,-.469,0,.242,.184,beam*1.64,wet);
   for(const side of [-1,1]){
     const v=side*beam,h=high+(side>0?.089:-.13);
     const breach=side===1&&(i===-7||i===-4);
     p(u,-.36,v*.91,.23,.391,.141,wet);
     if(breach){
       p(u,-.021,v-.014,.226,.065,.147,oak);
       p(u,h-.117,v-.017,.233,.119,.153,cedar);
       p(u+.054,h-.168,v-.014,.097,.053,.141,raw);
       p(u-.08,.037,v-.014,.046,.078,.15,raw)
     }else if(side>0||i<4){
       p(u,-.02,v,.238,h+.014,.139,i%2?oak:tint(oak,1.06));
       if(side>0&&i< -2&&i> -9){
         for(const d of [-1,1]){
           if(i+d!==-7&&i+d!==-4)continue;
           p(u+d*.082,.083,v+.066,.051,.129,.022,raw);
           p(u+d*.056,.211,v+.062,.114,.039,.029,0x9e7042)
         }
       }
       if(i%4===0&&h>.038)p(u,-.074,v-.059*side,.139,h+.191,.186,tar)
     }else continue;
     if(i!==2&&h>.021){
       p(u,h-.044,v,.243,.089,.183,i%7?cedar:raw);
       if(i%3===0)p(u,h+.043,v,.044,.021,.047,tar);
       if(hash(i+9,side)>.569)p(u,h+.04,v-.061*side,.231,.051,.121,0x586337)
     }
   }
 }
 // Broken stem and a line still belayed to one post.
 p(-2.39,-.419,0,.251,.882,.806,oak);
 p(-2.407,.391,0,.297,.138,.81,cedar);
 p(-2.412,.523,0,.209,.23,.17,tar);
 for(let i=0;i<3;i++)p(-2.41,.564+i*.048,.01,.251,.04,.211,i===1?0x946739:raw);
 p(-2.4,.731,0,.168,.037,.151,raw);
 for(let j=0;j<9;j++)p(-2.35+j*.083,.544-.071*j,-.033,.116,.096,.081,0x977444);
 for(const u of [-1.274,-.395,.97]){
   const w=.688-.09*u;
   p(u,.066-u*.048,0,.32,.092,2*w,cedar);
   p(u,.071-u*.048,-.176,.269,.094,w,0x805334)
 }
 for(let j=0;j<4;j++)p(-1.368+j*.079,.208+.018*j,-.537,.159,.111,.327,0x6a5734);
 // A snapped oar laid across the ribs. Pale exposed fibres catch side light.
 for(let j=0;j<11;j++){
   p(-1.019+.185*j,.213-.011*j,-.528+.116*j,.247,.098,.145,j<3?0x8c6041:0xad804e)
 }
 p(-1.099,.209,-.61,.537,.119,.363,0x825237);
 p(-1.259,.204,-.754,.421,.127,.299,0x77482e);
 p(.904,.112,.734,.163,.044,.147,raw);
 b.reset();
 return b.flush()
}
export function wreckPerch(cover){
 const a=cos(wreck.yaw),b=sin(wreck.yaw);
 for(const u of [-1.274,-.395,.97])cover.push({x:wreck.x+u*a,z:wreck.z-u*b,
   top:.165-u*.048,w:.184,d:.147})
}
