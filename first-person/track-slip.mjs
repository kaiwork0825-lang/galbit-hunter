import {min,max,round,smooth} from './land.mjs';
import {gold,paper,mint,ivory} from './paint.mjs';

// Keep the origin of the sample, the number and the requested hour with
// the same ticket, even when several villagers need the same species.
function evidence(c,mark){
 if(!mark)return;
 const day=mark.sign!=null,job=day?null:Requests.owner(c,mark);
 if(!job&&!day)return;
 const route=day?c.quest:job,card=job?Requests.job(c,job):null;
 const i=day?mark.sign:mark.site,site=route.sites?.[i];
 if(!site)return;
 return {site,route,card,i,mark,day}
}
export function slipState(c,s){
 if(c.tutorial||c.lens||c.work||c.meals.action||c.reward||c.threat?.alive||c.returning||
    c.tale.modal||c.tale.near()||c.paused||c.fieldDone||c.approach)return;
 if(s.near&&s.near!=='단서 조사'&&s.near!=='흔적 살피기')return;
 const guide=c.trailGuide;
 let state;
 if(c.reading){
   state=evidence(c,c.reading.b);
   if(!state)return;
   state.progress=c.reading.progress
 }else if(guide?.clue&&guide.gap<=TrailGuide.reach&&guide.wait){
   state=evidence(c,guide.clue);
   if(!state?.card)return;
   state.wait=true
 }else if(c.track&&c.explanation>1.51&&c.hintTime<=0&&!c.hero.moving&&c.track?.id===guide?.id){
   state=evidence(c,c.track);
   if(!state?.site.found||Ecology.dist(c.hero,c.track)>TrailGuide.reach+2||c.heard)return;
   state.alpha=smooth(1.51,1.881,c.explanation)
 }
 if(!state)return;
 const {card,i,route}=state;
 if(card&&!card.hunt&&i===route.sites.length-1&&!Requests.able(c,card)&&!state.site.found)state.wait=true;
 return state
}

export function slip(p,c,info,touch){
 const {g,text,bevel,rect}=p;
 const {site,route,card,i,mark,wait,progress}=info;
 const species=c.species[mark.kind]?.name||'';
 const title=wait?site.sign+'  ·  '+Requests.timeLabel(card):
   (species&&species+'  ·  ')+(site.sign||Ecology.signs[mark.type]);
 const studying=progress!==undefined;
 const last=i===route.sites.length-1;
 const line=wait?'시간에 맞춰 이 자리로 돌아오세요.':
   studying?(last&&['plant','sample'].includes(card?.type)?'표본을 담는 중':'흔적을 살피는 중'):site.note||'숲의 소리에 귀를 기울이세요.';
 const stamp=(i+1)+' / '+route.sites.length;
 g.save();
 g.globalAlpha*=info.alpha??1;
 g.font='14px Galmuri,monospace';
 const w=min(touch?354:410,max(278,round(g.measureText(line).width)+92,round(g.measureText(title).width)+118));
 const h=65,x=round(480-w*.5),y=touch?374:452;
 bevel(x-2,y-2,w+4,h+6,'#160d0ac9',6);
 bevel(x,y,w,h,'#271a14ee',5);rect(x+6,y,w-12,1,'#dda35c');
 bevel(x+8,y+8,49,48,'#956035',3);
 bevel(x+10,y+9,45,45,'#e5c182',3);
 rect(x+14,y+14,37,1,'#f7d99b');rect(x+14,y+49,37,1,'#ae7849');
 g.save();
 g.translate(x+32,y+32);
 g.beginPath();g.rect(-21,-20,42,40);g.clip();
 if(mark.type==='print')Footprints.draw(g,{...mark,x:0,y:0},32,['#582d1c','#714220','#361816','#ffe6a8']);
 else{
   g.scale(3,3);
   Trails.ink(g,{...mark,x:0,y:0},'#774225','#402717',true)
 }
 g.restore();
 text(title,x+69,y+19,15,gold,'left',false,1,w-130);
 text(stamp,x+w-13,y+19,13,wait||studying?ivory:mint,'right',false,1,50);
 text(line,x+69,y+42,14,paper,'left',false,1,w-80);
 if(studying&&!wait){
   rect(x+67,y+56,w-79,3,'#65503b');rect(x+67,y+56,round((w-79)*progress),3,gold)
 }
 g.restore()
}
