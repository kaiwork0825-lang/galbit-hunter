import {chart} from './field-chart.mjs';
const {min,max,round,hypot,sin,cos,PI}=Math;
const clamp=(v,a,b)=>max(a,min(b,v));
const cream='#ffeab9',ink='#4b281e',rust='#9b3722',pine='#145248';
const tag=['굴','먹이터','물자리','숨긴 먹이','영역의 경계'];
export function sceneName(i,p){
 const n=Storyline.chapters[i].steps[p[2]];
 return p.length===4?tag[p[3]]:n.id==='hunt'?'마지막 한 발':n.id==='farewell'?'반달귀 곁':n.name
}
// Hand-placed numbers fan out if the player spoke to two neighbours
// or returned to the same spot. The fine leader ends at the true boot.
function pin(x,y,w,h,used){
 let best=Infinity,p;
 for(let j=0;j<6;j++)for(let i=0;i<12;i++){
    const a=(i-3)*PI/6,u=clamp(round(x+cos(a)*j*13),12,w-13),v=clamp(round(y+sin(a)*j*13),12,h-13);
    const score=used.reduce((n,[a,b])=>n+max(0,25-hypot(u-a,v-b))**2*8,0)+hypot(u-x,v-y)+j*.1;
    if(score<best){p=[u,v];best=score}
    if(best===0)break
 }
 used.push(p);return p
}
export function contour(record,w,h){
 const all=record.points.filter(Boolean),xs=all.map(p=>p[0]),ys=all.map(p=>p[1]);
 const lo=min(...xs),hi=max(...xs),top=min(...ys),bot=max(...ys);
 const unit=max(1.12,(hi-lo)/(w-57),(bot-top)/(h-48));
 const west=(lo+hi-w*unit)/2,north=(top+bot-h*unit)/2;
 const paper=chart(w/2,h/2,west,north,unit*2,2);
 paper.g.fillStyle='#ffe2a223';paper.g.fillRect(0,0,w,h);
 const pins=[],used=[],path=[];
 let total=0,tail;
 for(const p of record.points){
    if(!p){tail=null;continue}
    const {x,y}=paper.here({x:p[0],y:p[1]});
    if(tail)total+=hypot(x-tail.x,y-tail.y);
    const item={x,y,m:total,lift:!tail};
    path.push(item);tail=item;
    if(p.length>2){
       const [u,v]=pin(x,y,w,h,used);
       pins.push({p,m:total,x,y,u,v});
    }
 }
 const bar=[1,2,5,10,20,50,100,200,500].filter(x=>x*8/unit<=60).at(-1)||1;
 function paint(g,l,t,k,focus=-1,age=0){
   g.save();g.translate(l,t);
   g.imageSmoothingEnabled=false;g.drawImage(paper.canvas,0,0);
   g.beginPath();g.rect(0,0,w,h);g.clip();
   function box(x,y,w,h,col){
     g.fillStyle=col;g.fillRect(round(x),round(y),w,h)
   }
   g.font=MenuArt.font(13,'ui');g.textAlign='center';g.textBaseline='middle';
   const edge=round(bar*8/unit);
   box(5,h-24,51+edge,20,'#311f15cf');
   box(12,h-14,edge,2,cream);box(12,h-17,2,5,cream);box(10+edge,h-17,2,5,cream);
   g.fillText(bar+' m',30+edge,h-14,32);
   box(w-26,5,21,24,'#311f15cf');g.fillStyle=cream;g.fillText('북',w-16,19);
   box(w-17,7,3,2,cream);box(w-18,9,5,2,cream);
   const part=total*clamp(k,0,1);
   let a;
   g.beginPath();g.lineJoin=g.lineCap='round';
   for(const q of path){
     if(q.m>part){
       if(a&&!q.lift){
         const u=(part-a.m)/(q.m-a.m);
         a={x:a.x+(q.x-a.x)*u,y:a.y+(q.y-a.y)*u};g.lineTo(a.x,a.y)
       }
       break
     }
     if(q.lift)g.moveTo(q.x,q.y);else g.lineTo(q.x,q.y);
     a=q
   }
   g.lineWidth=5;g.strokeStyle='#ffefa9df';g.stroke();
   g.lineWidth=2.5;g.strokeStyle=rust;g.stroke();
   const diamond=(x,y,r,col)=>{
      g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.lineTo(x-r,y);g.closePath();
      g.fillStyle=col;g.fill()
   };
   const start=path[0];
   diamond(start.x,start.y,6,cream);diamond(start.x,start.y,4,pine);
   if(a){diamond(a.x,a.y,7,ink);diamond(a.x,a.y,5,'#ffe075')}
   for(const {u,v,x,y,m} of pins)if(m<=part&&hypot(u-x,v-y)>9){
     g.lineWidth=2;g.strokeStyle=ink;g.beginPath();g.moveTo(u,v);g.lineTo(x,y);g.stroke();box(x-2,y-2,4,4,ink)
   }
   for(const [j,{u,v,m}] of pins.entries()){
     if(m>part)continue;
     const on=j===focus;
     if(on){
        const r=14+1.8*sin(age*3);g.lineWidth=2;g.strokeStyle='#fff8b0';
        g.beginPath();g.arc(u,v,r,0,PI*2);g.stroke()
     }
     box(u-8,v-11,16,22,ink);box(u-11,v-8,22,16,ink);
     box(u-7,v-10,14,20,cream);box(u-10,v-7,20,14,cream);
     const col=on?rust:pine;
     box(u-6,v-8,12,16,col);box(u-8,v-6,16,12,col);
     g.fillStyle=cream;g.font=MenuArt.font(14,'ui');g.fillText(''+(j+1),u,v);
   }
   g.restore()
 }
 return {pins,paint}
}
