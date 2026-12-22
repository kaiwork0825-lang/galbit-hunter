import {atan2,clamp,max,treesNear} from './land.mjs';
import {paper,red,ivory,mint,gold} from './paint.mjs';

const cover=[];
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
export function wounded(c){
 const f=c.frontier;
 return !c.tutorial&&!!(f.bleed||f.injury||f.health<99.99)
}

// Source reports are short lived. In first person the bearing is relative
// to the actual view, including an animal approaching from behind.
export function danger(p,c,s,ui){
 if(!ui.playing||ui.hide||c.tutorial||c.work||c.peril.revive)return;
 const f=c.frontier,u=c.peril,a=c.threat;
 const {g,text,bevel,rect,vignette}=p;
 if(u.flash>0||f.bleed){
   const strength=clamp((u.flash||0)*.69+(f.bleed?.13:0));
   vignette(still?Math.min(.21,strength):strength,209,550,'#a12511')
 }
 const stage=a?.alive&&(a.storyAnimal?(a.mode==='snarl'?'warn':a.mode):a.pursuit?.stage);
 const action=stage&&stage!=='recover'&&stage!=='retreat';
 const warning=stage==='warn'||stage==='rush';
 if(!action&&!(u.status>0&&u.report))return;
 let hint=warning?'옆으로 피하세요':
   stage==='guard'?'경계 중 · 물러서세요':
   action?a.kind==='croc'?'물가에서 물러서세요':'추격 중 · 거리를 벌리세요':'';
 if(warning&&a.storyAnimal){
   treesNear(s.x,s.z,3.2,cover);
   if(!c.grovePaths.sight(a,c.hero,.166))hint='나무 너머에서 돌진';
   else if(cover.length)hint='옆이나 나무 뒤로 피하세요'
 }
 const name=a?.meta?.name||'맹수';
 const line=action?Quests.bearing(c.hero,a)+'  ·  '+name+'  '+max(1,Roaming.metres(c.hero,a))+' m':u.report;
 const lens=!!c.lens;
 const w=lens?194:234,h=action?49:30;
 const x=lens?18:480-w/2,y=lens?24:ui.simple?17:ui.touch?71:79;
 const hue=warning||u.flash>0?red:action?gold:!f.bleed?mint:paper;
 bevel(x,y,w,h,'#241913eb',4);rect(x+5,y,w-10,2,hue);
 if(action){
   g.save();g.translate(x+23,y+25);
   g.rotate(atan2(a.x-c.hero.x,c.hero.y-a.y)-s.yaw);
   for(let j=0;j<6;j++){
     rect(-j,-10+j,2*j+1,2,hue);
     if(j<4)rect(-j,-3+j,2*j+1,1,hue)
   }
   rect(-1,2,3,6,hue);
   g.restore();
   rect(x+41,y+8,1,h-15,'#895737')
 }
 const mid=x+w*.5+(action?21:0);
 text(line,mid,y+15,13,ivory,'center',false,1,w-(action?52:18));
 if(hint)text(hint,mid,y+35,14,hue,'center',warning,1,w-52)
}

// Keep the status and the bandage count together in the survival panel.
export function aid(p,c,x,y,w,mobile){
 const {text,rect,bevel}=p,f=c.frontier,n=f.supply.bandage;
 const busy=c.meals.action?.type==='bandage';
 const state=f.bleed?'출혈':f.injury?'부상':'체력 회복';
 const col=f.bleed?red:mint;
 rect(x+8,y,w-16,1,'#835834');
 text(state,x+12,y+15,12,col,'left',true);
 if(busy){
   text('붕대 감는 중',x+w-11,y+14,12,ivory,'right');
   p.bar(x+9,y+25,w-18,clamp(c.meals.action.time/c.meals.action.duration),mint,2)
 }else{
   const u=x+w-119;
   bevel(u,y+5,112,21,n?'#513621':'#382b24',3);
   // Tiny roll of linen with a folded edge.
   rect(u+10,y+11,10,10,'#c59a65');rect(u+9,y+9,11,10,paper);
   rect(u+11,y+11,6,6,'#a87a4d');rect(u+13,y+13,2,2,'#492c23');
   rect(u+18,y+19,6,2,'#ffdda5');
   text((mobile?'':'V  ')+'붕대  '+n,u+67,y+15,12,n?ivory:'#dab198','center',false,0,84)
 }
}
