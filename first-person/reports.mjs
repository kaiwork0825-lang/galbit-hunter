import {pictureBack} from './first-night/picture-note.mjs';
import {photograph} from './field-eye.mjs';
import {chart} from './field-chart.mjs';
import {localTime} from './field-hud.mjs';
import {herbShape,plantTitle} from './herb-shape.mjs';
import {min,max,round,clamp,sin,hypot,abs} from './land.mjs';

const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y);
const pad=n=>('0'+n).slice(-2);
function notes(q,row){
 const possible=row?.survey?.signs;
 if(Array.isArray(possible)&&possible.length&&possible.every(p=>valid(p)&&Ecology.signs[p.type])){
   return possible.slice(0,4).map(p=>({...p,title:p.type==='bed'?Dens.label(q.kind):
     p.type==='feed'&&q.type==='plant'?plantTitle(q.kind):Ecology.signs[p.type]}))
 }
 // Older saves retained only the first search location and the home range.
 // Never use a newly rolled route in an old record.
 return valid(row?.first)?[{...row.first,title:'첫 조사 지점',type:'print'}]:[]
}

// Put the last label in free space. On winding paths the final pad
// can be closer to the den than the width of a Korean place label.
function labelAt(mark,others){
 let best=-Infinity,place;
 for(const [dx,dy] of [[-26,11],[-26,-30],[10,-10],[-62,-10],[-1,-31],[-51,13]]){
   const x=clamp(mark.x+dx,3,283),y=clamp(mark.y+dy,3,181);
   let room=hypot(x+26-mark.x,y+10-mark.y)*-.012;
   for(const q of others){
     const d=hypot(max(abs(q.x-x-26)-26,0),max(abs(q.y-y-10)-10,0));
     if(d<16)room-=21-d
   }
   if(room>best){best=room;place={x,y}}
 }
 return place
}
function surveyMap(q,steps,row){
 const dots=steps.slice();
 if(valid(row?.home))dots.push({...row.home,title:'활동 구역',home:true});
 if(!dots.length)dots.push({...Villagers.spot(q),title:q.who,person:true});
 const xs=dots.map(p=>p.x),ys=dots.map(p=>p.y);
 const x=min(...xs),y=min(...ys),dx=max(...xs)-x,dy=max(...ys)-y;
 const ratio=max(1.14,dx/276,dy/148);
 const w=338,h=204;
 const paper=chart(w,h,x+dx/2-ratio*w/2,y+dy/2-ratio*h/2,ratio,1);
 const points=dots.map(p=>({...p,...paper.here(p)}));
 const end=points.at(-1);
 return {paper,points,legend:labelAt(end,points.slice(0,-1))}
}

function dot(g,x,y,r,c){
 g.fillStyle=c;
 for(let j=-r;j<=r;j++){
   const width=round(Math.sqrt(r*r-j*j));
   g.fillRect(x-width,y+j,2*width+1,1)
 }
}
function path(g,points){
 g.save();
 for(let j=1;j<points.length;j++){
   const p=points[j-1],q=points[j],dx=q.x-p.x,dy=q.y-p.y,k=hypot(dx,dy);
   if(k<1)continue;
   for(let i=0;i<=k;i+=7){
     const x=round(p.x+dx*i/k),y=round(p.y+dy*i/k);
     dot(g,x,y,2,'#ffd690');dot(g,x,y,1,'#723320')
   }
 }
 g.restore()
}

function sample(g,q,x,y){
 herbShape(q.kind,(u,v,z,w,h,d,c)=>{
   g.fillStyle='#'+c.toString(16).padStart(6,'0');
   g.fillRect(x+u*3,y-v*3,w*3,h*3)
 });
 for(const [u,v] of [[0,8],[q.kind==='pheasant'?0:-4,22]]){
   g.fillStyle='#8e6236';g.fillRect(x+u*3-16,y-v*3,35,8);
   g.fillStyle='#ffe6a0';g.fillRect(x+u*3-16,y-v*3,35,6)
 }
}
function proof(g,q,o,x,y){
 g.save();g.translate(x,y);
 if(o?.type==='feed'&&q.type==='plant'){
   g.scale(.596,.596);sample(g,q,0,46)
 }else if(o?.type==='print'){
   Footprints.draw(g,{x:0,y:0,dx:o.dx??0,dy:o.dy??-1,kind:q.kind},44,
     ['#5b2b1c','#b67945','#3a1d16','#ebc988'])
 }else if(o){
   g.scale(4,4);Trails.ink(g,{type:o.type,kind:q.kind,x:0,y:0,dx:o.dx??0,dy:o.dy??-1},'#965123','#462318',true)
 }else CampArt.icon(g,'raw',0,0,1.42);
 g.restore()
}

function study(g,q,mark,d,t){
 const {cut,text,ink,green}=d;
 if(q.type!=='food'){
   const [W,H]=Wildlife.sizes[q.kind];
   const size=min(3.43,162/W,87/H);
   g.save();g.translate(627,196);
   g.scale(size,size);
   Wildlife.draw(g,q.kind,0,0,1,'idle',t,0,0,'idle',q.coat);
   g.restore();
 }else{
   for(let j=0;j<q.amount;j++)CampArt.icon(g,'raw',625+43*(j-(q.amount-1)/2),159,1.8)
 }
 cut(740,114,98,91,'#9f6639',3);
 cut(742,116,94,87,'#fff0c8',3);
 if(q.type==='food')text(q.amount+'점',789,151,24,green,'center',86);
 else proof(g,q,mark,789,148);
 text(mark?.title||'납품',789,187,14,ink,'center',87)
}

function printInset(g,d,img,subject,f,open,touch){
 const {cut,text,button,hit,ink,dull,green}=d;
 const hot=hit(518,103,226,137,open);
 cut(520,107,220,128,hot?green:'#835334',3);
 cut(522,109,216,124,'#ffedc7',2);
 g.save();g.imageSmoothingEnabled=true;
 g.drawImage(img,526,112,208,117);g.restore();
 // Cream paper corners, tucked under the two mounts.
 for(const i of [0,1])for(let j=0;j<15;j++){
   const n=15-j;
   d.rect(i?738-n:522,i?232-j:109+j,n,1,'#c09056')
 }
 text(subject,800,126,18,ink,'center',108,'journal');
 text(f.clock,800,154,16,green,'center',102);
 text(f.distance+' m',800,177,15,dull,'center',100);
 button(753,195,95,32,touch?'크게 보기':'F  확대',open,hot)
}

function enlarged(g,d,img,subject,f,place,exit,touch){
 const {rect,cut,text,button,ink,green,dull}=d;

 cut(174,19,621,516,'#140c09a6',6);
 cut(169,14,622,514,'#56331c',5);
 cut(172,17,616,506,'#fff1ce',4);
 cut(177,22,606,496,'#f9e4b7',3);
 text(place.name+'   /   '+subject,193,46,21,ink,'left',295,'journal');
 text(f.day+'일째  ·  '+f.clock+'  ·  '+f.distance+' m',767,46,16,dull,'right',273);
 cut(188,66,584,332,'#6d472b',2);
 g.save();g.imageSmoothingEnabled=false;
 g.drawImage(img,192,70,576,324);g.restore();
 d.lines(f.reply,196,425,569,18,24,ink);
 text('내가 본 모습',196,488,16,green,'left',160);

}

// The book and game have different clocks. Browse a copy of an already
// handed-in record without changing its row in the live notebook.
export function reports(c){
 let card=null,list=[],entry=null,steps=[],index=0,selected=0,map=null,turned=0;
 const memory=pictureBack();
 let large=false;
 function zoom(){
   if(!large&&!photograph(entry?.survey?.sighting))return;
   memory.reset();large=!large;c.pointer.inside=false;MarshAudio.play('page')
 }
 function remember(q,a){
   return {clock:localTime(c),sighting:q.type==='watch'?a.sighting:undefined,signs:a.sites.map(({x,y,type,note,dx,dy})=>({x,y,type,note,dx,dy})),
     grade:a.hide?Pelts.grade(a.hide.damage):null}
 }
 function load(index0){
   memory.reset();large=false;
   index=(index0+list.length)%list.length;
   card=list[index];
   entry=c.frontier.log.find(p=>p.id===card.id)||null;
   steps=notes(card,entry);selected=0;
   map=surveyMap(card,steps,entry);turned=c.book.time;
   MarshAudio.play('page')
 }
 function show(q){
   if(!Requests.complete(c,q)||c.book.contact)return;
   list=c.frontier.log.map(a=>Contracts.find(a.id)).filter(q=>q&&Requests.complete(c,q));
   if(!list.includes(q))list.unshift(q);
   load(list.indexOf(q))
 }
 function hide(){
   if(!card)return;
   memory.reset();large=false;card=map=null;steps=[];list=[];c.pointer.inside=false;
   MarshAudio.play('page')
 }
 function select(i){
   if(!steps.length)return;
   const k=(i+steps.length)%steps.length;
   if(k!==selected){selected=k;MarshAudio.play('page')}
 }
 function key(code){
   if(!card)return false;
   if(code==='KeyN'||code==='KeyM'||code==='Tab'||code==='KeyL'){hide();return false}
   if(large&&memory.key(code,c.book.time))return true;
   if(code==='KeyF'){zoom();return true}
   if(large){
     if(code==='Escape'||code==='KeyE'||code==='Enter')zoom();
     return true
   }
   if(code==='Escape'||code==='KeyE'||code==='Enter')hide();
   else if(code==='KeyA'||code==='ArrowLeft')load(index-1);
   else if(code==='KeyD'||code==='ArrowRight')load(index+1);
   else if(code==='KeyW'||code==='ArrowUp')select(selected-1);
   else if(code==='KeyS'||code==='ArrowDown')select(selected+1);
   else if(/^Digit[1-4]$/.test(code)&&+code[5]<=steps.length)select(+code[5]-1);
   return true
 }
 function render(g,d){
   if(!card)return false;
   const {text,rect,cut,portrait,hit,rule,button,ink,green,red,cream,dull}=d;
   const q=card,villager=Villagers.spot(q),place=Districts.areas[q.zone];
   const h=c.book.time-turned;
   const record=entry?.survey;
   const date=entry?[entry.day+'일째',record?.clock,entry.weather].filter(Boolean).join('  ·  '):'';
   const spot=steps[selected];
   const subject=q.type==='food'?'고기 '+q.amount+'점':Contracts.name(q);
   const note=record?.sighting,img=photograph(note);
   if(large&&img){
     memory.show(g,d,q.zone,c.book.time,c.pointer.touch,
       ()=>enlarged(g,d,img,subject,note,place,zoom,c.pointer.touch),zoom);return true
   }
   // Left page. Numbered dots and keys use the same zero-based selection.
   cut(100,51,109,30,green,3);text('현장 기록',154,66,17,cream,'center',99);
   text('제 '+pad(index+1)+' 장    /    '+list.length,442,67,16,dull,'right',191);
   rule(100,90,341);
   text(place.name,101,115,20,green,'left',135);
   text(date,441,114,15,dull,'right',202);
   cut(99,137,344,210,'#673e24',3);
   g.drawImage(map.paper.canvas,102,140,338,204);
   g.save();g.translate(102,140);g.imageSmoothingEnabled=false;
   if(record)path(g,map.points);
   g.restore();
   for(const [i,p] of map.points.entries()){
     const x=102+p.x,y=140+p.y;
     if(p.home||p.person){
       const cap=p.person?q.who:'활동지',u=102+map.legend.x,v=140+map.legend.y;
       cut(x-5,y-5,11,11,ink,3);rect(x-3,y-3,7,7,'#fbc355');
       cut(u,v,52,20,ink,2);text(cap,u+26,v+10,14,cream,'center',48);
       continue
     }
     const hot=hit(x-15,y-15,30,30,()=>select(i));
     const on=i===selected;
     if(on)dot(g,x,y,14+round(1.16*sin(3.833*h)),'#ffe197');
     dot(g,x,y,11,ink);
     dot(g,x,y,9,on?red:hot?'#4e7950':green);
     text(String(i+1),x,y,14,cream,'center',17)
   }
   if(steps.length){
     const span=344/steps.length;
     for(const [i,p] of steps.entries()){
       const x=100+round(i*span),w=round(span)-4;
       const title=steps.length===4?(p.type==='bed'?p.title.includes('잠자리')?'잠자리':p.title.replace('바위 ',''):p.type==='bark'?'껍질':p.title.replace(' ','')):p.title;
       button(x,357,w,32,(i+1)+(steps.length===4?' ':'  ')+title,()=>select(i),i===selected)
     }
   }else{
     cut(101,357,338,31,'#ab743728',3);
     text(q.type==='food'?place.village+'  ·  납품한 곳':'주민을 만난 곳',269,373,15,green,'center',325)
   }
   const detail=spot?.note||(spot?'첫 조사 지점과 활동 구역을 표시해 두었다.':
     q.type==='food'?q.who+'에게 '+subject+'을 건넸다.':q.who+'에게 보고를 마쳤다.');
   d.lines(detail,106,411,329,16,21,ink);
   rule(101,451,341);
   button(100,460,82,28,'‹  앞장',()=>load(index-1),false,list.length===1);
   text(c.pointer.touch?'표시를 눌러 보기':'↑↓ 흔적  ·  ←→ 쪽',271,475,14,dull,'center',166);
   button(361,460,82,28,'다음  ›',()=>load(index+1),false,list.length===1);
   // Right page. Reuse the resident, species, coat and dialogue that
   // actually belonged to this contract, as well as the recorded reward.
   text(q.name,518,68,22,ink,'left',258,'journal');
   button(824,51,37,31,'×',hide);
   rule(517,90,344);
   cut(517,103,344,137,'#b98a513e',4);
   cut(520,106,338,131,'#fff0bf70',3);
   if(img)printInset(g,d,img,subject,note,zoom,c.pointer.touch);
   else if(note?.reply){
     text('내가 본 모습',536,129,16,green);
     d.lines(note.reply,536,165,306,16,22,ink)
   }else{
     study(g,card,spot,d,h);
     text(q.label+'  ·  '+subject+(record?.grade?'  ·  '+record.grade+'등급':''),690,221,16,green,'center',310)
   }
   portrait(villager,518,255);
   text(q.who,592,273,20,ink,'left',105);
   text(q.role,592,306,15,dull,'left',170);
   cut(764,265,95,32,red,3);text('보고 완료',811,281,16,cream,'center',88);
   d.lines('“'+q.reply+'”',518,349,340,16,21,ink);
   rule(516,410,344);
   text('받은 보상',517,432,16,red);
   text(MenuArt.coins(q.gold)+'   ·   목재 +'+q.bonus+'   ·   신뢰 +1',859,432,16,ink,'right',247);
   button(517,455,342,34,(c.pointer.touch?'':'Esc    ')+(c.book.receipt?'완료 화면으로':'의뢰 수첩으로'),hide,true);
   return true
 }
 return {show,hide,remember,key,render,get active(){return !!card},get turned(){return large&&memory.turned},get enlarged(){return large},get card(){return card},
   get selection(){return selected}}
}
