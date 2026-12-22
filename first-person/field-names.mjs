import {badge,drawPins} from './inquiry/marks.mjs';
import {V} from '../art/hunter/voxel.mjs';
import {abs,hypot,round,min,clamp,smooth,floorY,obstacleBetween} from './land.mjs';
import {ink,gold,ivory,mint} from './paint.mjs';

const focus=new WeakMap();
const same=(a,b)=>b&&a.x===b.x&&a.y===b.y;

// Never use an overhead point to test visibility. A tent can completely
// hide the face, yet leave a line of sight to a label floating above it.
// The capsule of the person being named ends the ray, and is not a wall.
export function inSight(start,x,y,z,d){
 const distance=obstacleBetween(start,{x,y:y+1.54,z});
 return distance>=d-.11
}
export function nameInView(p,v,game,ui,goal,seeking){
 const {c,s}=game,{eye}=v;
 const towards=eye.getWorldDirection(V()),mark=goal?.point;
 const talk=c.tale.near(),here=talk?.village?talk:!c.tracking&&!c.tutorial&&s.near?.endsWith(' 대화')?Villagers.near(c):null;
 const prev=focus.get(v);
 const cache=prev&&c.now>=prev.now&&c.now-prev.now<.55?prev:null;
 const all=[];
 let best,runner;
 function consider(person,trade=false){
    const target=trade?seeking:same(person,mark);
    const nearby=trade?s.near==='상인 태수와 거래':same(person,here);
    const secondary=!target&&!nearby&&(seeking||s.track||c.hover||ui.simple);
    const flag=trade||s.track||c.hover||ui.simple?null:badge(c,person);
    if(secondary&&!flag)return;
    const x=person.x/8,z=person.y/8,dx=x-eye.position.x,dz=z-eye.position.z;
    const d=hypot(dx,dz);
    if(d<.694||d>(target?28:trade?14:flag?20:11.125)||dx*towards.x+dz*towards.z<=0)return;
    const y=floorY(x,z),a=V(x,y+(trade?2.204:2.139),z).project(eye);
    if(abs(a.x)>.91||a.y>1.18||a.y<-.58||a.z>1)return;
    const locked=cache?.person===person,facing=abs(a.x);
    const plain=secondary||(!target&&!nearby&&(d>(trade?14:11.125)||facing>(locked?.412:.343)));
    if(plain&&!flag)return;
    if(!inSight(eye.position,x,y,z,d))return;
    const score=facing+.017*min(12,d)-(locked?.068:0)-(target?.123:0)-(nearby?1.3:0);
    const entry={score,person,target,d,trade,at:480+round(a.x*480),row:round(270-a.y*270)};
    if(flag){entry.flag=flag;all.push(entry)}
    if(plain)return;
    if(!best||score<best.score){runner=best;best=entry}
    else if(!runner||score<runner.score)runner=entry
 }
 if(!c.tutorial&&!ui.kit){
    for(const a of Villagers.folks){
      if(abs(a.x-c.hero.x)>226||abs(a.y-c.hero.y)>226||!Districts.open(c,a.zone))continue;
      consider(a)
    }
    consider(c.trader,true)
 }
 drawPins(v,p,all,best);
 if(!best){
    focus.delete(v);
    if(__DEBUG__)v.nameReview=null;
    return
 }
 const {person,target,d,trade,at}=best;
 const start=cache?.person===person?cache.start:c.now;
 focus.set(v,{person,start,now:c.now});
 const alpha=smooth(0,.142,c.now-start);
 const {g,bevel,rect,text,diamond}=p;
 const name=trade?'상인 태수':person.name,kind=best.flag?.label,tab=kind?39:0;
 const meters=d>3.17?'  '+round(d)+' m':'';
 g.save();g.font='700 13px Galmuri,monospace';
 const w=round(g.measureText(name+meters).width)+24+tab;
 const left=clamp(at-round(w*.5),12,948-w);
 // Reserve the upper band for the actual task and the compass.
 const y=clamp(best.row-28,102,378);
 const edge=best.flag?.color||(target?gold:mint);
 const fallback=runner?.target&&abs(runner.at-at)>w*.5+27;
 if(__DEBUG__)v.nameReview={name,target,d,alpha,x:at,y,flag:fallback?runner.person.name:null};
 g.globalAlpha*=alpha;
 bevel(left-1,y-1,w+2,25,'#180e13b3',5);
 bevel(left,y,w,22,'#251912dd',4);
 rect(left+6,y,w-12,1,target?'#ffcb6ecc':'#cdb18388');
 if(kind){
   bevel(left+3,y+3,36,17,edge,2);
   text(kind,left+21,y+12,12,ink,'center',true)
 }
 text(name+meters,left+(w+tab)/2,y+12,13,ivory,'center',true,1,w-9-tab);
 if(best.row>y+25){
   diamond(at,y+29,5,ink);diamond(at,y+29,4,edge);diamond(at,y+29,1,ink)
 }
 g.restore();
 // Only the current destination can have a second, tiny marker.
 if(fallback&&!runner.flag&&runner.row>=104&&runner.row<416){
   diamond(runner.at,runner.row,5,ink);diamond(runner.at,runner.row,4,gold);
   diamond(runner.at,runner.row,1,ink)
 }
}
