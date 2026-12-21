// Manila paper on the reverse of the print. Sketch rather than invent a
// new camera exposure if this is a report from a save with no picture.
const size=[288,198];
export function sketchAnimal(g,q,x,y,w,h){
 const [dx,dy]=Wildlife.sizes[q.kind];
 const scale=Math.min(w/dx,h/dy,3.6);
 g.save();g.translate(x,y);g.scale(scale,scale);
 Wildlife.draw(g,q.kind,0,0,1,'idle',2.7,0,0,'idle',q.coat);
 g.restore()
}
export function reverse(g,q,m){
 const box=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
 box(0,0,...size,'#f7e7bd');
 for(let i=0;i<224;i++)box(i*149%288,i*i*31%198,1+i%6,2,'#9153270b');
 box(14,12,260,174,'#e5cba0');
 box(16,14,256,170,'#f8e7c0');
 const line=(str,y,col,n)=>{
   g.font=MenuArt.font(MenuArt.fit(g,str,238,n,15,'journal'),'journal');
   g.textBaseline='middle';g.textAlign='center';g.fillStyle=col;
   g.fillText(str,144,y,238)
 };
 const stamp=m.story.pair[m.at];
 line(m.person.name+'   ·   '+Districts.areas[q.zone].village,36,'#8a4937',19);
 box(28,54,232,2,'#bd8b5d');
 for(const x of [39,205])for(let i=0;i<5;i++){
    box(x+i*7,91+i*5%11,9,2,'#ae795246')
 }
 sketchAnimal(g,q,144,124,121,64);
 box(29,131,230,2,'#dcb178');
 line(stamp?stamp[2]:q.name,158,stamp?'#274944':'#8a4a25',20)
}
