import {abs,clamp,damp,floorY,max,railTop,smooth,wet,footing} from './land.mjs';

const gravity=13.2,launch=5;
const rope=1,rock=2;
const standing=(s,c)=>{
 s.perch=0;s.air=null;s.land=null;s.lift=0;s.spring=0;
 c.airborne=false;c.onRail=false;c.hero.aloft=false
};

export function jumping(view,c,s,sound,lower){
 // Keep a landing on the same streamed rocks that are drawn in this tile.
 // Leaves and grass also have cover rectangles and can't carry weight.
 function stepStone(x,z,limit){
    let h=-Infinity;
    for(const b of view.coverNear(x,z)){
      if(!b.stone||b.top>limit||b.top<=h)continue;
      const u=abs(x-b.x),v=abs(z-b.z);
      if(u<b.w*.86+.085&&v<b.d*.87+.085)h=b.top
    }
    return h
 }
 function begin(v){
    const [dx,dz]=c.axis||[0,0];
    s.air={vy:v,y:s.y,t:0,dx,dz};
    s.perch=0;c.airborne=true;c.onRail=false;
    c.hero.aloft=true;c.meals.source=''
 }
 function jump(){
    if(s.air||s.land?.t<.12||c.returning||c.approach||c.journey.busy||c.journey.rest||
      c.work||s.skin||s.craft||s.cook||c.meals.action||c.meals.cook||s.specimen||
      c.tale.modal||c.conversation.active||c.peril.revive||c.reading||s.whistling)return;
    if(c.lens)lower();
    if(c.trailGuide?.ear?.active)c.trailGuide.ear=null;
    s.land=null;
    begin(launch);
    sound('leap')
 }
 function steer(dt){
    const a=s.air;
    if(!a)return;
    const input=c.axis;
    if(!a.t){a.dx=input[0];a.dz=input[1];return}
    a.dx=damp(a.dx,input[0],19,dt);
    a.dz=damp(a.dz,input[1],19,dt);
    input[0]=abs(a.dx)<.012?0:a.dx;
    input[1]=abs(a.dz)<.012?0:a.dz
 }
 function settle(y,perch,fall){
    s.y=y;s.air=null;c.airborne=false;s.perch=perch;c.onRail=perch===rope;
    c.hero.aloft=c.onRail;
    const force=clamp(fall/6.13);
    if(force<.22)return;
    const {x,z,yaw}=s;
    const kind=perch===rope?'deck':perch===rock?'stone':footing(x,z,wet(x,z),c.weather.wet);
    s.land={t:0,force,kind,x,z,yaw};
    if(kind==='water')s.splash={x,z,deep:clamp(-y/.35),time:s.time,force};
    c.touchMaterial=kind;
    sound('bootsDown');
    c.touchMaterial=null
 }
 function move(dt,cut){
    const {x,z}=s,base=floorY(x,z);
    if(cut||c.peril.revive||c.journey.rest||c.returning){
       standing(s,c);s.y=cut?base:damp(s.y,base,14,dt);return
    }
    if(s.land&&(s.land.t+=dt)>.414)s.land=null;
    if(s.perch){
       const y=s.perch===rope?railTop(x,z,.152):stepStone(x,z,s.y+.28);
       if(y<=base||y<s.y-.46)begin(0);
       else s.y=damp(s.y,y,21,dt)
    }
    const a=s.air;
    if(a){
       const before=a.y;
       a.t+=dt;
       a.y+=(a.vy-.5*gravity*dt)*dt;
       a.vy-=gravity*dt;
       let y=base,p=0;
       if(a.vy<=0){
         const rail=railTop(x,z,.152),limit=before+.046;
         if(rail>y&&rail<=limit){y=rail;p=rope}
         const stone=stepStone(x,z,limit);
         if(stone>y+.064){y=stone;p=rock}
       }
       if(a.vy<=0&&a.y<=y)settle(y,p,-a.vy);
       else{a.y=max(a.y,base);s.y=a.y}
    }else if(!s.perch)s.y=damp(s.y,base,14,dt);
    // The shoulder trails the body. At touchdown the knees take up the
    // impact and the stock settles once, without pitching the horizon.
    const land=s.land;
    const compression=land?land.force*smooth(0,.076,land.t)*smooth(.364,.076,land.t):0;
    s.spring=-compression*(s.crouch?.061:.106);
    s.lift=damp(s.lift,s.air?clamp(s.air.vy/launch,-1,1):compression*1.15,18,dt)
 }
 return {jump,move,steer,reset:()=>standing(s,c)}
}
