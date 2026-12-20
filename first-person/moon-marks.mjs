import {T} from '../art/hunter/voxel.mjs';
import {floor,round,min,max,hypot,clamp,smooth,grid,deck,height,bridgeY} from './land.mjs';

// Make the original three-toed mask once. Tile positions are rotated by
// the saved heading of the print, never the animal's current heading.
const pitch=64,columns=22;
function sheet(){
 const page=document.createElement('canvas');
 page.width=pitch*columns;page.height=pitch;
 const g=page.getContext('2d'),centre={x:32,y:32,dx:0,dy:-1,kind:'moon'};
 g.imageSmoothingEnabled=false;
 for(let i=0;i<columns;i++){
   g.save();g.translate(i*pitch,0);
   if(i<5){
     const hue=i===0?['#432d21','#705035','#231915','#b7844c']:
       i===1?['#c3683d','#582922','#f2ae73','#95321f']:
       i===3?Footprints.warm:Footprints.red;
     Footprints.draw(g,centre,26,hue);
     if(i===4){
       g.fillStyle='#8f1616';g.fillRect(14,38,6,5);g.fillRect(17,44,3,2);
       g.fillStyle='#eb3b36';g.fillRect(14,37,4,3)
     }
   }else if(i===5){
     g.fillStyle='#d2ebe6';g.fillRect(16,29,21,2);g.fillRect(35,37,12,2);
     g.fillStyle='#fff6cd';g.fillRect(21,31,9,1);g.fillRect(32,36,8,1)
   }else{
     // A pale, broken rim on the active tread while the 0.6 s
     // observation fills. A pinprick at its leading edge shows direction.
     for(let j=0;j<16;j++){
       const a=j*Math.PI/8;
       const x=31+round(18*Math.sin(a)),y=31-round(18*Math.cos(a));
       g.fillStyle='#422414';g.fillRect(x-1,y-1,4,4);
       g.fillStyle=j===0?'#fff5b2':j<=i-6?'#ffd974':'#80604b';
       g.fillRect(x,y,2,2)
     }
     g.fillStyle='#fff1a1';g.fillRect(31,12,2,1);g.fillRect(29,14,6,2)
   }
   g.restore()
 }
 const map=new T.CanvasTexture(page);
 map.colorSpace=T.SRGBColorSpace;
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.NearestFilter;
 map.anisotropy=4;
 return map
}

// Clip each footprint to half-metre treads, following even the smallest
// break in the bank. One draw handles both old and new signs. Coincident
// tracks are resolved by age, so the last print stays readable.
export function moonMarks(view){
 const geo=new T.BufferGeometry();
 const quads=1900;
 const pos=new T.BufferAttribute(new Float32Array(quads*12),3).setUsage(T.DynamicDrawUsage);
 const uv=new T.BufferAttribute(new Float32Array(quads*8),2).setUsage(T.DynamicDrawUsage);
 const color=new T.BufferAttribute(new Float32Array(quads*16),4).setUsage(T.DynamicDrawUsage);
 const ix=new Uint16Array(quads*6);
 for(let i=0;i<quads;i++){
   const k=i*4,j=i*6;
   ix[j]=k;ix[j+1]=k+1;ix[j+2]=k+2;ix[j+3]=k;ix[j+4]=k+2;ix[j+5]=k+3
 }
 geo.setAttribute('position',pos);geo.setAttribute('uv',uv);geo.setAttribute('color',color);geo.setIndex(new T.BufferAttribute(ix,1));
 const material=new T.MeshBasicMaterial({map:sheet(),transparent:true,vertexColors:true,depthWrite:false});
 const mesh=new T.Mesh(geo,material);
 mesh.name='반달귀가 걸은 길';mesh.frustumCulled=false;mesh.renderOrder=4;
 mesh.visible=false;view.scene.add(mesh);view.skipReflection.push(mesh);
 let n=0;
 function draw(x,z,dx,dz,k,size,alpha,lift,wet){
   const r=.344*size,inv=1/size;
   const x0=floor((x-r)/grid)*grid,z0=floor((z-r)/grid)*grid;
   for(let u=x0;u<x+r;u+=grid)for(let v=z0;v<z+r;v+=grid){
     if(n>=4*quads)return;
     const cx=u+grid*.5,cz=v+grid*.5;
     const y=deck(cx,cz)?bridgeY:height(cx,cz);
     const py=max(0,y)+lift;
     if(wet&&y>.024||!wet&&y<-.023)continue;
     for(let i=0;i<4;i++){
       const px=i<2?max(x-r,u):min(x+r,u+grid);
       const pz=i===1||i===2?min(z+r,v+grid):max(z-r,v);
       const a=(px-x)*inv,b=(pz-z)*inv;
       pos.setXYZ(n,px,py,pz);
       uv.setXY(n,(k+.5+b*dx-a*dz)/columns,.5+a*dx+b*dz);
       color.setXYZW(n++,1,1,1,alpha)
     }
   }
 }
 const visible=[];
 return (story,s)=>{
   n=0;mesh.visible=false;visible.length=0;
   if(!story?.guided||story.q.chapter!==7||story.q.closed)return;
   const {cat,q}=story;
   const focus=cat.tread,reading=cat.reading,glow=s.tracking;
   if(focus&&!focus.wet&&glow>.031){
     const x=focus.x/8,z=focus.y/8;
     const r=.428*smooth(0,.39,reading)*glow;
     if(r>.04)view.uniforms.pressed.value.set(x,height(x,z),z,r*r)
   }
   const reach=4.94+8.2*glow;
   for(let i=q.marks.length-1;i>=0;i--){
     const p=q.marks[i];
     const d=hypot(p.x/8-s.x,p.y/8-s.z);
     if(d>reach||p.life<=0)continue;
     // Keep every original sample in the simulation. If a tiger doubles
     // back over a print, the newer set of toes belongs on top.
     const under=p!==focus&&visible.some(m=>(p.x-m.x)**2+(p.y-m.y)**2<11);
     if(under)continue;
     visible.push(p)
   }
   for(let j=visible.length-1;j>=0;j--){
     const p=visible[j],x=p.x/8,z=p.y/8;
     const age=clamp(p.age/p.life),d=hypot(x-s.x,z-s.z),fresh=p===focus;
     const len=hypot(p.dx,p.dy);
     const dx=len?p.dx/len:0,dz=len?p.dy/len:-1;
     const alpha=(1-smooth(reach-2,reach,d))*clamp(1-age);
     if(p.wet){
       const w=.98+.247*clamp(p.age/2);
       draw(x,z,dx,dz,5,w,alpha*(.327+.53*glow),.026,true);
       continue
     }
     const weak=p.age>98||age>.68;
     const t=fresh?3:weak?1:2;
     const scale=(.995+.309*glow)*(1+.61*glow*smooth(2.46,11.4,d));
     const lit=p.blood?1:smooth(.054,.832,glow);
     const opacity=fresh?.97*(1-smooth(.67,1,age)):.89*alpha;
     if(lit<.998)draw(x,z,dx,dz,0,scale,opacity*(1-lit),.015,false);
     if(lit>.001)draw(x,z,dx,dz,p.blood?4:t,scale,opacity*lit,.016,false);
     if(fresh&&glow>.174&&reading>.005&&reading<1){
       draw(x,z,dx,dz,6+floor(16*reading),scale*1.234,glow,.024,false);
     }
   }
   if(!n)return;
   mesh.visible=true;
   geo.setDrawRange(0,n*1.5);
   for(const attribute of [pos,uv,color]){
     attribute.clearUpdateRanges();attribute.addUpdateRange(0,n*attribute.itemSize);
     attribute.needsUpdate=true
   }
 }
}
