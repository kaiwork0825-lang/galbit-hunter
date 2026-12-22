import {goods,benefit,recipe,fuel,refusal} from './catalog.mjs';
import {stamp} from './sprites.mjs';

const {cos,sin,hypot,round,floor,min,max,PI}=Math;
const slots=['water','berry','rice','roast','char','raw','fire','craft','aid','candy','chocolate','fill'];
const reach=201,neutral=156;
function create(s,keys,hold){
 const x=480,y=270,list=keys||slots;
 const points=list.map((key,i)=>{
   const angle=2*PI*i/list.length-PI/2;
   return {key,angle,x:x+round(reach*cos(angle)),y:y+round(reach*sin(angle))}
 });
 return {x,y,points,hold:hold&&!s.pointer.touch,selected:null,dx:0,dy:0,neutral,reach}
}
// Every gesture starts in the centre. Keep the direction at the edge
// even after a long sweep. Reversing the sweep immediately backs out.
function point(w,x,y,press=false){
 if(!press&&w.start){
    if(hypot(x-w.start.x,y-w.start.y)<84)return;
    w.start=null
 }
 const dx=x-w.x,dy=y-w.y,r=hypot(dx,dy),limit=min(1,234/(r||1));
 w.dx=dx*limit;w.dy=dy*limit;
 w.selected=null;
 if(r<neutral||!w.hold&&r>252)return;
 const n=w.points.length,i=round((Math.atan2(dy,dx)+PI/2)*n/(2*PI));
 w.selected=w.points[(i+n)%n].key
}
const workshop=s=>s.journey.camps.find(o=>o.level>=3&&o.built&&Ecology.dist(o,s.hero)<50);
function bench(s){
 const j=s.journey,o=workshop(s);
 if(!o)return;
 j.open(o);
 if(j.panel!==o)return;
 // Open the existing confirmation, never spend wood on a hover.
 j.sub='chest';j.choiceIndex=j.buttons().findIndex(b=>b.id==='craft')
}
function entry(s,key){
 const m=s.meals,p=s.wallet.trail,c=s.frontier,b=c.supply;
 const danger=s.threat?.alive||s.peril.strike;
 if(key==='fire'){
   const n=min(floor(p.branches/fuel),p.flint);
   return {name:'모닥불 피우기',count:n+'회',none:n===0,pocket:0,desc:recipe,
       extra:'나뭇가지 '+p.branches+'개  ·  부싯돌 '+p.flint+'회',reason:refusal(s,goods[0]),act:'자리 고르기'}
 }
 if(key==='chocolate'||key==='candy'){
   const i=key==='chocolate'?2:3,o=goods[i];
   return {name:o.name,count:p[key],none:!p[key],desc:benefit(o),extra:'포만감 +'+o.food,reason:refusal(s,o),pocket:i,act:'먹기'}
 }
 if(key==='fill'){
   const loc=Supplies.source(s.hero);
   return {name:'수통 채우기',count:'보충',desc:'수통  '+m.stock.water+' / '+m.capacity+' mL',extra:loc,
     none:!loc,reason:danger?'안전한 곳에서 채우세요.':m.stock.water>=m.capacity?'수통이 가득 찼어요.':!loc?'물가나 옹달샘으로 가세요.':'',act:'채우기'}
 }
 if(key==='craft'){
   const o=workshop(s);
   return {name:'붕대 제작',count:'제작',none:!o||!b.wood,desc:'목재 1개로 붕대 한 개',extra:'목재 '+b.wood+'개  ·  붕대 '+b.bandage+'개',
     reason:!o?'3단계 이상 쉼터에서 만들어요.':s.threat?.alive&&!Threats.safe(s)?'먼저 추격을 벗어나세요.':'',act:'작업대 열기'}
 }
 if(key==='aid'){
   return {name:'붕대 감기',count:b.bandage,none:!b.bandage,desc:'체력 +'+(30+8*Gear.rank(s,'aid'))+'  ·  출혈과 부상 치료',
     extra:'남은 붕대 '+b.bandage+'개',act:'감기',reason:!b.bandage?'붕대를 먼저 만드세요.':c.health>=100&&!c.bleed&&!c.injury?'다친 곳이 없어요.':''}
 }
 const o=Supplies.foods[key],n=m.stock[key];
 if(key==='raw')return {name:'고기 굽기',count:n,none:!n,desc:'생고기 '+n+'점',extra:'휴대용 화로를 펼쳐요.',act:'화로 펼치기',
    reason:!n?'생고기가 없어요.':s.threat?.alive?'위험이 가실 때까지 기다리세요.':''};
 const water=key==='water';
 const desc=water?'수분 +'+(m.sipAmount()/10).toFixed(1).replace(/\.0$/,'')+'  ·  '+m.sipAmount()+' mL':'포만감 +'+o.food+(o.drink?'  ·  수분 +'+o.drink:'');
 return {name:o.name,count:water?n+' mL':n,none:!n,desc,extra:water?'수통  '+n+' / '+m.capacity+' mL':o.note,
    reason:!n?water?'수통이 비었어요.':'배낭에 남아 있지 않아요.':m.refusal(key),act:water?'마시기':'먹기'}
}
// Reuse the backpack's illustrated portions. Two original linen stamps
// distinguish treating a wound from making a fresh wrap at the bench.
function glyph(g,k,x,y,lit){
 if(k==='candy'||k==='chocolate')return stamp(g,k,x,y,2);
 if(k==='fill')return CampArt.icon(g,'drop',x,y,lit?2.8:2.5);
 if(k==='fire')return CampArt.icon(g,k,x,y,lit?2.72:2.49);
 if(k!=='aid'&&k!=='craft')return CampArt.icon(g,k,x,y,lit?2.38:2.14);
 const ink='#392019',ivory='#fff1c7',tan='#d6aa70',red='#b83828',brown='#88522d';
 const box=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(x+a*2,y+b*2,w*2,h*2)};
 if(k==='aid'){
   box(-5,-7,10,4,ink);box(-3,-6,6,2,tan);box(-9,-4,18,11,ink);box(-8,-5,16,13,ink);
   box(-8,-3,16,9,brown);box(-7,-4,14,10,tan);box(-6,-4,12,9,ivory);
   box(-1,-3,2,7,red);box(-4,-1,8,3,red);
 }else{
   box(-7,0,16,6,ink);box(-6,1,14,3,tan);box(-5,1,12,2,ivory);
   box(-8,-4,12,8,ink);box(-6,-6,8,12,ink);box(-7,-5,10,10,ink);
   box(-7,-3,10,6,tan);box(-6,-4,8,8,tan);box(-5,-5,6,10,ivory);box(-6,-3,8,6,ivory);
   box(-4,-3,4,6,brown);box(-5,-2,6,4,brown);box(-4,-2,4,4,tan);box(-3,-1,2,2,ink);
   box(6,-7,1,5,ivory);box(4,-5,5,1,ivory);box(5,-6,3,3,'#ffe075')
 }
}
// A brass compass around the clear zone. Place counts on the rim and
// descriptions inside it so that steering never hides the chosen action.
function draw(g,s,d){
 const {word,rect,cut}=d,w=s.meals.wheel,{x,y,points,selected,dx,dy}=w;
 const gold='#ffd173',pale='#fff0cb',aqua='#aae5df',mint='#c4dfaa';
 const circle=(x,y,r,c,k=0)=>{
   g.beginPath();g.arc(x,y,r,0,2*PI);
   if(k){g.strokeStyle=c;g.lineWidth=k;g.stroke()}
   else{g.fillStyle=c;g.fill()}
 };
 const wedge=(a,half,inner,outer,color)=>{
   g.beginPath();g.arc(x,y,outer,a-half,a+half);
   g.arc(x,y,inner,a+half,a-half,true);g.closePath();g.fillStyle=color;g.fill()
 };
 const printed=(msg,Y,size,tint=pale,width=239)=>word(msg,x,Y,MenuArt.fit(g,msg,width,size),tint,'center',1);
 g.save();
 const fog=g.createRadialGradient(x,y,32,x,y,505);
 fog.addColorStop(0,'#2218109c');fog.addColorStop(.54,'#1f181483');fog.addColorStop(1,'#1010144a');
 rect(0,0,960,540,fog);
 circle(x,y,reach,'#140f10c9',88);
 circle(x,y,245,'#b08e5aac',1.5);
 circle(x,y,neutral,'#edc28399',1.5);
 circle(x,y,neutral-7,'#39271bc7',1);
 for(let i=0;i<96;i++){
   const a=2*PI*i/96,major=!(i%4);
   wedge(a,major?.0042:.003,major?235:239,242,major?'#f7d38bc0':'#e0cba76d')
 }
 const half=min(.84,PI/points.length);
 let choice;
 for(const p of points){
   const k=p.key,lit=selected===k;
   const o=entry(s,k),r=lit?33:29,W=k==='water'?62:44;
   if(lit){
     choice=o;
     wedge(p.angle,half-.006,neutral,245,'#d58e365e');
     wedge(p.angle,half-.007,243,247,gold);
     wedge(p.angle,half-.007,neutral-2,neutral+1,gold)
   }
   if(points.length>=6)wedge(p.angle+half,.0031,neutral+6,240,'#dfb76b50');
   const soft=o.none&&!lit;
   circle(p.x,p.y+3,r+2,'#130f0eb9');
   circle(p.x,p.y,r+2,lit?gold:soft?'#8b7258':'#ccb38a');
   circle(p.x,p.y,r,lit?'#8b4c23':'#513725');
   circle(p.x,p.y,r-2,lit?'#ffdd8c':soft?'#776044':['fill','water'].includes(k)?'#95c4b6':'#e1b77d');
   g.save();
   if(soft)g.globalAlpha=.62;
   glyph(g,k,p.x,p.y-4,lit);g.restore();
   cut(p.x-W/2,p.y+r-12,W,18,lit?'#6c3b1c':'#231a16',3);
   const label=typeof o.count==='number'?'×'+min(999,o.count):o.count;
   word(label,p.x,p.y+r-3,MenuArt.fit(g,label,W-6,13),lit?gold:soft?'#ad9477':k==='water'?aqua:pale,'center',1);
   if(s.tutorial&&k==='water'&&!lit)circle(p.x,p.y,r+6,gold,2)
 }
 const touch=s.pointer.touch||!w.hold;
 // Keep the campsite visible through the gaps, and avoid drawing behind
 // the pointer at the very centre of the no-selection area.
 cut(x-128,y-71,256,142,'#2a1c16eb',13);
 rect(x-93,y-71,186,1,'#dba659bb');rect(x-93,y+70,186,1,'#dba659bb');
 if(choice){
   const {reason,act,name,desc,extra}=choice;
   printed(name,y-43,22,gold);
   printed(desc,y-11,16,pale);
   printed(reason||extra||'',y+15,14,reason?'#ffb186':mint);
   printed(reason?'가운데로 돌아가면 취소':touch?'눌러서 '+act:'Alt 놓기  ·  '+act,y+48,14,reason?'#e5c092':gold)
 }else{
   printed(s.tutorial?'바로 먹기':'퀵 메뉴',y-42,22,gold);
   if(s.tutorial)printed('수통을 골라 물을 마셔 보세요.',y-7,14,pale);
   else{
      const m=s.meals;
      const bars=[['포만',m.fullness,gold],['수분',m.hydration,aqua],['온기',s.warmth*100,'#ffae7a']];
      for(const [i,[what,n,tint]] of bars.entries()){
        const X=x+(i-1)*75;
        word(what+' '+round(n),X,y-11,14,pale,'center',1);
        rect(X-28,y+1,56,3,'#77604b');rect(X-28,y+1,round(56*n/100),3,tint)
      }
   }
   printed(touch?'아이콘을 눌러 사용':'바깥으로 움직여 선택',y+27,15,pale);
   printed(touch?'가운데를 누르면 취소':'가운데에서 Alt 놓기  ·  취소',y+51,13,'#d1b08b')
 }
 if(w.relative){
    const r=hypot(dx,dy);
    if(r>3){
      const len=min(143,r),cx=x+round(dx*len/r),cy=y+round(dy*len/r);
      g.save();g.translate(cx,cy);g.rotate(Math.atan2(dy,dx));
      g.beginPath();g.moveTo(9,0);g.lineTo(-6,6);g.lineTo(-3,0);g.lineTo(-6,-6);g.closePath();
      g.strokeStyle='#25170f';g.lineWidth=3;g.stroke();g.fillStyle=choice?gold:pale;g.fill();g.restore()
    }
 }
 g.restore()
}

export const quick={create,point,entry,bench,draw};
