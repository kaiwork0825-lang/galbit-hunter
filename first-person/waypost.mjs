import {abs,atan2,angle,clamp,round,PI} from './land.mjs';
import {ink,ivory,mint} from './paint.mjs';

// Pin a *place*. A trail, bookmark and story lead have separate owners.
// Keep a tiny description with the expedition and no reference to an actor.
export function waypost(c){
 let arrival=null;
 const same=(a,b)=>!!a&&!!b&&a.x===b.x&&a.y===b.y;
 const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&
   p.x>=Land.west&&p.x<=Land.east&&p.y>=Land.north&&p.y<=Land.south;
 const place=()=>{
   const b=c.frontier?.waypost;
   return !c.tutorial&&valid(b)&&typeof b.label==='string'&&Districts.allowed(c,b.x,b.y)?b:null
 };
 function describe(o){
   if(!valid(o)||c.tutorial||!Districts.allowed(c,o.x,o.y))return;
   if(c.atlas.data.notes.includes(o))return o.text;
   if(o.evidence)return o.sign;
   if(o.lair||o.kind&&c.atlas.data.habitats.includes(o)){
     const name=c.species[o.kind]?.name;
     if(name)return name+' '+(o.lair?o.name:'서식지')
   }
   if(o===c.camp)return '남쪽 본부';
   if(o.point||c.journey.camps.includes(o))return o.name
 }
 function clear(){
   c.frontier.waypost=null;c.saveRequested=true;arrival=null
 }
 function choose(o){
   const title=describe(o);
   if(!title)return;
   if(same(o,place()))clear();
   else{
     c.frontier.waypost={x:o.x,y:o.y,label:title.slice(0,45),memo:c.atlas.data.notes.includes(o),
       away:Ecology.dist(c.hero,o)>39};
     c.saveRequested=true;arrival=null
   }
   MarshAudio.play('page')
 }
 function memo(o,deleted){
   const b=place();
   if(!b?.memo||!same(o,b))return;
   if(deleted)clear();
   else{b.label=o.text;c.saveRequested=true}
 }
 function tick(){
   const b=place();
   if(arrival&&(arrival.frontier!==c.frontier||arrival.until<=c.now))arrival=null;
   if(!b||c.journey.busy||c.returning||c.lens||c.work||c.paused||c.atlas.opened||c.tale.modal)return;
   const d=Ecology.dist(b,c.hero);
   if(d>47)b.away=true;
   if(!b.away||d>29)return;
   clear();arrival={label:b.label,until:c.now+2.873,frontier:c.frontier};
   MarshAudio.grove('mapTap',c.hero.x/8,c.hero.y/8,.81)
 }
 function draw(p,s,small){
   if(c.tutorial||c.threat||c.trailGuide?.ear?.heard||c.tale.guided&&c.tale.cat?.listen?.heard)return;
   const target=place(),arrived=!target&&arrival?.frontier===c.frontier&&arrival.until>c.now;
   if(!target&&!arrived)return;
   const {rect,text,g,bevel}=p;
   const d=target?Ecology.dist(c.hero,target)/8:0;
   const a=target?angle(atan2(target.x-c.hero.x,c.hero.y-target.y)-s.yaw):0;
   const y=small?69:79,span=small?93:112,bearing=a*180/PI*1.94;
   const x=round(480+clamp(bearing,-span,span));
   const line=arrived?'도착  ·  '+arrival.label:target.label+'  '+round(d)+' m';
   g.font='13px Galmuri,monospace';
   const wide=clamp(round(g.measureText(line).width)+36,99,small?186:216);
   const left=round(clamp(x-wide*.5,480-span,480+span-wide));
   const hot=abs(bearing)<19||arrived;
   bevel(left,y,wide,23,'#171b18e8',4);
   rect(left+4,y,wide-8,1,hot?'#94e6cf':'#488b71');
   if(target){
     if(abs(bearing)>span){
       for(let j=0;j<5;j++)rect(x+Math.sign(a)*(4-j),y-6-j,2,1+2*j,mint)
     }else{
       for(let j=0;j<5;j++){
         rect(x-j-1,y-6+j,3+2*j,1,ink);
         rect(x-j,y-5+j,1+2*j,1,mint)
       }
     }
   }
   flag(rect,left+11,y+12);
   text(line,left+27,y+12,13,hot?ivory:mint,'left',false,1,wide-35)
 }
 return {flag,clear,place,same,memo,choose,describe,draw,tick}
}

export function flag(rect,x,y){
 rect(x-2,y-7,3,15,'#112418');rect(x-1,y-6,1,13,'#ffedac');
 rect(x,y-6,11,8,'#163e37');
 for(let i=-3;i<=3;i++)rect(x,y-2+i,6+abs(i),1,i<0?'#8bdaba':'#4aae91')
}
