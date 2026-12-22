// Ink and pigment on the very same 960 x 540 journal as the conversations.
// Use the in-game observation time and the notebook's own paw silhouette.
// A reference is drawn next to the three alternatives. No new UI cursor.
const ink='#4f3423',dark='#36241c',red='#aa3925',gold='#ffd27a',paper='#ffe9ba',green='#365646';
const {sin,cos,PI,round,floor,abs,max}=Math;
const clues={
 overlay:['새벽 물이 빠진 자리','발바닥 아래쪽 홈과 빈 발가락을 살펴보자.'],
 netJoin:['건조대에 남은 그물','부표와 납추, 붉은 매듭의 높이를 보자.'],
 scratch:['칼집에 옮겨 둔 눈금','긴 쪽이 아래를 향하도록 놓았다.'],
 timeSlip:['폭포에서 적은 시각','긴 바늘이 분, 짧은 바늘이 시를 가리킨다.'],
 pace:['노을이 세어 본 보폭','큰 발자국 둘 사이에 작은 발 둘.'],
 mapTurn:['이정표 앞에서 본 능선','산봉우리 세 개의 높이와 순서를 보자.'],
 windBend:['숯가마 아래 샛길','연기가 모이는 방향을 확인하자.']
};
function illustration(g,id,q,choice,time){
 const sample=choice<0;
 const dot=(x,y,w,h,c=ink)=>{g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))};
 const line=(x,y,u,v,c,w=1)=>{
   const n=max(1,abs(u-x),abs(v-y));
   for(let k=0;k<=n;k++)dot(x+(u-x)*k/n,y+(v-y)*k/n,w,w,c)
 };
 const paw=(x,y,size,how='plain',color=ink,reverse=false)=>{
   g.save();g.translate(x,y);g.scale(reverse?-size:size,size);StoryArt.paw(g,how,color);
   g.restore()
 };
 const wire='#896037',brass='#d59445',warm='#f5cd85',chalk='#ffe6a7';
 switch(id){
 case 'overlay':{
   const how=choice===0?'plain':'moon',flip=choice===2;
   if(sample){
     for(const a of [-1,1]){
       dot(-22,a*14,44,1,'#be965b');dot(a*18,-16,1,32,'#be965b')
     }
     dot(0,-15,1,32,'#caa167')
   }
   paw(0,-1,1.38,how,sample?'#613a23':ink,flip);
   if(choice!==0){
     dot(flip?-6:3,6,3,3,warm);dot(flip?-5:4,9,2,3,warm)
   }
   if(sample){
     for(let i=0;i<5;i++)dot(13+i%2,8+i*2,1,1,wire);
     dot(-16,12,2,3,wire);dot(-14,15,31,1,wire)
   }
   break
 }
 case 'netJoin':{
   const flip=choice===0,mirror=choice===1;
   if(sample){
     dot(-26,-15,52,2,ink);
     for(const x of [-22,22])dot(x,-16,2,32,ink)
   }else{g.scale(mirror?-1:1,flip?-1:1)}
   for(const sign of [-1,1]){
     const x=sign*(sample?15:6);
     dot(x-6,-11,13,1,ink);
     for(let j=0;j<5;j++){
       const y=j*4-10;
       for(let k=0;k<2;k++){
         const u=x-6+k*6;
         line(u,y,u+5,y+4,wire);line(u+5,y,u,y+4,wire)
       }
     }
     dot(x-3,-13,6,4,brass);dot(x-3,-12,6,1,ink);dot(x-2,-13,3,1,chalk);
     dot(x-2,10,4,4,dark);dot(x-1,10,2,1,'#80745e');
     const edge=x+(sample?-1:1)*sign*6,y=sign<0?-6:2;
     dot(edge-1,y-1,3,4,red);
     dot(edge+(sample===Boolean(sign>0)?-3:0),y,4,2,red);
     dot(edge+(sample===Boolean(sign>0)?-4:2),y+2,2,1,red)
   }
   break
 }
 case 'scratch':{
   const marks=choice===1?[-10,0,10]:choice===2?[-10,4,10]:[-10,-4,10];
   if(sample){
     dot(-13,-16,12,31,dark);dot(-12,-15,10,30,wire);dot(-10,-15,1,30,brass);
     dot(-15,-16,16,2,dark);dot(-12,12,10,2,ink);dot(-11,14,8,2,ink)
   }else{
     dot(-13,-13,26,26,wire);dot(-15,-9,3,21,ink);dot(12,-10,3,22,ink);
     for(let i=0;i<13;i++)dot(2*i-12,i%3-12,1,23-i%5,i%2?'#9c6442':'#704224')
   }
   for(const [j,y]of marks.entries()){
     dot(-12,y,23,2,sample?red:dark);
     dot(-12,y,11,1,chalk);
     dot(sample?8:-12,y+1,4,1,red);
     if(!sample)dot(j*3-4,y+2,2,2,brass)
   }
   break
 }
 case 'timeSlip':{
   const [hour,minute]=(q.seenAt?.match(/(\d{1,2}):(\d{2})$/)?.slice(1)||['7','32']).map(Number);
   const h=hour+(choice===2?1:0),m=(minute+(choice===0?17:0))%60;
   if(sample){
     dot(-20,-12,41,24,wire);dot(-19,-13,38,25,'#f5d99c');dot(-22,-9,4,2,ink);dot(-22,7,4,2,ink);
     dot(4,7,12,1,red);dot(9,5,3,3,red);
     dot(-13,-9,18,1,brass);dot(-13,8,8,1,brass);
     break
   }
   for(let i=0;i<80;i++){
     const a=i*PI/40;
     dot(13*cos(a)-1,13*sin(a)-1,3,3,ink)
   }
   for(let j=0;j<12;j++){
     const a=j*PI/6;
     dot(10*sin(a),-10*cos(a),j%3?1:2,j%3?1:2,wire)
   }
   const hand=(u,len,w,c)=>line(0,0,round(len*sin(u*2*PI)),round(-len*cos(u*2*PI)),c,w);
   hand((h+m/60)/12,7,2,dark);hand(m/60,11,1,red);dot(-1,-1,3,3,red);
   break
 }
 case 'pace':{
    for(let j=-1;j<=1;j++){
      const x=j*16;
      paw(x,choice===1?0:-5,.429);
      if(choice!==1){
        paw(x+4,6,.224,'plain',red);
        if(choice!==2)paw(x-4,7,.224,'plain',red)
      }
    }
    if(sample){
      dot(-16,-13,17,1,wire);dot(-16,-14,1,3);dot(0,-14,1,3);
      dot(-16,14,17,1,wire);for(const u of [-16,-8,0])dot(u,13,1,3,wire)
    }
    break
 }
 case 'mapTurn':{
   const heights=choice===0?[-12,-3,4]:choice===1?[-5,-12,2]:[2,-12,-5];
   for(let x=-24;x<=24;x++){
     const i=x< -7?0:x>8?2:1,peak=heights[i],h=floor(peak+abs(x-15*(i-1))*1.184);
     dot(x,h,1,13-h,x<15*(i-1)?'#5b6150':'#93835b');
     if(h<peak+4)dot(x,h,1,2+abs(x)%2,chalk);
     dot(x,h,1,1,ink)
   }
   for(let x=-22;x<23;x+=3)dot(x,12-abs(cos(x*.4))*3,3,3,green);
   if(sample){
     dot(-16,-8,1,8,red);dot(-16,-9,5,3,red)
   }
   break
 }
 case 'windBend':{
   for(let i=-1;i<2;i++){
     const h=11+round(3*sin(2*i));
     for(let j=0;j<4;j++){
       const x=17+i*3;
       dot(x-3+j,h-4-j*3,7-2*j,3,i===0?green:'#99723f')
     }
   }
   dot(-18,-9,11,6,ink);dot(-16,-12,7,3,wire);dot(-14,-6,3,3,brass);
   for(let j=0;j<2;j++)for(let k=0;k<12;k++){
     const v=(k+time*3.1)%12/12;
     const u=-12+20*sin(v*PI*.81)+(j-.5)*(1-v)*7;
     dot(u,-12+v*22,3,2,j?'#9d6240':'#725e4c')
   }
   dot(1,10,8,2,green);dot(2,13,6,1,green);
   if(!sample){
     const [x,y]=[[-13,-7],[4,10],[18,-1]][choice];
     dot(x-5,y-1,11,3,red);dot(x-1,y-5,3,11,red);dot(x,y,1,1,chalk)
   }
   break
 }
 }
}
const sketches={silt:'overlay',netShred:'netJoin',resin:'scratch',tube:'timeSlip',smallTracks:'pace',oldPost:'mapTurn',redLint:'windBend'};
export function drawCase(g,n,q,time){
  const id=sketches[n.id]||n.id;
  g.save();g.scale(.655,.655);
  if(id==='timeSlip')illustration(g,id,q,1,time);
  else illustration(g,id,q,-1,time);
  g.restore()
}
export function evidenceBoard(g,c,t,m,{cut,rect,label,panel,btn}){
 const id=m.node.id,q=t.q,touch=c.pointer.touch;
 const [name,guide]=clues[id],caption=m.person?m.person.name+'의 설명':'도윤의 수첩';
 const paint=(i,x,y,size)=>{
    g.save();g.translate(x,y);g.scale(size,size);
    illustration(g,id,q,i,m.time);g.restore()
 };
 rect(0,0,960,540,'#110e0b96');
 panel(90,36,780,469);
 label('메인  '+(q.chapter+1)+'장    /    '+m.node.name,116,64,18,gold,'left',467,'journal');
 label(Districts.areas[q.chapter].name,802,64,16,'#d7b78a','right',200);
 btn(817,47,34,33,'×',-1);
 rect(113,90,733,1,'#89623a');
 // The left page is loose tracing paper clipped to the returned sketch.
 cut(113,111,332,347,'#1b120d',5);cut(114,108,332,345,'#ae7847',4);
 cut(117,108,332,341,'#ecc88b',4);cut(121,111,324,334,'#efd19a',3);
 for(let i=0;i<7;i++){
   const y=135+i*46;
   cut(113,y,15,8,'#613d27',2);rect(113,y+1,12,3,'#e7b773');
 }
 label(name,283,141,20,ink,'center',290,'journal');
 rect(144,161,276,1,'#ba9156');
 for(let j=0;j<9;j++)rect(148,177+j*21,272,1,'#9a662027');
 paint(-1,283,262,5);
 if(id==='timeSlip'){
   label(q.seenAt?.slice(-5)||'07:32',281,259,32,ink,'center',136,'journal');
 }
 rect(146,369,273,1,'#bb9156');
 label(caption,150,390,15,green,'left',273);
 label(guide,151,418,16,ink,'left',278,'journal');
 label(m.test[0],478,126,19,paper,'left',367,'journal');
 for(let i=0;i<3;i++){
   const y=154+i*95,on=i===m.cursor,tried=m.wrong&&i===m.tried;
   const colour=on?'#d8a45f':tried?'#653727':'#453428';
   cut(473,y+3,371,86,'#160f0c',5);
   cut(473,y,371,86,tried?'#f29162':on?gold:'#896644',5);
   cut(475,y+2,367,82,colour,4);
   cut(482,y+7,119,72,'#ebc88d',3);
   paint(i,541,y+43,2);
   cut(617,y+29,26,27,on?dark:'#715333',3);
   label(String(i+1),630,y+42,16,gold,'center',21);
   label(m.test[1][i],658,y+43,18,on?dark:paper,'left',170);
   m.buttons.push({x:473,y,w:371,h:86,i})
 }
 const hint=m.wrong?m.node.table[m.tried][1]:touch?'그림을 눌러 증거 맞추기':'↑  ↓   그림 고르기       E   대조       1 · 2 · 3   바로 선택';
 label(hint,658,469,15,m.wrong?gold:'#bde2bd','center',375);
 label('증거 대조    ·    '+(q.index+1)+' / '+t.chapter.steps.length,284,477,15,'#d8b580','center',304);
 return true
}
