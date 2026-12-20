import {group} from '../art/hunter/voxel.mjs';
import {Blocks,WOOD} from './blocks.mjs';
import {visitor} from './visitors.mjs';
import {sin,cos,PI,hypot,abs,smooth,obstacle,hash} from './land.mjs';

const walnut=0x683322,dark=0x452820,timber=0x985937,gold=0xdda153,iron=0x423130;
const red=0xcc3616,linen=0xffe7bc;
const lamp=10;
const pulse=(t,c,r)=>smooth(r,0,abs(t-c));
const box=b=>(x,y,z,w,h,d,c,k=WOOD)=>b.brick(x,y,z,w,h,d,c,k,true);

// The east side of the little island is dry ground. The pole angles
// west, beyond both the landing and its reflection, into the open lake.
export function moonLanding(view,node,c){
 const {x,y,z}=node.position;
 const deck=group(node,'초승달 나무 잔교',0,-y,0);
 const terrain=new Blocks(deck,view.material,'달물 연구소의 잔교',0),board=box(terrain);
 const solid=(u,v,w,d,top)=>obstacle.push({x:x+u,z:z+v,w,h:d,top,floor:-.73});
 for(const side of [-1,1]){
   board(-1.03,.24,side*.952,5.79,.166,.219,walnut);
   for(const u of [-3.68,-1.15,1.56]){
     const h=.784+.078*sin(u*9*side),v=side*1.07;
     board(u,-.862,v,.247,h+.862,.25,dark);
     board(u,.047,v,.248,h-.08,.252,walnut);
     board(u,h-.041,v,.267,.049,.269,0xaa7745);
     for(let j=0;j<3;j++)board(u,h-.217+j*.058,v,.292,.043,.296,j%2?0x94582e:0xb48650);
     if(u< -2)solid(u,v,.117,.119,h);
   }
 }
 for(let i=0;i<19;i++){
   const u=1.687-i*.303,v=(hash(i,18)-.5)*.063;
   board(u,.404,v,.294,.136,2.516+v,i%4===0?0x8e5232:i%3?0xb37a4a:0xa56a41);
   for(const side of [-1,1])board(u,.54,side*.946,.047,.009,.051,iron);
   board(u+.054,.541,v+.28*sin(3*i),.024,.004,.21+.7*hash(263,i),0x8b542f)
 }
 const u=.823,v=-1.072;
 board(u,.33,v,.255,3.59,.257,walnut);
 solid(u,v,.135,.134,3.91);
 board(u-.773,3.576,v,2.182,.179,.239,timber);
 board(u,3.864,v,.321,.111,.327,gold);
 for(let i=0;i<6;i++)board(u-.106*i,2.946+.11*i,v,.156,.171,.183,timber);
 for(const h of [.64,3.288,3.766])board(u,h,v,.271,.087,.271,iron);
 // Small crescent carving and two measuring marks on the top crossbeam.
 for(let i=0;i<7;i++)board(u-1.276-.14*sin(PI*i/6),3.582+.122*cos(PI*i/6),v+.128,.086,.071,.023,0xf7ca72);
 const glow=group(deck,'낚시터 길잡이 등불',u-1.64,3.566,v);
 const glass=new Blocks(glow,view.material,'저녁 유리등',0),tile=box(glass);
 tile(0,-.42,0,.045,.48,.045,iron);
 for(const side of [-1,1]){
   tile(0,-.743+side*.284,0,.426,.093,.432,iron);
   tile(0,-.763+side*.267,0,.379,.047,.375,gold);
   for(const cross of [-1,1])tile(.15*side,-.97,.15*cross,.041,.511,.046,dark)
 }
 tile(0,-.963,0,.292,.442,.294,0xffab30,lamp);
 tile(0,-.897,0,.303,.313,.306,0xffe994,lamp);
 tile(0,-.497,0,.286,.084,.281,iron);
 tile(0,-.417,0,.129,.091,.13,gold);
 glass.flush();
 // Creel with staggered willow bands, tucked outside the walking lane.
 for(let i=0;i<7;i++){
   const r=.452+.17*sin(i*.43);
   board(-1.64,.54+i*.063,-.84,r,.061,.429,i%2?0xc8904d:0x985524);
   for(const side of [-1,1])board(-1.64+.137*side,.54+i*.063,-.622,.039,.064,.026,
      i%2?0xae6c2c:0xe9ad57)
 }
 board(-1.64,.988,-.84,.527,.057,.467,walnut);
 board(-1.64,1.046,-.84,.201,.065,.057,dark);
 solid(-1.64,-.84,.277,.215,1.108);
 const rodZ=.85;
 for(const side of [-1,1])board(-3.24+side*.086,.541,rodZ,.076,.764,.106,walnut);
 board(-3.24,1.143,rodZ,.256,.086,.132,timber);
 terrain.flush();
 const rod=visitor(view,'초승달 대나무 낚싯대',72,1);
 deck.add(rod.mesh);
 const float=group(deck,'낚시찌',-6.3,.036,rodZ);
 const beads=new Blocks(float,view.material,'물에 잠긴 찌',0),bead=box(beads);
 bead(0,-.136,0,.103,.179,.104,red);
 bead(0,.041,0,.09,.041,.091,linen);
 bead(0,.081,0,.069,.149,.069,red);
 bead(0,.23,0,.058,.071,.058,linen);
 beads.flush();
 const light=view.uniforms.jetty.value;
 let last=-1,until=0,index=0,beat=0;
 const ring=strength=>{
   const x=deck.parent.position.x+float.position.x,z=deck.parent.position.z+float.position.z;
   const waves=view.uniforms.impulses.value;
   let slot=4;
   for(let j=5;j<waves.length;j++)if(waves[j].z<waves[slot].z)slot=j;
   waves[slot].set(x,z,view.uniforms.clock.value,strength);
   MarshAudio.grove('float',x,z,.51+strength)
 };
 return t=>{
   const wind=c.weather.wind;
   const swing=.16*wind*sin(2.16*t+.26*sin(1.13*t))+.019*sin(3.43*t);
   glow.rotation.z=swing;glow.rotation.x=.51*swing*cos(.86*t);
   const low=c.sun.night||0;
   light.set(x+glow.position.x+.71*sin(swing),2.87,z+v-.71*sin(glow.rotation.x),
     smooth(.008,.77,low)*(.92+.051*sin(11.65*t)+.039*cos(5.36*t)));
   const range=hypot(c.hero.x/8-x,c.hero.y/8-z);
   if(range>44){last=-1;rod.mesh.visible=false;float.visible=false;return}
   float.visible=true;
   if(last<0||t<last||t-last>.5){until=t+2.45;beat=0;index=0}
   last=t;
   if(t>until+2.33){
     until=t+7.57+6.74*hash(++index,319);beat=0
   }
   const age=t-until;
   const shy=range<2.2&&c.hero.moving?.18:1;
   const tug=shy*(.39*pulse(age,.16,.16)+.96*pulse(age,.79,.33)+.46*pulse(age,1.64,.19));
   const ripple=sin(3.13*t+.74*cos(.84*t));
   float.position.set(-6.183-.273*tug+.061*ripple,.027+.042*ripple-.205*tug,
     rodZ+.109*sin(.96*t)+.081*wind);
   float.rotation.z=.123*ripple+.32*tug;
   if(beat<3&&age>=[.11,.62,1.58][beat]){
     if(shy===1)ring(beat===1?.53:.23);
     beat++
   }
   const lean=.052*wind*sin(1.85*t);
   rod.begin(0,0,0);
   const end=float.position;
   let tipX,tipY;
   for(let i=0;i<30;i++){
     const f=i/29;
     const px=-2.442-3.41*f,py=.606+2.61*f-.743*f*f-.231*tug*f**3;
     const gauge=.097-.051*f;
     rod.part(px,py,rodZ+lean*f,gauge+.058,gauge,gauge, i<6?walnut:i%5?0xd5a45f:0x8a673c,0,0,-.598+.31*f);
     tipX=px;tipY=py
   }
   for(let i=0;i<=30;i++){
     const f=i/30;
     const slack=.128*sin(f*PI)*(1-tug);
     const x=tipX+(end.x-tipX)*f+slack*.53,z=rodZ+lean+(end.z-rodZ-lean)*f+slack*wind;
     rod.part(x,tipY+(end.y+.289-tipY)*f,z,.017,.086,.017,0xf2e6cd)
   }
   rod.end(tug>.19?'bite':'wait')
 }
}
