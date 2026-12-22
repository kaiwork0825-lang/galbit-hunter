import {WOOD,GRASS,tint} from '../blocks.mjs';
import {bed,earth,impression} from '../earth-signs.mjs';
import {height,sin,cos,PI} from '../land.mjs';

// These are the objects on the trail, not the drawings in the notebook.
// Place every post on its own step. Stains use the same silhouette as the
// hunter's tracking view and are clipped against the real bank.
export function evidence(b,x,y,z,id,r){
 const shots=b.node.userData.inspect=[];
 function focus(u,h,v,yaw,radius,up,fov=43){
   shots.push({x:x+u,y:y+h,z:z+v,yaw,radius,h:up,fov,press:1.046})
 }
  const tile=(u,h,v,w,H,d,color,m=WOOD,k=0)=>b.brick(u,h,v,w,H,d,color,m,true,k);
 const bark=0x62422e,shade=0x412a1d,cork=0xb67945,flax=0xd8b274,straw=0xf5d084,
       red=0xb13323,ember=0xe55c2d,ink=0x282727,glass=0xa5c0bd;
 function post(u,v,h,w,paint=bark){
   const floor=bed(x+u,z+v)-y;
   tile(u,floor-.164,v,w,h+.164-floor,w,paint);
   tile(u,h,v,w*.924,.022,w*.924,flax);
   for(let i=0;i<6;i++)tile(u+(r()-.5)*w*.832,(h-.18)*r(),v+w*.5,w*(.06+.14*r()),.045+.181*r(),.009,tint(paint,.7+.84*r()))
 }
 function knot(u,h,v,j,w=.022){
   for(let i=0;i<j;i++)tile(u+(i%2)*.004,h+i*w,v,w*2.25,w,w*1.88,i%2?red:ember)
 }
 function reeds(u,v,n){
   for(let i=0;i<n;i++){
     const a=x+u+(r()-.5)*.38,c=z+v+(r()-.5)*.31,H=.22+r()*.48;
     b.blade(a,bed(a,c)-.03,c,.026+r()*.019,H,i*.763,(r()-.68)*.38,(r()-.5)*.21,tint(0xc0ad56,.65+r()*.51),.06,GRASS)
   }
 }
 function sand(a,v,w,d){
   b.reset();
   for(let i=0;i<64;i++){
     const X=x+a+(r()-.5)*w,Z=z+v+(r()-.5)*d;
     earth(b,X,Z,.043+r()*.214,.057+r()*.14,tint(0x9f7947,.83+r()*.42),.004+i*.0001)
   }
 }
 function fish(u,h,v,p){
   tile(u,h,v,p*5,p*3,.006,shade);
   tile(u+p*2.5,h+p,v,p*2,p,.006,shade);
   for(const side of [-1,1])tile(u-p*3,h+p+side*p*.83,v,p*1.48,p*1.94,.006,shade);
   tile(u+p,h+p*1.36,v+.004,p,p,.004,straw)
 }
 switch(id){
 case 'silt':{
   sand(0,0,1.65,1.04);
   for(let i=0;i<35;i++){
     const a=x+r()*1.15-.56,c=z+r()*.67-.321;
     earth(b,a,c,.14+r()*.23,.015+r()*.022,i%3?0xb3a451:0x888439,.012+i*.000102)
   }
   impression(b,x,z,-.11,'moon',.462,'wet');
   impression(b,x-.74,z-.2,-.49,'moon',.336,'mud');
   b.local(x,y,z);
   post(.408,-.236,.58,.068);
   for(let i=0;i<5;i++)tile(.408,.067+i*.089,-.2,.059,.019,.01,i===1?red:flax);
   for(let i=0;i<11;i++)tile(.406,.164+i*.001,-.24+i*.012,.09,.012,.012,0x675942);
   reeds(-.62,-.44,12);reeds(.59,-.22,18);
   focus(.041,.041,0,.513,1.38,1.04,43);
   focus(0,.028,0,-.15,.654,.802,42);break
 }
 case 'netShred':{
   sand(0,0,1.26,.61);
   b.local(x,y,z);post(-.41,-.04,.677,.079);
   // A half-ravelled cork float and a knotted line caught between rushes.
   const a=.313;
   for(let j=0;j<7;j++){
     const h=.033+.049*j,w=.362-.048*Math.max(0,Math.abs(j-3)-1);
     tile(.044,h,-.037,w,.049,.225-.014*Math.abs(j-3),j===6?flax:j===0?bark:j===2?cork:0xc48b4a)
   }
   for(const side of [-1,1]){
     tile(.044+side*.122,.067,-.031,.032,a-.02,.242,side===1?red:shade);
     tile(.044+side*.122,.35,-.031,.024,.031,.214,side===1?ember:bark)
   }
   fish(.025,.235,.075,.016);fish(.058,.146,.08,.016);
   for(let j=0;j<13;j++){
     const u=-.39+.053*j,h=.548-j*.019+.033*cos(j*.59);
     tile(u,h,-.024,.064,.031,.03,j<8?flax:red);
     for(let i=1;i<j%4+4;i++){
       tile(u+.021*(i%2),h-i*.046,-.024,.033,.058,.018,i%3?0xab8c60:0xcab381);
       if(j%5===2)tile(u,h-.049*i,-.017,.045,.022,.024,red)
     }
   }
   knot(-.398,.516,-.045,4,.044);knot(-.112,.336,-.032,3);
   for(let i=0;i<7;i++)tile(.249+.022*i,.235-i*.029,.025,.026,.04,.012,i%3===1?ink:0xd88936);
   reeds(-.484,-.14,19);reeds(.371,-.162,13);
   focus(-.051,.28,0,-.431,1.51,.778,44);
   focus(.012,.234,.036,.36,.828,.308,39);break
 }
 case 'netJoin':{
   for(const u of [-.929,.929]){
     post(u,-.151,1.673,.107);
     for(let i=0;i<3;i++)tile(u,1.4+i*.046,-.15,.156,.038,.179,i===1?cork:flax)
   }
   tile(0,1.411,-.12,2.19,.079,.124,0x81552e);
   tile(0,1.354,-.016,1.874,.032,.045,flax);
   for(let j=-10;j<=10;j++){
     const u=j*.082;
     for(let i=0;i<10;i++){
       const h=1.254-i*.1+.07*u*u;
       if(j>0&&j<6&&i<8-j%2){
         if(j!==1&&j!==5)continue;
         if(i%4>1||j===5&&i<2)continue
       }
       const edge=(j===1||j===5)&&i<7;
       for(let k=0;k<4;k++)
         tile(u+((i+j)%2?-1:1)*(.021*k-.0315),h-.026*k,.008+sin(i*.5+j*.37)*.011,
           .032,.034,.022,edge?red:i%2?0xb8955e:0xcdaf75);
       if(edge)knot(u,h,-.004,i%3+1,.017)
     }
     if(j%3===0){
       if(j<1||j>5)tile(u,1.274,.011,.129,.108,.107,cork);
       tile(u,.22+.07*u*u,.011,.064,.104,.053,ink)
     }
   }
   tile(-.19,1.337,.038,.042,.052,.033,red);
   tile(-.19,1.363,.064,.051,.036,.026,ember);
   focus(.07,.927,0,.458,2.71,.46,44);
   focus(.246,.91,0,-.158,1.18,.129,38);
   focus(-.17,.821,.01,-.426,2.35,.362,47);break
 }
 case 'resin':{
   // A storm-snapped pine. Resin catches light only along the cut edges.
   tile(0,-.28,-.125,.69,2.871,.534,shade);
   tile(0,-.26,-.125,.512,2.943,.697,0x65402c);
   for(let i=-4;i<5;i++){
     const u=i*.066,d=.071+r()*.088,v=.216-Math.max(0,Math.abs(i)-2)*.039;
     tile(u,-.102,v,.074,2.601+r()*.31,.071,tint(0x6b432b,.7+r()*.43));
     for(let j=0;j<11;j++)tile(u,.251*j,v+.035,.061+r()*.016,.1+r()*.145,.013,tint(0x744527,.68+r()*.58));
     tile(u,2.45,v-.123,.064,d+.097,.087,flax);
     tile(u,.01,v+.052,.083,d+.233,.121,bark)
   }
   for(let i=0;i<4;i++)tile(.17+i*.156,1.172+.11*i,-.105,.221,.232,.22,bark);
   for(const [j,H]of [2.148,2.026,1.805].entries()){
     for(let k=0;k<9;k++){
       const u=.187-.043*k,h=H-.018*k;
       tile(u,h-.022,.269,.054,.071,.017,j%2?0xb27339:0xb06a2f);
       tile(u,h-.011,.279,.053,.044,.013,k===0?flax:0xf2bc5c);
       tile(u,h,.288,.049,.021,.011,k%3?0x894627:0xc97d27)
     }
     for(let k=0;k<3;k++){
       const h=H-.029-(2+k*2)*.018,u=.102-k*.085,d=.046+.027*r();
       tile(u,h-d,.284,.012,d,.012,0xe28b18);
       tile(u,h-d,.292,.029,.031,.027,0xf7ab22);
       tile(u-.006,h-d+.01,.308,.011,.017,.009,0xffedac)
     }
   }
   impression(b,x+.438,z+.596,-.34,'moon',.373,'moss');
   focus(.044,1.612,.226,.456,2.461,-.091,51);
   focus(0,1.924,.257,-.14,.938,.085,40);break
 }
 case 'tube':{
   for(let j=0;j<3;j++){
     const w=1.211-.149*j;
     tile(0,j===0?-.26:.045+j*.106,-.039,w,j===0?.435:.125,.723-.074*j,[0x535156,0x666364,0x696c69][j]);
     for(let i=0;i<14;i++)tile((r()-.5)*w,.09+j*.123,.28-j*.038,.07+r()*.087,.029+.087*r(),.033,tint(0x736761,.7+r()*.45))
   }
   const h=.382;
   tile(-.203,h,-.069,.195,.443,.195,0x705139);
   tile(-.203,h+.06,-.069,.226,.311,.152,cork);
   for(const d of [0,.369]){
     tile(-.203,h+d,-.069,.211,.071,.221,0x413b34);
     tile(-.203,h+d+.043,-.069,.222,.021,.225,glass)
   }
   tile(-.203,h+.44,-.069,.233,.117,.233,red);
   tile(-.203,h+.546,-.069,.226,.03,.217,ember);
   tile(-.203,h+.574,-.069,.14,.018,.13,0xf29843);
   tile(-.203,h+.182,.028,.153,.037,.012,flax);
   tile(-.206,h+.119,.029,.038,.155,.014,straw);
   tile(.139,h+.001,.01,.332,.007,.35,flax);
   tile(.139,h+.008,.01,.331,.006,.349,0xffdfa1);
   tile(.295,h+.012,.013,.022,.013,.36,flax);
   for(let j=0;j<6;j++)tile(.107,h+.015,-.111+j*.042,.193-(j%3)*.04,.004,.008,0xa17a4a);
   tile(.202,h+.015,.083,.064,.005,.051,red);
   for(let j=0;j<4;j++)tile(-.281+.05*j,h+.429,.05,.017,.017+r()*.071,.012,0x97b2aa);
   focus(-.064,.628,0,-.435,1.49,.653,44);
   focus(.03,.489,0,.387,.782,.685,43);break
 }
 case 'smallTracks':{
   sand(0,0,1.481,2.61);
   // Follow the shore so that the little tracks do not land in the water.
   let angle=0,best=Infinity;
   for(let i=0;i<16;i++){
     let d=0;
     for(const u of [-.41,.38])for(const k of [-1,-.5,0,.5,1]){
       const h=height(x+u*cos(i*PI/8)+k*sin(i*PI/8),z+k*cos(i*PI/8)-u*sin(i*PI/8));
       d+=Math.abs(h-y)+(h<.025?9:0)
     }
     if(d<best){best=d;angle=i*PI/8}
   }
   const on=(u,v)=>[u*cos(angle)+v*sin(angle),v*cos(angle)-u*sin(angle)];
   const mark=(u,v,size,da)=>{
     const [a,d]=on(u,v);
     impression(b,x+a,z+d,angle+da,'tiger',size,'mud')
   };
   for(let i=-1;i<=1;i++)mark(-.246+.037*i*i,i*.843,.357,.081*i);
   for(let i=-3;i<=2;i++)mark(.157+.086*(i%2),i*.416+.107,.176,.066*i);
   for(const u of [-1,1])reeds(...on(u*.734,-.541),16);
   focus(0,.024,0,angle+.721,1.531,1.69,61);
   focus(.006,.025,0,angle,.836,1.132,48);break
 }
 case 'oldPost':{
   const snow=0xe8f2f1;
   post(0,-.069,1.873,.227,0x70472e);
   for(let i=0;i<3;i++){
     const u=(r()-.5)*.069;
     tile(u,.83+.216*i,.098,1.318,.209,.111,tint(0x83532e,.868+.23*r()));
     for(let j=0;j<14;j++)tile(u+(r()-.5)*1.18,.84+.216*i+r()*.179,.155,.039+r()*.095,.009,.006,j%3?bark:cork)
   }
   tile(0,1.471,.074,1.424,.101,.269,0xc9dce7);
   tile(0,1.556,.074,1.308,.048,.238,snow);
   tile(0,1.887,-.069,.286,.078,.283,snow);
   for(let i=0;i<11;i++){
     const h=.021+r()*.071;
     tile(-.592+.117*i,1.483-h,.185,.112,h+.021,.061,snow)
   }
   for(let i=0;i<6;i++){
     const w=.241-.039*i;
     tile(0,1.191+i*.036,.162,w,.041,.032,0xd78928);
     tile(.014,1.206+i*.036,.182,w*.92,.032,.017,0xf5c457)
   }
   for(const side of [-1,1])for(let j=-3;j<=3;j++){
     const h=1.026+.033*Math.abs(j)+side*.034;
     tile(.169*side+j*.041,h,.17,.048,.042,.019,shade);
     tile(.169*side+j*.041,h+.04,.172,.049,.014,.018,flax)
   }
   focus(0,1.161,0,.356,2.37,.158,47);
   focus(0,1.202,.164,-.102,.818,.049,42);break
 }
 case 'redLint':{
   post(-.521,-.089,.851,.117);
   for(let i=0;i<13;i++){
     const u=-.476+i*.091,h=.493+i*.047;
     tile(u,h,0,.138,.085,.066,i%2?bark:shade);
     if(i%3)tile(u,h+.073,0,.027,.067,.033,cork);
     if(i%3===1){
       tile(u-.022,h+.132,0,.069,.068,.042,bark);
       tile(u-.068,h+.191,0,.048,.055,.024,flax)
     }
     if(i>7&&i%2)tile(u,h+.089,0,.171,.049,.137,0xaf3b18)
   }
   for(let j=0;j<3;j++){
     const len=12-j*3;
     for(let i=0;i<len;i++){
       const u=.167+.024*j-.021*i+.02*sin(i*.647);
       tile(u,.986-i*.026,.068+j*.017,.048,.037,.017,j===1?0xb02014:i%2===0?ember:red,WOOD)
     }
   }
   knot(.143,.939,.039,3,.028);
   reeds(-.437,.066,11);reeds(.529,-.172,19);
   impression(b,x+.019,z+.636,-.271,'moon',.427,'moss');
   focus(.097,.804,0,.211,1.663,.266,43);
   focus(.068,.855,.09,-.271,.799,.114,37);break
 }
 }
}
