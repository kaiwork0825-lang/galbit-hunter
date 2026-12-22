import {brace,bracing} from './ferry/seine.mjs';
import {stripedTuft} from './river-signs.mjs';
import {V,vox,group} from '../art/hunter/voxel.mjs';
import {sin,cos,smooth,clamp,damp,rng} from './land.mjs';
import {grip,linework,contact} from './craft-tools.mjs';

// The upper rope slides through the right fist as the fisherman gathers
// the next mesh. Corks sit on the headrope. Sinker knots settle with a lag.
export function fishingNet(a,waist,head,c,material){
 const help=brace(waist,material,a);
 const tuft=group(waist,'복만의 그물에 걸린 털');
 stripedTuft(tuft,material,rng(917^0x682));
 tuft.scale.set(12.4,11.6,8.2);tuft.visible=false;
 const {hands,move}=grip(waist);
 const needle=vox(hands[0],'회양목 그물바늘',0,0,0,.35);
 needle.b(-1,-7,3,2,13,6,'a75b2c').b(-1,12,3,0,17,6,'da9555')
  .b(1,12,3,2,17,6,'c17837').b(-1,17,3,2,18,6,'efb466')
  .b(-2,8,2,3,12,7,'bd9d65').b(-2,10,2,3,11,7,'f2ce8a').build();
 const {mesh,stretch,knot,finish}=linework(waist,'손질하는 그물',200);
 const sound=contact(a),show=contact(a),rows=9,cols=11;
 const grid=Array.from({length:rows},()=>Array.from({length:cols},()=>V()));
 const left=V(),right=V(),spare=V(),link=V();
 let time=0,warm=false,stretching=0,sway=0,lift=0,draw=0,working=0;
 function pose(now,dt,d,talking,line){
   const speech=talking&&line&&line.activity>.002;
   const pace=now<time||!warm?0:Math.min(dt,.13);
   time=now;
   const near=1-smooth(32,60,d);
   const t=now*.257;
   const f=t%1;
   const age=now-(c.storyFacing?.netAt??now);
   const hold=talking&&c.storyFacing?.person===a?smooth(.57,1.24,age)*smooth(4.83,3.75,age):0;
   const showing=Math.max(hold,talking&&bracing(c)?.lean||0,speech?smooth(.33,1.38,line.age)*smooth(4.57,3.42,line.age):0);
   const tighten=smooth(.25,.48,f)*smooth(.87,.6,f);
   const gather=smooth(.03,.159,f)*smooth(.36,.248,f);
   const liftTo=talking?.28+.72*showing:.1+.48*tighten;
   lift=warm?damp(lift,liftTo,6.1,pace):liftTo;
   const shift=talking?(.42+.54*showing):.24+.74*tighten;
   draw=warm?damp(draw,shift,7.1,pace):shift;
   working=warm?damp(working,(1-.94*near)*gather+.07*gather,8,pace):gather;
   warm=true;
   const shuttle=.41*sin(4.15*now)+1.6*working;
   const x0=-4.8-5.6*draw+1.54*working,x1=5.71+4.8*draw;
   move(0,x0,1.5+6.43*lift+shuttle,9.77+2.36*lift+1.35*working,-.12,.15,-.56+.47*draw-.38*working);
   move(1,x1,1.41+5.5*lift+.28*cos(3.15*now),10.2+1.41*lift,.094,-.36,.28);
   const glance=(1-near)*(.12+.23*gather+.16*tighten)+.12*showing;
   head.rotation.x+=glance;head.rotation.y+=.13*working
 }
 function rig(now,dt,d,talking,wind){
   mesh.visible=d<155;
   // The knot, mesh and snag share the same local coordinates, including
   // the lag when the line stretches and the corks settle.
   tuft.visible=d<62&&c.tale?.current?.id==='boat'&&!c.tale.q.closed;
   if(!mesh.visible)return;
   const [l,r]=hands;
   left.set(.34,.65,2.58).applyQuaternion(l.quaternion).add(l.position);
   right.set(.18,.81,2.48).applyQuaternion(r.quaternion).add(r.position);
   const taut=clamp((right.x-left.x-8)/13),t=now*.257;
   const act=talking?bracing(c):null;
   const lag=Math.min(dt,.16);
   stretching=damp(stretching,taut,6.8,lag);
   sway=damp(sway,(taut-stretching)*3.7+.31*sin(5.41*now)+wind*1.23*cos(now*1.92),6,lag);
   for(let j=0;j<rows;j++){
     const row=grid[j],v=j/(rows-1),odd=j%2;
     for(let i=0;i<cols-odd;i++){
       const p=row[i],u=(i+.5*odd)/(cols-1),sag=4*u*(1-u);
       p.lerpVectors(left,right,u);
       p.y-=(1.14+(1-taut)*3.26)*sag+v*(11.5-3.14*stretching);
       p.z+=v*(sway+sin(u*11+now*2)*.58)+.59*sag;
       p.x+=v*(sway+.52*sin(now*2.5+v))+.64*v*(.5-u);
       if(act){
         const influence=Math.max(0,1-Math.hypot(i-4,j-1)*.22);
         p.x+=(-1.24*act.drag+act.shake)*influence;
         p.z+=2.06*act.drag*influence;
         p.y+=(-.57*act.drag+act.shake*.46)*influence
       }
       if(j===0){
         if(i)stretch(row[i-1],p,.572,i%3?0xd3b172:0xa88559);
         if(i===2||i===5||i===8){
           const red=i!==5;
           knot(p,1.8,1.79,1.49,red?0xbd4621:0xe1ac53,.12*sway);
           knot(p,1.42,.49,1.32,red?0xed9050:0xf4d58c,.11*sway,1.04);
           knot(p,1.29,.4,1.27,0x754431,.15*sway,-1.03)
         }
       }else{
         const prev=grid[j-1];
         const thick=j>=6?.336:.41;
         if(i>0||odd)stretch(p,prev[odd?i:i-1],thick,0x9c885e);
         if(i<cols-1)stretch(p,prev[odd?i+1:i],thick,j%4?0xbba778:0xa69061);
         if(j===rows-1&&i%2===0)knot(p,.87,1.15,.71,0x554337,sway*.44,-.26)
       }
     }
   }
   if(tuft.visible){
     tuft.position.copy(grid[1][4]);
     tuft.position.z+=.223;
     tuft.rotation.set(-.133-.157*stretching,-.15+.112*sin(now*2),
      .206+.164*wind+.127*sin(now*3.2)+.19*sway,'YXZ')
   }
   help(act,grid[1][4],tuft);
   // A separate line passes from the tool eye into the nearest diamond.
   spare.set(.15,5.79,2.14).applyQuaternion(l.quaternion).add(l.position);
   link.lerpVectors(spare,grid[2][2],.5);link.y-=1.03-.87*taut;
   stretch(spare,link,.28,0xe5d196);stretch(link,grid[2][2],.28,0xd2b576);
   finish();
   if(d<88&&!talking){
     sound('drawCord',t,.324,.9);
     sound('corkTap',t,.921,.71)
   }else if(d<88){
     show('drawCord',draw,.672,1);show('corkTap',1-draw,.31,.94)
   }
 }
 return {pose,rig}
}
