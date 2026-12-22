import {T} from '../art/hunter/voxel.mjs';
import {visitor} from './visitors.mjs';
import {sin,cos,atan2,abs,hypot,max,min,clamp,smooth,tau,obstacleBetween} from './land.mjs';

const V=()=>new T.Vector3();
const indigo=0x1d2b3c,back=0x264259,sky=0x38536b,soot=0x191f2b;
const chin=0xcc663d,red=0x9d4832,white=0xffefd2,warm=0xe7cfaa;
const sides=[-1,1],unit=.0114;

// A pass near the old wooden bridge. Time, east, height, south, in
// metres. Between sightings both birds leave up the reed channel.
const paths=[
 [[0,-17,11,41],[1.94,6,6.4,47],[2.8,16.36,4.29,50.12],[3.4,22.38,3.58,50.61],
  [4.03,27.85,2.02,51.58],[4.61,32.85,1.36,51.94],[5.28,37.51,2.26,50.4],
  [5.98,40.12,3.51,47.31],[6.63,38.92,3.92,44.29],[7.32,35.23,3.32,44.12],
  [7.96,31.91,2.37,47.02],[8.66,28.52,1.52,51.32],[9.21,24.58,3.146,52.64],
  [9.82,20.23,3.57,52.24],[10.7,12.36,2.76,49.51],[11.66,6.06,5.75,45.91],
  [13.24,-9.7,9.1,36.2],[16.37,-35,14.58,21]],
 [[0,-21,13.1,36],[2.47,6.17,6.13,44.28],[3.37,15.62,4.47,48.4],[3.95,21.28,3.21,49.31],
  [4.39,25.66,2.94,50.26],[4.92,30.06,1.72,51.11],[5.21,32.27,.81,51.63],[5.62,35.21,.046,52.08],
  [5.99,37.58,.425,52.85],[6.49,40.07,1.26,54.48],[7.11,40.18,2.04,57.64],
  [7.73,37.6,2.91,59.25],[8.31,33.76,2.54,57.46],[8.91,29.45,1.38,53.65],
  [9.57,25.11,2.886,51.81],[10.17,20.21,3.29,51.03],[11.08,12.18,3.07,48.46],
  [12.02,6.51,5.41,44.76],[13.74,-10,9.08,36.92],[16.48,-36,13.11,22.86]]
];
// Cubic paths keep the velocity continuous at a turn. Level the bill
// with the surface only once on the trailing bird's drinking pass.
function flight(rows){
 const nodes=rows.map(([t,x,y,z],i)=>{
   const a=rows[Math.max(0,i-1)],b=rows[Math.min(i+1,rows.length-1)];
   const d=b[0]-a[0],v=new T.Vector3((b[1]-a[1])/d,t===5.62?0:(b[2]-a[2])/d,(b[3]-a[3])/d);
   return {t,p:new T.Vector3(x,y,z),v}
 });
 return (out,t)=>{
   let n=1;
   while(n<nodes.length-1&&t>nodes[n].t)n++;
   const a=nodes[n-1],b=nodes[n],d=b.t-a.t,u=clamp((t-a.t)/d),w=1-u;
   out.copy(a.p).lerp(b.p,u*u*(3-2*u)).addScaledVector(a.v,d*u*w*w).addScaledVector(b.v,-d*u*u*w)
 }
}
const curves=paths.map(flight);

function swallow(view,i){
 const {begin,joint,part:b,end,mesh}=visitor(view,'나무다리 제비 '+(i+1),48,i?unit*.906:unit);
 const p=V(),fore=V(),aft=V(),next=V(),prev=V(),f=curves[i];
 const draw=(time,t,lift)=>{
   f(p,time);f(fore,time+.041);f(aft,time-.041);f(prev,time-.164);f(next,time+.164);
   const dx=fore.x-aft.x,dy=fore.y-aft.y,dz=fore.z-aft.z;
   const yaw=atan2(dx,dz),pitch=-atan2(dy,hypot(dx,dz));
   const side=((next.x+prev.x-2*p.x)*cos(yaw)-(next.z+prev.z-2*p.z)*sin(yaw))/.164**2;
   const dip=i?smooth(.351,.099,abs(time-5.62)):0;
   const roll=-atan2(side,9.81)*(1-dip)*.81;
   const climb=smooth(0,.281,-pitch);
   const flap=t*tau*(i?4.98:4.62)+.59*sin(4.37*t+i*7)+i*2.161;
   const drive=smooth(-.26,.39,sin(time*4.658-i)+.53*sin(3.31*time)+climb);
   const working=(1-dip)*drive;
   const beat=sin(flap)*working;
   const flutter=.013*beat+.009*sin(4.39*time)*(1-dip);
   begin(p.x,p.y+lift+flutter,p.z,yaw,pitch,roll);
   b(0,.23,.18,4.8,3.67,10.51,indigo);
   b(0,1.92,.65,3.88,1.16,8.86,back);
   b(0,-1.32,1.14,4.62,1.66,7.9,white);
   b(0,-.67,-3.83,3.51,1.64,3.54,warm);
   b(0,.19,-5.92,3.11,2.21,4.47,indigo);
   b(0,.78,-6.23,2.7,1.08,3.12,back);
   joint(0,.42-1.44*dip,4.88,.796*dip-.25*pitch,0,-.55*roll);
   b(0,1.07,1.01,4.32,3.19,3.99,indigo);
   b(0,2.56,.79,3.67,.78,3.31,back);
   b(0,-.574,1.27,4.01,1.56,3.44,red);
   b(0,-.36,2.88,3.29,1.69,1.09,chin);
   b(0,1.84,2.97,2.91,1,1.07,chin);
   b(0,.47,3.63,2.03,.78,1.87,soot);
   b(0,.38,4.77,1.17,.62,.87,soot);
   for(const d of sides){
     b(d*2.15,1.08,2.06,.49,1.03,1.21,0x111417);
     b(d*2.4,1.26,2.22,.064,.287,.288,white)
   }
   for(const d of sides){
     const spread=.089+.092*abs(roll)+.065*climb;
     joint(d*.893,.19,-6.34,.086+.16*climb,-d*spread,0);
     b(d*.34,0,-2.26,1.93,.79,5.21,indigo);
     b(d*.92,0,-5.46,1.14,.642,4.54,soot);
     b(d*.91,.035,-7.98,.733,.49,3.46,indigo);
     b(d*.49,-.369,-3.31,.79,.21,.92,warm);
     // The outer scythe folds a beat behind the wrist on the upstroke.
     const angle=.115+.148*dip-.084*d*roll+beat*.762;
     const wrist=angle-.18+.162*dip-.362*cos(flap)*working;
     const sweep=.081+.067*climb+.149*max(0,beat);
     joint(d*1.83,.938,1.75,0,d*sweep,d*angle);
     b(d*4.19,0,0,8.71,1.29,4.78,indigo);
     b(d*4.24,.61,1.32,8.37,.61,2.16,back);
     b(d*4.39,-.33,-2.77,7.64,.681,1.33,soot);
     b(d*7.2,.08,1.61,4.44,.76,1.67,sky);
     const u=8.11*cos(angle);
     joint(d*(1.83+u*cos(sweep)),.938+8.11*sin(angle),1.75-u*sin(sweep),0,d*(.399+sweep),d*wrist);
     b(d*3.07,0,0,7.3,1.01,3.851,indigo);
     b(d*3.37,.46,.91,7.14,.62,2.36,back);
     b(d*7.82,.09,.12,5.06,.763,2.44,soot);
     b(d*10.52,.085,-.12,3.51,.64,1.57,indigo);
     b(d*12.51,.014,-.53,2.29,.462,.81,soot)
   }
   end(dip>.55?'skim':time>8.27&&time<11?'together':working>.38?'fly':'glide');
   return mesh
 };
 return {draw,mesh}
}

export function crossings(view,game,touch){
 const {s,c}=game,duet=[swallow(view,0),swallow(view,1)];
 const {eye}=view,ndc=V();
 let last,origin,next=-1,aloft=0,lap=0,near=0,seen=0,rounds,rate=1;
 function inFrame(node){
   const p=node.position;
   if(eye.position.distanceToSquared(p)>18**2)return false;
   ndc.copy(p).project(eye);
   return ndc.z>0&&ndc.z<1&&abs(ndc.x)<.914&&abs(ndc.y)<.866&&
     obstacleBetween(eye.position,p)===Infinity
 }
 function fold(){
   seen=0;for(const {mesh} of duet)mesh.visible=false
 }
 return (t,darkness,rain,stage)=>{
   if(last===undefined||t<last||t-last>2.51){
     origin=undefined;next=t;lap=0;near=0;last=t
   }
   const delta=min(.12,max(0,t-last));last=t;
   const d=hypot(s.x-23,s.z-50);
   const looking=!stage&&c.mode==='play'&&!c.tutorial&&!c.tale.modal&&!c.threat;
   const quiet=looking&&!c.tracking;
   if(d>47||stage||c.mode!=='play'||c.tutorial||c.tale.modal?.film){
     if(d>47||c.tutorial)origin=undefined;
     fold();return
   }
   if(origin===undefined){
     if(!quiet||t<next||d>22||darkness>.36||rain>.21){fold();return}
     origin=t;aloft=0;lap++;rounds=s.shots;
     rate=lap===1?1:1+.071*sin(3.83*lap+rain*2.7);near=0
   }
   const time=(t-origin)*rate;
   if(time>=16.4){
     origin=undefined;next=t+37+27*(.5+.5*cos(4.72*lap));fold();return
   }
   // Leave room for a wading hunter, in particular the low pass over
   // the pool. A bolt or a shot sends both birds up out of the reeds.
   if(rounds!==s.shots||c.threat)aloft=max(aloft,.01);
   if(aloft)aloft=min(11,aloft+delta*5.7);
   const travel=smooth(3.21,5.25,time)*smooth(7.92,6.21,time);
   const shy=smooth(3.88,1.7,hypot(s.x-35.21,s.z-52.08));
   near=max(shy,near-delta*.4);
   const lift=aloft+near*2.64*travel;
   const lead=duet[0].draw(time,t,aloft+.65*near*travel);
   const tail=duet[1].draw(time,t,lift);
   // An actual shared view on the return pass, never mere proximity
   // to the bridge. A distant camp camera cannot write a memory.
   const together=looking&&!aloft&&time>8.27&&time<11.69&&
     hypot(eye.position.x-s.x,eye.position.z-s.z)<.62&&inFrame(lead)&&inFrame(tail);
   lead.userData.together=tail.userData.together=together;
   seen=together?seen+delta:0;
   if(seen>.174&&c.tale.current?.id==='reed'&&!c.tale.q.bridgePair&&!c.paused&&!c.book.opened){
     c.tale.q.bridgePair=true;c.saveRequested=true
   }
   const cue=(a,bird,kind,k)=>{
     if(!quiet||time<a||time-delta*rate>=a||aloft)return;
     const {x,z}=bird.position;
     MarshAudio.habitat(kind,x,z,k)
   };
   cue(3.32,lead,'bridgeTurn',1.08);
   cue(3.95,tail,'wingtip',.98);
   if(time>=5.62&&time-delta*rate<5.62&&lift<.006)touch(35.295,52.102,.142,'riffle');
   cue(7.92,tail,'bridgeReply',.83);
   cue(9.62,lead,'wingtip',1.16);
   cue(10.17,tail,'wingtip',.89)
 }
}
