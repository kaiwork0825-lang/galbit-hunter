import {clamp,round,abs,smooth} from '../land.mjs';
const amber='#ffce57',mint='#86eabb',ink='#2b1816';
const work=new Map();
for(const job of Contracts.jobs){
  const person=Villagers.spot(job);
  if(!work.has(person))work.set(person,[]);
  work.get(person).push(job)
}

// Use the same eligibility as Villagers and the same ticket for turn-in.
// The active route only changes priority at a person offering both.
export function badge(c,who){
 const t=c.tale;
 const main=!t.q.closed&&t.q.chapter===who.zone&&t.current.person===who.person;
 let offer=false,report=false;
 for(const job of work.get(who)||[]){
   if(Requests.ongoing(c,job)){if(Requests.ready(c,job))report=true}
   else if(!Requests.complete(c,job)&&Requests.available(c,job))offer=true;
   if(report&&offer)break
 }
 const story=main&&t.guided;
 if(!story&&!offer&&!report)return null;
 return {story,main,offer,report,turn:story?t.current.referral:report,
   label:story?'메인':report?'보고':'서브',color:story?amber:mint}
}

// This is the little flag cut into the margins of the 2D journal.
// Its shape is distinct from the bare warning above a hostile animal.
export function missionIcon(p,flag,x,y,d,focused){
 const {rect,diamond,g}=p,c=flag.color;
 const k=focused||d<11?2:1.5;
 x=round(x);y=round(y);
 const at=(u,v,w,h,color)=>rect(x+round(k*u),y+round(k*v),round(k*w),round(k*h),color);
 g.save();g.globalAlpha*=1-.39*smooth(10,21,d);
 if(flag.turn){
    at(-3,-16,7,3,ink);at(-4,-15,9,5,ink);at(0,-11,5,3,ink);
    at(-2,-10,6,3,ink);at(-2,-8,5,4,ink);
    at(-2,-15,5,2,c);at(-3,-14,2,3,c);at(2,-14,2,5,c);
    at(0,-10,3,2,c);at(-1,-9,3,4,c);at(-2,-15,4,1,'#fff6c6')
 }else{
    at(-2,-16,5,2,ink);at(-3,-15,7,7,ink);at(-2,-8,5,4,ink);
    at(-1,-15,3,10,c);at(-2,-14,5,5,c);
    at(-1,-15,3,1,'#fff5c9');at(-2,-14,1,4,'#fff5c9');
    at(2,-14,1,5,flag.story?'#ec8a30':'#45b49a')
 }
 diamond(x+1,y-2*k,k*2.63,ink);diamond(x+1,y-2*k,k*1.51,c);
 if(flag.story){
    at(-6,-13,2,2,ink);at(5,-13,2,2,ink);
    at(-6,-13,1,1,c);at(6,-13,1,1,c)
 }
 g.restore()
}

export function drawPins(v,p,all,best){
 if(__DEBUG__)v.missionFlags=[];
 const used=[];
 for(const item of all.sort((a,b)=>(b===best)-(a===best)||a.d-b.d)){
   const {flag,person,at,row,d}=item;
   if(!flag||d<1.16||d>20.01)continue;
   const focused=item===best;
   const x=clamp(at,16,944);
   let y=focused?row-33:row-3;
   const top=x<332||x>755?134:86;
   if(y<top||y>432)continue;
   // Do not stack the marker of a hidden speaker on a closer speaker.
   if(used.some(pt=>abs(pt.x-x)<19&&abs(pt.y-y)<34))continue;
   used.push({x,y});
   missionIcon(p,flag,x,y,d,focused);
   if(__DEBUG__)v.missionFlags.push({id:person.look,name:person.name,x,y,...flag});
 }
}
