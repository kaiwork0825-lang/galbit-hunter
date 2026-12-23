import {departure} from './last-evening.mjs';
import {PI,sin,cos} from './land.mjs';
import {gold,paper,ivory} from './paint.mjs';
import {goldTitle} from './title-logo.mjs';

// The landscape under the lettering is the live reed crossing at sunset.
export function frontPage(p,v,game,ui,air,village){
 const {c,s}=game,{g,rect,text,diamond}=p,eye=v.eye;
 const title=goldTitle(),center=480;

 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const breeze={...c.weather,wind:.228,rain:0,cover:.061,fog:.051,wet:0,snow:0,pulse:0};
 const leaf=departure(p,ui,c,still);
 const stage={...c,sun:Daylight.path(.812),weather:breeze,paused:false,awaitDeparture:false,
   hero:{...c.hero,x:264,y:418,moving:false},frontier:{...c.frontier,days:0}};
 function lettering(label,y,size,color){
   g.font='700 '+size+'px Galmuri,monospace';
   g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
   // Galmuri leaves a little space after the last glyph. Centre the ink
   // on the same axis as the logo, including when the label changes.
   const bounds=g.measureText(label);
   const x=center+Math.round((bounds.actualBoundingBoxLeft-bounds.actualBoundingBoxRight)/2);
   y+=Math.round((bounds.actualBoundingBoxAscent-bounds.actualBoundingBoxDescent)/2);
   g.strokeStyle='#321622';g.lineWidth=3;
   g.strokeText(label,x,y+2);g.strokeText(label,x,y);
   g.fillStyle=color;g.fillText(label,x,y)
 }
 function heading(){
   // The logo's pixel grid maps directly to the logical HUD grid.
   g.drawImage(title,center-title.width/2,54);
   const y=183;
   lettering('1인칭 탐험',y,17,'#ffe6ac');
   for(const d of [-1,1]){
     const x=center+59*d;
     rect(x,y+1,39*d,2,'#4a241f');rect(x,y,39*d,1,'#ffdc8a');
     diamond(x+43*d,y+1,4,'#48231e');diamond(x+43*d,y,3,gold)
   }
 }
 function action(){
   const y=429,w=236,x=center-w/2,hot=ui.hover==='start';
   ui.buttons.push({id:'start',x,y:y-28,w,h:57});
   const trim=hot?'#ffea9d':'#efb35f';
   const wood=g.createLinearGradient(0,y-24,0,y+24);
   wood.addColorStop(0,hot?'#86512c':'#543527');
   wood.addColorStop(1,hot?'#613319':'#301c17');
   p.bevel(x-2,y-26,w+4,60,'#190f12bd',8);
   p.bevel(x,y-28,w,57,'#211218',7);
   p.bevel(x+2,y-26,w-4,53,trim,5);
   p.bevel(x+4,y-24,w-8,49,wood,4);
   rect(x+8,y-26,w-16,1,'#ffe795');
   rect(x+6,y+21,w-12,2,'#281518');
   for(const d of [-1,1]){
     const mark=center+96*d;
     diamond(mark,y,5,'#211218');diamond(mark,y-1,4,trim);
     diamond(mark,y-1,2,hot?'#fff6ca':'#ad622c')
   }
   lettering(c.resuming?'이어하기':'지금 플레이',y-1,26,hot?'#ffe793':ivory);
   if(c.resuming){
     const area=Districts.at(c.hero.x,c.hero.y),q=c.tale?.q;
     const progress=q?.closed?'자유 탐사':Math.min(8,(q?.chapter??0)+1)+'장';
     lettering(area.name+'   ·   '+progress,y-51,16,'#ffdc93');
     leaf.bookmark()
   }
   if(ui.touch)text('화면 터치',center+1,y+55,15,paper,'center',false,2);
   else{
     text('클릭  또는',center-29,y+55,15,paper,'center',false,2);
     p.key('Enter',center+39,y+54,50)
   }
 }
 function draw(refresh,dt){
   const t=still?3.2:s.time,wind=sin(.142*t);
   eye.position.set(33+.19*wind,1.738+.021*sin(t*.297),52.25+.13*cos(t*.152));
   eye.rotation.set(.122+.004*cos(t*.127),72*PI/180+.021*wind,0,'YXZ');
   eye.fov=59;eye.updateProjectionMatrix();eye.updateMatrixWorld();
   if(v.mode!==1)v.light(1);
   breeze.drift=1.6+t*.43;breeze.cloud=6+t*.32;
   village(dt);air(breeze,stage);v.paint(t,refresh,breeze,stage);
   ui.buttons.length=0;
   g.clearRect(0,0,960,540);
   p.vignette(.39,158,624,'#211023');
   if(ui.lastEvening){leaf.spread(dt);return}
   const fade=g.createLinearGradient(0,283,0,540);
   fade.addColorStop(0,'#1a0e1600');fade.addColorStop(.77,'#1a0e1677');fade.addColorStop(1,'#160d16cc');
   rect(0,283,960,257,fade);
   // Like the original opening film, the title offers an explicit sound
   // gesture. It never takes mouse capture or starts the expedition.
   const listening=MarshAudio.state()==='playing',hotSound=ui.hover==='titleSound';
   const X=21,Y=18;
   ui.buttons.push({id:'titleSound',x:X-8,y:Y-6,w:126,h:48});
   p.bevel(X,Y,109,34,hotSound?'#412519de':'#1a1115b8');
   const fg=hotSound?gold:ivory;
   rect(X+12,Y+14,5,7,fg);
   for(let j=0;j<5;j++)rect(X+16+j,Y+13-j,2,9+j*2,fg);
   if(listening){
     for(let j=0;j<2;j++)p.ring(X+19,Y+17,6+j*4,1.8,-.86,.86,fg)
   }else for(let j=0;j<6;j++){
     rect(X+24+j,Y+14+j,2,2,fg);rect(X+29-j,Y+14+j,2,2,fg)
   }
   text(listening?'소리 끄기':'소리 켜기',X+41,Y+17,13,fg,'left',false,1);
   heading();action()
 }
 return {draw,stage}
}
