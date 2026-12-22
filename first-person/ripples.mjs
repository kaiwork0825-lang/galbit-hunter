import {riverWave} from './river-hunt.mjs';
import {T} from '../art/hunter/voxel.mjs';
import {bank,abs,round,clamp,falls} from './land.mjs';
import {shoals,streamBed} from './shoals.mjs';

export function ripples(uniforms){
 uniforms.wakes={value:Array.from({length:4},()=>new T.Vector3(0,0,-100))};
 // Keep the hunter's four slots independent. A flock crossing the same
 // shallows must never interrupt a scoop or a boot's spreading wave.
 const impulses=Array.from({length:8},()=>new T.Vector4(0,0,-100,1));
 uniforms.impulses={value:impulses};
 uniforms.swimmers={value:[new T.Vector4(0,0,0,0),new T.Vector4(0,0,0,0)]};
 uniforms.rainfall={value:0};
 const sprayLine=Array.from({length:6},()=>new T.Vector2(0,0));
 const edge=new T.Vector3(0,0,0);
 uniforms.sprayLine={value:sprayLine};uniforms.lip={value:edge};
 let cliff=null;
 const swim=shoals(uniforms);
 // Match the centres of the half-metre terrain cells. Reuse the overlapping
 // part of the window, so a walk only samples the newly exposed banks.
 const n=96,half=(n-1)*.5,center=new T.Vector2(1e4,1e4);
 const bed=new T.DataTexture(new Uint8Array(n*n),n,n,T.RedFormat);
 let next=new Uint8Array(n*n),previous=-1;
 bed.minFilter=bed.magFilter=T.LinearFilter;
 uniforms.bedDepth={value:bed};uniforms.bedCenter={value:center};
 return (eye,t)=>{
  const {x,z}=eye;
  if(t<previous){
   for(const wake of uniforms.wakes.value)wake.z=-100;
   for(const wake of impulses)wake.z=-100
  }
  previous=t;
  for(let i=0;i<4;i++){
   const p=uniforms.wakes.value[i];
   impulses[i].set(p.x,p.y,p.z,1)
  }
  swim(eye,t);
  if(abs(x-center.x)<6&&abs(z-center.y)<6)return;
  const site=falls.find(f=>abs(f.x/8-x)<114&&abs((f.y+f.h)/8-z)<114);
  if(site!==cliff){
    cliff=site;
    if(site){
      edge.set(site.x/8,(site.y+site.h)/8+1.16,site.w/8);
      sprayLine.forEach((v,i)=>v.set((site.veils[i]?.[0]||0)/8,(site.veils[i]?.[1]||0)/8))
    }else edge.z=0
  }
  const cx=round(x*2)*.5,cz=round(z*2)*.5;
  const dx=(cx-center.x)*2,dz=(cz-center.y)*2,old=bed.image.data;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const a=i+dx,b=j+dz;
   next[i+n*j]=a>=0&&a<n&&b>=0&&b<n?old[a+n*b]:
    round(255*clamp(-bank(cx+(i-half)*.5,cz+(j-half)*.5)/3));
  }
  center.set(cx,cz);bed.image.data=next;next=old;bed.needsUpdate=true;
 }
}
export const waterSurface=`
 uniform sampler2D reflection,bedDepth;
 uniform vec2 bedCenter,sprayLine[6];
 uniform vec3 lip;
 uniform mat4 toMirror;
 uniform vec4 impulses[8],fordNose;
 uniform vec4 swimmers[2];
 ${riverWave}
 uniform float rainfall;
 ${streamBed}

 // A bright rim, the darker trough following it, then a weaker second
 // ring. The horizontal slope bends the reflected image along the radius.
 vec3 rings(vec2 delta,float age,float radius,float width){
   float dist=length(delta);
   float x=(dist/radius-age)*(radius>.5?37.:20.)/width;
   if(x>1.||x< -7.)return vec3(0.);
   float wave=1.-smoothstep(.09,1.,abs(x));
   wave-=.48*(1.-smoothstep(.0,1.4,abs(x+1.3)));
   wave+=.44*(1.-smoothstep(.0,1.1,abs(x+3.1)));
   wave-=.23*(1.-smoothstep(.0,1.4,abs(x+4.5)));
   wave*=smoothstep(0.,.07,age)*(1.-smoothstep(.14,1.,age))*smoothstep(0.,.055,dist/radius);
   return vec3(delta/max(.001,dist),1.)*wave;
 }
 // Every transient lives in world space. Jitter both the time and the
 // point of impact after each cycle, leaving room for the expanding rim.
 vec3 drops(vec2 p){
   vec2 cell=floor(p);
   float cycle=clock*1.47+rand(cell);
   vec2 key=cell+floor(cycle)*vec2(7.,13.);
   vec2 hit=.225+.55*vec2(rand(key),rand(key+17.));
   return rings(fract(p)-hit,fract(cycle),.23,1.);
 }
 // Small integer seeds keep the position of a rise stable on mobile GPUs.
 float riseSeed(vec2 key){
   float h=mod(dot(key,vec2(21.,47.)),113.);
   return mod(h*(h+39.)+11.,113.)/113.;
 }
 vec3 fish(vec2 p){
   vec2 cell=floor(p/9.);
   float cycle=clock*.071+riseSeed(cell+47.);
   float age=fract(cycle)*6.;
   if(age>=1.)return vec3(0.);
   vec2 key=cell+floor(cycle)*vec2(5.,29.);
   vec2 hit=cell*9.+1.42+6.16*vec2(riseSeed(key),riseSeed(key-13.));
   float clear=texture2D(bedDepth,.5+(hit-bedCenter)/48.).r;
   return rings(p-hit,age,1.27,1.)*smoothstep(.2,.53,clear);
 }

 // Bow waves spread sideways along the path the animal took through
 // the water. Their length fades smoothly when the paddling stops.
 vec3 bowWave(vec2 p,vec4 path,float detail){
   float speed=length(path.zw);
   if(speed<.04)return vec3(0.);
   vec2 behind=path.zw/speed,across=vec2(behind.y,-behind.x);
   vec2 q=p-path.xy;
   float aft=dot(q,behind)+.247,side=dot(q,across);
   float run=.49+min(2.1,1.95*speed);
   if(aft<=0.||aft>=run||abs(side)>.93)return vec3(0.);
   float widen=.315*aft+.115*smoothstep(0.,.24,aft);
   float width=.047+.023*aft+.04*(1.-detail);
   float x=(abs(side)-widen)/width;
   float crest=1.-smoothstep(0.,1.,abs(x));
   crest-=.53*(1.-smoothstep(0.,1.15,abs(x+1.25)));
   crest+=.35*(1.-smoothstep(0.,1.2,abs(x+3.)));
   crest*=smoothstep(.04,.43,speed)*smoothstep(.0,.21,aft)*(1.-smoothstep(.22,1.,aft/run));
   return vec3(across*sign(side)-behind*.31,1.)*crest*.89;
 }
 void main(){
   vec3 d=world-cameraPosition;float range=length(d);
   vec3 ray=d/range;vec2 a=world.xz;
   // When a small head turn reuses the last reflection, keep it anchored
   // to the water instead of letting it jump at the next mirror refresh.
   vec4 projected=toMirror*vec4(world,1.);
   vec2 uv=.5+.5*projected.xy/max(.001,projected.w);
   // A distant pixel covers many wave crests. Gradually exchange those
   // unresolved facets for the slower wind bands instead of white noise.
   vec2 span=fwidth(a);
   float detail=1.-smoothstep(.036,.185,max(span.x,span.y));
   // Use the same travelling gust as the reeds. Keep the long facets of
   // sun on the lake visible between runs of short, wind-blown ripples.
   float front=a.x*.63+a.y*.21-clock*1.33-drift*.94;
   float gust=smoothstep(-.34,1.,sin(front+.84*sin(a.y*.51-clock*.37)));
   float breeze=gust*(.27+.73*weather.z);
   float flow=clock*.31+drift*.37;
   float w=rand(floor(a*vec2(1.8,11.)-vec2(.83,.48)*flow));
   float w2=rand(floor(a*vec2(3.7,13.)-vec2(1.3,-.62)*flow));
   float r=sin(a.y*34.+sin(a.x*3.-flow)+clock*2.)*.36+sin(a.y*18.+a.x*1.6+clock*2.7)*.32+(w-.5)*.58;
   r+=breeze*(.27*sin(a.x*12.+a.y*3.7-flow*8.)+.34*(w2-.5));
   r=mix(.16*sin(a.y*1.57+a.x*.91+flow*1.6)+.12*gust,r,detail);
   w=mix(.46+.12*gust,w,detail);
   w2=mix(.5,w2,detail);
   // The current travels east round the two bends of the lower river.
   // Long streaks here follow the water even when a gust runs across it.
   float delta=(1.-smoothstep(-191.,-177.,a.x))*smoothstep(-72.,-58.,a.y);
   float curl=0.;
   if(delta>.001){
     float run=a.x-.89*clock;
     float lane=a.y-.29*a.x+5.8*cos(a.x*.081+3.)+2.35*cos(a.x*.136+.3);
     float wavering=.087*sin(run*1.81+lane*.98)+.052*sin(2.8*lane+.83*clock);
     vec2 stripe=vec2(run*.81,(lane+wavering)*8.);
     float silk=rand(floor(stripe));
     float tip=smoothstep(.34,.49,abs(fract(stripe.y)-.5));
     float band=.5+.5*sin(3.15*lane+.71*run);
     curl=delta*detail*(1.-tip)*smoothstep(.81,.96,silk)*(.16+.84*band);
     r+=delta*mix(.18*sin(run*1.3+lane*1.2),.31*(silk-.5),detail)+.21*curl;
   }
   // Interlocking wakes arrive from the actual six veil positions.
   // Offset the travelling crests, not the reflected world coordinates.
   vec2 basin=a-lip.xy;
   float froth=0.;
   if(lip.z>0.&&abs(basin.x)<lip.z+5.&&basin.y> -1.2&&basin.y<10.){
     float dist=100.;
     for(int i=0;i<6;i++){
       vec2 src=sprayLine[i];
       if(src.y>0.){
         float u=max(0.,abs(basin.x-src.x)-src.y*.79);
         dist=min(dist,length(vec2(u,basin.y)));
       }
     }
     float wake=1.-smoothstep(.85,9.7,dist);
     float phase=dist*4.1-4.*clock+1.14*sin(a.x*2.45+clock)+.41*sin(a.x*4.6);
     float churn=.49+.32*sin(phase)+.19*sin(phase*1.46+.87*a.x);
     float bubbles=rand(floor((a-vec2(.071,.92)*clock)*vec2(6.,8.)));
     float speckle=mix(.5,bubbles,detail);
     froth=wake*(.41+.53*churn)*smoothstep(.57,.97,churn*.53+.51*speckle+.19*wake);
     froth+=.54*(1.-smoothstep(.45,3.16,dist));
     r+=wake*(.53*sin(phase)+.69*(speckle-.5));
   }
   // Calm open water in the central basin. Let the rims of footsteps,
   // raindrops and swimming birds stay as sharp as on the other shores.
   vec2 zone=smoothstep(vec2(-90.,-472.5),vec2(-78.,-454.),a)*
             (1.-smoothstep(vec2(85.,-216.),vec2(97.5,-202.5),a));
   float lake=zone.x*zone.y;
   vec2 lowland=smoothstep(vec2(298.,-57.),vec2(313.,-42.),a);
   float swamp=lowland.x*lowland.y;
   float glass=max(lake,.86*swamp)*(1.-.72*rainfall)*(1.-.63*weather.z);
   r=mix(r,r*.54+.069*sin(.74*a.y+.62*a.x-.92*clock),glass);
   vec3 swell=vec3(0.);
   if(range<17.){
     // The front of a wake breaks up against the fine waves already there.
     vec2 p=floor(a*64.+.5)/64.+vec2(w2-.5,r)*.025;
     for(int i=0;i<8;i++){
       vec4 wave=impulses[i];
       float reach=.48+.52*wave.w;
       float age=(clock-wave.z)/(1.72*reach);
       if(age<0.||age>=1.)continue;
       vec2 delta=p-wave.xy;
       if(dot(delta,delta)>2.9*reach*reach)continue;
       // Smaller ripples travel at the same speed but die out earlier.
       // Keep a broad crest when a single pixel already covers the rim.
       float width=i<4?1.:1.+.83*(1.-detail);
       vec3 rim=rings(delta,age,1.61*reach,width);
       swell+=rim*wave.w/width;
     }
     for(int i=0;i<2;i++)swell+=bowWave(p,swimmers[i],detail);
     swell+=fish(p)*.78*(1.-rainfall);
     swell.z*=.31+.24*w2+.23*abs(r);
     if(rainfall>.015){
       swell+=drops(a*1.17)*(.69*rainfall);
       if(rainfall>.51)swell+=drops(a.yx*1.42+12.5)*((rainfall-.51)*1.33);
     }
     swell*=1.-smoothstep(10.,17.,range);
   }
   // At the ford a hunter on the far bank sees the same bow wave
   // through the glass. Limit the extra samples to the animal's wake.
   if(range<38.&&(riverLanes[0].w>.01||riverTail[0].w>.01)){
     vec2 p=floor(a*64.+.5)/64.+vec2(w2-.5,r)*.025;
     float strength=1.-smoothstep(24.,38.,range);
     for(int i=0;i<2;i++){
       swell+=strength*riverWake(p,riverLanes[i],riverWidth[i],detail);
       swell+=strength*tailWave(p,riverTail[i],detail);
     }
   }
   if(range<38.&&fordNose.w>.001){
     vec2 dp=a-fordNose.xy;
     if(dot(dp,dp)<4.){
       vec2 d=floor(dp*56.+.5)/56.+vec2(w2-.5,r)*.014;
       float t=fordNose.z;
       vec3 rim=rings(d,t/2.12,1.69,1.45);
       if(t>.319)rim+=.57*rings(d+vec2(.076,-.031),(t-.319)/1.84,1.375,1.29);
       swell+=rim*fordNose.w*(1.-smoothstep(28.,38.,range));
     }
   }
   if(breastWave.w>.025&&range<64.){
     swell+=animalWake(floor(a*48.+.5)/48.,detail,w2)*(1.-smoothstep(32.,64.,range));
   }
   if(swimArea.w>1.5&&range<64.)swell+=trailingWater(a,span,w2,range);
   vec3 slope=mat3(viewMatrix)*vec3(swell.x,0.,swell.y);
   vec2 samplePos=uv+vec2(.002*(w2-.5)+.002*breeze*r,.001+.013*r);
   samplePos+=vec2(.014*slope.x,.021*slope.z+.009*swell.z);
   vec3 refl=texture2D(reflection,clamp(samplePos,vec2(.004),vec2(.996))).rgb;
   float fresnel=pow(1.-abs(ray.y),2.3);
   float openSky=1.-shadowAt(world);
   vec3 pond=mix(vec3(.22,.43,.46),vec3(.46,.65,.62),.6+w*.18+r*.13)*skyColor;
   pond=mix(pond,vec3(.126,.263,.232)*skyColor*(.91+.18*w),swamp);
   if(range<16.){
     float depth=texture2D(bedDepth,.5+(a-bedCenter)/48.).r;
     float shallow=(1.-smoothstep(.02,.84,depth))*(1.-smoothstep(8.,16.,range));
     vec2 bottom=a+.022*swell.xy+vec2(.018*r,.015*(w2-.5));
     float sand=rand(floor(bottom*13.));
     float cobble=rand(floor(bottom*vec2(5.,6.)));
     vec3 bed=mix(vec3(.48,.69,.61),vec3(.29,.62,.61),smoothstep(.0,.66,depth));
     bed=mix(bed,mix(vec3(.37,.42,.27),vec3(.19,.36,.3),smoothstep(.0,.7,depth)),swamp);
     bed*=.91+floor(sand*4.)*.032+step(.86,cobble)*.15-step(.94,sand)*.12;
     float daylight=beam*openSky*(1.-night)*(1.-weather.x)*(1.-rainfall);
     if(range<8.&&daylight>.02&&shallow>.01){
       float sunlit=daylight*(1.-smoothstep(4.,8.,range))*smoothstep(.03,.24,depth);
       bed+=vec3(.25,.21,.12)*sunlit*caustics(bottom,flow);
     }
     pond=mix(pond,bed*skyColor,shallow*(.77-.53*fresnel));
     if(range<6.5&&depth<.98){
       float clearWater=smoothstep(.025,.16,depth)*(1.-smoothstep(.68,.98,depth))*
         smoothstep(.16,.56,-ray.y)*(1.-smoothstep(4.1,6.5,range))*(1.-.85*rainfall)*(1.-.84*night);
       if(clearWater>.035)pond=minnows(pond,a+ray.xz*.11+.025*swell.xy+vec2(r,w2-.5)*.009,daylight,clearWater);
     }
   }

   pond*=mix(vec3(1.),vec3(.77,1.01,.971),delta);
   pond*=mix(vec3(1.),vec3(.69,.917,1.109),lake);
   float light=dot(ray.xz/max(.001,length(ray.xz)),normalize(sun.xz));
   vec3 color=mix(pond*(.79+.21*openSky),refl,.26+fresnel*.53+glass*.096);
   color=mix(color,color*vec3(.83,.921,.865),swamp);
   float path=beam*openSky*pow(max(0.,light),97.)*(.32+.58*fresnel)*(1.-weather.x);
   color+=mix(vec3(1.,.75,.39),vec3(.56,.63,.88),night)*(1.-night*.44)*path*(.31+smoothstep(.46,.73,w+r*.26)*.14);
   float shine=detail*openSky*smoothstep(.86,1.05,w+.13*r+path*.34)*smoothstep(.32,.59,w2+.45*r);
   vec3 sparkle=mix(vec3(1.,.93,.61),vec3(.77,.83,1.),night);
   color=mix(color,mix(vec3(.88,.96,.85),sparkle,path),shine*(1.-.41*swamp)*(.31+.35*path)*(1.-night*.46));
   if(lake>.001&&visibility.y>.001&&night>.02){
     // The moon's path follows the actual lunar direction. On calm
     // nights it narrows into a ladder of broken horizontal highlights.
     vec2 moonAxis=normalize(lunarDir.xz);
     vec2 normal=vec2(-moonAxis.y,moonAxis.x);
     float breadth=.014+.039*weather.z+.019*rainfall;
     float crossLane=dot(ray.xz,normal)+r*breadth;
     float along=dot(ray.xz,moonAxis);
     float vertical=abs(ray.y+lunarDir.y);
     float lane=exp(-.5*crossLane*crossLane/(breadth*breadth));
     float sheen=smoothstep(.09,.55,along)*exp(-vertical*(2.66+1.22*glass));
     float crest=smoothstep(.41,.83,w*.78+w2*.22+.45*r);
     float fan=exp(-28.*crossLane*crossLane)*.041;
     float glitter=lane*(.143+.51*crest)+fan;
     float clear=night*visibility.y*openSky*(1.-.94*weather.x)*(1.-.79*weather.y);
     color+=vec3(.74,.82,1.)*lake*clear*glitter*sheen*(1.-color*.86);
   }
   if(jetty.w>.001&&max(lake,swamp)>.001){
     vec2 offset=jetty.xz-cameraPosition.xz;
     float len=length(offset);
     if(len<48.){
       vec2 axis=offset/max(.01,len);
       vec2 rel=a-cameraPosition.xz;
       float along=dot(rel,axis);
       float pos=len*cameraPosition.y/(jetty.y+cameraPosition.y);
       float d=abs(dot(rel,vec2(axis.y,-axis.x))+.13*r+.052*swell.x);
       float near=abs(along-pos)/(.98+.13*len);
       float light=exp(-near*near*1.2)*exp(-d*4.69);
       float gilt=smoothstep(.31,.72,w*.72+w2*.28+r*.49);
       float glow=max(0.,1.-length(a-jetty.xz)/5.5);
       color+=vec3(.93,.446,.097)*jetty.w*(.19*glow*glow+light*(.23+.58*gilt))*smoothstep(0.,.72,along);
     }
   }
   color+=skyColor*vec3(.23,.27,.24)*curl*(.45+.55*openSky);
   color+=skyColor*vec3(.42,.45,.4)*clamp(swell.z,-.42,1.)*(.59+.31*openSky);
   color=mix(color,vec3(.86,.98,.94)*skyColor,min(.84,froth));
   gl_FragColor=vec4(atmosphere(color,range),1.);
 }`;
