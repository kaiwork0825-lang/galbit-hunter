// The main investigation shares the world, not the active villager contract.
// Only plain data goes in frontier.story. Modal controls and actors stay here.
(() => {
  'use strict';
  const {round:R,min,max,hypot,cos,sin}=Math;
  const {chapters,keepsakes,questions}=Storyline;
  const int=(n,hi)=>Number.isInteger(n)&&n>=0&&n<=hi?n:0;
  function journal(s,inherited){
    const old=s.frontier.story;
    const q=old?.version===1?old:{version:1,chapter:0,index:0,guide:!inherited,read:[],memories:inherited?['prologue']:[],
      relics:[],answers:{},marks:[],room:[],visits:[],closed:false,rifle:false};
    q.chapter=int(q.chapter,7);
    q.index=int(q.index,chapters[q.chapter].steps.length-1);
    for(const k of ['read','memories','relics','traces','marks','room','visits'])if(!Array.isArray(q[k]))q[k]=[];
    if(!q.answers||typeof q.answers!=='object')q.answers={};
    // A broken bookmark must not invalidate the expedition around it.
    const inside=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y)&&p.x>=Land.west&&p.x<=Land.east&&p.y>=Land.north&&p.y<=Land.south;
    const site=i=>Number.isInteger(i)&&i>=0&&i<5;
    q.visits=[...new Set(q.visits.filter(site))];
    q.room=[...new Set(q.room.filter(site))];
    if(!site(q.pin))q.pin=null;
    q.marks=q.marks.filter(p=>inside(p)&&Number.isFinite(p.age)&&Number.isFinite(p.life)).slice(-330);
    if(!inside(q.last))q.last=null;
    if(!inside(q.cabin))q.cabin=null;
    if(!inside(q.overlap))q.overlap=null;
    if(!inside(q.shadow))q.shadow=null;
    if(q.boots)q.boots=Array.isArray(q.boots)?q.boots.filter(inside).slice(-170):[];
    if(q.chapter===7&&!q.closed){
      if(q.index===3&&!inside(q.fallen)){q.index=2;q.fallen=null}
      if(q.index<3&&(!inside(q.beast)||!q.beast.alive||!site(q.beast.spot)))q.beast=null;
    }
    if(q.lake!==0&&q.lake!==1)q.lake=Ecology.random(Math.imul(s.runSeed^0x434649,0x9e3779b1))()<.5?0:1;
    s.frontier.permit=max(q.chapter,s.frontier.permit);
    s.frontier.story=q;return q;
  }
  // Keep the same side of the river and the same district for every seed.
  // Bias candidates towards the landmark but allow room for paths and trees.
  function locate(seed,chapter,node,avoid=[]){
    if(node.person!==undefined)return Villagers.spot({zone:chapter,person:node.person});
    if(!node.at)return null;
    let hash=seed;
    for(const c of node.id)hash=Math.imul(hash^c.charCodeAt(0),16777619);
    const rng=Ecology.random(hash),[ox,oy,r]=node.at;
    let best,score=Infinity;
    for(let i=0;i<(node.edge?850:420);i++){
      const w=i===0&&!r?0:(i<220?max(r,56):max(160,r*1.8))*Math.sqrt(rng()),ang=rng()*6.2832;
      const x=R(ox+cos(ang)*w),y=R(oy+sin(ang)*w);
      if(Districts.index(x,y)!==chapter||!Ecology.land(x,y)||avoid.some(p=>hypot(p.x-x,p.y-y)<106))continue;
      const h=Marsh.shore(x,y);
      if(h<(node.edge?4:node.art==='cabin'?25:8))continue;
      // The river runs southeast between the two banks.
      const dy=y-(-62+(x+2275)*(x> -2275?.79:.27));
      if(node.id==='bank'&&dy>=0||node.id==='reedbed'&&dy<=0)continue;
      const cost=(node.edge?Math.abs(h-8)*13:0)+w*(r?.025:1)+rng()*(r||4);
      if(cost<score){score=cost;best={x,y}}
      if(!r&&!w&&best)break;
    }
    return best||Ecology.spot(chapter,'deer',rng,{x:ox,y:oy},230,true);
  }
  function create(s,events,inherited){
    const q=journal(s,inherited);
    const places={},dist=Ecology.dist,add=(arr,k)=>{if(!arr.includes(k))arr.push(k)};
    const t={q,events,places,modal:null,mark,near,openStep,interact,close,advance,choose,play,guide,key,press,move,
      step,tickModal,field,clickField,append,ground,prop,render,preview,question,scenario,
      lead:()=>StoryField.guide(s,t),
      get chapter(){return chapters[q.chapter]},
      get current(){return t.chapter.steps[q.index]},
      get guided(){return !s.tutorial&&q.guide&&!q.closed},
      get special(){return !s.tutorial&&!!q.rifle&&q.relics.includes(keepsakes[2])},
      get films(){return q.memories},
      get interactive(){return !s.tutorial&&!s.arriving&&!s.journey.mounted&&!s.meals.action&&!s.work&&!s.lens&&!s.journey.busy&&!t.modal}
    };
    let box=null,over=null;
    function mark(node=t.current,zone=q.chapter){
      if(node.id==='cabin'){
        if(!q.cabin){
          const avoid=[...s.frontier.dens,...s.marks.filter(a=>a.lair).map(a=>a.lair)];
          q.cabin=locate(s.runSeed,zone,node,avoid);
        }
        return q.cabin;
      }
      if(node.at||node.person!==undefined)return places[node.id]??=locate(s.runSeed,zone,node);
      return t.cat?.goal(node.id);
    }
    function guide(on=true){
      q.guide=!q.closed&&on;
      s.saveRequested=true;
    }
    function near(){
      if(!t.guided||!t.interactive)return null;
      if(t.current.id==='hunt'||t.current.id==='echo'&&!q.overlap||t.current.id==='farewell'&&q.fallen?.fall<1)return null;
      const a=t.current.id==='lair'?t.cat.nearest():mark();
      // A trail can run directly under a speaker. Observation reserves
      // the interaction for evidence, including the chapter's own clues.
      if(s.tracking&&a?.village)return null;
      return a&&dist(s.hero,a)<(a.village?32:t.current.art==='cabin'?41:27)?a:null;
    }
    function enter(modal){
      events.enter();s.focus=0;s.reward=null;s.hover=null;s.tracking=false;s.trace=null;s.hintTime=0;
      t.modal=modal;modal.time=0;modal.cursor=0;modal.hot=-1;modal.buttons=[];over=null;
      s.pointer.inside=false;events.sync();
    }
    function close(){
      const modal=t.modal;
      if(!modal)return;
      t.modal=null;
      if(modal.film)StoryFilm.leave(s,t,modal);
      s.pointer.inside=false;s.saveRequested=true;events.sync();
    }
    function question(){
      if(t.current.test!=='pair')return questions[t.current.test];
      return ['어느 물자리에 반달귀가 왔을까?', ['북쪽 물자리','동쪽 물자리'],q.lake,
        '한솔의 그림에는 왼쪽 귀가 파여 있고 오른쪽 앞발에는 발가락이 세 개뿐이다.'];
    }
    function scenario(){
      const n=t.current;
      if(n.food){
        const stock=s.meals.stock;
        const food=stock.raw?'raw':stock.roast?'roast':null;
        const pay=food==='raw'?'생고기 한 점 건네기':'잘 익은 고기 한 점 건네기';
        return {...n,food,choices:food?[pay,'대신 노를 손질한다']:['노를 함께 손질한다','고기를 구해 오겠다'],
          lines:['야영지 쪽으로 배를 띄우려는데 밥도 못 먹고 노까지 부러졌어. 잠시 도와줄 수 있어?',n.lines[1]],
          answers:food?[n.lines[0],'등짐 끈을 풀어 노를 단단히 감았다. 보리가 땀을 훔치며 노를 받아 든다.']:
            ['등짐 끈으로 노를 단단히 감았다. 보리가 노를 쥐고 물을 힘껏 밀어 본다.','고마워. 고기는 한 점이면 돼. 이곳에서 기다릴게.']};
      }
      if(n.test==='pair')return {...n,lines:['서로 다른 두 마리가 그려졌네요. 도윤 씨가 찾던 범은 어느 쪽인가요?',...n.lines]};
      if(n.test)return {...n,lines:n.lines};
      if(n.id==='lair')return t.cat.describe(near());
      return n;
    }
    function openStep(a){
      const n=scenario();
      if(n.film){play(n.film,false);return}
      const test=question();
      enter({node:n,person:a?.village?a:null,site:a,lines:n.lines,at:0,test,asking:test&&n.test!=='pair',wrong:false});
      MarshAudio.play('page');
    }
    function interact(x,y){
      const a=near();
      if(!a)return false;
      if(x!==undefined&&(Math.abs(x-a.x)>39||y<a.y-73||y>a.y+19))return false;
      openStep(a);return true;
    }
    function play(film,replay=false){
      const modal={film,replay};
      enter(modal);StoryFilm.start(s,t,modal);
    }
    function preview(film){
      if(!q.memories.includes(film))return;
      s.book.close();play(film,true);
    }
    function reward(){
      const c=s.frontier,before=c.vouchers;
      c.permit=max(c.permit,min(7,q.chapter+1));s.roaming.settle();
      const key=[null,'canteen','glass','scope','coat',null,'aid',null][q.chapter];
      const gear=key&&Gear.all.find(a=>a.id===key);
      const upgraded=gear&&Gear.apply(s,gear);
      if(gear&&!upgraded)c.vouchers++;
      if(q.chapter===5){q.rifle=true;s.range=Gear.range(s)}
      c.supply.wood+=2;c.supply.bandage++;
      if(q.chapter===7){c.vouchers+=2;q.closed=true;q.guide=false}
      if(!key&&q.chapter!==7)c.vouchers++;
      const extra=upgraded?gear.name+' '+Gear.rank(s,key)+'단계':(q.chapter===5?'엽총과 ':'')+'개량권 '+(c.vouchers-before)+'장';
      return extra+'   ·   목재 2개   ·   붕대 1개';
    }
    function advance(){
      const node=t.current,modal=t.modal;
      if(q.closed||modal?.replay){close();return}
      if(node.food&&modal?.node?.food&&modal.choice===0){
        const stock=s.meals.stock,food=modal.node.food;
        if(!stock[food]){close();return}
        stock[food]--;s.meals.persist();
      }
      if(modal?.choice!==undefined)q.answers[node.id]=modal.choice;
      if(node.id==='lair'){
        add(q.visits,modal.site.id);if(q.pin===modal.site.id)q.pin=null;
        if(q.visits.length<3){close();events.hint('활동지 조사  ·  '+q.visits.length+' / 3',2);return}
      }
      if(node.relic)add(q.relics,node.relic);
      if(node.film)add(q.memories,node.film);
      add(q.read,node.id);
      const last=q.index===t.chapter.steps.length-1,chapter=t.chapter;
      let supplies;
      if(last){
        supplies=reward();if(!q.closed){q.index=0;q.chapter++}
      }else q.index++;
      close();
      if(!q.closed)guide();
      t.cat?.changed(node.id);
      s.saveRequested=true;
      if(q.closed){events.homecoming();events.hint('마지막 발자국  ·  수첩에 마지막 장을 남겼습니다',4);return}
      if(last){
        MarshAudio.play('seal');
        enter({summary:true,title:chapter.title,supplies,chapter:q.chapter});
      }else{
        MarshAudio.play('identify');
        events.hint('수첩 갱신  ·  '+t.current.name,2.1);
      }
    }
    function choose(i){
      const m=t.modal;
      if(!m||m.film)return;
      if(i===-1){close();return}
      if(m.summary){close();return}
      const n=m.node;
      if(m.asking){
        if(i<0||i>=m.test[1].length)return;
        if(i!==m.test[2]){m.wrong=true;m.cursor=i;MarshAudio.play('miss');return}
        MarshAudio.play('identify');m.asking=false;m.solved=true;m.wrong=false;m.cursor=0;
        if(n.test==='pair')m.at++;
      }else if(m.at===0&&n.choices&&m.choice===undefined){
        if(i<0||i>=n.choices.length)return;
        if(n.id==='meal'&&!n.food&&i===1){close();return}
        m.choice=i;m.answer=n.answers[i];m.cursor=0;
      }else if(m.test&&!m.solved){m.asking=true;m.cursor=0}
      else if(m.at<m.lines.length-1){m.answer=null;m.at++}
      else{advance();return}
      m.time=0;m.buttons=[];over=null;MarshAudio.play('page');
    }
    function key(code){
      const m=t.modal;
      if(!m)return;
      if(m.film){StoryFilm.key(s,t,m,code);return}
      if(code==='Escape'){close();return}
      const count=m.asking?m.test[1].length:m.node?.choices&&m.at===0&&m.choice===undefined?m.node.choices.length:1;
      if(['ArrowUp','KeyW','ArrowLeft','KeyA'].includes(code))m.cursor=(m.cursor+count-1)%count;
      if(['ArrowDown','KeyS','ArrowRight','KeyD'].includes(code))m.cursor=(m.cursor+1)%count;
      if(/^Digit[123]$/.test(code)&&+code[5]<=count)choose(+code[5]-1);
      if(['Enter','Space','KeyE'].includes(code))choose(m.cursor);
    }
    function move(x,y){
      const m=t.modal;
      if(m.film)StoryFilm.move(s,t,m,x,y);
      over=m.buttons.find(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h);
      if(over&&over.i>=0)m.cursor=over.i;
      m.hot=over?.i??-1;
      return !!over;
    }
    function press(x,y,button){
      const m=t.modal;
      if(button===2){key('Escape');return}
      if(button!==0)return;
      move(x,y);
      if(m.film){StoryFilm.press(s,t,m,x,y,over);return}
      if(over)choose(over.i);
      else if(!m.asking&&(!m.node?.choices||m.choice!==undefined))choose(0);
    }
    function tickModal(dt){
      const m=t.modal;
      m.time+=dt;
      if(m.film)StoryFilm.tick(s,t,m,dt);
    }
    function step(dt,real){
      if(s.tutorial)return;
      if(t.guided&&!s.journey.mounted)StoryField.read(s,t,dt);
      StoryField.encounter(s,t,dt);t.cat?.step(dt,real);
    }
    function field(g,d){box=StoryUI.field(g,s,t,d);return box}
    function clickField(x,y){
      if(!t.guided||!box||s.lens||s.work||s.journey.mounted)return false;
      if(x>=box[0]&&y>=box[1]&&x<box[0]+box[2]&&y<box[1]+box[3]){s.book.open(null,4);return true}
      return false;
    }
    function render(g,d){
      const m=t.modal;
      m.buttons=[];
      if(m.film)StoryFilm.render(g,s,t,m,d);
      else StoryUI.panel(g,s,t,m,d);
    }
    function ground(g,gaps){
      if(!s.arriving&&!s.tutorial){
        if(t.guided){StoryField.scatter(g,s,t);StoryArt.floor(g,s,t,gaps)}
        t.cat?.ground(g,gaps);
      }
    }
    function append(actors){
      if(s.arriving||s.tutorial)return;
      if(t.guided&&t.current.at){
        const a=mark();
        if(a.x>s.cam.x-80&&a.x<s.cam.x+560&&a.y>s.cam.y-48&&a.y<s.cam.y+350)
          actors.push({...a,taleProp:t.current});
      }
      StoryField.append(s,t,actors);t.cat?.append(actors);
    }
    function prop(g,a){if(!StoryField.prop(g,s,a))StoryArt.prop(g,s,a)}
    if(!s.tutorial&&window.Moontrail)t.cat=Moontrail.create(s,t);
    return t;
  }
  window.Tale={create,locate};
})();
