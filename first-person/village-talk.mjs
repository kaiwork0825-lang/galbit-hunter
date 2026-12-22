import {featherPass} from './two-quills.mjs';
import {bracing,wrist} from './ferry/seine.mjs';
import {report} from './sujin/impression.mjs';
import {listenIn} from './witness.mjs';
import {sampleView} from './pine-vet.mjs';
import {fenTour} from './fen-keeper.mjs';
import {ridgeLesson} from './maple-guide.mjs';
import {passKey} from './snow-host.mjs';
import {surveyLesson} from './lake-researcher.mjs';
import {charcoalPass} from './logger-sketch.mjs';
import {ferryChoice} from './boatman.mjs';
import {V} from '../art/hunter/voxel.mjs';
import {sin,cos,angle,atan2,abs,hypot,floorY,clamp,smooth,mix,obstacleBetween} from './land.mjs';

const handwork=c=>bracing(c)||report(c)||ferryChoice(c)||charcoalPass(c)||featherPass(c)||surveyLesson(c)||passKey(c)||ridgeLesson(c)||fenTour(c);
const ink='#251a16',gold='#ffd17e',paper='#ffedc7',dull='#d8ba93',mint='#b9e3bf';
const ribbons=['#a25b29','#366b6c','#57643a','#555c83','#386573','#596885','#913925','#605932'];
function voice(s,person,line){
 const last=s.speakerLine;
 if(last&&last.person===person&&last.line===line)return;
 const beats=[];
 let t=.18;
 for(const letter of line){
   if(/[.…?!,]/.test(letter)){t+=.217;continue}
   if(/\s/.test(letter)){t+=.039;continue}
   const speed=.135+.025*sin(letter.charCodeAt(0)*.824+person.look);
   beats.push([t,speed]);t+=speed
 }
 s.speakerLine={person,line,beats,start:s.now,duration:t+.046}
}
export function speaking(s,person){
 const line=s.speakerLine;
 if(!line||line.person!==person)return {activity:0,mouth:0,age:0};
 const age=s.now-line.start;
 let mouth=0;
 for(const [at,d] of line.beats){
   if(age<at)break;
   if(age<at+d){mouth=sin((age-at)*3.14159/d);break}
 }
 return {activity:smooth(.01,.29,age)*smooth(line.duration+.32,line.duration-.09,age),mouth,age}
}
// Balance the last two lines and prefer breaks after a full stop.
// Cache only the current reply so rerendering at 60 Hz never reflows it.
function reply(g,s,line,width){
 const prev=s.conversation.last;
 if(prev?.line===line&&prev.typeset)return prev.typeset;
 let font=19;
 let rows=MenuArt.wrap(g,line,width,font,'journal');
 if(rows.length>4){font=17;rows=MenuArt.wrap(g,line,width,font,'journal')}
 const measure=v=>MenuArt.width(g,v,font,'journal');
 for(let i=rows.length-1;i>0;i--){
   const words=rows[i-1]+' '+rows[i];
   let score=Infinity;
   for(let j=words.indexOf(' ');j>=0;j=words.indexOf(' ',j+1)){
     const first=words.slice(0,j),last=words.slice(j+1);
     const a=measure(first);
     if(a>width)break;
     const b=measure(last);
     if(b>width)continue;
     const cost=abs(a-b)+(a<b?35:0)+(/[.?!…]$/.test(first)?0:first.endsWith(',')?59:97);
     if(cost<score){rows[i-1]=first;rows[i]=last;score=cost}
   }
 }
 return {font,rows}
}
// Keep the portrait, reply, numbered choices, notice and exact hand-in
// quantities in the original HUD coordinate system for both input modes.
function workSlip(g,s,cut,word,rect,hit,{food,t,end,name,verb},alpha){
 const x=679,y=416,w=248;
 name??=food?(food==='raw'?'생고기 한 점':'잘 익은 고기 한 점'):'노 손질 돕기';
 verb??=food?(t<1.83?'고기 건네기':'받아 든 새참'):t<1.08?'갈라진 곳 짚기':t<3.62?'삼끈 감기':'매듭 조이기';
 g.save();g.globalAlpha*=alpha;
 cut(x-2,y+3,w+4,94,'#160d09a3',6);
 cut(x,y,w,94,'#a87b47',5);cut(x+2,y+2,w-4,90,'#291d18',4);
 word(name,x+17,y+21,16,gold,'left',0);
 const next=hit?.(x-1,y+32,w-5,60,0);
 word(s.pointer.touch?'건너뛰기':'E  건너뛰기',x+w-14,y+52,13,next?gold:dull,'right',0);
 const hot=hit?.(x+w-38,y+4,34,34,-1);
 cut(x+w-38,y+4,34,34,hot?'#7e5737':'#49352b',4);
 word('×',x+w-21,y+20,20,paper,'center',0);
 const room=s.pointer.touch?151:133;
 word(verb,x+17,y+51,MenuArt.fit(g,verb,room,18,15),paper,'left',0);
 const k=smooth(.32,end-.76,t);
 for(let j=0;j<4;j++){
   const a=x+17+j*54;
   rect(a,y+74,50,5,'#5c4131');
   rect(a,y+74,Math.round(50*clamp(k*4-j)),5,'#eeb763')
 }
 g.restore()
}
function dialogue(g,s,{word,cut,rect},{person,line,choices,cursor,tag,page,hit,objective},alpha){
 if(!person)return false;
 const act=hit&&handwork(s);
 if(act&&act.t<act.end-.42){
   // The player may still dismiss or fast-forward this part of the reply.
   s.speakerLine=null;s.conversation.last=null;
   if(act.grip!==undefined)wrist(g,{word,cut,rect},act.t);
   workSlip(g,s,cut,word,rect,hit,act,alpha*smooth(.014,.276,act.t)*smooth(act.end-.42,act.end-.696,act.t));
   return true
 }
 if(act)alpha*=smooth(act.end-.42,act.end-.07,act.t);
 const w=398,x=536,l=x+20,right=x+w-20,inside=w-40;
 const typeset=reply(g,s,line,inside-10);
 if(hit){
   s.conversation.last={person,line,choices,cursor,tag,page,objective,typeset};
   voice(s,person,line)
 }
 if(!hit&&alpha<=0)return true;
 const story=!!page,delivery=objective?.delivery,branch=choices.length>1;
 const touch=s.pointer.touch;
 const title=objective?.title||'',goal=objective?.text||'';
 const {font,rows}=typeset;
 const targets=goal?MenuArt.wrap(g,goal,inside-23,16):[];
 const step=rows.length>4?21:26;
 const textHeight=Math.max(2,rows.length)*step+25;
 const infoHeight=objective?35+targets.length*21+(delivery?30:0)+8:0;
 const actions=branch?99:52;
 const h=124+textHeight+infoHeight+actions+19;
 const top=Math.round((540-h)/2);
 const label=(v,x,y,size,c=paper,align='left',room=inside,face)=>{
   const font=MenuArt.fit(g,v,room,size,13,face);
   word(v,x,y,font,c,align,0,face)
 };
 g.save();g.globalAlpha*=alpha;
 // A narrow binding in the village roof dye and the map's portrait.
 cut(x-2,top+3,w+4,h,'#160e0bb3',7);
 cut(x,top,w,h,'#201610',6);cut(x+2,top+2,w-4,h-4,'#a27546',5);
 cut(x+3,top+3,w-6,h-6,'#302219',5);
 cut(x+5,top+5,w-10,h-10,'#2c201a',4);
 rect(x+5,top+8,4,h-16,ribbons[person.zone]);
 for(const y of [top+25,top+h-34]){
   cut(x-3,y,16,8,'#4f3020',2);cut(x-2,y,14,6,'#ad7643',2);
   rect(x,y+1,9,1,'#e6b374')
 }
 const port=top+18;
 cut(l,port,90,90,'#b67e41',4);cut(l+2,port+2,86,86,'#ffd488',3);
 cut(l+3,port+3,84,84,'#483326',3);
 Conversation.portrait(g,person,l+5,port+5,80);
 for(const u of [l+4,l+83])for(const v of [port+4,port+83]){
   rect(u,v,3,3,'#825930');rect(u,v,2,2,'#ffebaa')
 }
 const a=l+106;
 const band=story?gold:mint;
 cut(a,top+18,51,23,band,3);
 label(story?'메인':'서브',a+25,top+30,15,'#30251a','center',46);
 label(Districts.areas[person.zone].village,a+61,top+30,14,dull,'left',145);
 label(person.name,a,top+60,24,gold,'left',70);
 label(person.job,a+72,top+62,16,paper,'left',177);
 label((tag||'').replace(/^메인 +/,''),a,top+93,15,band,'left',right-a);
 const close=hit?.(right-25,top+14,33,33,-1);
 cut(right-25,top+14,33,33,close?'#8e6036':'#473328',4);
 label('×',right-9,top+29,20,paper,'center',23);
 rect(l,top+122,inside,1,'#755436');
 const cy=top+122+textHeight/2;
 rows.forEach((row,i)=>label(row,l+4,cy+step*(i-(rows.length-1)/2),font,paper,'left',inside-7,'journal'));
 const by=top+122+textHeight;
 if(objective){
   cut(l,by,inside,infoHeight,'#201813',4);
   rect(l+9,by,inside-18,1,'#493726');
   label(title,l+12,by+17,14,gold);
   targets.forEach((v,i)=>label(v,l+12,by+41+21*i,16,mint,'left',inside-23));
   if(delivery){
     const y=by+infoHeight-20;
     rect(l+11,y-15,inside-22,1,'#5d442d');
     label('납품 물품',l+12,y,14,gold);
     label(delivery,right-12,y,16,paper,'right',inside-107)
   }
 }
 function button(i,x,y,w,text,key){
   const hot=hit?.(x,y,w,41,i)||i===cursor;
   cut(x,y+2,w,41,'#170f0b',4);
   cut(x,y,w,41,hot?'#ffd883':'#956740',4);cut(x+1,y+1,w-2,39,hot?'#e2a658':'#4c3728',3);
   rect(x+7,y+1,w-14,1,hot?'#ffe09d':'#755034');
   const fg=hot?ink:paper;
   if(touch)label(text,x+w/2,y+20,17,fg,'center',w-19);
   else{
     const keyWidth=key==='Tab'?47:27;
     cut(x+10,y+8,keyWidth,25,hot?'#532f19':'#2a1e17',3);
     label(key,x+10+keyWidth/2,y+20,15,hot?'#fff0cb':'#ffda91','center',keyWidth-5);
     label(text,x+keyWidth+23,y+20,17,fg,'left',w-keyWidth-34)
   }
 }
 if(branch){
   for(let i=0;i<choices.length;i++){
     const text=story?choices[i]:choices[i].replace(/^(E|Tab)\s+/,'');
     button(i,l,top+h-107+i*48,inside,text,story?String(i+1):i?'Tab':cursor?'1':'E')
   }
 }else{
   label(page||'',l+5,top+h-39,15,dull);
   button(0,right-202,top+h-59,202,choices[0].replace(/^E\s+/,''),'E')
 }
 g.restore();return true
}

// Check the actual line from the camera to both shoulders. Exclude the
// resident's own collision cylinder, then prefer the direction of approach.
function viewOf(a,p){
 const x=a.x/8,z=a.y/8,y=floorY(x,z)+1.61;
 const dx=p.x-x,dz=p.z-z,from=atan2(-dx,dz);
 const r=clamp(hypot(dx,dz),a.look===5?2.57:2.414,2.841);
 const end=V(),start=V();
 let best,score=Infinity;
 for(const offset of [0,.21,-.21,.48,-.48,.83,-.83,1.27,-1.27,1.64,-1.64,2.16,-2.16,2.67,-2.67,3.14]){
   const yaw=from+offset,ux=-sin(yaw),uz=cos(yaw);
   let cost=abs(offset);
   const sx=x+ux*r,sz=z+uz*r;
   start.set(sx,y,sz);
   for(const j of [0,.316,-.316]){
     end.set(x+ux*.405+j*uz,y-(j?.393:.058),z+uz*.405-j*ux);
     if(obstacleBetween(start,end)<Infinity)cost+=j?2.84:5
   }
   if(cost<score){best={x:sx,y,z:sz,yaw,r,person:a};score=cost}
   if(!cost)break
 }
 return best
}
export function villageTalk(c){
 c.speechPanel=dialogue;
 c.witness=listenIn(c);
 let frame;
 return (talk,w,eye,yaw,pitch)=>{
   if(!talk||!w){
     c.storyFacing=null;c.speakerLine=null;
     frame=null;return {yaw,pitch}
   }
   if(!frame||frame.person!==talk)frame=viewOf(talk,eye.position);
   const a=frame;
   c.storyFacing=a;
   // Follow the knot when Bokman holds up his net. The gesture does not
   // block a reply and continues smoothly if a choice changes the text.
   const m=c.tale.modal;
   if(m?.person===talk&&m.node?.id==='boat')a.netAt??=c.now;
   const netAge=c.now-(a.netAt??c.now);
   const knot=a.netAt===undefined?null:{
     lean:smooth(.84,1.86,netAge)*smooth(4.86,3.23,netAge),
     distance:1.578,turn:-.039,tilt:.465
   };
   const act=handwork(c)||sampleView(c)||knot,lean=act?.lean||0;
   const gap=(a.r-(act?.distance??(act?.food?1.54:1.31)))*lean;
   eye.position.x=mix(eye.position.x,a.x+sin(a.yaw)*gap,w);
   eye.position.y=mix(eye.position.y,a.y+.008*sin(c.now*1.71)-lean*.119,w);
   eye.position.z=mix(eye.position.z,a.z-cos(a.yaw)*gap,w);
   yaw+=angle(a.yaw+.272-lean*(act?.turn??(act?.food?.129:.237))-yaw)*w;
   pitch=mix(pitch,-.119-lean*(act?.tilt??(act?.food?.302:.417)),w);
   return {yaw,pitch}
 }
}
