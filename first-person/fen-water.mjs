import {GRASS,WET} from './blocks.mjs';
import {bed,earth,impression} from './earth-signs.mjs';
import {shoreline} from './river-signs.mjs';
import {abs,sin,cos,max,smooth,PI,wet,cell,deck} from './land.mjs';

// A single damselfly folds its paired wings above the abdomen at
// rest. Fore and hind pairs open with a small lead on the downbeat.
export function damselfly({root,brush}){
 const body=brush.brush(root,'물자리의 푸른 실잠자리');
 for(let j=0;j<10;j++){
   body.box(0,.014,-.011*j,.008,.008,.013,j%2?0x164457:0x26afb2);
   if(j===9)body.box(0,.013,-.108,.009,.009,.014,0x52e1ce)
 }
 body.box(0,.008,.007,.021,.018,.036,0x174953);
 body.box(0,.019,.011,.022,.008,.031,0x3fafa5);
 for(const s of [-1,1]){
   body.box(s*.011,.013,.032,.014,.014,.014,0x093b44);
   body.box(s*.011,.023,.032,.011,.007,.012,0x77d7ac);
   body.box(s*.013,0,0,.004,.011,.019,0x27302b)
 }
 const rig=body.finish(),wings=[];
 for(const s of [-1,1])for(let i=0;i<2;i++){
   const w=brush.brush(rig,'비취빛 날개',s*.007,.027,.015-i*.021);
   for(let j=0;j<6;j++){
     const d=.015+j*.017,k=j===5?.018:.023;
     w.box(s*d,0,0,k,.003,.012+.009*sin(j*.597),j<2?0x5aabab:j===5?0x374f4a:0x91c7bf);
     w.box(s*d,.002,-.007,.018,.002,.005,j<4?0x33828a:0xcdedd6)
   }
   wings.push({s,i,node:w.finish()})
 }
 return (x,y,z,yaw,time,flight,k,fan=0)=>{
   rig.position.set(x,y,z);rig.visible=k>.003;
   rig.scale.setScalar(k);rig.rotation.set(-.087-.146*flight,yaw,.21*flight*sin(time*11.1),'YXZ');
   for(const {s,i,node} of wings){
     const roll=.151+.05*sin(3*time+i)+flight*(.34+.802*sin(time*48.3-i*.714));
     node.rotation.set(.1,s*(1.344*(1-flight)-.83*fan+.266*i-.122),s*(roll+.174*fan),'YXZ')
   }
 }
}

export function drinkingPool(fields,ripple){
 const {b,x,z,r,root,brush,box,rushes,pad,study}=fields;
 const {at,a,len}=shoreline(x,z);
 const waterline=-len;
 // The shallowest dry tread in front of the sedges. The incoming
 // footprints keep the bearing of the bank, even on a hairpin bend.
 let best=Infinity,point;
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
   const u=cell(x)+i*.5,v=cell(z)+j*.5;
   if(wet(u,v)||deck(u,v)||bed(u,v)<.023)continue;
   const across=(u-x)*cos(a)-(v-z)*sin(a),into=(u-x)*sin(a)+(v-z)*cos(a);
   const d=abs(across)*.7+abs(into-waterline-.383)+abs(bed(u,v)-.161)*1.3;
   if(d<best){best=d;point={u,v}}
 }
 const trace=pad((point?.u??x)-x,(point?.v??z)-z,-a,'moon','wet',.448);
 for(let j=0;j<4;j++){
   const [u,v]=at(j%2?.13:-.162,waterline+1.408+j*.721);
   if(wet(u,v)||deck(u,v))continue;
   b.reset();
   for(let k=0;k<23;k++){
     const dx=r()-.5,dz=r()-.5;
     earth(b,u+dx*.432,v+dz*.408,r()*.119+.044,r()*.157+.062,k%2?0x674a32:0x705133,.006+k*.00018)
   }
   impression(b,u,v,-a-.159*sin(j*5),j%2?'moon':'tiger',.349,'wet')
 }
 const pool=at(0,waterline-.338);
 let landing=null;
 for(const d of [.43,.33,.231,.17,.081,.016,-.109,-.239,-.344]){
   const [px,pz]=at(d,waterline-.314);
   const [tx,tz]=at(d-.181,waterline-.339);
   if(wet(px,pz)&&!deck(px,pz)&&wet(tx,tz)&&!deck(tx,tz)){
     landing={x:px,z:pz,d};break
   }
 }
 for(let j=0;j<31;j++){
   const dir=j%2?-1:1;
   const [u,v]=at(dir*(.866+.932*r()),waterline-.211+.924*r());
   const base=bed(u,v);
   b.local(u,base,v,a);
   if(j%3===1){
     box(0,-.138,0,.147,.174+.103*r(),.132,j%2?0x625744:0x765b39,WET);
     continue
   }
   const h=.339+.344*r();
   box(0,-.29,0,.019,h+.29,.022,0x587331,GRASS,.052);
   box(0,h-.016,0,.073,.083,.081,j%2?0xffe5a1:0xe6c745,GRASS,.053);
   rushes(u-x,v-z,.549+.791*r())
 }
 b.reset();
 const perch=landing||{x:pool[0],z:pool[1],d:0};
 const Y=max(.381,bed(perch.x,perch.z)+.271);
 const reed=brush.brush(root,'물가에 휘어진 잎',perch.x,Y,perch.z);
 for(let j=0;j<23;j++){
   const u=j/22;
   reed.box(.023*u,-u*(.672+Y),.111*u,.023,.062,.027,j%3?0x6d7834:0x8a9342)
 }
 for(let j=0;j<15;j++){
   const u=j/14;
   reed.box(-u*.181,.023*sin(PI*u)-.033*u,-.025*u,.018,.014,.014+.021*sin(u*PI),j%3?0x95ac42:0x758c31)
 }
 const grass=reed.finish();
 const pose=damselfly(fields);
 const pearl=brush.brush(root,'잎 끝에 맺힌 이슬');
 pearl.box(0,0,0,.027,.037,.027,0xb3d3cc,WET);
 pearl.box(-.007,.014,.011,.014,.017,.012,0xfff6d9);
 const drop=pearl.finish();
 const [dx,dz]=at(perch.d-.181,waterline-.339);
 const liquid=wet(dx,dz)&&!deck(dx,dz);
 const detail={...trace,yaw:a+.451,h:.649,radius:.583,fov:43.8};
 const water={x:perch.x,y:Y-.04,z:perch.z,yaw:a-.32,h:.325,radius:1.392,fov:41.4};
 root.userData.bank={len,a,dx,dz,liquid};
 return study([detail,water],(m,time,c)=>{
   const age=m?.at?m.time:0;
   const flying=smooth(.7,.926,age)*(1-smooth(2.67,3.781,age));
   const leave=smooth(.79,1.623,age),u=leave*(1-smooth(2.479,3.664,age));
   const sway=(.009+.013*c.weather.wind)*sin(3.176*time);
   grass.rotation.y=a;grass.rotation.z=sway;
   const sunset=c.sun?.hour??0;
   const size=smooth(.627,.146,c.weather.rain)*(1-smooth(.89,.998,sunset));
   if(!m||m.at===0)drop.visible=false;
   else{
     const hang=.831,release=age-hang;
     const hit=Math.sqrt((Y-.075)/4.905);
     drop.visible=liquid&&release<hit;
     if(drop.visible){
       const k=smooth(0,.63,age);
       drop.position.set(dx,Y-.058-4.905*max(0,release)**2,dz);
       drop.scale.set(k,k*(release>0?1.32:1),k)
     }
     if(liquid&&!m.dripped&&release>=hit){
       m.dripped=true;
       ripple(dx,dz,time);MarshAudio.drip(dx,dz,true)
     }
   }
   const dart=sin(PI*leave);
   const [u1,v1]=at(perch.d-u*(.51+.277*sin(5*age)),waterline-.314-.641*u-.169*dart);
   pose(u1,Y+.017+.232*u+flying*.052*sin(time*6.87),v1,
     a-1.477+1.042*sin(3.4*age)*flying,time,flying,1.004*size)
 })
}
