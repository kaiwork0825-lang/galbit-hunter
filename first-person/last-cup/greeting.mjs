import {V,T,group} from '../../art/hunter/voxel.mjs';
import {smooth,sin,cos,mix,PI} from '../land.mjs';

// One right hand goes from supporting the lower edge of the notebook
// to greeting someone beyond it. The knuckles face the viewer. The thumb
// starts on the near side of the paper, pointing towards the binding.
export function greeting(ctx,book){
 const root=group(book,'마지막 인사'),wrist=group(root,'손을 드는 오른손');
 const arm=group(root,'팔꿈치에서 손목까지');
 const wool=ctx.brush(arm,'산에서 입던 주황색 소매');
 for(let i=0;i<9;i++){
    const w=.108+i*.004;
    wool.box(0,-.072-i*.045,0,w,.056,w*.912,i%3===1?0xe58330:0xc45722);
    wool.box(-.011,-.063-i*.045,.44*w,w*.62,.038,.013,i%3===1?0xf8943a:0xd9672e)
 }
 wool.box(0,-.073,0,.105,.062,.107,0x653226);
 wool.box(0,-.061,.004,.112,.023,.11,0x98613e);
 wool.box(-.016,-.059,.058,.026,.018,.01,0xf3ae46);
 wool.finish();
 const mitt=ctx.brush(wrist,'장갑 손등');
 mitt.box(0,-.029,0,.096,.081,.061,0x673324);
 mitt.box(0,.013,0,.102,.069,.054,0x864731);
 mitt.box(0,.018,.024,.084,.05,.012,0x9d5631);
 mitt.box(-.004,.027,.033,.071,.006,.008,0xd58948);
 for(let i=0;i<4;i++)mitt.box(i*.023-.034,.054,.03,.017,.01,.008,0xbd7847);
 mitt.finish();
 const fingers=[];
 for(let i=0;i<4;i++){
   const x=[-.035,-.011,.013,.036][i],length=[.084,.092,.084,.067][i],w=i===3?.021:.0238;
   const base=ctx.brush(wrist,'손가락 첫 마디',x,.072,-.003);
   base.box(0,-.008,0,w,length*.548,w*1.104,0x653526);
   base.box(0,-.005,.005,w-.001,length*.516,w*.83,0x945637);
   base.box(0,length*.351,0,w+.001,.011,w+.006,0x482b24);
   const joint=base.finish();
   const tip=ctx.brush(joint,'손가락 끝',0,length*.431,0);
   tip.box(0,-.003,0,w*.931,length*.559,w*.97,0xc7753d);
   tip.box(0,length*.243,0,w*.883,length*.32,w*.852,0xe59b58);
   tip.box(.001,length*.348,.01,w*.578,.011,.003,0xffbe77);
   fingers.push({joint,tip:tip.finish()})
 }
 const thumb=ctx.brush(wrist,'깃을 놓는 엄지',-.036,.016,.007);
 thumb.box(0,-.012,0,.039,.062,.043,0x713823);
 thumb.box(0,.019,0,.035,.029,.046,0xa56633);
 thumb.box(-.001,.04,.005,.031,.043,.031,0xda8246);
 thumb.box(-.001,.053,.017,.022,.023,.011,0xffb269);
 const first=thumb.finish();
 const high=V(),elbow=V(),yAxis=V(0,1,0),ray=V();
 const inverse=new T.Quaternion(),open=new T.Quaternion(),angle=new T.Euler();
 wrist.scale.setScalar(.935);
 arm.scale.x=arm.scale.z=.918;
 return (eye,t,grip)=>{
   root.visible=grip>.003;
   if(!root.visible)return;
   const take=smooth(1.35,2.681,t),lower=smooth(4.296,5.721,t),raised=take-lower;
   const loose=smooth(1.291,1.938,t)*smooth(5.727,5.111,t);
   const turn=smooth(2.27,2.826,t)*smooth(4.269,3.82,t);
   const sway=turn*(sin(5.881*(t-2.519))*.174+sin(3.224*t)*.053);
   const shake=turn*.0011*sin(19.12*t);
   const off=1-grip;
   eye.updateWorldMatrix(true,false);book.updateWorldMatrix(true,false);
   const fromEye=(p,x,y,z)=>book.worldToLocal(eye.localToWorld(p.set(x,y,z)));
   fromEye(high,.231-.018*sway+.012*sin(2.27*t),.004+.008*cos(3.29*t)+shake,-.478-.016*sin(2.791*t));
   const p=wrist.position.set(.357+.272*off,-.147-.296*off,.019+.131*off);
   p.lerp(high,raised);
   p.x+=.037*sin(PI*raised);
   p.z+=.034*sin(PI*raised);
   inverse.copy(book.quaternion).invert().multiply(eye.quaternion);
   open.setFromEuler(angle.set(-.102+.042*cos(5.023*t),-.228+.089*sway,-.022+sway,'YXZ')).premultiply(inverse);
   wrist.rotation.set(-.246,-.417,.045,'YXZ');wrist.quaternion.slerp(open,raised);
   first.rotation.set(.443-.892*loose,.062-.273*loose,1.47-.648*loose,'ZYX');
   for(let i=0;i<4;i++){
     const {joint,tip}=fingers[i],k=smooth(1.348+.046*i,2.303+.055*i,t)*smooth(5.611-.052*i,4.537-.044*i,t);
     joint.rotation.set(mix(-.727,-.121-.044*i,k),.02*i,
       mix(.495,(1.42-i)*.153+.033*sin(3.46*t+.897*i),k),'ZXY');
     tip.rotation.x=mix(-1.346,-.137-.061*i+.037*sin(2*t+i),k)
   }
   fromEye(elbow,.324,-.324,-.179);
   ray.subVectors(p,elbow);
   arm.position.copy(p);arm.scale.y=ray.length()/.42;
   arm.quaternion.setFromUnitVectors(yAxis,ray.normalize())
 }
}
