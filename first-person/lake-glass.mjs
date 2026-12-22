import {PI,abs,round,cos,sin,smooth,mix} from './land.mjs';

// The hunter can compare either drawing against the original woodcuts
// without choosing an answer. No test cursor is committed by the glass.
const ink='#4b2d1c',red='#8b3d29',paper='#e4c896',gold='#ffda88';
const sides=['북쪽 물자리','동쪽 물자리'];
const actions={open:-23,north:-24,east:-25,flip:-26,fold:-27};
export function magnifier(t=0,i=0){
 MarshAudio.play('page',-.08);
 return {place:i?1:0,ear:false,at:t,start:t}
}
function handle(a,cmd,t,close){
 if(['KeyF','KeyE','Escape','Enter','Space','Backspace',actions.fold].includes(cmd)){
   close();MarshAudio.play('page',.1);return
 }
 if(['ArrowUp','ArrowDown','KeyW','KeyS','Tab',actions.flip].includes(cmd)){
   a.prev=a.ear;a.ear=!a.ear;a.at=t;
   MarshAudio.play('page',-.249);return
 }
 const place=['ArrowLeft','KeyA','Digit1',actions.north].includes(cmd)?0:
     ['ArrowRight','KeyD','Digit2',actions.east].includes(cmd)?1:a.place;
 if(place===a.place)return;
 a.prev=a.ear;a.place=place;a.at=t;MarshAudio.play('oilWipe',.36)
}
export function notebookGlass(c){
 c.inspectPair=(m,cmd)=>{
   if(m.unfolded||!m.asking||m.node?.test!=='pair')return false;
   if(!m.glass){
     if(cmd!=='KeyF'&&cmd!==actions.open)return false;
     m.glass=magnifier(m.time,m.cursor);
   }else handle(m.glass,cmd,m.time,()=>{
     if(cmd!=='Escape')m.cursor=m.glass.place;
     m.glass=null
   });
   m.buttons=[];m.hot=-1;return true
 }
}
export function inspection(g,c,m,btn,study){
 if(!m.glass){
   if(c.sujinTracing?.offerPair?.(m)){
     btn(178,472,294,38,(c.pointer.touch?'':'F   ')+'돋보기로 살피기',actions.open);
     btn(488,472,294,38,(c.pointer.touch?'':'T   ')+'기름종이 겹쳐 보기',-8)
   }
   else if(!c.sujinTracing||c.sujinTracing.offerPair)btn(338,472,284,38,(c.pointer.touch?'':'F   ')+'도윤의 수첩과 대조',actions.open);
   return false
 }
 const hit=(x,y,w,h,id)=>{
   m.buttons.push({x,y,w,h,i:id});return m.hot===id
 };
 drawGlass(g,c,m.glass,m.time,hit,study,false);
 return true
}
export function shelfKey(lens,cmd,time,close){
 handle(lens,cmd==='KeyQ'?actions.fold:cmd,time,close)
}
function box(g,x,y,w,h,c,d=0){
 g.fillStyle=c;
 if(!d){g.fillRect(round(x),round(y),round(w),round(h));return}
 g.fillRect(x,y+d,w,h-2*d);
 for(let i=0;i<d;i+=2){
   const a=d-i;
   g.fillRect(x+a,y+i,w-a*2,2);g.fillRect(x+a,y+h-2-i,w-a*2,2)
 }
}
function line(g,x1,y1,x2,y2,w,c){
 const steps=Math.max(abs(x2-x1),abs(y2-y1));
 for(let i=0;i<=steps;i+=1)box(g,mix(x1,x2,i/steps),mix(y1,y2,i/steps),w,w,c)
}
function write(g,str,x,y,size=17,col=ink,w=342,face='journal'){
 g.font=MenuArt.font(size,face);g.fillStyle=col;
 g.textAlign='center';g.textBaseline='middle';
 g.fillText(str,round(x),round(y),w)
}
// A dry-point circle is present on *both* impressions. Their ink, not
// an answer key, tells the player whether the outer pad was printed.
function graphite(g,x,y,w,h,t,phase=0){
 for(let j=0;j<136*t;j++){
   const a=-2.4+j*.04613;
   if((j+phase)%14>8)continue;
   const k=1+.023*sin(3*a+.71)+.009*cos(a*8);
   const u=x+cos(a)*w*k,v=y+sin(a)*h*k;
   box(g,u,v,2,2,'#b4532e');
   if(j%5===2)box(g,u-1,v+1,2,2,'#a3432b81')
 }
}
function pageEdges(g,x,i){
 const spine=i?x-196:x+196;
 for(let j=0;j<17;j++){
   const y=70+20*j;
   for(let n=0;n<6;n++){
     const h=y+round(7*sin((j+n*3)*2.016));
     const u=x-190+round(385*((j*.71+n*.218)%1));
     box(g,u,h,2+n%3,1,'#8f4f2722')
   }
 }
 for(const h of [65,69,417])box(g,x-193,h,386,1,h===417?'#9f5e2f91':'#ffe7ae');
 for(let j=0;j<6;j++){
   const w=2+j;
   const u=spine+(i?1:-1)*(2+j*3);
   box(g,u,70,w,346,'#6d431616')
 }
 // A bookmark sewn into the same binding as the inner cover.
 if(!i){
   const u=x-156;
   box(g,u-1,410,29,40,'#421c1877',2);
   box(g,u,411,25,36,'#832e1c');
   box(g,u+2,411,21,34,'#af4425');
   for(let j=0;j<8;j++){
     box(g,u+j,447-j,25-j*2,1,'#612719');
     box(g,u+2+j,448-j,21-2*j,2,'#552b19')
   }
   box(g,u+4,414,1,27,'#d88846');box(g,u+20,414,1,27,'#d88846')
 }
}
function stamp(g,q,side,x,y,ear,k){
 g.save();
 g.beginPath();g.rect(x-k*11.6,y-k*11.4,k*23,k*22.5);g.clip();
 g.translate(round(x),round(y));g.scale(k,k);
 if(ear){
   g.translate(-10,1);
   StoryArt.comparison(g,{q},'pair',side,0)
 }else StoryArt.paw(g,q.lake===side?'moon':'plain',ink);
 g.restore()
}
function plate(g,q,left,place,ear,x,study,age){
 const top=94,s=left?(ear?'한솔의 목탄화':'도윤의 속표지'):sides[place];
 write(g,s,x,top,22,ink);
 box(g,x-172,116,344,78,'#ad793d');
 const data=q.studies?.[left?'falls':place?'lakeB':'lakeA'];
 const field=(!left||ear)&&data;
 g.save();g.beginPath();g.rect(x-171,117,342,76);g.clip();
 if(!field||!study(g,data,x-171,95,342,178))StoryUI.vignette(g,left?ear?2:0:4,x-171,117,0);
 if(left&&!ear){
   g.save();g.translate(x-63,195);g.scale(2.42,2.42);
   const call=smooth(.018,.316,age)*smooth(1.27,.988,age);
   const point=smooth(1.277,1.85,age)*.77;
   Doyun.draw(g,0,0,age,{dir:1,face:1,call,point});g.restore()
 }
 g.restore();
 const name=left?ear?(field?'구름 폭포에서 본 범':'솔바람 숲'):'황금 습지':place?'동쪽 관찰막':'북쪽 관찰막';
 g.save();g.font=MenuArt.font(14);
 const w=round(g.measureText(name).width)+20;
 box(g,x+164-w,166,w,22,'#271e17d9',2);
 write(g,name,x+164-w/2,177,14,'#ffe2ac',w-5);g.restore();
 stamp(g,q,left?q.lake:place,x-22,285,ear,7);
 // A small pencil circle marks what the old drawing told us to check.
 if(left){
   const cx=x-22+(ear?54:58),cy=285-(ear?54:19);
   for(let i=0;i<123;i++){
     const u=i*.054;
     box(g,cx+cos(u)*(30+.33*sin(u*5)),cy+sin(u)*(33-.66*cos(u*3)),3,2,'#a44831ba')
   }
   line(g,cx+27,cy+21,x+87,319,2,'#9f462c');
   write(g,ear?'왼쪽 귀':'오른쪽 앞발',x+105,336,15,red,121)
 }
}
function rim(g,x,y,r,col,delta=0){
 for(let i=-r;i<=r;i+=2){
   const w=round(Math.sqrt(Math.max(0,(r+.24)**2-i*i))*.5)*2;
   if(delta&&abs(i)<r-delta){
     const hole=round(Math.sqrt((r-delta)**2-i*i)*.5)*2;
     box(g,x-w,y+i,w-hole,2,col);box(g,x+hole,y+i,w-hole,2,col)
   }else box(g,x-w,y+i,2*w,2,col)
 }
}
function glass(g,q,a,x,t){
 const part=a.ear,k=7,u=x-22,v=285;
 const amount=smooth(0,.611,t-a.at),sweep=1-amount;
 const dx=part?7.52:8.02,dy=part?-6.95:-2.7;
 const initial=a.prev==null;
 const arc=sin(PI*sweep);
 const X=round(u+k*dx+(initial?56*sweep:45*arc));
 const Y=round(v+k*dy+(initial?49*sweep:k*((a.prev?-6.95:-2.7)-dy)*sweep)-23*arc);
 const redBrown='#4e2d1a';
 g.save();
 const angle=-.89+(initial?sweep:arc)*.38;
 g.translate(X,Y);g.rotate(angle);g.scale(1,.867);
 box(g,-12,62,24,94,'#582e1a',6);
 box(g,-9,64,18,90,'#a55426',5);
 box(g,-7,72,4,73,'#dc8b44');
 for(const p of [62,72,137,147]){
   box(g,-12,p,24,7,redBrown,2);box(g,-10,p,20,5,'#dea452',1);box(g,-6,p,13,2,'#ffe9a2')
 }
 g.restore();
 rim(g,X+4,Y+6,68,'#3b1e1460',12);
 rim(g,X,Y,68,'#4b2e14');
 rim(g,X,Y-2,65,'#e1a548');
 rim(g,X,Y-4,62,'#fbd380');
 rim(g,X,Y,61,'#986134');
 rim(g,X,Y,58,'#51351f');
 rim(g,X,Y,55,paper);
 g.save();g.beginPath();g.arc(X,Y,54,0,2*PI);g.clip();
 const lens=12/7;
 stamp(g,q,a.place,X+(u-X)*lens,Y+(v-Y)*lens,part,k*lens);
 box(g,X-55,Y-55,111,111,'#fff6c41e');
 const mark=smooth(.461,.901,t-a.at);
 if(mark)graphite(g,X+4,Y+1,part?28:38,part?35:48,mark);
 for(let j=0;j<34;j++){
   const h=34*sin(j*2.4),w=36*cos(j*2.4);
   box(g,X+w,Y+h,1,1,j%3?'#fff5bc44':'#63341622')
 }
 for(let i=0;i<17;i++){
   const ang=-2.67+i*.042;
   box(g,X+49*cos(ang),Y+49*sin(ang),4,4,'#fffed5b2')
 }
 g.restore()
}
function observation(q,a){
 if(a.place===q.lake)return a.ear?'왼쪽 귀에 반달 모양으로 파인 자리가 있다.':'오른쪽 앞발 바깥 자리가 비었다. 발가락은 셋.';
 return a.ear?'왼쪽 귀 끝이 둥글게 이어진다.':'가장 바깥쪽까지 발가락 넷이 찍혔다.'
}
export function drawGlass(g,c,a,t,hit,study,shelf){
 const q=c.tale.q,touch=c.pointer.touch,place=a.place;
 const elapsed=t-a.at,age=t-a.start;
 if(!a.recalled&&age>.235){
   a.recalled=true;
   if(!a.ear&&age<.55)MarshAudio.play('marginWhistle',-.28)
 }
 if(elapsed>.61&&a.tap!==a.at){
   a.tap=a.at;MarshAudio.play('sketchLine',.27);
 }
 g.save();g.imageSmoothingEnabled=false;
 box(g,0,0,960,540,'#130d0acb');
 write(g,shelf?'간직한 것들   ·   호숫가의 탁본 두 장':'두 장의 탁본   ·   '+(a.ear?'왼쪽 귀':'오른쪽 앞발'),480,28,19,gold,572);
 box(g,58,57,844,396,'#160e09',10);box(g,55,50,848,396,'#6c361b',10);
 box(g,57,52,844,390,'#a96635',8);box(g,61,56,836,382,'#552b19',6);
 for(const [i,x] of [271,689].entries()){
   box(g,x-200,72,400,358,'#ab713d',6);
   box(g,x-200,68,400,358,'#e5b772',6);
   box(g,x-200,64,400,358,paper,6);
   pageEdges(g,x,i);
   box(g,x-177,372,354,1,'#b88552');box(g,x-177,374,354,1,'#f3d7a1');
   plate(g,q,!i,place,a.ear,x,study,age);
   if(i)glass(g,q,a,x,t);
   const caption=i?(elapsed>.59?observation(q,a):'돋보기를 맞추는 중…'):
     a.ear?'“왼쪽 귀가 반달 모양으로 찢겨 있었어.”':'“'+Doyun.lines[1]+'”';
   write(g,caption,x,396,16,i?ink:red,360);
   const u=i?491:450;
   for(let j=0;j<5;j++)box(g,u+j*2,66,2,351,'#603419'+[12,17,25,33,41][i?4-j:j])
 }
 for(let y=85;y<=406;y+=45){
   for(const x of [455,505]){
     box(g,x-6,y-5,12,14,'#c78f53',4);box(g,x-4,y-4,8,11,'#553420',2)
   }
   box(g,453,y,54,9,'#402219',2);box(g,455,y-1,50,7,'#b56d38',2);
   box(g,457,y,46,2,'#fbdc91');box(g,466,y+3,27,2,'#804220')
 }
 const action=(x,w,key,word,lit=false)=>{
   const hot=hit(x,466,w,47,key);
   box(g,x,469,w,47,'#130b08',4);box(g,x,466,w,47,hot||lit?'#ffe69b':'#935f3c',4);
   box(g,x+2,468,w-4,43,hot||lit?'#efb970':'#32221a',4);
   write(g,word,x+w/2,490,17,hot||lit?ink:'#ffeac1',w-14)
 };
 action(60,174,actions.north,touch?'북쪽 물자리':'←  북쪽 물자리',place===0);
 action(241,174,actions.east,touch?'동쪽 물자리':'동쪽 물자리  →',place===1);
 action(434,210,actions.flip,(touch?'':'↑↓  ')+(a.ear?'앞발 보기':'왼쪽 귀 보기'));
 action(663,237,actions.fold,(touch?'':'E  ')+(shelf?'탁본으로 돌아가기':'돌아가서 답하기'));
 g.restore()
}
