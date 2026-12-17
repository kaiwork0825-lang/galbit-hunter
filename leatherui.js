// In-game leather inventory, trader, and the timed work interface.
(() => {
  'use strict';
  const {min,max,sin,cos,ceil,round:R,PI}=Math;
  const gradeColor={S:'#ffda63',A:'#9ce8c2',B:'#a3d7fa',C:'#d7b8a4'};
  const results={perfect:['완벽!', '#ffdf6c'],good:['성공','#99efbc'],damage:['가죽 손상','#ff8568']};
  const bronze='#d8b584',cream='#fff2ce',gold='#ffd15c',brown='#271c1b';
  const positions={
    campTrade:[266,479,208,42],endDay:[486,479,208,42],settle:[364,479,232,42],
    closeShop:[746,69,40,39],all:[493,419,287,45],backPage:[180,422,40,38],forwardPage:[310,422,40,38]
  };
  for(let i=0;i<4;i++)positions['sell'+i]=[694,187+i*54,80,37];
  const iconPack={
    coin:['...aaabaa...','..bdeeeecb..','.bdeccbbcca.','bdecbbaccbba','beccadaacbba','beccadaacbba','bdccadaacbba','bdccadaacbba','abccbaaccbaa','.abcccccbba.','..abbbbaaa..','...aaaaaa...'],
    bag:['...skkkks.....','...acdbas.....','....abass.....','..arrrrrrsa...','..bbbbaabsac..','.brccaabbsaca.','.rccccbbassaa.','rcccccbbasssaa','rcccdbbbbaassa','bccdeecbaaasss','abccddbaaaasss','.abbbbaaaasss.','..asssssssss..'],
    hide:['..u........u..','.uruu....uurv.','urrrruuuurrruv','.urrrrrrrruuv.','..urrrrrruuv..','...urrurruv...','...urrurruv...','...urruuuuv...','..urrruuuuvv..','.urrruuuuvvuv.','urrruuuuvvvuuv','.uruuvvvvvvuv.','..uv......vv..'],
    cross:['ww.....ww','www...www','.wwwww.w.','..wwwww..','...www...','..wwwww..','.www.www.','www...www','ww.....ww'],
    marker:['....kkk....','..kadddak..','.kdeeeeedk.','kdddddddddk','.kbcccccbk.','..kbcccbk..','...kbcbk...','....kbk....','.....k.....']
  };
  function create(g,s,d){
    const {rect,word,plate,icon,key,cut,button,hot}=d;
    function visible(id){
      const n=s.wallet.items.length;
      if(id==='campTrade'||id==='endDay')return s.fieldDone&&!s.shop&&!s.work;
      if(id==='settle')return !s.threat&&s.peril.status<=0&&s.evening&&!s.home&&!s.work&&!s.shop&&!s.journey.shelter&&s.hintTime<=0;
      if(!s.shop)return false;
      if(id==='closeShop')return true;
      if(id==='all')return n>0;
      if(id==='backPage')return s.page>0;
      if(id==='forwardPage')return (s.page+1)*4<n;
      if(id.startsWith('sell'))return s.page*4+Number(id.slice(-1))<n;
      return false;
    }
    function ranks(item,x,y){
      const v=Pelts.grade(item.damage),color=gradeColor[v];
      cut(x-14,y-14,28,28,color,3);cut(x-12,y-12,24,24,'#382c27',3);
      word(v,x,y,22,color);
    }
    function itemName(item){
      const normal=s.species[item.kind].name,coat=Quests.coats[item.coat];
      return coat&&!coat.includes(normal)?coat+'  ·  '+normal:coat||normal;
    }
    const totalPrice=()=>s.wallet.items.reduce((sum,item)=>sum+Pelts.price(item),0);
    function saleLabels(buttons){
      for(let i=0;i<Pelts.pageSize;i++){
        const item=s.wallet.items[s.page*Pelts.pageSize+i];
        if(item)buttons['sell'+i].ariaLabel=itemName(item)+' 가죽 '+Pelts.grade(item.damage)+'등급, '+MenuArt.coins(Pelts.price(item))+'에 판매';
      }
      buttons.all.ariaLabel='가죽 '+s.wallet.items.length+'장 모두 판매, '+MenuArt.coins(totalPrice());
    }
    function shop(){
      const {coins,width,line}=MenuArt;
      const bag=s.wallet.items,pages=ceil(bag.length/Pelts.pageSize);
      rect(0,0,960,540,'#17130fbb');
      plate(154,46,652,441);
      cut(177,66,68,65,'#1f1916');window.drawMerchant(g,211,100,2);
      word('본부 가죽 거래',265,84,24,gold,'left');
      const money=coins(s.wallet.gold),mw=width(g,money,19);
      icon('coin',718-mw-18,86,1.5);
      word(money,718,86,19,gold,'right');
      plate(...positions.closeShop,hot('closeShop'));icon('cross',766,88,1.5);
      word(s.receipt||'등급이 높은 가죽은 값을 더 쳐드려요.',265,117,16,s.receipt?gold:cream,'left');
      line(d,179,141,602);
      if(!bag.length){
        cut(179,160,602,226,'#261d19');
        icon('hide',480,216,4);
        word('가죽 주머니가 비었습니다',480,270,21);
        word(s.pointer.touch?'쓰러진 동물을 터치해 무두질하세요.':'쓰러진 동물 옆에서 E를 눌러 무두질하세요.',480,307,16,bronze);
        word('주민에게 전달할 가죽은 따로 보관합니다.',480,339,15,bronze);
        line(d,179,405,602);
        word('등급별 가격',198,442,16,bronze,'left');
        ['S','A','B','C'].forEach((grade,i)=>{
          const x=356+i*113;
          word(grade,x,442,19,gradeColor[grade]);
          word('× '+[2,1.5,1,.5][i],x+20,442,16,cream,'left');
        });
        return;
      }
      word('가죽  '+bag.length+'장',190,163,15,bronze,'left');
      for(const [label,x] of [['등급',454],['손상률',540],['매입가',640]])word(label,x,163,15,bronze);
      // Keep colour and name in the first column. Grade, damage and price
      // have reserved columns even for the longest of the regional species.
      for(let i=0;i<Pelts.pageSize;i++){
        const item=bag[Pelts.pageSize*s.page+i],y=205+i*54;
        cut(179,y-23,602,47,item?hot('sell'+i)?'#563d29':i%2?'#2a201a':'#433126':'#2c211c');
        if(!item)continue;
        const name=itemName(item);
        icon('hide',200,y,1.5);
        word(name,221,y,MenuArt.fit(g,name,203,16),Quests.coats[item.coat]?'#ffe3a0':cream,'left');
        ranks(item,454,y);
        word(item.damage+'%',540,y,16,item.damage>50?'#ffab86':cream);
        word(coins(Pelts.price(item)),674,y,17,gold,'right');
        button('sell'+i,'판매');
      }
      line(d,179,405,602);
      for(const [id,label] of [['backPage','‹'],['forwardPage','›']]){
        g.globalAlpha=visible(id)?1:.36;
        button(id,label);g.globalAlpha=1;
      }
      word((s.page+1)+' / '+pages,265,442,16);
      button('all','모두 판매  ·  '+coins(totalPrice()),true);
    }
    function field(){
      if(s.fieldDone){
        cut(266,434,428,39,'#241912e8',5);
        icon('tent',292,453,2);
        word('목표 달성',317,453,16,cream,'left');
        word('가죽 '+s.wallet.items.length+'장'+(s.bodies.length?'  ·  미수거 '+s.bodies.length+'마리':''),677,453,16,gold,'right');
        plate(...positions.campTrade,hot('campTrade'));
        icon('bag',302,499,2);
        word('가죽 거래',372,500,16,cream);
        if(!s.pointer.touch)key(429,501,'B');
        button('endDay',s.pointer.touch?'하루 마치기':'하루 마치기   Enter',true);
      }else if(s.evening&&!s.threat&&s.peril.status<=0&&s.hintTime<=0){
        if(visible('settle'))button('settle',s.returning?'야영지로 이동 중':'야영지 복귀   R',true);
        let info='해가 지고 있습니다';
        if(s.journey.shelter)info='모닥불 곁에서 체온을 회복합니다';
        else if(s.cold&&!s.home)info='추위로 체온이 떨어지고 있습니다';
        else if(s.home)info='야영지 안은 안전합니다';
        const yy=visible('settle')?455:496;
        cut(333,yy-16,294,31,'#241912ec',4);
        word(info,480,yy,16,s.cold&&!s.home&&!s.journey.shelter?'#ff9574':cream);
      }
      const active=s.approach||s.bodyHover||s.near;
      for(let b of s.bodies){
        if(b.fall<1)continue;
        const x=(b.x-s.cam.x)*2, y=(b.y-s.cam.y)*2+12;
        if(x<0||x>960||y<15||y>562)continue;
        if(b===active&&!s.hover){
          const label=s.approach?'이동 중':s.near===b?'E  무두질':'클릭  무두질';
          const w=s.approach?74:s.near===b?94:112;
          const xx=max(w*.5+6,min(954-w*.5,x));
          const yy=y>(s.fieldDone||s.evening?418:497)?y-66:y+11;
          cut(xx-w/2,yy-13,w,26,'#211a16ef',3);
          word(label,xx,yy,16,gold);
        }else icon('marker',x,y-50+R(2*sin(s.now*3+b.x)),1.5);
      }
      if(s.reward){
        const item=s.reward,grade=Pelts.grade(item.damage);
        const y=(s.fieldDone||s.evening)?393:466;
        g.save();g.globalAlpha=min(1,item.life*3);
        if(item.meat){
          cut(391,y-59,178,32,'#261c17ec',4);
          CampArt.icon(g,'raw',416,y-43,1.25);
          word('생고기 +1',488,y-43,16,gold);
        }
        plate(299,y-24,362,49);
        icon('hide',326,y,2);ranks(item,356,y);
        word((Quests.coats[item.coat]||s.species[item.kind].name)+' 가죽',380,y,16,gradeColor[grade],'left');
        word('손상 '+item.damage+'%',513,y,16);
        icon('coin',578,y,1.5);word(Pelts.price(item)+' G',639,y,16,gold,'right');g.restore();
      }else if(s.hintTime>0&&!s.fieldDone&&!s.near&&!s.approach){
        g.font='16px Neo,monospace';
        const w=g.measureText(s.alert).width+40;
        cut(480-w/2,449,w,32,'#211a16e0',4);word(s.alert,480,465);
      }
    }
    function arc(r,from,to,w,color){
      g.beginPath();g.strokeStyle=color;g.lineWidth=w;
      g.arc(0,0,r,PI*(2*from-.5),PI*(2*to-.5));g.stroke();
    }
    function clock(w,c,result){
      const x=480+183*w.side, y=240;
      g.save();g.translate(x,y);
      const glow=g.createRadialGradient(0,0,18,0,0,151);
      glow.addColorStop(0,'#20191acd');glow.addColorStop(.62,'#231b19c9');glow.addColorStop(1,'#1c141400');
      rect(-156,-156,312,312,glow);
      arc(88,0,1,7,'#170e0bd9');arc(88,0,1,2.2,'#fff7df');
      for(let k=0;k<60;k++){
        const major=k%5===0;
        rect((major?77:80)*sin(2*PI*k/60)-1,-(major?77:80)*cos(2*PI*k/60)-1,2,2,major?'#fff1ca':'#c7b28d7d');
      }
      arc(88,c.center-c.zone,c.center+c.zone,19,'#21140f');
      arc(88,c.center-c.zone,c.center+c.zone,15,'#fff7dd');
      arc(88,c.center-c.zone+.004,c.center+c.zone-.004,11,'#d89236');
      arc(88,c.center-c.perfect,c.center+c.perfect,20,'#ffffed');
      g.save();g.rotate(c.pos*PI*2);
      g.shadowColor='#ee3217';g.shadowBlur=12;
      g.beginPath();g.moveTo(-4,-109);g.lineTo(4,-109);g.lineTo(2,-81);g.lineTo(0,-53);g.lineTo(-3,-81);g.closePath();
      g.fillStyle='#ff4025';g.fill();rect(-1,-107,2,23,'#ff9372');g.restore();
      const color=result?results[result][1]:c.waiting?gold:cream;
      cut(-25,-24,50,48,color,5);cut(-22,-21,44,42,'#362520',4);
      word(s.pointer.touch?'터치':'E',0,1,s.pointer.touch?17:32,color);
      if(result)word(results[result][0],0,45,20,color);
      else if(c.waiting)word('지금!',0,44,18,gold);
      g.restore();
    }
    function work(){
      const w=s.work;
      const fade=min(1,w.t*3,(11.4-w.t)*4);
      g.save();g.globalAlpha=max(0,fade);
      const last=w.feedback;
      if(w.active)clock(w,w.active);
      else if(last&&w.t-last.when<.55)clock(w,last.check,last.result);
      else if(w.t<10&&w.checks.some(c=>!c.result)){
        const x=480+w.side*183;
        cut(x-78,219,156,40,'#231917cf',4);word(w.retry>0?'다시 도전!':'타이밍 대기 중',x,239,16,w.retry>0?gold:cream);
      }
      plate(278,397,404,96);
      icon('hide',304,421,2);
      const done=w.t>=10;
      word(s.species[w.body.kind].name+' 가죽 '+(done?'보관 중':'무두질'),325,421,16,cream,'left');
      word('손상 '+R(w.damage)+'%',660,421,16,w.damage?'#ffa378':gold,'right');
      for(let j=0;j<w.checks.length;j++){
        const c=w.checks[j],x=508+(j-(w.checks.length-1)/2)*16;
        const col=c.result?results[c.result][1]:c===w.active?'#fffeeb':'#716455';
        for(let i=-5;i<=5;i++)rect(x-5+Math.abs(i),421+i,11-2*Math.abs(i),1,col);
      }
      cut(299,441,362,15,'#181210',2);rect(302,444,356,9,'#564435');
      const width=356*min(1,w.t/10);
      rect(302,444,width,9,'#d99536');rect(302,444,width,5,done?'#b8ec99':'#ffe184');
      for(let i=1;i<10;i++)rect(302+35.6*i,444,1,9,'#291e1959');
      const grade=Pelts.grade(R(w.damage));
      if(done)word(grade+'등급  ·  주머니에 담는 중',480,473,16,gradeColor[grade]);
      else{
        word('금색에서 '+(s.pointer.touch?'터치':'E')+'  ·  흰색은 완벽',300,473,16,cream,'left');
        word(s.tutorial?'성공 '+w.checks.filter(c=>c.result).length+' / 2':w.t.toFixed(1)+' / 10초',661,473,16,gold,'right');
      }
      g.restore();
    }
    return {shop,field,work,visible,saleLabels};
  }
  window.LeatherUI={positions,iconPack,create};
})();
