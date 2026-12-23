// This runs inside the first-person edition's storage boundary. Ordinary
// rifles reuse the campaign's gear inventory, leaving the keepsake separate.
module.exports=function armory(){
 const guns=[
   ['들판 사냥총',0,60,34,'습지에서 처음 손에 쥔 사냥총. 숨을 고르면 먼 표적도 노릴 수 있습니다.'],
   ['자작나무 소총',7200,68,24,'밝은 나뭇결과 은빛 장식이 특징입니다. 먼 물가에서 조준하기 한결 수월합니다.'],
   ['솔바람 소총',18600,78,15,'짙은 솔잎색 몸체에 구리 장식을 둘렀습니다. 먼 거리에서도 탄착이 고릅니다.'],
   ['흑단 정밀 소총',38400,86,8,'흑단에 금빛 무늬를 새겼습니다. 작은 표적까지 정밀하게 겨눌 수 있습니다.'],
   ['도윤의 엽총',0,65.625,12,'도윤이 남긴 붉은 나무 엽총입니다. 정밀하지만 다음 사격까지 더 오래 걸립니다.']
 ].map(([name,price,range,spread,desc],id)=>({id,name,price,range,spread,desc}));
 function owned(s,id){
   const f=s.frontier;
   return id===0||!s.tutorial&&!!(id===4?f?.story?.relics?.includes(Storyline.keepsakes[2]):
     guns[id]&&f?.gear?.includes('gun'+id))
 }
 function current(s){
   if(s.tutorial)return 0;
   const f=s.frontier,id=f?.profile?.gun;
   if(f?.story?.rifle)return 4;
   return id>0&&id<4&&owned(s,id)?id:0
 }
 const metres=(s,id=current(s))=>guns[id].range+4*Gear.rank(s,'rifle');
 const zoom=s=>6+Gear.rank(s,'glass')+1.5*Gear.rank(s,'optic');
 const spread=(s,id=current(s))=>guns[id].spread*(1-.1*Gear.rank(s,'rifle'));
 function stats(s,id=current(s)){
   return {range:Math.round(10*metres(s,id))/10,zoom:zoom(s),spread:Math.round(spread(s,id)*10)/10}
 }
 function nearby(s){
   const p=s.trader;
   return !!p&&!s.tutorial&&Math.hypot(s.hero.x-p.x,s.hero.y-p.y)<31
 }
 const counter=s=>!!s.market&&!s.book.opened&&nearby(s);
 function reason(s,id){
   if(!guns[id]||s.tutorial)return '탐험을 시작한 뒤 이용하세요.';
   if(id===4&&!owned(s,id))return '설산에서 도윤의 흔적을 더 찾아보세요.';
   if(current(s)===id)return '지금 장착하고 있습니다.';
   if(!counter(s))return '남쪽 본부의 상인 태수에게 말을 걸어 보세요.';
   return !owned(s,id)&&s.wallet.gold<guns[id].price?'골드가 부족합니다. 가죽을 팔거나 의뢰를 마치세요.':''
 }
 // The shop pauses the field clock. Save changes in the same input
 // event, before committing the price to the separate leather ledger.
 function commit(s,change){
   const f=s.frontier,profile={...f.profile},len=f.gear.length;
   const {gold}=s.wallet,{vouchers}=f,rifle=f.story?.rifle;
   change();
   Expedition.save(s);
   if(s.saveError){
     f.gear.length=len;f.profile=profile;f.vouchers=vouchers;
     if(f.story)f.story.rifle=rifle;
     s.range=Gear.range(s);s.wallet.gold=gold;
     return '저장 공간을 확인하세요. 거래를 취소했습니다.'
   }
   if(gold!==s.wallet.gold)s.meals.persist();
   return ''
 }
 function select(s,id){
   const error=reason(s,id);
   if(error)return error;
   const f=s.frontier,buy=!owned(s,id);
   const failed=commit(s,()=>{
     if(buy){
       s.wallet.gold-=guns[id].price;
       f.gear.push('gun'+id)
     }
     if(f.story)f.story.rifle=id===4;
     if(id!==4)f.profile.gun=id;
     s.range=Gear.range(s)
   });
   if(failed)return failed;
   MarshAudio.play(buy?'identify':'bolt');
   return guns[id].name+(buy?' 구매 및 장착':' 장착')
 }
 window.Armory={guns,owned,current,stats,metres,spread,zoom,reason,select,nearby,counter,commit}
}
