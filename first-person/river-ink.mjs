const ink='#51321f',umber='#8e4a2c',teal='#28595b',red='#9f3924';
const outlines=[
 ['......o......','......lo.....','......gl.....','.....lgg.....','.....gggl....','....lgggl....','....glggl....','...glgggo....','...ogggl.....','...ggglo.....','...gggl......','...ogl.......','...oo........','..o..........','..o..........'],
 ['......o......','.....ogo.....','..o..glo..o..','..glgglgggl..','..lggglgggo..','...lgglggl...','oggggglgggllo','.lgggglggggl.','..lggglgggl..','...ooglgoo...','..o...l..go..','......o......','......o......','.......o.....','.......o.....']
];
function icon(g,x,y,maple,unit=1,rotation=0){
 const palette=maple?{o:'#913117',g:'#d65324',l:'#f99b33'}:{o:'#536121',g:'#8ca43c',l:'#ced068'};
 const mask=outlines[+maple];
 g.save();g.translate(x,y);g.rotate(rotation);g.scale(unit,unit);
 for(let j=0;j<mask.length;j++)for(let i=0;i<mask[j].length;i++){
   const c=palette[mask[j][i]];
   if(c){g.fillStyle=c;g.fillRect(i-6,j-7,1.154,1.116)}
 }
 g.restore()
}
const painter=g=>(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
function wash(g,x,y,w,h){
 const b=painter(g);
 b(x,y,w,h,'#f0d196');
 for(let i=0;i<w*h*.009;i++){
   const xx=(i*317+Math.floor(i*i*.47))%w;
   const yy=(i*149+Math.floor(i*i*.51))%h;
   b(x+xx,y+yy,1+(i*47)%4,1+i%2,i%3?'#70421517':'#fffbc834')
 }
}
export function raced(q){return q?.leafRace==='willow'||q?.leafRace==='maple'}
export function pageMark(g,q){
 if(!raced(q))return;
 const me=q.leafRace==='maple';
 const b=painter(g);
 g.save();g.translate(69,140);g.rotate(-.071);
 b(-36,-82,78,174,'#67361654');b(-38,-86,77,174,'#9d643b');
 wash(g,-37,-85,75,170);
 b(-31,-78,62,153,'#8c6133');b(-29,-76,58,150,'#65948b');
 for(let i=0;i<26;i++)b(-28+(i*11)%44,5*i-69,3+i%11,2,i%3?'#f9edb760':'#39696d95');
 for(const k of [-1,1])b(-14,81*k-5,31,7,'#bb8547');
 icon(g,me?9:-9,-34,me,3.18,.32);icon(g,me?-9:11,28,!me,3.18,-.21);
 g.restore()
}
const ease=(t,s,d)=>{const u=Math.min(1,Math.max(0,(t-s)/d));return u*u*(3-2*u)};
function river(g,me,time=0){
 const t=Math.max(0,time),drift=ease(t,0,4.94);
 const b=painter(g);
 g.save();g.translate(24,40);g.scale(3,3);
 g.beginPath();g.rect(0,0,124,92);g.clip();
 const sky=g.createLinearGradient(0,0,0,46);
 sky.addColorStop(0,'#eca564');sky.addColorStop(1,'#ffe292');
 b(0,0,124,48,sky);
 b(53,12,18,11,'#fffbbc');b(56,9,12,18,'#fffbbc');
 for(let k=0;k<3;k++)for(let i=0;i<124;i+=2){
    const h=Math.round(21+k*7+7*Math.sin(i*.085+k*1.77)+4*Math.cos(i*.174+2*k)+i%3);
    b(i,h,2,29,['#de955b','#ac7550','#766244'][k])
 }
 for(let i=0;i<26;i++){
    const x=i*7%125,y=19+(i*23)%18;
    b(x,y,1,28,'#70442c');
    for(let j=0;j<5;j++)b(x-j,y+3*j,2*j+1,5,i%2?'#745436':'#a66336')
 }
 b(0,41,124,58,'#477979');b(0,41,124,6,'#b4a261');
 for(let i=0;i<97;i++){
   const x=(i*71)%128+Math.round(2.65*Math.sin(t*1.132+i*.43)),y=(i*43)%53+44;
   b(x,y,6+(i*11)%18,i%3===0?1:2,i%2?'#92b49a':'#7eada0')
 }
 for(let i=0;i<29;i++)b(50+Math.round(Math.sin(i+t*1.24)*8),43+i*2,4+(i*3)%18,i%3?2:1,'#ffdb83');
 for(let side=0;side<2;side++){
    const x=side?105:0,X=side?95:0;
    b(X,42,31,8,'#573b22');b(x,44,23,11,'#9b7233');
    for(let i=0;i<9;i++)b(X+i*4,40+i%3,6,5,i%2?'#e39a41':'#d17b2c')
 }
 g.save();g.translate(21,46);g.scale(1.26,1.26);
 StoryFilm.player(g,0,0,1.7+t,{face:1,unarmed:true,seated:true});g.restore();
 g.save();g.translate(98,49);g.scale(1.13,1.13);
 const point=ease(t,1.17,.496)*(1-ease(t,2.763,.635));
 Doyun.draw(g,0,0,t+2.65,{face:-1,dir:1,point});g.restore();
 for(const x of [0,116])for(let j=0;j<6;j++){
   const a=x+2*j-j%3,y=36+(j*13)%19;
   g.save();g.translate(a,62);g.rotate(.068*Math.sin(t*1.54+j*.13+x));g.translate(-a,-62);
   b(a,y,1,28,'#b5863e');b(a-1,y,3,6,'#88452c');b(a-1,y,2,1,'#ffc25b');g.restore()
 }
 // The two onlookers stay by Doyun’s bank. Only the two chosen leaves drift.
 for(const k of [0,1,2,3]){
    const maple=k===3,cheer=k===1||k===2;
    const drop=cheer?1.93+(k-1)*.287:.426+(me===maple?0:.563);
    const y0=[me?61:52,61,73,me?52:60][k],x0=[58,91,101,me?39:30][k];
    const x=x0+Math.round(1.27*Math.sin(t*1.78+k*2.2)+(cheer?0:drift*9-6));
    const y=y0+Math.round(.75*Math.cos(t*2.59+k*4)+(cheer?0:drift*14-6));
    const lift=cheer?4*ease(t,drop-.285,.162)*(1-ease(t,drop-.126,.126)):11*(1-ease(t,drop-.391,.391));
    const pulse=ease(t,drop,.789);
    b(x-6,y+4,14,1,'#385e51');
    if(pulse>0&&pulse<1){
       g.save();g.globalAlpha=1-pulse;
       for(const d of [-1,1]){
         b(x-5,y+3+Math.round(d*pulse*4),11,1,'#fff6cb');
         b(x+Math.round(d*pulse*11),y+2,2,3,'#fff6cb')
       }
       g.restore()
    }
    icon(g,x,y-Math.round(lift),maple,cheer?.951:1.14,(cheer?.484:1.213)+.119*Math.sin(t*1.826+k*3.987)-lift*.108)
 }
 for(let i=0;i<13;i++){
    const x=i*11-3,y=84+i%5;
    b(x,y,12,11,'#9c603b');b(x+3,y-1,6,4,'#d69237')
 }
 g.restore()
}

function sheet(){
 const c=document.createElement('canvas');c.width=420;c.height=422;
 const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 wash(g,0,0,420,422);
 g.textBaseline='middle';g.textAlign='left';
 return g
}
function text(g,str,x,y,size,color=ink){
 g.fillStyle=color;g.font=MenuArt.font(size,'journal');g.fillText(str,x,y)
}
export function riverPaper(q,final){
 const left=sheet(),right=sheet(),back=sheet(),me=q.leafRace==='maple';
 let b=painter(left);
 b(20,36,380,284,'#7c4d34');b(22,38,376,280,'#fcedbe');
 river(left,me);
 text(left,'여울강 나뭇잎 경주',82,359,28,ink);
 b(82,384,258,2,'#a5693f');
 b=painter(right);
 text(right,'진 사람이 커피 사기',32,54,29,ink);
 b(32,80,352,2,'#9e6239');
 text(right,'나',32,117,24,teal);
 text(right,'“야, 버들잎이 왜 세 장이야?”',32,158,25);
 text(right,'도윤',32,211,24,red);
 text(right,'“쟤들은 응원하러 왔어.”',32,252,25);
 for(let i=0;i<30;i++)b(32+i*12,293,5,2,'#915a34');
 if(final){
   const lines=me?['내 잎을 먼저 놓고도','네 잎을 응원하게 되더라.']:['네 잎을 먼저 보냈어.','오늘은 내가 응원했어.'];
   lines.forEach((line,i)=>text(right,line,31,329+i*37,25,teal))
 }else{
   text(right,me?'오늘은 내 단풍잎부터.':'오늘은 네 버들잎부터.',30,344,25,teal)
 }
 for(const [g,x] of [[left,409],[right,0]]){
   const b=painter(g);
   b(x,0,11,422,'#7c461626');b(x+2,0,4,422,'#60351327')
 }
 icon(back,180,216,false,10,.8);icon(back,251,201,true,9,-.27);
 return [left.canvas,right.canvas,back.canvas,t=>river(left,me,t)]
}
