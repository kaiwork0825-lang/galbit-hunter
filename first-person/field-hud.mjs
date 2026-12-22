import {thread,side} from './casebook.mjs';
import {wounded,aid} from './safety.mjs';
import {horizon} from './sky-ribbon.mjs';
import {PI,min,max,round,floor,clamp,atan2,angle,abs,sin,smooth} from './land.mjs';
import {skyState} from './ephemeris.mjs';
import {gold,paper,ivory,ink,muted,red,mint} from './paint.mjs';

import {points} from './bearings.mjs';
const pale='#ffefcf',water='#9edfde';

const pad=n=>String(n).padStart(2,'0');
export function localTime(c){
 const mins=floor(skyState(c).ms/60000)+540;
 return pad(floor(mins/60)%24)+':'+pad(mins%60)
}
export function sprite(p,name,x,y,k=1.5){
 const {icons,ink}=FieldInk,art=icons[name];
 const sx=x-art[0].length*k*.5,sy=y-art.length*k*.5;
 for(let j=0;j<art.length;j++)for(let i=0;i<art[j].length;i++){
   const c=ink[art[j][i]];
   if(c)p.rect(sx+i*k,sy+j*k,k,k,c)
 }
}
function strip(p,x,y,w,h,lit=false){
 p.bevel(x,y+2,w,h,'#1c10155e');
 p.bevel(x,y,w,h,lit?'#3a2217ef':'#241a16e6');
 p.rect(x+5,y,w-10,1,lit?'#faca71':'#dfa65b9e');
 p.rect(x+5,y+h-1,w-10,1,'#a9764757')
}
// Keep the miniature landscape on the same horizon as the direction
// scale. Off-screen bearings are pinned to the nearest end of the scale.
export function compass(p,s,c,goal,small){
 const {g,rect,text,diamond}=p;
 const mid=480,w=small?108:138,y=small?39:48;
 p.plaque(mid-w/2-4,10,w+8,y-10);
 horizon(g,c,mid-w/2,14,w,y-18);
 const turn=s.yaw*180/PI,n=round(turn/7.5),span=small?101:123;
 const fog=g.createLinearGradient(mid-span,0,mid+span,0);
 for(const [t,a] of [[0,0],[.21,.55],[.5,.77],[.79,.55],[1,0]])fog.addColorStop(t,'rgba(27,18,16,'+a+')');
 rect(mid-span,y-1,span*2,23,fog);
 rect(mid-span+15,y+16,span*2-30,1,'#f9da9b80');
 for(let j=n-8;j<=n+8;j++){
   const u=(j*7.5-turn)*1.94;
   g.save();g.globalAlpha*=clamp((span-abs(u))/26);
   if(j%6===0)text(points[(j/6%8+8)%8],mid+u,y+6,11,j%12===0?ivory:paper,'center',true,1);
   const h=j%6===0?5:j%2===0?3:2;
   rect(mid+u,y+17-h,1,h,ink);rect(mid+u-1,y+16-h,1,h,paper);g.restore()
 }
 for(let i=0;i<5;i++)rect(mid-i,y+15+i,i*2+1,1,ink);
 for(let i=0;i<4;i++)rect(mid-i,y+16+i,i*2+1,1,gold);
 const ear=c.tale.guided?c.tale.cat?.listen:c.trailEar?.view()?.ear;
 if(ear?.bearing&&ear.age<2.847){
   // Use only the eight compass directions in the written observation.
   // The marker fades where the sound came from, even during a turn.
   const index=points.indexOf(ear.bearing.slice(0,-1));
   const degrees=angle(index*PI/4-s.yaw)*180/PI;
   const x=mid+clamp(1.94*degrees,12-span,span-12);
   g.save();g.globalAlpha*=smooth(0,.095,ear.age)*(1-smooth(1.326,2.847,ear.age));
   for(let j=-3;j<=3;j++){
     const wave=sin(9.76*ear.age-.691*j)**2;
     const h=round((4-abs(j))*(.55+.87*wave));
     rect(x+3*j-1,y+26-h-1,4,h*2+3,ink);
     rect(x+3*j,y+26-h,2,h*2+1,mint)
   }
   if(abs(degrees)*1.94>span-12){
     const side=Math.sign(degrees);
     for(let j=0;j<4;j++)rect(x+side*(15-j),y+26-j,2,1+2*j,mint)
   }
   g.restore()
 }
 if(!goal)return;
 const bearing=angle(atan2(goal.x-s.x,s.z-goal.z)-s.yaw);
 // Align the marker with the actual tick at every visible heading.
 const dx=clamp(bearing*180/PI*1.94,12-span,span-12);
 const behind=abs(bearing)>(span-12)*PI/(180*1.94);
 if(behind)for(let j=0;j<5;j++){
   const x=mid+Math.sign(bearing)*(span-1-j);
   rect(x-1,y+13-j,3,2*j+3,ink);rect(x,y+14-j,2,2*j+1,gold)
 }
 diamond(mid+dx,y+14,5,ink);diamond(mid+dx,y+14,4,gold);
 diamond(mid+dx,y+14,1,'#a95523')
}

export function assignment(p,c,s,goal,d,mode,mobile){
 const {g,text,rect,key}=p,x=16,y=16;
 const m=d==null?'':round(d)+' m';
 const line2=m?goal.line.replace(/\s*\d+\s*m$/,'').trimEnd()||goal.line:goal.line;
 g.font='400 13px Galmuri,monospace';
 const story=mode==='story',tag=c.tutorial?'연습':story?'메인':mode==='job'?'서브':mode==='hunt'?'사냥':'';
 const type=goal.sound||c.tutorial?'':mode==='market'?'B':story?'L':mode==='job'?'N':
   mode==='free'?'N':mode==='finish'?'B':mode==='return'?'':'Q';
 const tone=story||!tag?gold:mint;
 const span=g.measureText(line2).width+(m?m.length*7+9:0)+24;
 const w=mobile?span>243?296:249:span>261?306:267;
 strip(p,x,y,w,52,story);
 if(tag){
   // A two-character tab stays readable in monochrome and in the rain.
   const a=x+9,b=y+5;
   p.bevel(a,b,38,20,story?'#f5c46c':'#a6d9be',2);
   rect(a+3,b,32,1,story?'#ffe6a5':'#d0ffe2');
   text(tag,a+19,b+10,12,story?'#492611':'#183d32','center',true)
 }
 const shift=tag?55:11;
 let guide='';
 if(c.tutorial&&goal.point&&d>2.5&&!c.work&&!s.aiming){
    const bearing=angle(atan2(goal.point.x-c.hero.x,c.hero.y-goal.point.y)-s.yaw);
    if(abs(bearing)>.69)guide=(bearing<0?'‹  왼쪽':'오른쪽')+(abs(bearing)>1.72?' 뒤':'')+(bearing>0?'  ›':'')
 }
 if(guide)text(guide,x+w-12,y+15,13,gold,'right',true,1);
 text(goal.title,x+shift,y+15,15,tone,'left',false,1,w-shift-(guide?88:!mobile&&type?36:10));
 if(!mobile&&type)key(type,x+w-19,y+15,17);
 if(m)text(m,x+w-11,y+37,13,ivory,'right',false,1);
 text(line2,x+11,y+37,13,pale,'left',false,1,w-23-(m?m.length*7+9:0));
 if(c.tutorial||mode==='return'||mode==='market')return;
 const done=c.fieldDone,closed=c.tale.q.closed;
 if(closed&&!done&&(c.frontier.settled||mode!=='job'))return;
 const detour=story&&c.station?.detour(c.tale);
 const line=done?'사냥 정산':story?(detour||c.lastSignal?.hint(mobile)||side(c)):closed?c.quest.name+'  '+Quests.status(c.quest):'메인  '+thread(c.tale);
 const switcher=!done&&!closed;
 const btn=done?mobile?'조사':'Enter':switcher?(mobile?'안내':'Y')+'  '+(detour?'의뢰':story?'전환':'복귀'):'Q  추적';
 const tint=done||!story&&!closed?gold:mint;
 p.bevel(x+4,y+54,w-8,23,'#1d1714d9',3);
 rect(x+13,y+60,6,9,tint);
 rect(x+13,y+69,2,2,tint);rect(x+17,y+69,2,2,tint);
 const end=mobile?70:58;
 text(line,x+26,y+66,12,done||closed?paper:tint,'left',false,1,w-29-end);
 if(mobile&&switcher){
   p.bevel(x+w-70,y+56,64,19,story?'#345046':'#6e4926',3);
   text(btn,x+w-38,y+66,11,story?'#cbf4d5':'#ffe2a1','center',true,0,59)
 }else if(!mobile)text(btn,x+w-14,y+66,11,muted,'right')
}
export function weatherPlate(p,c){
 const {text,rect}=p,x=755,w=189,y=16;
 strip(p,x,y,w,51);
 const area=Districts.at(c.hero.x,c.hero.y);
 text(area.name,x+11,y+15,14,gold,'left',true,1,99);
 text(localTime(c),x+w-11,y+15,13,ivory,'right',false,1);
 // The hour ribbon and the label share one sky during time-lapse too.
 const sky=skyState(c),h=sky.hour;
 const period=h<.16?'아침':h<.78?'낮':h<.962?'해질녘':sky.sunYaw<PI&&sky.night<.6?'새벽':'밤';
 text(period+' · '+c.weather.name,x+11,y+36,12,pale,'left',false,1,115);
 rect(x+w-64,y+29,1,13,'#875d3c');
 text(c.tutorial?'K 연습 끝':'M  지도',x+w-11,y+36,12,paper,'right',false,1,49)
}
function gauge(p,x,y,w,f,tint){
 p.rect(x-1,y-1,w+2,8,'#190f10');p.rect(x,y,w,6,'#695347');
 const fill=round(w*clamp(f));
 p.rect(x,y,fill,6,tint);p.rect(x,y,fill,1,'#fff2d276');
 for(let i=1;i<5;i++)p.rect(x+round(w*i/5),y,1,6,'#3a20169e')
}
// In first person the rifle occupies the right hand side. Put the original
// camp provisions in the opposite corner. Leave open ground around the sight.
export function vitals(p,c,s,mobile,brief){
 const {text,rect,bevel,g}=p,m=c.meals,hp=c.frontier.health;
 const {heat,heal}=c.frontier.kit,boost=!c.tutorial&&(heat>0||heal>0);
 const thaw=c.warmth<1&&(c.home||c.journey.shelter||c.fires?.near());
 const wound=wounded(c),hurt=boost||wound||hp<100||c.warmth<.955||thaw||c.threat?.alive;
 const x=16,w=mobile?195:222;
 const available=m.available&&!c.tutorial?.result&&(!brief||s.meal||m.fullness<=25||m.hydration<=25);
 const full=!brief&&!mobile&&available&&!s.track&&!s.crouch&&!s.meal;
 const height=(available?38:0)+(full?28:0)+(boost?21:0)+(hurt?31:0)+(wound?30:0);
 const y=mobile?98:524-height;
 if(height){
   strip(p,x,y,w,height,hurt&&hp<40);
   const half=(w-4)/2;
   if(available)for(let i=0;i<2;i++){
     const u=x+2+half*i,amount=i?m.hydration:m.fullness,warn=amount<=20;
     const tint=warn?'#ff9065':i?water:gold;
     CampArt.icon(g,i?'drop':'roast',u+16,y+19,1.25);
     text(i?'수분':'포만',u+30,y+12,13,tint);
     text(String(round(amount)),u+half-9,y+12,13,tint,'right',true);
     gauge(p,u+30,y+23,half-39,amount/100,tint)
   }
   if(available)rect(x+w/2,y+6,1,26,'#e1b16b60');
   if(full){
     const yy=y+37;
     for(const [i,item,k,label] of [[0,'pack','I','배낭'],[1,'fire','G','굽기'],[2,'berry','Alt','퀵']]){
       const u=x+5+i*71;
       bevel(u,yy,69,24,'#775135',2);
       bevel(u+1,yy+1,67,22,'#432e23',2);
       CampArt.icon(g,item,u+12,yy+12,1);
       text(k,u+(i===2?19:23),yy+13,12,gold);
       text(label,u+65,yy+13,11,pale,'right');
       if(i===1&&m.stock.raw)text(String(min(m.stock.raw,99)),u+18,yy+5,10,ivory,'center',true,1)
     }
   }
   if(hurt){
     const yy=y+height-29-(wound?30:0);
     if(boost)for(const [i,t] of [[0,heal],[1,heat]]){
       if(t<=0)continue;
       const u=x+5+half*i;
       bevel(u,yy-21,half-6,21,i?'#744422':'#2a5241',2);
       text((i?'초콜릿':'꿀사탕')+'  '+Math.ceil(t)+'초',u+half/2-3,yy-10,12,i?gold:mint,'center',true)
     }
     if(wound)aid(p,c,x,y+height-30,w,mobile);
     sprite(p,'heart',x+17,yy+13,1);
     text('체력 '+round(hp),x+31,yy+12,12,hp<42?red:pale);
     sprite(p,'flame',x+half+17,yy+13,1);
     text('체온 '+round(c.warmth*100),x+half+31,yy+12,12,thaw?gold:c.warmth<.39?water:pale);
     if(thaw){
       const u=x+w-15,v=yy+13-round(1.3*sin(c.now*4.3));
       rect(u-1,v-6,3,10,gold);
       for(let j=0;j<3;j++)rect(u-j-1,v+j-6,3+2*j,2,gold)
     }
   }
 }
 if(!mobile){
   let yy=y-6;
   if(s.stamina<.99||s.run>.1){
     yy-=7;gauge(p,x+4,yy,w-8,s.stamina,s.tired?red:gold);yy-=7
   }
   if(s.crouch||s.track||c.returning){
     const status=c.returning?'본부 복귀 중':s.track?(s.crouch?'은신  ·  추적':'흔적 추적'):'은신 중';
     bevel(x,yy-25,117,25,'#251610da');
     sprite(p,s.track?'paw':c.returning?'tent':'inspect',x+16,yy-13,1);
     text(status,x+70,yy-12,12,paper,'center',true)
   }
 }
}
export function tracking(p,title,line,y){
 const {g,text}=p;
 g.font='13px Galmuri,monospace';
 const w=clamp(max(g.measureText(line).width,g.measureText(title).width)+60,240,410);
 const x=480-w/2;
 strip(p,x,y,w,51);
 sprite(p,'paw',x+22,y+25,1.5);
 text(title,x+43,y+15,14,gold,'left',false,1,w-52);
 text(line,x+43,y+36,13,pale,'left',false,1,w-52)
}

export function listening(p,ear,y){
 const {g,rect,bevel,text}=p;
 const on=ear.heard,hot=!!ear.bearing;
 const alpha=smooth(.187,.453,ear.still)*(on?1-smooth(2.862,3.718,ear.age):1);
 if(alpha<=0)return;
 const label=on||'귀 기울이는 중';
 g.save();g.globalAlpha*=alpha;
 g.font='14px Galmuri,monospace';
 const w=clamp(g.measureText(label).width+68,186,328),x=480-w/2;
 bevel(x,y,w,34,'#211612de',3);
 const color=hot?mint:on?gold:muted;
 const begin=clamp(ear.still*.5);
 for(let j=-3;j<=3;j++){
   const active=on||j+3<7*begin;
   const f=hot?.5+.5*sin(ear.age*10-j*1.098):.329;
   const h=1+round((4-abs(j))*(.827+f));
   rect(x+24+3*j,y+17-h,2,2*h+1,active?color:'#795737')
 }
 text(label,x+44,y+17,14,on?ivory:paper,'left',false,1,w-56);
 g.restore()
}
