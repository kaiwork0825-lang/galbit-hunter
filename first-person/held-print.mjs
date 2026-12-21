import {T,group} from '../art/hunter/voxel.mjs';
import {fieldBrush} from './field-hands.mjs';
import {glove} from './wool-glove.mjs';
import {sin,cos,smooth,min} from './land.mjs';

// A print raised by the hunter while the resident is talking. The picture,
// pencil caption, paper rim and hand move under the same wrist transform.
export function holdingPrint(view){
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(48,16/9,.024,4);
 const wrist=group(scene,'관찰 사진을 쥔 손');
 const ink=new T.MeshLambertMaterial({vertexColors:true}),ctx=fieldBrush(ink);
 const hand=glove(ctx,wrist,-1);
 hand(-.137,-.031,0,1,-.136,.716);
 const {box,finish}=ctx.brush(wrist,'인화지 테두리');
 box(0,-.101,0,.286,.202,.004,0xad8a54);
 box(0,-.098,0,.291,.197,.004,0xd8be93);
 finish();
 const tone=new T.Color();
 wrist.traverse(o=>{
    if(!o.isMesh)return;
    const a=o.geometry.attributes.tint,colors=new Float32Array(a.count*3);
    for(let i=0;i<a.count;i++){
      tone.setRGB(a.getX(i),a.getY(i),a.getZ(i),T.SRGBColorSpace).toArray(colors,i*3)
    }
    o.geometry.setAttribute('color',new T.BufferAttribute(colors,3))
 });
 const mount=document.createElement('canvas');mount.width=288;mount.height=198;
 const g=mount.getContext('2d');g.imageSmoothingEnabled=false;
 const atlas=new T.CanvasTexture(mount);atlas.colorSpace=T.SRGBColorSpace;
 atlas.magFilter=T.NearestFilter;atlas.minFilter=T.LinearMipmapLinearFilter;
 const print=new T.Mesh(new T.PlaneGeometry(.288,.198),new T.MeshBasicMaterial({map:atlas}));
 print.name='방금 본 모습';print.position.z=.0025;wrist.add(print);
 const fill=new T.HemisphereLight(0xffedd6,0xc8bebe,1.78);
 const key=new T.DirectionalLight(0xffeacf,1.94);key.position.set(-2,4,3);
 scene.add(fill,key);
 if(__DEBUG__)view.printView=scene;
 let age=0,prior;
 return (dt,img,note,q)=>{
   if(!img){
      prior=null;age=0;wrist.visible=false;return
   }
   if(prior!==img){
     g.fillStyle='#f4e2b7';g.fillRect(0,0,288,198);
     g.fillStyle='#5b3e27';g.fillRect(13,11,262,150);
     g.drawImage(img,16,14,256,144);
     g.font='bold 15px Galmuri,monospace';g.textBaseline='middle';g.textAlign='left';
     g.fillStyle='#463325';g.fillText(Contracts.name(q),17,178,118);
     g.textAlign='right';g.fillStyle='#564738';g.fillText(note.clock+'   '+note.distance+' m',271,178,125);
     g.fillStyle='#b17b4c';g.fillRect(7,32,2,19);g.fillRect(132,193,26,1);
     atlas.needsUpdate=true;
     prior=img;age=0
   }
   age+=min(dt,.103);
   const rise=smooth(.09,.774,age);
   wrist.visible=rise>.001;
   if(!wrist.visible)return;
   const dark=view.uniforms.night.value;
   fill.intensity=1.74-.8*dark;key.intensity=2.14-1.23*dark;
   print.material.color.setRGB(1-.318*dark,.984-.281*dark,.946-.157*dark);
   wrist.position.set(-.215-.047*(1-rise)+.004*sin(age*1.2),-.137-.297*(1-rise)+.004*sin(age*1.53),-.55+.067*(1-rise));
   wrist.rotation.set(-.241-.43*(1-rise)+.018*sin(age*1.11),.201+.023*cos(age*.91),-.086-.148*(1-rise)+.011*sin(1.46*age),'YXZ');
   view.gpu.clearDepth();view.gpu.render(scene,eye)
 }
}
