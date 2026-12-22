import {sin,cos,mix,TAU,min,max,V} from '../art/hunter/voxel.mjs';

export function beaverPaddle(v,c){
 // One thin blade, rounded off in steps. The lozenges are in the
 // upper skin itself, so two coincident sheets never fight in the sun.
 v.b(-3,-2,-8,3,2,3,c[1],1).b(-3,1,-4,3,3,2,c[2],1);
 for(let j=5;j<=21;j++){
   const wide=j<=7?4:j<=17?5:j<=19?4:j===20?3:2;
   v.b(-wide,-1,-j,wide,1,1-j,'392a29');
   for(let x=-wide;x<wide;x++){
     const diag=(x+j)%4===0||(x-j)%4===0;
     const rim=x===-wide||x===wide-1||j===21;
     v.at(x,0,-j,rim?'46302a':diag?'523833':j%5===3?'775144':'66443a')
   }
 }
 v.build()
}

const ease=(t,a,b)=>{
 const v=max(0,min(1,(t-a)/(b-a)));return v*v*(3-2*v)
};

// Touch the actual plane with the underside of the broad end. Rise,
// follow-through and the settling stern each have their own duration.
export function swimBeaver(body,head,tail,ears,eyes,limbs){
 let ready=false,start=-Infinity,struck=-Infinity,raised=false;
 const centre=V();
 function bottom(){
   tail.updateWorldMatrix(true,false);
   return centre.set(0,-1,-17).applyMatrix4(tail.matrixWorld).y
 }
 function pin(){
   const reach=tail.parent.parent.scale.y*17;
   for(let i=0;i<5;i++){
     const y=bottom();
     if(Math.abs(y)<.00004)return true;
     tail.rotation.x-=max(-.31,min(.31,y/reach))
   }
   return Math.abs(bottom())<.0005
 }
 return (t,dt,reset,swim,wet,alert,cycle,w)=>{
   if(reset||!swim){
     raised=false;start=struck=-Infinity;ready=reset?alert<.23:alert<.52
   }else if(dt>0){
     if(alert<.23&&t-start>2.05)ready=true;
     if(ready&&alert>.52){
       ready=false;
       if(wet>.71){start=t;raised=false}
     }
   }
   const age=t-start,step=cycle*TAU;
   const lift=ease(age,0,.253)*(1-ease(age,.248,.409));
   const follow=t-struck;
   const hit=max(ease(age,.29,.436)*(1-ease(age,.472,.906)),
     ease(follow,0,.092)*(1-ease(follow,.164,.479)));
   const tuck=ease(age,.16,.347)*(1-ease(age,.446,.78));
   const kick=w*wet,coil=lift*.84+hit*.31;
   // Roll the shoulders down before the tail drops. The dark nose
   // resurfaces ahead of the back as the animal pushes away.
   body.position.y+=lift*.47-hit*1.29+.18*kick*cos(step*2);
   body.rotation.x+=.084*lift+.085*hit+.017*kick*sin(step*2);
   head.rotation.x+=.143*tuck-.036*kick*cos(step*2);
   head.position.y-=tuck*.85;
   for(let i=0;i<2;i++){
     ears[i].rotation.x-=.62*tuck;
     eyes[i].scale.y*=1-.92*tuck
   }
   for(const {e,s,hip,foot,paw} of limbs){
     const rear=e<0;
     const phase=step+(s>0?Math.PI:0),push=.5+.5*sin(phase),drive=w*push;
     // Fold forepaws against the chest. Turn each web edge-on as
     // the heel recovers, broadside through the power stroke.
     hip.rotation.x=mix(hip.rotation.x,rear?.46-.47*w+drive*1.13+.31*coil:.94+.14*coil,wet);
     hip.rotation.z=mix(hip.rotation.z,s*(rear?.36+.21*drive:.18),wet);
     foot.rotation.x=mix(foot.rotation.x,rear?.44+.39*w-.42*drive:-1.53,wet);
     paw.rotation.x=mix(paw.rotation.x,rear?.47-.829*drive:-.24,wet);
     paw.rotation.y=wet*s*(rear?.18+.49*(w-drive):.25)
   }
   const drift=-.167+.017*sin(2.7*t)+kick*.041*sin(step+.771);
   const pitch=mix(-.582+.034*sin(step)*w,drift,wet)+lift*1.09-hit*.248;
   tail.rotation.set(pitch,tail.rotation.y*(1-.75*coil),.019*sin(t*1.8)+kick*.05*cos(step),'YXZ');
   if(t===struck){pin();return false}
   if(!swim||!dt||age<.079||age>.57||struck>=start)return false;
   const y=bottom();
   if(y>.048)raised=true;
   else if(raised&&age>.249&&y<=0){
     struck=t;raised=false;
     return pin()
   }
   return false
 }
}
