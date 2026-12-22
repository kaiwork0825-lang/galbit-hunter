import {alongside} from './alongside.mjs';
import {clamp,round,smooth} from './land.mjs';
import {gold,mint,paper} from './paint.mjs';

// First practice takes place after the loss. Only the optional replay
// has a living companion. Share the source lines and its two clocks.
export function mentor(c,game){
 const company=alongside();
 let pending=null,elapsed=0,part=-1,record=null;
 let field=null;
 // A voluntary lesson is a flashback. The simulation restores the real
 // backpack and hero, and the 3D layer must restore the same sightline,
 // magazine and posture, including a half-finished reload.
 function practice(first){
   company.clear();
   field=first?null:{...game.s}
 }
 function returnToField(first){
   company.clear();
   const s=game.s,{yaw,pitch}=s;
   game.reset();
   if(!first&&field){
      Object.assign(s,field);
      if(!c.lens)game.lower()
   }else if(first){
      s.yaw=yaw;s.pitch=pitch
   }
   field=null;game.camera(0)
 }
 const lines=()=>c.tutorial?.first?Doyun.memories:Doyun.lines;
 function alone(q){pending=q;elapsed=0}
 function update(dt,ui){
   const a=c.tutorial?.memory||c.tutorial?.buddy;
   record=a;part=a?.part??-1;
   if(!pending||c.tutorial||!ui.playing||c.awaitDeparture)return;
   const t=c.tale;
   if(pending!==t.q||!t.guided||t.current.id!=='reed'||c.threat||elapsed>5.36){pending=null;return}
   elapsed+=dt
 }
 function portrait(g,x,y,age){
   g.save();g.beginPath();g.rect(x,y,48,48);g.clip();
   const sky=g.createLinearGradient(0,y,0,y+48);
   sky.addColorStop(0,'#ddae6c');sky.addColorStop(1,'#987141');
   g.fillStyle=sky;g.fillRect(x,y,48,48);
   g.translate(x+24,y+75);g.scale(2.39,2.39);
   Doyun.draw(g,0,0,age,{dir:1,face:1});
   g.restore()
 }
 function recollect(p,s,ui){
   const a=record;
   if(!c.tutorial||!a||a.time<=0||!lines()[part]||c.meals.modal||c.meals.action||c.reading||
      c.work||c.hintTime>0||c.tutorial.result||c.saveError||c.meals.noticeTime>0)return false;
   const age=4.6-a.time,stored=c.tutorial.first,line=lines()[part];
   const {g,bevel,rect,text}=p;
   const w=round(clamp(MenuArt.width(g,line,16,'journal')+98,302,464));
   const high=ui.touch||s.near||s.track||c.lens||s.aim>.23||c.meals.cook||c.tracking||c.hover;
   const x=round(480-w*.5),y=high?102:409;
   g.save();g.globalAlpha*=smooth(0,.384,age)*smooth(0,.496,a.time);
   bevel(x-1,y+2,w+2,62,'#110d10af',4);
   bevel(x,y,w,62,stored?'#251d1bea':'#172b23ef',4);
   rect(x+5,y,w-10,1,stored?'#bc925c':'#80aa7c');
   bevel(x+6,y+6,50,50,stored?'#ab7643':'#9acd89',3);
   portrait(g,x+7,y+7,age);
   text(stored?'도윤이 하던 말':'도윤',x+69,y+17,13,mint,'left',true,1);
   text('연습  '+(part+1)+' / 9',x+w-14,y+17,12,'#e7c597','right',false,1);
   g.font=MenuArt.font(16,'journal');g.textBaseline='middle';g.textAlign='left';
   g.fillStyle=paper;g.fillText(line,x+69,y+42,w-81);
   g.restore();return true
 }
 function vow(p,s,ui){
   if(!pending||c.tutorial||elapsed<=0||ui.simple||c.hintTime>0||c.meals.action||c.reading||
      c.tracking||c.lens||c.saveError||c.returning||c.meals.noticeTime>0||c.reward)return false;
   const {g,rect,text,diamond}=p;
   // A branch beside the opening bridge must not erase the vow.
   // Leave room for the E action even when a fresh trace is nearby.
   const y=ui.touch?125:s.near?381:429;
   g.save();
   g.globalAlpha*=smooth(.143,.778,elapsed)*smooth(5.36,4.56,elapsed);
   const wash=g.createLinearGradient(252,0,708,0);
   for(const [x,a] of [[0,0],[.18,.8],[.42,.94],[.58,.94],[.82,.8],[1,0]])wash.addColorStop(x,'rgba(33,21,20,'+a+')');
   rect(252,y-19,456,66,wash);
   for(const side of [-1,1]){
      rect(480+side*92,y,side*57,1,'#bc8751');
      diamond(480+side*84,y,4,gold)
   }
   text('몇 달 뒤  ·  황금 습지',480,y,15,gold,'center',false,1);
   const line='도윤아, 널 죽인 놈은 내가 잡을게.';
   g.font=MenuArt.font(18,'journal');g.textAlign='center';g.textBaseline='middle';
   g.fillStyle=paper;g.fillText(line,480,y+26,422);
   g.restore();return true
 }
 return {portrait,follow:company.follow,alone,update,recollect,vow,practice,returnToField}
}
