// A chapter is a small ink trace, not a replay of the simulation. One
// coordinate is 1/8 m on the shared survey grid. A null lifts the pen.
// Stamps have a third field (story step) and, for the fen, a site index.
const {min,hypot,round,abs}=Math;
const LIMIT=240;
const plain=p=>p&&p.length===2;
const gap=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
function trim(points){
 if(points.length<=LIMIT)return;
 // Thin the straightest portions first. The endpoints in each stroke,
 // every witnessed scene, and the newest piece of trail are retained.
 const choices=[];
 for(let i=1;i<points.length-2;i++){
   const a=points[i-1],b=points[i],d=points[i+1];
   if(a&&plain(b)&&d){
     const area=abs((b[0]-a[0])*(d[1]-a[1])-(d[0]-a[0])*(b[1]-a[1]));
     choices.push([i,area+.02*(gap(a,b)+gap(b,d))])
   }
 }
 const lost=new Set();
 for(const [i] of choices.sort((a,b)=>a[1]-b[1])){
    if(!lost.has(i-1)&&!lost.has(i+1))lost.add(i);
    if(lost.size>=42)break
 }
 // A player can switch away repeatedly. Retire the oldest disconnected
 // strokes when necessary, keeping even isolated stamps as dots.
 if(lost.size<16){
   let start=0;
   for(let i=0;i<points.length-2&&lost.size<28;i++)if(!points[i]){
     for(let j=start;j<i;j++)if(plain(points[j]))lost.add(j);
     start=i+1
   }
 }
 let k=0;
 for(let i=0;i<points.length;i++){
   const p=points[i];
   if(lost.has(i)||(!p&&!points[k-1]))continue;
   points[k++]=p
 }
 points.length=k
}

export function chapterTrail(c){
 let owner=null,open=-1,prev=null,rest=0,joined=false;
 const empty=()=>({metres:0,points:[]});
 const point=(x,y)=>[round(x),round(y)];
 function validate(q){
   if(owner===q)return;
   owner=q;open=-1;prev=null;rest=0;joined=false;
   if(q.walks===undefined)return;
   if(!Array.isArray(q.walks)){delete q.walks;return}
   q.walks.length=min(8,q.walks.length);
   for(let i=0;i<q.walks.length;i++){
     const r=q.walks[i];
     if(!r)continue;
     if(!Number.isFinite(r.metres)||r.metres<0||!Array.isArray(r.points)||r.points.length>LIMIT||
       r.points.some(p=>p!==null&&(!Array.isArray(p)||p.length<2||p.length>4||
          !p.every(Number.isSafeInteger)||p[0]<Land.west||p[0]>Land.east||p[1]<Land.north||p[1]>Land.south||
          p.length>2&&!Storyline.chapters[i].steps[p[2]]||p.length>3&&(p[3]<0||p[3]>4))))q.walks[i]=null
   }
 }
 function get(i){
   const q=c.tale.q;validate(q);return q.walks?.[i]||null
 }
 function pen(x,y){
   const q=c.tale.q,i=q.chapter;
   validate(q);
   const row=(q.walks??=[])[i]??=empty(),pts=row.points;
   if(open!==i||!prev||hypot(x-prev.x,y-prev.y)>.55){
     if(pts.at(-1))pts.push(null);
     rest=0;open=i;joined=false;
   }
   return row
 }
 function lift(){prev=null;open=-1;joined=false;rest=0}
 function walk(px,pz,dist){
   const h=c.hero,t=c.tale;
   if(!t?.guided||c.returning||c.journey?.mounted||c.peril?.revive||dist>1.25){lift();return}
   if(!(dist>0)||t.modal)return;
   if(!h.moving){lift();return}
   const x=px*8,y=pz*8,row=pen(x,y),pts=row.points;
   if(!pts.at(-1))pts.push(point(x,y));
   const end=point(h.x,h.y);
   row.metres+=dist;rest+=dist;
   const start=pts.at(joined?-2:-1);
   // Keep a short live tip until a full step is drawn. Preserve abrupt
   // changes of direction between samples even during a cautious stalk.
   if(joined&&start&&rest>.45){
      const last=pts.at(-1);
      const nx=last[0]-start[0],ny=last[1]-start[1],dx=h.x-x,dy=h.y-y;
      if(nx*dx+ny*dy<.55*hypot(nx,ny)*dist*8){rest=dist;joined=false}
   }
   if(joined)pts[pts.length-1]=end;
   else pts.push(end);
   joined=rest<2;
   if(!joined)rest=0;
   if(!prev)prev={};prev.x=h.x;prev.y=h.y;
   trim(pts)
 }
 function stamp(node,m){
   const q=c.tale.q,i=q.chapter;
   if(q.closed||m?.replay||node!==c.tale.current)return;
   const site=node.id==='lair'?m?.site?.id:undefined;
   if(node.id==='lair'&&(!Number.isInteger(site)||q.visits.includes(site)))return;
   const step=q.index;
   if(get(i)?.points.some(p=>p?.[2]===step&&p[3]===site))return;
   const {x,y}=c.hero,row=pen(x,y),pts=row.points,a=point(x,y);
   a.push(step);
   if(site!==undefined)a.push(site);
   if(plain(pts.at(-1))&&gap(pts.at(-1),a)<1.5)pts.pop();
   pts.push(a);prev={x,y};rest=0;joined=false;trim(pts);
 }
 return {walk,stamp,get,lift}
}
