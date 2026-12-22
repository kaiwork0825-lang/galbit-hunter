import {sin,cos,PI,clamp,blocked,height,floorY,obstacleBetween,wet} from './land.mjs';

// All habitat and animal positions are in map units. Test sight lines in
// metres, in the same scene and from the same eye as the rifle.
const gap=Ecology.dist;
export function approach(c,s,a,animals,view){
 const h=c.hero,kind=a.kind,home=a.home,water=kind==='croc'||a.meta.water;
 const eye={x:h.x/8,y:floorY(h.x/8,h.y/8)+(s.crouch?1.05:1.62),z:h.y/8};
 const size=clamp(Math.sqrt(a.mass||20)/34,.14,.72);
 const threat=a.meta.predator&&kind!=='croc';
 const ideal=threat?21.3:kind==='croc'?16.3:Math.min(19,10+12*size);
 const side=(c.runSeed^a.id)&1?1:-1;
 let best=Infinity,choice;
 let seek=false;
 function offer(x,y,loose){
   const dx=(x-h.x)/8,dz=(y-h.y)/8,r=Math.hypot(dx,dz);
   if(!(r>=(threat?18.5:kind==='croc'?11.65:loose?5.1:6.5)&&r<=(loose?36:25)))return;
   const cosTurn=(sin(s.yaw)*dx-cos(s.yaw)*dz)/r;
   // Keep a left/right component: a source at exactly 180 degrees
   // would be indistinguishable from straight ahead in stereo.
   if(!seek&&(cosTurn>(loose?-.032:-.118)||cosTurn<-.987))return;
   const from=Math.hypot(x-home.x,y-home.y)/8;
   let score=.57*Math.abs(r-ideal)+.23*from+Math.abs(cosTurn+.52)*8;
   if(score>=best||!c.roaming.landing(a,x,y)||!Ecology.land(x,y))return;
   const u=x/8,v=y/8;
   if(blocked(u,v,Math.min(.496,size+.1)))return;
   const ground=height(u,v);
   if(!water&&(wet(u,v)||ground<=0))return;
   const center=animals.center({...a,x,y,flight:0});
   const offset=.25+size*1.28;
   // A clear line to the centre is not enough on a voxel hillside.
   // Check both ends of the body, and reserve space above nearby grass.
   for(const side of [0,-1,1]){
      const t={x:u+side*offset*dz/r,z:v-side*offset*dx/r,y:center.y-(side?.055:0)};
      const hit=obstacleBetween(eye,t);
      if(hit<Infinity)score+=side?8:27;
      if(score>=best)return
   }
   const low=center.y-eye.y;
   score+=Math.max(0,Math.abs(low)/r-.144)*24;
   for(let i=1;i<=10&&score<best;i++){
     const f=i/11,px=eye.x+dx*f,pz=eye.z+dz*f,h=eye.y+low*f;
     const margin=height(px,pz)+Math.min(.46,1.57*(1-f)+.17)-h;
     score+=Math.max(0,margin)*(margin>.29?13:7)
   }
   if(score>=best)return;
   for(const rock of view.coverNear(u,v)){
     if(rock.top>center.y-.05&&Math.abs(rock.x-u)<rock.w+.35&&Math.abs(rock.z-v)<rock.d+.35)score+=11
   }
   view.visitStems(u,v,1.68,stem=>{
     if(stem.top<center.y)return;
     const dx=stem.x-u,dz=stem.z-v;
     if(dx*dx+dz*dz<(.38+stem.r)**2)score+=3
   });
   if(water&&!Marsh.wet(x,y))score+=2.4;
   if(score<best){
     best=score;
     // No free bank behind the observer. Only ask for a turn and try
     // again after the player has looked away. Do not book a position.
     choice=seek?{turn:cos(s.yaw)*dx+sin(s.yaw)*dz>0?-1:1}:{x,y}
   }
 }
 // Prefer a short, clear view across the real den or waterline. The
 // second fan is for narrow banks or an observer facing the only water.
 for(let k=0;k<3;k++){
   seek=k===2;
   for(let i=0;i<(k?173:39);i++){
     const a=s.yaw+side*(i%2?-1:1)*(seek?1.79*((i*.236068)%1):k?1.603+1.363*((i*.236068)%1):1.74+1.027*((i*.381966)%1));
     const dx=8*sin(a),dy=-8*cos(a);
     for(let j=0;j<(k?52:14);j++){
       const r=k?5.15+j*.605:ideal+(j%2?-1:1)*Math.ceil(j/2)*1.165;
       offer(h.x+r*dx,h.y+r*dy,k)
     }
     if(i>12&&best<4.5)break
   }
   if(choice&&(best<18||k))return choice
 }
}

export function listeningPoint(v){
 return v.ticket?.home||v.owner.habitat
}
export function inReach(c,v){
 return gap(c.hero,listeningPoint(v))<=145
}
