import {T} from '../art/hunter/voxel.mjs';
import {floorY,height,deck,atan2,PI,clamp,sin,cos,distance} from './land.mjs';

// Use the original cuts, including webbing, split hooves, three toes and
// the sample/den symbols. Rotate each impression by the actual direction of travel.
function stamp(kind,type,on){
 const c=document.createElement('canvas');c.width=c.height=48;
 const g=c.getContext('2d');
 g.imageSmoothingEnabled=false;
 if(on){g.shadowColor='#ff502c';g.shadowBlur=5}
 const b={x:24,y:24,dx:0,dy:-1,kind,type};
 if(type==='print')Footprints.draw(g,b,26,on?Footprints.warm:['#5b3c25','#9d7440','#b28a54','#37201a']);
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
 const geometry=new T.PlaneGeometry(1,1),path=new T.Group();
 view.skipReflection.push(path);view.scene.add(path);
 let count=0;
 function print(p,main=false){
  if(!p||count>=130)return;
  const x=p.x/8,z=p.y/8,d=distance(s,{x,z});
  if(d>(main?10+3*s.tracking:s.track?9:3))return;
  const glow=main||s.track&&c.track?.id===p.id;
  const kind=p.kind||'moon',type=p.type||'print',key=kind+type+glow;
  if(!ink.has(key))ink.set(key,stamp(kind,type,glow));
  const material=ink.get(key);
  if(glow)material.opacity=.89+.108*sin(s.t*4);
  let mesh=path.children[count++];
  if(!mesh){
   mesh=new T.Mesh(geometry,material);mesh.renderOrder=4;path.add(mesh)
  }
  mesh.visible=true;mesh.material=material;
  mesh.position.set(x,Math.max(.025,deck(x,z)?floorY(x,z):height(x,z))+.028,z);
  mesh.rotation.set(-PI/2,-atan2(p.dx||0,-(p.dy||-1)),0,'YXZ');
  mesh.scale.setScalar((main?.71:.41)*(glow?1+clamp((d-3)/8)*.93:1))
 }
 return function draw(hidden=false){
  path.visible=!hidden;
  if(hidden)return;
  count=0;

  const q=c.trailGuide;
  if(c.tale.guided&&c.tale.search?.id===c.tale.current.id){
   for(const p of c.tale.search.points)print({...p,dx:-cos(p.theta),dy:-sin(p.theta)},true)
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
