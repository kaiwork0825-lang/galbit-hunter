import {sprig,pencil} from './ford-sprig.mjs';
import {reverse,sketchAnimal} from './print-back.mjs';
import {T,group} from '../art/hunter/voxel.mjs';
import {fieldBrush} from './field-hands.mjs';
import {glove} from './wool-glove.mjs';
import {sin,cos,smooth,min,clamp,PI} from './land.mjs';

// A print raised by the hunter while the resident is talking. The picture,
// pencil caption, paper rim and hand move under the same wrist transform.
export function holdingPrint(view){
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(48,16/9,.024,4);
 const wrist=group(scene,'관찰 사진을 쥔 손');
 const ink=new T.MeshLambertMaterial({vertexColors:true}),ctx=fieldBrush(ink);
 const card=group(wrist,'사진의 양면');
 const hand=glove(ctx,wrist,-1),right=glove(ctx,wrist,1);
 hand(-.137,-.031,0,1,-.136,.716);
 const {box,finish}=ctx.brush(card,'인화지 테두리');
 box(0,-.101,0,.286,.202,.004,0xad8a54);
 box(0,-.098,0,.291,.197,.004,0xd8be93);
 finish();
 const tone=new T.Color(),writing=pencil(ctx,wrist);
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
 print.name='방금 본 모습';print.position.z=.0025;card.add(print);
 const back=document.createElement('canvas');back.width=288;back.height=198;
 const draft=back.getContext('2d');draft.imageSmoothingEnabled=false;
 const verso=new T.CanvasTexture(back);verso.colorSpace=T.SRGBColorSpace;verso.magFilter=T.NearestFilter;
 const page=new T.Mesh(print.geometry,new T.MeshBasicMaterial({map:verso}));
 page.name='사진 뒤에 적은 말';page.position.z=-.0025;page.rotation.y=PI;card.add(page);
 const fill=new T.HemisphereLight(0xffedd6,0xc8bebe,1.78);
 const key=new T.DirectionalLight(0xffeacf,1.94);key.position.set(-2,4,3);
 scene.add(fill,key);
 if(__DEBUG__)view.printView=scene;
 let age=0,prior,days,letter,k=0,signing=-1,tip=0;
 return (dt,img,note,q,m)=>{
   if(!img&&!m){
      k=0;letter=null;signing=-1;writing(-1);
      prior=null;age=0;wrist.visible=false;return
   }
   const from=m?.returning?m:img||q;
   if(prior!==from){
     if(m?.returning)sprig(g,m,true);
     else{
       g.fillStyle='#f4e2b7';g.fillRect(0,0,288,198);
       g.fillStyle='#5b3e27';g.fillRect(13,11,262,150);
       if(img)g.drawImage(img,16,14,256,144);
       else{g.fillStyle='#ead4ab';g.fillRect(16,14,256,144);sketchAnimal(g,q,144,146,211,116)}
       g.font='bold 15px Galmuri,monospace';g.textBaseline='middle';g.textAlign='left';
       g.fillStyle='#463325';g.fillText(Contracts.name(q),17,178,118);
       g.textAlign='right';g.fillStyle='#564738';g.fillText(img&&note?note.clock+'   '+note.distance+' m':'관찰 스케치',271,178,125);
       g.fillStyle='#b17b4c';g.fillRect(7,32,2,19);g.fillRect(132,193,26,1);
     }
     atlas.needsUpdate=true;
     prior=from;age=0
   }
   age+=min(dt,.103);
   const rise=smooth(.09,.774,age);
   wrist.visible=rise>.001;
   if(!wrist.visible)return;
   if(m&&(m!==letter||days!==m.at)){
      signing=m.returning&&m.at===0&&m.signedAt!=null?0:-1;
      if(m.returning)tip=sprig(draft,m,false,signing===0?0:1);
      else reverse(draft,q,m);
      verso.needsUpdate=true;
      letter=m;days=m.at
   }
   if(!m)signing=-1;
   k=clamp(k+(m?1:-1)*dt/.936);
   const swap=smooth(.067,.948,k),turn=sin(PI*swap);
   card.rotation.set(-.092*turn,PI*swap,-.037*turn);
   // Roll the left edge forward. Release the corner below frame and
   // catch it with the other hand as the paper comes back level.
   hand(-.137+.09*turn,-.031-.025*turn,.102*turn,1-.69*turn,-.136+.34*turn,.716);
   right(.142-.03*turn,-.055,.112*turn,.791*turn,-.122,.66);
   if(signing>=0&&k>.98){
      const before=signing;
      signing+=min(dt,.12);
      if(signing>=.42&&before<=1.52){
         if(before<.42)MarshAudio.play('charcoal',-.187);
         tip=sprig(draft,m,false,clamp((signing-.42)/1.1));
         verso.needsUpdate=true
      }
      if(signing>=2.12)signing=-1
   }
   if(signing>=0&&k>.98)writing(signing,right,tip,Array.from(m.name).length);
   else writing(-1);
   const dark=view.uniforms.night.value;
   fill.intensity=1.74-.8*dark;key.intensity=2.14-1.23*dark;
   print.material.color.setRGB(1-.318*dark,.984-.281*dark,.946-.157*dark);
   wrist.position.set(-.215-.047*(1-rise)+.004*sin(age*1.2),-.137-.297*(1-rise)+.004*sin(age*1.53),-.55+.067*(1-rise));
   wrist.rotation.set(-.241-.43*(1-rise)+.018*sin(age*1.11),.201+.023*cos(age*.91),-.086-.148*(1-rise)+.011*sin(1.46*age),'YXZ');
   page.material.color.copy(print.material.color);
   wrist.position.y+=.007*swap-.143*turn;
   wrist.position.x+=.011*swap;
   wrist.position.z-=.048*swap+.044*turn;
   wrist.rotation.z+=.134*swap-.189*turn;
   if(m?.returning){
      const hold=m.at>=0?smooth(0,.641,age):0;
      const pen=signing>=0?smooth(0,.31,signing)*smooth(2.05,1.57,signing):0;
      wrist.rotation.z+=.078*pen;
      wrist.position.y+=.017*pen;
      wrist.position.z+=.027+.019*hold;
      wrist.position.x+=.014;
      wrist.position.y+=.005+.017*hold;
      wrist.rotation.x+=.078*hold
   }
   view.gpu.clearDepth();view.gpu.render(scene,eye)
 }
}
