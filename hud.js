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
    flame:['....d..','...dd..','..dddo.','o.dddoo','oddddco','occeedo','oodddoo','.ooooo.'],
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
    inspect:['...kkkkk......','..kwwwwwk.....','.kwk...kwk....','kwk.....kwk...',
      'kw.......wk...','kw...d...wk...','kw.......wk...','kwk.....kwk...',
      '.kwk...kwkk...','..kwwwwwkdkk..','...kkkkkkcdkk.','.........kcdkk',
      '..........kcdk','...........kk.'],
    arrow:['kkkkkkkkkkk','kdeeeeeeedk','.kdddddddk.','..kccccck..','...kbcbk...','....kbk....','.....k.....']
  };
  Object.assign(icons,LeatherUI.iconPack);
  Object.assign(ink,{v:'#9c5834'});
  window.MarshUI=(g,s,actions)=>{
    let hover='',lastTouch,lastLens,lastTracking,lastSound,lastWork,lastConfirmed,lastMeal;
    const buttons={};
    const positions={...LeatherUI.positions,atlas:[840,16,101,42],menu:[390,15,180,47],observe:[831,72,110,44],
      ...PauseMenu.positions,
      skipLesson:[830,16,112,38],finishLesson:[348,340,264,44],next:[308,426,344,46]};
    const dialog=()=>s.paused||['next','lost','win'].includes(s.mode);
    const nextText=()=>s.mode==='next'?'다음 날로':s.mode==='win'?'지역 탐험 계속하기':'다시 사냥하기';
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
    function word(str,x,y,size=16,color=light,align='center',shadow=2,face) {
      const journal=face==='journal';
      g.font=MenuArt.font(size,face);g.textBaseline=journal?'middle':'alphabetic';g.textAlign=align;
      // Galmuri11's Hangul and capitals sit on the baseline and fill 11/12 em.
      // Center that pixel grid in the keycaps independently of browser line metrics.
      const baseline=R(y)+(journal?0:R(size*11/12)/2);
      if(shadow){g.fillStyle='#211817';g.fillText(str,R(x),baseline+shadow)}
      g.fillStyle=color;g.fillText(str,R(x),baseline);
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
    const keyWidth=str=>max(19,str.length*8+11);
    function key(x,y,str) {
      const w=keyWidth(str);
      cut(x,y-10,w,21,dark,2);cut(x+1,y-10,w-2,19,'#a87e50',2);
      cut(x+1,y-10,w-2,16,'#f8e2b3',2);
      word(str,x+w/2,y-1,16,'#412b20','center',0);
      return w+2;
    }
    const leather=LeatherUI.create(g,s,{rect,word,plate,icon,key,cut,button,hot:id=>hover===id});
    const meals=Backpack.create(g,s,{rect,word,plate,icon,key,cut});
    const guide=FieldGuide.create(g,s,{rect,word,plate,icon,key,cut,button,positions,hot:id=>hover===id});
    function introHint(){
      // Fade up from the black "months later" card, without holding the jeep.
      if(!s.tutorial&&s.day===1&&s.intro<.74){
        const u=s.intro/.74;
        g.save();g.globalAlpha=1-u*u*(3-2*u);
        rect(0,0,960,540,'#100f14');g.restore();
      }
      if(s.tutorial&&!s.tutorial.first){
        cut(18,18,210,36,'#17151be0',4);
        word('지난날  ·  도윤과의 연습',123,36,17,'#ffe9bd','center',1,'journal');
      }
      cut(805,488,137,34,'#211a16ce',4);
      if(s.pointer.touch)word('터치로 건너뛰기',874,505);
      else{
        key(814,506,'Enter');
        word('건너뛰기',902,505);
      }
    }
    function assignment(){
      const q=s.quest,ready=s.mode==='ready';
      if(s.threat||s.peril.status>0||Requests.pin(s)||Requests.ongoing(s)||s.journey.mounted||!ready&&!s.fieldDone&&q.card<=0||s.tracking||s.focus>.02||s.reward||s.evening||s.fieldDone||s.hintTime>0||s.bodyHover||q.done)return;
      const y=452;
      g.save();
      g.globalAlpha=ready?1:min(1,q.card/.6);
      cut(287,y,386,62,'#231b15eb',6);
      rect(294,y,372,1,'#c39956');
      cut(295,y+6,57,50,'#ddbe85',3);
      g.save();g.translate(324,y+49);g.scale(1.15,1.15);
      Wildlife.draw(g,q.kind,0,0,1,'idle',s.now,0,0,'idle',q.coat);
      g.restore();
      word(s.day+'일차  ·  '+s.species[q.kind].name+'  '+q.name,364,y+18,16,amber,'left');
      word(Quests.status(q),653,y+18,16,'#f3d39a','right');
      const task='목표  ·  '+(Quests.confirmed(q)?q.name+' 사냥':Quests.next(q).place+'에서 흔적 찾기');
      word(task,364,y+42,MenuArt.fit(g,task,290,16),light,'left');
      g.restore();
    }
    function meters(){
      if(!buttons.atlas.hidden){
        plate(...positions.atlas,hover==='atlas');
        if(!s.pointer.touch){key(857,38,'M');word('지도',908,37)}
        else word('지도',890,37);
      }
      plate(...positions.menu,hover==='menu');
      Daylight.sky(g,s);
      if(buttons.observe&&!buttons.observe.hidden){
        const [x,y,w,h]=positions.observe;
        plate(x,y,w,h,hover==='observe'||s.tracking);
        icon('paw',x+23,y+h/2,1.5);
        word(s.tracking?'추적 중':'추적',x+69,y+h/2,16,s.tracking?amber:light);
      }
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
    let helpPage=0;
    const helpButtons=PauseMenu.ids;
    function helpIndex(index){
      helpPage=(index+helpButtons.length)%helpButtons.length;
      helpButtons.forEach((id,i)=>buttons[id].setAttribute('aria-pressed',String(i===helpPage)));
    }
    function switchHelp(k){
      const index=['Digit1','Digit2','Digit3'].indexOf(k);
      if(index<0&&k!=='ArrowLeft'&&k!=='ArrowRight')return false;
      helpIndex(index>=0?index:helpPage+(k==='ArrowLeft'?-1:1));
      MarshAudio.play('page');return true;
    }
    function pausePanel(){
      PauseMenu.draw(g,s,{word,rect,plate,button,cut,icon,hot:id=>hover===id},helpPage,lastSound);
    }
    function panel(){
      rect(0,0,960,540,'#1d1715a1');
      if(s.paused){pausePanel();return}
      const win=s.mode!=='lost',last=s.mode==='win',q=s.quest;
      const title=last?'세 번의 사냥 완료':win?s.day+'일차 완료':'추위로 쓰러짐';
      const shade='#e3c197',jade='#b8dfb4';
      const fmt=n=>n.toLocaleString('ko-KR');
      plate(281,40,398,460);
      word(title,308,80,26,amber,'left');
      word(s.day+' / 3',651,81,17,shade,'right');
      FieldNotes.habitat(g,{rect,cut},q.kind,q.coat,s.now,308,109);
      word(q.name,309,260,21,light,'left');
      word(win?'의뢰 보상  +'+MenuArt.coins(q.reward):Quests.status(q),651,260,17,win?amber:shade,'right');
      MenuArt.line({rect},308,283,344);
      icon('cup',324,312,1.6);
      word('누적 점수',351,313,17,shade,'left');
      word(fmt(s.score)+'점',651,312,25,light,'right');
      const note=win?s.bonus?'복귀 보너스  +'+fmt(s.bonus)+'점 포함':'밤에 본부 복귀':'모닥불로 체온을 지키세요.';
      word(note,309,343,15,s.bonus?jade:shade,'left');
      word((s.record?'신기록  ':'최고  ')+fmt(s.best)+'점',651,343,15,amber,'right');
      cut(308,368,344,41,'#241b16',3);
      rect(480,378,1,21,'#73533b');
      for(const [label,n,x] of [['사냥',s.total,326],['추적',s.followed.size,498]]){
        word(label,x,389,16,shade,'left');
        word(fmt(n)+'마리',x+136,389,17,light,'right');
      }
      button('next',nextText(),true);
    }
    function place(y=39){
      if(!s.region||!(s.placeTime>0))return;
      g.save();
      g.globalAlpha=min(1,s.placeTime/.85,max(0,(4.2-s.placeTime)/.6));
      const half=R(MenuArt.width(g,s.region,24)/2),x=half+74;
      const mist=g.createRadialGradient(x,y,0,x,y,x);
      mist.addColorStop(0,'#251d15b8');mist.addColorStop(.55,'#251d158a');mist.addColorStop(1,'#251d1500');
      g.save();g.translate(x,y);g.scale(1,.31);g.translate(-x,-y);
      rect(0,y-x,2*x,2*x,mist);g.restore();
      for(const sign of [-1,1]){
        const end=x+sign*(half+48);
        for(const offset of [2,0]){
          const c=offset?dark:'#f8d588';
          rect(end-(sign>0?36:0),y+offset,36,1,c);
          for(let j=-3;j<=3;j++)rect(end-3+abs(j),y+j+offset,7-2*abs(j),1,c);
          rect(end+sign*8-1,y-1+offset,3,3,c);
        }
      }
      word(s.region,x,y,24,'#fff3cf');
      g.restore();
      return [0,y-26,x*2,52];
    }
    function tracking(){
      if(!s.tracking||s.fieldDone||s.reward||s.near||s.approach||s.returning||s.hintTime>0&&!s.evening)return;
      const story=StoryField.sense(s,s.tale)||s.tale.cat?.message();
      const [title,detail,reading]=s.reading||s.explanation>0&&s.track?Trails.message(s):story||Trails.message(s);
      const tw=MenuArt.width(g,title,16),dw=MenuArt.width(g,detail,16);
      const w=min(424,max(306,R(tw)+76,R(dw)+66));
      const x=R(480-w/2),y=s.evening?371:466;
      const box=[x,y,w,59];
      cut(...box,'#211b16ed',6);
      rect(x+6,y,w-12,1,'#b6945c');
      icon('paw',x+24,y+25,1.5);
      const font=width=>min(16,Math.floor(16*(w-60)/max(1,width)));
      word(title,x+47,y+17,font(tw),amber,'left');
      word(detail,x+47,y+40,font(dw),light,'left');
      if(reading||s.reading)rect(x+6,y+56,(w-12)*(reading||s.reading.progress),2,amber);
      return box;
    }
    function navigation(trackBox,jobBox,storyBox,placeBox){
      s.homeMarker=null;
      const x=(s.camp.x-s.cam.x)*2,y=(s.camp.y-s.cam.y)*2;
      if(x<22||y<60||x>938||y>531){
        const px=(s.hero.x-s.cam.x)*2,py=(s.hero.y-s.cam.y)*2;
        const dx=x-px,dy=y-py,theta=Math.atan2(dy,dx);
        // Intersect the player-to-camp ray with the edge, inset around active panels.
        const edge=(p,d,a,b)=>d?((d>0?b:a)-p)/d:Infinity;
        let t=min(1,edge(px,dx,34,926),edge(py,dy,34,506));
        const panels=[],edgeX=px+dx*t,edgeY=py+dy*t;
        const avoid=([left,top,w,h])=>{
          panels.push([left,top,w,h]);
          const u=px+dx*t,v=py+dy*t;
          if(u<left-34||u>left+w+34||v<top-34||v>top+h+34)return;
          const tx=edge(px,dx,left+w+34,left-34),ty=edge(py,dy,top+h+34,top-34);
          const entry=max(dx?tx:-Infinity,dy?ty:-Infinity);
          if(entry>0)t=min(t,entry);
        };
        avoid(positions.menu);
        if(s.pointer.touch){avoid(positions.observe);avoid(positions.atlas)}
        if(jobBox)avoid(jobBox);
        if(storyBox)avoid(storyBox);
        if(placeBox)avoid(placeBox);
        if(s.cold)avoid([413,73,134,30]);
        if(s.threat||s.frontier.health<100)avoid([700,70,245,105]);
        if(s.hero.stamina<1&&!s.journey.mounted)avoid([16,490,242,32]);
        if(s.meals.available)avoid(s.meals.source||s.meals.action?[706,376,238,148]:[706,428,238,96]);
        if(s.journey.car.driving)avoid(s.hintTime>0?[244,427,472,91]:[332,475,296,43]);
        else if(s.mode==='ready')avoid([287,452,386,62]);
        else if(s.fieldDone||s.evening){
          if(s.reward)avoid([299,369,362,157]);
          else avoid([330,439,300,87]);
        }else if(s.hintTime>0||s.reward)avoid([230,440,500,83]);
        if(trackBox)avoid(trackBox);
        let xx=R(px+dx*t),yy=R(py+dy*t);
        // If two stacked panels would push the marker onto the hunter, keep
        // its bearing and use the nearest free position along the screen edge.
        const free=(x,y)=>!(abs(x-px)<49&&y>py-80&&y<py+46)&&
          panels.every(([u,v,w,h])=>x<=u-30||x>=u+w+30||y<=v-30||y>=v+h+30);
        if(!free(xx,yy)){
          let best=Infinity;
          const inspect=(x,y)=>{
            const cost=(edgeX-x)**2+(edgeY-y)**2;
            if(cost<best&&free(x,y)){best=cost;xx=x;yy=y}
          };
          for(let i=34;i<=926;i+=6){inspect(i,34);inspect(i,506)}
          for(let i=40;i<=500;i+=6){inspect(34,i);inspect(926,i)}
        }
        s.homeMarker={x:xx,y:yy};
        cut(xx-20,yy-17,40,34,'#261c18e0',5);
        icon('tent',xx,yy-1,2);
        g.save();g.translate(xx,yy);g.rotate(theta);
        g.fillStyle=amber;g.beginPath();g.moveTo(29,0);g.lineTo(20,-7);g.lineTo(20,7);g.closePath();
        g.strokeStyle=dark;g.lineWidth=3;g.stroke();g.fill();g.restore();
      }
      if(s.cold){
        cut(413,73,134,30,'#221a1aeb',4);
        word('체온',425,89,14,'#ffe3a9','left');
        for(let j=0;j<5;j++){
          g.globalAlpha=s.warmth*5>j?1:.24;
          icon('flame',467+j*17,88,1.5);
        }
        g.globalAlpha=1;
      }
    }
    function overlay(){
      const p=s.hero,ptr=s.pointer,st=s.stick;
      const cx=s.cam.x,cy=s.cam.y;
      let occupied=0;
      TrailLight.label(g,s,{word,cut});
      if(!s.tutorial){
        if(!s.journey.mounted)leather.field();
        if(!s.tale.guided)assignment();
        const active=Requests.ongoing(s);
        const jobBox=(!s.tale.guided||active)&&s.book.field(g,{word,cut,key,rect});
        if(active&&jobBox)occupied=jobBox[1]+jobBox[3];
        const storyBox=s.tale.guided&&s.tale.field(g,{word,cut,key,rect,below:occupied});
        if(occupied&&storyBox)occupied=storyBox[1]+storyBox[3];
        const placeBox=place(occupied?occupied+32:39);
        if(occupied&&placeBox)occupied=placeBox[1]+placeBox[3];
        const trackBox=s.tale.guided&&s.tale.near()?null:tracking();
        navigation(trackBox,jobBox,storyBox,placeBox);
        JourneyUI.field(g,s,{word,rect,key,cut});
        Villagers.field(g,s,{word,rect,key,cut});Discoveries.field(g,s,{word,rect,key,cut});
        if(s.mode==='ready')icon('arrow',(p.x-cx)*2,(p.y-cy)*2-73+R(sin(s.now*3)*3),2,false);
        guide.energy();
      }else{
        guide.lesson();
      }
      if(p.sneak)word('은신',(p.x-cx)*2,(p.y-cy)*2+16,16,amber);

      for(let a of s.labels){
        g.globalAlpha=min(1,a.life*4);
        word(a.str,(a.x-cx)*2,(a.y-cy)*2,24,amber);
        if(a.stealth)word('은신',(a.x-cx)*2,(a.y-cy)*2+22,16,light);
        g.globalAlpha=1;
      }
      const target=s.hover;
      if(target?.alive&&!ptr.touch&&!s.tutorial){
        const x=(target.x-cx)*2,y=(target.y-target.flight-cy)*2,h=Wildlife.sizes[target.kind][1];
        const ticket=Requests.owner(s,target);
        const tag=Quests.title(s,target)+'  '+Roaming.metres(p,target)+' m'
          +(ticket?'  ·  '+Requests.status(s,ticket):Quests.target(s,target)?'  ·  '+Quests.status(s.quest):Trails.matches(s,target)?'  ·  추적 중':'')+(target.warning>0?'  ·  경계 중':'');
        const tw=R(MenuArt.width(g,tag,16))+105;
        let yy=y-2*h-21;
        if(yy<81)yy=max(81,y+23);
        const tx=max(tw/2+3,min(957-tw/2,x));
        if(occupied&&tx-tw/2<290&&yy<occupied+20)yy=max(occupied+20,y+23);
        cut(tx-tw/2,yy-15,tw,30,'#241b17ef',3);
        word(tag,tx-tw/2+11,yy,16,s.band?.color||light,'left');
        rect(tx+tw/2-82,yy-8,1,16,'#967252');
        icon('mouse',tx+tw/2-64,yy,1,false);word('우클릭',tx+tw/2-31,yy,16,light);
      }
      if(st.id!==null){
        g.globalAlpha=.38;
        g.fillStyle=dark;g.beginPath();g.arc(st.x*2,st.y*2,44,0,Math.PI*2);g.fill();
        g.fillStyle=light;g.beginPath();g.arc(st.x*2+st.dx*24,st.y*2+st.dy*24,17,0,Math.PI*2);g.fill();g.globalAlpha=1;
      }
      if(ptr.inside&&!ptr.touch){
        if(s.fieldDone||s.bodyHover&&!s.hover)return;
        if(s.tracking&&!s.hover){
          icon('inspect',ptr.sx*2+3,ptr.sy*2+3,1.5);
          return;
        }
        const x=R(ptr.sx*2),y=R(ptr.sy*2);
        cut(x-4,y-4,9,9,dark,2);
        cut(x-3,y-3,7,7,s.band?.color||light,2);
        rect(x-1,y-1,3,3,dark);
      }
    }
    function sync(){
      const on=dialog();
      if(!s.paused)helpIndex(0);
      const restart=s.resetAsked?PauseMenu.cancel:PauseMenu.positions.restart;
      if(positions.restart!==restart){
        positions.restart=restart;positionButton(buttons.restart,restart);
      }
      lastTouch=s.pointer.touch;lastLens=!!s.lens;lastTracking=s.tracking;lastSound=MarshAudio.state();
      const lesson=s.tutorial;
      lastMeal=!!(s.meals.modal||s.meals.action);
      lastWork=!!s.work;lastConfirmed=Quests.confirmed(s.quest);
      for(let [id,b] of Object.entries(buttons)){
        if(id==='confirmRestart')b.hidden=!s.paused||!s.resetAsked;
        else if(s.paused&&s.resetAsked)b.hidden=id!=='restart';
        else if(id==='finishLesson')b.hidden=!lesson?.result||on;
        else if(id==='skipLesson')b.hidden=!lesson||on||s.arriving||s.atlas.opened||!!lesson.result||!!s.meals.pack||!!s.meals.wheel;
        else if(lesson?.result)b.hidden=true;
        else if(lastMeal&&!on)b.hidden=true;
        else if(s.tale?.modal||s.atlas.opened||s.book.opened||s.journey.panel||(s.lens||s.journey.busy)&&!on)b.hidden=true;
        else if(s.journey.mounted&&!on&&id!=='menu'&&id!=='atlas')b.hidden=true;
        else if(id==='atlas')b.hidden=!!lesson||on||s.arriving||s.shop||!!s.work||(!s.pointer.touch&&s.mode!=='ready');
        else if(id in LeatherUI.positions)b.hidden=on||s.arriving||!leather.visible(id);
        else if(id==='menu')b.hidden=on||s.arriving||s.shop||!!s.work;
        else if(id==='observe'){
          b.hidden=on||s.arriving||s.shop||!!s.work||!s.pointer.touch||s.fieldDone||!!lesson&&lastConfirmed;
          b.setAttribute('aria-pressed',String(s.tracking));
        }
        else if(id==='next')b.hidden=!on||s.paused;
        else b.hidden=!s.paused;
        if(b.hidden&&hover===id)hover='';
      }
      if(s.shop)leather.saleLabels(buttons);
      buttons.next.ariaLabel=nextText();
      buttons.tutorial.ariaLabel=lesson?'튜토리얼 다시 하기':'튜토리얼';
      buttons.restart.ariaLabel=lesson?'연습 끝내기':s.resetAsked?'취소':'새 탐험 시작';
      buttons.finishLesson.ariaLabel=lesson?.first?'1장 시작하기':'탐험으로 돌아가기';
      buttons.pause.ariaLabel=lesson?'연습 계속하기':s.resuming?'이어하기':'계속하기';
      buttons.sound.ariaLabel=lastSound==='playing'?'소리 끄기':
        lastSound==='blocked'||lastSound==='failed'?'소리 다시 켜기':'소리 켜기';
      buttons.expand.ariaLabel=document.fullscreenElement?'전체 화면 해제':'전체 화면';
      buttons.sound.setAttribute('aria-pressed',String(lastSound==='playing'));
      buttons.expand.setAttribute('aria-pressed',String(!!document.fullscreenElement));
      helpIndex(helpPage);
      document.getElementById('game').style.cursor=on||s.tale?.modal||lesson?.result||s.shop||s.atlas.opened||s.book.opened||s.journey.panel?'default':s.work||s.fieldDone?'pointer':'none';
    }
    function positionButton(b,[x,y,w,h]){
      Object.assign(b.style,{left:x/9.6+'%',top:y/5.4+'%',width:w/9.6+'%',height:h/5.4+'%'});
    }
    helpButtons.forEach((id,i)=>actions[id]=()=>helpIndex(i));
    for(let [id,fn] of Object.entries(actions)){
      const b=buttons[id]=document.getElementById(id);
      positionButton(b,positions[id]);
      b.onpointerenter=()=>{hover=id};b.onpointerleave=()=>{if(hover===id)hover=''};
      b.onclick=()=>{b.blur();if(id!=='sound')MarshAudio.play('click');fn()};
    }
    const onOverlay=s=>s.tale?.modal||s.atlas.opened||s.journey.panel||s.book.opened||s.lens||s.journey.busy||s.meals.modal||s.shop||dialog()||s.journey.mounted||s.arriving;
    function render(){
      meals.reset();
      if(lastTouch!==s.pointer.touch||lastLens!==!!s.lens||lastTracking!==s.tracking||lastSound!==MarshAudio.state()||lastWork!==!!s.work||lastConfirmed!==Quests.confirmed(s.quest)||lastMeal!==!!(s.meals.modal||s.meals.action))sync();
      g.save();g.scale(2,2);
      s.conversation.frame(g);
      if(s.evening&&!onOverlay(s))buttons.settle.hidden=!leather.visible('settle');
      s.peril.aid=null;
      if(s.tale.modal)s.tale.render(g,{word,plate,icon,rect,cut,key});
      else if(s.peril.revive&&!s.paused)Threats.overlay(g,s,{word,cut,rect,key});
      else if(s.book.opened)s.book.render(g,{word,icon,cut,rect});
      else if(s.atlas.opened){
        s.atlas.render(g,{word,icon,cut,rect});
        if(g.canvas.style.cursor!==s.atlas.cursor)g.canvas.style.cursor=s.atlas.cursor;
      }
      else if(s.journey.panel)JourneyUI.panel(g,s,{word,plate,icon,rect,cut,key});
      else if(dialog())panel();
      else if(s.journey.rest)JourneyUI.rest(g,s,{word,rect,cut});
      else if(s.journey.busy){}
      else if(s.arriving)introHint();
      else if(s.shop)leather.shop();
      else if(s.tutorial?.result)guide.complete();
      else if(s.meals.modal){
        if(s.meals.pack)meals.pack();
        else if(s.meals.wheel)meals.wheel();
        else{
          meals.kitchen();
          if(s.tutorial)guide.lesson();
        }
        const cursor=s.meals.wheel||s.meals.hot?'pointer':'default';
        const cv=document.getElementById('game');
        if(cv.style.cursor!==cursor)cv.style.cursor=cursor;
      }
      else if(s.work||s.lens){
        if(s.work)leather.work();
        else{Lens.overlay(g,s,{word,icon,rect,cut,key,plate});Threats.overlay(g,s,{word,cut,rect,key})}
        if(s.tutorial)guide.lesson();
      }
      else{
        s.conversation.finish(g,{word,cut,rect});
        g.globalAlpha=s.conversation.hud;
        meters();
        overlay();
        meals.field();Threats.overlay(g,s,{word,cut,rect,key});
        const cv=document.getElementById('game');
        const cursor=s.meals.hot||s.fieldDone||s.bodyHover&&!s.hover?'pointer':'none';
        if(cv.style.cursor!==cursor)cv.style.cursor=cursor;
      }
      g.restore();
    }
    return {sync,render,switchHelp,mealAt:meals.hit};
  };
})();
