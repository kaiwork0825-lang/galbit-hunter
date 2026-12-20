import {T} from '../art/hunter/voxel.mjs';
import {min,max,cos,sin,abs,smooth,rng} from './land.mjs';
import {tint,LAMP,WOOD} from './blocks.mjs';
import {SNOWLIGHT,TIN,EMBERS} from './hearth-light.mjs';

const log=0x7b412b,cut=0xb87541,oak=0x8e4a2a,bark=0x4e2a24;
const brass=0xe2aa57,ash=0x2d2226,red=0x98352c;
const bone=0xe6ce99,sage=0x576a50,iron=0x505356;
export const sill=.944;
// The room retains the order of the original shelter. Its loft, hanging
// wool and the chairs are all outside the five lines of interaction.
export function logRoom(ctx){
 const {brush,stage}=ctx;
 const r=rng(1982),{box,b,finish}=brush(stage,'도윤의 산막 · 통나무와 마루');
 for(let i=0;i<20;i++){
   const z=-2.09+.238*i,split=-2.41+.33*(i*7%16);
   for(const [l,u] of [[-3.21,split],[split,3.21]]){
     box((u+l)/2,-.09,z,u-l-.006,.09,.233,tint(0x895139,.86+.28*r()));
     for(let j=0;j<2;j++)box(j?l+.052:u-.052,-.002,z+.043,.024,.004,.024,0x43302a)
   }
 }
 box(0,-.125,0,6.9,.06,5.5,bark);
 for(let i=0;i<20;i++){
   const y=.211*i,wood=tint(log,.93+.21*r());
   const rail=(l,u)=>{
     const w=u-l;
     box(l+w/2,y,-2.191,w,.208,.153,wood);
     box(l+w/2,y+.186,-2.192,w,.018,.17,tint(wood,1.28));
     for(let j=0;j<w*1.46;j++){
       const length=.081+.36*r();
       box(l+length*.5+(w-length)*r(),y+.05+.118*r(),-2.112,length,.011,.009,tint(wood,j%3?1.12:.83))
     }
   };
   if(i>=5&&i<11){rail(-3.261,-1.942);rail(-.781,3.26)}
   else rail(-3.261,3.26);
   for(const j of [-1,1]){
     box(3.226*j,y,.18,.168,.208,4.796,tint(wood,.87));
     box(3.217*j,y+.189,.18,.196,.012,4.811,tint(wood,1.074))
   }
 }
 for(const x of [-3.044,-1.982,-.731,.676,1.727,3.044]){
   box(x,0,-2.066,.119,3.81,.126,bark);
   box(x-.017,0,-1.998,.037,3.75,.019,oak);
   for(let j=0;j<4;j++){
     box(x,.454+.72*j,-1.989,.119,.064,.044,ash);
     box(x,.47+.72*j,-1.96,.036,.027,.028,0xa17046,TIN)
   }
 }
 for(const z of [-1.908,-.65,.676,1.88]){
   box(0,2.83,z,6.4,.244,.212,bark);
   box(0,2.888,z+.11,6.48,.073,.035,log);
   for(const j of [-1,1]){
     box(j*3.04,0,z,.161,3.421,.168,bark);
     for(let i=0;i<6;i++)box(j*(3.03-i*.093),2.214+i*.11,z,.192,.224,.157,log)
   }
 }
 box(0,3.129,0,6.8,.311,5.7,0x3a2021);
 // Winter light against a deep sill. The glass is clear.
 box(-1.36,1.035,-2.064,1.339,.068,.491,cut);
 box(-1.36,2.267,-2.076,1.287,.119,.359,bark);
 box(-1.36,2.194,-2.088,1.152,.082,.124,oak);
 box(-1.36,1.082,-2.18,.049,1.211,.092,bark);
 box(-1.36,1.706,-2.18,1.284,.062,.09,bark);
 for(let i=0;i<19;i++){
   const x=-1.81+.052*i;
   box(x,1.068,-2.299,.082,.111*r(),.17,0xdeebee,SNOWLIGHT);
   const h=.07+.169*r()**3;
   box(x,2.281-h,-2.298,.055,h,.071,0xbbdaea,SNOWLIGHT)
 }
 // Small dresser, card catalogue, three well-read books, old coffee mill.
 box(-1.997,sill-.084,-1.652,2.035,.084,.825,cut);
 box(-1.997,sill-.113,-1.652,2.05,.05,.822,bark);
 box(-1.997,.247,-1.715,1.961,.569,.686,log);
 for(const s of [-1,1]){
   for(const t of [-1,1])box(-1.997+.891*s,0,-1.617+.279*t,.123,.829,.123,bark);
   for(const j of [-1,1]){
     const x=-1.997+.44*s,y=.544+.155*j;
     box(x,y-.124,-1.314,.818,.27,.073,tint(oak,j>0?1.111:.955));
     box(x,y-.11,-1.261,.735,.239,.036,log);
     box(x,y+.018,-1.227,.133,.062,.083,brass,TIN);
     box(x,y-.04,-1.209,.071,.055,.047,0x976133,TIN)
   }
 }
 for(let i=0;i<3;i++){
   const x=-2.821+.107*i;
   box(x,sill,-1.749,.098,.256+.047*i,.256,[sage,red,log][i]);
   for(const y of [.993,1.149])box(x,y,-1.616,.099,.022,.017,brass)
 }
 box(-1.143,sill,-1.661,.168,.141,.159,log);
 box(-1.143,1.082,-1.661,.178,.03,.16,brass,TIN);
 box(-1.143,1.111,-1.661,.083,.088,.081,iron,TIN);
 box(-1.083,1.197,-1.661,.136,.025,.036,brass,TIN);
 box(-1.016,1.22,-1.661,.045,.036,.049,bark);
 // The woven mat, paired stripes and fringes parallel the original rug.
 box(-.1,0,.232,2.49,.013,1.753,0x772926);
 for(const j of [-1,1]){
   for(let i=0;i<28;i++){
     const x=-1.286+.087*i;
     box(x,.01,.232+j*.903,.04,.006,.096+.049*r(),0xc99755);
     box(x,.013,.232+j*.669,.043,.004,.041,0xd99954)
   }
   for(const d of [.826,.762,.58])box(-.1,.014,.232+j*d,2.416,.006,.022,0xca8a4d);
   for(const d of [1.14,1.06])box(-.1+d*j,.014,.232,.029,.006,1.53,0xd39859);
   for(let i=0;i<9;i++)box(-.1,.014,.232+j*.043*i,.938-i*.108,.005,.041,i%2?0xbd7741:0xe1a044)
 }
 // Low bed and hand-stitched quilt. Leave space near the foot for
 // the journal to open on the blanket.
 box(2.316,.307,-.794,1.336,.165,2.364,oak);
 box(2.316,.458,-.794,1.31,.146,2.315,0xcdb887);
 box(2.316,.558,-.485,1.331,.118,1.731,sage);
 for(const j of [-1,1]){
   for(const q of [-1,1])box(2.316+.587*j,0,-.796+1.087*q,.151,.36,.151,bark);
   box(2.316+j*.638,.43,-.488,.113,.207,1.728,0x465a49)
 }
 box(2.316,.673,-1.223,1.39,.07,.299,0x859062);
 box(2.316,.593,-1.687,.837,.128,.342,0xeed3a0);
 for(let i=-5;i<=5;i++){
   box(2.316+.118*i,.676,-.428,.036,.007,1.365,i%2?0x87915e:0x485947);
   box(2.316+.118*i,.74,-1.223,.029,.006,.289,bone)
 }
 // A nightstand tucked between the bed and the hearth.
 box(1.355,0,-1.63,.548,1.059,.479,bark);
 box(1.355,1.02,-1.61,.623,.104,.585,cut);
 for(let i=0;i<2;i++){
   box(1.355,.39+.301*i,-1.371,.482,.259,.068,oak);
   box(1.355,.487+.301*i,-1.31,.097,.056,.068,brass,TIN)
 }
 for(const [x,y,z] of [[1.59,1.124,-1.526],[-2.392,.944,-1.498],[.46,1.255,-1.526]]){
   box(x,y,z,.182,.06,.19,ash);
   box(x,y+.054,z,.156,.236,.151,0xffcd5b,LAMP);
   box(x,y+.081,z+.011,.109,.18,.151,0xfff2b8,LAMP);
   for(const s of [-1,1])for(const d of [-1,1])box(x+s*.081,y+.04,z+d*.081,.021,.247,.02,ash);
   box(x,y+.274,z,.199,.051,.196,ash);
   box(x,y+.324,z,.114,.052,.106,brass,TIN)
 }
 finish();
 const fire=fireplace(ctx,r),snow=winterWindow(ctx,r);
 return t=>{fire(t);snow(t)}
}

function fireplace({stage,brush,uniforms},r){
 const {box,finish}=brush(stage,'장작과 돌 벽난로',-.09,0,-1.61);
 box(0,0,0,1.553,1.128,.669,0x332023);
 box(0,.125,.413,.949,.699,.193,0x1b141c);
 box(0,.01,.484,1.774,.115,.92,0x5d4841);
 box(0,1.076,.154,1.864,.157,1.057,bark);
 box(0,1.205,.154,1.836,.05,1.03,cut);
 for(let j=0;j<6;j++)for(let i=-3;i<=3;i++){
   const x=i*.23,z=.421+.025*r();
   if(j<4&&abs(i)<2)continue;
   box(x,.09+j*.164,z,.216,.151,.296,tint(0x8c7665,.75+.37*r()));
   box(x-.014,.213+j*.164,z+.148,.163,.018,.014,0xaa8764)
 }
 for(let j=0;j<17;j++)box((r()-.5)*.761,.117,.74+.12*r(),.093,.04+.061*r(),.151,j%2?0x963723:0xdd5520,EMBERS);
 for(const s of [-1,1]){
   box(0,.167,.665+s*.156,.833,.093,.109,0x723320);
   box(.117*s,.202,.763+s*.13,.376,.038,.063,0xd55c23,EMBERS);
   box(.362*s,.148,.804,.04,.238,.074,ash)
 }
 finish();
 const tongues=[],sparks=[];
 for(let i=0;i<11;i++){
   const x=(i-5)*.068;
   const {box,finish}=brush(stage,'장작불',x,.222,-.963+.053*(i%3));
   const n=3+i%4;
   for(let j=0;j<n;j++){
     const d=.109*(1-.106*j);
     box(.024*sin(i+j),j*.067,0,d,.08,d,j<n-2?0xff9824:0xf44c11,EMBERS);
     if(j<3)box(.014*sin(i+j),j*.064,.026,.082-j*.018,.074,d,j?0xffcf4b:0xfff4ab,EMBERS)
   }
   tongues.push(finish())
 }
 for(let i=0;i<10;i++){
   const {box,finish}=brush(stage,'벽난로 불티');
   box(0,0,0,.019,.039,.02,i%2?0xff8023:0xffdb76,EMBERS);sparks.push(finish())
 }
 return t=>{
   const w=.92+.089*sin(t*6.97)+.057*sin(t*14.83)+.031*cos(t*3.87);
   uniforms.flame.value=w;
   for(const [i,o] of tongues.entries()){
     o.scale.y=(1.23-.098*abs(i-5))*(.74+.29*sin(6.37*t+2.84*i)+.131*sin(13.39*t+i));
     o.rotation.z=.153*sin(6.2*t+.3*i)+.094*sin(t*8.1+i)
   }
   for(const [i,o] of sparks.entries()){
     const u=(t*(.78+.027*i)+i*.3751)%1;
     o.position.set(-.1+.232*sin(i*7.+u*.74)+.083*sin(5.*u+i),.27+u*.538,-.857-.089*u);
     o.scale.setScalar(.86*smooth(.12,.37,u)*(1-smooth(.58,.978,u)))
   }
 }
}

function winterWindow({stage,brush,uniforms},r){
 const {box,finish}=brush(stage,'창밖의 눈 내리는 전나무 숲');
 const block=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,SNOWLIGHT);
 block(0,-19,-19.61,58,48,1,0xa5cfe2);
 block(0,-5,-10,38,4.9,16,0xebf6ff);
 for(let j=0;j<32;j++){
   const x=-11+18*r(),z=-6.18-12*r(),y=-2.73+2.14*r();
   const w=.573+.89*r(),h=2.67+3.83*r();
   block(x,-.36,z,.217,h,.217,0x533f37);
   for(let i=0;i<11;i++){
     const a=w*(1.05-i*.085);
     const u=y+h*(.216+.071*i);
     block(x,u,z,1.21*a,.083*h,a,0x264f51);
     for(let k=-1;k<=1;k++){
       const yy=u-.049*h*Math.abs(k)+.041*r(),v=x+k*a*.564;
       block(v,yy,z+.211,.846*a,.071*h,a,0x274444);
       block(v+.039,yy+.059*h,z+.269,.918*a,.029*h,a*1.034,0xc9dbe8)
     }
   }
 }
 for(let i=0;i<19;i++)block((r()-.5)*11,.02,-2.876-r()*2.67,.86,.489*r(),1,0xeaf5ff);
 finish();
 const count=195;
 const particle=new T.BufferGeometry(),points=new Float32Array(3*count),phase=[];
 for(let j=0;j<count;j++){
   const x=-4.196+r()*4.018,z=-2.443-r()*4.12;
   points[3*j]=x;points[3*j+2]=z;phase.push([x,5*r(),.36+.35*r()])
 }
 const xyz=new T.BufferAttribute(points,3);particle.setAttribute('position',xyz);
 const shader=new T.ShaderMaterial({
   uniforms:{night:uniforms.night},
   vertexShader:`void main(){
      vec4 v=modelViewMatrix*vec4(position,1.);
      gl_PointSize=clamp(9./max(.1,-v.z),1.,4.);
      gl_Position=projectionMatrix*v;
   }`,
   fragmentShader:`uniform float night;void main(){gl_FragColor=vec4(vec3(.99,.99,.96)-night*.24,1.);}`
 });
 const mesh=new T.Points(particle,shader);
 mesh.frustumCulled=false;mesh.name='창밖의 눈송이';stage.add(mesh);
 return t=>{
   for(let i=0;i<count;i++){
     const [x,y,speed]=phase[i],v=t*speed;
     points[i*3]=x+.243*sin(v*2.2+i)+.061*cos(v+i);
     points[i*3+1]=4.98-(y+v)%5
   }
   xyz.needsUpdate=true
 }
}
