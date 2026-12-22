import {group} from '../art/hunter/voxel.mjs';
import {Blocks,WOOD,GRASS,tint,choose} from './blocks.mjs';
import {sin,cos,abs,atan2,max,min,hypot,smooth,height} from './land.mjs';
import {sightingBar} from './watch-bank.mjs';

// A hide is placed by the seeded chapter. Face its opening toward the
// same sandbar seen through the glass, irrespective of where it landed.
export function reedHide(b,p,id,r,block){
 const x=p.x/8,z=p.y/8,y=max(.018,height(x,z)),north=id==='lakeA';
 const water=sightingBar(id),yaw=atan2(x-water.x,z-water.z);
 const a=cos(yaw),s=sin(yaw),u=-1.36;
 const spot=(dx,dz)=>({x:x+dx*a+dz*s,z:z+dz*a-dx*s});
 const post=(dx,dz,r,lo,hi)=>block({...spot(dx,dz),r,floor:y+lo,top:y+hi});
 const tied=[0x8d662e,0xa67a34,0xaf903f,0xb8964a,0xa58338,0xc2a35c];
 const dry=[0xe8c274,0xb88c49,0xd2af5c,0xe3b55a];
 const tea=0x473329,cut=0x9f6837,wood=0x644029,rope=0xcca260,edge=0x87532d;
 const strip=north?0x33645e:0xa13c22,light=north?0x72a69a:0xec7434;
 // Set the survey shelf below the line from a crouched eye to the
 // sandbar. On high banks a full-height desk hides the animal's feet.
 const H=2.394,reach=max(1.36,hypot(x-water.x,z-water.z));
 const desk=min(.969,max(.493,1.11-1.41*(y+1.18-.34)/reach));
 const toe=(dx,dz)=>{
   const p=spot(dx,dz);
   return min(-.704,height(p.x,p.z)-y-.19)
 };
 const box=(x,y,z,w,h,d,c,k=WOOD,wind=0)=>b.brick(x,y,z,w,h,d,c,k,true,wind);
 b.node.userData.hide={x,y,z,yaw,id,window:spot(0,u),water};
 b.local(x,y,z,yaw);

 // Thin, individually bound stalks and a low observer's sill. The
 // middle gap is tall enough for a crouched as well as a standing eye.
 for(let i=-32;i<=32;i++){
   const dx=i*.068,h=H+.08+r()*.135,c=choose(tied,r());
   const d=u+.021*sin(.41*i);
   const bottom=toe(dx,d);
   box(dx,bottom,d,.069,desk-.049-bottom,.073,c);
   box(dx,2.132,d,.069,h-2.112,.074,tint(c,.936));
   if(abs(i)>20)box(dx,.914,d,.071,1.25,.084,tint(c,1.03));
   if(i%4===1||i%4===-1){
     box(dx,.366,d,.075,.047,.086,tint(c,.72));
     box(dx,2.197,d,.075,.039,.086,tint(c,.71))
   }
   box(dx,H+.091,d-.104,.081,h-H+.063,.367,choose(dry,r()),GRASS,.038*r())
 }
 for(const j of [-1,1])for(let i=0;i<24;i++){
   const dx=j*(2.175+.017*sin(.7*i)),dz=u+.067*i;
   const h=H+.11-.86*smooth(8,23,i)+.104*r();
   const bottom=toe(dx,dz);
   box(dx,bottom,dz,.084,h-bottom,.068,choose(tied,r()));
   for(const l of [.157,.798,1.361])box(dx,l,dz,.103,.056,.069,tint(rope,.91));
   if(i%3===1)post(dx,dz,.123,bottom,h)
 }
 for(let i=-10;i<=10;i++){
   const dx=.221*i;
   if(abs(dx)>1.369)post(dx,u,.135,toe(dx,u),H+.24);
   else{
     // Distinguish collision under the sill and above the aperture.
     // An animal visible in the middle can be identified and targeted.
     post(dx,u,.142,toe(dx,u),desk);
     post(dx,u,.142,2.052,H+.24)
   }
 }
 for(const j of [-1,1]){
   const dx=2.177*j;
   for(const d of [u+.101,.302]){
     const low=toe(dx,d)-.084;
     box(dx,low,d,.186,2.598-low,.188,wood);
     box(dx-.033*j,-.04,d+.095,.075,2.568,.014,edge);
     for(const h of [.154,.981,1.861,2.264])for(let l=0;l<3;l++)
       box(dx,h+l*.028,d,.211,.021,.215,l===1?cut:rope)
   }
   for(const h of [.16,.796,1.34])box(dx,h,u+.78,.134,.079,1.67,edge);
   box(1.433*j,.927,u,.124,1.478,.184,wood)
 }
 for(const h of [.126,desk*.572,desk-.103,2.052,2.347]){
   box(0,h,u+.053,4.592,.108,.169,wood);
   box(0,h+.023,u+.141,4.512,.029,.015,edge)
 }
 for(let j=0;j<2;j++){
   box(0,desk-.067,u+.025+j*.239,3.883,.067,.231,cut);
   box(0,desk-.016,u+.143+j*.239,3.872,.016,.009,0xc68a47)
 }
 // Stagger the rows of thatch. A dark, continuous underside prevents
 // pinholes of sky sparkling as the observer looks over the notebook.
 box(0,H+.018,-.573,4.771,.087,1.937,tea);
 for(let i=0;i<8;i++){
   const d=-1.624+.279*i,h=H+.09+.182*(1-abs(i-3.5)/3.5);
   for(let j=-12;j<=12;j++){
     const l=.047*r(),c=choose(dry,r());
     box(j*.195,h-l,d,.197,.142+l,.312,tint(c,i%2?1:.894));
     if(i===7||!i){
       const off=i?.197:-.197;
       box(j*.195,h-.072,d+off,.198,.213+l,.201,c,GRASS,.017);
       box(j*.195-.03,h-.101,d+1.47*off,.065,.129+l,.088,tint(c,.76),GRASS,.02)
     }
   }
 }
 box(0,H+.407,-.662,4.916,.094,.226,cut);

 // The study station's survey colour is visible from both approaches.
 for(const j of [-1,1]){
   box(j*2.171,1.785,.415,.211,.514,.051,strip);
   for(const h of [1.81,2.211])box(j*2.171,h,.444,.211,.029,.026,light);
   for(let l=0;l<(north?1:2);l++)box(j*2.171,1.961+l*.069,.449,.112,.036,.025,0xfde09c);
   box(j*2.176,1.974,u-.12,.225,.311,.059,strip)
 }
 const wind=group(b.node,'관찰막의 바람 끈',x,y,z);
 wind.rotation.y=yaw;
 const thread=new Blocks(wind,b.material,'기록소 끈',0);
 for(let j=0;j<9;j++){
   thread.brick(1.375+j*.011,2.273-j*.051,u+.153+j*.02,.127,.055,.036,
     j===1||j===6?light:strip,GRASS,true,j*.019)
 }
 thread.flush();
 // A porcelain cup, survey book and charcoal pencil are small enough
 // to leave the sight line clear at the centre.
 b.local(x,y,z,yaw);
 const l=1.066,d=u+.163;
 box(l,desk,d,.136,.148,.136,strip);
 box(l,desk+.135,d,.15,.021,.15,0xf4e4bc);
 box(l,desk+.156,d,.118,.003,.118,tea);
 for(const h of [.026,.104])box(l+.096,desk+h,d,.078,.023,.041,light);
 box(l+.126,desk+.039,d,.022,.082,.041,strip);
 const page=spot(-.985,d);
 b.local(page.x,y,page.z,yaw+.192);
 box(0,desk,0,.408,.022,.291,0x62331d);
 for(const j of [-1,1]){
   box(.099*j,desk+.021,0,.193,.029,.277,0xe0bc80);
   box(.099*j,desk+.05,0,.184,.007,.268,0xf5dfac);
   for(let i=0;i<6;i++)box(.097*j,desk+.0571,-.089+i*.032,.096+.056*r(),.0011,.007,0x9b754d)
 }
 box(.052,desk+.062,.11,.228,.018,.018,0xad5228);
 box(-.081,desk+.064,.11,.047,.014,.014,0x342823);
 b.reset();
 for(let j=0;j<33;j++){
   const sign=j%2?1:-1,dx=(2.24+.57*r())*sign,dz=u+r()*1.733;
   const p=spot(dx,dz),h=max(.006,height(p.x,p.z));
   for(let l=0;l<6;l++){
     const w=l*2.39,spread=.082+.299*r();
     b.blade(p.x,h,p.z,.067,.26+.507*r(),w,sin(w)*spread,cos(w)*spread,
       l===0?0xe8aa37:l%2?0x788324:0xa9a139,.086,GRASS,.316)
   }
 }
}
