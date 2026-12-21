import {clamp,height,hypot,max,min,rng,sin,smooth} from './land.mjs';

// Skin peeling away at the actual point touched by the tine. Faces of
// tree trunks use world axes. Push the chips out of the touched face.
export function rubbedBark(view,game,swarm,cube,swarms){
 const {c,s}=game,marks=game.rubs=[],r=rng(18938);
 const strength=[.87,.412,.613,.283,.471,.225];
 const pool=12,limit=18,bark=swarm(pool*(limit+24));
 bark.name='사슴이 비빈 나무껍질';
 swarms.push(bark);
 let day,seed,last=-1;
 const pale=[0x855032,0xc48a50,0xdfb770,0x69402c,0xc19262];
 const pine=[0x78401f,0xda9652,0xf4c774,0x94512b,0xd17534];
 const dusk=[0x472e2e,0x835039,0x9d7950,0x392633,0x74412c];
 function mark(rub,dot){
   const {tree,ux,uz,top}=rub;
   // Keep a thin overlap with the trunk behind the exposed wood.
   const x=top.ax-ux*.011,z=top.az-uz*.011;
   let m=marks.find(a=>a.tree===tree&&a.ux===ux&&a.uz===uz&&hypot(x-a.x,z-a.z)<.053);
   if(!m){
      if(marks.length===pool)marks.shift();
      m={tree,x,z,ux,uz,lo:dot.y,hi:dot.y,y:dot.y,kind:'deer',len:.19,surface:'bark',bits:[],
         pattern:Array.from({length:12},()=>[r()*.044-.022,.026+r()*.027,r()])};
      marks.push(m)
   }
   return m
 }
 game.animals.onRub=(rub,dot,begin,index)=>{
   if(hypot(s.x-dot.x,s.z-dot.z)>28)return;
   let m=rub.mark;
   if(!m||!marks.includes(m))rub.mark=m=mark(rub,dot);
   m.lo=min(m.lo,dot.y);m.hi=max(m.hi,dot.y);m.y=(m.lo+m.hi)*.5;m.wear=0;m.when=s.time;
   if(begin){
     const hard=index%2===0;
     MarshAudio.grove(hard?'rubBark':'rubBack',m.x,m.z,strength[index],{x:m.x*8,y:m.z*8,ambient:true})
   }
   const downward=index%2===0;
   if(dot.y>m.hi-.028||!downward||m.next>s.time||m.bits.length>=limit)return;
   m.next=s.time+.055+index*.01+r()*.047;
   const speed=.32+r()*.57,side=r()*.94-.47;
   const size=.015+r()*.018;
   m.bits.push({born:s.time,y:dot.y,x:dot.x-.016*m.ux,z:dot.z-.016*m.uz,
     vx:-m.ux*speed+side*m.uz,vz:-m.uz*speed-side*m.ux,vy:.127+r()*.731,
     size,spin:r()*5,twirl:r()*8+6,col:m.bits.length%5})
 };
 function spot(m,t,night){
   const {ux,uz,x,z,hi,lo}=m,life=smooth(.99,.597,m.wear);
   const color=night?dusk:m.tree.wood===1?pale:pine;
   const block=(a,y,depth,w,h,index)=>{
     cube(bark,x+a*uz-depth*ux,y,z-a*ux-depth*uz,ux?.029:w,h,uz?.029:w,color[index])
   };
   const span=max(.041,hi-lo);
   for(let j=0;j<12;j++){
     const [offset,width,shade]=m.pattern[j];
     const low=hi-(j+1)*.032;
     if(low<hi-span-.024)break;
     const size=width*(.77+.346*sin(j*.258))*life;
     block(offset*.65,low+.013,.001,size+.018,.039,shade>.78?3:0);
     if(shade>.176)block(offset*.74-.005,low+.017,.006,size*.71,.035,shade>.639?2:1)
   }
   for(const q of m.bits){
     let u=t-q.born;
     if(u<0)continue;
     if(!q.landed){
       const x=q.x+u*q.vx,z=q.z+u*q.vz;
       const y=q.y+q.vy*u-4.905*u*u;
       const floor=max(0,height(x,z));
       if(y<=floor){q.landed=u;q.ry=floor+.003}
       q.rx=x;q.rz=z;
     }
     u=q.landed||u;
     const w=q.size*life;
     cube(bark,q.rx,q.landed?q.ry:q.y+q.vy*u-4.905*u*u,q.rz,w,.006,w*1.76,
       color[q.col],q.landed?0:u*q.twirl,q.spin+u*3.1,q.landed?0:q.spin+u*q.twirl)
   }
 }
 function update(t,weather,night,stage){
   if(seed!==undefined&&(seed!==c.runSeed||day!==c.frontier.days||t<last||stage))marks.length=0;
   const dt=clamp(t-last,0,.32);day=c.frontier.days;seed=c.runSeed;last=t;
   for(let j=marks.length-1;j>=0;j--){
     const m=marks[j],d=hypot(s.x-m.x,s.z-m.z);
     m.wear+=dt*(.00399+.00835*weather.rain+.0188*weather.snow);
     if(m.wear>=1||d>75||m.tree.hidden){marks.splice(j,1);continue}
     if(d<24&&m.wear<.99)spot(m,t,night)
   }
 }
 if(__DEBUG__)view.rubTest={update,marks,bark};
 return update
}
