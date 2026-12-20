import {T} from '../art/hunter/voxel.mjs';
import {Rotation_EQJ_GAL} from 'astronomy-engine';
import catalog from './data/bright-stars.json';
import {PI,tau,cos,sin,abs,exp,floor,round,min,max,smooth,clamp,mix,hash} from './land.mjs';
import {equatorial} from './ephemeris.mjs';

// Paint in galactic longitude and latitude. The star catalogue and dust
// lanes share a single rotating texture, also sampled by the water camera.
const galactic=new T.Matrix3().fromArray(Rotation_EQJ_GAL().rot.flat());
const width=2048,height=width/2,scale=width/tau;
const pixel=(x,y)=>4*(y*width+(x&(width-1)));
export function orientSky(matrix,ms){
 const [north,west,up]=equatorial(ms);
 // Game axes are east, up, south. Astronomy Engine uses north, west, up.
 matrix.set(-west[0],up[0],-north[0],-west[1],up[1],-north[1],-west[2],up[2],-north[2]);
 return matrix.premultiply(galactic)
}

function stars(map){
 const v=new T.Vector3();
 for(const [ra,dec,mag,bv] of catalog){
   const a=ra*PI/180,d=dec*PI/180;
   v.set(cos(a)*cos(d),sin(a)*cos(d),sin(d)).applyMatrix3(galactic);
   const lat=Math.asin(clamp(v.z,-1,1)),stretch=max(.007,cos(lat));
   const cx=width/2+Math.atan2(v.y,v.x)*scale-.5,cy=height/2+lat*scale-.5;
   const bright=1-smooth(.2,4.7,mag),energy=.23+.77*smooth(6.4,.6,mag);
   const radius=.56+.26*bright+.21*smooth(1,-1.5,mag);
   const warmth=smooth(-.27,1.58,bv);
   // Store bright and faint light separately so moonlight removes
   // progressively fainter stars without blinking whole groups on or off.
   const reach=bright>.55?4:2;
   for(let y=max(0,round(cy)-reach);y<=min(height-1,round(cy)+reach);y++){
    for(let x=floor(cx-reach/stretch);x<=cx+reach/stretch;x++){
     const r2=((x-cx)*stretch)**2+(y-cy)**2;
     const core=exp(-.5*r2/(radius*radius));
     const flux=255*energy*(core+.105*bright*exp(-.24*r2));
     const k=pixel(x,y);
     map[k]+=flux*bright;
     map[k+1]+=flux*(1-bright);
     map[k+2]+=flux*warmth
    }
   }
 }
}

// Periodic value noise keeps the painted band continuous at longitude 180°.
function dust(x,y,size){
 const u=x/size,v=y/size,i=floor(u),j=floor(v),mask=width/size-1;
 const f=smooth(0,1,u-i),g=smooth(0,1,v-j);
 return mix(mix(hash(i&mask,j),hash((i+1)&mask,j),f),
   mix(hash(i&mask,j+1),hash((i+1)&mask,j+1),f),g)-.5
}
function galaxy(map){
 // A broad unresolved star cloud, a brighter core toward Sagittarius
 // and ragged dark lanes. This is an illustration, not a survey image.
 for(let x=0;x<width;x++){
   const l=(x-width/2)/scale;
   const bulge=exp(-l*l*2.7),cygnus=exp(-((l-1.36)**2)*15);
   const envelope=.62+.38*bulge+.21*cygnus+.1*cos(l*4.3)*cos(l*7);
   const mid=5*sin(3*l)+3*sin(7*l+.4);
   const spread=43+bulge*24+cygnus*10+6*sin(5*l);
   for(let y=-140;y<=140;y++){
     const bend=24*dust(x,y-230,64)+9*dust(x,y+410,16);
     const t=y-mid+bend;
     const clouds=dust(x,y+151,64)+.66*dust(x,y+85,32)+.52*dust(x,y,16)
       +.41*dust(x,y+41,8)+.33*dust(x,y,4)+.24*dust(x,y+21,2);
     const grain=hash(x,y+128)-.5;
     const gas=dust(x,y-281,32)+.42*dust(x,y+130,8);
     const rift=t+23*dust(x,y+330,32)+13*dust(x,y+29,8)+6*grain;
     const lane=exp(-rift*rift/(52+34*sin(22*l)))*(.48+.38*cos(l-.66))*smooth(-.46,.12,gas);
     const filaments=exp(-((rift-16-33*gas)**2)/104)*.36*smooth(-.28,.32,clouds);
     const glow=exp(-((t/spread)**2))*(.67+.65*clouds+.25*grain);
     const halo=exp(-((y/85)**2))*(.15+.14*clouds);
     const knots=smooth(.83,.998,grain+.5)*.47*exp(-((t/37)**2));
     map[pixel(x,height/2+y)+3]=238*envelope*smooth(140,98,abs(y))*(halo+(glow+knots)*(1-lane)*(1-filaments))
   }
 }
}
export function starMap(){
 const map=new Uint8ClampedArray(4*width*height);
 stars(map);galaxy(map);
 const t=new T.DataTexture(new Uint8Array(map.buffer),width,height);
 t.wrapS=T.RepeatWrapping;
 // The filtered footprints stop one-pixel stars from dropping out while
 // the heavens rotate. The final image still uses the game's dot grid.
 t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;
 return t
}
