// Satchel, quick-use wheel and cooking on the same 960 × 540 HUD grid.
(() => {
  'use strict';
  const {sin,cos,min,max,round:R,abs,PI}=Math;
  const cream='#fff1cf',gold='#ffcb60',mint='#b9e3ab',aqua='#9edfde',ink='#311e18',red='#ff9c76';
  const clamp=(v,a,b)=>max(a,min(b,v));
  const {order,foods}=Supplies;
  const art=CampArt.icon;
  function create(g,s,d){
    const {word,rect,cut,plate,icon,key}=d;
    const regions=[];
    const reset=()=>{regions.length=0};
    const hit=(x,y)=>regions.find(r=>x>=r.x&&y>=r.y&&x<r.x+r.w&&y<r.y+r.h)?.id||'';
    function area(id,x,y,w,h){
      regions.push({id,x,y,w,h});
      return s.meals.hot===id;
    }
    function tag(id,x,y,w,h,text,primary=false,button=''){
      const hot=area(id,x,y,w,h);
      const high=primary||hot;
      cut(x,y+2,w,h,'#20141198',4);
      cut(x,y,w,h,high?'#ffc960':'#976740',4);
      cut(x+1,y+1,w-2,h-2,high?hot?'#ffe594':'#f9b742':'#543628',3);
      rect(x+4,y+1,w-8,1,high?'#ffeead':'#c79d71');
      rect(x+3,y+h-4,w-6,3,high?'#a25822':'#33211b');
      const shift=button&&!s.pointer.touch;
      if(shift)key(x+9,y+h/2+1,button);
      const textX=R(x+w/2+(shift?13:0));
      word(text,textX,y+h/2,16,high?ink:cream,'center',high?0:1);
    }
    function gauge(x,y,w,p,color){
      cut(x,y,w,10,'#211716',2);
      rect(x+2,y+2,w-4,6,'#675145');
      const fill=R((w-4)*clamp(p/100,0,1));
      rect(x+2,y+2,fill,6,color);
      rect(x+2,y+2,fill,1,'#feffe490');
      for(let i=1;i<5;i++)rect(x+1+R((w-3)*i/5),y+2,1,6,'#3620138f');
    }
    function vitals(x,y,width){
      const m=s.meals;
      const half=width/2;
      for(let i=0;i<2;i++){
        const a=x+half*i,v=i?m.hydration:m.fullness,warn=v<=20;
        const c=warn?red:i?aqua:gold;
        art(g,i?'drop':'roast',a+17,y+19,1.35);
        word(warn?i?'목마름':'허기짐':i?'수분':'포만',a+34,y+11,14,c,'left',1);
        word(String(R(v)),a+half-9,y+11,15,c,'right',1);
        gauge(a+33,y+22,half-41,v,c);
      }
      rect(x+half,y+5,1,29,'#e2bf8260');
    }
    function field(){
      const m=s.meals,t=s.tutorial;
      if(!m.available||m.modal||m.action&&t?.result)return;
      const x=706,y=428,w=238;
      const focus=t?Tutorial.instruction(s).key:'';
      const atWater=m.source&&(!t||t.ate&&!t.filled);
      const waterY=y-46;
      g.save();
      if((s.hero.x-s.cam.x)*2>x-15&&(s.hero.y-s.cam.y)*2>y-14&&!m.hot)g.globalAlpha=.49;
      cut(x,y,w,96,'#291b17eb',5);
      rect(x+7,y,w-14,1,'#d9ab76ad');
      vitals(x+4,y+4,w-8);
      const actions=[['pack','pack','I','배낭'],['grill','fire','G','굽기'],['wheel','berry','Alt','바로 먹기']];
      for(let i=0;i<actions.length;i++){
        const [id,item,label,text]=actions[i],xx=x+6+i*76;
        const hot=area(id,xx,y+44,74,46);
        const lit=hot||focus===label;
        cut(xx,y+44,74,46,lit?'#ffd567':'#755337',3);
        cut(xx+1,y+45,72,44,lit?'#81512c':'#432d22',3);
        art(g,item,xx+(s.pointer.touch?37:23),y+57,1.12);
        if(!s.pointer.touch)word(label,xx+52,y+58,15,lit?gold:cream,'center',1);
        word(text,xx+37,y+79,text.length>4?13:14,lit?gold:cream,'center',1);
        if(i===1&&m.stock.raw){
          cut(xx+3,y+44,17,15,'#9c4326',3);
          word(String(min(99,m.stock.raw)),xx+12,y+52,12,'#ffedb1','center',1);
        }
      }
      if(atWater&&!m.action){
        const active=m.stock.water<m.capacity;
        tag('drink',x,waterY,114,39,'마시기',focus==='F','F');
        tag('fill',x+120,waterY,118,39,active?'채우기':'가득 참',focus==='T','T');
      }
      g.restore();
      if(m.action){
        const a=m.action;
        const yy=376,water=a.type==='fill'||a.type==='drink',amount=a.type==='fill'?m.stock.water:a.amount;
        const text=a.type==='bandage'?'붕대 감는 중':a.type==='fill'?'수통 채우기':a.type==='drink'?a.location+'에서 마시기':a.type==='eat'?'먹는 중':'물 마시는 중';
        cut(x,yy,w,45,'#281b16ea',4);
        if(a.type==='bandage'){
          cut(x+10,yy+9,23,23,'#e2c79f',4);rect(x+19,yy+13,5,15,'#893e2a');rect(x+14,yy+18,15,5,'#893e2a');
        }else art(g,a.key,x+22,yy+20,1.55);
        word(text,x+44,yy+17,15,cream,'left');
        if(water)word(R(amount)+' mL',x+w-10,yy+17,15,aqua,'right');
        gauge(x+42,yy+28,w-53,a.type==='fill'?amount/10:a.type==='drink'?m.hydration:100*a.time/a.duration,water?aqua:gold);
      }else if(m.noticeTime>0&&!t){
        const str=m.notice;
        g.font='16px Neo,monospace';
        const width=R(g.measureText(str).width)+30,yy=atWater?359:402;
        cut(944-width,yy-16,width,32,'#251911ed',4);
        word(str,929,yy,16,cream,'right');
      }
    }
    function sparkle(x,y,size,c){
      rect(x-size,y,2*size+1,1,c);rect(x,y-size,1,2*size+1,c);
      rect(x-1,y-1,3,3,c);
    }
    function kitchen(){
      const m=s.meals,c=m.cook,v=CampArt.view(s);
      const footY=R((R(s.hero.y)+v.dy-s.cam.y-v.y)*v.z*2);
      const px=R((R(s.hero.x)+v.dx-s.cam.x-v.x)*v.z*2);
      const top=min(437,max(389,footY+36));
      if(c.stage==='close'||c.stage==='setup')return;
      const done=c.stage==='result',win=c.outcome==='roast',late=c.outcome==='char';
      const ready=m.ready,song=c.stage==='song';
      if(done&&c.time>.13){
        const u=clamp((c.time-.13)*5,0,1);
        const opposite=px>554?-1:1;
        const w=win?152:late?163:205;
        const x=clamp(px+opposite*188,w/2+12,948-w/2);
        const y=R(clamp(footY-(win?151:176),105,238)-6*u+sin(c.time*4)*2);
        g.save();g.globalAlpha=u;
        cut(x-w/2-3,y-26,w+6,58,'#301c1896',8);
        cut(x-w/2-3,y-28,w+6,56,ink,8);
        cut(x-w/2,y-25,w,50,win?'#fff1bc':'#edd4ae',6);
        for(let j=0;j<17;j++){
          const dx=x-opposite*(w*.29+j);
          rect(dx-9+j*.5,y+23+j,19-j,2,ink);
          if(j<12)rect(dx-6+j*.5,y+21+j,13-j,2,win?'#fff1bc':'#edd4ae');
        }
        word(win?'잘익었다!':late?'타 버렸어…':'아직 덜 익었어',x,y,win?26:21,ink,'center',0);
        if(win){
          sparkle(x+w/2+5,y-23,6,gold);sparkle(x-w/2-2,y+17,4,'#fff1ba');
        }
        g.restore();
      }
      const y=top;
      const height=top>415?87:103;
      plate(276,y,408,height,false,true);
      if(done){
        const item=win?'roast':late?'char':'raw';
        art(g,item,309,y+29,2);
        word(win?'잘 익은 고기 +1':late?'탄 고기 +1':'생고기 그대로',340,y+28,19,win?gold:late?red:cream,'left');
        word(win||late?'배낭에 보관':'다시 구울 수 있어요',659,y+28,15,cream,'right');
        if(c.time>.8){
          const by=y+height-45;
          if(win&&!s.tutorial){
            tag('grill',297,by,174,34,'보관하고 접기',false,'G');
            tag('eatNow',480,by,182,34,'바로 먹기',true,'E');
          }else{
            const retry=!win&&m.stock.raw;
            tag('grill',360,by,240,34,retry?'다시 굽기':'장비 접기',true,'G');
          }
        }
        return;
      }
      const by=y+height-48;
      if(!song){
        art(g,'fire',303,y+25,1.75);
        word(m.stock.raw?'노래가 끝날 때 한 번 더 눌러 꺼내세요.':'생고기가 없어요. 무두질할 때 얻을 수 있어요.',329,y+25,16,cream,'left');
        tag('grill',363,by,234,37,m.stock.raw?'굽기 시작':'장비 접기',true,'G');
      }else{
        const tick=c.time/Supplies.beat;
        const yy=y+(height===103?29:21);
        // The same beat index drives the sound and the row of musical notes.
        for(let i=0;i<16;i++){
          const x=303+i*20,on=i<=c.beat,h=R(3*sin(i*1.7));
          const col=on?ready?mint:gold:'#856b54';
          const n=i===15?yy:yy+h-R(max(0,1-abs(i-tick))*4);
          cut(x,n,9,6,col,2);rect(x+7,n-11,2,14,col);
          if(i%4===0)rect(x+7,n-11,6,3,col);
        }
        for(let j=-7;j<=7;j++)rect(639+abs(j),yy+j,15-2*abs(j),1,ready?gold:'#b4895a');
        if(ready)sparkle(646,yy,5,'#fffdca');
        tag('grill',303,by,354,38,ready?'지금 꺼내기!':'끝음에 맞춰 고기 꺼내기',ready,'G');
      }
    }
    function buckle(x,y){
      cut(x-13,y-25,26,53,'#48261d',4);
      rect(x-10,y-25,20,47,'#a75c2d');rect(x-8,y-24,3,47,'#d28644');
      for(let j=-14;j<22;j+=10)rect(x-1,y+j,3,3,'#4b2519');
      cut(x-15,y-7,30,21,'#532d1d',4);cut(x-13,y-6,26,17,'#edac48',3);
      rect(x-10,y-4,21,2,'#ffe889');rect(x-8,y-1,16,8,'#8f472a');
      rect(x-1,y-3,3,11,'#ffde72');rect(x+1,y-1,1,8,'#925221');
    }
    function stitched(x,y,w,h,stitch){
      for(let i=x+6;i<x+w-8;i+=9){
        rect(i,y,5,2,stitch);rect(i,y+h-2,5,2,stitch);
      }
      for(let j=y+6;j<y+h-5;j+=9){
        rect(x,j,2,5,stitch);rect(x+w-2,j,2,5,stitch);
      }
    }
    function satchel(){
      // A wrapped blanket, canvas side pouches, loop and buckled lid.
      cut(144,113,405,379,'#1710099f',27);
      cut(278,22,126,78,'#261814',15);cut(282,25,118,72,'#8f4c2b',13);
      cut(287,30,108,62,'#bd7535',11);cut(297,39,88,58,'#3c281f',9);
      rect(308,39,66,14,'#261b16');
      cut(123,55,435,82,'#251a10',15);cut(126,58,429,76,'#56562c',15);
      cut(129,59,419,58,'#949048',14);rect(141,64,389,5,'#c8af62');
      rect(140,71,391,4,'#aba252');rect(140,78,385,3,'#7f7d3d');
      for(let j=0;j<4;j++){
        const d=j*7;
        cut(516+d*.5,60+d,38-d,71-d*2,['#403c25','#808040','#514f2c','#aaa052'][j],7);
      }
      for(const x of [192,456]){
        cut(x,51,34,90,'#4c2c1c',4);rect(x+3,51,27,86,'#9f5128');
        rect(x+6,53,19,69,'#ba6b2d');rect(x+8,53,3,69,'#d79345');
      }
      for(const x of [106,500]){
        cut(x,224,75,218,'#251916',12);cut(x+3,226,69,208,'#6f3922',12);
        cut(x+7,232,61,194,'#9b542a',10);
        rect(x+13,295,48,111,'#af672f');
        stitched(x+10,294,54,126,'#e39951');
        cut(x,224,74,83,'#382015',9);cut(x+3,226,68,76,'#c57636',8);
        cut(x+6,231,62,65,'#a46132',7);rect(x+11,234,52,4,'#e49950');
        buckle(x<200?130:553,299);
      }
      cut(143,89,396,391,'#231615',23);cut(147,92,388,383,'#72391f',21);
      cut(152,98,378,371,'#c77634',17);cut(157,98,368,364,'#9a542a',16);
      rect(157,182,5,242,'#d58945');rect(518,184,4,241,'#65351f');
      stitched(164,148,354,303,'#d38d46');
      // Deep shadow behind the stitched dividers.
      cut(168,157,346,242,'#512819',9);cut(172,162,338,231,'#341e18',8);
      cut(145,86,392,78,'#492619',16);cut(147,84,388,75,'#df8c3c',14);
      cut(150,88,382,67,'#904621',12);cut(154,88,374,60,'#bb622b',11);
      stitched(159,93,364,51,'#e79a50');
      buckle(209,120);buckle(473,120);
      cut(244,97,194,45,'#703619',5);cut(246,98,190,40,'#44281b',5);
      rect(252,99,178,1,'#dd9b46');
      for(const x of [257,425]){rect(x-2,115,5,5,'#d9872d');rect(x-2,115,3,2,'#ffe48a')}
      word('나의 배낭',341,119,24,'#ffdf95');
      cut(176,403,330,47,'#6b3821',6);cut(178,404,326,44,'#39261d',6);
      vitals(186,406,310);
      for(const x of [178,459]){
        cut(x,451,48,29,'#4a2419',4);rect(x+3,452,42,21,'#71391f');
        rect(x+10,457,27,7,'#b47736');
      }
    }
    function pack(){
      const m=s.meals,b=m.pack,stock=m.stock,t=s.tutorial;
      const item=b.key,selected=foods[item],num=stock[item];
      rect(0,0,960,540,'#19140fba');
      satchel();
      for(let i=0;i<order.length;i++){
        const id=order[i],n=stock[id],active=id===item;
        const x=182+(i%3)*108,y=172+Math.floor(i/3)*109;
        const hot=area('item-'+id,x,y,102,103);
        cut(x,y,102,103,active?gold:hot?'#edbf79':'#785236',5);
        cut(x+2,y+2,98,99,active?'#794522':'#281a16',4);
        cut(x+4,y+4,94,95,active?'#ad6d34':hot?'#634531':'#513527',3);
        if(active)stitched(x+6,y+6,90,91,'#f3bc66');
        g.save();
        if(!n&&id!=='water')g.globalAlpha=.26;
        art(g,id,x+51,y+40,3);
        g.restore();
        const label=id==='water'?n+' mL':n?'× '+n:'없음';
        const w=max(52,Math.ceil(MenuArt.width(g,label,14))+16);
        cut(x+51-w/2,y+72,w,21,'#291b16de',3);
        word(label,x+51,y+83,14,!n?'#c39873':id==='water'?aqua:cream,'center',1);
      }
      const x=591,center=730;
      plate(x,71,279,397);
      if(t)word('연습  ·  배낭',611,98,17,gold,'left');
      else{
        const balance=MenuArt.coins(s.wallet.gold);
        icon('hide',619,99,1.5);word(s.wallet.items.length+'장',637,100,16,cream,'left');
        icon('coin',698,99,1.5);
        word(balance,715,100,MenuArt.fit(g,balance,99,16),gold,'left');
      }
      const close=area('close',819,82,36,35);
      cut(819,82,36,35,close?'#995935':'#543425',4);icon('cross',837,99,1.5,false);
      rect(608,125,244,1,'#845735');
      cut(681,142,98,88,'#211611',10);
      cut(684,144,92,81,'#503828',9);cut(687,147,86,75,'#d7ad67',8);
      art(g,item,center,185,3.65);
      word(selected.name,center,251,23,cream);
      const refill=item==='water',raw=item==='raw';
      if(refill){
        word(num+' / '+m.capacity+' mL',center,280,16,aqua);
        gauge(621,298,219,100*num/m.capacity,aqua);
        ['100 mL','300 mL','필요량'].forEach((name,i)=>{
          const x=612+i*80,selected=b.portion===i;
          const hot=area('size-'+i,x,324,77,31);
          cut(x,324,77,31,selected?'#abdfd0':hot?'#a97542':'#55382b',3);
          word(name,x+38,340,15,selected?ink:cream,'center',selected?0:1);
        });
        const sip=m.sipAmount(m.portion);
        const next=min(100,R(m.hydration+sip/10));
        const effect=sip?sip+' mL  ·  수분 '+R(m.hydration)+' → '+next:num?'수분이 충분해요.':'수통이 비었습니다.';
        word(b.message||effect,center,376,15,b.message?red:aqua);
      }else{
        const text=raw?'요리 재료':'포만감 +'+selected.food+(selected.drink?'   수분 +'+selected.drink:'');
        word(text,center,280,16,raw?gold:mint);
        word(selected.note,center,311,MenuArt.fit(g,selected.note,238,15),'#eed3a6');
        rect(610,334,241,1,'#845735');
        if(b.message)word(b.message,center,364,MenuArt.fit(g,b.message,235,15),red);
        else if(t)word('잘 익은 고기를 먹어 보세요.',center,364,16,gold);
        else if(num&&!raw){
          const after=min(100,R(m.fullness+selected.food)),water=min(100,R(m.hydration+selected.drink));
          const gain='포만감 '+R(m.fullness)+' → '+after;
          word(gain,center,selected.drink?353:364,16,mint);
          if(selected.drink)word('수분 '+R(m.hydration)+' → '+water,center,377,16,aqua);
        }else word(num?'화로를 펼치면 요리를 시작합니다.':raw?'사냥한 동물을 무두질해 보세요.':'다른 음식을 골라 보세요.',center,364,15,'#e6c293');
      }
      if(num)tag('use',611,399,238,46,refill?'마시기':raw?'화로 펼치기':'먹기',true,'E');
      else{
        cut(611,399,238,46,'#281c17',5);
        word(refill?'물가에서 수통을 채우세요.':raw?'무두질로 획득':'남은 음식이 없어요.',730,423,15,'#c7a47e');
      }
      if(!s.pointer.touch){
        const w=refill?446:340;
        cut(480-w/2,493,w,35,'#201713e8',4);
        const controls=[['방향키','선택'],['E','사용'],['I / Esc','닫기']];
        if(refill)controls.splice(1,0,['1 ~ 3','마실 양']);
        MenuArt.shortcuts(g,d,controls,480,511,false,15);
      }
    }
    function wheel(){
      const m=s.meals,w=m.wheel,{x,y,points,selected}=w;
      const circle=(x,y,r,c,width=0)=>{
        g.beginPath();g.arc(x,y,r,0,2*PI);
        if(width){g.strokeStyle=c;g.lineWidth=width;g.stroke()}
        else{g.fillStyle=c;g.fill()}
      };
      // The hunter stays visible inside the inner ring. The outer ring only
      // contains portions that can be consumed as-is.
      const fog=g.createRadialGradient(x,y,31,x,y,245);
      fog.addColorStop(0,'#180f0b17');fog.addColorStop(.42,'#281b19ac');fog.addColorStop(1,'#17130fba');
      rect(0,0,960,540,fog);
      circle(x,y,159,'#f7dc9a80',1);circle(x,y,121,'#ffce767a',1.25);
      circle(x,y,70,'#251c18b3',7);
      circle(x,y,70,'#ffdfa582',1);
      for(let i=0;i<60;i++){
        const theta=PI*i/30;
        const major=!(i%5);
        rect(x+cos(theta)*154-1,y+sin(theta)*154-1,2,major?3:2,major?'#f7ce71':'#f7d79a63');
      }
      const info=selected&&foods[selected];
      if(info){
        const p=points.find(item=>item.key===selected);
        const angle=Math.atan2(p.y-y,p.x-x),half=min(PI/points.length,.78);
        g.beginPath();g.arc(x,y,158,angle-half,angle+half);g.arc(x,y,73,angle+half,angle-half,true);g.closePath();
        g.fillStyle='#ffd77838';g.fill();
        g.beginPath();g.arc(x,y,158,angle-half,angle+half);g.lineWidth=3;g.strokeStyle=gold;g.stroke();
        g.save();g.translate(x,y);g.rotate(angle);
        g.beginPath();g.moveTo(78,0);g.lineTo(63,-8);g.lineTo(63,8);g.closePath();
        g.fillStyle=gold;g.fill();g.restore();
      }
      for(const p of points){
        const id=p.key,lit=selected===id,water=id==='water',r=lit?42:36;
        const n=m.stock[id];
        circle(p.x,p.y+3,r+3,'#281b14be');
        circle(p.x,p.y,r+3,lit?'#543819':'#3c2a19');
        circle(p.x,p.y,r+1,lit?gold:'#ffedc1');
        circle(p.x,p.y,r-2,lit?'#845020':'#956b42');
        circle(p.x,p.y,r-4,lit?'#ffe091':water?'#afd7ba':'#eac795');
        art(g,id,p.x,p.y-3,lit?3.3:2.75);
        const text=water?n+' mL':'× '+n,ww=water?69:44;
        cut(p.x-ww/2,p.y+r-15,ww,21,'#332219',4);
        word(text,p.x,p.y+r-5,14,lit?gold:water?aqua:cream,'center',1);
        if(s.tutorial&&water&&!lit){
          circle(p.x,p.y,r+7,gold,2);
          sparkle(p.x+26,p.y-29,6,gold);
        }
      }
      // Keep the lower item circles clear, even with five choices.
      const title=info?.name||'바로 먹기';
      const width=max(102,Math.ceil(MenuArt.width(g,title,16))+16);
      cut(x-width/2,y+26,width,25,'#2a1c17f5',4);
      word(title,x,y+39,16,info?gold:cream,'center',1);
      const sip=m.sipAmount();
      const detail=!info?'':selected==='water'?
        sip?sip+' mL  ·  수분 '+R(m.hydration)+' → '+min(100,R(m.hydration+sip/10)):'수분이 충분해요.':
        '포만감 '+R(m.fullness)+' → '+min(100,R(m.fullness+info.food))+
        (info.drink?'    수분 '+R(m.hydration)+' → '+min(100,R(m.hydration+info.drink)):'');
      const hint=s.tutorial?(w.hold?'수통을 가리키고 Alt를 놓으세요.':'물방울이 그려진 수통을 누르세요.') :
        w.hold?'Alt를 놓아 사용  ·  가운데에서 취소':'눌러서 사용  ·  가운데에서 취소';
      const hy=y>284?y-204:y+207,xx=clamp(x,183,777);
      cut(xx-174,hy-(info?29:18),348,info?58:36,'#2b1d16ed',5);
      if(info)word(detail,xx,hy-11,16,selected==='water'?aqua:mint,'center',1);
      word(hint,xx,hy+(info?12:0),15,cream,'center',1);
    }
    return {field,reset,hit,pack,wheel,kitchen};
  }
  window.Backpack={create};
})();
