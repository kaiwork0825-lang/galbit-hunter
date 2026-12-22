import {chart,rosette,fieldBoard} from './field-chart.mjs';
import {habitatStamp} from './fen-stamps.mjs';
import {clamp,max,mix,round,sin,cos,smooth,PI} from './land.mjs';

// Miru knows the traditional haunts, never the animal's live position.
// The first three cues follow the lines she speaks on the previous page.
const tour=[2,0,3,1,4];
const cues=[1.039,2.034,3.042,4.083,5.04];
const words=['한낮의 굴','먹이터','아침 물자리','숨겨 둔 먹이','영역의 경계'];
const ink=['#68432b','#894325','#2e6a70','#902d23','#4c622b'];

export function fenTour(c){
 const m=c.tale.modal;
 if(!m?.person||m.node?.id!=='marsh'||m.at!==1)return;
 m.handTime??=c.now-m.time;
 const end=m.handEnd=6.587,t=c.now-m.handTime;
 const lean=smooth(.02,.817,t)*smooth(end,end-.964,t);
 const i=cues.findIndex(a=>t<a-.317);
 const next=t<.424?'다섯 활동지':t>5.674?'세 곳 조사하기':words[tour[i<0?4:max(0,i-1)]];
 return {t,end,lean,distance:1.256,turn:.221,tilt:.399,name:'미루의 범바위 지도',verb:next}
}
export function paper(sites){
 const w=164,h=106,scale=4;
 // Pad the hand-drawn peninsula enough that each stamp, even the one at
 // the water's edge, sits entirely on its correct side of the paper.
 const d=chart(w,h,2772,-483,10,scale);
 const {canvas,here,g}=d,marks=sites.map(s=>({...here(s),id:s.id,name:s.name}));
 const pads=[];
 const hold=(x,y,a,b)=>pads.push({x,y,a,b});
 for(const {x,y} of marks)hold(x,y,34,34);
 const labels=[];
 for(const o of marks){
   const {name,id}=o;
   const a=17+name.replaceAll(' ','').length*13,b=19;
   let best=-Infinity,at;
   for(const [i,angle] of [0,PI,-PI/2,PI/2,-.72,2.36,.72,3.86].entries()){
     const x=round(clamp(o.x+(a+39)*cos(angle),a+6,canvas.width-a-6));
     const y=round(clamp(o.y+(b+37)*sin(angle),b+6,canvas.height-b-6));
     let weight=-i;
     for(const box of pads)weight-=max(0,a+box.a+3-Math.abs(x-box.x))*max(0,b+box.b+3-Math.abs(y-box.y));
     if(weight>best){best=weight;at={x,y,a,name,id}}
   }
   hold(at.x,at.y,a,b);labels.push(at)
 }
 for(const p of labels){
   const o=marks[p.id];
   d.line(o.x,o.y,p.x,p.y,4,'#723817');
   d.label(p.name,p.x,p.y,p.a*2,ink[p.id],25)
 }
 for(const {x,y,id} of marks){
   rosette(g,x,y,ink[id],27);
   g.save();g.translate(x,y);g.scale(1.41,1.41);habitatStamp(g,id);g.restore()
 }
 return {canvas,marks,labels}
}

function localChart(c,a){
 const {canvas,marks}=paper(c.tale.cat.sites());
 const print=document.createElement('canvas');
 print.width=canvas.width;print.height=canvas.height;
 const g=print.getContext('2d');
 const point={x:0,y:0};
 let previous=-1,old=-2;
 const route=marks.map(({x,y,id})=>({id,x,y}));
 const card={canvas:print,targets:route,point,press:0};
 card.update=()=>{
   const t=fenTour(c)?.t??-1;
   const i=cues.reduce((i,at,j)=>t>=at-.66?j:i,0);
   const p=marks[tour[max(0,i-1)]],q=marks[tour[i]];
   const f=smooth(cues[i]-.657,cues[i]-.091,t);
   const lift=i?38*sin(f*PI):0;
   point.x=mix(p.x,q.x,f)-10;
   point.y=mix(p.y,q.y,f)+18-lift;
   card.press=smooth(.231,.987,t)*smooth(5.831,5.039,t);
   if(previous>=0&&t-previous<.29){
     for(const at of cues)if(t>=at&&previous<at)MarshAudio.grove('mapTap',a.x/8,a.y/8,.61+.251*cos(2.3*at))
   }
   previous=t;
   const selected=t<.784||t>5.999?-1:cues.reduce((ix,at,j)=>t>at-.137?j:ix,0);
   if(old===selected)return false;
   old=selected;
   g.drawImage(canvas,0,0);
   if(selected>=0){
     const {x,y}=marks[tour[selected]];
     for(const [color,stroke] of [['#432b1b',11],['#ffd555',6]]){
       g.strokeStyle=color;g.lineWidth=stroke;
       g.beginPath();g.arc(x,y,33,0,2*PI);g.stroke()
     }
   }
   return true
 };
 return card
}

export function fenKeeper(a,waist,head,c){
 const board=fieldBoard(waist,'미루의 범바위 지도',17.047,11.018);
 let active;
 function pose(now,dt,d,talking){
   const m=c.tale.modal;
   const scene=talking&&m?.person===a&&m.node.id==='marsh';
   const action=scene&&fenTour(c),show=action?m:null;
   const track=board.pose(now,dt,show,show,()=>localChart(c,a),action?.lean??0);
   if(!track){active=null;return}
   head.rotation.x+=.425*track.lean+.089*track.press;
   head.rotation.y+=track.lean*(.013+.028*track.tip.x);
   if(show&&active!==m&&track.age>.272){
     active=m;
     MarshAudio.play('mapFold',.202)
   }
 }
 return {pose,rig:board.rig}
}
