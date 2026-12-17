// One two-page notebook on the 960x540 HUD grid. All hit boxes are
// registered when their controls are drawn, including the touch controls.
(() => {
  'use strict';
  const {round:R,floor:F,min,max,abs}=Math;
  const paper='#e6c993',ink='#513727',red='#963f27',dark='#2b201c',dull='#855733',
        green='#305845',mint='#e6f0cc',ochre='#bf843d',cream='#fff0ca';
  const inside=(b,x,y)=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h;
  function create(s,{enter,resume,map}){
    const b={opened:false,open,close,render,keyDown,press,move,field,clickField,tick,time:0,seal:0};
    let hits=[],mouse={},trigger,confirm=false;
    const current=()=>Contracts.jobs[b.zone*10+b.row];
    function jump(zone,row=0){
      b.zone=(zone+8)%8;b.row=(row+10)%10;
      b.notice='';b.receipt=null;confirm=false;
    }
    function open(contact=null,tab=0){
      if(b.opened||s.tutorial||s.arriving||s.lens||s.meals.modal||s.meals.action||s.journey.busy||s.journey.panel||s.work||s.paused||s.shop||s.journey.mounted)return;
      enter();s.focus=0;s.tracking=false;s.hover=s.near=null;
      b.opened=true;b.time=s.now;b.tabs=1+FieldNotes.tabs.length;b.tab=tab;b.page=0;b.index=0;b.form=0;mouse={};
      const a=Requests.job(s),pin=Contracts.jobs[s.frontier.pin];
      const near=contact||Villagers.near(s);
      const selected=a||pin;
      let first=(near&&selected&&Villagers.spot(selected)===near)?selected:near?
        Contracts.jobs.find(q=>Villagers.spot(q)===near&&!Requests.complete(s,q)&&Requests.available(s,q))||
        Contracts.jobs.find(q=>Villagers.spot(q)===near&&!Requests.complete(s,q))||
        Contracts.jobs.find(q=>Villagers.spot(q)===near):a||pin;
      if(!first){
        const zone=Districts.index(s.hero.x,s.hero.y);
        first=Contracts.jobs.find(q=>q.zone===zone&&!Requests.complete(s,q))||Contracts.jobs[zone*10];
      }
      jump(first.zone,first.i);MarshAudio.play('page');resume();
    }
    function close(){
      if(!b.opened)return;
      b.opened=false;s.pointer.inside=false;resume();MarshAudio.play('page');
    }
    function change(n){b.tab=n;b.index=b.page=b.form=0;b.notice='';b.receipt=null;confirm=false;MarshAudio.play('page')}
    function find(q){
      s.frontier.pin=q.key;s.saveRequested=true;close();map();
      s.atlas.center(Villagers.spot(q));
    }
    function go(q){
      if(b.receipt){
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
      const active=Requests.job(s);
      if(active&&active!==q){jump(active.zone,active.i);return}
      if(active&&!Requests.ready(s,q)){close();map();s.atlas.focus();return}
      if(Ecology.dist(s.hero,Villagers.spot(q))>36){find(q);return}
      if(active){
        if(Requests.claim(s)){b.receipt=q;b.seal=0;b.notice='';confirm=false}
      }else if(Requests.accept(s,q))close();
    }
    function press(x,y){
      for(const btn of hits.slice().reverse())if(inside(btn,x,y)){btn.run();return}
    }
    function move(x,y){mouse={x,y}}
    function keyDown(code){
      if(code==='Escape'||code==='KeyN'){close();return}
      if(code==='KeyM'){close();map();return}
      if(code==='Tab'){change((b.tab+1)%b.tabs);return}
      if(b.tab){window.FieldNotes?.key(s,b,code,trigger);return}
      if(code==='ArrowLeft'||code==='KeyA')jump(b.zone-1);
      else if(code==='ArrowRight'||code==='KeyD')jump(b.zone+1);
      else if(code==='ArrowUp'||code==='KeyW')jump(b.zone,b.row-1);
      else if(code==='ArrowDown'||code==='KeyS')jump(b.zone,b.row+1);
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
      function text(str,x,y,n=16,color=ink,align='left',width=345){
        g.font=n+'px Neo,monospace';
        n=min(n,F(n*width/max(1,g.measureText(str).width)));
        word(str,x,y,n,color,align,0);
      }
      function lines(str,x,y,width,n=16,line=21,c=ink){
        g.font=n+'px Neo,monospace';let last='';
        for(const token of str.split(' ')){
          const trial=last?last+' '+token:token;
          if(g.measureText(trial).width>width){text(last,x,y,n,c,'left',width);y+=line;last=token}
          else last=trial;
        }
        if(last)text(last,x,y,n,c,'left',width);return y+line;
      }
      function hit(x,y,w,h,run){
        const p={x,y,w,h,run};hits.push(p);return inside(p,mouse.x,mouse.y);
      }
      function button(x,y,w,h,label,run,selected=false,off=false){
        const hot=hit(x,y,w,h,run),chosen=selected&&!off;
        cut(x,y+2,w,h,chosen?dark:'#915632',3);cut(x,y,w,h,off?'#cbb07b':chosen?(hot?'#42775a':green):hot?'#ffdd95':'#dfa960',3);
        rect(x+4,y,w-8,1,chosen?'#709470':'#ffedba');
        text(label,x+w/2,y+h/2+1,16,off?dull:chosen?cream:ink,'center',w-12);
      }
      function rule(x,y,w){rect(x,y,w,1,'#825437a8');rect(x,y+1,w,1,'#fff0b373')}
      function portrait(p,x,y){
        cut(x,y,62,70,'#986239',4);cut(x+2,y+2,58,66,'#ecd9a1',3);cut(x+4,y+4,54,62,'#af925e',3);
        g.save();g.translate(x+30,y+59);g.scale(2,2);Villagers.portrait(g,p,b.time);g.restore();
      }
      const brush={text,lines,hit,button,rule,portrait,word,rect,cut,icon,ink,dull,cream,green,red,ochre,action:f=>trigger=f};
      parchment(g,rect,cut);
      const tabs=['주민 의뢰',...(window.FieldNotes?.tabs||[])];b.tabs=tabs.length;
      tabs.forEach((name,i)=>button(96+i*89,51,84,31,name,()=>change(i),b.tab===i));
      button(824,51,37,31,'×',close);
      if(b.tab){FieldNotes.render(g,s,b,brush);return}
      const q=current(),a=Requests.job(s),o=Districts.areas[b.zone],done=Requests.complete(s,q);
      const count=Requests.trust(s,b.zone),locked=!Districts.open(s,b.zone),ready=Requests.ready(s,q),p=Villagers.spot(q);
      const arrived=Ecology.dist(p,s.hero)<=36;
      button(99,95,33,30,'‹',()=>jump(b.zone-1));button(409,95,33,30,'›',()=>jump(b.zone+1));
      text(o.name,270,111,24,ink,'center',248);
      text(locked?'미개척  ·  '+Districts.areas[b.zone-1].name+' 핵심 의뢰 필요':o.village,101,145,16,dull,'left',220);
      if(!locked)text('신뢰  '+count+' / 10',440,145,16,green,'right');
      rule(101,160,340);
      for(let i=0;i<10;i++){
        const row=Contracts.jobs[b.zone*10+i],y=166+i*29;
        const hot=hit(98,y,348,27,()=>jump(b.zone,i)),current=row===q;
        const ok=Requests.complete(s,row),blocked=!Requests.available(s,row);
        if(current||hot)cut(98,y,348,27,current?green:'#d8ae6e',3);
        const c=current?cream:blocked?dull:ok?green:ink;
        const label=ok?'✓':a===row?'▶':row.legend?'★':String(i+1).padStart(2,'0');
        text(label,119,y+14,16,current?'#ffe19a':ok?green:red,'center');
        text(row.name,141,y+14,16,c,'left',203);
        text(blocked?'잠김':ok?'완료':row.label,430,y+14,15,current?mint:row.hunt?dull:green,'right');
      }
      rule(100,460,341);text('← → 권역   ↑ ↓ 선택    E 결정    N 닫기',271,478,14,dull,'center');
      text(q.legend?'권역 핵심 의뢰':q.label+' 의뢰',516,68,18,green);
      text((q.key+1)+' / 80',802,68,16,dull,'right');rule(516,91,345);
      if(b.receipt){
        const reward=b.receipt;
        text(s.frontier.cleared.length===80?'모든 의뢰 완료':reward.legend?'권역 개척 완료':'의뢰 완료',688,124,29,green,'center');
        text(reward.name,688,162,21,ink,'center');
        g.save();g.translate(687,251);const scale=min(3.5,70/Wildlife.sizes[reward.kind][1]);
        g.scale(scale,scale);
        if(reward.type==='food')CampArt.icon(g,'roast',0,-10,1.5);
        else Wildlife.draw(g,reward.kind,0,0,-1,'idle',b.time,0,0,'idle',reward.coat);
        g.restore();
        seal(g,800,211,reward.legend||s.frontier.cleared.length===80);
        text('+'+reward.gold+' G   ·   목재 +'+reward.bonus+'   ·   신뢰 +1',688,283,18,red,'center');
        rule(532,306,310);
        const knowledge=Gear.reward(q).startsWith('생태')||q.key===0;
        const feedback=s.frontier.cleared.length===80?'여덟 마을의 부탁을 모두 들어줬습니다. 길잡이에서 개척 기록을 확인하세요.':count===5?'주민들의 신뢰를 얻었습니다. 마지막 줄의 핵심 의뢰가 열렸습니다.':reward.legend?q.zone<7?Districts.areas[q.zone+1].name+' 통행 허가를 받았습니다.':'여덟 권역의 길이 모두 이어졌습니다.':knowledge?
          q.key===0?'Z로 쌍안경을 들어 보세요. 새를 보며 수첩에 기록할 수 있습니다.':s.species[q.kind].name+'의 습성과 활동 시간을 배웠습니다.':'다음 여정에 쓸 목재를 받았습니다.';
        lines(feedback,532,331,315,17,23,green);
        if(window.FieldNotes)lines(FieldNotes.reward(q),525,387,335,15,20,dull);
        button(528,423,317,43,q.legend&&q.zone<7?'다음 권역 살펴보기':'의뢰 수첩으로',()=>go(q),true);
        return;
      }
      portrait(p,516,106);
      text(q.name,592,126,22,ink,'left',264);
      text(q.role+'  '+q.who+'  ·  '+q.time,593,159,16,red,'left',265);
      lines('“'+q.story+'”',517,200,338,16,21);
      rule(516,258,344);
      const w=Wildlife.sizes[q.kind][0],scale=min(2.65,97/w,68/Wildlife.sizes[q.kind][1]);
      g.save();g.translate(570,340);g.scale(scale,scale);
      if(q.type==='food')CampArt.icon(g,'raw',0,-10,1.4);
      else Wildlife.draw(g,q.kind,0,0,1,'idle',b.time,0,0,'idle',q.coat);
      g.restore();
      text(Requests.action(q),636,286,17,green,'left',219);
      text(q.type==='food'?'생고기 · 구운 고기':Requests.trait(q),636,314,15,dull,'left',219);
      text(q.gold+' G  ·  목재 '+q.bonus+'  ·  신뢰 1',636,337,15,red,'left',219);
      rule(516,358,344);
      let label=done?'완료한 의뢰':locked?'이전 권역 보기':!Requests.available(s,q)?'신뢰 5 필요':a&&a!==q?'진행 중인 의뢰로':a&&!ready?'지도에서 보기':!arrived?'주민 위치 찾기':ready?'완료 보고':'의뢰 수락';
      let tip=b.notice||(a===q?Requests.status(s)+'   ·   '+q.time:locked?'먼저 인접 권역을 개척하세요.':!Requests.available(s,q)?'일반 의뢰 '+(5-count)+'개를 더 완료하세요.':done?'완료한 의뢰입니다.':arrived?'의뢰를 받을 수 있습니다.':Quests.bearing(s.hero,p)+'  '+Roaming.metres(s.hero,p)+' m   ·   '+q.who+'에게 가세요.');
      text(tip,518,380,16,green,'left',339);
      const hint=a===q?Requests.guide(s):window.FieldNotes?FieldNotes.reward(q):'한 번에 지역 의뢰 한 개를 진행할 수 있습니다.';
      text(hint,518,405,15,dull,'left',339);
      const pause=a===q&&!ready&&!s.frontier.active.caught;
      if(pause)button(517,429,110,39,confirm?'보류 확정':'보류',()=>{
        if(confirm){Requests.abandon(s);confirm=false}
        else{confirm=true;b.notice='보류하면 이번 조사 기록은 초기화됩니다.'}
      });
      button(pause?638:517,429,pause?221:342,39,label,()=>go(q),true,done||!Requests.available(s,q)&&!locked);
    }
    const hidden=()=>s.tutorial||s.journey.mounted||s.lens||s.work||s.journey.busy||s.fieldDone||s.threat||s.peril.status>0;
    const blocked=()=>s.tracking||s.returning||s.approach||s.near||s.reward||s.hintTime>0;
    function field(g,d){
      if(hidden())return;
      const {word,cut,key,rect}=d;
      const q=Requests.job(s)||Requests.pin(s),contact=Requests.pin(s)&&Villagers.spot(q);
      if(!s.pointer.touch&&s.mode!=='ready'&&!q&&!s.frontier.cleared.length&&s.home===false&&Districts.index(s.hero.x,s.hero.y)===0&&s.phase>7&&s.phase<21&&s.hintTime<=0&&!s.tracking&&!s.near&&!s.reward){
        cut(299,462,362,47,'#251a16e8',5);key(313,486,'N');word('주민 의뢰  ·  갈대 나루에서 대화하세요',497,485,16,cream);
        return [299,462,362,47];
      }
      if(q&&!blocked()){
        const x=distanceX(s)?277:16,y=s.placeTime>0?74:18;
        cut(x,y,255,59,'#281b14e8',4);rect(x+6,y,243,1,'#c09458');
        const item=q.name;
        word(item,x+11,y+17,min(16,F(196/item.length)),'#ffd278','left');
        word('N',x+236,y+17,16,'#dfb76d');
        const details=contact?Ecology.dist(contact,s.hero)<32?'E로 '+q.who+'와 대화하세요.':
          q.who+' 찾기  ·  '+Quests.bearing(s.hero,contact)+' '+Roaming.metres(s.hero,contact)+' m':Requests.guide(s);
        g.font='16px Neo,monospace';
        word(details,x+11,y+41,min(16,F(16*233/g.measureText(details).width)),cream,'left');
        return [x,y,255,59];
      }
    }
    function distanceX(s){return s.hero.x-s.cam.x<136&&s.hero.y-s.cam.y<83}
    function clickField(x,y){
      if(hidden()||blocked())return false;
      if(Requests.ongoing(s)||Requests.pin(s)){
        const top=s.placeTime>0?74:18,left=distanceX(s)?277:16;
        if(x>=left&&x<=left+255&&y>=top&&y<=top+59){open();return true}
      }
      return false;
    }
    return b;
  }
  window.FieldBook={create};
})();
