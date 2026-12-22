import {pile} from './solbaram/spray-hand.mjs';
import {waitForFlock} from './still-stone.mjs';
import {WOOD,WET,GRASS,tint} from './blocks.mjs';
import {bed} from './earth-signs.mjs';
import {wagtail,flightFeather,billNote} from './wagtail.mjs';
import {abs,sin,cos,hypot,atan2,min,max,clamp,smooth,PI} from './land.mjs';

export function splashStones(b,x,z,r){
 const top=(x,z)=>max(.015,bed(x,z));
 const y=top(x,z);
 // The near slab carries the fallen feather. A higher, darker face
 // behind it is where the guide points across the spray.
 function rock(u,v,w,h,d,angle,shade){
   const a=x+u,c=z+v,Y=max(top(a,c),y)+h;
   b.local(a,Y,c,angle);
   b.brick(0,-h-.51,0,w,h+.47,d,0x433e36,WOOD);
   b.brick(0,-.13,0,w*.92,.111,d*.92,tint(shade,1.12),WET);
   b.brick(0,-.074,0,w*.83,.074,d*.817,shade,WET);
   for(let i=0;i<41;i++){
     const u=(r()-.5)*w*.72,v=(r()-.5)*d*.763;
     const size=.021+.026*r();
     b.cap(u,.001+.00004*i,v,size*(.9+1.164*r()),size,tint(shade,.86+r()*.37),WET)
   }
   for(const j of [-1,1])for(let i=0;i<8;i++){
     const dx=j*w*(.381+.102*r()),dz=(r()-.5)*d*.796;
     const k=abs(dx)/w<.413?0:abs(dx)/w<.465?-.019:-.04;
     b.brick(dx,k-.028,dz,.067,.041+r()*.052,.039+r()*.086,i%2?0x5a6827:0x728039,WOOD)
   }
   return {x:a,y:Y,z:c}
 }
 for(let i=0;i<14;i++){
   const a=i*2.399,d=1.52+r()*.43;
   const u=x+sin(a)*d,v=z+cos(a)*d*.763;
   b.local(u,top(u,v),v,a);
   const h=.041+r()*.091;
   b.brick(0,-.076,0,.139+r()*.215,.076+h,.147+r()*.082,i%2?0x696658:0x51605c,WET);
   if(i%3)for(let j=0;j<8;j++){
     const k=j*2.39;
     b.blade(u,top(u,v),v,.066,.069+r()*.268,k,.14*sin(k),.14*cos(k),j%3?0x8a982d:0xa0ac43,.053,GRASS,.65)
   }
 }
 rock(.637,-.43,.836,.162,.671,-.16,0x494e41);
 rock(-.614,.292,.623,.116,.482,.381,0x60655a);
 const high=rock(-.703,-.735,1.247,.67,.934,.171,0x293535);
 const right=rock(1.169,.19,.922,.371,.799,.21,0x4d5a5a);
 const left=rock(-1.325,-.13,.819,.412,.763,-.32,0x424e4b);
 const front=rock(.039,.24,1.147,.303,.862,-.129,0x38444a);
 const ledge=rock(.601,-1.039,1.043,.53,.716,-.284,0x394746);
 const loose=(p,dx,dz,a,k)=>flightFeather(b,{x:p.x+dx,y:p.y,z:p.z+dz},a,k);
 loose(right,.13,.041,1.7,.67);loose(right,.094,.146,2.326,.57);
 loose(front,-.186,-.056,-.553,.819);loose(high,-.207,-.049,-1.25,.921);
 loose(left,.123,-.069,1.29,.62);loose(ledge,-.147,-.012,1.165,.73);
 b.node.userData.inspect=[
   {...front,yaw:.154,radius:.734,h:.956,fov:36}
 ];
 const birds=[front,high,right,ledge,left].map((p,i)=>{
   const yaw=[-1.24,.912,-.621,1.336,-1.642][i],phase=i*2.399+.224;
   const mark={...p,x:p.x+(i%2?.092:-.028)};
   const feather=i<2?loose(p,i===0?.032:.142,.086,i===0?1.045:2.346,i===0?1:.71):null;
   const voice={x:mark.x*8,y:mark.z*8,ambient:true};
   return {p:mark,delay:[.17,0,.114,.281,.382][i],phase,pose:wagtail(b,mark,phase,yaw),feather,voice}
 });
 const place=pile(b,front);
 const wait=waitForFlock(b,birds);
 let started=null,heading=0,before=-1,distant=false,still=false;
 const state=b.node.userData.pool={departure:0,airborne:0,landed:0};
 return (c,t)=>{
   const plans=b.node.userData.inspect;
   if(plans.length===1){
     const chapter=Storyline.chapters[3],p=c.tale.mark(chapter.steps.find(n=>n.id==='watch'),3);
     const x=p.x/8,z=p.y/8;
     plans.push({x,y:top(x,z)+2.51,z,yaw:.213,radius:4.162,h:.537,fov:43.4})
   }
   place(c);
   const read=c.tale.q.read.includes('water');
   const dx=x-c.hero.x/8,dz=z-c.hero.y/8,d=hypot(dx,dz);
   if(d>31&&started===null&&distant)return;
   distant=d>31;
   if(started===null){
     if(read)started=t-9;
     else if(!c.awaitDeparture&&!c.journey.busy&&(d<4.76||c.tale.modal?.node?.id==='water')){
       started=t;heading=atan2(dx,dz);
       state.departure++;
       const bird=birds[1];
       MarshAudio.grove('tailCall',bird.p.x,bird.p.z,1.05,bird.voice)
     }
   }
   const watch=!!c.tale.modal?.rockSeat;
   if(watch&&started!==null)started=min(started,t-6);
   const age=started===null?-1:t-started;
   if(before>5&&age>5&&still===watch){
      if(watch)wait(c.tale.modal,t);
      return
   }
   still=watch;
   state.airborne=0;state.landed=0;
   for(let i=0;i<birds.length;i++){
     const {p,phase,pose,delay,feather,voice}=birds[i];
     const launch=age-.256-delay;
     const u=clamp(launch/4.16),fly=smooth(0,.126,launch);
     const turn=heading+.423*sin(phase)+.351*sin(3.32*u+phase);
     const dist=26*u*(.38+.62*smooth(0,.33,u));
     const lift=4.12*(1-(1-u)**4)+3.87*u+fly*.33*sin(11*u+phase);
     const a=p.x+dist*sin(turn),v=p.z+dist*cos(turn);
     const size=(1+.081*cos(phase))*smooth(29,17,d)*smooth(1,.674,u);
     if(launch>0&&size>.014)state.airborne++;
     if(launch>=0&&before<delay+.256&&age-before<1.49){
       MarshAudio.habitat('flutter',a,v,1.13)
     }
     voice.x=8*a;voice.y=8*v;
     pose(t,a,p.y+lift,v,size,launch,turn,.37*sin(phase+4*u),smooth(-.42,-.15,launch),{sing:i===1?billNote(age):0});
     if(!feather)continue;
     // Each feather peels from its own wing, rocks back and forth as
     // drag catches it, then settles on exactly the stone it left.
     const w=clamp((launch-.059)/(i?1.991:2.29)),flit=sin(PI*w);
     if(w===1)state.landed++;
     feather.visible=launch>.059;
     if(!feather.visible)continue;
     const radius=1-smooth(.014,.934,w);
     const sweep=sin(16.4*w+phase)*flit;
     feather.position.x=p.x+(i?.05:.06)+.224*sweep+.121*sin(turn)*radius;
     feather.position.z=p.z+.086+.082*flit*cos(13*w+phase)+.133*cos(turn)*radius;
     feather.position.y=p.y+.011+.437*(1-w)+.472*flit+.072*flit*sin(17*w);
     feather.rotation.set(.307*flit*sin(w*19), (i?2.346:1.045)+4.3*(1-w),.92*sweep,'YXZ')
   }
   wait(c.tale.modal,t);
   before=age
 }
}
