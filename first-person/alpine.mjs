import {T} from '../art/hunter/voxel.mjs';
import {sin,cos,noise,abs,smooth,floor,round,tau,min,max,clamp} from './land.mjs';

// A cylindrical relief map outside the walking area. Each successive
// cross section projects the nearer shelves on top of the far ones.
// RG stores surface orientation, B stores snow cover. The lighting is
// evaluated from today's sun (or moon) in both the sky and its reflection.
function relief(){
 const w=2048,h=232,s=w/tau;
 const bytes=new Uint8Array(w*h*4),profile=new Float32Array(w);
 const peaks=[
  [-178,.224,.45],[-163,.284,.61],[-144,.316,.46],[-127,.206,.55],[-109,.231,.55],
  [-97,.214,.78],[-82,.315,.51],[-63,.487,.74],[-57,.456,.65],[-44,.292,.41],
  [-26,.379,.71],[-13,.534,.64],[-9,.478,.92],[4,.36,.61],[17,.59,.67],
  [23,.527,.53],[36,.411,.51],[58,.429,.61],[67,.316,.54],[79,.227,.74],
  [97,.189,.61],[116,.367,.63],[141,.381,.47],[149,.279,.52],[169,.317,.55]
 ];
 for(let x=0;x<w;x++){
   const angle=x/s-Math.PI,u=sin(angle),v=cos(angle);
   let top=.17;
   for(const [deg,height,k] of peaks){
     const a=angle-deg*Math.PI/180;
     const d=abs(a)>Math.PI?a-Math.sign(a)*tau:a;
     top=max(top,height-abs(d)*k*(d<0?.83:1.05))
   }
   const ridge=f=>abs(noise(u*f+143,v*f+52)-.56)-.2;
   profile[x]=s*(.765*top+.047*ridge(9)+.028*ridge(23)+.013*ridge(59)+.004*ridge(156))
 }
 const section=new Float32Array(w),prev=new Float32Array(w);
 const at=i=>profile[(i+w)&(w-1)];
 const mixProfile=(i,f)=>at(i)*(1-f)+at(i+1)*f;
 for(let d=0;d<151;d++){
   const along=d/150,drift=d*.27+14*sin(.038*d);
   for(let x=0;x<w;x++){
     const sectionNoise=(a,b)=>noise((x+drift)*a,33+d*b);
     const phase=x/s,wind=sin(phase*6.0+1.5)+.51*sin(phase*13.+2.3);
     const warp=(sectionNoise(.024,.016)-.5)*25;
     const idx=x+d*.42*wind+along*warp,k=floor(idx),f=idx-k;
     const altitude=mixProfile(k,f);
     const elbow=abs(sectionNoise(.071,.026)-.5);
     const folded=abs(sectionNoise(.018,.013)-.5);
     section[x]=altitude-d*1.22+
       (.29+along)*(54*folded+10*elbow-12+3.6*sectionNoise(.22,.13))
   }
   for(let x=0;x<w;x++){
     const top=section[x],edge=round(top);
     if(edge<14)continue;
     const slope=.051*(section[(x+7)%w]-section[(x+w-7)%w])+
       .061*(section[(x+2)%w]-section[(x+w-2)%w]);
     const cliff=d?clamp(.29*(prev[x]-top)-.148):.12;
     const side=clamp(.5+.34*slope);
     const crag=noise(x*.127+15,d*.069+77);
     const snowline=87+21*sin(x/s*4.)+21*crag;
     const snow=clamp(.51+smooth(snowline-38,snowline,top)*.78-.59*abs(slope)-.94*cliff-(1.-crag)*.53);
     for(let y=clamp(edge,14,h);y<min(h,max(edge+1,round(prev[x])+1));y++){
       const i=4*(x+y*w);
       bytes[i]=round(side*9)*28;
       bytes[i+1]=round(249*clamp(1.-.34*cliff-.59*along));
       bytes[i+2]=round(252*floor(snow*4.9)*.25);
       bytes[i+3]=255
     }
   }
   prev.set(section)
 }
 const t=new T.DataTexture(bytes,w,h,T.RGBAFormat);
 t.wrapS=T.RepeatWrapping;t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;
 return t
}
export function highPass(u){
 u.alpine={value:0};u.peaks={value:null};
 return ({x,z})=>{
   // The range slowly climbs over the far horizon on both approaches.
   const level=smooth(66.,153.,x)*smooth(-174.,-261.,z);
   u.alpine.value=level;
   if(level>0&&!u.peaks.value)u.peaks.value=relief()
 }
}

export const peaksLight=`
   if(alpine>.001&&p.y>.026&&p.y<.72){
     vec4 peak=texture2D(peaks,vec2(uv.x,p.y*1.40499));
     if(peak.a>.01){
       float yaw=dot(vec2(dir.z,-dir.x),solarDir.xz);
       float west=(peak.r-.5)*1.86;
       float up=peak.g;
       float white=peak.b;
       float body=smoothstep(.036,.179,p.y)*alpine;
       float warm=smoothstep(-.11,.11,solarDir.y);
       float gain=clamp(.12+up*.51+west*yaw*.72+solarDir.y*.33,.03,1.);
       float moon=clamp(.48+west*dot(vec2(dir.z,-dir.x),lunarDir.xz)*.66,.0,1.);
       vec3 granite=mix(vec3(.205,.278,.36),vec3(.42,.49,.527),up);
       vec3 stone=mix(granite,vec3(.829,.901,.949),white);
       vec3 face=stone*(vec3(.56,.69,.868)+vec3(.54,.45,.315)*gain);
       vec3 sunlight=mix(vec3(1.,.547,.271),vec3(.992,.972,.882),smoothstep(.065,.31,solarDir.y));
       vec3 alight=mix(vec3(.316,.398,.581),sunlight,gain);
       vec3 high=mix(stone*alight,face,warm*.79);
       float edge=smoothstep(.14,.51,p.y);
       float rim=edge*smoothstep(.47,.8,gain)*(1.-weather.x);
       high+=rim*vec3(.196,.102,.028)*warm;
       vec3 dark=stone*(vec3(.16,.22,.39)+vec3(.37,.41,.53)*visibility.y*moon);
       vec3 snow=mix(high,dark,night);
       float haze=clamp(.66-.48*edge+.23*(1.-up),.16,.78);
       vec3 veil=mix(c,mix(vec3(.671,.715,.799),vec3(.228,.237,.392),night),.61);
       snow=mix(snow,veil,haze);
       float mask=peak.a*body*mix(1.,smoothstep(.04,.18,p.y),step(.97,hills.a));
       c=mix(c,snow,mask);
     }
   }`;
