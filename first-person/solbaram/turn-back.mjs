import {oldTrail} from './mountain-path.mjs';
import {bracken} from './bracken.mjs';
import {V,group} from '../../art/hunter/voxel.mjs';
import {sin,smooth,PI,mix,max} from '../land.mjs';
import {skyState} from '../ephemeris.mjs';
import {groveLane} from './pack-lane.mjs';
import {lostCub,cryAt} from './carry.mjs';

const paper='#fff1cd',gold='#ffd077',mint='#b2e4be';
export function backtrack(c,v,onKeep){
 const lace=oldTrail(c,v);
 let film;
 const focus=V();
 function close(keep=false){
   if(!film)return;
   const {root,hiding,memory}=film;
   for(const bus of film.sounds)bus.gain.setTargetAtTime(0,bus.context.currentTime,.034);
   memory.buttons=[];memory.hot=-1;
   if(keep){
     memory.heardTheCub=true;
     onKeep?.()
   }
   for(const o of hiding)o.visible=true;
   v.scene.remove(root);v.uniforms.pressed.value.w=0;
   const geometry=new Set(),material=new Set();
   root.traverse(o=>{
     if(o.geometry)geometry.add(o.geometry);
     if(o===film.wolf.adult||o===film.wolf.pup.root)return;
     if(o.isInstancedMesh){o.dispose();material.add(o.material)}
     if(o.isMesh&&o.geometry.type==='CircleGeometry')material.add(o.material)
   });
   for(const g of geometry)g.dispose();
   for(const m of material)m.dispose();
   film=null
 }
 function start(m){
   if(m?.node?.id!=='pack'||m.asking||!m.solved||m.at||film)return false;
   const p=c.tale.mark(m.node,2),plan=groveLane(p);
   if(!plan)return false;
   const spot=v.scene.getObjectByName(m.node.name);
   const hiding=v.scene.children.filter(o=>o.visible&&(o.userData.presentDay||o===spot));
   for(const item of hiding)item.visible=false;
   const root=group(v.scene,'재인이 본 어젯밤');
   const stage=Object.create(c);
   stage.hero={...c.hero,x:plan.X(0,4.26)*8,y:plan.Z(0,4.26)*8,moving:false,running:false};
   stage.sun=Daylight.path(.965);stage.sun.skyDay=max(0,c.frontier.days-1);
   stage.weather={...c.weather,rain:0,snow:0,wind:.209,fog:.156,wet:.366,pulse:0,cover:.219};
   const wolf=lostCub(root,plan);
   wolf.floor=bracken(wolf.root,plan,v.material);wolf.root.userData.track=wolf.floor.step;
   film={root,stage,plan,wolf,hiding,memory:m,sounds:new Set(),time:0,turn:Infinity,cry:0};
   m.buttons=[];m.hot=-1;
   MarshAudio.play('leaves',-.15);return true
 }
 function action(k){
   const {time,turn}=film,u=time-turn;
   if(k==='Escape'){close(u>4.846);return}
   if(!['Enter','KeyQ','KeyE','Space','KeyF','ArrowLeft'].includes(k))return;
   if(u>7.4){close(true);return}
   if(time>=2.17&&!isFinite(turn)){
     film.turn=time;film.chosen=true
   }
 }
 function key(m,k){
   if(!film&&lace.key(m,k))return true;
   if(!film)return k==='KeyF'&&start(m);
   if(m===film.memory){action(k);return true}
   return false
 }
 function press(m,over){
   if(!film&&lace.press(m,over))return true;
   if(!film)return over?.i===53&&start(m);
   if(m!==film.memory)return false;
   if(over?.i===54)action('Escape');
   else if(over?.i===55)action('KeyE');
   return true
 }
 function tick(m,dt){
   if(!film)return lace.tick(m,dt);
   if(m!==film.memory)return false;
   const prev=film.time,t=film.time+=dt;
   if(t>=7.45&&film.turn===Infinity)film.turn=7.45;
   const u=t-film.turn,{plan}=film;
   const sound=(key,level,x,z)=>{
     const a=plan.X(x,z),b=plan.Z(x,z);
     MarshAudio.grove(key,a,b,level,{x:8*a,y:8*b,ambient:true,session:film.sounds})
   };
   let yip=0;
   for(const [at,strength,length,sample] of [[1.436,1.08,.724,0],[2.441,.749,.423,1],[5.216,.643,.724,2],[film.turn+.941,.71,.722,3],[film.turn+2.461,.431,.393,1]]){
     if(at===5.216&&film.turn<5.216||at===2.441&&film.turn<2.441)continue;
     if(prev<at&&t>=at&&dt<.34)sound('wolfPup'+sample,strength,-1.087,.382);
     yip=max(yip,cryAt(t,at,length))
   }
   film.cry=yip;
   if(prev<film.turn+3.049&&u>=3.049&&dt<.31)MarshAudio.wild('snuffle','wolf',plan.X(-.98,.34),plan.Z(-.98,.34),false);
   for(const [at,voice,level,x,z] of [[.551,'bramble',.52,-2.81,-.255],[1.903,'sift',.81,1.77,-.45],
      [3.111,'leafStep',.57,1.59,-.41],[film.turn+3.016,'leafStep',.44,-1,.421],
      [film.turn+4.199,'leafStep',.85,-1,.607],[film.turn+6.312,'bramble',.611,.322,.915],
      [film.turn+7.946,'sift',.797,3.79,.642]]){
      if(prev<at&&t>=at&&dt<.34)sound(voice,level,x,z)
   }
   if(u>=11.55)close(true);
   return true
 }
 function frame(refresh){
   if(!film)return lace.frame(refresh);
   const {stage,plan,time:t,turn,wolf,cry}=film,u=t-turn;
   wolf.frame(t,u,cry);wolf.floor.frame(t,u);
   const {eye}=v;
   const look=smooth(0,1.25,u),follow=smooth(2.09,3.07,u);
   const depart=smooth(5.19,7.1,u),opening=smooth(.064,2.01,t);
   const aimX=mix(-3.39+5.234*smooth(.154,2.147,t),-1.13,look)+.279*follow+
     1.399*depart+.716*smooth(6.34,8.23,u);
   const lean=smooth(1.46,2.64,t),low=smooth(.146,1.311,u);
   // Pull back before the returning adult passes over the cub. Keep
   // both faces above the subtitles as the animal lowers its muzzle.
   const zoom=low*smooth(3.166,1.553,u),both=smooth(1.997,2.853,u)*(1-smooth(3.35,4.317,u));
   const ex=.673+.431*opening-.877*low,ez=4.272-.29*lean-.211*low;
   const fy=plan.y+1.279-.139*lean-.159*low+.113*depart;
   eye.position.set(plan.X(ex,ez),fy+.006*sin(2.32*t),plan.Z(ex,ez));
   const aimY=plan.y+.546+.513*smooth(1.628,1.254,t)+.129*lean-.512*low+.409*follow+.026*depart+.127*smooth(4,4.77,u);
   const aimZ=-.378+.763*look+.43*depart;
   focus.set(plan.X(aimX,aimZ),aimY,plan.Z(aimX,aimZ));
   eye.lookAt(focus);eye.rotateZ(.0042*sin(t*2.286)+.014*sin(look*PI));
   eye.fov=22.153+1.585*lean-11.989*zoom+3.114*both+11.522*depart;
   eye.updateProjectionMatrix();eye.updateMatrixWorld();
   stage.hero.x=eye.position.x*8;stage.hero.y=eye.position.z*8;
   const sky=skyState(stage),mode=sky.night>.56?2:sky.amber>.35?1:0;
   if(mode!==v.mode)v.light(mode);
   const w=stage.weather;
   w.drift=1.117+7.09*t;w.cloud=.817+.61*t;w.fall=2.63+t;
   v.uniforms.pressed.value.set(plan.X(-.719,.94),plan.y-.026,plan.Z(-.719,.94),4.21);
   v.paint(t+23,refresh,w,stage)
 }
 function draw(g,m,d){
   if(!film)return lace.draw(g,m,d);
   if(m!==film.memory)return false;
   m.buttons=[];
   const {time:t,turn}=film,{word,cut,rect}=d,u=t-turn,small=c.pointer.touch;
   const button=(i,x,y,w,key,title)=>{
     cut(x-2,y-1,w+4,44,'#191315df',5);
     cut(x,y,w,41,m.hot===i?'#5a361f':'#241919ef',5);
     rect(x+8,y,w-16,1,'#c59359');
     word((small?'':key+'   ')+title,x+w/2,y+21,16,paper,'center',0);
     m.buttons.push({x,y,w,h:41,i})
   };
   g.save();
   const veil=1-smooth(.021,.482,t)*smooth(11.56,10.948,u);
   if(veil>0){g.globalAlpha=veil;rect(0,0,960,540,'#1d1619');g.globalAlpha=1-veil}
   if(t<2.81){
     cut(24,22,223,43,'#1a1418da',5);
     word('재인  ·  어젯밤 솔바람 숲',136,44,16,gold,'center',0,'journal')
   }
   button(54,781,21,152,'Esc','돌아가기');
   if(t>=2.17&&turn===Infinity)button(55,39,448,252,'E','울음이 난 왼쪽 보기');
   else if(u>9.93)button(55,781,463,152,'E','조사 계속');
   const talk=(who,line)=>{
     g.font=MenuArt.font(18,'journal');
     const w=Math.ceil(g.measureText(line).width)+111,x=480-w/2;
     cut(x,443,w,47,'#1b1112df',5);
     rect(x+3,447,2,39,'#b88149');
     word(who,x+18,467,16,who==='재인'?mint:gold,'left',0);
     word(line,x+72,467,18,paper,'left',0,'journal')
   };
   if(t>.419&&t<2.16)talk('재인','다들 산을 내려오는데…');
   if(u>.397&&u<2.681){
      g.save();g.globalAlpha*=smooth(.397,.518,u)*smooth(2.681,2.508,u);
      talk('재인','한 마리가 자꾸 뒤를 보는 거예요.');g.restore()
   }
   if(u>4.983&&u<7.49)talk('재인','뭘 두고 왔나 했더니.');
   if(u>7.963&&u<11.25)talk('나',c.tale.q.sawFleeingWolf?'도윤아. 너도 날 보러 돌아왔던 거야?':'…돌아갈 때는 안 무서웠을까.');
   g.restore();return true
 }
 function prepare(){
   if(film&&film.memory!==c.tale.modal)close();
   return !!film||lace.prepare()
 }
 const api={prepare,key,press,tick,draw,frame,lace,get listener(){return film?.stage||lace.listener}};
 if(__DEBUG__){api.inspect=()=>film;api.lane=groveLane}
 return api
}
