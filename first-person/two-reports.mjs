import {T} from '../art/hunter/voxel.mjs';
import {mix,sin,smooth,PI} from './land.mjs';
import {study} from './watercolours.mjs';

// Yulim only knows the hunter's drawing and two reports. Neither the
// identity nor the bank of the second tiger is available at this point.
const width=414,height=276,ochre='#81411e',night='#234e4f',ink='#492c1d';
const spots=[{x:91,y:122},{x:277,y:119},{x:84,y:251},{x:327,y:251}];
function report(q){
 const canvas=document.createElement('canvas');
 canvas.width=width;canvas.height=height;
 const g=canvas.getContext('2d');
 g.imageSmoothingEnabled=false;
 const box=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x|0,y|0,w,h)};
 const word=(str,x,y,size,col,max)=>{
   g.fillStyle=col;g.font=MenuArt.font(size,'journal');
   g.textAlign='center';g.textBaseline='middle';g.fillText(str,x,y,max)
 };
 box(0,0,414,276,'#ecc98e');
 box(8,8,158,172,'#bc915a');box(11,8,154,169,'#f9dc9d');
 box(176,8,229,172,'#b89968');box(179,8,226,169,'#f9e7b1');
 box(170,1,4,183,'#93643b4f');
 const r=Ecology.random(178314);
 for(let j=0;j<771;j++)box(r()*414,r()*276,2+6*r()|0,2,j%4?'#8c421715':'#fff9cf48');
 for(const [i,x] of [89,292].entries()){
   const w=i?204:129,y=54;
   box(x-w/2,y-2,w,3,i?night:ochre);
   word(i?'구름 폭포':'도윤의 그림',x,33,24,i?night:ink,w);
   if(!i){
     g.save();g.translate(x+7,112);g.scale(4.95,4.95);
     for(const a of [-.512,.512])for(const b of [-.512,.512]){
       g.save();g.translate(a,b);StoryArt.paw(g,'moon',ochre);g.restore()
     }
     StoryArt.paw(g,'moon','#e4b66a');g.restore();
     box(138,136,16,31,'#963b22');box(142,140,8,7,'#f1cd83');box(142,152,8,10,'#f1cd83')
   }else if(!study(g,q.studies?.falls,190,60,204,107)){
     // The camera can miss its sampling interval on a slow device.
     g.save();g.translate(x+7,112);g.scale(5.12,5.12);
     StoryArt.paw(g,'moon',night);g.restore()
   }
 }
 box(11,188,392,3,'#966534');
 for(const [i,x] of [84,329].entries()){
   const color=i?night:ochre;
   word(i?'은달 호수':q.seenAt?'구름 폭포':'황금 습지',x,218,24,color,123);
   box(x-57,239,114,2,color);box(x-2,237,4,12,color);
   box(x-6,248,12,6,color)
 }
 box(84,251,245,2,ink);
 box(152,211,111,54,'#bf8e52');box(155,209,105,52,ink);
 word(q.seenAt?.slice(-5)||'같은 시각',207,235,22,'#ffe4ab',95);
 return canvas
}

// A paper slipped over the rounded top of the board. The exposed map
// and its two targets stay still underneath the moving leaf.
export function firstReport(board){
 const face=board.getObjectByName('손에 펼친 지도');
 const {width:w,height:h}=face.geometry.parameters;
 const geo=new T.PlaneGeometry(w,h,8,44),a=geo.attributes.position,uv=geo.attributes.uv;
 const leaf=new T.Mesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide}));
 leaf.name='두 사람이 그린 범';leaf.visible=false;leaf.frustumCulled=false;
 board.add(leaf);
 let session,value,previous,progress;
 function curl(k){
   if(k===progress)return;
   progress=k;
   const rad=1.09,arc=PI*rad;
   for(let j=0;j<a.count;j++){
     const u=uv.getX(j),v=uv.getY(j);
     const d=(1-v)*h-(h+arc)*k+(u-.5)*sin(k*PI)*1.021;
     let y=h*.5-d,z=.237;
     if(d<0){
       const theta=Math.min(PI,-d/rad);
       y=h*.5+rad*sin(theta)+Math.min(0,d+arc);
       z-=rad*(1-Math.cos(theta))
     }else z+=.319*sin(PI*d/h)*sin(k*PI);
     a.setXYZ(j,w*(u-.5),y,z)
   }
   a.needsUpdate=true;geo.computeVertexNormals()
 }
 function present(c,m){
   if(session===m)return;
   session=m;previous=-1;
   const q=c.tale.q,code=(q.studies?.falls||'')+(q.seenAt||'');
   if(!leaf.material.map||value!==code){
     value=code;
     const map=new T.CanvasTexture(report(q));
     map.colorSpace=T.SRGBColorSpace;map.magFilter=T.NearestFilter;
     leaf.material.map?.dispose();leaf.material.map=map;leaf.material.needsUpdate=true
   }
 }
 function guide(c,m,card,a,clock){
   card.lowerHand=card.liftTip=0;
   if(!m||m.node?.id!=='lake'||!c.tale.q.printRead){
     leaf.visible=false;session=null;return
   }
   const next=m.at===1,flip=next?smooth(.063,.733,clock):0;
   leaf.visible=flip<1;
   if(!leaf.visible)return;
   present(c,m);curl(flip);
   const t=next?m.handTime-m.reportTime:c.now-m.reportTime;
   const first=smooth(2.235,2.972,t),second=smooth(3.537,4.297,t),last=smooth(4.878,5.892,t);
   const i=second?(last?2:1):0,f=last||second||first;
   const left=spots[i],right=spots[i+1];
   const x=mix(left.x,right.x,f),y=mix(left.y,right.y,f)-sin(PI*f)*(i===1?6:16);
   const lift=next?smooth(.018,.377,clock):0,pull=next?smooth(.345,.712,clock):0;
   card.point.x=mix(mix(x,99,lift),card.point.x,pull);
   card.point.y=mix(mix(y,26,lift),card.point.y,pull);
   card.lowerHand=(.82+2.19*second)*(1-lift);
   card.liftTip=.068+.297*sin(PI*flip);
   const point=smooth(1.029,1.837,t)*smooth(7.361,6.478,t);
   card.press=mix(Math.max(point,lift),card.press,pull);
   if(!next&&previous>=0&&t-previous<.31){
     for(const beat of [1.916,3.043,4.381,5.941]){
       if(previous<beat&&beat<=t)MarshAudio.grove('mapTap',a.x/8,a.y/8,beat>4?.717:.538)
     }
   }
   if(next&&flip>.06&&!m.slipped){m.slipped=true;MarshAudio.play('oilWipe',-.157)}
   previous=t
 }
 return {guide,hide(){leaf.visible=false;session=null}}
}
