import {TIN} from './hearth-light.mjs';
// The palm lies behind the object. Four fingertips curl around the edge,
// with the thumb visible on the near face. Local +x points into the grip.
export function glove(ctx,object,side=-1){
 const {box,finish}=ctx.brush(object,side<0?'왼손 장갑':'오른손 장갑');
 const leather=0x774027,palm=0x693523,suede=0xad663c,hem=0x49312b;
 const boxAt=(x,y,z,w,h,d,c,k)=>box(-side*x,y,z,w,h,d,c,k);
 boxAt(-.058,-.04,-.037,.118,.104,.062,palm);
 boxAt(-.041,-.033,-.063,.079,.079,.063,leather);
 for(let j=0;j<4;j++){
   const x=-.021+j*.023,h=[.071,.082,.072,.056][j];
   boxAt(x,.014,-.056,.024,h,.047,suede);
   boxAt(x,.012+h,-.041,.022,.023,.046,leather);
   boxAt(x,.012+h,-.023,.022,.023,.025,0xc68b50)
 }
 boxAt(-.05,-.012,.011,.082,.076,.055,leather);
 boxAt(-.019,.027,.025,.079,.044,.058,suede);
 boxAt(.014,.049,.034,.037,.031,.043,0xcb894d);
 boxAt(-.069,-.086,-.014,.103,.071,.106,hem);
 boxAt(-.075,-.092,-.013,.128,.027,.121,0xa67648);
 boxAt(-.022,-.091,.059,.026,.018,.014,0xe4b05c,TIN);
 for(let j=0;j<15;j++){
   const x=-.09-.018*j,y=-.147-j*.048,z=.012+.031*j;
   boxAt(x,y,z,.144+.003*j,.086,.138+.005*j,j<2?0xe49537:j%4?0xc55f21:0xb95a24);
   boxAt(x+.041,y+.021,z+.074,.018,.047,.039,0xf09632)
 }
 const o=finish();
 return (x,y,z,amount,tilt=-.12,scale=1)=>{
   o.visible=amount>.001;
   if(!o.visible)return;
   const gap=(1-amount)*scale;
   o.position.set(x+side*.29*gap,y-.268*gap,z+.138*gap);
   o.rotation.set(-.056,side*.071,-side*tilt,'YXZ');
   o.scale.setScalar(scale)
 }
}
