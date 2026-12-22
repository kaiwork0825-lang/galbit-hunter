// Quantities in this pocket travel with the leather ledger, just like rice.
// Exposure, healing and fires belong to the current expedition.
export const fuel=3,life=180;
export const goods=[
 {key:'branches',name:'나뭇가지',unit:'개',source:'숲길 바닥에서 주워요.'},
 {key:'flint',name:'부싯돌',unit:'회',price:25,count:5,source:'본부 상인 태수에게 구입해요.',
  quote:'“비가 그치면 마른 가지를 찾아 봐요. 세 개면 몸을 녹이기에 충분해요.”'},
 {key:'chocolate',name:'초콜릿',unit:'개',price:16,count:1,food:8,benefit:'체온',effect:'heat',seconds:20,points:30,
  quote:'“밤에 고개를 넘을 거라면 한 조각 챙겨 가요. 속부터 따뜻해질 거예요.”'},
 {key:'candy',name:'꿀사탕',unit:'개',price:12,count:1,food:4,benefit:'체력',effect:'heal',seconds:20,points:20,
  quote:'“숲에서 걷다 지칠 때 하나씩 먹어요. 꿀은 벌목장에서 온 거예요.”'}
];
export const offer=goods.slice(1);
export const stock=(c,o)=>c.wallet.trail[o.key];
export const benefit=o=>o.effect?o.seconds+'초 동안 '+o.benefit+' +'+o.points:'모닥불 한 번에 1회 소모';
export const recipe='나뭇가지 '+fuel+'개  +  부싯돌 1회';
export function refusal(c,o){
 const {kit,health}=c.frontier;
 if(!o.food){
   const {branches,flint}=c.wallet.trail;
   if(branches<fuel)return '나뭇가지가 '+(fuel-branches)+'개 더 필요해요.';
   if(!flint)return '태수에게 부싯돌을 구입하세요.';
   if(c.threat?.alive&&!Threats.safe(c))return '안전한 곳에서 불을 피우세요.';
   return ''
 }
 if(!stock(c,o))return '태수에게 구입할 수 있어요.';
 if(kit[o.effect]>0)return '아직 '+o.benefit+'이 회복되고 있어요.';
 if(Math.round(c.meals.fullness)>=100)return '지금은 배가 불러요.';
 if(o.effect==='heat'&&c.warmth>=.9999)return '이미 몸이 따뜻해요.';
 if(o.effect==='heal'&&health>=100)return '체력이 충분해요.';
 return ''
}
