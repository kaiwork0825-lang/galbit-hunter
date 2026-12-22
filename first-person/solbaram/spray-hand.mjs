import {group} from '../../art/hunter/voxel.mjs';
import {fieldBrush} from '../field-hands.mjs';
import {WOOD,WET,tint} from '../blocks.mjs';
import {smooth,mix,cos,sin,PI} from '../land.mjs';

// Horizontal contour slices, with the same contact height at every
// orientation. The chipped side and mineral seams are local to the rock.
function worn(b,x,y,z,w,h,d,tones,curve,lean,grain){
 const layers=tones.length,step=h/layers;
 for(let i=0;i<layers;i++)for(let r=0;r<9;r++){
   const v=(r-4)*.11111111,spread=curve[i];
   const dx=Math.sqrt(1-3.94*v*v);
   const span=w*dx*spread*(.969+.039*sin(i*.727+r*1.274+grain));
   const px=x+v*lean-.007*cos(grain+r+i*.335)+.002*i;
   const pz=z+d*v*spread;
   const tone=tint(tones[i],.974+.043*cos(r*1.541));
   b(px,y+i*step,pz,span,step,d*spread/9,tone,WET);
   if(i===layers-1&&r%2)b(px+.241*span,y+h,pz,.14*span,.00083,d*spread*.081,tint(tone,1.214),WET)
 }
}
// Solid granite with a thin feldspar seam. Bottom centre is the anchor,
// shared by the slab at the falls and the last cup at the marsh.
export function pebble(ctx,parent,name='붉은 조약돌'){
 const b=ctx.brush(parent,name),p=b.box;
 worn(p,-.006,0,0,.094,.046,.071,[0x7c3824,0xb9502a,0xcb5b32,0xdd7148,0xe18051],[.774,.974,1,.889,.647],-.032,.62);
 for(let i=-3;i<=3;i++)p(.011-.002*i,.0461,.00499*i,.009,.0009,.0052,0xffdaad,WOOD);
 p(.003,.037,.023,.011,.005,.006,0xfad59c,WOOD);
 p(.001,.021,.035,.009,.008,.003,0xebb974,WOOD);
 return b.finish()
}

export function pinch(ctx,root){
 const hand=group(root,'조약돌을 집는 오른손');
 const skin=0xa25a30,shade=0x713825,stitch=0xf7b967,edge=0x422922;
 const knuckles=ctx.brush(hand,'장갑과 접은 세 손가락');
 const b=knuckles.box;
 // Palm down. The index curls round the far edge; the thumb
 // opposes it on the side towards the hunter.
 b(.095,.052,0,.101,.053,.113,shade);
 b(.091,.081,-.003,.102,.041,.102,skin);
 b(.095,.118,.002,.078,.009,.071,0xb47342);
 b(.078,.121,-.002,.044,.008,.048,0x95502f);
 for(let i=0;i<3;i++){
    const dx=.059+i*.03,z=-.068-i*.007;
    b(dx,.035+i*.007,z+.024,.031,.052,.072,shade);
    b(dx,.071+i*.006,z+.006,.031,.036,.059,skin);
    b(dx,.087+i*.005,z,.025,.024,.039,0xcd8146);
    b(dx,.041+i*.006,z-.012,.029,.04,.032,0x834329);
    b(dx,.035+i*.006,z+.014,.027,.026,.039,0xbb6938);
    b(dx,.109+i*.005,z-.004,.023,.003,.006,stitch)
 }
 b(.143,.053,-.005,.042,.072,.133,edge);
 b(.161,.048,-.005,.023,.084,.14,0x93522e);
 b(.153,.093,.063,.032,.019,.008,stitch);
 const sleeve=ctx.brush(hand,'오른팔의 방수 소매',.153,.089,-.005);
 for(let i=0;i<14;i++){
    const h=.145+.003*i,x=.038+.041*i,z=.014+.033*i;
    sleeve.box(x,-.059-.004*i,z,.089,.121,h,i===0?0xe59a35:i%4?0xc16423:0xad501c);
    sleeve.box(x,.052-.004*i,z+.031,.055,.015,.026,0xe98929)
 }
 sleeve.finish();knuckles.finish();
 const fore=ctx.brush(hand,'검지 마디',.061,.105,-.044);
 fore.box(-.025,-.022,0,.076,.034,.034,skin);
 fore.box(-.046,-.017,-.003,.044,.031,.033,0xbb6f35);
 fore.box(-.053,-.055,-.006,.033,.056,.034,0x8c4926);
 fore.box(-.053,-.068,-.007,.031,.032,.032,0xb96b37);
 fore.box(-.052,-.096,-.001,.03,.038,.03,skin);
 fore.box(-.051,-.072,.012,.027,.015,.009,0xd68546);
 const finger=fore.finish();
 const thumb=ctx.brush(hand,'엄지 마디',.082,.082,.04);
 thumb.box(-.021,-.034,.008,.069,.051,.046,0x85432a);
 thumb.box(-.046,-.033,.014,.052,.044,.043,skin);
 thumb.box(-.069,-.051,.012,.038,.045,.036,0xb26835);
 thumb.box(-.076,-.069,.007,.037,.031,.031,skin);
 thumb.box(-.08,-.058,.02,.024,.026,.011,0xcd7a42);
 const near=thumb.finish();
 return (pos,yaw,angle,open,reach,elbow=-.16,overCups=false)=>{
    hand.visible=reach>.0002;
    if(!hand.visible)return;
    hand.position.copy(pos);hand.rotation.set(0,yaw,angle,'YXZ');
    near.rotation.x=-open*.524;
    finger.rotation.x=open*.489;
    sleeve.node.rotation.y=elbow>0?(overCups?.287:.323):-.486-yaw*.53;
    sleeve.node.rotation.x=elbow>0?-1.099*elbow:0;
    sleeve.node.rotation.z=elbow+.098*open-angle*.259;
    knuckles.node.rotation.z=.021*open
 }
}

function stones(ctx,root){
 const base=ctx.brush(root,'도윤이 쌓은 두 돌'),b=base.box;
 worn(b,-.012,0,0,.235,.092,.168,[0x524038,0x775440,0x896349,0x976d4c,0x967659,0xb18967],
    [.754,.905,1,.976,.854,.682],-.061,1.06);
 worn(b,.009,.092,.004,.151,.063,.116,[0xb2a381,0xceb88c,0xefe3b7,0xfaecc7,0xf1e2bb],
    [.707,.922,1,.813,.636],.051,3.783);
 for(let i=0;i<4;i++){
    b(.007+.006*i,.1552,.009*i-.017,.012,.0009,.009,i%3?0xb8a37e:0xcaab84,WET)
 }
 for(let i=0;i<17;i++){
   const x=-.073-.033*sin(i*2.1),z=.059+.018*sin(i*2.81);
   b(x,0,z,.021,.01+.006*(i%3),.019,[0x608335,0x819539,0xa69627][i%3],WOOD)
 }
 base.finish()
}

export function pile(b,front){
 const ctx=fieldBrush(b.material),p=group(b.node,'도윤과 만나던 자리',front.x+.23,front.y,front.z-.072);
 p.rotation.y=-.124;stones(ctx,p);
 const stone=pebble(ctx,p),hold=pinch(ctx,p);
 const anchor=stone.position.clone();
 const foot={x:.166,y:0,z:.201},cap={x:.01,y:.155,z:.003};
 const home=(where)=>{
   stone.visible=where!=='kept';
   stone.position.copy(where==='third'?cap:foot);
   stone.rotation.set(0,where==='third'?.12:-.21,0);
   hold(null,0,0,1,0)
 };
 home();
 b.node.userData.inspect[0].cairn={x:p.position.x,y:p.position.y,z:p.position.z};
 return c=>{
   const {q,modal:m}=c.tale;
   p.visible=!!q.sawStone;
   if(!p.visible)return;
   const a=m?.stones;
   if(!a){home(m?.bringStone||q.bringStone);return}
   if(!a.pick){home();return}
   const t=m.time-a.pick,u=a.release==null?-1:m.time-a.release;
   const arrival=smooth(.039,.793,t),close=smooth(.647,.929,t);
   const rise=smooth(.981,1.794,t),across=smooth(1.244,2.387,t);
   const motion=smooth(1.87,2.264,t)*smooth(.307,-.01,u);
   const careful=a.turn==='third',pocket=a.turn==='kept';
   const lift=careful?smooth(0,.41,u):0,press=careful?smooth(.092,1.113,u):0;
   const loosen=careful?smooth(1.158,1.447,u):0;
   const recoil=careful?smooth(1.386,2.28,u):pocket?smooth(.106,1.448,u):0;
   const carry=pocket?recoil:0;
   const slide=smooth(.273,1.11,u);
   const settle=careful&&u>=1.113?.0024*Math.abs(sin((u-1.113)*29))*smooth(1.466,1.114,u):0;
   const gap=.014*sin(t*2.14)*motion;
   let x=mix(foot.x,.128,across)+gap*.39;
   let y=.237*rise+.018*sin(PI*across)+gap*.264;
   let z=mix(foot.z,.149,across)+gap*.47;
   if(careful){
      x=mix(x,cap.x,lift);z=mix(z,cap.z,lift);
      y=mix(y,cap.y,press)+.037*sin(PI*lift)+settle
   }
   x+=.096*carry;y-=.354*carry*carry;z+=.493*carry;
   const twist=mix(-.21,.316,rise)+.11*motion*sin(t*1.67);
   const yaw=careful?mix(twist,.12,slide):twist-.639*carry;
   const roll=-.29*rise*(1-slide)+.147*carry;
   stone.position.set(x,y,z);stone.rotation.set(0,yaw,roll,'YXZ');stone.visible=carry<.967;
   const start=1-arrival,leave=careful?recoil:0,away=start+leave;
   anchor.set(x+.372*away,y+.203*away+.026*loosen+.037*start,z+.216*away);
   hold(anchor,yaw-.31*away,roll-.49*away,1-close+loosen,arrival*(1-recoil));
   if(t>.767&&!a.touched){a.touched=true;if(t<1.117)MarshAudio.play('pinchStem',.286)}
   if(careful&&u>=1.113&&!a.set){
     if(u<1.57)MarshAudio.play('cairnMeet',-.083);
     m.bringStone='third';a.set=true
   }
   if(pocket&&u>.912&&!a.set){
     if(u<1.35)MarshAudio.play('glovePick',.276);
     m.bringStone='kept';a.set=true
   }
 }
}
