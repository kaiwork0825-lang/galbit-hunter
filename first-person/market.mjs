import {counter} from './trail-kit/counter.mjs';
import {sin,cos,hypot,min,max} from './land.mjs';

const ink='#462f22',green='#214d44',dull='#755239',red='#922f21',cream='#fff0bd';
const rows=4;
const contains=(a,p)=>p&&p.x>=a.x&&p.x<a.x+a.w&&p.y>=a.y&&p.y<a.y+a.h;

// One paused, local interaction. The ledger and the campaign keep their
// existing item IDs, hides, vouchers and money. No input reaches the field.
export function market(c,s,core){
 let hits=[],mouse;
 const sound=key=>MarshAudio.play(key);
 const supplies=counter(c,sound);
 const cost=a=>MenuArt.coins(Pelts.price(a));
 const bag=()=>c.wallet.items;
 function nearby(){
   if(!Armory.nearby(c)||c.lens||c.tracking||c.returning||c.approach||c.reading)return false;
   const x=c.trader.x-c.hero.x,z=c.trader.y-c.hero.y;
   return x*sin(s.yaw)-z*cos(s.yaw)>.46*hypot(x,z)
 }
 function open(){
   if(!nearby()||c.tale.modal||c.paused||c.book.opened||c.journey.panel||c.market)return;
   if(c.threat?.alive&&!Threats.safe(c)){core.hint('먼저 짐승의 추격을 벗어나세요.');return}
   core.clearInput();c.focus=0;c.hero.moving=c.hero.running=false;
   s.findUntil=0;mouse=null;hits=[];
   c.market={index:Armory.current(c),armory:true,partIndex:0,tab:1,form:0,notice:'',
     selling:!!(bag().length||core.stored()),row:0};
   sound('page')
 }
 function close(){
   hits=[];mouse=null;c.market=null;core.clearInput();sound('click')
 }
 function flip(){
   const b=c.market;
   b.selling=b.supplies||!b.selling;b.supplies=false;b.notice='';hits=[];sound('page')
 }
 function sell(i){
   if(!bag().length||!c.market?.selling||i>=bag().length)return;
   core.sell(i);
   c.market.row=min(c.market.row,max(0,bag().length-1));
   c.market.notice=c.receipt;hits=[]
 }
 function move(step){
   const b=c.market;
   b.row=min(max(0,b.row+step),max(0,bag().length-1));b.notice=''
 }
 function key(code){
   const b=c.market;
   if(!b)return;
   if(code==='Escape'||code==='KeyB')return close();
   if(code==='KeyF')return flip();
   hits=[];
   if(code==='KeyR')return supplies.open();
   if(b.supplies)return supplies.key(code);
   if(!b.selling)return TraderGoods.key(c,b,code);
   if(['ArrowRight','KeyD'].includes(code))move(rows);
   if(['ArrowLeft','KeyA'].includes(code))move(-rows);
   if(['ArrowDown','KeyS'].includes(code))move(1);
   if(['ArrowUp','KeyW'].includes(code))move(-1);
   if(code==='KeyE'||code==='Enter')sell(b.row)
 }
 function leather(b,d){
   const {button,text,rule,rect,cut,hit}=d,items=bag(),n=items.length;
   text('가죽 매입',515,68,20,green);
   text(MenuArt.coins(c.wallet.gold),802,68,17,ink,'right',200);
   rule(98,94,763);
   text(b.notice||'“가죽이 깨끗할수록 값을 더 쳐 드리지요.”',100,119,17,b.notice?green:dull,'left',542);
   const count=core.stored();
   if(count)button(661,104,200,32,'보관한 가죽 '+count+'장 찾기',()=>{
     const taken=core.collect();b.notice='보관한 가죽 '+taken+'장을 가져왔습니다.';b.row=0;sound('bag')
   });
   if(!n){
     cut(100,151,759,218,'#ac744028',5);
     for(const side of [-1,1])for(let i=0;i<14;i++){
       const w=[15,19,23,20,17,15,13,12,12,13,16,21,19,13][i];
       rect(480+(side<0?-w:0),188+i*4,w,4,'#71412a');
       rect(480+(side<0?-w+3:0),189+i*4,w-3,3,'#b5773b')
     }
     text('지금은 팔 가죽이 없습니다.',480,281,21,ink,'center',560);
     text('사냥한 동물 곁에서 무두질을 마치고 다시 들러 주세요.',480,320,16,dull,'center',700);
     button(315,410,330,47,'사냥총과 장비 둘러보기',flip,true);return
   }
   const start=Math.floor(b.row/rows)*rows;
   const labels=[['가죽  '+n+'장',119,'left'],['등급',410],['손상률',526],['매입가',665]];
   for(const [name,x,align] of labels)text(name,x,157,15,dull,align||'center');
   for(let j=0;j<rows;j++){
     const i=start+j,a=items[i],y=176+53*j;
     if(!a)continue;
     const hot=hit(99,y,627,47,()=>move(i-b.row));
     cut(99,y,762,47,i===b.row?'#285248':hot?'#ffe3a4':'#c7864936',3);
     const color=b.row===i?cream:ink;
     text(Quests.coats[a.coat]||c.species[a.kind].name,119,y+24,18,color,'left',250);
     text(Pelts.grade(a.damage),410,y+24,19,color,'center');
     text(a.damage+'%',526,y+24,17,color,'center');
     text(cost(a),665,y+24,18,color,'center',118);
     button(739,y+5,112,35,'판매',()=>sell(i))
   }
   rule(98,395,763);
   button(99,421,48,41,'‹',()=>move(-rows),false,!start);
   text((1+start/rows)+' / '+Math.ceil(n/rows),208,442,17,ink,'center');
   button(269,421,48,41,'›',()=>move(rows),false,start+rows>=n);
   const total=items.reduce((sum,it)=>sum+Pelts.price(it),0);
   button(515,421,345,42,'모두 판매  ·  '+MenuArt.coins(total),()=>sell(-1),true)
 }
 function draw(p,ui){
   const b=c.market,{g,rect,bevel:cut}=p;
   g.clearRect(0,0,960,540);ui.buttons.length=0;hits=[];
   rect(0,0,960,540,'#100f16a6');
   // A single trading counter framed in dark walnut, with copper studs.
   cut(68,28,824,490,'#160f15ca',10);cut(68,22,824,488,'#301c18',10);
   cut(71,25,818,482,'#85512e',9);cut(74,28,812,476,'#57301f',7);
   cut(82,35,796,460,'#ce9450',5);cut(85,38,790,454,'#f2d59a',4);
   const light=g.createLinearGradient(0,40,0,490);
   light.addColorStop(0,'#f9e8bd');light.addColorStop(.45,'#ebd19e');light.addColorStop(1,'#d7b581');
   rect(87,40,786,450,light);
   for(let i=0;i<48;i++)rect(87,42+i*9.4,786,1,'#ad7e4410');
   for(const x of [77,882])for(const y of [32,499]){
     p.diamond(x,y,5,'#381e1b');p.diamond(x,y-1,3,'#d9994c');rect(x-1,y-3,3,1,cream)
   }
   function text(label,x,y,size=16,color=ink,align='left',width=345){
     p.text(label,x,y,size,color,align,false,0,width)
   }
   function hit(x,y,w,h,run){
     const a={x,y,w,h,run};hits.push(a);return contains(a,mouse)
   }
   function button(x,y,w,h,label,run,on=false,off=false){
     const hot=!off&&hit(x,y,w,h,run);
     cut(x,y+2,w,h,on&&!off?'#11312d':'#945b32',3);
     cut(x,y,w,h,off?'#cfad78':on?hot?'#407962':green:hot?'#ffe4a2':'#e2a758',3);
     rect(x+3,y,w-6,1,on&&!off?'#6c9070':cream);
     text(label,x+w/2,y+h/2+1,16,off?dull:on?cream:ink,'center',w-10)
   }
   const rule=(x,y,w)=>{rect(x,y,w,1,'#855333ab');rect(x,y+1,w,1,'#ffedbe99')};
   function lines(str,x,y,width,n=16,step=21,col=ink){
     for(const line of MenuArt.wrap(g,str,width,n,'ui')){text(line,x,y,n,col,'left',width);y+=step}
     return y
   }
   const d={text,cut,rect,rule,hit,button,lines,cream,green,dull,red,ink};
   cut(99,45,46,42,green,4);window.drawMerchant(g,122,67,1.34);
   text('상인 태수',158,67,21,green);
   button(268,49,109,36,b.supplies?'가죽 판매':b.selling?'무기 · 개조':'가죽 판매',flip,true);
   button(384,49,82,36,b.supplies?'돌아가기':ui.touch?'보급품':'R  보급',supplies.open,b.supplies);
   button(826,49,35,34,'×',close);
   if(b.supplies)supplies.draw(g,b,d);
   else if(b.selling)leather(b,d);
   else{
     rect(479,56,1,417,'#99653388');rect(480,56,1,417,'#ffefbd99');
     TraderGoods.draw(g,c,b,d)
   }
   if(!ui.touch)text(b.supplies?'↑ ↓  선택    E  구입    R  이전    Esc  닫기':b.selling?'↑ ↓  선택    E  한 장 판매    F  무기    Esc  닫기':'↑ ↓  선택    E  결정    Q  전환    F  판매    Esc  닫기',
     271,476,13,dull,'center',344)
 }
 function hover(point){mouse=point;return hits.some(a=>contains(a,point))}
 function click(point){
   const a=hits.find(q=>contains(q,point));
   if(a){hits=[];a.run()}
 }
 return {nearby,open,key,draw,click,hover}
}
