import {offer,stock,recipe,benefit,life} from './catalog.mjs';
import {stamp} from './sprites.mjs';

export function counter(c,sound){
 function open(){
   const b=c.market;
   b.supplies=!b.supplies;
   b.item??=0;b.notice='';sound('page')
 }
 function select(index){
   const b=c.market;
   b.item=(index+offer.length)%offer.length;b.notice='';sound('tick')
 }
 function buy(){
   const b=c.market;
   if(!b?.supplies)return;
   const o=offer[b.item];
   if(c.wallet.gold<o.price){
     b.notice=MenuArt.coins(o.price-c.wallet.gold)+'가 더 필요해요.';sound('click');return
   }
   if(stock(c,o)+o.count>99999){b.notice='배낭에 더 넣을 수 없어요.';return}
   c.wallet.gold-=o.price;c.wallet.trail[o.key]+=o.count;
   c.meals.persist();
   b.notice=o.name+' '+o.count+o.unit+(o.food?'':'분')+' 구입   ·   배낭에 '+stock(c,o)+o.unit;
   sound('bag')
 }
 function key(code){
   const k=c.market.item;
   if(['ArrowLeft','KeyA','ArrowUp','KeyW'].includes(code))select(k-1);
   if(['ArrowRight','KeyD','ArrowDown','KeyS'].includes(code))select(k+1);
   if(code==='KeyE'||code==='Enter')buy()
 }
 function draw(g,b,d){
   const {text,cut,rect,rule,hit,button,cream,green,dull,red,ink}=d;
   const o=offer[b.item],canBuy=c.wallet.gold>=o.price;
   text('야영 보급품',515,68,20,green);
   text(MenuArt.coins(c.wallet.gold),802,68,17,ink,'right',200);
   rule(98,94,763);
   text(o.quote,102,119,16,dull,'left',749);
   for(const [i,item] of offer.entries()){
     const x=100,y=148+i*90,on=i===b.item;
     const hot=hit(x,y,361,81,()=>select(i));
     cut(x,y+2,361,81,on?'#143931':'#9c6c3952',4);
     cut(x,y,361,81,on?green:hot?'#ffedba':'#d9ab72',4);
     cut(x+8,y+7,75,67,on?'#123630':'#7e4a2c',4);
     stamp(g,item.key,x+45,y+40);
     text(item.name,x+99,y+25,20,on?cream:ink);
     text(item.food?'1개':'5회분',x+207,y+26,15,on?'#bae4c2':dull);
     text(MenuArt.coins(item.price),x+344,y+25,17,on?'#ffdb7d':ink,'right',92);
     text(benefit(item),x+99,y+56,15,on?'#c9e7ce':dull)
   }
   rect(479,148,1,304,'#99653388');rect(480,148,1,304,'#ffefbd99');
   const cx=681;
   cut(619,145,125,103,'#bc8a4f66',6);
   stamp(g,o.key,cx,196,5);
   text(o.name,cx,276,24,green,'center');
   text(benefit(o),cx,306,17,ink,'center');
   text(o.food?'포만 +'+o.food+'   ·   같은 간식은 회복 후에':recipe+'   ·   '+life/60+'분',cx,332,15,dull,'center');
   rule(510,352,343);
   text('배낭에 '+stock(c,o)+o.unit,512,376,16,ink);
   text('구입 후 '+(stock(c,o)+o.count)+o.unit,852,376,16,green,'right',163);
   button(509,401,345,46,(o.food?'1개':'5회분')+' 구입   ·   '+MenuArt.coins(o.price),buy,true,!canBuy);
   text(b.notice||(!canBuy?'잔액이 부족해요.':'배낭의 야영 칸에서 사용합니다.'),cx,469,15,
     !canBuy&&!b.notice||b.notice?.includes('필요')?red:green,'center',355);
   text('나뭇가지는 숲길 바닥에서 주워요.',280,440,15,dull,'center')
 }
 return {open,draw,key}
}
