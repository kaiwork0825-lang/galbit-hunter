import {trailGarden} from './spoor.mjs';
import {moonMarks} from './moon-marks.mjs';
import {T} from '../art/hunter/voxel.mjs';
import {floorY,height,deck,atan2,PI,clamp,sin,cos,distance} from './land.mjs';

// Use the original cuts, including webbing, split hooves, three toes and
// the sample/den symbols. Rotate each impression by the actual direction of travel.
function stamp(kind,type,on,soil){
 const c=document.createElement('canvas');c.width=c.height=48;
 const g=c.getContext('2d');
 g.imageSmoothingEnabled=false;
 if(on){g.shadowColor='#ff502c';g.shadowBlur=5}
 const b={x:24,y:24,dx:0,dy:-1,kind,type};
 if(type==='boot'||type==='over'){
  g.fillStyle='#4d3429';g.fillRect(15,6,18,15);g.fillRect(15,27,18,9);
  g.fillStyle=on?'#ffdf71':'#b79b61';
  for(const y of [9,15,30])g.fillRect(18,y,12,3);
  if(type==='over')Footprints.draw(g,{...b,x:28,y:26},29,Footprints.red)
 }else if(type==='ripple'){
  g.fillStyle='#fffaeb';g.fillRect(8,23,24,3);g.fillRect(26,29,15,3)
 }else if(type==='blood'){
  Footprints.draw(g,b,26,Footprints.red);
  g.fillStyle='#a42614';g.fillRect(4,22,9,6);g.fillRect(7,31,3,3);
  g.fillStyle='#ee6541';g.fillRect(7,22,3,3)
 }else if(type==='print')Footprints.draw(g,b,26,on?Footprints.warm:
  soil==='drift'?['#7c92a5','#dae8eb','#5e7187','#e8f3ed']:
  soil?['#4c3626','#63432b','#2d211b','#b58550']:['#5b3c25','#9d7440','#b28a54','#37201a']);
 else{
  g.scale(3,3);b.x=b.y=8;
  Trails.ink(g,b,on?'#ff7955':'#d4ad72',on?'#731616':'#634632',true)
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.NearestFilter;
 map.anisotropy=4;
 return new T.MeshBasicMaterial({map,transparent:true,opacity:.93,depthWrite:false})
}
export function marks(view,game){
 const {s,c}=game,ink=new Map();
 const crossing=moonMarks(view),garden=trailGarden(view,s,c);
 const geometry=new T.PlaneGeometry(1,1),path=new T.Group();
 view.skipReflection.push(path);view.scene.add(path);
 let count=0;
 function print(p,main=false,soil=''){
  if(!p||count>=130||garden.near.has(p))return;
  const x=p.x/8,z=p.y/8,d=distance(s,{x,z});
  if(d>(main?10+3*s.tracking:soil?10:s.track?9:3))return;
  const glow=main||!soil&&s.track&&c.track?.id===p.id;
  const kind=p.kind||'moon',type=p.type||'print',key=kind+type+glow+(glow?'':soil);
  if(!ink.has(key))ink.set(key,stamp(kind,type,glow,soil));
  const material=ink.get(key);
  if(glow)material.opacity=.89+.108*sin(s.t*4);
  else if(soil)material.opacity=s.track?.96:.79;
  let mesh=path.children[count++];
  if(!mesh){
   mesh=new T.Mesh(geometry,material);mesh.renderOrder=4;path.add(mesh)
  }
  mesh.visible=true;mesh.material=material;
  mesh.position.set(x,Math.max(.025,deck(x,z)?floorY(x,z):height(x,z))+.028,z);
  mesh.rotation.set(-PI/2,-atan2(p.dx??0,-(p.dy??-1)),0,'YXZ');
  mesh.scale.setScalar((main?.71:soil?.61:.41)*(glow?1+clamp((d-3)/8)*.93:1))
 }
 return function draw(hidden=false){
  path.visible=!hidden;
  crossing(hidden?null:c.tale,s);
  garden.draw(hidden);
  if(hidden)return;
  count=0;

  const q=c.trailGuide;
  if(c.tale.guided&&c.tale.search?.id===c.tale.current.id){
   const plot=c.tale.search;
   const found=c.tale.q.traces.includes(plot.id);
   let next=null,reach=(TrailGuide.range+1+28*c.observation)**2;
   if(s.track&&!found)for(const p of plot.points){
     const r=(p.x-c.hero.x)**2+(p.y-c.hero.y)**2;
     if(r<=reach){next=p;reach=r}
   }
   for(const p of plot.points){
     const n=plot.k-p.k,age=c.now-plot.start-n*.26;
     const recall=s.track&&found&&n>=0&&n<=4&&age>=0&&age<2.5;
     print({...p,kind:plot.id==='pack'?'wolf':p.k%2?'tiger':'moon',
       dx:-cos(p.theta),dy:-sin(p.theta)},p===next||recall,plot.id)
   }
  }
  if(c.tale.guided&&c.tale.q.chapter===6){
   const signs=c.tale.q.boots;
   for(let i=(signs?.length||0)-1;i>=0;i--){
    const m=signs[i];
    const type=m.wet?'ripple':m.over?'over':'boot';
    print({...m,type},s.track||!!m.over)
   }
  }
  print(q?.clue,true);
  print(q?.flight,true);
  if(q?.wave)for(const p of q.wave.marks)print(p,true);
  for(const p of c.roaming.visible({x:c.hero.x-240,y:c.hero.y-135})){
   if(c.tutorial&&p.sign>c.quest.count)continue;
   if(p===q?.clue||p===q?.flight)continue;
   if(s.track||p.id===q?.id)print(p,p.id===q?.id&&s.track)
  }
  for(let i=count;i<path.children.length;i++)path.children[i].visible=false
 }
}
