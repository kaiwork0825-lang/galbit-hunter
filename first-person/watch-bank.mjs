import {group} from '../art/hunter/voxel.mjs';
import {Blocks,tint,choose,WOOD,GRASS,SOIL,WET} from './blocks.mjs';
import {sin,cos,abs,max,hypot,rng} from './land.mjs';
import {impression} from './earth-signs.mjs';

// Small bars in the actual plunge pool and the two arms of the lake.
// The moving water, spray, reflected cliffs, sun and fog behind the actor
// are drawn by the same field renderer used on the walk to the hide.
const bars={
 falls:[-332.06,-308.65,.161,331,'구름 폭포'],
 lakeA:[-54.04,-371.23,-2.395,887,'북쪽 물자리'],
 lakeB:[57.19,-326.07,.792,579,'동쪽 물자리']
};
export const waterWatch=id=>Object.hasOwn(bars,id);
export const shore=.053;

export function watchBank(v,m){
 const [x,z,yaw,seed,place]=bars[m.film],r=rng(seed);
 const falls=m.film==='falls',east=m.film==='lakeB';
 const root=group(v.scene,place+' · 물가',x,0,z);
 root.rotation.y=yaw;
 const b=new Blocks(root,v.material,'젖은 모래톱',0);
 const sand=falls?0xa98c65:east?0xb28c61:0xc39b65;
 const reed=east?[0x857a31,0xbc8b3e,0xaa6c31,0xd59a42]:
   falls?[0x677128,0x778933,0x819949,0xa2a652]:[0x7e902d,0x9b942d,0xb9a842,0xbb822d];
 const rock=falls?[0x404746,0x535858,0x565d57,0x726c55]:[0x5b5046,0x736353,0x706951,0x867155];
 function shingle(u,v,w,d,h,a,dark=false){
   const c=choose(rock,r());
   b.local(u,h,v,a);
   b.brick(0,-h-.135,0,w,h+.099,d,tint(c,.72),WOOD);
   const t=max(.017,h*.29);
   b.brick(0,-t-.044,0,w*.936,t+.044,d*.94,dark?tint(c,.57):c,WET);
   b.brick(.04*w,-.017,0,w*.736,.031,d*.732,dark?tint(c,.619):tint(c,1.19),WET);
   if(h>.27){
     for(let j=0;j<9;j++){
       const u=(r()-.5)*w*.74;
       b.brick(u,-.041,d*(.25+.134*r()),.043+r()*.114,.059+r()*.057,.055+r()*.12,choose(reed,r()),WOOD)
     }
   }
 }
 function tuft(u,v,Y,k,straw){
   b.reset();
   for(let i=0;i<11;i++){
     const a=i*2.4+u,len=k*(.121+.29*r()),d=k*(.052+.203*r());
     b.blade(u+.071*k*sin(a),Y-.045,v+.071*k*cos(a),.037*k,len,a,d*sin(a),d*cos(a),choose(reed,r()),k*.051,GRASS,.37)
   }
   if(straw)for(let j=0;j<4;j++){
     const h=k*(.463+r()*.436),x=u+.081*k*sin(j*2.41),z=v+.081*k*cos(j*2.41);
     b.brick(x,Y-.048,z,.023,h+.067,.023,choose(reed,r()),GRASS,false,.057*k);
     const cattail=(j%2&&east)||!j&&!falls;
     if(cattail){
       b.brick(x,Y+h-.013,z,.048,.188,.048,0x82422b,GRASS,false,.083*k);
       b.brick(x,Y+h+.161,z,.025,.062,.025,0xd4a853,GRASS,false,.087*k)
     }else{
       for(let l=0;l<5;l++){
         b.brick(x-l*.022*k,Y+h+l*.029*k,z,.06*k,.058*k,.041*k,
          (l+j)%3===2?0xe8bd64:falls?0xf3e2b5:0xfad596,GRASS,true,(.072+.012*l)*k)
       }
     }
   }
 }
 // The track and the foot share a single level. Step the bank down
 // into the water where the muzzle breaks the surface.
 b.brick(.4,-.37,-.997,6.34,.39,2.039,0x675346,WET);
 for(let i=-11;i<=13;i++){
   b.reset();
   const u=.25*i;
   const edge=u<-.38?-.086-.085*r():u<1.32?.464+.137*r():.242+r()*.287;
   const back=-1.649-r()*.59;
   const height=abs(u)<.866?shore:shore-.012*r();
   b.brick(u,-.081,(edge+back)/2,.25,.081+height,edge-back,tint(sand,.936+.069*r()),SOIL);
   b.brick(u,-.076,edge+.062,.25,.084+.023*r(),.166,tint(sand,.63),WET);
   if(i%2)shingle(u,edge+.06,.104+r()*.15,.104+r()*.165,.011+r()*.039,i*.3,true)
 }
 b.reset();
 for(let i=0;i<606;i++){
   const u=(r()-.5)*5.31,v=-1.618+r()*2.129;
   if(v>(u<-.376?-.192:.423)||u>1.33&&v>.203)continue;
   const d=hypot(u+.081,v+.194),w=(i%3?.019:.052)*(.67+.814*r());
   if(d<.19&&i%3===0)continue;
   const c=tint(sand,.728+.476*r());
   const h=.0008+(i%71)*.00003;
   b.cap(u,(abs(u)<.866?shore:.044)+h,v,w*(.9+.9*r()),w,c,WOOD);
   if(d>.26&&i%16===3&&v<-.74)b.brick(u,.029,v,w*1.62,.061,w,choose(rock,r()),WET)
 }
 // A small, unambiguous border of pebbles remains visible at the
 // narrowest focus setting, away from the three or four toe pads.
 for(let j=0;j<28;j++){
   const a=j*2.399,d=.252+r()*.194;
   const u=-.08+d*sin(a),v=-.19+d*cos(a);
   if(u<-.353&&v>-.204)continue;
   const w=.016+r()*.036;
   b.local(u,shore,v,j*.84);
   b.brick(0,-.016,0,w*1.23,.012+w*.43,w,choose(rock,r()),WET);
   if(j%3===0)b.brick(.02,.002,-.037,.018,.009,.014,0xe6c182,WET)
 }
 for(let i=0;i<28;i++){
   const u=(r()-.53)*6.85,d=1.58+r()*1.71;
   const h=(falls?.39:.23)+abs(u)*.167+r()*(falls?.61:.207);
   shingle(u,-d,.53+r()*.713,.57+r()*.732,h,(r()-.5)*.56,falls);
   if(!falls||i%2===0)tuft(u,-d+.11,h,.57+r()*.63,!falls&&i%4===0)
 }
 for(let j=0;j<39;j++){
   const u=(r()-.5)*7.64,d=-1.083-.43*r();
   tuft(u,d,.049,abs(u)>.91?1.1+r()*.98:.572+r()*.428,abs(u)>.62)
 }
 for(const sign of [-1,1]){
   for(let j=0;j<8;j++){
     const d=.23+r()*.656;
     const u=sign*(1.53+r()*.911);
     shingle(u,d,.24+r()*.46,.28+r()*.29,.126+r()*.142,j*.56,true);
     if(!(j%3))tuft(u,d,.075,r()*.418+.713,!falls||j!==3)
   }
   if(!falls)for(let i=0;i<11;i++){
     const u=sign*(1.09+r()*1.558),v=.54+r()*1.282;
     const a=r()*6.28,c=choose([0x879134,0x818539,0x9a8a37,0x758239],r()),k=.107+r()*.074;
     b.local(u,0,v,a);
     for(let j=-2;j<=2;j++){
       const d=k*(abs(j)===2?1.09:abs(j)?1.71:1.922);
       b.brick(j*k*.378,.017,j===0?.29*k:0,.396*k,.017,j===0?1.34*k:d,c,GRASS,false,-1)
     }
     if(!i||i===6){
       for(let j=0;j<8;j++){
         const a=j*.785;
         b.brick(.073*sin(a),.049,.073*cos(a),.069,.044,.061,east?0xed9890:0xffefd7,GRASS,true,-1)
       }
       b.brick(0,.04,0,.104,.095,.101,0xee9926,GRASS,true,-1)
     }
   }
 }
 b.flush();
 const stamp=group(root,'오른쪽 앞발 탁본');
 const ink=new Blocks(stamp,v.material,'오른발 자국',0);
 impression(ink,0,0,-1.288,m.moon?'moon':'tiger',.31,'wet',shore+.0034);ink.flush();
 stamp.visible=false;
 return {root,stamp,place}
}
