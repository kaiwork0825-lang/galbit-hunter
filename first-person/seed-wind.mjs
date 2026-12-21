import {T,V} from '../art/hunter/voxel.mjs';
import {cos,sin,smooth,damp,PI,floorY,height,blocked} from './land.mjs';
import {bearing} from './bearings.mjs';
import {tuftCount,loose,tuftSize,seedAt,liftAt,drySeed} from './seed-hand.mjs';

export const testWind='부들 씨앗 날리기';
const grip=V(),forward=V(),turn=new T.Quaternion();
const firstSeed=Math.min(...Array.from({length:tuftCount},(_,i)=>loose(i)));
const viewSlope=Math.tan(28*PI/180);
export function dropOrigin(i,eye,at=V()){
 liftAt(loose(i),grip,turn);
 seedAt(i,at).applyQuaternion(turn).add(grip);
 const k=Math.tan(eye.fov*PI/360)/viewSlope;
 at.x*=k;at.y*=k;
 return at.applyQuaternion(eye.quaternion).add(eye.position)
}

function seeds(v){
 const article=drySeed(),mesh=new T.InstancedMesh(article.geometry,article.material,tuftCount);
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
 mesh.name='내 냄새를 따라 날리는 부들 씨앗';mesh.visible=mesh.frustumCulled=false;
 v.scene.add(mesh);
 const item=new T.Object3D();
 const bits=Array.from({length:tuftCount},(_,i)=>({i,release:loose(i),age:-1,pos:V(),vel:V()}));
 function next(dt,c,a){
    const wind=Moontrail.wind(c),eye=v.eye;
    const speed=.273+wind.strength*1.521;
    let n=0;
    for(const seed of bits){
       const {pos,vel,i}=seed;
       if(seed.age<0){
          if(!a||a.time<seed.release||seed.gone)continue;
          dropOrigin(i,eye,pos);
          if(__DEBUG__)seed.start=pos.clone();
          eye.getWorldDirection(forward);
          const k=.21+.094*cos(i*2);
          vel.set(k*forward.x+.064*cos(3.6*i),.324+.127*sin(1.85*i),k*forward.z+.053*sin(7.1*i));
          seed.age=0;seed.gone=true
       }
       const u=seed.age;
       if(u>4.819){seed.age=-1;continue}
       const d=dt;
       const wobble=.138*cos(.761*i+3.81*u)+.071*sin(i+5.7*u);
       const drift=speed*(.862+.24*sin(i*3.178)+.083*cos(3.172*u));
       vel.x=damp(vel.x,drift*wind.x+wind.y*wobble,3.586,d);
       vel.z=damp(vel.z,drift*wind.y-wind.x*wobble,3.586,d);
       const lift=.071*sin(6.47*u+2.163*i)+.073*cos(2.38*u+i);
       vel.y=damp(vel.y,lift-.142-.075*cos(i)-.176*c.weather.rain,2.761,d);
       pos.addScaledVector(vel,d);
       if(pos.y<=Math.max(0,height(pos.x,pos.z),floorY(pos.x,pos.z))+.008||blocked(pos.x,pos.z,.016)){
          seed.age=-1;continue
       }
       const extent=smooth(.14,.329,pos.distanceTo(eye.position))*smooth(4.81,2.663,u);
       item.position.copy(pos);
       item.rotation.set(.42*cos(i*2.87)+sin(u*4.6)*.836,i+u*(1.587+.613*sin(i)),.32*sin(i*3.7)+.97*sin(u*3.13)*cos(i));
       item.scale.setScalar(tuftSize(i)*extent);item.updateMatrix();
       mesh.setMatrixAt(n++,item.matrix);seed.age+=d
    }
    mesh.count=n;mesh.visible=n>0;
    if(n)mesh.instanceMatrix.needsUpdate=true
 }
 function clear(){
   mesh.visible=false;
   for(const bit of bits){bit.age=-1;bit.gone=false}
 }
 const set={next,clear};
 if(__DEBUG__)set.bits=bits;
 return set
}

export function readWind(c,s,v){
 let field,owner,until=0,hint=0,first=false;
 function leave(){
   field?.clear();owner=null;s.scatter=null;hint=until=0
 }
 function eligible(){
    const t=c.tale;
    return t.guided&&t.q.read.includes('post')&&!t.q.closed&&['charcoal','echo','lair','hunt'].includes(t.current.id)&&
       !c.tutorial&&!c.lens&&!c.approach&&!c.work&&!c.threat?.alive&&!c.returning&&!c.journey.busy&&
       !c.meals.action&&!c.peril.revive&&!s.skin&&!s.wrap&&!s.meal&&!s.specimen&&!c.reading
 }
 function ready(){
   return s.crouch&&!c.hero.moving&&!s.scatter&&s.reload<=0&&s.bolt<=0&&s.aim<.03&&s.time>=until&&eligible()
 }
 function begin(){
   if(!ready())return;
   owner=c.tale.q;first=!owner.windLesson;
   s.scatter={time:0};until=s.time+4.96;
   field??=seeds(v);field.clear();
   MarshAudio.play('trailUp')
 }
 function cancel(){
   if(!s.scatter)return;
   if(!s.scatter.released)until=s.time+.179;
   s.scatter=null;hint=0
 }
 function tick(dt){
   if(!owner)return;
   if(c.tale.q!==owner||c.tutorial||owner.closed||c.journey.busy||c.peril.revive){leave();return}
   if(!eligible()||c.hero.moving||!s.crouch)cancel();
   if(s.scatter){
     const a=s.scatter;
     a.time+=dt;
     if(a.time>=firstSeed&&!a.released){
        a.released=true;hint=s.time+(first?3.69:2.575);
        MarshAudio.play('seedHush');
        if(first){owner.windLesson=true;c.saveRequested=true}
     }
     if(a.time>2.38)s.scatter=null
   }
   field.next(dt,c,s.scatter);
   if(!s.scatter&&s.time>=until+1.72)leave()
 }
 function caption(p,ui){
   const left=hint-s.time;
   if(left<=0||ui.mode!=='play'||ui.hide||!owner||!eligible()||c.hintTime>0||!s.crouch||c.hero.moving)return;
   const w=Moontrail.wind(c);
   const dir=bearing(Math.atan2(w.x,-w.y));
   const story=first&&left>1.427;
   const text=story?'봐. 네 냄새도 저 씨앗 따라가.':'내 냄새가 '+dir+'쪽으로 흐른다.';
   const width=story?324:236,x=480-width/2,y=ui.touch?104:86;
   const k=story?smooth(3.69,3.42,left)*smooth(1.427,1.656,left):smooth(0,.36,left)*smooth(first?1.427:2.575,first?1.225:2.371,left);
   p.g.save();p.g.globalAlpha*=k;
   if(story){
     p.bevel(x,y,width,62,'#251d1bea',4);
     p.rect(x+5,y,width-10,1,'#bc925c');
     p.bevel(x+6,y+6,50,50,'#ab7643',3);
     c.mentor.portrait(p.g,x+7,y+7,3.69-left);
     p.text('도윤이 하던 말',x+69,y+17,13,'#9cddbc','left',true,1);
     p.g.font=MenuArt.font(16,'journal');p.g.textBaseline='middle';p.g.textAlign='left';
     p.g.fillStyle='#ffecc5';p.g.fillText(text,x+69,y+42,width-81)
   }else{
     p.bevel(x,y,width,32,'#23170fda',5);
     p.text(text,480,y+17,15,'#d8efc2','center',false,1,width-16)
   }
   p.g.restore()
 }
 const kit={begin,ready,leave,tick,cancel,caption};
 if(__DEBUG__){
   kit.bits=()=>field?.bits;
   kit.release=i=>dropOrigin(i,v.eye);
   kit.delay=loose
 }
 return kit
}
