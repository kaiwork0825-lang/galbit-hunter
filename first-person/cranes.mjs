import {T,vox,group} from '../art/hunter/voxel.mjs';
import {sin,cos,PI,smooth,atan2,angle,min,distance} from './land.mjs';

// The red-crowned pair that stands among the reeds in the overhead marsh.
function crane(view,x,z,yaw,phase){
 const root=group(view.scene,'Dancing crane',x,0,z);
 root.scale.setScalar(.0245);root.rotation.y=yaw;
 const white='fff8db',ice='dce3d3',ash='a6b5af',ink='292631',black='191929',steel='575763';
 const feet=group(root,'Feet',0,23,0);
 const legs=vox(feet,'Black stockings');
 for(const s of [-1,1]){
   const a=s*3,t=s*2;
   legs.b(a,-30,t,a+1,1,t+1,black).b(a-1,-12,t,a+1,-10,t+2,ink)
     .b(a-1,-7,t-1,a+2,3,t+2,steel).b(a-1,-4,t-1,a+2,4,t+2,ink)
 }
 legs.build();
 const body=group(root,'Plumage',0,25,0);
 const wing=vox(body,'Mantle');
 wing.b(-5,-3,-10,5,6,9,ash,3).b(-6,0,-9,6,6,8,ice,3)
 .b(-4,4,-9,4,8,8,white,2).b(-4,1,-14,4,4,-6,ink,2)
 .b(-3,0,-17,3,2,-9,black,1).b(-4,-1,6,4,7,11,ice,2);
 for(const s of [-1,1])for(let j=0;j<5;j++){
  const a=s>0?4:-7,t=5-j*4;
  wing.b(a,-1,t-5,a+3,6-j*.5,t, j>2?ink:ice,1)
   .b(a,1,t-5,a+3,6-j*.5,t,j>3?black:j>2?ash:white,1)
 }
 wing.build();
 const neck=group(body,'Neck',0,5,7);
 vox(neck,'Throat').b(-2,0,0,2,13,4,white,1).b(-1,8,-1,2,22,2,white)
 .b(-1,1,3,2,13,5,ink).b(-1,12,1,2,22,3,black).b(-1,13,-1,0,22,1,ash).build();
 const head=group(neck,'Head',0,21,1);
 const bill=vox(head,'Red cap');
 bill.b(-2,0,-2,3,5,4,white,1).b(-2,4,-2,3,6,2,'cc3322',1)
  .b(-1,0,1,2,3,6,black).b(-1,1,5,2,3,13,'ba9959')
  .b(0,2,12,1,3,16,'e8b851').b(-2,1,1,3,4,4,ink)
  .at(2,3,2,'ffe27b').at(-2,3,2,'ffe27b').build();
 const span=[];
 for(const s of [-1,1]){
   const arm=group(body,'Wing',5*s,4,0);span.push(arm);
   const v=vox(arm,'Flight');
   for(let j=0;j<9;j++){
    const u=s>0?j*5:-j*5-5;
    v.b(u,0,-9-j*.5|0,u+5,2,8-(j>5?j-5:0),j>6?ash:white)
      .b(u,-1,-12-j*.5|0,u+4,1,-6,j>3?black:ice)
   }
   v.build();arm.visible=false
 }
 const start={x,z},water=new T.Mesh(new T.RingGeometry(.937,1,32),new T.MeshBasicMaterial({
   color:0xfff4c7,transparent:true,opacity:.45,depthWrite:false,side:T.DoubleSide}));
 water.rotation.x=-PI/2;water.position.set(x,.016,z);view.scene.add(water);view.skipReflection.push(water);
 let flight=0,resting=false,face=0;
 function reset(){
  flight=0;resting=false;root.position.set(x,0,z);root.visible=true;root.rotation.y=yaw;feet.rotation.x=0
 }
 function update(t,dt,game){
   const {s}=game,p=t+phase;
   if(resting)return;
   if(!flight&&(distance(start,s)<3.64||s.shots)){
    flight=.001;face=atan2(x-s.x,z-s.z);game.sound('wings',start)
   }
   if(flight){
    flight+=dt;
    root.rotation.y+=angle(face-root.rotation.y)*min(1,dt*4.51);
    const v=smooth(0,.74,flight);
    root.position.x+=sin(root.rotation.y)*dt*6.27*v;
    root.position.z+=cos(root.rotation.y)*dt*6.27*v;
    root.position.y=flight*2.6+.09*sin(9*flight);
    feet.rotation.x=v*1.48;neck.rotation.x=v*1.29;head.rotation.x=-v*1.3;
    for(let i=0;i<2;i++){
     span[i].visible=true;span[i].rotation.z=(i?1:-1)*(.21+.89*sin(flight*8.8+phase))
    }
    if(flight>7){resting=true;root.visible=false}
   }else{
    const peck=smooth(.18,1,-cos(p*.94))*.89;
    body.rotation.x=.09+.23*peck;
    neck.rotation.set(.031+.062*sin(p)+peck,-.13+.18*cos(p*2),.038*sin(p*.52));
    head.rotation.set(.04+.71*peck,.51*sin(p*1.28),0);
    for(const wing of span)wing.visible=false
   }
   const ripple=(p*.47)%1;
   water.visible=flight<1;
   water.scale.setScalar(.14+.61*ripple);water.material.opacity=.56*(1-ripple)
 }
 return {reset,update}
}
export function cranes(view){
 const pair=[crane(view,3.76,-5.24,-1.17,1.63),crane(view,5.02,-6.64,2.39,3.71)];
 return {reset(){for(const bird of pair)bird.reset()},update(t,dt,game){for(const bird of pair)bird.update(t,dt,game)}}
}
