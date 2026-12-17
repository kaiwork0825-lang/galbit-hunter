// One two-page notebook on the 960x540 HUD grid. All hit boxes are
// registered when their controls are drawn, including the touch controls.
(() => {
  'use strict';
  const {round:R,floor:F,min,max,abs}=Math;
  const paper='#e6c993',ink='#49301f',red='#963f27',dark='#2b201c',dull='#734c2d',
        green='#28553f',mint='#e6f0cc',ochre='#bf843d',cream='#fff0ca';
  const inside=(b,x,y)=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h;
  const tracker={x:16,y:16,w:268,h:85};
  function progressRow(g,{cut,word},entry,x,y,w,paper){
    const {label,name,count,full}=entry;
    const tone=paper?green:'#bce2a5',value=full?tone:paper?red:'#ffda87';
    cut(x,y-11,46,22,paper?full?green:'#70472a':full?'#385842':'#64472b',3);
    word(label,x+23,y,14,paper?cream:full?'#d5f3c4':'#ffd487','center',0);
    word(name,x+56,y,MenuArt.fit(g,name,w-109,16,14),paper?ink:cream,'left',paper?0:1);
    word(count,x+w,y,17,value,'right',paper?0:1);
  }
  function create(s,{enter,resume,map}){
    const b={opened:false,contact:null,open,close,render,keyDown,press,move,field,clickField,tick,time:0,seal:0};
    let hits=[],mouse={},trigger,confirm=false;
    const current=()=>Contracts.jobs[b.zone*10+b.row];
    // Keep the list in regional order even after the tracked quest changes.
    const accepted=()=>Requests.tickets(s).map(a=>Requests.job(s,a)).sort((a,b)=>a.key-b.key);
    function jump(zone,row=0){
      b.zone=(zone+8)%8;b.row=(row+10)%10;
      b.notice='';b.receipt=null;confirm=false;
    }
    function filter(){
      const list=accepted();
      if(!list.length||b.receipt)return;
      b.acceptedOnly=!b.acceptedOnly;
      const q=b.acceptedOnly&&!list.includes(current())?Requests.job(s):current();
      jump(q.zone,q.i);MarshAudio.play('page');
    }
    function browse(delta,pages=false){
      if(!b.acceptedOnly){
        if(pages)jump(b.zone+delta);else jump(b.zone,b.row+delta);
        return;
      }
      const list=accepted(),n=list.length,i=list.indexOf(current());
      if(!n){b.acceptedOnly=false;return}
      const count=Math.ceil(n/10);
      const next=pages?(F(i/10)+delta+count)%count*10:(i+delta+n)%n;
      jump(list[next].zone,list[next].i);
    }
    function open(contact=null,tab=0,target=null){
      if(b.opened||s.tutorial||s.arriving||s.lens||s.meals.modal||s.meals.action||s.journey.busy||s.journey.panel||s.work||s.paused||s.shop||s.journey.mounted)return;
      enter();s.focus=0;s.tracking=false;s.hover=s.near=null;
      b.opened=true;b.time=s.now;b.tabs=2+FieldNotes.tabs.length;b.tab=tab;b.page=0;b.index=0;b.form=0;mouse={};
      const a=Requests.job(s),pin=Requests.pin(s);
      const near=contact||(!a&&Villagers.near(s));
      // Only an explicit conversation stages the pair. The N key, map
      // and chapter links can still consult the same pages anywhere.
      b.contact=contact;b.choice=0;
      let first=a||pin;
      if(near){
        const offered=Contracts.jobs.filter(q=>Villagers.spot(q)===near);
        first=offered.find(q=>q===pin)||offered.find(q=>Requests.ready(s,q))||
          offered.find(q=>q===a)||offered.find(q=>!Requests.ongoing(s,q)&&!Requests.complete(s,q)&&Requests.available(s,q))||
          offered.find(q=>Requests.ongoing(s,q))||offered.find(q=>!Requests.complete(s,q))||offered[0];
      }
      if(!contact&&!tab&&target===pin&&pin)first=pin;
      b.acceptedOnly=!contact&&!tab&&first===a&&Requests.tickets(s).length>1;
      if(!first){
        const zone=Districts.index(s.hero.x,s.hero.y);
        first=Contracts.jobs.find(q=>q.zone===zone&&!Requests.complete(s,q))||Contracts.jobs[zone*10];
      }
      jump(first.zone,first.i);
      if(tab===4)StoryUI.select(s,b,s.tale.q.chapter);
      else if(tab&&target)FieldNotes.locate(b,target);
      MarshAudio.play('page');resume();
    }
    function close(){
      if(!b.opened)return;
      b.opened=false;b.contact=null;hits=[];trigger=null;s.pointer.inside=false;resume();MarshAudio.play('page');
    }
    function change(n){hits=[];trigger=null;b.tab=n;b.index=b.page=b.form=0;if(n===4)StoryUI.select(s,b,s.tale.q.chapter);b.notice='';b.receipt=null;confirm=false;MarshAudio.play('page')}
    function find(q){
      s.tale.guide(false);s.frontier.pin=q.key;s.saveRequested=true;close();map();
      s.atlas.center(Villagers.spot(q));
    }
    function follow(q){
      if(!Requests.track(s,q))return;
      close();
      Requests.show(s,'추적 중  ·  '+q.name,2.5);
    }
    function go(q){
      if(b.receipt){
        b.acceptedOnly=false;
        if(q.legend&&q.zone<7)jump(q.zone+1);
        else {
          const next=Contracts.jobs.find(p=>p.zone===q.zone&&!Requests.complete(s,p)&&Requests.available(s,p));
          jump(q.zone,next?.i||0);
        }
        return;
      }
      if(Requests.complete(s,q)){b.notice='이미 보상을 받은 의뢰입니다.';return}
      if(!Districts.open(s,q.zone)){jump(max(0,q.zone-1),9);return}
      if(!Requests.available(s,q)){b.notice='이 지역 의뢰 다섯 개를 먼저 마치세요.';return}
      const ticket=Requests.ongoing(s,q),arrived=Ecology.dist(s.hero,Villagers.spot(q))<=36;
      if(ticket){
        if(!Requests.ready(s,q)||!arrived){
          if(ticket!==s.frontier.active){follow(q);return}
          Requests.track(s,q);close();map();s.atlas.focus();return;
        }
        const extra=Gear.reward(q,s);
        if(Requests.claim(s,q)){b.acceptedOnly=false;b.receipt=q;b.extra=extra;b.seal=0;b.notice='';confirm=false}
      }else if(!arrived)find(q);
      else if(Requests.accept(s,q))close();
    }
    function toBook(){
      b.contact=null;hits=[];mouse={};MarshAudio.play('page');
    }
    function answer(i){
      if(i<0){close();return}
      if(i===1){toBook();return}
      const q=current();
      if(Requests.complete(s,q)||!Requests.available(s,q)){close();return}
      go(q);
      if(b.receipt){b.contact=null;hits=[]}
    }
    function talk(g,brush,hit){
      const q=current(),ticket=Requests.ongoing(s,q),ready=Requests.ready(s,q);
      const familiar=['수진','보리','복만','한솔','백준','가을'].includes(q.who);
      const pending=Requests.objectives(s,q).filter(o=>!o.done);
      const info={title:'의뢰 목표',text:pending.map(o=>o.text).join(' › ')};
      if(q.type==='food'&&!ready)info.text+='  ·  생고기나 잘 익은 고기';
      let line=q.story,act='의뢰 수락';
      if(Requests.complete(s,q)){
        line=familiar?'지난번엔 정말 고마웠어. 덕분에 한시름 놓았지.':'지난번에 도와주신 덕분에 한시름 놓았어요. 잘 지내셨죠?';
        info.title='의뢰 완료';info.text=q.name+'  ·  보상 수령 완료';act='대화 마치기';
      }else if(!Requests.available(s,q)){
        line=familiar?'마을 사람들한테 먼저 다녀오게. 이곳 사정을 좀 알게 되면 그때 얘기하지.':'이곳 지리를 좀 익히고 오세요. 마을 분들 일을 도우면서 둘러보시면 어떨까요?';
        info.title='시작 조건';info.text='이 지역에서 일반 의뢰 '+(5-Requests.trust(s,q.zone))+'건 더 완료';act='대화 마치기';
      }else if(ready){
        line=q.reply;
        act=Requests.handoff(q);
        if(act==='보고')act='완료 보고';
      }else if(ticket){
        line=q.reminder;
        if(ticket.caught)line=familiar?'잡아 줬구나! 가죽을 벗겨서 가져다주면 돼.':'벌써 잡으셨어요? 이제 가죽을 벗겨서 가져다주시면 돼요.';
        act=ticket===s.frontier.active?'지도에서 보기':'추적하기';
      }
      if(!Requests.complete(s,q)&&Requests.available(s,q)){
        const entry=Requests.progress(s,q);
        if(entry.delivery)info.delivery=entry.name+'  '+entry.count;
      }
      if(b.notice){info.title='안내';info.text=b.notice}
      const prefix=s.pointer.touch?'':'E  ';
      Conversation.panel(g,s,brush,{
        person:b.contact,line,cursor:b.choice,objective:info,
        tag:q.name+'  ·  '+Requests.timeLabel(q)+'  ·  '+q.gold+' G',
        choices:[prefix+act,(s.pointer.touch?'':'Tab  ')+'의뢰 수첩'],
        hit(x,y,w,h,i){
          const hot=hit(x,y,w,h,()=>answer(i));
          hits[hits.length-1].choice=i;
          return hot;
        }
      });
    }
    function press(x,y){
      for(const btn of hits.slice().reverse())if(inside(btn,x,y)){btn.run();return}
    }
    function move(x,y){
      mouse={x,y};
      const hit=hits.find(btn=>inside(btn,x,y));
      if(b.contact&&hit?.choice>=0)b.choice=hit.choice;
      return !!hit;
    }
    function keyDown(code,reverse=false){
      mouse={};
      if(code==='Escape'||code==='KeyN'){close();return}
      if(code==='KeyM'){close();map();return}
      if(b.contact){
        if(code==='Tab'){toBook();return}
        if(['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(code)){b.choice=1-b.choice;return}
        if(['KeyE','Enter','Space'].includes(code)){answer(b.choice);return}
        if(code==='Digit1'||code==='Digit2'){answer(+code[5]-1);return}
        if(!['KeyL','KeyW','KeyS','ArrowUp','ArrowDown'].includes(code))return;
        toBook();
      }
      if(code==='Tab'){change((b.tab+b.tabs+(reverse?-1:1))%b.tabs);return}
      if(code==='KeyL'){if(b.tab===4)close();else change(4);return}
      if(b.tab===4){StoryUI.key(s,b,code,map);return}
      if(b.tab){window.FieldNotes?.key(s,b,code,trigger);return}
      if(code==='KeyQ')filter();
      else if(code==='KeyT'&&!b.receipt&&Requests.ongoing(s,current()))follow(current());
      else if(code==='ArrowLeft'||code==='KeyA')browse(-1,true);
      else if(code==='ArrowRight'||code==='KeyD')browse(1,true);
      else if(code==='ArrowUp'||code==='KeyW')browse(-1);
      else if(code==='ArrowDown'||code==='KeyS')browse(1);
      else if(code==='Enter'||code==='KeyE')go(current());
    }
    // Run the notebook on its own clock while the expedition stays still.
    function tick(dt){
      b.time+=dt;
      if(b.receipt){
        const old=b.seal;
        b.seal+=dt;
        if(old<.35&&b.seal>=.35)MarshAudio.play('seal');
      }
    }
    function seal(g,x,y,gold){
      const t=b.seal-.35;
      if(t<-.22)return;
      g.save();
      const drop=max(0,-t/.22),u=drop*drop;
      const scale=(gold?2.2:1.94)*(1+u*.6-.086*max(0,1-abs(t-.046)/.043));
      g.translate(x,y-R(30*u));g.scale(scale,scale);
      g.globalAlpha=1-u;
      const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
      const disk=(x,y,radius,col)=>{
        for(let j=1-radius;j<radius;j++){
          const w=R(Math.sqrt(radius*radius-j*j));
          r(x-w,y+j,w*2+1,1,col);
        }
      };
      for(const side of [-1,1]){
        for(let i=6;i<22;i++){
          const x=side*R(2+i*.34);
          r(x-4,i,9,1,'#713621');r(x-3,i,7,1,'#a84128');
          r(x-1,i,3,1,gold?'#ffd46d':'#cf5431');
          if(i>=19)r(x-1,i,3,1,'#743524');
        }
      }
      disk(0,1,14,'#633420');disk(0,0,14,gold?'#c77b2a':'#a03122');
      disk(0,-1,13,gold?'#f0b23c':'#d25331');
      disk(0,-1,11,gold?'#ffe599':'#ffa067');
      disk(0,-1,10,gold?'#a64622':'#942e20');
      disk(0,0,9,gold?'#b95321':'#b73d25');
      const paw=gold?'#ffe793':'#ffc487';
      for(const [px,py] of [[-6,-4],[-2,-7],[2,-7],[6,-4]]){
        r(px-1,py,3,3,paw);r(px,py-1,1,5,paw);
      }
      r(-2,-2,5,2,paw);r(-4,0,9,2,paw);r(-5,2,11,3,paw);r(-4,5,3,1,paw);r(2,5,3,1,paw);
      if(t>=0&&t<.89){
        g.globalAlpha=1-t/.89;
        for(let i=0;i<9;i++){
          const a=i*2*Math.PI/9,d=14+(8+i%3*3)*Math.sqrt(t);
          const xx=R(d*Math.cos(a)),yy=R(d*Math.sin(a));
          r(xx-1,yy,3,1,'#fff6c9');r(xx,yy-1,1,3,'#fff2a9');
        }
      }
      g.restore();
    }
    let texture;
    function parchment(g,rect,cut){
      if(!texture){
        texture=Object.assign(document.createElement('canvas'),{width:800,height:458});
        const h=texture.getContext('2d'),r=Ecology.random(3821);
        const grad=h.createLinearGradient(0,0,800,0);
        for(const [p,c] of [[0,'#b97a42'],[.02,'#e3ba7d'],[.1,'#eed8a6'],[.46,'#e7c993'],[.49,'#c3975e'],[.5,'#925532'],[.51,'#c89c63'],[.56,'#eacc95'],[.9,'#edd7a5'],[.98,'#e4c287'],[1,'#be8042']])grad.addColorStop(p,c);
        h.fillStyle=grad;h.fillRect(0,0,800,458);
        for(let i=0;i<42000;i++){h.fillStyle=i%2?'#fff6c927':'#8f603015';h.fillRect(F(r()*800),F(r()*458),1+F(r()*3),1)}
        for(let i=0;i<6;i++){
          h.fillStyle=i%2?'#87592d31':'#fff3b335';h.fillRect(4,457-i,792,1);h.fillRect(5,i,791,1);
        }
      }
      rect(0,0,960,540,'#180f0dbc');cut(62,31,836,490,'#140e0ccb',10);
      cut(64,24,832,490,'#30201c',10);cut(67,26,826,483,'#86452a',8);
      cut(71,30,818,475,'#ae6a38',6);cut(75,34,810,467,'#71432d',5);
      g.drawImage(texture,80,38);
      for(const y of [65,130,205,327,402,467]){
        cut(461,y-4,38,10,'#653c28',4);rect(464,y-3,32,7,'#be7840');
        rect(464,y-2,32,2,'#ffde91');rect(465,y+2,31,1,'#834927');
      }
    }
    function render(g,d){
      const {word,rect,cut,icon}=d;
      hits=[];trigger=null;
      // Only the story pages use Doyun's journal face. Tabs and keys stay in the UI face.
      const paperFace=b.tab===4?'journal':'ui';
      function text(str,x,y,n=16,color=ink,align='left',width=345,face=paperFace){
        n=MenuArt.fit(g,str,width,n,14,face);
        word(str,x,y,n,color,align,0,face);
      }
      function lines(str,x,y,width,n=16,line=21,c=ink){
        for(const row of MenuArt.wrap(g,str,width,n,paperFace)){
          text(row,x,y,n,c,'left',width);y+=line;
        }
        return y;
      }
      function hit(x,y,w,h,run){
        const p={x,y,w,h,run};hits.push(p);return inside(p,mouse.x,mouse.y);
      }
      if(b.contact){talk(g,d,hit);return}
      function button(x,y,w,h,label,run,selected=false,off=false){
        const hot=!off&&hit(x,y,w,h,run),chosen=selected&&!off;
        cut(x,y+2,w,h,chosen?dark:'#915632',3);cut(x,y,w,h,off?'#ccab73':chosen?(hot?'#42775a':green):hot?'#ffdd95':'#dfa960',3);
        rect(x+4,y,w-8,1,chosen?'#709470':'#ffedba');
        text(label,x+w/2,y+h/2+1,16,off?'#624327':chosen?cream:ink,'center',w-12,'ui');
      }
      function rule(x,y,w){rect(x,y,w,1,'#825437a8');rect(x,y+1,w,1,'#fff0b373')}
      function portrait(p,x,y){
        cut(x,y,62,70,'#986239',4);cut(x+2,y+2,58,66,'#ecd9a1',3);cut(x+4,y+4,54,62,'#af925e',3);
        Conversation.portrait(g,p,x+4,y+8,54);
      }
      const shortcuts=(items,x=271,y=477)=>{
        if(!s.pointer.touch){MenuArt.shortcuts(g,d,items,x,y,true,14,13);return}
        const hint=[b.acceptedOnly?'목록에서 의뢰를 골라 추적하기를 누르세요.':'의뢰를 고르고 주민 위치를 확인하세요.','장비를 선택하면 개량 효과가 나타납니다.',
          '그림 아래 화살표로 빛깔을 살펴보세요.','왼쪽 목록에서 다른 장을 열어 보세요.','장의 제목을 눌러 기록을 확인하세요.'][b.tab];
        text(hint,x,y,15,dull,'center',339,'ui');
      };
      const brush={text,lines,hit,button,rule,portrait,shortcuts,word,rect,cut,icon,ink,dull,cream,green,red,ochre,action:f=>trigger=f};
      parchment(g,rect,cut);
      const tabs=['주민 의뢰',...(window.FieldNotes?.tabs||[]),'이야기'];b.tabs=tabs.length;
      let tx=95;
      tabs.forEach((name,i)=>{
        const width=[80,53,80,66,66][i];
        button(tx,51,width,31,name,()=>change(i),b.tab===i);tx+=width+3;
      });
      button(824,51,37,31,'×',close);
      if(b.tab===4){StoryUI.book(g,s,b,brush,map);return}
      if(b.tab){FieldNotes.render(g,s,b,brush);return}
      const q=current(),a=Requests.job(s),o=Districts.areas[b.zone],done=Requests.complete(s,q);
      const count=Requests.trust(s,b.zone),locked=!Districts.open(s,b.zone),ready=Requests.ready(s,q),p=Villagers.spot(q);
      const arrived=Ecology.dist(p,s.hero)<=36,ticket=Requests.ongoing(s,q);
      const list=accepted(),filtered=b.acceptedOnly&&!!ticket,pinned=Requests.pin(s);
      const page=filtered?F(list.indexOf(q)/10):0,pages=Math.ceil(list.length/10);
      if(!filtered||pages>1){
        button(99,95,33,30,'‹',()=>browse(-1,true));button(409,95,33,30,'›',()=>browse(1,true));
      }
      text(filtered?'받은 의뢰':o.name,270,111,24,ink,'center',248);
      text(filtered?'총 '+list.length+'건':o.village,101,144,16,dull,'left',103);
      if(list.length&&!b.receipt){
        button(209,130,129,25,(s.pointer.touch?'':'Q  ')+(filtered?'지역별 보기':'받은 의뢰 '+list.length),filter,filtered);
      }
      text(filtered?(page+1)+' / '+pages+' 쪽':locked?'미개척':'신뢰  '+count+' / 10',440,144,16,locked?red:green,'right',97);
      rule(101,159,340);
      const rows=filtered?list.slice(page*10,page*10+10):Contracts.jobs.slice(b.zone*10,b.zone*10+10);
      for(let i=0;i<rows.length;i++){
        const row=rows[i],y=164+i*29+(!filtered&&i===9?3:0),taken=Requests.ongoing(s,row);
        const hot=hit(98,y,348,27,()=>jump(row.zone,row.i)),on=row===q;
        const ok=Requests.complete(s,row),blocked=!Requests.available(s,row);
        if(!filtered&&row.legend)rule(101,y-3,340);
        if(on||hot||i%2===0)cut(98,y,348,27,on?green:hot?'#dfb875':'#93643312',3);
        const c=on?cream:blocked?dull:ok?green:ink;
        const label=ok?'✓':a===row?'▶':taken?'◆':row.legend?'★':String(i+1).padStart(2,'0');
        text(label,119,y+14,16,on?'#ffdb88':ok||taken&&a!==row?green:red,'center');
        text(row.name,141,y+14,16,c,'left',205);
        const state=ok?'완료':blocked?'잠김':taken?Requests.ready(s,row)?'보고 가능':a===row?'추적 중':'진행 중':pinned===row?'위치 표시':row.label;
        text(state,432,y+14,15,on?mint:row===a||row===pinned?red:ok||taken||!row.hunt&&!blocked?green:dull,'right',77);
      }
      if(filtered&&rows.length<=7){
        rule(106,391,330);
        text('▶  추적 중인 의뢰가 화면 왼쪽 위에 표시됩니다.',271,413,15,green,'center',335);
        text('다른 의뢰의 진행 상황도 계속 기록됩니다.',271,437,15,dull,'center',335);
      }
      rule(100,460,341);
      shortcuts([...(filtered&&pages===1?[]:[['← →',filtered?'쪽':'권역']]),['↑ ↓','선택'],['E','결정'],['N','닫기']]);
      text(q.legend?'전설 사냥':q.label+' 의뢰',517,68,19,green);
      const badge=done?'완료':ticket?ready?'보고 가능':q===a?'추적 중':'진행 중':locked?'미개척':pinned===q?'위치 표시':!Requests.available(s,q)?'잠김':'';
      if(badge){
        const tone=locked||!Requests.available(s,q)?'#785438':green;
        cut(718,55,88,26,tone,3);text(badge,762,68,14,cream,'center');
      }
      rule(516,91,345);
      if(b.receipt){
        const reward=b.receipt;
        text(s.frontier.cleared.length===80?'모든 의뢰 완료':reward.legend?'권역 개척 완료':'의뢰 완료',688,124,28,green,'center');
        text(reward.name,688,160,21,ink,'center');
        g.save();g.translate(687,249);const scale=min(3.5,132/Wildlife.sizes[reward.kind][0],69/Wildlife.sizes[reward.kind][1]);
        g.scale(scale,scale);
        if(reward.type==='food')CampArt.icon(g,'roast',0,-10,1.5);
        else Wildlife.draw(g,reward.kind,0,0,-1,'idle',b.time,0,0,'idle',reward.coat);
        g.restore();
        seal(g,801,214,reward.legend||s.frontier.cleared.length===80);
        cut(518,267,342,63,'#a9793a26',4);
        text('+'+reward.gold+' G   ·   목재 +'+reward.bonus+'   ·   신뢰 +1',688,285,17,red,'center');
        text(b.extra,688,313,16,ink,'center',330);
        const feedback=s.frontier.cleared.length===80?'여덟 마을의 부탁을 모두 들어줬습니다. 길잡이에서 탐험 기록을 확인하세요.':count===5?'신뢰가 5에 도달했습니다. 마지막 줄에서 전설 사냥을 확인하세요.':reward.legend?q.zone<7?Districts.areas[q.zone+1].name+' 통행 허가를 받았습니다.':'여덟 권역의 길이 모두 이어졌습니다.':q.key===0?s.pointer.touch?'동물을 관찰한 기록은 사냥 일지에서 다시 볼 수 있습니다.':'Z로 쌍안경을 든 뒤 동물을 바라보세요. 사냥 일지에 관찰 기록이 남습니다.':
          q.type==='food'?'답례품을 받았습니다. 배낭에서 주먹밥을 꺼내고 다쳤을 때는 붕대를 쓰세요.':
          q.type==='pelt'?'본부나 3단계 이상 쉼터에서 장비를 개량해 보세요.':'이 권역에서 마친 의뢰가 '+count+'건이 되었습니다. 수첩에서 다음 의뢰를 고르세요.';
        lines(feedback,527,353,324,16,21,green);
        button(520,425,338,42,q.legend&&q.zone<7?'다음 권역 살펴보기':'의뢰 수첩으로',()=>go(q),true);
        return;
      }
      portrait(p,516,102);
      text(q.name,591,119,22,ink,'left',267);
      text(q.who+'  ·  '+(filtered?o.village:q.role),592,154,16,dull,'left',180);
      const anytime=q.hour==='any',clock=Requests.timeLabel(q);
      cut(782,140,78,27,q.hour==='night'?'#3f4953':anytime?'#41644e':'#975329',3);
      text(clock,821,154,15,cream,'center',72);
      const quote='“'+q.story+'”';
      const quoteRows=MenuArt.wrap(g,quote,343,16);
      quoteRows.forEach((row,i)=>text(row,517,205+(i-(quoteRows.length-1)/2)*20,16,ink,'left',343));
      const steps=Requests.objectives(s,q),now=steps.findIndex(o=>!o.done);
      cut(517,239,344,100,'#a4763d2c',4);
      text('의뢰 목표',529,254,16,green);
      const feature=q.type==='food'?'생고기 또는 잘 익은 고기':Requests.trait(q);
      text(feature,849,254,15,dull,'right',236);
      rule(527,266,323);
      const [w,h]=Wildlife.sizes[q.kind],scale=min(2.35,81/w,51/h);
      g.save();g.translate(563,325);g.scale(scale,scale);
      if(q.type==='food')CampArt.icon(g,'raw',0,-10,1.25);
      else Wildlife.draw(g,q.kind,0,0,1,'idle',b.time,0,0,'idle',q.coat);
      g.restore();
      rect(610,274,1,58,'#a07546a0');
      steps.forEach((step,i)=>{
        const y=R(303+(i-(steps.length-1)/2)*(steps.length===4?17:22));
        const on=!!ticket&&i===now,c=step.done?green:on?red:ink;
        text(step.done?'✓':on?'▶':String(i+1),626,y,14,step.done||on?c:dull,'center');
        text(step.text,642,y,steps.length===4?15:16,c,'left',209);
      });
      cut(517,341,344,30,'#80512538',3);
      progressRow(g,d,Requests.progress(s,q),527,356,322,true);
      text('보상',518,385,16,red);text(MenuArt.coins(q.gold)+'   ·   목재 +'+q.bonus+'   ·   신뢰 +1',859,385,16,ink,'right',285);
      const bonus=q.key===0&&done?'청둥오리 관찰 기록':Gear.reward(q,s);
      text(bonus,859,405,15,dull,'right',336);
      rule(516,418,344);
      const changeTrack=ticket&&q!==a,handIn=ticket&&ready&&arrived;
      const trackLabel=s.pointer.touch?'추적하기':'T  추적하기';
      const label=done?'보상 수령 완료':locked?'이전 권역 보기':!Requests.available(s,q)?'신뢰 5 필요':
        handIn?steps.at(-1).text:changeTrack?trackLabel:ticket?'지도에서 보기':!arrived?'주민 위치 찾기':'의뢰 수락';
      const distance=Quests.bearing(s.hero,p)+'  '+Roaming.metres(s.hero,p)+' m';
      const tip=b.notice||(done?'이 의뢰를 마쳤습니다.':locked?Districts.areas[b.zone-1].name+'의 전설 사냥을 마치세요.':!Requests.available(s,q)?'일반 의뢰 '+(5-count)+'건을 더 마치세요.':
        ticket?ready?(arrived?'의뢰를 마치고 보상을 받으세요.':steps.at(-1).text+'  ·  '+distance):Requests.guide(s,false,ticket):
        arrived?q.who+'에게 의뢰를 받을 수 있습니다.':q.who+' 만나기  ·  '+distance);
      text(tip,518,431,15,b.notice||locked?red:green,'left',341);
      const pause=ticket&&!ready&&!ticket.caught,secondary=pause||changeTrack&&handIn;
      if(pause)button(517,448,110,37,confirm?'보류 확정':'보류',()=>{
        if(confirm){
          Requests.abandon(s,q);confirm=false;b.notice='';
          if(filtered){
            const next=Requests.job(s);
            if(next)jump(next.zone,next.i);
            else b.acceptedOnly=false;
          }
        }else{confirm=true;b.notice='보류하면 이 의뢰의 조사 기록이 초기화됩니다.'}
      });
      else if(secondary)button(517,448,110,37,trackLabel,()=>follow(q));
      button(secondary?638:517,448,secondary?221:342,37,label,()=>go(q),true,done||!Requests.available(s,q)&&!locked);
    }
    const hidden=()=>s.tutorial||s.journey.mounted||s.lens||s.work||s.journey.busy||s.fieldDone||s.threat||s.peril.status>0;
    const blocked=()=>s.tracking||s.returning||s.approach||s.near||s.reward||s.hintTime>0;
    function field(g,d){
      const {word,cut,key,rect}=d;
      const active=Requests.job(s);
      if(active){
        const {x,y,w,h}=tracker;
        const entry=Requests.progress(s,active),detail=Requests.guide(s,true);
        g.save();
        if(distanceX(s))g.globalAlpha*=.58;
        cut(x,y+2,w,h,'#170e095c',5);
        cut(x,y,w,h,'#281d17ec',5);rect(x+6,y,w-12,1,'#c69858');
        word(active.name,x+13,y+16,MenuArt.fit(g,active.name,w-56,17,14),'#ffd282','left');
        if(!s.journey.mounted)word(s.pointer.touch?'›':'N',x+w-19,y+16,16,'#e5bd7b');
        rect(x+11,y+30,w-22,1,'#b78b555e');
        progressRow(g,d,entry,x+12,y+46,w-24,false);
        word(detail,x+13,y+69,MenuArt.fit(g,detail,w-25,15,14),entry.full?'#c0e6b6':'#e7d4ac','left',1);
        g.restore();
        return [x,y,w,h];
      }
      if(hidden())return;
      const q=Requests.pin(s),contact=q&&Villagers.spot(q);
      if(!s.pointer.touch&&s.mode!=='ready'&&!q&&!s.frontier.cleared.length&&s.home===false&&Districts.index(s.hero.x,s.hero.y)===0&&s.phase>7&&s.phase<21&&s.hintTime<=0&&!s.tracking&&!s.near&&!s.reward){
        cut(299,462,362,47,'#251a16e8',5);key(313,486,'N');word('주민 의뢰  ·  갈대 나루에서 대화하세요',497,485,16,cream);
        return [299,462,362,47];
      }
      if(q&&!blocked()){
        const x=distanceX(s)?277:16,y=s.placeTime>0?74:18;
        cut(x,y,255,59,'#281b14e8',4);rect(x+6,y,243,1,'#c09458');
        const item=q.name;
        word(item,x+11,y+17,MenuArt.fit(g,item,196,16,1),'#ffd278','left');
        word(s.pointer.touch?'›':'N',x+236,y+17,16,'#dfb76d');
        const details=Ecology.dist(contact,s.hero)<32?s.pointer.touch?'주민을 눌러 대화하세요.':'E로 '+q.who+'와 대화하세요.':
          q.who+' 찾기  ·  '+Quests.bearing(s.hero,contact)+' '+Roaming.metres(s.hero,contact)+' m';
        word(details,x+11,y+41,MenuArt.fit(g,details,233,16,1),cream,'left');
        return [x,y,255,59];
      }
    }
    function distanceX(s){return s.hero.x-s.cam.x<136&&s.hero.y-s.cam.y<83}
    function clickField(x,y){
      if(Requests.ongoing(s)){
        if(!inside(tracker,x,y)||s.journey.mounted)return false;
        open();return true;
      }
      if(hidden()||blocked())return false;
      if(!s.tale.guided&&Requests.pin(s)){
        const top=s.placeTime>0?74:18,left=distanceX(s)?277:16;
        if(x>=left&&x<=left+255&&y>=top&&y<=top+59){open();return true}
      }
      return false;
    }
    return b;
  }
  window.FieldBook={create};
})();
