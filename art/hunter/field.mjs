import {T,PI,V} from './voxel.mjs';
import {hunter} from './model.mjs';
import {clips,pose} from './motion.mjs';
export {clips};
const base=document.createElement('canvas');
const renderer=new T.WebGLRenderer({canvas:base,alpha:true,antialias:false,preserveDrawingBuffer:true});
const w=64,h=44;
renderer.setSize(w,h,false);
renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;
const scene=new T.Scene(),heroes=[hunter(false),hunter(true)];
scene.add(...heroes.map(h=>h.rig),new T.HemisphereLight(0xfff6e2,0xffd7b6,1.74));
const dir=(tint,power)=>{const l=new T.DirectionalLight(tint,power);scene.add(l);return l};
const key=dir(0xffedd4,2.25),rim=dir(0xffce6f,2.04),fill=dir(0xd6edff,.86);
const cam=new T.OrthographicCamera(-1,1,1,-1,.1,36);
function sprite(az,ss){
 const elevation=12,scale=.99;
 if (base.width!==w*ss)renderer.setSize(w*ss,h*ss,false);
 const step=.065/scale;
 Object.assign(cam,{left:-step*w/2,right:step*w/2,bottom:-step*h/2,top:step*h/2});
 const t=az*PI/180,f=elevation*PI/180;
 const flat=V(Math.sin(t),0,Math.cos(t)),side=V(Math.cos(t),0,-Math.sin(t)),center=V(0,15*step,0);
 const spot=(l,x,y,z)=>l.position.copy(flat).multiplyScalar(z).addScaledVector(side,x).setY(y);
 spot(key,-4,6,5);spot(rim,3,3,-5);spot(fill,4,1,2);
 cam.position.copy(center).addScaledVector(flat,8*Math.cos(f)).addScaledVector(V(0,1,0),8*Math.sin(f));cam.lookAt(center);cam.updateProjectionMatrix();
 renderer.render(scene,cam);
 return base;
};
const read=document.createElement('canvas'),src=read.getContext('2d',{willReadFrequently:true});
for(const hero of heroes){
 hero.rig.getObjectByName('CoffeeEyes').scale.set(1.06,1.08,1.27);
 // Thicken the barrel by a fraction to keep it connected at field scale.
 hero.rig.getObjectByName('BluedSteel').scale.set(1.055,1.16,1.18);
 hero.rig.getObjectByName('WalnutStock').scale.set(1.01,1.10,1);
}
// Dialogue partners and the hunter share the projection, key light, pixel
// density and boot origin. Only the requested miniature is visible.
export function miniature(rig,az){
 const density=2,n=density*5;
 for(const actor of heroes)actor.rig.visible=actor.rig===rig;
 const visitor=rig.parent!==scene;
 if(visitor)scene.add(rig);
 const b=sprite(az,n);
 if(visitor)scene.remove(rig);
 if(read.width!==b.width){read.width=b.width;read.height=b.height;}
 src.clearRect(0,0,b.width,b.height);src.drawImage(b,0,0);
 const d=src.getImageData(0,0,b.width,b.height).data;
 const img=new ImageData(w*density,h*density),out=img.data;
 for(let j=0;j<img.height;j++)for(let i=0;i<img.width;i++){
  const k=4*(i+j*img.width);
  let count=0,r=0,g=0,bl=0;
  for(let v=0;v<5;v++)for(let u=0;u<5;u++){
   const p=4*(i*5+u+(5*j+v)*b.width);
   if(!d[p+3])continue;
   const m=(u===2&&v===2)?6:1;
   count+=m;r+=m*d[p];g+=m*d[p+1];bl+=m*d[p+2];
  }
  if(count<7)continue;
  r/=count;g/=count;bl/=count;
  const c=r*.27+g*.66+bl*.07;
  const adjust=x=>Math.round((x*1.10-c*.10-101)*1.08+101);
  out[k]=adjust(r);out[k+1]=adjust(g);out[k+2]=adjust(bl);out[k+3]=255;
 }
 for(let k=0;k<out.length;k+=4){
  if(!out[k+3])continue;
  if(!out[k+img.width*4+3]||!out[k+7]){
   const size=img.width*4;
   const f=(out[k+size+3]||out[k+7])?.84:.76;
   out[k]=out[k]*f+42*(1-f);out[k+1]=out[k+1]*f+22*(1-f);out[k+2]=out[k+2]*f+30*(1-f);
  }
 }
 return img;
}


function trim(img,hero){
 const {data,width,height}=img;
 let l=width,r=0,b=0,t=height;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  if(!data[4*(x+y*width)+3])continue;
  if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y;
 }
 if(l<1||r>=width-1||t<1||b>=height-1||r<l)throw Error('Off the canvas '+[l,t,r,b]);
 // The extra two pixels put the ground under the boots at this camera angle.
 const rx=w,ry=h+32;
 const hands=hero.palms.flatMap(palm=>{
   const p=palm.getWorldPosition(V()).project(cam);
   return [Math.round((1+p.x)*w)-rx,Math.round((1-p.y)*h)-ry];
 });
 return [l,t,r-l+1,b-t+1,l-rx,t-ry,...hands];
}

// Bake strips a few poses at a time so the browser can release the GPU data.
export function strip(name,dir){
 const c=clips[name],count=c.gun?2:1;
 const frames=[],out=document.createElement('canvas');
 out.width=2*w*c.n;out.height=2*h*count;
 const ctx=out.getContext('2d');
 for(let i=0;i<c.n;i++)for(let variant=0;variant<count;variant++){
   const hero=heroes[variant],img=miniature(hero.rig,pose(hero,name,dir,i)),line=trim(img,hero);
   const x=i*2*w,y=variant*2*h;
   ctx.putImageData(img,x,y);line[0]+=x;line[1]+=y;
   frames.push(line);
 }
 return {frames,png:out.toDataURL().split(',')[1]};
}
