const assert=require('node:assert/strict');

module.exports=async function armoryCheck({ev,key,step,page}){
 for(const k of ['Enter','Enter','k'])await key(k);
 const budget=await ev(()=>{
   const {c,step}=review,o=c.journey.camps[0];
   Object.assign(c.hero,{x:o.x,y:o.y+28});
   Object.assign(o,{built:true,level:3});
   c.wallet.gold=Armory.guns.reduce((sum,g)=>sum+g.price,0);
   step(.15);return c.wallet.gold
 });
 for(const k of ['n','Tab'])await key(k);
 await step(.04);
 assert(await ev(()=>review.c.book.opened&&review.c.book.tab===1&&!review.c.book.armory),'equipment index');
 // Try both confirmation keys in the notebook with enough gold to buy
 // every item. Even a built storage camp must only let us compare.
 for(const k of ['Enter','q','ArrowDown','e'])await key(k);
 await step(.04);
 assert(await ev(gold=>{
   const {c}=review,optic=Gear.all.find(item=>item.id==='optic');
   Armory.select(c,1);Gear.fit(c,optic);
   return c.book.opened&&c.book.armory&&c.book.index===1&&!c.market&&c.wallet.gold===gold&&
     !Armory.owned(c,1)&&!Gear.rank(c,'glass')&&!Gear.rank(c,'optic')
 },budget),'read-only notebook and camp');
 await key('Escape');await step(.05);
 await key('b');await step(.04);
 assert(await ev(()=>review.s.findUntil>review.s.time&&review.ui.playing&&!review.c.market),'B only locates the stall');
 assert(await ev(()=>{
   const {c}=review,a=c.trader,b=c.camp,x=b.x/8,z=b.y/8;
   return a.x<b.x-34&&Math.hypot((a.x-b.x)/8-2.25,(a.y-b.y)/8+.49)>8&&
     !c.collider(x+3.05,z+1.18)&&!c.collider(a.x/8,a.y/8+2.5)
 }),'shop west of tent, hearth and approach clear');
 await ev(()=>{
   const {c,s,step}=review;
   Object.assign(c.hero,{x:c.trader.x,y:c.trader.y+20});
   Object.assign(s,{yaw:0,pitch:-.09});
   c.wallet.gold=0;c.wallet.items=[{kind:'deer',damage:4}];step(.18)
 });
 await key('e');await step(.04);
 assert(await ev(()=>review.c.market?.selling&&!review.s.findUntil),'show pelts on arrival');
 await key('e');await step(.04);
 assert(await ev(()=>{
   const bag=JSON.parse(localStorage.getItem('fp.goldmarsh.leather.1'));
   return !review.c.wallet.items.length&&review.c.wallet.gold===240&&!bag.items.length&&bag.gold===240
 }),'sell one S-grade pelt at the original price');
 await key('f');await step(.04);
 assert(await ev(()=>review.c.market?.selling===false&&!review.c.book.opened),'switch to the arms counter');
 await key('Escape');await step(.05);
 const expected=await ev(()=>{
   const {c,s,game,step,ui}=review,A=Armory;
   const check=(ok,why)=>{if(!ok)throw Error('armory: '+why)};
   const select=id=>A.select(c,id),stats=()=>A.stats(c,A.current(c));
   const fit=id=>Gear.fit(c,Gear.all.find(item=>item.id===id));
   const visit=()=>{
     game.act('KeyE');step(.04);
     check(c.market?.armory&&c.market.tab===1&&c.market.index===A.current(c)&&!c.book.opened,'physical merchant')
   };
   check(ui.playing&&c.trader?.name==='태수','merchant present');
   const offers=A.guns.filter(g=>g.id>0&&g.id<4);
   check(A.current(c)===0&&A.owned(c,0)&&offers.map(g=>g.price).join()==='7200,18600,38400','catalogue');
   const birch=offers[0].price;
   check(offers.every(({id})=>A.stats(c,id).spread<A.stats(c,id-1).spread),'progressively tighter groups');
   function denied(id,gold){
     c.wallet.gold=gold;
     check(A.reason(c,id)&&select(id)&&!A.owned(c,id)&&A.current(c)===0&&c.wallet.gold===gold,'denied purchase '+id)
   }
   denied(1,birch);fit('optic');
   check(!Gear.rank(c,'optic')&&c.wallet.gold===birch,'standing nearby without speaking');
   visit();
   // A stale confirmation cannot pay once the character has moved away.
   c.hero.y+=64;denied(1,birch);fit('optic');
   check(!Gear.rank(c,'optic')&&c.wallet.gold===birch,'out of reach');
   c.hero.y-=64;denied(4,offers.at(-1).price);
   for(const {id,price} of offers){
     denied(id,price-1);
     c.wallet.gold=price;
     check(!A.reason(c,id),'exact price accepted '+id)
   }
   const put=Storage.prototype.setItem;
   try{
     Storage.prototype.setItem=function(key,value){
       if(key==='fp.goldmarsh.expedition.v1')throw new DOMException('Storage full','QuotaExceededError');
       return put.call(this,key,value)
     };
     c.wallet.gold=birch;
     check(select(1).includes('취소')&&fit('optic').includes('취소')&&!A.owned(c,1)&&
       !Gear.rank(c,'optic')&&c.wallet.gold===birch,'rollback failed equipment saves')
   }finally{Storage.prototype.setItem=put}
   let balance=c.wallet.gold=offers.reduce((n,g)=>n+g.price,140);
   const groups=[s.cone];
   for(const {id,price} of offers){
     check(!A.reason(c,id)&&select(id)&&A.owned(c,id)&&A.current(c)===id,'buy and equip '+id);
     check(Expedition.read()?.frontier.profile.gun===id,'ownership saved before next frame');
     balance-=price;select(id);
     check(c.wallet.gold===balance&&c.range===8*stats().range,'single charge and effective range '+id);
     check(JSON.parse(localStorage.getItem('fp.goldmarsh.leather.1')).gold===balance,'wallet persisted');
     // The carried gun updates on the first live frame after leaving.
     c.market=null;step(.15);
     check(s.rifleId===id&&s.cone<groups.at(-1)&&Math.abs(s.cone*10000-stats().spread)<.1,'actual grouping '+id);
     groups.push(s.cone);visit()
   }
   const initial=stats();fit('optic');
   check(Expedition.read()?.frontier.profile.optic===1,'scope saved before next frame');
   check(c.wallet.gold===70&&stats().zoom===initial.zoom+1.5,'scope tier');
   fit('rifle');
   check(!c.wallet.gold&&stats().range===initial.range+4&&stats().spread<initial.spread,'barrel tier');
   select(0);check(A.current(c)===0,'switch to starter');
   select(1);check(A.current(c)===1&&c.wallet.gold===0,'switch with empty wallet');
   return stats()
 });
 await key('Escape');await step(.1);
 assert(await ev(()=>!review.c.market&&review.ui.playing),'leave trader without pause');
 await ev(zoom=>{
   const {game,s,step}=review;
   game.act('aim');
   for(let i=0;i<20;i++)game.act('closer');
   step(1.2);
   if(s.aim!==1||s.lens!==zoom||Math.abs(s.zoom-s.lens)>.001)throw Error('actual scope zoom limit');
   const relaxed=s.cone;
   step(1.2,{x:0,z:0,shift:true});
   if(!(s.cone<.4*relaxed&&s.optic===1&&s.barrel===1))throw Error('steady breathing and fitted parts');
   game.lower();step(.5)
 },expected.zoom);
 const resume=async()=>{
   const seed=await ev(()=>review.c.runSeed);
   await page.reload();
   assert.deepEqual(await ev(()=>{
     const {c}=review;
     return [c.resuming,c.runSeed,!!c.tutorial,!!Expedition.read()]
   }),[true,seed,false,true],'same expedition loaded on restart');
   await key('Enter');await step(.12)
 };
 await resume();
 assert.deepEqual(await ev(()=>{
   const {c}=review,A=Armory;
   return [A.current(c),[0,1,2,3,4].map(id=>A.owned(c,id)),c.wallet.gold,Gear.rank(c,'optic'),A.stats(c,1)]
 }),[1,[true,true,true,true,false],0,1,expected],'restore owned guns, selection and equipment');
 // Recreate the journal of a player who found Doyun's gun before the shop existed.
 await ev(()=>{
   // Change the live state before pagehide writes its final checkpoint.
   const f=review.c.frontier;
   delete f.profile.gun;delete f.profile.optic;
   f.gear=f.gear.filter(id=>!/^gun[123]$/.test(id)&&id!=='optic');
   Object.assign(f.story,{chapter:6,index:0,rifle:true,read:['cabin'],relics:[Storyline.keepsakes[2]]});
   Expedition.save(review.c)
 });
 await resume();
 assert(await ev(()=>{
   const {c}=review,A=Armory;
   return c.tale.special&&A.current(c)===4&&A.owned(c,4)&&A.owned(c,0)&&!A.owned(c,1)&&
     !Gear.rank(c,'optic')&&localStorage.getItem('goldmarsh.expedition.v1')==='2D preserved'
 }),'legacy story rifle');
 console.log('수첩은 열람 전용 · 태수에게 총기 구입과 교체 · 사격 정밀도 · 조준경과 총열 · 장비 저장과 도윤의 엽총 복원')
};
