import {departure} from './last-evening.mjs';
import {PI,sin,cos} from './land.mjs';
import {gold,paper,ivory} from './paint.mjs';

// The last strip of the original title atlas contains the transparent
// logotype. The landscape under it is the live reed crossing at sunset.
export function frontPage(p,v,game,ui,air,village){
 const {c,s}=game,{g,rect,text,diamond}=p,eye=v.eye;
 const title=document.getElementById('fieldTitle');

 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const breeze={...c.weather,wind:.228,rain:0,cover:.061,fog:.051,wet:0,snow:0,pulse:0};
 const leaf=departure(p,ui,c,still);
 const stage={...c,sun:Daylight.path(.812),weather:breeze,paused:false,awaitDeparture:false,
   hero:{...c.hero,x:264,y:418,moving:false},frontier:{...c.frontier,days:0}};
 function line(x,y,w,shadow){
   for(const d of [-1,1]){
     const u=x+w*d,l=u+d*67;
     const color=shadow?'#331a20':'#ffda83';
     rect(u,y,63*d,2,color);diamond(l,y+1,5,color);
     rect(l+5*d,y,5*d,2,color)
   }
 }
 function lettering(label,x,y,size,color){
   g.font='700 '+size+'px Galmuri,monospace';
   g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
   g.strokeStyle='#321622';g.lineWidth=3;
   g.strokeText(label,x,y+2);g.strokeText(label,x,y);
   g.fillStyle=color;g.fillText(label,x,y)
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
   const x=614;
   if(title.complete&&title.naturalWidth){
     g.drawImage(title,216,939,392,118,x-245,69,490,147.5)
   }else lettering('갈빛 사냥꾼',x,143,59,gold);
   lettering('1인칭 탐험',x,226,19,'#ffdf93');
   for(const sign of [-1,1]){
     const u=x+sign*81;
     diamond(u,227,4,'#4d2517');diamond(u,226,3,gold)
   }
   const hot=ui.hover==='start',rise=still?0:Math.round(2*sin(3.3*t));
   const label=c.resuming?'이어하기':'지금 플레이';
   const center=480,y=435,size=hot?31:29;
   const w=c.resuming?99:119;
   line(center,y+3,w,true);line(center,y,w,false);
   const arrow=center-w+15+rise;
   for(let j=0;j<8;j++){
     const h=11-j*1.5;
     rect(arrow+2*j-1,y-h+1,4,2*h+6,'#301624')
   }
   for(let j=0;j<8;j++){
     const h=11-j*1.5;
     rect(arrow+2*j,y-h,2,2*h+1,'#ffda63')
   }
   lettering(label,center+19,y,size,hot?gold:ivory);
   const area=Districts.at(c.hero.x,c.hero.y),chapter=c.tale?.q?.chapter??0;
   const key=ui.touch?'화면 터치':'클릭  또는  Enter';
   const progress=c.resuming?area.name+'   ·   '+(c.tale?.q?.closed?'자유 탐사':Math.min(8,chapter+1)+'장'):'';
   if(progress)lettering(progress,center,y-45,16,'#ffdc93');
   if(c.resuming)leaf.bookmark();
   text(key,center,490,15,paper,'center',false,2)
 }
 return {draw,stage}
}
