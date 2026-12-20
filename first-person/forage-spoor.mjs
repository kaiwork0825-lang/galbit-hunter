import {group} from '../art/hunter/voxel.mjs';
import {Blocks,tint,WOOD,WET} from './blocks.mjs';
import {earth,bed,impression} from './earth-signs.mjs';
import {sin,cos,abs,PI,smooth} from './land.mjs';
import {herbShape,plantTitle} from './herb-shape.mjs';

function root(p){
 const {r,b,at,ground,anchor,box,mud,snow}=p;
 for(let i=0;i<41;i++){
   const radius=.14+.657*r(),a=i*2.402;
   const x=radius*cos(a),z=radius*sin(a),[u,v]=at(x,z);
   if(ground(x,z)<0)continue;
   earth(b,u,v,.125+.193*r(),.114+.124*r(),tint(mud,.852+r()*.421),.005+i*.00012);
   anchor(x,z,(r()-.5)*2.71);
   const w=.024+.051*r();
   box(0,-.024,0,w,.045,w,tint(mud,1.137+.199*r()));
   if(i%3===2)box(-.032,.013,.044,.024,.018,.217,snow?0x8c714b:i%4?0x8f862d:0xe5bc5a);
   b.reset()
 }
}
function sprig(p){
 const {x,z,r,b,kind,at,yaw,ground,anchor,box,ticket}=p;
 const gather=Contracts.find(ticket.id).type==='plant';
 const reed=kind==='moose',grain=kind==='pheasant',ibex=kind==='ibex',snow=kind==='reindeer';
 const blades=reed?[0x43855e,0x3d7352,0x8dba62]:grain?[0x995622,0xc3922d,0xe7ab39]:
   ibex?[0x51713c,0xa5a04a,0x718e48]:snow?[0x596548,0x7d7e54,0xafab7d]:[0x728c26,0x98a640,0x58812a];
 const crown=group(b.node,'바람을 받는 '+plantTitle(kind));
 const layer=new Blocks(crown,b.material,'입질이 남은 끝',0);
 const scale=grain?.0193:ibex?.0153:.0172;
 herbShape(kind,(x,y,z,w,h,d,col)=>{
   layer.box(x*scale,y*scale,z*scale,w*scale,h*scale,d*scale,col,WOOD,true)
 });
 layer.flush();
 crown.position.set(x,bed(x,z)+.069,z);
 b.local(x,bed(x,z),z,-yaw);
 box(0,-.036,0,.045,.129,.042,blades[0]);
 box(.006,.076,-.011,.031,.022,.037,grain?0xe9bd65:0xc3d163);
 b.reset();
 if(ibex)for(let k=0;k<14;k++){
   const t=k*2.4,a=.376+r()*.38,side=a*cos(t),along=a*sin(t);
   const high=.082+r()*.313;
   if(ground(side,along)<0)continue;
   anchor(side,along,r()*.487);
   const w=.148+.164*r();
   box(0,-.086,0,w,high+.098,w*.867,0x746755);
   box(0,high-.019,-.011,w*.746,.072,w*.714,k%3?0x968675:0xa7957d);
   box(.03,high+.048,-.016,.054,.015,.137,k%2?0xb8b0a3:0x878550);
   b.reset()
 }
 // Stems torn at several heights. The short stubble continues towards
 // the next sign, even where a water plant extends over a wet ledge.
 for(let i=0;i<67;i++){
   const t=2*PI*r(),rad=.114+.632*r(),side=cos(t)*rad,l=sin(t)*rad;
   if(ground(side,l)<0)continue;
   const low=abs(side)<.343||rad<.329;
   const h=low?.045+.097*r():.087+r()*(ibex?.124:grain?.546:.268);
   const C=blades[i%3];
   const [u,v]=at(side,l);
   const a=r()*PI*2,w=(reed?.042:.026)+.019*r();
   anchor(side,l,a);
   box(0,-.035,0,w,.036+h,w,tint(C,.743));
   box(0,h,0,w*.89,.025,w*.84,low?0xe1d26e:C);
   if(grain&&!low&&i%3){
     for(let j=0;j<6;j++){
       box(.015*(j%2?1:-1),h+j*.021,0,.048,.031,.044,j%2?0xe29724:0xffcd51)
     }
   }
   b.reset();
   for(const k of [-1,1]){
     const length=(.046+.125*r())*(low?.624:1);
     b.blade(u,bed(u,v)+h*.417,v,reed?.092:.059,h*(low?.121:.8),a,cos(a)*length*k,sin(a)*length*k,C,0,3,low?.63:.121)
   }
 }
 // Broken leaf tips follow the grass, kept above the contact shadow.
 for(let i=0;i<19;i++){
   const a=(r()-.5)*.673,l=(r()-.416)*1.21;
   if(ground(a,l)<0)continue;
   anchor(a,l,(r()-.5)*1.12);
   const len=.075+.131*r();
   box(0,.026,0,.053,.019,len,blades[i%3]);
   box(-.006,.035,0,.019,.016,len*.93,i%2?0xf2c553:0xc7ca56);b.reset()
 }
 const phase=2*PI*r();
 let start=-4;
 return (part,c,s,reading)=>{
   const t=s.time;
   if(reading&&t-start>2.46){
     start=t;
     MarshAudio.grove(grain?'sift':'reedBrush',x,z,.644)
   }
   const age=t-start;
   const breeze=.074*(1+.7*c.weather.wind)*sin(2.43*t+phase)+.013*sin(7.9*t);
   const brush=.207*sin(PI*smooth(0,.76,age));
   crown.visible=!gather||!part.site.found;
   crown.rotation.set(-.097+breeze-brush,-yaw+.418+.226*sin(t*1.941+phase),.081+breeze-.664*brush,'YXZ')
 }
}
function feed(p){
 root(p);
 return ['deer','waterdeer','moose','reindeer','ibex'].includes(p.kind)||Contracts.find(p.ticket.id).type==='plant'?sprig(p):scraps(p)
}

// The resident's problem decides what was left behind at a feeding spot.
// Nest straw, fish scales, hollow roots and honeycomb have different edges.
function scraps(p){
 const {b,box,at,ground,anchor,ticket,kind,r,mud,x,z,soil,yaw}=p;
 const q=Contracts.find(ticket.id);
 const egg=[5,18,45,47,65,75,78].includes(q.key);
 const plumage=[35,62].includes(q.key),bait=kind==='raccoon',comb=kind==='squirrel';
 for(let j=0;j<66;j++){
   const t=j*2.4,dist=(egg||plumage?.249:.073)+r()*.354;
   const a=sin(t)*dist,l=cos(t)*dist;
   if(ground(a,l)<0)continue;
   anchor(a,l,-t+1.57+r()*.936);
   const h=egg?.041+r()*.058:.017+.039*r();
   const straw=j%3?0xa57736:0xd6a853;
   const C=egg||plumage||comb?straw:bait?0x655536:mud;
   box(0,-.019,0,.069,h+.025,.126+r()*.214,tint(C,.742+.19*r()));
   if(j%2)box(-.013,h,0,.031,.016,.113+r()*.137,tint(C,1.169));
   b.reset()
 }
 if(egg){
   for(const [a,l,whole] of [[-.134,.034,false],[.109,.126,q.key!==78],[.063,-.124,false],[-.437,-.273,false]]){
     if(ground(a,l)<0)continue;
     anchor(a,l,r()*PI);
     const cream=r()<.4?0xeae5be:0xfbe2ac;
     for(let k=0;k<9;k++){
       const t=k/8,w=.061+.086*sin(PI*t**.731);
       if(!whole&&k>2)break;
       box(0,.021+.021*k,0,w,.026,w*.952,k<3?0xc19462:cream);
       if(whole&&k%3===1){
         box(w*.46,.021*k+.028,0,.022,.019,.034,0x98592e);
         box(-w*.321,.021*k+.041,w*.475,.023,.031,.023,0xbd864b)
       }
     }
     if(whole){b.reset();continue}
     box(0,.071,0,.114,.011,.109,0xa37a48);
     for(let i=0;i<17;i++){
       const ang=i*.369,w=.019+.066*r();
       box(sin(ang)*.061,.058,cos(ang)*.064,.033,w,.034,cream)
     }
   }
   for(let i=0;i<15;i++){
     const a=.586*cos(i*2.413)+.042,l=.587*sin(i*2.413);
     if(ground(a,l)<0)continue;
     anchor(a,l,r()*PI);
     box(0,.008,0,.034+r()*.056,.024,.077,i%3?0xffeaaf:0xe9c481);
     box(.02,.028,.013,.032,.023,.051,0xe6d7b1)
   }
 }else if(plumage){
   for(let i=0;i<17;i++){
     const a=(r()-.5)*1.275,l=(r()-.5)*1.033;
     if(ground(a,l)<0)continue;
     anchor(a,l,r()*1.883);
     const C=q.key===62?0xf9cd98:i%2?0x96a4ac:0x627189;
     for(let k=0;k<10;k++){
       const w=.009+.063*sin(k*.294);
       box(0,.034+.006*k,-.022*k,w,.015,.031,k>7?0x453e45:C);
       box(.005,.047+.006*k,-.022*k,.009,.01,.036,0xffefc4)
     }
   }
 }else if(bait){
   // A spilled cedar bait box. One small fish and the silver flakes
   // continue in the direction of the wet paw marks by the landing.
   anchor(.04,.01,.367);
   box(0,.061,0,.646,.055,.408,0x774023);
   for(let j=0;j<8;j++)box(j*.078-.274,.111,0,.074,.021,.389,j%2?0xbb7837:0xa86230);
   for(const side of [-1,1]){
     box(side*.301,.018,0,.05,.247,.43,0x8b4422);
     box(0,.067,side*.212,.655,side>0?.071:.216,.042,0x8c4f22);
     for(const k of [-1,1])box(side*.274,.109,k*.237,.023,.025,.017,0x465455)
   }
   for(let j=0;j<11;j++){
     const w=.021+.073*sin(.299*j);
     box(.031*j-.153,.136,-.016,.039,w,w,0x658789);
     box(.031*j-.153,.132+w,-.016,.036,.014,w*.814,0xb7d7c7,WET);
     box(.031*j-.153,.152,-.018+w*.42,.042,.019,.031,0xf4e0b2)
   }
   box(-.122,.167,.024,.021,.025,.021,0x201d21);
   box(.191,.141,0,.061,.017,.141,0x628488)
 }else if(comb){
   anchor(0,0,.231);
   box(0,.023,0,.637,.067,.329,0x5c2a1b);
   box(.025,.078,-.012,.623,.056,.32,0xb8652e);
   for(let j=0;j<28;j++){
     if([5,10,11,12,20].includes(j))continue;
     const u=.073*(j%7-3),v=.067*(Math.floor(j/7)-1.5)+(j%2)*.025;
     box(u,.12,v,.068,.071,.064,0xedaa37);
     box(u,.188,v,.046,.01,.046,j%3?0x7f3915:0xffde53,WET)
   }
   box(.234,.079,.194,.081,.073,.096,0xd4781f);
   box(.236,.017,.26,.061,.089,.054,0xe6861e,WET)
 }else{
   for(let i=0;i<17;i++){
     const t=i*2.4,a=.285*sin(t),l=.373*cos(t);
     anchor(a,l,t);
     box(0,.029,0,.124,.089,.096,0x684329);
     box(0,.117,0,.091,.033,.077,0x885830);
     if(i%4)continue;
     for(let j=0;j<8;j++){
       box(j*.028,.103+.065*sin(j*.47),-.027*j,.056,.043,.059,tint(0xc2904b,.919+j*.051))
     }
     box(.194,.124,-.191,.038,.045,.045,0xffdc88)
   }
 }
 b.reset();
 const [X,Z]=at(-.47,.616);
 impression(b,X,Z,yaw,kind,.278,soil);
 let start=-4;
 return (part,c,s,reading)=>{
   if(!reading||s.time-start<=3.16)return;
   start=s.time;
   MarshAudio.grove(egg||plumage?'looseWing':bait?'wetPad':comb?'bee':'soilScrape',x,z,.87)
 }
}

function scat(p){
 root(p);
 const {b,x,z,r,yaw,kind,at,ground,anchor,box,soil}=p;
 const fish=kind==='croc'||kind==='crane',seeds=kind==='waterdeer'||kind==='bear';
 const layer=group(b.node,'작은 표본 자국'),sample=new Blocks(layer,b.material,'이삭과 비늘',0);
 // The same small detail that the local researcher describes is visible
 // among the dry clods. The player sees a sealed paper packet on pickup.
 for(let k=0;k<23;k++){
   const t=k*2.3914,rad=.092+r()*.281;
   const a=rad*sin(t),l=rad*cos(t);
   const Y=ground(a,l);
   if(Y<0)continue;
   const [X,Z]=at(a,l);
   sample.local(X,Y,Z,r()*PI);
   const w=.067+.064*r(),h=w*(.404+.199*r());
   sample.brick(0,-.021,0,w,h+.026,w*.807,k%3?0x432a22:0x56342a,WOOD,true);
   sample.brick(.007,h,0,w*.671,.021,w*.612,k%3?0x62402b:0x805337,WOOD,true);
   if(k%2)continue;
   if(fish){
     const silver=k%4?0x8dacb5:0x659597;
     sample.brick(.014,h+.019,-.01,.042,.009,.047,silver,WET,true);
     sample.brick(.026,h+.028,-.02,.038,.011,.029,0xe2eee1,WET,true)
   }else if(seeds){
     sample.brick(0,h+.017,-.01,.026,.019,.061,0xbb7435,WOOD,true);
     sample.brick(-.011,h+.032,.012,.021,.013,.044,0xffcf75,WOOD,true)
   }else{
     for(let j=0;j<3;j++)sample.brick(j*.01,h+.021+j*.008,0,.012,.012,.084+r()*.041,
       j%2?0x5b4336:kind==='tiger'?0x9b7047:0xc9ac86,WOOD,true)
   }
 }
 sample.flush();
 const [a,l]=at(.382,.417);
 impression(b,a,l,yaw+.12,kind,fish?.252:.281,soil);
 for(let j=0;j<15;j++){
   const t=j*2.41,x=.464*sin(t),z=.545*cos(t);
   if(ground(x,z)<0)continue;
   anchor(x,z,r()*PI);
   box(0,-.019,0,.052,.05,.129,fish?0x6e7167:0xbd9448);
   if(j%3===2)box(.042,.014,-.015,.035,.012,.18,fish?0x91ada5:0x906728);
   b.reset()
 }
 let start=-4;
 return (part,c,s,reading)=>{
   if(reading&&s.time-start>2.14){
     start=s.time;MarshAudio.grove('soilScrape',x,z,.59)
   }
   layer.visible=!part.site.found
 }
}

export const foodArtists={feed,scat};
