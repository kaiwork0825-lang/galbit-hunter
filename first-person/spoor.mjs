import {shelterArtists} from './den-signs.mjs';
import {foodArtists} from './forage-spoor.mjs';
import {windArtists} from './wind-spoor.mjs';
import {bankArtists} from './bank-spoor.mjs';
import {group} from '../art/hunter/voxel.mjs';
import {Blocks,tint,WOOD,WET} from './blocks.mjs';
import {bed,earth,impression} from './earth-signs.mjs';
import {hash,rng,smooth,snowy,abs,min,max,hypot,sin,cos,atan2,PI,bank,deck} from './land.mjs';

// The permanent clue at the mouth of each leg can be read at eye level
// or crouched. Later signs stay buried until the previous one is read.
const sizes={
 duck:.229,otter:.347,raccoon:.301,beaver:.307,pheasant:.231,crane:.368,
 boar:.377,croc:.402,moose:.439,ibex:.323,waterdeer:.313,fox:.264,
 deer:.36,wolf:.325,rabbit:.214,bear:.467,tiger:.417
};
function prepare(b,site,kind,ticket){
 const x=site.x/8,z=site.y/8;
 const dx=site.dx??0,dz=site.dy??-1;
 const norm=hypot(dx,dz)||1,u=dx/norm,v=dz/norm;
 const yaw=atan2(u,-v);
 const r=rng((hash(site.x,site.y)*4294967296)|0);
 const snow=snowy(Land.region(site.x,site.y),x,z),bridge=deck(x,z),d=bank(x,z);
 const shore=d<2.06&&!bridge;
 const mud=snow?0xb2c8d7:bridge?0x73442b:shore?0x7e613e:0x83572f;
 const soil=snow?'snow':shore?'wet':d>9?'moss':'mud';
 const at=(side,along)=>[x-v*side+u*along,z+u*side+v*along];
 const ground=(a,l)=>bed(...at(a,l));
 const box=(x,y,z,w,h,d,col,mat=WOOD,wind=0)=>b.brick(x,y,z,w,h,d,col,mat,true,wind);
 const anchor=(i,j,twist=0)=>{
   const [px,pz]=at(i,j);
   b.local(px,bed(px,pz),pz,-yaw+twist)
 };
 return {b,site,kind,ticket,x,z,r,yaw,soil,snow,bridge,shore,mud,at,ground,box,anchor}
}
function scatter(p,w=.56,l=.73,amount=42){
 const {at,b,r,mud,box,anchor,snow,bridge}=p;
 b.reset();
 for(let i=0;i<amount;i++){
   const a=r()*PI*2,k=.43+.59*r(),x=w*k*cos(a),z=l*k*sin(a);
   const [u,v]=at(x,z);
   if(bed(u,v)<0)continue;
   const size=.016+.047*r()**2;
   anchor(x,z,a);
   box(0,-.015,0,size,(bridge?.019:.026)+r()*.023,size*.76,tint(mud,.68+.67*r()));
   if(i%5===2&&!bridge){
     const reed=snow?0x9d8565:i%2?0xc69b4f:0x95833d;
     box(.008,.005,0,.019,.015,.077+.153*r(),reed)
   }
 }
 b.reset()
}

function pawline(p){
 const {b,kind,r,yaw,at,soil,mud,shore,snow,bridge,anchor,box}=p;
 const size=sizes[kind]??.333,swimmer=['otter','beaver','croc'].includes(kind);
 const gap=(swimmer?1.656:1.942)*size;
 const line=[[0,0,1],[size*.673,gap,.848],[-size*.031,-2*gap,.739],[size*.711,-gap,.892]];
 for(const [i,[x,z,scale]] of line.entries()){
   const [a,l]=at(x,z);
   if(bed(a,l)<0)continue;
   const w=size*scale;
   for(let j=0;j<19;j++){
     const ang=j*2.39,k=w*(.12+.327*j/18);
     const C=tint(mud,.81+.432*r());
     earth(b,a+k*cos(ang),l+k*sin(ang),w*(.201+.41*r()),w*(.195+.367*r()),C,.005+.00033*j)
   }
   for(let j=0;j<25;j++){
     if(r()<.32)continue;
     const ang=j*.251+1.42,len=w*(.498+.11*r());
     const u=x+cos(ang)*len,v=z+sin(ang)*len;
     if(bed(...at(u,v))<0)continue;
     anchor(u,v,ang+.21);
     const high=(snow?.026:.012)*scale+.013*r();
     const col=tint(mud,.93+.131*sin(ang)+.31*r());
     box(0,-.012,0,w*.103,high+.014,w*.148,col)
   }
   b.reset();
   impression(b,a,l,yaw+(i%2?.073:-.04),kind,w,soil);
   if(swimmer&&shore&&!snow){
     for(let j=0;j<5;j++){
       const k=z-.28*w-j*.034;
       if(bed(...at(x,k))<0)continue;
       anchor(x+w*(j%2?.109:-.082),k);
       box(0,.014,0,.039-j*.005,.012,.031,0xa9825b,WET)
     }
     b.reset()
   }
 }
 if(swimmer&&!bridge){
   // A narrow wake left by the wet tail between the alternating paws.
   for(let j=0;j<39;j++){
     const [x,z]=at(.318*size+.061*sin(j*.187),(-1.69+.064*j)*gap);
     const color=tint(snow?0x9caebb:0x543722,.94+r()*.19);
     earth(b,x,z,.047,.05,color,.013+j*.000051)
   }
 }
 scatter(p,.53,.906,49)
}
function rushes(p){
 const {r,at,ground,b,box,anchor,snow,mud,shore,yaw}=p;
 const stems=[];
 const dye=snow?[0x958047,0x966e36,0xc8a962]:[0x8a9935,0x7f8529,0xc5a34f,0xa1a238,0xb7853a];
 for(let i=0;i<39;i++){
   const [u,v]=at((r()-.5)*.802,(r()-.5)*1.186);
   earth(b,u,v,.147+.14*r(),.09+.187*r(),tint(mud,.83+.273*r()),.005+i*.00011)
 }
 // The bend starts just above the stem. Lay a ribbon against each
 // change of ground, splitting off a second, narrower blade at its tip.
 for(let i=0;i<72;i++){
   const x=(r()-.5)*1.158,l=(r()-.675)*.969,high=abs(x)>.408;
   const base=ground(x,l);
   if(base<-.021)continue;
   const span=.262+r()*.624,tilt=(r()-.5)*.51;
   const colour=dye[i%dye.length],w=.036+.041*r();
   const rise=(high?.242:.055)+r()*.045;
   const [u,v]=at(x,l);
   anchor(x,l,tilt);
   box(0,-.026,0,.023,rise*.48+.035,.023,tint(colour,.71));
   b.reset();
   const index=b.chunk(u,v).pos.length/3;
   let X=u,Y=base+rise*.43,Z=v;
   for(let j=1;j<=5;j++){
     const f=j/5,k=l+span*f,a=x+span*tilt*f;
     const [U,V]=at(a,k);
     const H=ground(a,k)+.013+rise*(.47+sin(f*3.141)*.618-.198*f);
     const y=Math.max(Y-.123,H);
     if(y-Y>.201)break;
     const size=w*(1-.87*f*f);
     b.blade(X,Y,Z,w*(1-.87*(f-.2)**2),y-Y,yaw+tilt*.4,U-X,V-Z,colour,0,3,size/(w*(1-.87*(f-.2)**2)));
     if(j===2){
       const [A,B]=at(a+(i%2?-.132:.132),k+.158);
       b.blade(X,Y,Z,.042,.047+r()*.064,yaw+tilt,A-X,B-Z,tint(colour,1.26),0)
     }
     X=U;Y=y;Z=V
   }
   const n=b.chunk(u,v).pos.length/3-index;
   if(n)stems.push({i:index,n,tip:[X,Y,Z],phase:i*1.489,wet:high&&i%3===0});
   if(i%8===2){
     b.local(X,Y,Z,-yaw+tilt);
     box(0,-.016,0,.055,.05,.156,i%3?0x995128:0x9c6927);
     box(.006,.024,.03,.027,.014,.104,0xe2b661);
     box(-.004,-.008,-.098,.014,.021,.06,0xe5ce73);
     b.reset()
   }
 }
 scatter(p,.721,.777,14);
 return liftReeds(p,stems)
}

const artists={print:pawline,grass:rushes,...bankArtists,...windArtists,...foodArtists,...shelterArtists};
export function trailGarden(view,s,c){
 const live=new Map(),near=new Set();
 let turn=0,closest,range;
 const value=view.uniforms.pressed.value;
 function add(site,job,ticket,stamp,i){
   const type=stamp.type||site.type;
   const draw=artists[type];
   if(!draw)return;
   const x=site.x/8,z=site.y/8,d=hypot(x-s.x,z-s.z);
   if(d>14)return;
   let part=live.get(site);
   if(!part){
     if(d>10.916||bed(x,z)<0)return;
     const kind=job?.kind||stamp.kind;
     if(!kind)return;
     const node=group(view.scene,'현장의 흔적');
     const b=new Blocks(node,view.material,'발밑에 남은 '+(site.sign||Ecology.signs[type]),0);
     const update=draw(prepare(b,{...site,dx:stamp.dx,dy:stamp.dy},kind,ticket));
     const models=b.flush();
     node.traverse(obj=>{if(obj.isMesh)obj.castShadow=false});
     part={site,kind,type,ticket,x,z,node,id:stamp.id,models,update};
     node.userData={type,kind,id:stamp.id,stage:i,dx:stamp.dx,dy:stamp.dy};
     live.set(site,part)
   }
   part.turn=turn;
   part.node.visible=d<=10.56;
   if(!part.node.visible)return;
   const reading=c.reading?.b===stamp;
   part.update?.(part,c,s,reading,d);
   if(d<4.964)near.add(stamp);
   if(d<range){
     range=d;closest=part
   }
 }
 function draw(hidden){
   near.clear();closest=null;range=6.421;turn++;
   if(!hidden&&!c.tutorial){
     for(const ticket of Requests.tickets(c)){
       const job=Requests.job(c,ticket);
       for(const [i,site] of ticket.sites.entries()){
         const d2=(site.x-c.hero.x)**2+(site.y-c.hero.y)**2;
         if(d2<113*113){
           const mark=c.roaming.near(site.x,site.y,2,ticket.target,true);
           if(mark?.site===i)add(site,job,ticket,mark,i)
         }
         if(!site.found)break
       }
     }
     if(!c.quest.done)for(const [i,site] of c.quest.sites.entries()){
       if(site.evidence)add(site,null,null,site.evidence,i);
       if(!site.found)break
     }
   }
   for(const [site,o] of live){
     if(o.turn===turn)continue;
     o.node.visible=false;
     if(hidden||turn-o.turn<24)continue;
     o.node.removeFromParent();o.node.traverse(obj=>obj.geometry?.dispose());live.delete(site)
   }
   if(!closest||value.w>0)return;
   const {x,z,type}=closest;
   const r=(type==='grass'?1.207:type==='bed'?.473:1.103)*smooth(6.41,4.716,range);
   if(r>.03)value.set(x,bed(x,z)-.056,z,r*r)
 }
 if(__DEBUG__)view.signReview={live,draw,near};
 return {draw,near}
}

// Keep the stem pinned, arch the rest of the leaf. Droplets inherit the
// position of the bent tip on release and fall to the local stair of soil.
function liftReeds(p,stems){
 const {b,x,z,r,shore}=p;
 const drops=[];
 if(shore)for(const stem of stems.filter(s=>s.wet).slice(0,5)){
   const node=group(b.node,'잎끝의 이슬'),body=new Blocks(node,b.material,'이슬',0);
   body.brick(0,0,0,.031,.031,.03,0x95ccca,WET,true);
   body.brick(-.006,.02,.004,.021,.019,.021,0xfff7de,4,true);
   body.flush();
   const [u,y,v]=stem.tip;
   const ground=bed(u,v);
   drops.push({node,stem,ground,u,y,v,off:.06+drops.length*.091+r()*.099,hit:false})
 }
 let last=0,wind=0,start=-10,hitAt=-10;
 let geom,position,base;
 return (part,c,s,reading,d)=>{
   const t=s.time;
   if(!position){
     geom=part.models[0].geometry;position=geom.getAttribute('position');
     base=position.array.slice()
   }
   if(reading&&t-start>2.451){
     start=t;
     MarshAudio.grove('reedBrush',x,z,.787)
   }
   const age=t-start;
   if(d>6.763&&age>2.752)return;
   wind+=min(.073,max(0,t-last))*(1.171+c.weather.wind*.9);
   last=t;
   const sweep=smooth(0,.324,age)*smooth(1.411,.375,age);
   for(const stem of stems){
     const {i,n,phase}=stem;
     const flow=sin(wind*2.311+phase)*.012+sin(wind*3+.91*phase)*.009;
     const lift=flow+sweep*(.049+.029*sin(phase*1.736+age*7.816));
     stem.lift=lift;
     for(let k=0;k<n;k++){
       const f=(k-k%4+(k%4>1?4:0))/n;
       position.array[3*(i+k)+1]=base[3*(i+k)+1]+lift*f
     }
   }
   position.needsUpdate=true;
   for(const drop of drops){
     const {node,stem,ground,u,v,off}=drop;
     const on=age-off;
     if(on<0||age>1.596){
       if(age>1.596&&start>0){node.visible=false;continue}
       drop.y=stem.tip[1]+stem.lift;
       node.position.set(u,drop.y,v);continue
     }
     const y=drop.y-4.905*on*on;
     if(y<ground+.016){
       node.visible=false;
       if(!drop.hit&&t-hitAt>.199&&on<.336){
         MarshAudio.grove('reedDrop',u,v,.679);hitAt=t
       }
       drop.hit=true
     }else{
       node.position.set(u+.106*on,y,v-.017*on);node.scale.y=1+on
     }
   }
 }
}
