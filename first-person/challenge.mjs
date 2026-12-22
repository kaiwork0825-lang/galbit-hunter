// Each leg hangs from the root, not the rotating spine. Solve the rear
// joints from their planted pads, then take both shoulders with the chest.
// All lengths below are in the original animal's voxel coordinates.
const {min,max,cos,sin,acos,atan2,abs}=Math;
function smooth(lo,hi,t){
 const x=min(1,max(0,(t-lo)/(hi-lo)));
 return x*x*(3-2*x)
}
const pulse=(t,peak,width)=>smooth(width,0,abs(t-peak));
const blend=(a,b,f)=>a+(b-a)*f;
function brace(leg,height,weight){
 const {hip,foot,paw,knee,shin,s,e}=leg;
 const roll=s*.056,vertical=min(knee+shin-.01,(height-1)/cos(roll));
 const c=(vertical*vertical-knee*knee-shin*shin)/(2*knee*shin);
 const bend=-e*acos(min(1,max(-1,c)));
 const angle=-atan2(shin*sin(bend),knee+shin*cos(bend));
 hip.rotation.x=blend(hip.rotation.x,angle,weight);
 hip.rotation.z=blend(hip.rotation.z,roll,weight);
 foot.rotation.x=blend(foot.rotation.x,bend,weight);
 paw.rotation.x=blend(paw.rotation.x,-angle-bend,weight);
 hip.position.y=blend(hip.position.y,1+vertical*cos(roll),weight)
}
export function threatPose(rig,body,head,jaw,ears,legs){
 const bear=rig.name==='bear',neck=head.position.z;
 for(const l of legs){
   l.z=l.hip.position.z;
   l.shin=l.hip.position.y-l.knee-1
 }
 let age=0,hold=0,dirty=false;
 function settle(){
   body.position.z=0;head.position.z=neck;
   for(const l of legs)l.hip.position.z=l.z;
   rig.userData.reared=0;dirty=false
 }
 return (state,dt,look,fold)=>{
   if(state?.stage==='challenge'){age=state.t;hold=1}
   else if(hold>0){
     // A cancelled display comes down under its own weight before
     // walking home. An animal that falls should not stand up again.
     hold=fold?0:max(0,hold-max(0,dt)*2.5)
   }
   const t=age,active=hold*(1-fold),hot=smooth(.005,.203,t)*active;
   if(!hot){if(dirty)settle();return false}
   dirty=true;
   // With sound off, preserve the full silent gesture. During a call
   // let its changing pressure guide the jaw, neck and shoulders.
   const voice=(rig.userData.callVolume??.58)-.58;
   if(!bear){
     const lift=smooth(.088,.718,t)*smooth(3.072,2.366,t);
     const finish=pulse(t,3.09,.29),flex=pulse(t,.174,.183)+finish;
     const open=smooth(.257,.594,t)*smooth(3.013,2.376,t);
     const f=hot*smooth(3.362,3.145,t);
     body.rotation.x-=f*(.107*lift-.042*flex);
     body.position.y+=f*(.22*lift-3.089*flex);
     head.position.y+=f*(2.431*lift-1.923*flex);
     head.rotation.x-=f*(lift*(.909+.041*sin(5.41*t))-.155*flex);
     head.rotation.y+=f*lift*(.175*sin(2.59*t)-head.rotation.y*.83);
     head.rotation.z+=.067*lift*sin(t*2.74)*f;
     head.rotation.x-=.071*voice*lift*f;
     jaw.rotation.x+=f*(open*(.377+.192*voice+.046*sin(14.71*t)+.061*sin(4.014*t))+.226*finish);
     for(let j=0;j<2;j++)ears[j].rotation.z+=(j?1:-1)*f*(.431*lift+.219*flex);
     for(const l of legs)brace(l,20.834-(l.e>0?4.76:2.481)*flex,f);
     return f>0
   }
   const crouch=pulse(t,.204,.232),impact=pulse(t,2.961,.216);
   const rise=smooth(.186,1.068,t)*smooth(2.897,2.258,t);
   const roar=smooth(.62,1.168,t)*smooth(2.427,1.963,t);
   const jawOpen=smooth(.525,.932,t)*smooth(2.422,2.248,t);
   const chest=smooth(3.182,2.93,t)*hot;
   const pivot=11,angle=(1.328+.055*roar+.025*sin(t*6.6))*rise;
   const hind=18.791-2.916*crouch-1.427*impact-.315*rise;
   const bob=roar*(.149*sin(14.6*t)+.474*voice);
   body.rotation.x=blend(body.rotation.x,-angle+.053*impact+.031*crouch,chest);
   body.rotation.y*=1-chest;
   body.rotation.z=blend(body.rotation.z,.046*sin(t*3.08)*rise,chest);
   body.position.z=pivot*(cos(angle)-1)*chest;
   body.position.y=blend(body.position.y,hind+pivot*sin(angle)+bob,chest);
   rig.userData.reared=rise*chest;
   // Counter-rotate the neck to keep the muzzle trained on the hunter.
   head.position.y=blend(head.position.y,5.27-7.419*rise-.581*impact,chest);
   head.position.z=neck+chest*(2.418*rise+.558*roar);
   head.rotation.x=blend(head.rotation.x,angle+.086+.107*rise-(.325+.09*voice)*roar+.037*sin(13.17*t)*roar-.16*impact,chest);
   head.rotation.y=blend(head.rotation.y,.301*look-.111*sin(t*4.1)*roar,chest);
   head.rotation.z+=chest*.045*sin(t*4.79)*roar;
   jaw.rotation.x+=chest*(jawOpen*(.392+.364*roar+.273*voice+.042*sin(13.98*t))+.251*pulse(t,2.673,.103));
   for(const l of legs){
     const {hip,foot,paw,s,e}=l;
     if(e<0){brace(l,hind,chest);continue}
     // Weight leaves the forepaws only once the hips have settled.
     const down=pulse(t,2.982+s*.022,.163);
     const lift=rise*chest;
     brace(l,hind-.731*crouch-2.011*down,chest*(1-rise));
     hip.position.z=blend(l.z,body.position.z+pivot*cos(angle),chest);
     hip.position.y=blend(hip.position.y,hind-.73*crouch-2.011*down+2*pivot*sin(angle)+bob,chest);
     const reach=sin(t*4.93+s*1.51);
     hip.rotation.z=blend(hip.rotation.z,s*(.354+.102*roar+.062*reach),lift);
     hip.rotation.x=blend(hip.rotation.x,-.221-.278*roar+.095*reach,lift);
     foot.rotation.x=blend(foot.rotation.x,-.953+.24*reach-.209*roar,lift);
     paw.rotation.x=blend(paw.rotation.x,1.163+.326*reach,lift)
   }
   if(!chest)settle();
   return chest>0
 }
}
