import {paper} from './fen-keeper.mjs';
import {habitatStamp} from './fen-stamps.mjs';
import {bearing} from './bearings.mjs';
import {sin,cos,atan2,PI,round} from './land.mjs';

// A copy of Miru's five signs, annotated only with what was actually
// examined. The map deliberately has no reference to an animal or trail.
const times=['한낮','해 질 무렵','이른 아침','밤','깊은 밤'];
const brown='#573121',ink='#35231d',teal='#245652',paperInk='#ffe5af';
const ids=[2,0,1,3,4];
// Let the five signs recall only things the hunter went through.
export function bankMemory(q,id){
 switch(id){
   case 0:return q.millStory?'재인 말이 맞아. 나도 자꾸 우리 자리를 찾게 돼.':
     q.joinedHands?'눈길에서 네가 내민 손, 아직 온기가 남아 있어.':'이만한 그늘이면 둘이 나란히 누울 수 있겠다.';
   case 1:return q.lastBite==='half'?'내가 반을 떼어 주니까 배부르다던 네가 먼저 먹었잖아.':
     q.lastBite?'모닥불에서 네가 내 접시에 얹어 준 마지막 한 점.':'해가 질 때쯤이면 네가 먼저 저녁을 묻곤 했지.';
   case 2:return q.reedStudy===3?'수진이 베낀 그 발이다. 우리 장화 바로 옆에 있던 발.':
     q.netMemory?'젖은 매듭을 쥐고도 한참을 놓지 못했지.':'수첩에 네가 몇 번이나 그렸던 오른발이야.';
   case 3:return q.leafRace==='willow'?'버들잎 한 장이면 지금이라도 넌 경주를 하자고 하겠지.':
     q.leafRace==='maple'?'내 단풍잎이 앞서면 넌 꼭 바람 탓을 했지.':'잎을 걷어 내자 그날 밤 흙냄새가 났어.';
   case 4:return q.pushedAway?'네가 밀어낸 내 어깨보다 높이 긁혔다.':
     q.sawStone?'한솔의 화판 뒤에 그려 놓은 돌 두 개, 그 약속을 지키러 왔어.':'솔바람 숲에서 봤던 것처럼 내 어깨보다 높아.';
 }
}
// An arrow follows the same wind vector that carries scent in react().
// It starts at the hunter, and never points at a hidden animal.
function breeze(g,x,y,w,t,length,shade){
 g.save();g.translate(x,y);g.rotate(atan2(w.y,w.x));
 for(const [size,color] of [[4.8,'#ffeaba'],[2.44,shade]]){
   g.beginPath();g.lineWidth=size;g.lineCap='square';g.strokeStyle=color;
   g.moveTo(0,0);g.lineTo(length-2,0);g.moveTo(length-7,-5);
   g.lineTo(length,0);g.lineTo(length-7,5);g.stroke()
 }
 if(length>25){
   for(let i=0;i<5;i++){
     const f=(t*(.34+.43*w.strength)+i*.379)%1;
     g.globalAlpha=Math.min(1,6*Math.min(f,1-f));
     const offset=11*(i%2?1:-1)+3*sin(i+t*2.7);
     g.fillStyle=shade;g.fillRect(round(length*f),round(offset),6,2)
   }
 }
 g.restore()
}
// The route goes under place names, never through the ink. Position
// the visit numbers where they do not cover a name or the wind arrow.
const loc=xy=>[Math.round(67+xy.x*505/656),Math.round(122+xy.y*326/424)];
function visitCorners(p,w){
 const blocked=p.labels.map(label=>{
   const [x,y]=loc(label);return {x,y,rx:label.a*.77+1,ry:13}
 });
 const dots=p.marks.map(loc);
 return dots.map(([x,y],id)=>{
   let best=-Infinity,slot;
   for(let i=0;i<8;i++){
     const a=(i-3)*PI/4,dx=round(28*cos(a)),dy=round(28*sin(a));
     const u=x+dx,v=y+dy;
     if(u<78||u>561||v<133||v>437)continue;
     const clearance=blocked.reduce((z,r)=>Math.min(z,Math.max(Math.abs(u-r.x)-r.rx,Math.abs(v-r.y)-r.ry)),36);
     const score=Math.min(13,clearance)-.041*i-(p.here===id?Math.max(0,w.x*dx+w.y*dy)*.19:0);
     if(score>best){best=score;slot=[u,v]}
   }
   return slot??[x-19,y-19]
 })
}
const ok=(p,id)=>!!p.sites[id]&&(p.last||!p.read.includes(id));
function browse(c,m){
 const {q,cat}=c.tale,sites=cat.sites();
 const read=[...q.visits,m.site.id],last=read.length===3;
 const p={sites,read,last,here:m.site.id,...paper(sites)};
 p.corners=visitCorners(p,Moontrail.wind(c));
 const first=ids.filter(id=>ok(p,id)).sort((a,b)=>Ecology.dist(c.hero,sites[a])-Ecology.dist(c.hero,sites[b]))[0];
 const pick=m.marked===undefined?q.pin:m.marked;
 p.focus=Number.isInteger(pick)&&ok(p,pick)?pick:first;
 p.clock=c.now;
 return p
}
export function riverMap(c,fold){
 const change=(p,id)=>{
   if(!ok(p,id))return true;
   if(p.focus!==id)MarshAudio.play('mapTap',.17);
   p.focus=id;return true
 };
 function open(m){m.bankMap=browse(c,m)}
 function commit(m){
   m.marked=m.bankMap.focus;
   fold(m);MarshAudio.play('inscribe',.173);return true
 }
 function key(m,code){
    const p=m.bankMap;
    if(['KeyE','Enter','Space'].includes(code))return commit(m);
    if(code==='Escape'||code==='KeyF')return fold(m);
    const options=ids.filter(id=>ok(p,id));
    const right=['ArrowDown','KeyS','ArrowRight','KeyD'].includes(code);
    if(right||['ArrowUp','ArrowLeft','KeyW','KeyA'].includes(code)){
       const j=options.indexOf(p.focus);
       return change(p,options[(j+(right?1:-1)+options.length)%options.length])
    }
    if(/^Digit[1-5]$/.test(code))change(p,ids[+code.at(-1)-1]);
    if(code==='Backspace'||code==='Delete'){m.marked=null;return fold(m)}
    return true
 }
 function press(m,id){
    if(id===-8)return fold(m);
    if(id===-22)return commit(m);
    if(id===-23){m.marked=null;return fold(m)}
    if(id>=10&&id<=14)return change(m.bankMap,id-10);
    return true
 }
 function draw(g,m,d){
   const {cut,word,rect}=d;
   const touch=c.pointer.touch,large=m.unfolded;
   const label=(str,x,y,size,col=brown,where='left')=>word(str,x,y,size,col,where,0,'journal');
   const hit=(x,y,w,h,i)=>m.buttons.push({x,y,w,h,i});
   if(!large){
     const goal=c.tale.cat.sites()[m.marked];
     const txt=(touch?'':'F   ')+(goal?'기록 후  ·  '+goal.name:m.marked===null?'기록 후 표시 해제':'미루의 지도 펼치기');
     cut(23,451,245,42,m.hot===-8?'#815327':'#281c16ed',4);
     rect(30,452,231,1,'#c59153');label(txt,145,472,17,'#ffdc95','center');hit(23,448,245,48,-8);
     return
   }
   const p=m.bankMap,wind=Moontrail.wind(c),focus=p.focus;
   const dir=bearing(atan2(wind.x,-wind.y));
   const base=p.last?'기다릴 자리':'다음 조사 장소';
   rect(0,0,960,540,'#1b0f0fc6');
   cut(38,39,884,469,'#211816',9);cut(37,32,883,468,'#a76934',9);
   cut(42,37,873,458,'#f4d3a0',6);rect(48,42,533,448,'#e6be84');
   rect(583,37,3,458,'#a36b3d');rect(587,39,2,455,'#c59761');
   for(let i=0;i<6;i++){cut(572,77+i*74,25,7,'#8c5835',1);rect(572,78+i*74,25,2,'#ffebbc')}
   label('미루의 지도',67,70,23);
   label('범바위 늪   ·   '+p.read.length+' / 3',569,68,17,teal,'right');
   rect(66,91,503,2,'#a56939');
   label('“'+bankMemory(c.tale.q,m.site.id)+'”',68,107,15,'#76341f');
   cut(64,119,512,333,brown,4);
   g.save();g.imageSmoothingEnabled=false;g.drawImage(p.canvas,67,122,505,326);
   const point=i=>loc(p.marks[i]);
   g.save();g.beginPath();g.rect(67,122,505,326);
   for(const l of p.labels){
     const [x,y]=loc(l);
     g.rect(x-l.a*.77-2,y-13,l.a*1.54+4,28)
   }
   for(const l of p.marks){
     const [x,y]=loc(l);
     g.moveTo(x+23,y);g.arc(x,y,23,0,PI*2)
   }
   g.clip('evenodd');
   // The short links join my own visits. Never imply that the tiger
   // walked either in this order or in straight lines.
   for(let j=1;j<p.read.length;j++){
      const [x,y]=point(p.read[j-1]),[u,v]=point(p.read[j]);
      const n=Math.max(4,Math.floor(Math.hypot(u-x,v-y)/10));
      for(let a=0;a<n;a++){
         const k=a/n;if(k<.11||k>.89)continue;
         cut(x+(u-x)*k-2,y+(v-y)*k-2,5,5,'#fff4c2',2);
         rect(x+(u-x)*k-1,y+(v-y)*k-1,3,3,teal)
      }
   }
   const [x0,y0]=point(m.site.id),v=p.sites[focus],stay=m.site.id===focus;
   const dx=v.x-c.hero.x,dy=v.y-c.hero.y;
   const along=(dx*wind.x+dy*wind.y)/Math.max(1,Math.hypot(dx,dy));
   const risk=!stay&&along>.515,color=risk?'#913d23':teal;
   breeze(g,x0+wind.x*26,y0+wind.y*26,wind,c.now-p.clock,30+wind.strength*31,color);
   g.restore();
   for(const {id} of p.sites){
     const [x,y]=point(id),place=p.read.indexOf(id);
     if(id===focus||m.hot===10+id){
        const r=26+2*sin((c.now-p.clock)*4.27);
        for(const [size,shade] of [[5,brown],[2.5,'#ffdf6b']]){
          g.strokeStyle=shade;g.lineWidth=size;g.beginPath();g.arc(x,y,r,0,PI*2);g.stroke()
        }
     }
     if(place>=0){
       const [u,v]=p.corners[id];
       cut(u-10,v-10,20,20,'#ffedba',3);
       cut(u-9,v-9,18,18,teal,2);
       label(String(place+1),u,v,13,paperInk,'center')
     }
     if(ok(p,id))hit(x-27,y-27,54,54,10+id)
   }
   g.restore();
   label('나의 조사 순서',67,472,15,teal);
   label(p.read.map(id=>p.sites[id].name).join('  ›  '),568,472,15,ink,'right');
   label(base,618,71,22);
   cut(858,51,38,38,m.hot===-8?'#865028':'#c7935c',4);
   label('×',877,70,23,m.hot===-8?paperInk:brown,'center');hit(852,46,49,48,-8);
   rect(615,93,278,2,'#b98653');
   for(const [j,id] of ids.entries()){
      const y=103+j*46,choose=ok(p,id),active=id===focus,visited=p.read.includes(id);
      cut(610,y,284,43,active?'#30544b':m.hot===10+id?'#e6ac63':visited?'#d9bf8b':'#ecc58b',4);
      const fg=active?'#ffedc7':choose?ink:'#684327';
      label(touch?(active?'◆':''):(j+1)+'',625,y+21,16,fg);
      if(active)cut(647,y+5,32,32,'#f6d79e',5);
      g.save();g.translate(663,y+21);g.scale(.905,.905);habitatStamp(g,id);g.restore();
      label(p.sites[id].name,686,y+21,16,fg);
      label(visited?times[id]:'미조사',881,y+21,15,active?'#ffe3a6':teal,'right');
      if(choose)hit(610,y,284,43,10+id)
   }
   label(stay?'현재 위치':Quests.bearing(c.hero,v)+'  '+Roaming.metres(c.hero,v)+' m',617,357,16,ink);
   breeze(g,775-wind.x*9,357-wind.y*9,wind,0,18,color);
   label('바람  '+dir+'쪽',888,357,16,color,'right');
   const tip=stay?'바람이 불어오는 쪽을 살펴보자.':risk?'냄새가 먼저 닿겠다. 돌아서 가자.':
        along<-.515?'맞바람이다. 몸을 낮추고 다가가자.':'옆바람이다. 바람이 바뀌나 살피자.';
   label(tip,617,386,15,color);
   cut(612,416,105,47,m.hot===-23?'#c38042':'#dbb47b',4);
   label('표시 해제',664,439,16,ink,'center');hit(612,414,105,52,-23);
   cut(723,416,169,47,m.hot===-22?'#9a4428':'#663b22',4);
   label((touch?'':'E   ')+'길 표시',808,439,17,paperInk,'center');hit(723,414,169,52,-22);
   label('현장 기록을 마치면 길이 표시됩니다.',888,477,14,brown,'right')
 }
 return {open,key,press,draw}
}
