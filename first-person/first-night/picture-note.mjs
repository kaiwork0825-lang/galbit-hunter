import {PI,round,max,sin,cos,smooth} from '../land.mjs';

// Written by the surviving hunter, on the back of a print taken today.
// These are older days together, in any order, without a progression gate.
export const stills=[
 ['셋이 된 날','휘파람을 두 번 불었다. 청둥오리가 먼저 대답했다.',
  '건너편 갈대밭이 들썩였다. 네가 웃고 있었다.',
  '“야, 우리 이제 셋이네.”',[[.61,'whistledown',-.28],[1.83,'duck',.24],[3.12,'friendLaugh',.37]]],
 ['나뭇잎 경주','난 단풍잎, 넌 버들잎. 먼저 여울을 건너면 이기는 거였다.',
  '다 이겼는데 수달이 내 잎을 물고 가 버렸다.',
  '“그럼 커피는 쟤한테 사야겠네.”',[[.45,'reedGust',.29],[2.4,'otter',-.21],[3.39,'tinLift',.12]]],
 ['여덟 번','발목을 삐고도 난 아프지 않다고 우겼다.',
  '넌 말없이 멀쩡한 신발 끈을 풀어 다시 묶었다.',
  '산을 다 내려올 때까지 여덟 번이나.',[[.6,'storyBoot',-.21],[1.14,'storyBoot',.23],[2.17,'glovePick',.17],[4.89,'storyBoot',-.09]]],
 ['폭포 아래','폭포에선 목이 쉬도록 널 불러도 소용없었다.',
  '물 마시던 늑대가 문득 한쪽 귀를 돌렸다.',
  '늑대의 귀를 따라 고개를 돌린 네가 날 보고 손을 흔들었다.',[[.35,'reedGust',-.1],[1.72,'storyPaw',.3],[3.19,'rustle',-.3]]],
 ['종이 한 장','네가 그린 고니는 한쪽 날개가 짧았다.',
  '“다친 거야?” 묻자 넌 내 수첩을 빌려 갔다.',
  '두 장을 나란히 놓아야 겨우 다 그려지는 날개였다.',[[.7,'wings',.33],[2.19,'page',-.24],[3.41,'inscribe',.19]]],
 ['앞사람','눈밭에 난 발자국은 산막까지 딱 한 줄이었다.',
  '내가 디딘 자리만 골라 밟던 네가 등을 쿡 찔렀다.',
  '“앞에서 바람 다 맞았겠다. 이젠 내가 갈게.”',[[.51,'storyBoot',-.3],[1.26,'storyBoot',.22],[2.34,'glovePick',-.08],[4.15,'storyBoot',-.27]]],
 ['숯가마 옆 꿀단지','어둠 속에서 바스락. 꿀단지를 노리는 곰인 줄 알았다.',
  '불을 비추자 네 턱 끝에서 꿀이 한 방울 떨어졌다.',
  '“……곰은 저리 갔어.”',[[.57,'rustle',.38],[2.25,'tinSet',.35],[4.13,'ownLaugh',-.22]]],
 ['마지막 돌','불어난 물이 다 빠졌는데도 넌 건너지 않고 있었다.',
  '“왜 먼저 안 갔어?”',
  '“둘이 왔잖아.”',[[.69,'reedGust',-.32],[1.84,'storyBoot',-.26],[4.56,'boardStep',.22]]]
];
const palettes=[
 ['#efce8c','#ceb274','#867344','#934f2d','#79856d','#414735'],
 ['#efcf96','#bcbb8c','#738069','#70412b','#5d8075','#294542'],
 ['#e5bd89','#b09c6b','#68683c','#714129','#857039','#343720'],
 ['#ddc099','#a0a095','#767974','#774c37','#628586','#363e44'],
 ['#e8cca2','#acb1a4','#707e67','#8a4c2b','#688583','#363c3a'],
 ['#f2dfbf','#b9bbba','#7b8b8c','#534842','#ece4ce','#464653'],
 ['#d38d5a','#a45233','#7b3626','#672923','#98532c','#432523'],
 ['#e2b879','#bba068','#727146','#74412a','#6b7953','#3c422c']
];

// The same pair and wildlife sheets used inside Doyun's cabin. A shallow
// illustration on paper, with a single gesture instead of a looping film.
function stage(g,n,t){
 const [sky,ridge,moss,bark,pool,edge]=palettes[n];
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))};
 const stone=(x,y,w,h,c)=>{rect(x-w+1,y-h,2*w-2,2*h,c);rect(x-w,y-h+1,2*w,2*h-2,c)};
 const p=(a,b)=>smooth(a,b,t);
 const beat=(a,b,t0=.45)=>p(a,a+t0)*(1-p(b-t0,b));
 const friend=(x,y,opt={})=>Doyun.draw(g,x,y,t,{face:-1,...opt});
 const hunter=(x,y,opt={})=>StoryFilm.player(g,x,y,t,{unarmed:true,face:1,...opt});
 const animal=(kind,x,y,face,state='idle',scale=1)=>Wildlife.draw(g,kind,x,y,face,state,t,.31,.5,'idle',undefined,scale);
 const shore=({0:59,1:55,3:68,4:61,7:58})[n],snow=n===5;
 const sun=[210,69,190,170,208,202,61,171][n];
 rect(0,0,280,95,sky);
 for(let i=-9;i<=9;i++){
   const w=Math.sqrt(90-i*i);
   rect(sun-w,23+i,w*2,1,n===6?'#ffd48c':'#fff0c6')
 }
 for(let i=0;i<65;i++)rect((37*i+40)%289,(47*i+9)%37,3+i%17,1,'#fff4c032');
 for(let i=0;i<2;i++)for(let x=0;x<280;x+=3){
   const y=round(27+18*i+8*sin(.045*x+1.76*n+i)+7*sin(.093*x+2*i)+1.7*sin(x*3));
   rect(x,y,3,86,i?moss:ridge)
 }
 for(let i=0;i<39;i++){
   const x=(i*113+37*n)%280,h=6+(i*71)%14,y=51+4*sin(x*.064);
   rect(x,y-h,2,h+8,moss);
   for(let j=0;j<h;j+=3)rect(x-1-j/4,y-h+j,j/2+4,3,moss)
 }
 rect(0,55,280,42,pool);
 const tree=(x,y,w,h,pine)=>{
   rect(x-w/2,y-h,w,h,edge);rect(x-w/2,y-h,w*.34,h,bark);
   for(let i=0;i<9;i++)rect(x-w/2+(i%2)*w*.48,y-h+i*9,w*.55,2,'#23181866');
   for(let j=0;j<9;j++){
     let v=pine?3+j*2:11+9*cos(.31*j);
     rect(x-v,y-h+j*5,v*2,6,j%3===1?edge:moss);
     if(snow)rect(x-v,y-h+j*5,v*2,2,'#e8d5ad')
   }
 };
 const grove=[[5,28,255,275],[7,265],[12,38,225,270],[8,248,265],[19,270],[12,27,266],[9,43,224,267],[6,28,265]][n];
 for(const x of grove)tree(x,60+(x+n)%7,4+(x%7),63+(x*7+n*23)%41,n===5||n===2);
 // Patches of crown, with sunlight picked out along the top branches.
 if(!snow)for(const x of grove){
   for(let j=0;j<19;j++){
     const u=x+sin(j*3.5+x)*(12+j%14),y=-4+((5*j+x+n)%32);
     const hue=n===6?['#7f2d20','#9d3320','#bb5125','#e47c34'][j%4]:j%3?moss:ridge;
     stone(u,y,5+j%7,3+j%5,hue);
     rect(u-4,y-2,6+j%4,1,'#ffe9a630')
   }
 }
 if(n===2){
   for(const x of [3,41,237,262]){
     rect(x,0,4,63,'#d6c99e');rect(x,0,1,62,'#eee0b5');
     for(let j=0;j<8;j++)rect(x+j%2,3+(j*17+x)%56,2+j%3,2,edge)
   }
 }
 if(n===6||n===2){
   for(let j=0;j<12;j++){
     const y=(j*69+t*(6+j%5))%91,x=(j*31+1.1*y+sin(t+j)*6)%280;
     rect(x,y,2+j%3,1+(j%2),n===6?'#ff9b47':'#eaca76')
   }
 }
 if(shore){
   rect(0,shore,280,95-shore,pool);
   for(let j=0;j<73;j++){
     const x=(j*31+28)%281;
     rect(x+sin(t+j)*2,shore+(j*31)%(94-shore),2+(j*11)%16,1,j%3?'#fce7b63b':'#46302533')
   }
   for(let j=0;j<8;j++){
     const x=sin(t+j)*3,w=17-j*1.5;
     rect(sun-w+x,shore+2+j*4,w*2,1,'#fff6cb8e')
   }
 }else{
   for(let j=0;j<126;j++)rect((j*83+9)%281,55+(j*31)%40,2+(j*11)%12,1,j%2?'#f8eac52e':'#3c302831')
 }
 const bank=(x,y,w)=>{
   for(let i=0;i<5;i++){
     rect(x+3*i,y+3*i,w-6*i,5,edge);
     rect(x+3*i,y+2*i,w-6*i,2,i<2?moss:bark)
   }
   for(let j=0;j<Math.floor(w/4);j++){
     const u=x+(j*13)%w;
     rect(u,y-1-j%3,3,3,j%3?moss:'#f3c472')
   }
 };
 const reed=(x,y,count)=>{
   for(let j=0;j<count;j++){
     const u=x+j*3,h=7+j*7%14;
     const lean=sin(t*1.42+j*.297+u)*1.23;
     for(let i=0;i<4;i++)rect(u+lean*i*.65,y-h*i/4,2,-h/4-1,j%2?edge:moss);
     if(!(j%3))rect(u+lean*2-1,y-h-5,3,6,bark)
   }
 };
 const shadow=(x,y,w)=>stone(x,y,w,2,'#2f1f1c55');
 if(n===0){
   bank(-8,64,110);bank(176,59,116);
   const chuckle=sin(t*17)*1.4*beat(3.02,4.55,.25);
   shadow(69,65,11);hunter(69,65,{seated:true,call:beat(.32,1.72)});
   shadow(211,60,10);friend(211,60+chuckle,{kneel:.56*(1-p(2.31,3.28))});
   const x=105+54*p(.27,6.32),y=78+sin(t*3.98);
   for(let j=0;j<3;j++)rect(x-16-j*5,y-j*2+sin(j+t*4),9,1,'#ffedc9');
   animal('duck',x,y,1,'idle',.93);
   for(let j=0;j<3;j++){
     const f=p(1.76+j*.13,2.21+j*.13);
     if(f>0&&f<1)rect(x+12+f*8,y-6-(j-1)*f*8,3,2,'#fdefbc')
   }
   reed(176,67,10);reed(215,65,13);reed(18,81,9)
 }else if(n===1){
   bank(-10,56,298);rect(0,69,280,24,pool);
   hunter(95,57,{kneel:.43*(1-p(2.38,3.16))});
   friend(166,57,{point:beat(2.7,6.11),face:1});
   const x=45+141*p(0,5.64),u=222-110*p(1.01,2.45)+98*p(2.52,5.76);
   stone(x,86+sin(t*5),6,2,'#a89734');
   const cx=46+66*p(0,2.45)+98*p(2.52,5.76),y=77+sin(t*6);
   if(t>1.01)animal('otter',u+(t>2.52?-13:13),y+7,t<2.52?-1:1,'run',.85);
   stone(cx,y+3-4*p(2.32,2.77),5,3,'#a34122');
   rect(cx-3,y+2-4*p(2.32,2.77),9,1,'#f1a34a');
   reed(251,94,10);reed(1,82,7)
 }else if(n===2){
   for(let j=0;j<19;j++){
     const x=(j*49+8)%281,y=86-j%3;
     rect(x,y,3,6,edge);rect(x-1,y,5,2,j%3?sky:'#e0ab40')
   }
   const a=p(.08,2.18),b=p(3.5,5.68),x=71+35*a+36*b;
   const y=72+.82*sin(t*7.1)*(beat(.31,2.16)+beat(3.51,5.68));
   const u=139+28*p(.04,1.43)+31*p(5.49,6.64);
   shadow(x,y,10);shadow(u,71,11);
   hunter(x,y,{moving:a>0&&a<1||b>0&&b<1,stride:t*6.4});
   friend(u,71,{moving:t<1.39||t>5.52&&t<6.61,face:t<1.41||t>5.53?1:-1,
     stride:t*7.57,kneel:beat(1.47,5.36,.61)});
   reed(212,82,11);reed(27,82,7)
 }else if(n===3){
   for(let i=0;i<8;i++){
     const x=29+i*6,y=14+6*sin(i*1.9);
     rect(x,y,7,70-y,i%2?'#89a299':'#d4d4b5');
     for(let j=0;j<3;j++)rect(x+1,y+(j*9+27*t+i*6)%38,2,11,'#fff3ce99');
     stone(x,70+3*sin(6*t+i),8,3,'#ece1bb')
   }
   bank(80,51,236);animal('wolf',160,52,t>1.81?-1:1,t<1.6?'graze':'idle',.64);
   for(let i=0;i<36;i++)rect(82+i*6,62+i%3,6,2,i%2?pool:ridge);
   bank(-23,81,128);bank(192,77,113);
   hunter(73,82,{seated:true,call:beat(.08,1.65)});
   friend(218,78,{face:t>2.56?-1:1,point:beat(3.03,5.13)});
   reed(89,94,6);reed(235,88,12)
 }else if(n===4){
   bank(-13,61,108);bank(201,61,106);
   hunter(62,62,{seated:true});friend(226,62,{sit:true});
   const u=135+sin(t*.578)*6;
   stone(u,79,15,2,'#3f554e');
   animal('swan',u,76,1,'idle',1.32);
   const wing=beat(.44,4.25,.93);
   if(wing>.01)for(const side of [-1,1])for(let j=0;j<8;j++){
     const w=side<0?3.2:2.92;
     rect(u-3+side*j*w*wing,67-(4+3*j)*wing,7,4+(7-j)*wing,j<5?'#f1dca9':'#fff8d4')
   }
   const leaf=p(2.07,3.67);
   if(leaf>0){
     g.save();g.globalAlpha=.93*leaf;
     const page=x=>{
       rect(x+2,13,57,37,'#462e1d55');rect(x,11,57,37,'#d3af73');
       rect(x+1,12,55,35,'#fff1c8');rect(x+3,13,51,1,'#f5daa2')
     };
     page(83);page(188-48*leaf);
     const ink='#65492e',body='#936c42';
     for(let j=0;j<49*p(3.24,4.19);j++){
       const dx=j*2-48,y=37-17*sin(Math.abs(dx)*.034);
       rect(140+dx,y,2,1,ink);
       const length=3+4*cos(dx*.027);
       rect(140+dx,y+1,2,length,'#ceb984');
       rect(140+dx,y+length,2,1,j%2?ink:body);
       if(j%3===0)rect(140+dx,y+3,1,length-2,body)
     }
     stone(140,39,7,3,body);
     for(let i=0;i<16;i++)rect(139+sin(i*.35)*2,38-i,3,1,ink);
     stone(139,22,3,2,ink);rect(141,22,5,2,bark);
     rect(139,21,1,1,vellum);rect(130,43,21,1,'#b49765');
     g.restore()
   }
   reed(211,80,10);reed(22,77,7)
 }else if(n===5){
   for(let j=0;j<49;j++){
     const y=(j*23+t*(7+j%4))%99;
     rect((j*157+y*.26)%281,y,1+j%2,1+j%2,'#fff4dcb5')
   }
   const x=99+29*p(.11,1.81)+31*p(4.94,6.95);
   const u=64+39*p(.26,1.96)+91*p(2.86,5.51);
   const pass=p(2.86,5.51);
   const y=72-16*sin(PI*pass);
   for(let j=0;j<22;j++){
     const step=30+j*8;
     if(step<x-3||step<u-3&&step>=187)rect(step,71+(j%2)*3,5,2,'#887765');
     if(step>106&&step<u-3&&step<191)rect(step,71-16*sin(PI*((step-103)/91))+(j%2)*3,5,2,'#9b8874')
   }
   shadow(u,y,9);friend(u,y,{face:1,point:beat(2.15,3.25),moving:t<1.96||t>2.86&&t<5.51});
   shadow(x,72,11);hunter(x,72,{face:t>1.95&&t<4.65?-1:1,moving:t<1.8||t>4.94&&t<6.95})
 }else if(n===6){
   stone(203,60,29,12,'#5e3523');stone(203,48,21,11,'#5e3523');
   rect(194,54,16,15,'#2f2222');rect(195,66,14,2,'#e06e36');
   hunter(89,68,{seated:true});
   const turn=p(.4,2.32);
   friend(145,67,{kneel:.87*(1-turn)});
   stone(131,63,7,6,'#673421');rect(123,57,16,4,'#402525');
   rect(124,56,14,2,'#f8ad39');
   const light=p(1.52,2.17);
   g.save();g.globalAlpha=.72*(1-light);reed(118,71,10);
   rect(0,0,280,95,'#381b1f8f');g.restore();
   g.save();g.globalAlpha=light;
   for(let j=0;j<30;j++)rect(103+j,53-j*.45,2,4+j*.82,'#ffd47020');
   rect(136,49+9*p(2.36,3.21),2,3,'#ffc344');
   rect(136,49+9*p(2.36,3.21),1,2,'#fff29e');g.restore();
   reed(50,77,8);reed(218,74,12)
 }else{
   bank(-9,57,101);bank(188,57,104);
   for(let j=0;j<5;j++){
     const x=90+j*24,y=64+5*sin(PI*j/4);
     stone(x,y,10,4,edge);rect(x-9,y-4,18,4,'#bca673')
   }
   const a=p(.28,2.28),b=p(4.57,6.71);
   hunter(33+23*a+39*b,58+8*b,{moving:a>0&&a<1||b>0&&b<1});
   friend(80+46*b,58+11*b,{face:t>4.25?1:-1,moving:b>0&&b<1});
   reed(9,70,12);reed(206,71,17)
 }
 // Small paper flecks and uneven ink along the original low resolution.
 rect(0,0,280,95,'#edb9641c');
 for(let i=0;i<146;i++)rect((i*1327)%277,(i*i*7+39)%93,1+i%3,1,'#eccc902c')
}

function pencil(g,line,x,y,k,width,color,align='left',face='journal'){
 const size=MenuArt.fit(g,line,width,k,15,face);
 g.font=MenuArt.font(size,face);
 g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;
 g.fillText(line,x,y)
}
const ink='#422719',wine='#853a26',pine='#2b5546',vellum='#f8e5ba';
const tip=[.04,1.833,3.62];

export function pictureBack(){
 const card=document.createElement('canvas');card.width=280;card.height=95;
 const paint=card.getContext('2d');
 paint.imageSmoothingEnabled=false;
 let last=-Infinity,start=0,turn=-Infinity,back=false;
 let voice;
 function hush(){voice?.stop();voice=null}
 function reset(){hush();last=-Infinity;start=0;turn=-Infinity;back=false}
 function replay(now){hush();start=now;last=-Infinity;MarshAudio.play('page')}
 function open(now){
    reset();back=true;start=now+.111;turn=now;MarshAudio.play('mapFold',.19)
 }
 function flip(now){
   if(now-turn<.333&&!back)return;
   hush();
   back=!back;turn=now;start=now+.268;last=-Infinity;
   MarshAudio.play('mapFold',back?.19:-.11)
 }
 function scene(g,n,time){
   const t=max(0,time-start),story=stills[n];
   if(back)for(const [at,id,pan] of story[4]){
     if(last>=at||t<at||t-at>.36)continue;
     voice??=MarshAudio.pictureSounds();
     voice?.play(id,pan)
   }
   last=t;
   stage(paint,n,t);
   g.save();
   const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
   rect(178,18,619,512,'#140f0d99');rect(168,13,624,513,'#542c1e');
   rect(171,16,618,505,'#fff0cc');rect(177,22,606,494,vellum);
   for(let i=0;i<230;i++)rect(179+(i*997)%579,26+i*53%480,i%21+1,1,'#be8b4b20');
   rect(195,42,4,29,wine);rect(202,42,1,29,wine);
   pencil(g,'도윤과 나',216,57,22,131,wine);
   rect(326,46,1,23,'#ae8558');
   pencil(g,story[0],347,57,25,263,ink);
   pencil(g,Districts.areas[n].name,763,57,17,177,pine,'right','ui');
   rect(195,84,570,200,'#89643d');rect(196,85,568,198,'#fff3cf');
   g.imageSmoothingEnabled=false;g.drawImage(card,200,89,560,190);
   for(const [x,y,a,b] of [[195,84,1,1],[765,284,-1,-1]]){
     for(let j=0;j<19;j++)rect(x,y+b*j,a*(19-j),b,j<2?'#6d4528':'#ae7640')
   }
   for(let i=0;i<3;i++){
     const y=322+48*i;
     rect(202,y+18,555,1,'#855a394f');rect(202,y+19,555,1,'#fff4cc96');
     const show=smooth(tip[i],tip[i]+.41,t);
     if(!show)continue;
     g.save();g.globalAlpha*=show;
     pencil(g,story[i+1],211,y+2*(1-show),22,538,i===2?pine:ink);
     g.restore()
   }
   // Two stitches like the ones on the yellow canvas.
   for(let i=0;i<2;i++){
     const x=207+i*11;
     rect(x,465-i*2,4,23,'#d0aa7d');rect(x+2,467-i*2,3,16,'#962f22')
   }
   g.restore()
 }
 function show(g,d,n,now,touch,front,exit){
   const k=smooth(0,.531,now-turn),u=sin(k*PI),frontUp=back?k<.5:k>=.5;
   d.rect(0,0,960,540,'#1d140dca');
   g.save();g.translate(480+u*23,270-u*14);
   g.transform(max(.022,Math.abs(cos(k*PI))),.045*u,-.036*u,1+.026*u,0,0);
   g.translate(-480,-270);
   if(frontUp)front();
   else scene(g,n,now);
   if(u>0){g.fillStyle='rgba(73,37,15,'+(.3*u)+')';g.fillRect(169,14,621,510)}
   g.restore();
   if(k<1)return;
   const label=back?'사진으로':'도윤과 나';
   d.button(362,466,211,38,(touch?'':'R   ')+label+'  ›',()=>flip(now),true);
   if(back){
     d.button(592,466,172,38,(touch?'':'O   ')+'다시 보기',()=>replay(now));
     d.hit(194,83,573,202,()=>flip(now))
   }else{
     d.button(594,466,172,38,touch?'현장 기록으로':'Esc  현장 기록으로',exit);
     d.hit(188,66,584,332,()=>flip(now))
   }
 }
 function key(code,now){
   if(back&&code==='KeyO'){replay(now);return true}
   if(code==='KeyR'||back&&['Escape','KeyE','Enter','KeyF'].includes(code)){flip(now);return true}
   return false
 }
 function letter(g,d,n,now,touch,exit){
   const rise=1-smooth(0,.24,now-turn);
   d.rect(0,0,960,540,'#170d0bd6');
   g.save();g.translate(0,37*rise);g.globalAlpha*=1-.65*rise;
   scene(g,n,now);g.restore();
   d.button(360,466,211,38,(touch?'':'O   ')+'다시 보기',()=>replay(now));
   d.button(585,466,178,38,(touch?'':'Esc   ')+'편지로',exit,true);
   d.hit(194,83,573,202,()=>replay(now))
 }
 return {reset,show,key,open,replay,letter,get turned(){return back}}
}
