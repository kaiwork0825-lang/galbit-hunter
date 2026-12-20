import {cos,sin,round} from './land.mjs';

// Icons and the time-of-day scale share the ink and paper of StoryUI.
// The order here follows the daily round, not the persistent site ids.
const roundOrder=[2,0,1,3,4];
const times=['한낮','해 질 무렵','이른 아침','밤','깊은 밤'];
const clues=['바위에 걸린 흰 수염','이빨 자국과 흙','물가의 세 발가락','낙엽 아래 남은 먹이','껍질을 긁은 흔적'];
export const habitatText=(i)=>clues[i];

export function habitatStamp(g,id){
 const ink='#42271d',edge='#724634',warm='#a9673e',pale='#fff0ba',moss='#82742d';
 const b=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 if(id===0){
   b(-13,3,27,7,edge);b(-11,-3,23,9,edge);b(-8,-8,16,6,edge);
   b(-12,-4,22,2,moss);b(-6,-10,15,3,moss);b(-11,-2,6,4,warm);
   b(-3,-1,8,3,ink);b(-5,1,12,9,ink);
   b(8,2,4,5,ink);b(-12,9,6,2,ink);
   for(let j=0;j<12;j++)b(10-j,4-round(2*sin(j*.35)),2,1,pale)
 }else if(id===1){
   b(-11,-3,22,8,ink);b(-9,-2,20,6,pale);b(-11,4,22,1,warm);
   for(const side of [-1,1]){
     b(side*11-4,-6,8,14,ink);b(side*11-3,-5,6,12,pale);
     b(side*11-2,-6,4,2,pale);b(side*11-2,7,4,2,pale);
     b(side*4-1,-3,3,4,edge);b(side*4,0,1,3,ink)
   }
 }else if(id===2){
   g.save();g.translate(0,-3);StoryArt.paw(g,'moon','#62381f');g.restore();
   b(-14,9,9,2,'#638584');b(-5,10,10,1,'#739690');b(5,9,10,2,'#638584');
   b(-9,12,16,1,'#587675')
 }else if(id===3){
   b(-9,-4,19,11,edge);b(-8,-5,16,11,'#9c4826');b(-6,-3,12,1,pale);
   for(let i=0;i<11;i++){
     const x=round(11*cos(i*1.7))-3,y=round(8*sin(i*1.7));
     b(x,y,6,3,i%2?moss:warm);b(x+2,y-1,2,5,i%2?moss:warm);b(x+1,y+1,4,1,ink)
   }
 }else{
   b(-9,-13,18,27,ink);b(-6,-13,14,26,edge);b(-4,-13,2,25,warm);b(2,-13,1,25,warm);
   for(const k of [-1,0,1])for(let j=0;j<7;j++){
     b(5+5*k-j,-9+j*3,2,j===6?1:3,pale)
   }
 }
}
export function siteHour(id,x,y,w,{cut,rect,label}){
 cut(x,y,w,39,'#191514',3);
 label('반달귀',x+12,y+19,14,'#d7b790','left',62);
 const pos=roundOrder.indexOf(id);
 for(let i=0;i<5;i++){
   const px=x+74+i*25,py=y+18;
   const lit=pos===i,color=lit?'#ffdf88':'#756049';
   if(i===1){
     rect(px-4,py-4,9,9,color);rect(px-6,py-2,13,5,color);
     for(const s of [-1,1]){rect(px,py+7*s,1,2,color);rect(px+7*s,py,2,1,color)}
   }else if(i===0||i===2){
     rect(px-4,py+(i?0:-2),9,i?3:5,color);rect(px-2,py-(i?2:4),5,3,color);
     rect(px-7,py+4,15,2,color)
   }else{
     rect(px-4,py-5,9,11,color);rect(px-6,py-3,13,7,color);
     rect(px-1,py-6,8,8,'#191514');
     if(i===4){rect(px+4,py-6,1,5,color);rect(px+2,py-4,5,1,color)}
   }
   if(lit)rect(px-7,y+31,15,2,color)
 }
 label(times[id],x+w-10,y+19,15,'#aee3bf','right',103)
}

// The atlas and the notebook only know what the player actually saw.
// Both read the original visit order so reopening a save cannot spoil a
// remaining clue or put a marker on the current position of the animal.
const top=120,pitch=40,left=675,width=230;
export function fenAtlas(c){
 function rows(){return c.tale.cat?.map()||[]}
 function choose(x,y,center){
   if(x<left||x>=left+width||y<top)return false;
   const a=rows()[Math.floor((y-top)/pitch)];
   if(!a)return false;
   c.tale.cat.pin(a);
   center(a);MarshAudio.play('page');return true
 }
 function panel(g,{actionAt,cut,print,fitText,ink,teal,brown,muted}){
   const locations=rows();
   if(!locations.length)return false;
   const q=c.tale.q,hunt=c.tale.current.id==='hunt';
   print('반달귀의 활동지',677,102,17,brown,'left');
   print(hunt?'추적 중':q.visits.length+' / 3',902,102,15,teal,'right');
   for(const p of locations){
     const y=top+p.id*pitch,hot=actionAt(left,y,width,pitch);
     cut(left,y,width,pitch-2,hot?'#d89f54b0':p.pinned?'#d9a453':p.seen?'#719a7340':'#ac733328',3);
     if(p.pinned)cut(left+1,y+1,width-2,pitch-4,'#ffda8f',3);
     if(p.seen){
       g.save();g.translate(left+20,y+18);g.scale(.847,.847);
       habitatStamp(g,p.id);g.restore()
     }else print('?',left+20,y+19,17,muted);
     fitText(p.name,left+39,y+19,86,16,p.pinned?brown:ink);
     fitText(p.seen?times[p.id]:'미조사',left+204,y+19,77,15,p.seen?teal:muted,'right');
     print(p.pinned?'◆':'›',left+217,y+19,14,p.pinned?brown:muted)
   }
   const a=c.tale.lead();
   const dest=a?(a.name||'흔적')+'  ·  '+Quests.bearing(c.hero,a)+' '+Roaming.metres(c.hero,a)+' m':'활동지를 눌러 표시';
   fitText(dest,790,334,226,15,brown,'center');
   return true
 }
 function book(g,i,{text,cut,green,dull,ink}){
   const {q,cat}=c.tale;
   if(i!==7||!q.visits.length)return false;
   const places=cat.sites();
   for(let j=0;j<3;j++){
     const y=134+49*j,p=places[q.visits[j]];
     cut(518,y,342,45,p?'#6e934826':'#8b563522',3);
     if(p){
       g.save();g.translate(542,y+23);g.scale(1.085,1.085);
       habitatStamp(g,p.id);g.restore();
       text(p.name,569,y+13,16,green,'left',172);
       text(times[p.id],849,y+13,15,ink,'right',96,'ui');
       text(clues[p.id],569,y+32,15,dull,'left',278)
     }else text('아직 조사하지 않은 흔적',689,y+23,15,dull,'center',300)
   }
   return true
 }
 return {choose,panel,book}
}
