import {watchBoat,optionF} from './silver-lake/still-water.mjs';
import {signalTime,heldOpen,fieldNote} from './canyon-call.mjs';
import {throughGlass,shoalOffer} from './shoal-family.mjs';
import {leafOffer,leafPage} from './inside-cover.mjs';
import {watchPerch,perchOffer} from './waterside-gift.mjs';
import {study} from './watercolours.mjs';
import {binocularRim} from './optics.mjs';
import {smooth,PI,cos,sin,round,min,max} from './land.mjs';

const paper='#f9e2ba',gold='#ffc970',mint='#b2e6bf',ink='#32251b';
function card(g,c,t,m,{rect,cut,word}){
 const x=569,w=366,y=79,mid=x+w/2;
 cut(x,y+5,w,384,'#100f13aa',6);
 cut(x,y,w,384,'#271e18fa',6);
 cut(x+2,y+2,w-4,380,'#957244',5);
 cut(x+3,y+3,w-6,378,'#2d211afc',5);
 for(const v of [34,339])cut(x-4,y+v,9,23,'#b48248',2);
 word('도윤의 수첩',x+19,y+25,16,gold,'left',1,'journal');
 word(m.seenAt||(m.replay?'다시 보기':'관찰 완료'),x+w-19,y+25,15,mint,'right');
 rect(x+19,y+45,w-38,1,'#825f3a');
 word(m.observation.place+'의 탁본',mid,y+71,20,paper,'center',2,'journal');
 cut(x+21,y+91,w-42,112,'#e5c48d',4);
 g.save();g.beginPath();g.rect(x+21,y+91,w-42,112);g.clip();
 if(study(g,m.sketch||t.q.studies?.[m.film],x+25,y+95,200,104)){
   rect(x+229,y+95,1,104,'#9f774a');
   g.translate(x+287,y+147);g.scale(4,4);
   StoryArt.paw(g,m.moon?'moon':'plain','#5e3d2a')
 }else{
   g.translate(mid,y+146);g.scale(4,4);
   StoryArt.comparison(g,t,'pair',m.moon?t.q.lake:1-t.q.lake,m.time)
 }
 g.restore();
 const labels=m.moon?['반달처럼 패인 귀','어깨의 흰 흉터 두 줄','오른쪽 앞발 세 발가락']:
   ['온전한 두 귀','흉터가 없는 어깨','오른쪽 앞발 네 발가락'];
 labels.forEach((line,i)=>{
   cut(x+48,y+225+31*i,6,6,i===2?mint:gold,2);
   word(line,x+68,y+228+31*i,18,i===2?mint:paper,'left',2,'journal')
 });
 const i=1,b={x:x+44,y:y+320,w:w-88,h:43,i};
 m.buttons.push(b);
 cut(b.x,b.y,b.w,b.h,m.hot===i?'#ffce76':'#dea75e',4);
 word((c.pointer.touch?'':'E    ')+(m.replay?'돌아가기':'수첩에 그리기')+'    ›',mid,b.y+22,17,ink,'center',0)
}
function focusRing(g,m,rect){
 const ok=m.focus>0,col=ok?'#c1fac0':'#ffe7a4';
 const x=round(m.x*2),y=round(m.y*2),radius=m.step?35:51;
 for(let j=0;j<56;j++){
   if(j%14<4||m.follow&&j%2)continue;
   const a=(j-2)*PI/28,u=x+round(radius*cos(a)),v=y+round(radius*sin(a));
   rect(u-2,v-2,5,5,'#2821169f');rect(u-1,v-1,3,3,col)
 }
 rect(x-4,y-1,9,3,'#281c14b3');rect(x-1,y-4,3,9,'#281c14b3');
 rect(x-4,y,9,1,col);rect(x,y-4,1,9,col);
 const top=min(y+radius+11,435);
 rect(x-51,top-1,102,6,'#1a1814cc');
 for(let j=0;j<10;j++)rect(x-50+j*10,top,9,4,j<10*m.focus?mint:'#927b57');
 if(!m.follow&&!ok&&m.age>2.6){
   // A faint glint leads the eye to the moving subject, not a fixed
   // point in the centre of the binocular image.
   const a=m.observation,u=round(a.x*2),v=round(a.y*2);
   if((x-u)**2+(y-v)**2>radius*radius){
     g.save();g.globalAlpha*=.43+.37*cos(m.time*3.8);
     const d=round(11+2.6*cos(m.time*3.8));
     for(const j of [-1,1]){
       rect(u+j*d-1,v-1,3,3,paper);rect(u-1,v+j*d-1,3,3,paper)
     }
     g.restore()
   }
 }
}
export function watchGlass(g,c,t,m,d){
 if(!m.observation)return false;
 if(throughGlass(g,c,m,d)||leafPage(g,c,t,m,d)||watchPerch(g,c,m,d))return true;
 const {rect,cut,word}=d,touch=c.pointer.touch;
 g.save();
 if(watchBoat(g,m,d,touch)){g.restore();return true}
 if(m.step===2){
   rect(0,0,960,540,'#201a111c');card(g,c,t,m,d);perchOffer(g,c,m,d);leafOffer(g,c,m,d);shoalOffer(g,c,m,d)
 }else{
   g.save();g.globalAlpha*=1-heldOpen(signalTime(m));
   binocularRim(g);
   const called=signalTime(m);
   const step=m.step;g.globalAlpha*=called<0?1:smooth(2.87,3.442,called);
   word(m.observation.place,480,28,20,gold,'center',1,'journal');
   for(const j of [-1,1]){
     const u=j===1?562:316;
     rect(u,28,82,1,'#906d45');cut(u+(j===1?-3:79),26,5,5,'#bd9459',1)
   }
   word('쌍안경',92,210,17,gold,'center');
   word((step+1)+'  /  2',92,243,19,paper,'center');
   rect(42,266,100,1,'#775e40');
   for(let i=0;i<2;i++)cut(51+i*43,280,39,5,i<step?mint:i===step?gold:'#584736',1);
   const hint=step?'오른쪽 앞발이 남긴 자국':'왼쪽 귀와 어깨';
   const follow=m.follow?(touch?'따라보는 중    ·    다른 곳을 눌러 해제':'따라보는 중    ·    마우스를 움직여 해제'):
    touch?'대상을 누르거나 여기를 눌러 따라보기':'마우스로 따라보기    ·    E   초점 맞추기';
   cut(259,435,442,41,'#151911d9',4);
   word(hint+'  ·  '+(m.focus>0?'관찰 중':'가까이 살피기'),480,455,18,m.focus>0?mint:paper,'center',1,'journal');
   StoryFilm.button(g,d,m,266,484,428,40,follow,0);
   focusRing(g,m,rect);
   const u=865,cy=259;
   for(let j=-6;j<=6;j++)rect(u-21,cy+j*8,j%3?8:17,1,'#907858');
   rect(u-22,cy+48-round(96*m.focus)-1,24,3,m.focus?mint:gold);
   word(round(100*m.focus)+'%',u+22,cy,15,paper,'center');
   g.restore();fieldNote(g,m,d,touch);optionF(g,m,d,touch)
 }
 StoryFilm.button(g,d,m,801,12,134,36,touch?'접기':'Esc   접기',5);
 if(m.time<.29)rect(0,0,960,540,'rgba(9,11,10,'+max(0,1-m.time/.29)+')');
 g.restore();return true
}
