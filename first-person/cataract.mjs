import {palette,choose,tint,GRASS} from './blocks.mjs';
import {rng,sin,cos,min,abs,smooth} from './land.mjs';

// One span per source veil. The top of the water leaves the ledge nearly
// horizontally. Sample by flight time so the curve is densest at its lip.
const deep=palette('387977 508882 589c9a 65a3a4 7bb6b1');
const milk=palette('93c6c0 a4ccc7 b2dad0 c5e2d5 d6ecdf');
const pool=palette('609e95 7cb4b3 97ceca b5d9d1 d8eae3');
const ferns=palette('48562b 697637 839a45 9cae57 b8bd5b');

export function cataract(b,f,Y,frost){
 const x=f.x/8,z=f.y/8,h=f.h/8;
 const q=rng((f.x*14953+f.y*307)>>>0),m=b.chunk(x,z);
 // Store the original cliff height in the material byte. No extra
 // attributes or changing vertex buffers on the main terrain tiles.
 const kind=32+f.h;
 function ribbon(u,w,flux,shade,slip,lace){
   const sections=9,depth=lace?.073:.32+.29*q(),radius=lace?.031:.16;
   const offset=.19*q()-.23,edge=Y+.198+q()*.054;
   const flight=(Math.sqrt(1.3**2+19.62*(edge+.27))-1.3)/9.81;
   const row=t=>{
     const y=edge-1.3*t-4.905*t*t;
     const l=t/flight;
     const a=x+u+slip*l*l;
     const half=.5*w*(1+l*(lace?.14:.015)+.27*l*l*l);
     const r=z+h+offset+flux*t;
     return [a-half,a+half,y,r,r-depth-radius*(1-l)]
   };
   const quad=(pts,nx,ny,nz,c)=>{
     const j=m.pos.length/3;
     for(const [a,d,l] of pts)b.vertex(m,a,d,l,nx,ny,nz,c,kind,0);
     m.i.push(j,j+1,j+2,j,j+2,j+3)
   };
   let [a,d,y,r,k]=row(0);
   for(let i=1;i<=sections;i++){
     const t=i*flight/sections,[A,D,H,R,K]=row(t);
     const slope=(R-r)/(y-H),n=1/Math.sqrt(1+slope*slope);
     const c=i===1?tint(shade,1.11):shade;
     quad([[A,H,R],[D,H,R],[d,y,r],[a,y,r]],0,slope*n,n,c);
     quad([[a,y,k],[A,H,K],[A,H,R],[a,y,r]],-1,0,0,tint(c,.89));
     quad([[d,y,r],[D,H,R],[D,H,K],[d,y,k]],1,0,0,tint(c,.94));
     if(lace)quad([[D,H,K],[A,H,K],[a,y,k],[d,y,k]],0,-slope*n,-n,c);
     a=A;d=D;y=H;r=R;k=K
   }
 }
 for(const [offset,rad] of f.veils){
   const center=offset/8,R=rad/8;
   const force=.43+.38*min(R/2.7,1)+.18*q(),phase=q()*7;
   b.brick(center,Y-.27,-.28,2*R,.47,2*h+.37,0x659c99,7);
   // Recessed wall behind the separated threads of the main current.
   b.brick(center,-.3,h-.48,2*R,.35+Y,.27,0x417779,kind,true);
   for(let i=-R;i<R-.001;){
     const width=min(R-i,.163+.29*q()),u=i+width*.5;
     const curl=sin(phase+2.67*i)+.39*cos(5.1*i+phase);
     const wet=.54+.21*curl+.16*q(),rim=smooth(.38,1,abs(u/R));
     const flux=force*(.53+.63*wet+.11*q()-.36*rim);
     const c=choose(deep,.17+.32*q()+.388*wet);
     ribbon(center+u,width+.016,flux,c,.109*rim*Math.sign(u),false);
     if(q()<.49)ribbon(center+u+.044,width*(.24+.4*q()),flux+.12+.2*q(),choose(milk,q()*.79),.1*(q()-.5),true);
     b.brick(center+u,Y+.115,h-.21,width+.017,.11+.12*q(),.64+.66*q(),choose(milk,q()),7,true);
     const dz=flux*Math.sqrt(Y/4.905);
     for(let j=0;j<4;j++){
       const near=j/4;
       const sz=width*(1.29+.61*q()),top=(.23+q()*.55)*(1-near*.91);
       const px=center+u+(.52-q())*(.35+.44*near);
       b.brick(px,-.31,h+dz+.08+.37*j+(q()-.46)*.61,sz,top+.31,.52+.25*q(),
        choose(pool,.27+.72*q()-.26*near),9,true,-2)
     }
     i+=width
   }
   if(!frost)for(const side of [-1,1]){
     // Wet rock shoulders and small mats of ferns clinging to the lip.
     for(let k=0;k<7;k++){
       const d=(.18+.98*q()),u=center+side*(R+d),l=.18+.94*q();
       if(f.veils.some(([a,w])=>abs(u-a/8)<w/8+.14))continue;
       b.brick(u,Y-l*.76,h-.5,.43+.61*q(),l,.69+.31*q(),q()>.53?0x444f46:0x535d4d);
       b.brick(u,Y+l*.24-.068,h-.46,.67,.123,.84,choose(ferns,q()),GRASS);
       for(let i=-2;i<=2;i++){
         const a=u+i*.099,len=.142+.17*q()+.83*q()*(1-abs(i)*.31);
         b.brick(a,Y+.24*l-len,h-.023,.105,len,.12,choose(ferns,.19+.63*q()),GRASS,false,.022);
         if(q()>.46)b.brick(a+side*.053,Y+.19*l-len,h+.017,.117,.21,.07,choose(ferns,q()*.57),GRASS,false,.035)
       }
     }
   }
 }
}

// Gravity is the same one used to build each curve above. Cell colours
// move down with a parcel of water. Smooth crossfades avoid strobing when
// the parcel travels several screen pixels in one frame.
export const waterfallLight=`
  if(k>31.5){
    float high=(floor(k+.5)-32.)*.175+.22;
    float fall=max(0.,high-world.y);
    float transit=(sqrt(1.69+19.62*fall)-1.3)/9.81;
    float row=floor(world.x*7.);
    float strand=rand(vec2(row,1.9));
    float eddy=rand(vec2(floor(world.x*1.73),.13));
    float clocked=(transit-clock)*3.77+strand*.55+eddy*3.31;
    float pos=floor(clocked);
    float v=mix(rand(vec2(row,pos)),rand(vec2(row,pos+1.)),smoothstep(.13,.88,fract(clocked)));
    float flow=.5+.5*sin((transit-clock)*7.+eddy*15.+strand*1.3);
    float near=1.-smoothstep(.075,.31,span);
    float lip=(1.-smoothstep(.01,.78,fall))*(.34+.27*flow);
    float spread=smoothstep(.24,.98,fall/high);
    float crash=1.-smoothstep(.23,1.15+flow*.75,world.y);
    float streak=(.69*v+.31*flow)*(.56+.44*strand);
    vec3 water=mix(color,paint*skyColor,.66);
    vec3 white=vec3(.91,1.,.976)*skyColor*(1.03+.06*beam);
    float froth=.12+.34*spread+(.48*near+.12)*smoothstep(.29,.79,streak);
    color=mix(water,white,clamp(froth+lip+.58*crash,0.,.94));
  }else if(k>11.5&&k<12.5&&range<22.){
    // Patches of reflected sky on the spray-darkened rock. The larger
    // facets remain visible after tiny beads have fallen below a pixel.
    vec2 p=world.xz+world.yy*vec2(.38,1.1);
    float pool=rand(floor(p*9.1));
    float glaze=1.-smoothstep(.31,.96,dot(nor,normalize(toEye)));
    float bead=rand(floor(p*51.));
    float fleck=smoothstep(.94,.996,bead)*smoothstep(.64,1.,pool);
    float glint=.5+.5*sin(3.2*clock+55.*pool+71.*bead);
    float film=(.028+.103*glaze+.042*pool)*(.29+.71*top);
    film+=fleck*glint*.48*(1.-smoothstep(.005,.025,span));
    color+=vec3(.69,.89,1.)*skyColor*film*(1.-.66*darkness)*(1.-smoothstep(12.,22.,range));
  }else if(k>8.5&&k<9.5){
    vec2 cell=floor(world.xz*7.);
    float surge=sin(world.z*4.11-clock*4.+1.7*sin(world.x*2.45+clock));
    float tuft=smoothstep(-.76,.95,surge+.78*rand(cell));
    vec3 foam=mix(.99*paint,vec3(.94,1.,.95),.26+.71*tuft);
    color=foam*mix(light,skyColor,.82);
  }else if(k>6.5&&k<7.5){
    float rush=sin(world.z*4.9-clock*8.+world.x+rand(vec2(floor(world.x*5.),.3)));
    color=mix(color,skyColor*vec3(.89,.97,.96),.41+.26*rush);
  }`;
