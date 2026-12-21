import {firstReport} from './two-reports.mjs';
import {chart,drawHide,fieldBoard} from './field-chart.mjs';
import {rubbing} from './articles.mjs';
import {mix,smooth,sin} from './land.mjs';

const onReport=t=>smooth(.874,1.982,t)*smooth(8.441,7.093,t);
export function surveyLesson(c){
 const m=c.tale.modal;
 if(!m||m.asking)return;
 const report=m.node?.id==='lake'&&c.tale.q.printRead;
 if(report)m.reportTime??=c.now-m.time;
 if(report&&m.at===0){
   const t=c.now-m.reportTime;
   return {t,end:0,lean:onReport(t),distance:1.468,turn:.029,tilt:.344}
 }
 if(m.at!==1)return;
 const compare=m.node?.id==='compare'&&m.solved;
 if(m.node?.id!=='lake'&&!compare)return;
 m.handTime??=c.now-m.time;
 const end=m.handEnd=compare?4.263:5.43,t=c.now-m.handTime;
 const north=c.tale.q.lake===0;
 if(report&&t<.873){
   const pass=smooth(.03,.873,t);
   const reach=onReport(m.handTime-m.reportTime);
   return {t,end,lean:mix(reach,1,pass),distance:mix(1.468,1.232,pass),
     turn:mix(.029,.253,pass),tilt:mix(.344,.388,pass),name:'은달 호수 관찰막',verb:'북쪽 물자리'}
 }
 return {t,end,lean:smooth(.03,.873,t)*smooth(end,end-.977,t),distance:1.232,turn:.253,tilt:.388,
   name:compare?'두 장의 탁본':'은달 호수 관찰막',
   verb:compare?(t<1.89?'왼쪽 귀 대조':(north?'북쪽':'동쪽')+'의 세 발가락'):t<2.734?'북쪽 물자리':'동쪽 물자리'}
}
function directions(c){
 const north=c.tale.mark(Storyline.chapters[4].steps[1],4);
 const east=c.tale.mark(Storyline.chapters[4].steps[2],4);
 const d=chart(138,92,-960,-3399,14);
 const first=d.here(north),second=d.here(east);
 d.title('은달 호수');
 const h=d.here(Villagers.spot({zone:4,person:1}));
 d.mark(h.x-12,h.y-9,24,17,'#714222');
 for(let j=0;j<8;j++)d.mark(h.x-j*2,h.y-19+j*1.5,4*j+1,2,'#ae4e25');
 d.mark(h.x-4,h.y-2,8,11,'#fbe09d');
 d.label('연구소',h.x+55,h.y,73);
 drawHide(d,first,true);drawHide(d,second,false);
 return {canvas:d.canvas,targets:[first,second],point:{...first},press:0}
}
function paired(c){
 const targets=[],canvas=rubbing(c.tale.q,'pair',targets);
 // The surveyor uses the same two renderings as the hunter. Check the
 // ear first and move to the toes only after the player chose the answer.
 const g=canvas.getContext('2d'),ink=document.createElement('canvas');
 ink.width=canvas.width;ink.height=canvas.height;ink.getContext('2d').drawImage(canvas,0,0);
 let previous=0;
 const annotate=(time,point)=>{
   const u=smooth(1.101,1.626,time),v=smooth(2.294,2.936,time);
   for(const [i,k] of [u,v].entries()){
     const t=time-(i?2.294:1.101);
     const span=i?.642:.525;
     const r=(i?37:17)*smooth(-.196,0,t)*smooth(span+.219,span,t);
     if(!r)continue;
     const a=Math.PI*(-.76+k*2.014);
     point.x+=r*Math.cos(a);point.y+=r*Math.sin(a)
   }
   if(u+v===previous)return false;
   previous=u+v;g.drawImage(ink,0,0);g.strokeStyle='#a33820';g.lineWidth=3.4;
   for(const [i,k] of [u,v].entries()){
     if(!k)continue;
     g.beginPath();g.arc(targets[i].x,targets[i].y,i?37:17,-Math.PI*.76,Math.PI*(-.76+k*2.014));g.stroke()
   }
   return true
 };
 return {canvas,targets,annotate,point:{x:96,y:112},press:0}
}

export function lakeResearcher(a,waist,head,c){
 const work=fieldBoard(waist,'유림의 관찰판');
 const reports=firstReport(work.board);
 let note,last=-2;
 function pose(t,dt,d,talking){
   const m=c.tale.modal,id=m?.node?.id;
   const active=talking&&m?.person===a&&(id==='lake'||id==='compare');
   const compare=id==='compare';
   const activity=active&&surveyLesson(c);
   const mark=active?m:null;
   if(!active)reports.hide();
   const body=work.pose(t,dt,mark,mark,()=>{
     const card=compare?paired(c):directions(c);
     card.update=(age)=>{
       const action=surveyLesson(c);
       const time=action&&m.at===1?action.t:-1;
       const [p,q]=card.targets;
       const pass=compare?smooth(1.53,2.192,time):smooth(2.12,3.17,time);
       const arc=sin(pass*Math.PI);
       card.point.x=mix(p.x,q.x,pass);
       card.point.y=mix(p.y,q.y,pass)-arc*(compare?18:32);
       card.press=smooth(.326,1.079,time)*smooth(compare?3.649:4.581,compare?2.97:3.98,time);
       reports.guide(c,m,card,a,time);
       if(note!==mark){last=-2;note=mark}
       if(time>-1&&last>=0&&time-last<.3){
         for(const k of [1.114,compare?2.23:3.214]){
           if(last<k&&time>=k){
             MarshAudio.grove('mapTap',a.x/8,a.y/8,compare?.624:.943);
             if(compare)MarshAudio.play('sketchLine',-.087)
           }
         }
       }
       last=time;
       return card.annotate?.(time,card.point)
     };
     return card
   },activity?.lean??0);
   if(!body)return;
   head.rotation.x+=body.lean*.435+body.press*.071;
   head.rotation.y+=body.lean*(.055+body.tip.x*.029);
   if(active&&body.age>=.234&&!m.openSurvey){
     m.openSurvey=true;MarshAudio.play('mapFold',-.194)
   }
 }
 return {pose,rig:work.rig}
}
