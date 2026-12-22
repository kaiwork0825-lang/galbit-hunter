import {keepQuills} from './two-quills.mjs';
import {keepThread} from './last-night/kept-thread.mjs';
import {keepsake} from './river-fold.mjs';
import {T,group,V} from '../art/hunter/voxel.mjs';
import {sin,cos,PI,mix,smooth,rng} from './land.mjs';
import {fieldBrush} from './field-hands.mjs';
import {glove} from './wool-glove.mjs';
import {photograph,trailMap,mug} from './keepsakes.mjs';
import {huntingPiece,oldNotebook} from './hearth-tools.mjs';
import {cover} from './first-paw.mjs';
import {stripedTuft} from './river-signs.mjs';
import {sketch} from './logger-sketch.mjs';
import {pages} from './last-book.mjs';
import {study} from './watercolours.mjs';

// Use the geometry and ink the hunter actually found. Each display object
// has a pivot, a visible size in metres and optional pivots for the hands.
function paper(parent,source,name,x,y,z,w,h){
 const texture=source.isTexture?source:new T.CanvasTexture(source);
 texture.magFilter=T.NearestFilter;texture.colorSpace=T.SRGBColorSpace;
 const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,alphaTest:.34}));
 face.name=name;face.position.set(x,y,z);parent.add(face);return face
}
function ink(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 g.fillStyle='#f0d6a2';g.fillRect(0,0,w,h);g.fillStyle='#633820';
 g.textBaseline='middle';g.textAlign='center';g.font=MenuArt.font(19,'journal');
 return g
}

export function rubbing(q,kind,targets){
 const spread=kind==='pair',W=spread?480:336,H=spread?262:224,g=ink(W,H);
 const n=spread?2:1;
 for(let i=0;i<n;i++){
   const w=W/n,x=w*i,dx=x+w/2;
   const id=spread?i?'lakeB':'lakeA':'falls';
   const title=spread?i?'동쪽 물자리':'북쪽 물자리':'구름 폭포';
   g.fillStyle='#b87d46';g.fillRect(x+6,6,w-12,H-12);
   g.fillStyle='#ffe2ae';g.fillRect(x+8,8,w-16,H-16);
   g.fillStyle='#62351e';g.fillText(title,dx,25);
   const picture=study(g,q.studies?.[id],x+15,42,w-30,spread?111:158);
   if(!picture||spread){
     g.save();g.translate(dx,picture?204:H/2+13);
     const scale=picture?3.17:4.76;
     if(targets&&spread&&i===q.lake){
       const mid=picture?204:H/2+13;
       targets.push({x:dx+18*scale,y:mid-8*scale},{x:dx-11*scale,y:mid+scale})
     }
     g.scale(scale,scale);
     StoryArt.comparison(g,{q},'pair',spread?i:q.lake,0);g.restore();
     if(spread&&i!==q.lake&&q.smallPaw===id){
       g.save();g.translate(x+32,H-29);g.scale(1.273,1.273);
       g.rotate(-.37);StoryArt.paw(g,'plain','#8d4d28');g.restore()
     }
   }
 }
 return g.canvas
}
function heel(){
 const g=ink(508,542);g.scale(2,2);
 g.fillText('돌아온 길',127,27);
 g.fillStyle='#915634';g.fillRect(25,50,204,2);
 g.save();g.translate(127,145);g.scale(6.91,6.91);
 StoryArt.comparison(g,{},'echo',1);g.restore();
 g.font=MenuArt.font(15,'journal');g.fillStyle='#824525';
 g.fillText('장화 위에 다시 찍힌 자국',127,242);
 return g.canvas
}
function mount(ctx,title,source,w,h,page=false){
 const {box,finish,node}=ctx.brush(ctx.stage,title);
 const border=.022;
 box(0,-h/2-border,-.024,w+border*2,h+border*2,.034,page?0x693821:0x9c613d);
 box(0,-h/2-.007,-.005,w+.014,h+.014,.016,0xefcf90);
 if(page){
   box(-w/2-.013,-h/2-.015,-.006,.029,h+.03,.037,0x583626);
   box(w*.236,-h/2-.061,-.015,.024,.058,.008,0x96321d);
   for(let j=0;j<3;j++)box(0,-.37*h+.347*h*j,.008,.026,.01,.012,0x9f5528)
 }
 ctx.paper(node,source,'수첩 속 그림',0,0,.005,w,h);
 const hold=glove(ctx,node,-1);hold(-.5*w,-h*.384,-.004,1,-.193,.941);
 if(w>.473){const brace=glove(ctx,node,1);brace(.5*w,-h*.392,-.004,1,-.145,.958)}
 return {node:finish(),w:w+.054,h:h+.054}
}

export function lodgeKey(ctx,parent){
 const {node,box,finish}=ctx.brush(parent,'황동 열쇠');
 const edge=0x99572a,lit=0xf7c365,brass=0xd69738;
 for(let i=0;i<24;i++){
   const a=i*PI/12,x=.037*cos(a),y=.037*sin(a);
   box(x,y+.057,0,.015,.017,.015,i<12?lit:brass)
 }
 box(0,.038,0,.023,.014,.021,edge);
 box(0,-.107,0,.018,.149,.017,brass);
 box(-.006,-.104,.009,.005,.145,.004,0xffe88b);
 for(const y of [.018,.033,-.055]){
   box(0,y,.001,.03,.009,.021,edge);
   box(0,y+.003,.003,.031,.006,.021,lit)
 }
 for(const y of [-.097,-.077]){
   box(.018,y,0,.033,.014,.014,brass);
   box(.034,y,0,.012,.018,.014,lit)
 }
 return finish()
}

function sample(ctx,c){
 const {box,node,finish}=ctx.brush(ctx.stage,'기름종이에 눌러 담은 표본');
 box(0,-.162,-.017,.245,.334,.022,0x9b693c);
 box(0,-.151,-.002,.234,.311,.009,0xe1b878);
 box(0,-.141,.005,.211,.291,.008,0xffe5a4);
 box(-.016,.112,.037,.118,.037,.015,0xb07936);
 box(-.018,.131,.047,.121,.009,.007,0xc6954e);
 box(-.036,.111,.054,.013,.035,.005,0x784729);
 const fur=group(node,'검은 띠가 있는 털',-.046,.13,.01);
 stripedTuft(fur,ctx.material,rng(c.runSeed^0x682));
 fur.scale.set(.713,.775,.395);
 const hold=glove(ctx,node,-1);hold(-.117,-.121,.001,1,-.09,.709);
 return {node:finish(),w:.267,h:.36,update:t=>{fur.rotation.z=.02*sin(2.1*t)}}
}
function shelter(ctx,key){
 const item=Storyline.keepsakes.indexOf(key);
 if(item===1){
    const node=group(ctx.stage,key),cup=mug(ctx,node,true);
    cup.position.y=-.089;
    const hold=glove(ctx,node,-1);hold(-.126,-.053,0,1,.014,.566);
    return {node,w:.312,h:.246,yaw:.375,pitch:.293}
 }
 const init=[photograph,null,huntingPiece,trailMap,oldNotebook][item];
 const update=init(ctx),anchor=V(),node=ctx.stage.getObjectByName(['눈 덮인 사진','','도윤의 엽총','접힌 지도','도윤이 남긴 일지'][item]);
 for(const obj of ctx.stage.children)obj.visible=obj===node;
 const w=[.599,0,1.361,.555,.576][item],h=[.59,0,.313,.622,.43][item];
 if(item===2){
   const brace=glove(ctx,node,1);brace(.235,-.105,.024,1,-.093,1.234)
 }
 if(item===4){
   const hand=glove(ctx,node,1);hand(.246,-.137,.044,1,-.098,.69)
 }
 return {node,w,h,update:t=>{
   update(1,t+.195,t,anchor,{detail:false,visited:[1,2,4]});
   node.position.set(0,0,0);
   if(item===4)node.rotation.set(-.112,.033,-.027);
   if(item===2)node.rotation.set(.072,.027,-.153)
 }}
}
function create(ctx,c,key){
 const q=c.tale.q;
 switch(key){
  case '기름종이 수첩':{
    const {node,hold}=cover(ctx,ctx.stage);
    hold(-.136,-.127,0,1,-.099,.714);
    return {node,w:.325,h:.41,update:keepQuills(ctx,node,c)}
  }
  case '검은 띠가 있는 털':return sample(ctx,c);
  case '한솔의 목탄화':{
    const {texture,draw}=sketch();draw(6);
    return mount(ctx,key,texture,.533,.293,true)
  }
  case '물가의 초상':return mount(ctx,key,rubbing(q,'falls'),.459,.306);
  case '호숫가의 탁본 두 장':return mount(ctx,key,rubbing(q,'pair'),.607,.329,true);
  case '황동 열쇠':{
    const node=lodgeKey(ctx,ctx.stage);
    const hold=glove(ctx,node,1);hold(.026,-.081,.005,1,-.046,.504);
    return {node,w:.187,h:.274}
  }
  case '겹쳐진 발자국':{
    const item=mount(ctx,key,heel(),.291,.31);
    if(q.missedSleeve){
       const tug=keepThread(ctx,item.node,c);
       item.update=(t,still,tilt)=>tug(t,tilt)
    }
    return item
  }
  case '여울강 쪽지':return keepsake(ctx,q,false);
  case '다시 펼친 여울강 쪽지':return keepsake(ctx,q,true);
  case '마지막 장':{
    const {texture,redraw}=pages(q);redraw(13);
    return mount(ctx,key,texture,.645,.29,true)
  }
  default:if(Storyline.keepsakes.includes(key))return shelter(ctx,key)
 }
 return mount(ctx,key,heel(),.27,.29)
}

// A near camera keeps the paper out of the wall, even in a tent or
// on a reed bank. Convert the shared field palette to linear light once.
export function articleRenderer(view,c){
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(48,16/9,.025,5);
 if(__DEBUG__)view.articleScene=scene;
 const turn=group(scene,'손에 든 물건');
 const fill=new T.HemisphereLight(0xfff1d5,0xccc1bd,1.85);
 const sun=new T.DirectionalLight(0xffebc2,2.118);
 sun.position.set(-3,4,2);scene.add(fill,sun);
 const sky=new T.DirectionalLight(0xc9e7ff,.945);
 sky.position.set(2,1,-4);scene.add(sky);
 const pigment=new T.MeshLambertMaterial({vertexColors:true});
 const brush=fieldBrush(pigment).brush,cache=new Map(),color=new T.Color();
 function assemble(key){
   const stage=group(turn,'수집품 · '+key);
   const article=create({stage,paper,brush,material:pigment},c,key);
   stage.traverse(o=>{
     if(!o.isMesh||o.material!==pigment)return;
     const geo=o.geometry,a=geo.attributes.tint,colors=new Float32Array(a.count*3);
     for(let i=0;i<a.count;i++){
       color.setRGB(a.getX(i),a.getY(i),a.getZ(i),T.SRGBColorSpace);
       color.toArray(colors,i*3)
     }
     geo.setAttribute('color',new T.BufferAttribute(colors,3));
   });
   const value={stage,...article};cache.set(key,value);
   return value
 }
 let previous=null,source=null;
 function release(){
   cache.forEach(o=>o.stage.traverse(m=>{
     if(m.isMesh){
       m.geometry.dispose();
       if(m.material!==pigment){m.material.map?.dispose();m.material.dispose()}
     }
   }));
   turn.clear();cache.clear();previous=null
 }
 function paint(key,t,rise,close,tilt,still=false){
   if(c.tale.q!==source){release();source=c.tale.q}
   const o=cache.get(key)||assemble(key);
   if(previous&&previous!==o)previous.stage.visible=false;
   previous=o;o.stage.visible=true;
   o.update?.(t,still,tilt);
   const scale=Math.min(mix(.739,1.139,close)/o.w,mix(.477,.604,close)/o.h);
   o.stage.scale.setScalar(scale);
   const drop=1-rise,breath=sin(t*1.769),night=view.uniforms.night.value;
   fill.intensity=1.97-.624*night;sun.intensity=2.34-1.155*night;
   turn.position.set(mix(-.267,0,close)+.126*drop,.003+.004*breath-.904*drop,-1.046+.083*drop);
   turn.rotation.set((o.pitch??-.11)+.019*cos(t*1.24)-drop*.484,
     (o.yaw??.098)*(1-.79*close)+.039*sin(t*.923)+tilt*.399,.016*breath-.271*drop,'YXZ');
   view.gpu.clearDepth();view.gpu.render(scene,eye)
 }
 return {paint,release,scene}
}
