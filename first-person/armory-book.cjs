// The field notebook is a reference. Only the active merchant panel can
// take payment or change the hunter's loadout, including on delayed clicks.
function workshop(){
 const trading=(s,b)=>!!b&&b===s.market&&b!==s.book;
 const list=s=>Armory.guns.filter(gun=>gun.id!==4||Armory.owned(s,4));
 const count=(s,b)=>b.armory?list(s).length:Gear.all.length;
 function turn(s,b,rifles,index){
   if(rifles===b.armory&&index==null)return;
   if(!b.armory)b.partIndex=b.index;
   b.armory=rifles;
   select(b,index??(rifles?Armory.current(s):b.partIndex));
   MarshAudio.play('page')
 }
 // Keyboard input can change rows and confirm before the next paint.
 // Resolve against the current row, never a previous frame's button.
 function use(s,b){
   if(!trading(s,b))return;
   if(b.armory){
     const gun=list(s)[b.index];
     if(!Armory.reason(s,gun.id))b.notice=Armory.select(s,gun.id)
   }else{
     const item=Gear.all[b.index];
     if(!Gear.reason(s,item))b.notice=Gear.fit(s,item)
   }
 }
 function key(s,b,code){
   if(code==='ArrowUp'||code==='KeyW'||code==='ArrowDown'||code==='KeyS'){
     const step=code==='ArrowUp'||code==='KeyW'?-1:1,n=count(s,b);
     select(b,(b.index+n+step)%n)
   }
   else if(code==='KeyQ')turn(s,b,!b.armory);
   else if(code==='KeyA'||code==='ArrowLeft')turn(s,b,false);
   else if(code==='KeyD'||code==='ArrowRight')turn(s,b,true);
   else if((code==='Enter'||code==='KeyE')&&trading(s,b))use(s,b);
   else return false;
   return true
 }
 function footer(s,b,d){
   d.rule(100,458,341);
   if(!trading(s,b))d.shortcuts([['↑ ↓','선택'],['Q','목록 변경'],['Tab','다음 탭'],['N','닫기']])
 }
 function note(b,d){
   d.rule(517,403,344);
   d.text('남쪽 본부의 상인 태수',518,426,17,d.green);
   d.lines(b.armory?'태수의 상점에서 사냥총을 구입하거나 보유한 총으로 바꿀 수 있습니다.':
     '태수가 장비를 개량해 줍니다. 개량권이 있으면 골드보다 먼저 사용합니다.',518,451,340,15,20,d.dull)
 }

 // The same integer-pixel drawing appears at 1x in the index and 3x
 // on the opposite page. Wood grain and trim match the carried guns.
 const cards=[];
 function illustration(id){
   if(cards[id])return cards[id];
   const sheet=Object.assign(document.createElement('canvas'),{width:104,height:28});
   const g=sheet.getContext('2d');
   const [shade,wood,grain,ink,iron,steel,band,glint]=[
     ['#64352a','#a05a2e','#cc7a38','#252330','#394052','#93a0a3','#c88132','#ffd574'],
     ['#98643d','#e6b469','#f5d38b','#374449','#596e77','#e3e8ce','#879ca4','#fff3cd'],
     ['#24342b','#416145','#728654','#18262a','#25423d','#89977d','#d88648','#ffc17e'],
     ['#2e1820','#462327','#8b5033','#181522','#292332','#8b7973','#ecb34d','#ffe395'],
     ['#501d22','#a03629','#c35832','#161d31','#233655','#8097a6','#b1652e','#fdd38a']
   ][id];
   const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
   const rim=(x,y,w,h,c)=>{
     r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,c);r(x+1,y+1,w-2,1,glint)
   };
   const end=[93,96,98,101,95][id],tip=[64,67,70,73,65][id];
   // Barrel, front sight and checkered fore-end.
   r(41,12,end-41,4,ink);r(42,13,end-43,1,steel);
   r(end-4,10,2,2,ink);r(end-4,10,1,1,glint);
   if(id===3){
     rim(end-8,11,9,6,iron);
     for(let i=0;i<3;i++)r(end-6+i*2,13,1,2,ink)
   }else r(end-3,12,1,4,band);
   if(id===4){r(47,16,end-48,1,iron);r(48,17,end-49,1,ink)}
   r(38,15,tip-38,4,ink);r(39,16,tip-40,2,wood);
   r(41,16,tip-43,1,grain);r(tip-6,15,2,4,band);r(tip-6,15,2,1,glint);
   for(let x=47;x<tip-8;x+=3)r(x,17,1,1,shade);
   // Stepped cheek rest and heel, brass pins and a curved trigger guard.
   r(4,14,19,11,ink);r(3,15,3,11,ink);r(6,15,18,9,shade);
   for(let i=0;i<6;i++){
     r(7+3*i,15,4,10-i,ink);r(7+3*i,16,4,8-i,wood);
     r(7+3*i,16,3,1,grain);r(8+3*i,22-i,3,1,shade)
   }
   r(4,16,1,8,iron);r(7,15,2,10,band);r(7,15,2,2,glint);
   r(11,18,5,1,shade);r(14,19,6,1,grain);
   if(id===2||id===3){r(10,12,13,3,ink);r(11,13,11,2,shade);r(12,13,9,1,grain)}
   if(id===3||id===4){
     for(let i=-2;i<=2;i++)r(16+i,19-Math.abs(i),1,Math.abs(i)+1,band);
     r(16,19,1,2,glint)
   }
   r(23,15,12,5,ink);r(23,16,10,3,wood);
   r(25,18,6,5,ink);r(26,18,4,4,shade);r(27,18,1,3,grain);
   r(30,22,8,1,ink);r(38,19,1,3,ink);r(34,19,1,2,ink);r(35,21,1,1,ink);
   rim(29,12,16,7,iron);
   if(id===0)r(31,15,10,1,steel);
   else{
     // Three-pixel-high impressions of the actual receiver engravings.
     const crest=[
       ['.#..#.##.','..##.#..#','##..#....'],
       ['....#....','.#.#.#.#.','#.#...#.#'],
       ['#.#...#.#','.#..#..#.','#.#...#.#'],
       ['.#.....#.','#.#...#.#','...#.#...']
     ][id-1];
     crest.forEach((row,j)=>{
       for(let i=0;i<row.length;i++)if(row[i]==='#')r(35+i,14+j,1,1,j===1?band:glint)
     })
   }
   r(32,15,2,4,band);r(31,18,3,2,ink);
   if(id===2||id===3)rim(41,18,7,4,iron);
   // Rings, elevation turret and a cool glass highlight.
   for(const x of [32,45]){r(x,8,4,5,ink);r(x+1,9,2,3,band)}
   const bell=id===3?57:54;
   rim(26,5,bell-24,5,iron);rim(22,4,9,7,iron);
   rim(38,3,6,8,iron);r(38,2,6,2,ink);r(39,2,4,1,band);
   r(39,6,3,2,band);r(40,6,1,1,glint);
   rim(bell-4,4,6,7,iron);rim(bell-1,3,7,9,iron);
   r(bell+3,4,2,7,'#577c81');r(bell+3,5,2,2,'#b9e1d2');
   for(const x of [28,bell]){r(x,4,2,7,band);r(x,4,2,2,glint)}
   cards[id]=sheet;
   return sheet
 }
 function rifles(g,s,b,d){
   const {button,cut,text,rect,rule,green,ink,dull,red}=d,shop=trading(s,b);
   const guns=list(s),current=Armory.current(s),selected=guns[b.index];
   const id=selected.id,worn=id===current,mine=Armory.owned(s,id);
   const pitch=guns.length===5?48:60;
   g.save();g.imageSmoothingEnabled=false;
   guns.forEach((gun,i)=>{
     const y=138+i*pitch,mid=y+pitch/2,on=i===b.index,active=gun.id===current;
     const color=left(b,d,i,y,pitch-2);
     if(on)cut(104,mid-16,108,32,'#ead39e',3);
     g.drawImage(illustration(gun.id),106,mid-14);
     text(gun.name,221,mid,17,color,'left',135);
     const tag=active?'장착 중':Armory.owned(s,gun.id)?'보유':shop?MenuArt.coins(gun.price):'미보유';
     text(tag,434,mid,15,on?'#ffdd92':active?green:dull,'right',75)
   });
   rule(100,380,341);
   text('개량한 부품은 모든 사냥총에 적용됩니다.',271,398,15,dull,'center',339);
   [['rifle','총열'],['scope','견착대'],['optic','조준경']].forEach(([key,name],j)=>{
     const index=Gear.all.findIndex(it=>it.id===key);
     button(99+117*j,414,110,32,name+'  '+Gear.rank(s,key)+'/4',()=>turn(s,b,false,index))
   });
   footer(s,b,d);
   text(selected.name,517,68,21,green,'left',181);
   text(shop?MenuArt.coins(s.wallet.gold):worn?'장착 중':mine?'보유':'미보유',802,68,17,dull,'right',99);
   rule(516,91,345);
   // A brass-edged inset in the same parchment as the journal leaves.
   cut(517,104,344,94,'#995d30',5);cut(519,106,340,90,'#ffe4a7',4);
   cut(521,108,336,86,'#d4ac70',4);
   for(let j=0;j<8;j++)rect(525,115+j*10,328,1,'#76431920');
   for(const x of [526,848])for(const y of [113,183]){
     cut(x,y,5,5,'#906034',1);rect(x+1,y+1,2,2,'#ffe09a')
   }
   g.drawImage(illustration(id),533,109,312,84);
   g.restore();
   d.lines(selected.desc,519,216,340,15,20);
   cut(517,254,344,112,'#86522d21',4);
   text('정지 사격 기준',528,271,15,dull);
   text('장착 중',720,271,15,dull,'center');text('선택한 총',810,271,15,green,'center');
   rule(529,285,318);
   const actual=Armory.stats(s,current),preview=Armory.stats(s,id);
   const rows=[['spread','100 m 탄착 반경',' cm'],['range','유효 사거리',' m'],['zoom','최대 배율','배']];
   rows.forEach(([key,label,unit],j)=>{
     const y=302+j*24,a=actual[key],v=preview[key],gain=key==='spread'?a-v:v-a;
     text(label,528,y,15,ink);
     text(a+unit,720,y,16,dull,'center',79);
     text(v+unit,810,y,17,gain>0?green:gain<0?red:ink,'center',84)
   });
   text('탄착 반경이 작을수록 더 정확합니다.',689,380,14,dull,'center');
   if(!shop)return note(b,d);
   const err=Armory.reason(s,id);
   const tip=b.notice||err||(mine?'보유 중인 사냥총입니다.':'구매하면 바로 장착합니다.');
   const lines=MenuArt.wrap(g,tip,337,15);
   lines.forEach((line,i)=>text(line,689,406+(i-(lines.length-1)/2)*17,15,
     !b.notice&&!worn&&err?red:green,'center',337));
   const label=worn?'장착 중':mine?'장착하기':'구매 후 장착  ·  '+MenuArt.coins(selected.price);
   const fit=()=>{if(b.armory&&b.index===id)use(s,b)};
   button(517,427,343,41,label,fit,true,!!err)
 }
 function header(g,s,b,d){
   const hot=s.pointer.touch?'':'Q  ';
   const ranks=Gear.all.reduce((n,it)=>n+Gear.rank(s,it.id),0);
   const title=trading(s,b)?'장비 개량':'장비 기록';
   const gear=b.armory?hot+title:title+'  '+ranks+'/'+(4*Gear.all.length);
   const guns=b.armory?'사냥총  '+list(s).filter(it=>Armory.owned(s,it.id)).length+'/'+list(s).length:hot+'사냥총';
   d.button(99,94,181,31,gear,()=>turn(s,b,false),!b.armory);
   d.button(286,94,157,31,guns,()=>turn(s,b,true),b.armory);
   d.rule(100,132,341);
   if(b.armory)rifles(g,s,b,d);
   return b.armory
 }
 return {header,key,use,trading,footer,note}
}

module.exports=(file,s,patch,edit)=>{
 if(file==='fieldbook.js'){
   s=patch(s,'b.tab=tab;b.page=0;b.index=0;', 'b.tab=tab;b.armory=false;b.partIndex=b.page=b.index=0;');
   s=patch(s,'b.tab=n;b.index=b.page=b.form=0;','b.tab=n;b.armory=false;b.partIndex=b.index=b.page=b.form=0;');
   s=patch(s,'본부나 3단계 이상 쉼터에서 장비를 개량해 보세요.','남쪽 본부의 상인 태수가 장비를 개량해 줍니다.');
   return patch(s,"'장비를 선택하면 개량 효과가 나타납니다.'","b.armory?'총을 고르면 장착한 총과 비교할 수 있습니다.':'장비를 선택하면 개량 효과가 나타납니다.'")
 }
 if(file!=='fieldnotes.js')return s;
 s=patch(s,"}else if(key==='scope'){",`}else if(key==='scope'){
      pad(5,3,8,22,ink,leather);pad(13,7,8,16,ink,orange);
      r(7,5,2,18,gold);r(14,10,5,3,edge);r(14,17,5,3,edge);
      for(let i=0;i<4;i++)r(7,6+4*i,4,1,cream);
    }else if(key==='optic'){`);
 s=patch(s,'  function key(s,b,code,act){',`  const bench=(${workshop.toString()})();
  window.TraderGoods={
    draw(g,s,b,d){if(bench.trading(s,b))gear(g,s,b,d)},
    key(s,b,code){return bench.trading(s,b)&&bench.key(s,b,code)}
  };
  function key(s,b,code,act){
    if(b.tab===1)return bench.key(s,b,code);`);
 s=patch(s,'const n=b.tab===1?10:', 'const n=');
 s=edit(s,'    const value=Gear.all.reduce','    Gear.all.forEach((it,i)=>{','    if(bench.header(g,s,b,d))return;');
 s=patch(s,'const y=139+31*i,n=Gear.rank(s,it.id);','const y=137+29*i,n=Gear.rank(s,it.id);');
 s=patch(s,'const color=left(b,d,i,y,30),on=b.index===i;', 'const color=left(b,d,i,y,28),on=b.index===i;');
 s=edit(s,"    rule(100,458,341);d.shortcuts([['↑ ↓','선택'],['E','개량']", '    rule(516,91,345);',`    bench.footer(s,b,d);
    const shop=bench.trading(s,b),item=Gear.all[b.index],n=Gear.rank(s,item.id);
    text(shop?'작업대':'장비 기록',515,68,18,green);
    text((shop?MenuArt.coins(s.wallet.gold)+'  ·  ':'')+'개량권 '+c.vouchers+'장',802,68,16,dull,'right',197);`);
 s=patch(s,'lines(item.desc,519,233,341,16,21);',`if(['rifle','scope','optic'].includes(item.id)){
      const gun=Armory.guns[Armory.current(s)],a=Armory.stats(s,gun.id);
      text(gun.name+' · '+a.spread+' cm · '+a.range+' m · '+a.zoom+'배',519,219,15,green,'left',341);
      lines(item.desc,519,244,341,15,19);
    }else lines(item.desc,519,233,341,16,21);`);
 s=patch(s,'text(item.effect(n),847,313,',`text(!n&&['rifle','optic'].includes(item.id)?'추가 효과 없음':item.effect(n),847,313,`);
 s=patch(s,'    const message=b.notice||(n===4?',`    if(!shop)return bench.note(b,d);
    const price=Gear.cost(s,item),err=Gear.reason(s,item);
    const message=b.notice||(n===4?`);
 s=patch(s,"const doFit=()=>{if(!err)b.notice=Gear.fit(s,item)};",
   "const doFit=()=>{if(!b.armory&&b.index===item.index)bench.use(s,b)};");
 s=patch(s,'    action(doFit);','');
 return edit(s,"      ['본부에서 거래하기',","    ['식량과 수통',",`      ['가죽 판매','남쪽 본부의 태수에게 말을 걸고 가죽 판매를 선택하세요. 의뢰에 쓸 가죽은 따로 보관합니다.'],
      ['장비와 사냥총','태수의 상점에서 총을 사고 장비를 개량하세요. 수첩의 장비 탭에서는 성능을 비교할 수 있습니다.']]],`)
};
