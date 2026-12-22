import {crawl} from './river-crawl.mjs';
import {crocFrame} from './scutes.mjs';
import {wolfFrame,settleWolf} from './wolf-coat.mjs';
import {bearFrame,settleBear} from './bear-coat.mjs';
import {advanceStag,hoofBeat,supportStag} from './cloven.mjs';
import {contactShade} from './contact-shade.mjs';
import {underFirs} from './fir-arms.mjs';
import {stepAround,turnTracks} from './turn-paws.mjs';
import {groundPaws,boundBeat} from './paws.mjs';
import {anatomyFor,zoneAt} from './shot-zones.mjs';
import {otterLeaves} from './otter-leaf.mjs';
import {observingBank,bankEyes,ambushBearing} from './bank-eyes.mjs';
import {mallardPair} from './marsh-pair.mjs';
import {journey,flutter,skimming} from './mallard-flight.mjs';
import {inlet} from './mallard-reach.mjs';
import {swimRoute} from './ford-route.mjs';
import {marshFord} from './marsh-ford.mjs';
import {fordSite} from './ford-site.mjs';
import {bearVisit,atHive,honeyFrame} from './bear-visit.mjs';
import {hiveSite} from './maple-hive.mjs';
import {ridgeHerd} from './ridge-herd.mjs';
import {winterTrail} from './snow-line.mjs';
import {sails,splashFeet,skipHeight,wingsVisible,insideGlass} from './lake-sails.mjs';
import {swimLanes} from './swan-lanes.mjs';
import {springSite} from './spring-site.mjs';
import {wolfSpring,approachSpring,lapSpring,springPhoto} from './wolf-spring.mjs';
import {antlerPatch,settleStag,rubRack,barkTouch} from './antler-rub.mjs';
import {fishing,otterPhoto} from './otter-catch.mjs';
import {dig} from './rooting.mjs';
import {lowerDeer,drinkContact,drinkingStop} from './bank-drink.mjs';
import {packFlight} from './pack-flight.mjs';
import {denReturn} from './den-return.mjs';
import {wolfCalls} from './wolf-calls.mjs';
import {riverHunt} from './river-hunt.mjs';
import {T,V,vox,group} from '../art/hunter/voxel.mjs';
import {sin,cos,abs,min,max,hypot,PI,atan2,clamp,smooth,damp,angle,scale,bank,height,floorY,wet,deck,obstacleBetween} from './land.mjs';
import {stag,poseStag} from './stag.mjs';
import {mammal,poseMammal} from './mammals.mjs';
import {bird,poseBird} from './cranes.mjs';
import {beast,poseBeast,build as anatomy} from './reserve-fauna.mjs';

// Metres per voxel, centre of the chest, half-width, shadow length, stride.
// All positions, identities, activity and falls belong to the source census.
const shape={
 deer:      [stag,poseStag,.032,29,9,1.03,1.48],
 waterdeer: [stag,poseStag,.022,29,9,.67,1.18],
 boar:      [mammal,poseMammal,.034,18,10,.87,1.12],
 fox:       [mammal,poseMammal,.024,17,6,.52,.91],
 badger:    [mammal,poseMammal,.021,11,8,.46,.62],
 rabbit:    [mammal,poseMammal,.016,10,7,.26,.68],
 crane:     [bird,poseBird,.025,27,7,.41,1.1],
 duck:      [bird,poseBird,.020,10,6,.32,.51],
 swan:      [bird,poseBird,.029,11,8,.51,.72],
 pheasant:  [bird,poseBird,.017,10,6,.33,.48],
 snowhare:  [mammal,poseMammal,.018,10,7,.30,.79],
 ibex:      [stag,poseStag,.029,29,9,.88,1.29],
 mouflon:   [stag,poseStag,.026,29,9,.83,1.14],
 moose:     [stag,poseStag,.047,29,9,1.41,1.89],
 reindeer:  [stag,poseStag,.035,29,9,1.08,1.17]
};
for(const [kind,voxel,length,stride] of [
 ['otter',.018,.43,.58],['beaver',.020,.44,.53],['raccoon',.018,.39,.55],
 ['squirrel',.008,.16,.37],['wolf',.031,.77,1.32],['bear',.042,1.05,1.48],
 ['buffalo',.048,1.29,1.58],['lynx',.024,.60,.97],['leopard',.028,.76,1.28],
 ['tiger',.036,1.01,1.58],['croc',.040,1.39,1.01]
]){
 const [h,,r]=anatomy[kind];
 shape[kind]=[beast,poseBeast,voxel,h,r,length,stride];
}
const draft={crane:4.4,duck:7.25,swan:8.2,otter:10.5,beaver:13,croc:8.6};
const muzzleLength={croc:24,wolf:15,buffalo:15,bear:13,lynx:10,leopard:10,tiger:10,otter:10};
// Follow the same three-metre depth gradient used under the visible
// water. A shallow crossing still has paw contact. Farther out the
// shoulders settle at the waterline, with the muzzle free to breathe.
function waterline(a){
 const {kind}=a;
 if(draft[kind])return a.state==='submerged'&&kind==='croc'?14.95:draft[kind];
 const meta=shape[kind];
 if(!meta||meta[0]===bird)return 0;
 return meta[3]+meta[4]*(kind==='tiger'?.304:meta[0]===stag?.38:.162)
}
function depth(a,x,z,k,limit){
 if(draft[a.kind])return limit;
 const shallow=max(0,-bank(x,z));
 return min(limit,(.225*shallow+.324*smooth(.62,3.46,shallow))/k)
}

// In chapter seven the hidden animal is heard well before it can be hunted.
// This brief reflection in the undergrowth never participates in ray tests.
function glint(view){
 const rig=group(view.scene,'Moonlit brush');
 const leaf=vox(rig,'Leaf',0,0,0,.058);
 leaf.b(-7,-4,-3,7,3,2,'25261d',2).b(-7,-3,0,7,0,4,'292c22',1);
 for(let i=0;i<9;i++){
   const x=Math.round(10*sin(i*3.73)),y=Math.round(4+2*cos(i*1.48));
   leaf.b(x-3,y-2,-2,x+4,y+2,3,'414622',1)
    .b(x-2,y+1,-2,x+3,y+3,2,'71743a',1);
 }
 const foliage=leaf.build();
 foliage.material=foliage.material.clone();
 const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true});
 const eyes=vox(rig,'Glint',0,0,0,.045);
 for(const x of [-3,3])eyes.b(x-1,0,3,x+2,1,4,'ffb434').at(x,0,4,'fffec9');
 const gaze=eyes.build(mat);
 foliage.material.transparent=true;
 gaze.castShadow=foliage.castShadow=false;rig.visible=false;
 return (tale,t)=>{
   const a=tale?.cat?.shadow,eye=view.eye.position;
   rig.visible=!!(a&&tale.guided&&!tale.q.closed&&tale.modal?.node?.id!=='echo'&&tale.cat.glimmer>.01);
   if(!rig.visible)return;
   const x=a.x/scale,z=a.y/scale;
   rig.visible=hypot(eye.x-x,eye.z-z)>27/scale;
   rig.position.set(x+.035*sin(t*4.2),max(0,height(x,z))+.84,z);
   rig.rotation.y=atan2(eye.x-x,eye.z-z);
   mat.opacity=foliage.material.opacity=min(1,tale.cat.glimmer*1.7);
 }
}

export function wildlife(view,scene){
 scene.drinkingStop=drinkingStop(scene,shape,stag);
 const firs=underFirs(scene);
 if(__DEBUG__)view.firs=firs;
 const masters=new Map(),active=new Map(),ray=new T.Raycaster(),look=V(),delta=V();
 const shade=contactShade(view);
 const wakes=view.uniforms.impulses.value.slice(4),toe=V(),passers=view.uniforms.passers.value;
 const swimmers=view.uniforms.swimmers.value;
 const river=riverHunt(view,splash),wolves=wolfCalls(scene),seep=wolfSpring(scene,view),lake=sails(scene,view);
 const eddy=scene.eddy=otterLeaves(scene,view,splash);
 const ducks=mallardPair(scene,view),den=denReturn(scene,view),scatter=packFlight(scene,view);
 const herd=ridgeHerd(scene,view),apiary=bearVisit(scene,view),crossing=marshFord(scene,view);
 const animals={risks:[],update,sight,center,pond:ducks.pond,duckSubject:ducks.reframe,duckFrame(a,lens,box){
   const mate=ducks.mate;
   return mate&&ducks.frame(a,active.get(key(a)),active.get(key(mate)),lens,box)
 },fordLook(){
   const a=crossing.actor;
   return a&&crossing.glimpse(active.get(key(a)))
 },front(a){
   const d=active.get(key(a));
   if(d?.a!==a)return Infinity;
   // Depth is measured on the view axis, not along the ray. A bear's
   // snout or a crocodile's jaw can be well in front of the reticle.
   const m=new T.Matrix4(),box=new T.Box3();
   let near=Infinity;
   // Include tails and antlers even though hits on these are ignored.
   d.rig.traverseVisible(o=>{
     if(!o.isMesh)return;
     if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
     m.multiplyMatrices(view.eye.matrixWorldInverse,o.matrixWorld);
     box.copy(o.geometry.boundingBox).applyMatrix4(m);
     near=min(near,-box.max.z)
   });
   return near
 },fordFrame(a,lens,box){
   const d=active.get(key(a));
   return a===d?.a&&!d.dead&&crossing.snapshot(d,lens,box)
 },honeyFrame(a,lens,box){
   const d=active.get(key(a));
   if(a===d?.a&&!d.dead)return honeyFrame(apiary,d,view,lens,box)
 },observed(a,bounds){
   const d=active.get(key(a)),rig=d?.a===a&&d.rig;
   if(!rig||d.dead)return {};
   // The near hind leg is only identifiable from the injured side.
   // The rig faces local +Z, so its own right side is local -X.
   const favor=rig.userData.sparing>.48&&rig.worldToLocal(view.eye.position.clone()).x<0;
   const action=a.kind==='otter'?otterPhoto(a,view,bounds):a.kind==='wolf'?springPhoto(a,view,bounds):null;
   const wings=wingsVisible(rig,view,bounds);
   return {...action==='spring'?{spring:true}:{},favor,wings,unfold:rig.userData.display>.095,
     ...(!wings&&rig.userData.display>.76?{cutWing:true}:{}),
     fish:action==='held',...action==='leap'?{leap:true}:action==='dip'?{dive:true}:{}}
 },head(a){
   const d=active.get(key(a));return d?.a===a?d.mouth.getWorldPosition(V()):center(a)
 },onDrive:null,onRub:null,onSip:null,onDig:null,onDrop:null,onPlant:null,onFrost:null,onSplash:null,onForage:null,onHoof:null,onPaw:null,onWild:null};
 if(__DEBUG__)animals.inlet=inlet;
 if(__DEBUG__)animals.ducks=ducks.info;
 if(__DEBUG__)animals.ford=crossing.info;
 if(__DEBUG__)animals.fordSite=fordSite;
 if(__DEBUG__)animals.swimRoute=swimRoute;
 if(__DEBUG__)animals.honey=apiary.info;
 if(__DEBUG__)animals.hiveSite=hiveSite;
 if(__DEBUG__)animals.lake=lake;
 if(__DEBUG__)animals.insideGlass=insideGlass;
 if(__DEBUG__)animals.herd=herd.info;
 if(__DEBUG__)animals.ridgeStag=a=>active.get(key(a));
 if(__DEBUG__)animals.winterTrail=winterTrail;
 if(__DEBUG__)animals.swimLanes=swimLanes;
 if(__DEBUG__)animals.springSite=springSite;
 if(__DEBUG__)animals.spring=a=>a?active.get(key(a))?.seep:seep.site;
 if(__DEBUG__)animals.rubbing=a=>active.get(key(a))?.rub;
 if(__DEBUG__)animals.antlerPatch=a=>{
   const d=active.get(key(a));
   return d?.a===a&&!d.dead&&d.kind==='deer'?antlerPatch(d,d.rig.position.y):null
 };
 const muzzle=V();
 const key=a=>a.coat==='halfear'?'halfear':a.uid??a;
 const glimpse=glint(view);
 let frame=0,clock=0,near,far,firstSwim,lastSwim;
 function create(a){
   const {kind,coat}=a,[build,pose,voxel,h,r,length,stride]=shape[kind];
   const hen=kind==='duck'&&ducks.hen(a);
   const bulk=kind==='bear'?bearFrame(a.scale||1):kind==='wolf'?wolfFrame(a.scale||1):kind==='croc'?crocFrame(a.scale||1):undefined;
   // Fallen animals keep their size and antler state in the original save.
   const calf=build===stag&&(a.young??(a.bare&&a.scale<.848));
   const variant=kind+'/'+(hen?'partner':coat||'')+(bulk!==undefined?'/'+bulk:calf?'/calf':'');
   if(!masters.has(variant))masters.set(variant,build(kind,coat,hen||calf||bulk));
   const rig=masters.get(variant).clone(),body=[],feet=[],soles=[],size=a.scale||1;
   const k=voxel*size;
   rig.scale.setScalar(k);
   rig.traverse(o=>{
     if(!o.isMesh)return;
     if(o.name.startsWith('Antler'))o.visible=!(a.bare??Wildlife.bare(a));
     else if(!/Tail|_ear|hoof|Flight|Brush|Pinna|Fang|Webbing|Shank|Paw|Horn|Minnow|Whiskers/.test(o.name))body.push(o);
     // Follow toes after posing, including any scale applied to juveniles.
     // The rigs build the right foot first, then the left.
     if(o.name==='Webbing'||o.name.startsWith('Split_hoof_')||o.name==='Paw'){
       if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
       const box=o.geometry.boundingBox,pad=box.getCenter(V());pad.y=box.min.y;
       const f={mesh:o,pad,rad:max(.052,.027+(box.max.x-box.min.x)*k*.973),
         span:max(.062,.034+(box.max.z-box.min.z)*k*.836)};
       soles.push(f);
       if(o.name==='Webbing'||o.name.startsWith('Split_hoof_Fore')||
          o.name==='Paw'&&o.parent.parent.position.z>0)feet.push(f)
     }
   });
   rig.userData.presentDay=true;view.scene.add(rig);
   const yaw=(a.id===8711&&kind==='croc'?ambushBearing(scene,a):null)??(a.face||1)*1.32;
   const mouth=rig.getObjectByName(build===stag?'Poll':build===bird?'BillTip':build===mammal?'Nose':'Skull')||rig;
   const bodyStride=build===stag||kind==='bear'||kind==='wolf'||build===mammal&&kind!=='rabbit'&&kind!=='snowhare';
   const tail=kind==='beaver'?rig.getObjectByName('Switch0'):null;
   return {kind,coat,hen,size,bulk,rig,soles,feet,body,mouth,tail,support:kind==='croc'?crawl(rig,(x,z)=>deck(x,z)||wet(x,z)?max(0,floorY(x,z)):max(0,view.cellTop(x,z))):groundPaws(rig),zones:anatomyFor(rig,kind,anatomy[kind]),pose:pose(rig),h,r,k,length:length*size,stride:bodyStride?stride*size:kind==='croc'?.838*size:stride,
     yaw,side:1,cycle:0,graze:0,alert:0,walk:0,turn:0,x:a.x/scale,z:a.y/scale,
     at:V(),phase:a.phase||0,depth:null,snarl:0,rest:0};
 }
 function remove(d){
   view.scene.remove(d.rig);d.soak?.dispose();d.fishing?.dispose();eddy.remove(d);
 }
 // A single material per wet rig keeps its coat damp as it climbs
 // back ashore. The dry master and every other animal stay untouched.
 function wetCoat(d,swim,dt){
   if(!d.soak){
     if(swim<.05)return;
     d.rig.traverse(o=>{
       if(!o.isMesh||!o.material.isMeshStandardMaterial)return;
       if(!d.soak){
         d.original=o.material;d.soak=o.material.clone();
         d.soak.name='물 먹은 털';d.soaked=0
       }
       if(o.material===d.original)o.material=d.soak
     });
     if(!d.soak)return
   }
   d.soaked=damp(d.soaked,swim,swim>d.soaked?5.27:.204,dt);
   d.soak.color.copy(d.original.color).multiplyScalar(1-.269*d.soaked);
   d.soak.roughness=d.original.roughness-.315*d.soaked
 }
 function splash(x,z,strength,kind,quiet=false,fan){
   const now=view.uniforms.clock.value;
   let first=wakes[0];
   for(const wave of wakes)if(wave.z<first.z)first=wave;
   if(!fan&&now-first.z<.53)return;
   first.set(x,z,now,strength);
   if(!quiet)animals.onSplash?.(x,z,strength,kind,fan)
 }
 // Sample each crane toe in world space. A fast push can cover a
 // quarter metre between frames, so interpolate back to the waterline.
 function craneFeet(d,air,dt,ds){
   const valid=d.footFrame===frame-1&&dt>0&&dt<=.22&&ds<1.7;
   if(!valid&&dt>0)d.landingUntil=0;
   if(air)d.landingUntil=clock+.19;
   for(const f of d.feet){
     const last=f.water??=V();
     toe.copy(f.pad).applyMatrix4(f.mesh.matrixWorld);
     if(valid&&clock<d.landingUntil&&(last.y<0)!==(toe.y<0)&&Math.abs(toe.y-last.y)<1.12){
       const u=last.y/(last.y-toe.y),x=last.x+(toe.x-last.x)*u,z=last.z+(toe.z-last.z)*u;
       if(wet(x,z)&&height(x,z)<=0&&floorY(x,z)<=0){
         const lift=toe.y>last.y,force=lift?.54:.42;
         animals.onDrive?.(x,z,force,.76*sin(d.yaw),.76*cos(d.yaw),lift?.55:.44)
       }
     }
     last.copy(toe)
   }
   d.footFrame=frame
 }
 function footfall(d,ds,dt,previous,jump){
   if(!dt||dt>.25||ds<.0001||ds>1.35)return;
   // Waders sweep their feet backwards after the first quarter-turn.
   // Swimmers trail the same rings from alternating paddles.
   const rear=d.kind==='beaver'&&d.depth>9;
   const bird=d.feet[0]?.mesh.name==='Webbing',offset=rear?-.39:bird?.32:0;
   const frequency=jump?1:2;
   const beat=Math.floor(d.cycle*frequency+offset);
   const pair=d.pawRun?boundBeat(d,toe):d.mouth.name==='Poll'?hoofBeat(d,previous):undefined;
   if(pair===-1||pair===undefined&&beat===Math.floor(previous*frequency+offset))return;
   const foot=rear?d.soles[(beat%2)*2]:pair===undefined?d.feet[(beat+(bird?1:0))%2]:d.soles[pair];
   if(!foot)return;
   toe.copy(foot.pad).applyMatrix4(foot.mesh.matrixWorld);
   const {x,z}=toe;
   if(!wet(x,z)||height(x,z)>0||floorY(x,z)>0){
     // Local -X is the animal's right side in the rig, irrespective
     // of where the hunter or the camera happens to be.
     const right=cos(d.yaw)*(x-d.rig.position.x)-sin(d.yaw)*(z-d.rig.position.z)<0;
     const speed=min(5,ds/dt);
     const soil=animals.onPlant?.(d.a,x,z,d.yaw,right,speed);
     if(d.kind==='reindeer'){
       const snow=soil==='snow',level=(snow?.81:.67)*(.9+.14*sin(d.phase+2.77*beat));
       MarshAudio.grove(snow?'snowHoof':'caribou',x,z,level*min(1.27,.71+.23*speed))
     }
     if(shape[d.kind][0]===stag||d.kind==='buffalo')animals.onHoof?.(x,z,speed,d.length,soil,pair>=2&&d.rig.userData.slope?.run<=.038);
     else animals.onPaw?.(d.kind,x,z,speed,d.length,soil);
     return
   }
   const paddling=draft[d.kind]&&d.kind!=='crane'||d.depth>d.h*.68;
   const strength=!paddling?min(1,.36+d.length*.32+.11*min(ds/dt,2)):
     draft[d.kind]?.13+.055*min(ds/dt,1):.207+.218*min(ds/dt/3,1)*d.length;
   if(!draft[d.kind]&&paddling&&d.length>.677&&beat%3===1)
     MarshAudio.grove('swimStroke',x,z,min(1.09,.54+d.length*.39)*(.83+.17*cos(d.phase+beat*.783)));
   // The crocodile's tail drives its swimming stroke.
   splash(x,z,strength,d.kind,d.kind==='croc')
 }
 function action(d,cue,range){
   const {kind,mouth,tail}=d;
   if(cue==='bathe'){
     const {x,z}=d.rig.position;
     if(wet(x,z)&&floorY(x,z)<=0)splash(x,z,.42,kind);
     cue='wing'
   }
   if(cue==='wing'||cue==='preen')muzzle.copy(d.at);
   else if(cue==='slap'&&tail)muzzle.set(0,-1,-17).applyMatrix4(tail.matrixWorld);
   else if(mouth.name==='Skull')muzzle.set(0,-2,muzzleLength[kind]||11).applyMatrix4(mouth.matrixWorld);
   else if(mouth.name==='Poll')muzzle.set(0,-2.5,14).applyMatrix4(mouth.matrixWorld);
   else muzzle.setFromMatrixPosition(mouth.matrixWorld);
   const {x,y,z}=muzzle,head=mouth.matrixWorld.elements;
   const yaw=atan2(head[8],head[10]);
   if(cue==='sniff'||cue==='pluck'){
     if(range<(cue==='sniff'?17**2:100))animals.onForage?.(cue,x,y,z,yaw,kind);
     return
   }
   if(cue==='dip'||cue==='slap'||cue==='surface'){
     if(wet(x,z)&&height(x,z)<=0&&floorY(x,z)<=0){
       if(cue==='slap'){
         const blade=tail.matrixWorld.elements,len=hypot(blade[0],blade[2]);
         if(len>.001&&abs(y)<.002)
           splash(x,z,.98,kind,false,{dx:blade[0]/len,dz:blade[2]/len,size:d.size})
       }else splash(x,z,kind==='croc'?.55:cue==='surface'?.51:kind==='otter'?.34:.23,kind);
       return
     }
     // Only birds can turn a missed dip into a peck on a dry bank.
     if(cue!=='dip'||shape[kind][0]!==bird)return;
     cue='peck'
   }
   animals.onWild?.(cue,kind,x,z,d.length,y,yaw,d.alert>.45,d.a)
 }
 function show(a,dt,dead){
   const x=a.x/scale,z=a.y/scale,eye=view.eye.position;
   const range=(x-eye.x)**2+(z-eye.z)**2;
   if(!shape[a.kind])return;
   if(range>74**2){
     if(!(scene.lens||scene.lowering)||range>(74+26*view.uniforms.optics.value)**2)return;
     const yaw=view.eye.rotation.y;
     if((eye.x-x)*sin(yaw)+(eye.z-z)*cos(yaw)<.82*Math.sqrt(range))return
   }
   const id=key(a);
   let d=active.get(id);
   if(!d||!dead&&d.a!==a||d.kind!==a.kind||d.coat!==a.coat||d.size!==(a.scale||1)||a.kind==='duck'&&d.hen!==ducks.hen(a)){
     if(d)remove(d);
     d=create(a);active.set(id,d);
   }
   d.frame=frame;
   const {rig,k,h,r,length,cycle}=d;
   if(dead&&!d.dead){
     d.side=sin(atan2(eye.x-x,eye.z-z)-d.yaw)>0?1:-1;
     d.still=clock;
   }
   d.dead=dead;d.a=a;
   if(!dead&&(a.pursuit||a.storyAnimal))animals.risks.push(d);
   const fall=dead?clamp(a.fall??1):0,drop=smooth(.13,.88,fall);
   const fold=smooth(.02,.68,fall),t=(dead?d.still+fall:clock)+d.phase;
   const altitude=dead?(a.altitude||0)*(1-fall*fall):a.flight||0;
   const joining=!dead&&a.kind==='duck'&&journey(a);
   const flight=joining?flutter(joining):smooth(0,7,altitude);
   const charging=['rush','attack'].includes(a.state);
   const fordSwim=a.kind==='croc'&&!dead&&a.id===10070&&crossing.live(a);
   const moving=charging||['walk','run','fly','stalk','flee'].includes(a.state)||
     a.state==='submerged'&&!!(a.vx||a.vy);
   const ds=hypot(x-d.x,z-d.z);
   const attention=!dead&&a.pursuit&&(a.kind==='bear'||a.kind==='wolf')&&!a.storyAnimal;
   const pivot=attention&&a.pursuit.stage==='guard'&&ds<.047&&dt<.203&&!wet(x,z);
   if(!pivot)d.pivot=null;
   const stalking=a.activity==='stalk'&&(a.state==='walk'||a.state==='run');
   const behavior=stalking?'stalk':a.state==='graze'&&a.activity==='drink'?'drink':
     a.state==='idle'&&a.activity==='rest'?'rest':a.state;
   if(!dead){
     const growl=a.state==='snarl',guard=a.pursuit?.stage==='guard'||a.pursuit?.stage==='challenge';
     const fixed=a.pursuit&&['warn','rush','recover'].includes(a.pursuit.stage);
     if(fordSwim&&fordSwim.state==='turn'){
       const rate=dt*3.916;
       d.yaw+=clamp(angle(crossing.site.yaw-d.yaw),-rate,rate)
     }else if(guard||growl||moving&&(a.vx||a.vy)){
       // The source attack has a fixed bearing after its warning starts.
       // Keep the shoulders committed to that line if the hunter sidesteps.
         const dir=fixed?atan2(a.pursuit.dx,a.pursuit.dy):growl||guard?atan2(scene.hero.x-a.x,scene.hero.y-a.y):atan2(a.vx,a.vy);
       const rate=dt*(guard?(a.kind==='croc'?1.91:a.kind==='bear'?2.81:3.63):growl||charging?9:6.5);
       const braced=attention&&a.pursuit.stage==='challenge'&&a.pursuit.t>.195&&a.pursuit.t<(a.kind==='bear'?2.9:3.047);
       if(pivot)stepAround(d,dir,dt);
       else if(!braced)d.yaw+=clamp(angle(dir-d.yaw),-rate,rate);
     }
     if(a.storyAnimal)scene.lastSignal?.face(a,d,dt);
     const listening=guard||a.warning>0||a.state==='alert'||growl||charging;
     const toward=a.storyAnimal?scene.lastSignal?.toward(a):null;
     const turn=angle((toward??atan2(eye.x-x,eye.z-z))-d.yaw);
     d.turn=damp(d.turn,fixed?0:listening||stalking?clamp(turn,-1,1):sin(t*.78)*.32,guard?9:5,dt);
     d.alert=damp(d.alert,listening||a.state==='run'?1:0,7,dt);
     let nibble;
     if(behavior==='drink'){
        const stand=rig.userData.bend;
        if(!stand)nibble=.88+.12*sin(t*2.1);
        else if(stand.yaw===undefined)nibble=.36+.21*sin(t*1.44);
        else nibble=.18+.77*(stand.bend||0)
     }else nibble=behavior==='graze'?.62+.38*sin(t*1.59):.14*max(0,-cos(t));
     d.graze=damp(d.graze,moving||listening?0:nibble,4,dt);
     d.walk=damp(d.walk,moving?1:0,11,dt);
     const snap=a.kind==='croc'&&a.pursuit?.stage==='recover';
     d.snarl=damp(d.snarl,snap?0:growl||charging?1:0,snap?28:9,dt);
     d.rest=damp(d.rest,a.state==='rest'?1:0,3,dt);
     if(d.mouth.name==='Poll')advanceStag(d,ds,dt);
     else if(a.kind==='beaver'&&d.depth>9){
       d.cycle+=min(ds/(1.14*d.size),dt*2.35);
       if(range<9**2&&(ds>.006||listening))view.waterMotion(view.uniforms.clock.value)
     }else d.cycle+=min(ds/(d.pace||d.stride),dt*(a.state==='run'||charging?3.8:2.5));
   }
   d.x=x;d.z=z;
   const inWater=wet(x,z),ground=max(0,height(x,z),floorY(x,z));
   const limit=inWater&&!ground&&!flight?(fordSwim?15.134-3.09*fordSwim.breath:waterline(a)):0;
   const immersion=limit?depth(a,x,z,k,limit):0;
   const native=!!draft[a.kind],afloat=native?!!limit:immersion>.54*limit;
   d.depth=d.depth===null||ds>2.1||dt>.322?immersion:damp(d.depth,immersion,native?9:14,dt);
   // Debris, sandbars and deck planks carry the animal above the water.
   if(!native&&ground>0)d.depth=0;
   const swim=native?Number(afloat):limit?smooth(.49,.938,d.depth/limit):0;
   if((!native||a.kind==='beaver')&&!dead)wetCoat(d,swim,dt);
   const skip=joining?skimming(d,joining,t):a.kind==='swan'&&!dead?skipHeight(d,t):null;
   const dip=skip??(-d.depth*k+(native?.008:.014)*swim*sin(3.8*t));
   const jump=a.kind==='rabbit'||a.kind==='snowhare'||a.kind==='squirrel';
   const bounce=abs(sin(d.cycle*PI*(jump?1:2)));
   // Reserve animals keep their feet planted and lift the spine instead.
   const hop=afloat||joining||anatomy[a.kind]&&!jump?0:(a.kind==='squirrel'?.064:jump?.122:.049)*bounce*d.walk*(1-fold);
   const crane=a.kind==='crane'&&!dead,leaving=crane&&a.state==='fly';
   let rise=altitude/scale;
   if(crane){
     rig.userData.landIn=leaving&&a.goal&&a.velocity>0?hypot(a.goal.x-a.x,a.goal.y-a.y)/a.velocity:2;
     // Ease the first and last fraction of a metre at the surface.
     rise*=smooth(0,1.08,rise)
   }
   const y=ground+.013+(leaving?0:hop)+rise+dip*(1-drop)-h*k*.19*fold*(1-drop)+r*k*.94*drop;
   // Compensate for the rotation around the feet so the fallen chest
   // comes to rest at the original dressing location, including on banks.
   const shift=d.side*k*h*drop*.82;
   rig.position.set(x+shift*cos(d.yaw),y,z-shift*sin(d.yaw));
   if(d.mouth.name==='Poll')lowerDeer(d,x,z,y,swim,behavior==='drink'&&!dead&&!(a.warning>0),dt,t);
   if(a.kind==='deer'&&(d.rub||!dead&&range<30**2)){
     const allowed=!dead&&range<30**2&&behavior==='rest'&&!a.warning&&swim<.02&&
       !rig.userData.bend&&d.alert<.125&&d.walk<.082&&ds<.02&&!a.storyAnimal;
     settleStag(d,t,dt,y,allowed,animals.onHoof)
   }
   if(a.kind==='reindeer'&&!dead)herd.pose(a,d,dt);
   if(d.mouth.name==='Poll')supportStag(d,dt,ds,range,swim);
   if(a.kind==='wolf'&&a.id===8712)scatter.aim(d,dt);
   if(a.kind==='wolf'&&a.id===8713)den.aim(d,dt);
   if(a.kind==='wolf'&&a.id===10033)approachSpring(d,t,dt,seep);
   rig.rotation.set(.061*fold,d.yaw,1.56*drop*d.side,'YXZ');
   if(a.kind==='swan'){
     rig.userData.subject=a.uid;
     rig.userData.delay=((a.id||0)*1.693)%2.6;
     rig.userData.morning=!dead&&Fauna.period(scene)==='dawn'&&range<33**2&&scene.weather.rain<.5;
     if(!dead)lake.pose(a,d,dt);
     else {rig.userData.shoreRun=null;rig.userData.headCall=0}
   }
   if(a.kind==='lynx')rig.userData.limp=!dead&&Requests.owner(scene,a)?.id==='quest-25';
   if(a.kind==='duck')ducks.aim(d,dt);
   if(a.storyAnimal||d.scent)d.scent=dead?0:scene.lastSignal?.dip(a,d,dt,swim)||0;
   if(d.kind==='wolf'||d.kind==='bear'){
     rig.userData.callVolume=!dead&&a.pursuit?.stage==='challenge'?MarshAudio.throat(a):undefined
   }
   let cue=d.pose(t,d.walk*(1-fold),(d.scent?max(d.scent,d.graze):d.graze)*(native?1:1-swim)*(1-drop)+.54*drop,d.alert*(1-fold),
     d.turn*(1-fold),d.cycle,.23*d.walk*(1-fold),fold,flight,
     d.snarl*(1-fold),swim,d.rest*(1-fold)*(native?1:1-swim),dead?'dead':d.scent?'scent':fordSwim?'submerged':d.seep?.active||d.atDen?.active||d.shoulder?.active?'idle':behavior,a.pursuit,a.kind==='wolf'&&!dead?wolves.gesture(a):null);
   d.support?.(d,dt,ds,range,inWater||swim>.004);
   if(drop&&a.kind==='bear')settleBear(d,drop);
   if(drop&&a.kind==='wolf')settleWolf(d,drop);
   if(a.kind==='duck')cue=ducks.pose(d,dt,t,cue,animals.onDrive);
   if(a.storyAnimal)scene.lastSignal?.animate(a,d,swim);
   if(fordSwim)crossing.surface(d,fordSwim,dt,splash,animals.onDrop);
   if(a.id===10063&&a.kind==='bear')atHive(d,apiary,dt);
   if(d.seep)lapSpring(d,dt,view,animals.onDrop);
   if(d.atDen)den.lower(d);
   if(d.shoulder)scatter.look(d);
   if(a.id===8712&&cue==='bark'&&scatter.breathing(a))cue=null;
   if(d.rub)rubRack(d);
   const fishNear=!dead&&range<28**2;
   if(a.kind==='otter'&&(d.fishing||fishNear&&rig.userData.dart!=null)){
     d.fishing??=fishing(view,d);
     d.fishing.pose(rig.userData.dart,fishNear);
     eddy.pose(d,dt,swim,fishNear);
   }
   if(!dead&&a.flinch>0&&d.zones){
     // A short recoil on the posed spine keeps the feet and census
     // position in place. The next aim test sees this same silhouette.
     const q=1-clamp(a.flinch/.396),jerk=sin(PI*q)*sin(PI*(q+.34))*(1-q);
     const {head,chest}=d.zones;
     chest.rotation.z+=jerk*.157*(a.id%2?1:-1);
     chest.position.y-=.142*h*jerk;
     head.rotation.x-=jerk*.31
   }
   rig.updateMatrixWorld(true);
   if(a.kind==='deer'){
     if(d.rub)barkTouch(d,dt,animals.onRub);
     rig.userData.subject=a.uid;
     rig.userData.rubbing=!!(d.rub?.raking&&d.rub.mark)
   }
   if(d.fishing){
     d.fishing.tick(rig.userData.dart,dt,fishNear,splash,animals.onDrop);
     eddy.hold(d,animals.onDrop)
   }
   if((a.kind==='boar'||a.kind==='badger')&&(d.dig||cue==='root')){
     const allowed=!dead&&behavior==='graze'&&!(a.warning>0)&&d.alert<.21&&swim<.03&&range<24**2;
     dig(d,t,dt,cue==='root',allowed,scene.weather.wet,animals.onDig)
   }
   d.at.set(0,h,0).applyMatrix4(rig.matrixWorld);
   if(rig.userData.reared>0)d.at.lerp(d.zones.chest.getWorldPosition(toe),rig.userData.reared);
   if(!dead){
     if(d.rest&&anatomy[a.kind])d.at.y-=h*k*.46*d.rest;
     d.at.y=max(d.at.y,ground+.022);
   }
   if(fordSwim&&afloat)d.at.set(0,5.84,5.53).applyMatrix4(d.mouth.matrixWorld);
   // A nearby actor pauses with the notebook. Clip its model only if
   // it fills the gap between this inspection camera and the sedge.
   const panel=scene.tale?.modal;
   const site=panel?.node?.id==='first'&&panel.at===1&&panel.closeView?.[2]?.fringe;
   if(site||d.covering){
     let overlap=false;
     if(site){
        const dx=x-site.eye.x,dz=z-site.eye.z,dir=site.base;
        const side=dx*cos(dir)+dz*sin(dir),ahead=dx*sin(dir)-dz*cos(dir);
        overlap=altitude<2&&ahead>-.86&&ahead<4.25&&Math.abs(side)<1.37+ahead*1.04
     }
     d.covering=overlap;rig.visible=!overlap;
   }
   shade.draw(d,range,drop,altitude,inWater);
   if(dead)return;
   if(d.kind==='bear'&&range<34**2)firs.touch(d);
   if(d.pivot)turnTracks(d,animals,toe);
   const attack=a.pursuit?.stage;
   if(attack==='rush'&&d.previousAttack==='warn'&&d.support&&!inWater&&dt>0&&dt<.25){
     const hip=rig.getObjectByName((a.kind==='boar'?'Leg':'Hip')+(a.pursuit.swivel===1?1:-1)+'/-1');
     const rear=hip.getObjectByName('Paw'),box=rear.geometry.boundingBox;
     box.getCenter(toe);toe.y=box.min.y;toe.applyMatrix4(rear.matrixWorld);
     const soil=animals.onPlant?.(a,toe.x,toe.z,d.yaw,hip.position.x<0,3.8);
     animals.onPaw?.(a.kind,toe.x,toe.z,3.8,d.length,soil,'push')
   }
   d.previousAttack=attack;
   if(d.kind==='bear'){
     const age=a.pursuit?.stage==='challenge'?a.pursuit.t:-1;
     if(dt>0&&dt<=.25&&d.display>.1&&d.display<2.882&&age>=2.882){
       for(const [i,foot] of d.feet.entries()){
         toe.copy(foot.pad).applyMatrix4(foot.mesh.matrixWorld);
         const soil=animals.onPlant?.(a,toe.x,toe.z,d.yaw,!i,5);
         if(!i)animals.onPaw?.('bear',toe.x,toe.z,5,d.length,soil,true)
       }
     }
     d.display=age
   }
   if(rig.userData.bend)drinkContact(d,t,range,dt,animals.onSip,animals.onDrop);
   if(a.kind==='swan')splashFeet(d,dt,animals.onDrive);
   if(crane&&range<32**2)craneFeet(d,leaving,dt,ds);
   if(a.kind==='reindeer'&&range<31**2){
     const air=rig.userData.chestBreath;
     if(dt>0&&dt<=.25&&d.air>=.87&&air<.87){
       muzzle.set(0,-3.62,13.27).applyMatrix4(d.mouth.matrixWorld);
       const m=d.mouth.matrixWorld.elements;
       animals.onFrost?.(muzzle.x,muzzle.y,muzzle.z,atan2(m[8],m[10]),a.scale||1)
     }
     d.air=air
   }
   if(cue&&range<36**2&&dt>0&&dt<=.25)action(d,cue,range+altitude**2/scale**2);
   if(a.kind==='croc'){
     if(observingBank(panel))bankEyes(view,panel,d,dt,splash,animals.onDrop,active);
     river.encounter(d,range,ds,dt,animals.onSpray,animals.onDrop)
   }
   if(afloat&&!native&&d.length>.67&&range<64**2)river.crossing(d,range,ds,dt,swim);
   else if(afloat&&a.kind!=='crane'&&ground<=0&&(range<17**2||fordSwim&&range<38**2)){
     if(a.kind==='croc')river.trace(d,range,ds,dt);
     else{
       if(d.trailX==null||ds>1.35||dt>.25){d.trailX=x;d.trailZ=z}
       d.trailX=damp(d.trailX,x,1.45,dt);d.trailZ=damp(d.trailZ,z,1.45,dt);
       const dx=d.trailX-x,dz=d.trailZ-z;
       if(range<lastSwim&&dx*dx+dz*dz>.0016){
         const first=range<firstSwim;
         if(first){swimmers[1].copy(swimmers[0]);lastSwim=firstSwim;firstSwim=range}
         else lastSwim=range;
         const lead=native?0:length*.64*swim;
         swimmers[first?0:1].set(x+lead*sin(d.yaw),z+lead*cos(d.yaw),dx,dz)
       }
     }
   }else d.trailX=null;
   if(flight||a.state==='fly')return;
   if(moving&&range<(a.kind==='reindeer'?29**2:17**2))footfall(d,ds,dt,cycle,jump);
   // Only the two nearest moving animals bend the grass, even in a herd.
   if(range<far&&d.walk>.035){
     const closest=range<near;
     if(closest){passers[1].copy(passers[0]);far=near;near=range}
     else far=range;
     const radius=(.23+1.4*k*r)*d.walk*smooth(16**2,11**2,range);
     passers[closest?0:1].set(x,z,max(.09,y+h*k+.18),radius)
   }
 }
 function update(dt=0){
   frame++;clock+=dt;animals.risks.length=0;
   const m=scene.tale.modal,bankView=observingBank(m);
   if(bankView)m.bankOffer=null;
   eddy.begin(dt);river.begin(dt);wolves.update();seep.update();lake.update(dt);ducks.update(dt);herd.update(dt);apiary.update(dt);crossing.update();
   firstSwim=lastSwim=17**2;
   for(const path of swimmers)path.set(0,0,0,0);
   near=far=16**2;passers[0].w=passers[1].w=0;
   for(const a of scene.marks)if(a.alive)show(a,dt,false);
   for(const b of scene.bodies)show(b,dt,true);
   const fallen=scene.tale?.q?.fallen;
   if(fallen&&!scene.tale.q.closed)show(fallen,dt,true);
   shade.end();firs.finish(dt);river.finish();glimpse(scene.tale,clock);
   if(bankView&&!m.bankOffer&&m.tide){m.tide=null;m.buttons=[];m.cursor=0}
   for(const [id,d] of active)if(d.frame!==frame){remove(d);active.delete(id)}
 }
 function center(a){
   const d=active.get(key(a));
   const x=a.x/scale,z=a.y/scale,meta=shape[a.kind];
   if(d?.a===a&&d.x===x&&d.z===z)return d.at.clone();
   const dip=!a.flight&&meta&&wet(x,z)&&height(x,z)<=0&&floorY(x,z)<=0?depth(a,x,z,meta[2]*(a.scale||1),waterline(a)):0;
   const y=max(0,height(x,z),floorY(x,z))+max(.022,meta?meta[2]*(meta[3]-dip)*(a.scale||1):.5);
   return V(x,y+(a.flight||0)/scale,z)
 }
 function sight(right=0,up=0){
   const eye=view.eye.position;
   view.eye.getWorldDirection(look);
   // Offset in the scope's own plane before testing the posed body.
   // Cover, missed edges and story vitals all use this same line of flight.
   if(right||up)look.add(delta.set(right,up,0).applyQuaternion(view.eye.quaternion)).normalize();
   ray.set(eye,look);
   let closest=null;
   for(const d of active.values()){
     if(d.dead||!d.a.alive)continue;
     delta.subVectors(d.at,eye);
     const u=delta.dot(look);
     const span=max(1.75,d.length*2.4);
     if(u<0||delta.lengthSq()-u*u>span*span||closest&&u>closest.distance+span)continue;
     const hit=ray.intersectObjects(d.body,false)[0];
     if(hit&&hit.point.y>=0&&!(d.a.id===10070&&crossing.blocks(hit.point))&&(!closest||hit.distance<closest.distance)){
       closest={a:d.a,point:hit.point,distance:hit.distance};
       if(d.a.storyAnimal){
         // Moontrail.resolve uses the original side profile. Keep the heart
         // above the near foreleg and the skull between +13 and +20.
         const p=d.rig.worldToLocal(hit.point.clone());
         closest.vital={u:min(19.9,p.z*7/11),v:p.y*13/d.h,focus:scene.focus||0};
       }else closest.zone=zoneAt(d,hit,look)
     }
   }
   return closest&&obstacleBetween(eye,closest.point)===Infinity?closest:null
 }
 return animals
}
