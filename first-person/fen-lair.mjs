import {GRASS,tint} from './blocks.mjs';
import {sin,cos,max} from './land.mjs';
import {bed} from './earth-signs.mjs';

// Layer the basalt around a recess. A polished ridge on the right
// catches a single pale vibrissa where the cheek brushed past.
export function tigerDen({b,x,y,z,r,at,on,box,block,brush,needles,rushes,leaf,study}){
 const rock=[0x484343,0x494337,0x54453b,0x69564a,0x544f41,0x675c4d];
 const fern=[0x5b6529,0x6f7733,0x86933a,0x626a24];
 function stone(u,h,v,w,t,d,turn,c,moss=false){
   at(u,v,turn);
   box(0,h,0,w,t,d,tint(c,.77));
   box(.021*w,h+.197*t,.03*d,.964*w,.777*t,.994*d,c);
   box(-.052*w,h+.624*t,.083*d,.817*w,.164*t,.974*d,tint(c,1.096));
   box(.051*w,h+.971*t,0,.821*w,.089*t,.926*d,tint(c,1.19));
   for(let j=0;j<7;j++){
     const a=(r()-.51)*.793,D=.558+.017*r();
     box(a*w,h+t*(.223+r()*.542),D*d,w*(.069+.128*r()),.018+.051*r(),.044,tint(c,.682+.447*r()))
   }
   if(moss)for(let j=0;j<14;j++){
     const dx=(r()-.5)*.941*w,dz=(r()-.427)*.912*d,k=fern[j%4];
     box(dx,h+t*.967,dz,.17+.219*r(),.13,.224,k);
     if(j%3)box(dx,h+t*1.024,dz+.054,.093,.129,.094,tint(k,1.127))
   }
 }
 at(0,-2.061);
 box(0,-.648,0,2.682,2.236,.471,0x211d1e);
 box(0,-.312,.329,1.826,1.566,.372,0x14141a);
 box(.097,.719,.282,1.67,.512,1.307,0x2c2320);
 box(0,-.225,.817,1.69,.246,1.541,0x483228);
 // Offsets and different pitches keep the shoulders asymmetrical.
 stone(-1.242,-.512,-1.161,1.377,1.469,1.914,-.414,rock[4],true);
 stone(-1.718,-.513,-.579,1.325,1.184,1.392,-.64,rock[1],true);
 stone(1.321,-.49,-1.397,1.509,1.354,1.764,.357,rock[3]);
 stone(1.915,-.487,-.893,.882,1.084,1.257,.321,rock[1],true);
 stone(-1.022,.776,-1.39,1.179,.629,1.685,.287,rock[5],true);
 stone(1.121,.686,-1.294,1.376,.787,1.533,-.126,rock[2],true);
 stone(.033,1.104,-1.41,2.035,.552,1.811,-.011,rock[3],true);
 stone(-.196,1.506,-1.593,2.739,.438,1.592,.247,rock[0],true);
 stone(-.425,1.946,-1.67,1.439,.278,1.366,.317,rock[2],true);
 block(-.104,-1.337,1.772,.778,1.991);
 block(-1.553,-.47,.626,.534,1.256);
 block(1.134,-.41,.561,.453,1.359);
 needles(-.012,-.315,.949,1.229,106);
 for(let i=0;i<13;i++){
   const a=.364*i+.291;
   const u=(i%2?1:-1)*(1.31+r()*.861),v=-.359+.824*sin(a*2);
   rushes(u,v,1.071+.361*r());
   if(i%2){
     on(u,v,a);
     for(let j=0;j<4;j++){
       const h=.223+.256*r();
       box(j*.037,-.071,j*.058,.016,h+.084,.018,0x748338,GRASS,.031);
       box(j*.037,h,j*.058,.071,.037,.068,j%2?0xfff7c3:0xe7bd6c,GRASS,.048)
     }
   }
 }
 for(let i=0;i<15;i++)leaf(1.404*(r()-.5),.289+.688*r(),i*2.46,.115+r()*.13,i%2?0x895226:0x9b7136);
 const h=max(y,bed(x+.977,z-.169));
 const a=x+.949,v=z-.228;
 b.local(a,h,v,-.153);
 box(0,-.49,-.221,.657,1.486,.612,0x56463a);
 box(-.034,.167,-.058,.641,.573,.499,0x584635);
 box(-.057,.681,-.103,.563,.303,.517,0x625045);
 box(-.078,.691,.109,.352,.157,.191,0x3b2b23);
 box(-.133,.662,.197,.159,.123,.104,0x483326);
 box(-.106,.784,.174,.123,.098,.161,0x8d6742);
 for(let j=0;j<16;j++){
   const u=-.282+r()*.437;
   box(u,.868+r()*.113,.136,.054,.116,.061,fern[j%4]);
   box(u,.321+r()*.32,.181,.089,.021,.042,0x7a5d41)
 }
 b.reset();
 const hair=brush.brush(b.node,'돌에 걸린 흰 수염',a-.13,h+.817,v+.247);
 for(let j=0;j<49;j++){
   const t=j/48,d=.0083-.0036*t;
   hair.box(-.267*t,.107*t-.168*t*t,.039*t,.0077,d+.001,d,j<3?0xb6965f:j>26?0xeee2c8:0xfff9dc)
 }
 hair.box(.012,-.006,0,.023,.017,.014,0xc39d68);
 const whisker=hair.finish();
 const close={x:a-.253,y:h+.822,z:v+.247,yaw:-.124,radius:.706,h:.128,fov:35.3};
 const shade={x:x-.018,y:y+.723,z:z-.602,yaw:.216,radius:3.396,h:.31,fov:45.23,bias:.376};
 return study([close,shade],(_,t,c)=>{
   const wind=.66+.44*c.weather.wind;
   whisker.rotation.set(0,.031+.094*wind*sin(2.764*t),.036*wind*cos(1.91*t))
 })
}
