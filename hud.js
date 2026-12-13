(() => {
  'use strict';
  const {round:R,max,min,abs,sin}=Math;
  const dark='#261c1b', light='#fff1c8', amber='#ffd15c';
  const ink={
    k:'#241b1b',s:'#713a22',a:'#a55a2a',b:'#d58b2f',c:'#ffbd35',d:'#ffdf65',
    e:'#fff9c1',w:'#fff1ce',r:'#e1b985',u:'#b9855d',g:'#72513c',o:'#f2693b'
  };
  const icons={
    cup:[
      '..saaaaaaaaaas..','..bdeeeeeeeedb..','aaaccdccccccbaaa','dbbcdedcccccbbbd',
      'd.bcdedcccccbb.d','c.bcdedcccccbb.c','b.bcdedcccccbb.b','.b.bcdcccccbb.b.',
      '..bbcddcccbbbb..','....abddccba....','.....sabcas.....','.......dc.......','......bdda......',
      '....aaaaaaas....','...bdeeeeeecb...','...saaaaaaaas...'
    ],
    paw:[
      '....ww..ww....','...wwwrrwww...','...wwwrrwww...','...rww..wwr...',
      '.ww.rr..rr.ww.','www........www','www...ww...www','rwr..wwww..rwr',
      '.r..wwwwww..r.','...wwwwwwww...','..wwwwwwwwww..','..wwwwwwwwww..',
      '..rwwwrrwwwr..','...rrr..rrr...'
    ],
    tent:['.......d......','......dcd.....','.....dcdcc....','....dcdcacc...','...dccdkabca..','..dcdckksacca.','.dcdckkksabca.','dccckkkksabcca','aaakkkkkkaaaaa'],
    heart:['.oo..oo.','owoooooo','oooooooo','oooooooo','.oooooo.','..oooo..','...oo...'],
    sound:[
      '.......w......','......ww...w..','.....www....w.','....wwww.w..w.',
      '.wwwwwww..w..w','.wwwwwww..w..w','.wwwwwww..w..w','.wwwwwww..w..w',
      '.wwwwwww..w..w','....wwww.w..w.','.....www....w.','......ww...w..','.......w......'
    ],
    muted:[
      '.......w......','......ww......','.....www......','....wwww......',
      '.wwwwwww.o...o','.wwwwwww..o.o.','.wwwwwww...o..','.wwwwwww..o.o.',
      '.wwwwwww.o...o','....wwww......','.....www......','......ww......','.......w......'
    ],
    expand:['wwwww...wwwww','wwwww...wwwww','ww.........ww','ww.........ww','ww.........ww',
      '.............','.............','.............','ww.........ww','ww.........ww','ww.........ww','wwwww...wwwww','wwwww...wwwww'],
    shrink:['...ww...ww...','...ww...ww...','...ww...ww...','wwwww...wwwww','wwwww...wwwww','.............','.............','.............','wwwww...wwwww','wwwww...wwwww','...ww...ww...','...ww...ww...','...ww...ww...'],
    mouse:['...kkkkk...','.kkddkrrkk.','.kdddkrrrk.','kddddkrrrrk','kddddkrrrrk','kddddkrrrrk','kddddkrrrrk','kkkkkkkkkkk','kwwwwwwwwwk','kwwwwwwwwwk','kwwwwwwwwwk','kwwwwwwwwwk','.kwwwwwwwk.','.kkwwwwwkk.','...kkkkk...'],
    arrow:['kkkkkkkkkkk','kdeeeeeeedk','.kdddddddk.','..kccccck..','...kbcbk...','....kbk....','.....k.....']
  };
  Object.assign(icons,LeatherUI.iconPack);
  Object.assign(ink,{v:'#9c5834'});
  window.MarshUI=(g,s,actions)=>{
    let hover='';
    const buttons={};
    const positions={...LeatherUI.positions,menu:[390,15,180,47],
      sound:[277,116,196,44],expand:[487,116,196,44],
      pause:[355,401,250,42],restart:[355,453,250,38],next:[369,339,222,40]};
    const dialog=()=>s.paused||['next','lost','win'].includes(s.mode);
    const nextText=()=>s.mode==='next'?'다음 날로':'다시 사냥하기';
    const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))};
    function icon(name,x,y,z=2,shadow=true) {
      z=R(z*2)/2;
      const art=icons[name],sx=R(x-art[0].length*z/2),sy=R(y-art.length*z/2);
      const pixel=(j,i,c)=>{g.fillStyle=c;g.fillRect(sx+j*z,sy+i*z,z,z)};
      if(shadow)for(let i=0;i<art.length;i++)for(let j=0;j<art[i].length;j++)
        if(ink[art[i][j]])pixel(j,i+1,'#211818');
      for(let i=0;i<art.length;i++)for(let j=0;j<art[i].length;j++)
        if(ink[art[i][j]])pixel(j,i,ink[art[i][j]]);
    }
    function word(str,x,y,size=16,color=light,align='center',shadow=2) {
      g.font=size+'px Neo,monospace';g.textBaseline='middle';g.textAlign=align;
      if(shadow){g.fillStyle='#211817';g.fillText(str,R(x),R(y+shadow))}
      g.fillStyle=color;g.fillText(str,R(x),R(y));
    }
    function cut(x,y,w,h,c,k=4){
      rect(x,y+k,w,h-2*k,c);rect(x+k,y,w-2*k,h,c);
      if(k>=4)rect(x+2,y+2,w-4,h-4,c);
    }
    function plate(x,y,w,h,hot=false,thin=false) {
      cut(x,y+3,w,h,'#20141370',6);
      cut(x,y,w,h,dark,6);
      cut(x+2,y+2,w-4,h-4,hot?'#ffd36b':thin?'#8f734c':'#b68a55',4);
      cut(x+2,y+4,w-4,h-6,hot?'#bb8442':'#785338',4);
      cut(x+3,y+3,w-6,h-7,hot?'#79533a':'#3a2a23',4);
      cut(x+5,y+5,w-10,h-11,hot?'#61412b':'#302520',2);
      rect(x+7,y+3,w-14,1,hot?'#ffe4a1':'#79593b');
    }
    function key(x,y,str) {
      const w=max(19,str.length*8+11);
      cut(x,y-10,w,21,dark,2);cut(x+1,y-10,w-2,19,'#a87e50',2);
      cut(x+1,y-10,w-2,16,'#f8e2b3',2);
      word(str,x+w/2,y-1,16,'#412b20','center',0);
      return w+2;
    }
    const leather=LeatherUI.create(g,s,{rect,word,plate,icon,key,cut,button,hot:id=>hover===id});
    function introHint(){
      cut(805,488,137,34,'#211a16ce',4);
      if(s.pointer.touch)word('터치로 건너뛰기',874,505);
      else{
        key(814,506,'Enter');
        word('건너뛰기',902,505);
      }
    }
    function controls(){
      if(s.pointer.touch){
        plate(185,483,590,38,false,true);word('왼쪽 드래그로 이동  ·  동물 터치로 사냥  ·  상단 풍경을 눌러 메뉴 열기',480,502);
        return;
      }
      plate(67,482,826,40,false,true);
      let x=85;
      for(let c of 'WASD')x+=key(x,503,c);
      word('이동',x+5,502,16,light,'left');
      for(let i of [221,312,421,558,659,792])rect(i,494,1,16,'#745941');
      icon('mouse',244,501,1.5,false);word('사냥',262,502,16,light,'left');
      key(337,503,'C');word('은신',365,502,16,light,'left');
      key(436,503,'Shift');word('숨 참기',495,502,16,light,'left');
      key(573,503,'E');word('무두질',600,502,16,light,'left');
      key(672,503,'Space');word('구르기',731,502,16,light,'left');
      key(805,503,'Esc');word('메뉴',848,502,16,light,'left');
    }
    function meters(){
      leather.purse();
      plate(...positions.menu,hover==='menu');
      Daylight.sky(g,s);
      for(let i=0;i<3;i++){
        const x=466+14*i;
        for(let y=-5;y<=5;y++)rect(x-5+abs(y),59+y,11-abs(y)*2,1,dark);
        for(let y=-3;y<=3;y++)rect(x-3+abs(y),59+y,7-abs(y)*2,1,i<s.day?amber:'#806146');
      }
    }
    function button(id,str,gold=false) {
      const [x,y,w,h]=positions[id],hot=hover===id;
      if(gold){
        cut(x,y+3,w,h,dark);cut(x+2,y+1,w-4,h-2,'#a15821');
        cut(x+2,y,w-4,h-4,hot?'#ffdc68':'#f7b83d');rect(x+6,y,w-12,2,'#ffe692');
        word(str,x+w/2,y+h/2-1,20,'#3c2219','center',0);
      }else{
        plate(x,y,w,h,hot);word(str,x+w/2,y+h/2,16);
      }
    }
    function setting(id,sprite){
      const [x,y,w,h]=positions[id];
      plate(x,y,w,h,hover===id);
      icon(sprite,x+28,y+h/2-1,1.5);
      rect(x+49,y+11,1,h-22,'#795438');
      word(buttons[id].ariaLabel,x+(w+49)/2,y+h/2);
    }
    function pausePanel(){
      plate(249,23,462,494);
      for(let i of [-1,1]){
        const x=480+i*94;
        rect(i<0?277:x,58,109,1,'#805938');
        for(let j=-4;j<=4;j++)rect(x-4+abs(j),58+j,9-2*abs(j),1,'#d59950');
      }
      word('일시정지',480,58,32,amber);
      word(s.day+'일차',359,94,16,'#edc789');
      icon('paw',418,93,1.5);word(s.caught+' / '+s.quota+'마리',483,94);
      icon('cup',560,93,1.5);word(s.score+'점',582,94,16,light,'left');
      setting('sound',s.muted?'muted':'sound');
      setting('expand',document.fullscreenElement?'shrink':'expand');
      rect(277,177,406,1,'#755338');
      const rows=s.pointer.touch?
        [['왼쪽 드래그','이동'],['동물 터치','사냥'],['쓰러진 동물 터치','무두질'],['작업 중 터치','타이밍 입력'],
         ['주머니 터치','가죽 판매'],['텐트 터치','야영지 복귀'],['상단 풍경 터치','일시정지']]:
        [['WASD / 방향키','이동'],['왼쪽 클릭 / F','사냥 / 가까운 동물 사냥'],['오른쪽 클릭 / Space','이동 / 구르기'],
         ['C 누르기 / Ctrl 짧게','은신 유지 / 은신 켜기·끄기'],['Shift 누르기','숨 참기 · 원거리 조준 안정'],
         ['E','무두질 시작 / 타이밍 입력'],['B  /  R','상인 / 야영지 복귀']];
      for(let i=0;i<rows.length;i++){
        word(rows[i][0],281,199+i*24,16,amber,'left');
        word(rows[i][1],679,199+i*24,16,light,'right');
      }
      rect(277,362,406,1,'#755338');
      word(s.fullscreenError||'밤이 되면 야영지 밖에서 체력이 줄어듭니다.',480,381,16,'#edc789');
      button('pause','계속하기',true);
      button('restart','첫날부터 다시 시작');
    }
    function panel(){
      rect(0,0,960,540,'#1d1715a1');
      if(s.paused){pausePanel();return}
      plate(298,114,364,303);
      for(let i of [-1,1]){
        rect(480+i*161-2,131,4,4,'#ae7c47');
        rect(480+i*161-2,395,4,4,'#ae7c47');
      }
      const win=s.mode!=='lost';
      word(win?(s.mode==='next'?s.day+'일차 완료':'사냥 성공!'):'추위로 쓰러짐',480,151,32,amber);
      word(win?(s.bonus?'일몰 전 귀환  +'+s.bonus+'점':'야간 귀환 성공'):s.day+'일차 사냥  '+s.caught+' / '+s.quota+'마리',480,187);
      rect(332,209,296,1,'#755338');
      icon('cup',401,238,1.6);word(String(s.score).padStart(5,'0')+'점',505,239,32,light);
      word((s.record?'신기록!   ':'최고 기록   ')+s.best+'점',480,276,16,amber);
      word('총 '+s.total+'마리    ·    최대 '+s.peak+'연속',480,306,16,'#edc789');
      button('next',nextText(),true);
    }
    function navigation(){
      s.homeMarker=null;
      const x=(s.camp.x-s.cam.x)*2,y=(s.camp.y-s.cam.y)*2;
      if(x<22||y<60||x>938||y>531){
        const px=(s.hero.x-s.cam.x)*2,py=(s.hero.y-s.cam.y)*2;
        const theta=Math.atan2(y-py,x-px);
        const xx=max(31,min(929,x)),yy=max(113,min(474,y));
        s.homeMarker={x:xx,y:yy};
        cut(xx-20,yy-17,40,34,'#261c18e0',5);
        icon('tent',xx,yy-1,2);
        g.save();g.translate(xx,yy);g.rotate(theta);
        g.fillStyle=amber;g.beginPath();g.moveTo(29,0);g.lineTo(20,-7);g.lineTo(20,7);g.closePath();
        g.strokeStyle=dark;g.lineWidth=3;g.stroke();g.fill();g.restore();
      }
      if(s.cold){
        cut(413,73,134,30,'#221a1aeb',4);
        for(let j=0;j<5;j++){
          g.globalAlpha=s.warmth*5>j?1:.24;
          icon('heart',432+j*24,88,2);
        }
        g.globalAlpha=1;
      }
    }
    function overlay(){
      const p=s.hero,ptr=s.pointer,st=s.stick;
      const cx=s.cam.x,cy=s.cam.y;
      leather.field();
      navigation();
      if(s.mode==='ready'){
        if(s.focus<=.02)icon('arrow',(p.x-cx)*2,(p.y-cy)*2-73+R(sin(s.now*3)*3),2,false);
        if(p.sneak)word('은신',(p.x-cx)*2,(p.y-cy)*2+16,16,amber);
        controls();
      }
      if(s.mode==='play'){
        if(p.sneak||p.rest>0){
          const x=(p.x-cx)*2,y=(p.y-cy)*2+11;
          if(p.sneak)word('은신',x,y+4,16,amber);
          else{cut(x-17,y-3,34,6,dark,1);rect(x-16,y-2,32*(1-p.rest/1.6),4,amber)}
        }
      }

      for(let a of s.labels){
        g.globalAlpha=min(1,a.life*4);
        word(a.str,(a.x-cx)*2,(a.y-cy)*2,24,amber);
        if(a.stealth)word('은신',(a.x-cx)*2,(a.y-cy)*2+22,16,light);
        g.globalAlpha=1;
      }
      const target=s.hover;
      if(target?.alive&&s.band){
        const x=(target.x-cx)*2,y=(target.y-target.flight-cy)*2,[w,h]=Wildlife.sizes[target.kind];
        const ink=s.band.color;
        const tag=target.meta.name+'  '+s.band.label;
        g.font='16px Neo,monospace';
        const tw=R(g.measureText(tag).width)+22;
        let yy=y-2*h-21;
        if(yy<77)yy=y+23;
        const tx=max(tw/2+3,min(957-tw/2,x));
        cut(tx-tw/2,yy-13,tw,26,'#241b17ef',3);
        word(tag,tx,yy,16,ink);
        for(let dx of [-1,1])for(let dy of [-1,1]){
          const xx=x+dx*(w+6), by=y-h+dy*(h+6);
          rect(xx-(dx>0?8:0)-1,by-1,12,4,dark);rect(xx-1,by-(dy>0?8:0)-1,4,12,dark);
          rect(xx-(dx>0?8:0),by,10,2,ink);rect(xx,by-(dy>0?8:0),2,10,ink);
        }
      }
      if(st.id!==null){
        g.globalAlpha=.38;
        g.fillStyle=dark;g.beginPath();g.arc(st.x*2,st.y*2,44,0,Math.PI*2);g.fill();
        g.fillStyle=light;g.beginPath();g.arc(st.x*2+st.dx*24,st.y*2+st.dy*24,17,0,Math.PI*2);g.fill();g.globalAlpha=1;
      }
      if(ptr.inside&&!ptr.touch){
        let x=R((s.sight.x-cx)*2),y=R((s.sight.y-cy)*2);
        if(!s.fieldDone&&s.sight.instability>.15&&s.focus<.85&&!s.bodyHover){
          rect(ptr.sx*2-1,ptr.sy*2-1,3,3,s.band?.color||'#fff1cdba');
        }
        if(s.fieldDone||s.bodyHover&&!s.hover)return;
        const c=s.band?.color||light,r=7+R(p.cool*7);
        for(let i of [-1,1]){
          const xx=x+i*r-(i<0?8:0), yy=y+i*r-(i<0?8:0);
          rect(xx-1,y-2,10,5,dark);rect(x-2,yy-1,5,10,dark);
          rect(xx,y-1,8,3,c);rect(x-1,yy,3,8,c);
        }
        rect(x-2,y-2,5,5,dark);rect(x-1,y-1,3,3,c);
      }
    }
    function sync(){
      const on=dialog();
      for(let [id,b] of Object.entries(buttons)){
        if(id in LeatherUI.positions)b.hidden=on||s.arriving||!leather.visible(id);
        else if(id==='menu')b.hidden=on||s.arriving||s.shop||!!s.work;
        else if(id==='next')b.hidden=!on||s.paused;
        else b.hidden=!s.paused;
        if(b.hidden&&hover===id)hover='';
      }
      buttons.next.ariaLabel=nextText();
      buttons.pause.ariaLabel='계속하기';
      buttons.settle.ariaLabel=s.home?'하루 마치기':'야영지로 복귀';
      buttons.sound.ariaLabel=s.muted?'소리 켜기':'소리 끄기';
      buttons.expand.ariaLabel=document.fullscreenElement?'전체 화면 해제':'전체 화면';
      document.getElementById('game').style.cursor=on||s.shop?'default':s.work||s.fieldDone?'pointer':'none';
    }
    for(let [id,fn] of Object.entries(actions)){
      const b=buttons[id]=document.getElementById(id),[x,y,w,h]=positions[id];
      Object.assign(b.style,{left:x/9.6+'%',top:y/5.4+'%',width:w/9.6+'%',height:h/5.4+'%'});
      b.onpointerenter=()=>{hover=id};b.onpointerleave=()=>{if(hover===id)hover=''};
      b.onclick=()=>{MarshAudio.unlock();b.blur();if(id!=='sound')MarshAudio.play('click');fn()};
    }
    function render(){
      g.save();g.scale(2,2);
      if(dialog())panel();
      else if(s.arriving)introHint();
      else if(s.shop)leather.shop();
      else if(s.work)leather.work();
      else{
        meters();
        overlay();
        const cv=document.getElementById('game');
        const cursor=s.fieldDone||s.bodyHover&&!s.hover?'pointer':'none';
        if(cv.style.cursor!==cursor)cv.style.cursor=cursor;
      }
      g.restore();
    }
    return {sync,render};
  };
})();
