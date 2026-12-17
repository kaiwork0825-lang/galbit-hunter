// Hand-surveyed atlas. Only visited terrain, field notes and fixed landmarks
// enter the save file. A rumour on the map never points to a live animal.
(() => {
  'use strict';
  const {round:R,floor:F,max,min,sin,cos,hypot,abs,PI}=Math;
  const clamp=(v,lo,hi)=>max(lo,min(v,hi));
  const W=640,H=360,X=53,Y=91,WW=576,HH=324;
  const west=Land.west,north=Land.north,unit=(Land.east-west)/W;
  const canvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
  const key='goldmarsh.survey.v1';
  const paper='#e4c890',ink='#4a3221',brown='#724026',muted='#6f4a31',cream='#ffedbc',red='#9d3e1f',teal='#28553f';
  function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
  const pen=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))};
  function line(g,x,y,u,v,c,w=1){
    const d=max(1,R(hypot(u-x,v-y)));
    for(let i=0;i<=d;i++)pen(g,x+(u-x)*i/d,y+(v-y)*i/d,w,w,c);
  }
  function plant(g,x,y,h,c,pine,highlight){
    pen(g,x,y-h/2,1,h/2,c);
    for(let j=0;j<h-2;j++){
      const w=pine?F((j+(j%3)*.68)*.3):R(Math.sqrt(max(0,1-((j-h*.37)/h*2.5)**2))*h*.32);
      pen(g,x-w,y+j-h,2*w+1,1,c);if(w>0)pen(g,x-w,y+j-h,w,1,highlight);
    }
  }
  function chart(){
    const layer=canvas(W,H),g=layer.getContext('2d',{willReadFrequently:true}),rng=random(7291);
    const grass={pine:'#8f995e',maple:'#d4a055',marsh:'#b9b276',meadow:'#d6be7e',
      river:'#bdb578',snow:'#d5deda',lake:'#c6b879',falls:'#aca078'};
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){
      const x=west+i*unit,y=north+j*unit,shore=Marsh.shore(x,y),road=Terrain.trail(x,y);
      const biome=Land.region(x,y);
      const value=sin(x*.013+cos(y*.015)*3)+cos(y*.024-x*.008)+.4*sin(x*.15+y*.06);
      const blue=shore<0;
      const color=blue?(shore>-6?'#4e736e':shore>-13?'#a8c2a5':shore>-39?'#78a49c':'#69938c'):
        Terrain.wall(x,y)?'#837454':shore<6?'#f3d497':grass[biome];
      pen(g,i,j,1,1,color);
      const k=F((value+2.4)*4);
      if(k%4===0||rng()<.29)pen(g,i,j,1,1,k<8?'#68441a22':'#ffe7a536');
      if(road<4&&(!Land.isWetland(x,y)||y<50))pen(g,i,j,1,1,blue?'#71442f':'#985831');
      else if(road<8&&!blue)pen(g,i,j,1,1,'#e9c085');
      if(shore<-20&&rng()<.043)pen(g,i,j,3,1,'#d3daaf9e');
    }
    for(let j=5;j<H;j+=5)for(let i=2;i<W;i+=6){
      const u=i+F(rng()*5),v=j+F(rng()*4),x=west+u*unit,y=north+v*unit,b=Land.region(x,y);
      if(Terrain.trail(x,y)<11||Marsh.shore(x,y)<10||Terrain.wall(x,y))continue;
      const pine=b==='pine'||b==='snow'||b==='falls',maple=b==='maple';
      if(rng()<(pine?.78:maple?.6:b==='marsh'?.24:.09)){
        plant(g,u,v,F(6+rng()*5),pine?'#415e42':maple?'#9b4f24':'#707338',pine,pine?'#73854f':maple?'#d27736':'#989640');
      }
    }
    for(const b of Crossings.spans){
      const x=R((b.x-west)/unit),y=R((b.y-north)/unit),u=R((b.u-west)/unit),v=R((b.v-north)/unit);
      line(g,x-1,y-1,u-1,v-1,'#713f28',4);line(g,x,y,u,v,'#dda56a',2);
    }
    for(const f of Terrain.falls){
      const x=R((f.x-west)/unit),y=R((f.y-north)/unit);
      for(let i=-9;i<=9;i++){
        const w=R(sin(i*3)*2);
        pen(g,x+i,y-6,1,13+w,i%3===0?'#709795':'#d2dec3');
        pen(g,x+i,y+5+w,1,2,'#fff1c9');
      }
    }
    return layer;
  }
  function parchment(){
    const layer=canvas(W,H),g=layer.getContext('2d'),rng=random(608);
    pen(g,0,0,W,H,'#dfc591');
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const v=sin(x*.014)+sin(y*.033+cos(.024*x))+.46*cos(x*.044+y*.008)+.18*sin(x*.108+y*.07);
      if((v*4+23)%1<.07)pen(g,x,y,1,1,'#90603821');
      if(rng()<.18)pen(g,x,y,1,1,rng()>.5?'#88502a13':'#fff9d228');
    }
    for(let i=0;i<38;i++){
      const x=rng()*W,y=4+rng()*(H-8),width=12+rng()*41;
      for(let j=0;j<width;j++)pen(g,x+j,y+sin(j*.071)*4,1,1,'#8e652b1f');
    }
    for(let x=0;x<W;x+=40)pen(g,x,0,1,H,'#96663224');
    for(let y=0;y<H;y+=40)pen(g,0,y,W,1,'#96663224');
    return layer;
  }
  function inside(x,y,a,b,w,h){return x>=a&&x<a+w&&y>=b&&y<b+h}
  function create(s){
    const memo=document.getElementById('mapnote');
    let saved={};
    try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
    const valid=a=>a&&a.x>=west&&a.x<=Land.east&&a.y>=north&&a.y<=Land.south;
    const list=(a)=>Array.isArray(a)?a.filter(valid):[];
    const data={
      grid:160,
      seen:new Set(Array.isArray(saved.seen)?saved.seen.filter(k=>Number.isInteger(k)&&k>=0&&k<(saved.grid===160?14400:3600))
        .map(k=>saved.grid===160?k:(F(k/80)+45)*160+k%80+40):[]),
      journal:Object.fromEntries(Object.entries(saved.journal||{}).filter(([coat,v])=>Object.hasOwn(Quests.coats,coat)&&v&&Number.isInteger(v.level)&&v.level>0&&v.level<=3&&typeof v.place==='string'&&typeof v.weather==='string')),
      notes:list(saved.notes).filter(n=>typeof n.text==='string'),
      habitats:list(saved.habitats).filter(h=>Object.hasOwn(s.species,h.kind)),
      camps:new Set(Array.isArray(saved.camps)?saved.camps:[])
    };
    // Entries remember encounters, never the current coordinates of a resident.
    const guide=[
      ['star','deer','별처럼 모인 흰 반점','바람 들판'],
      ['ash','boar','등을 따라 솟은 은갈기','솔바람 숲'],
      ['moon','fox','눈처럼 흰 꼬리 끝','붉은 단풍골'],
      ['soot','rabbit','숯빛 털에 흰 가슴','들판과 숲'],
      ['silk','crane','옅은 금빛 날개깃','물가와 여울']
    ];
    let album=false,detail=null;
    function observe(a,level){
      if(!a.coat||!Object.hasOwn(Quests.coats,a.coat))return;
      const old=data.journal[a.coat];
      if(old?.level>=level)return;
      data.journal[a.coat]={level,place:Land.location(a.x,a.y),day:s.day,weather:s.weather.name};
      if(level===2){
        s.hintTime=2.3;s.alert=Quests.coats[a.coat]+' 관찰 기록  ·  N 일지';
        MarshAudio.play('page');
      }
      save();flush();
    }
    let full,blank,layer=canvas(W,H),mask=canvas(W,H),dirty=true,pending=false;
    let view={x:0,y:0,zoom:1},drag=null,selected=null,editing=null,hover=null;
    const api={opened:false,data,open,close,center,focus,step,render,press,move,drop,wheel,record,keyDown,flush,reset,
      observe,get editing(){return !!editing},
      get bookTab(){
        if(s.tutorial||s.journey.mounted)return -1;
        if(selected?.point)return 3;
        if(s.tale?.guided&&!album&&!selected)return 4;
        return album||selected?.kind&&!selected.evidence?2:0;
      },
      get bookTarget(){return detail?{kind:detail[1],coat:detail[0]}:selected}
    };
    function save(){pending=true}
    function flush(){
      if(!pending)return;
      try{localStorage.setItem(key,JSON.stringify({...data,seen:[...data.seen],camps:[...data.camps]}));pending=false}catch{}
    }
    window.addEventListener('pagehide',flush);
    let clock=0,lastCell=-1,tail=[],lastLens=null,watched=0;
    function reset(){close();lastCell=-1;tail=[];clock=0;step(0)}
    function step(dt){
      const p=s.hero;
      const i=F((p.x-west)/48),j=F((p.y-north)/48),cell=j*160+i;
      if(lastCell!==cell){
        lastCell=cell;
        if(!data.seen.has(cell)){data.seen.add(cell);dirty=true;save()}
        tail.push({x:p.x,y:p.y});if(tail.length>150)tail.shift();
      }
      for(const camp of s.journey?.camps||[]){
        if(Districts.allowed(s,camp.x,camp.y)&&!data.camps.has(camp.id)&&hypot(camp.x-p.x,camp.y-p.y)<142){
          data.camps.add(camp.id);save();s.onDiscover?.(camp);
        }
      }
      if(s.lens&&s.hover){
        if(lastLens===s.hover)watched+=dt*(s.lens.glass?2:1);
        else{watched=0;lastLens=s.hover}
        if(watched>=1){record(s.hover);observe(s.hover,2);Gear.mark(s,s.hover);watched=-100}
      }else lastLens=null;
      if((clock+=dt)>1.8){clock=0;flush()}
    }
    function record(b){
      observe(b,1);
      // A habitat is a district observed on foot, never a moving pointer.
      const x=R(b.x/96)*96,y=R(b.y/96)*96;
      if(data.habitats.some(h=>h.kind===b.kind&&hypot(h.x-x,h.y-y)<205))return;
      data.habitats.push({x:clamp(x,west+8,Land.east-8),y:clamp(y,north+8,Land.south-8),kind:b.kind});
      save();
    }
    function rebuild(){
      if(!full){
        full=chart();blank=parchment();
        // A pale printed relief stays visible across the whole sheet.
        // Walking the ground adds saturated detail and field observations.
        const paper=blank.getContext('2d');
        paper.globalAlpha=.64;paper.drawImage(full,0,0);paper.globalAlpha=1;
      }
      const ctx=layer.getContext('2d'),m=mask.getContext('2d');
      ctx.clearRect(0,0,W,H);m.clearRect(0,0,W,H);
      for(const v of data.seen){
        const x=(v%160)*4+2,y=F(v/160)*4+2;
        const r=m.createRadialGradient(x,y,9,x,y,18);
        r.addColorStop(0,'#fff');r.addColorStop(.58,'#ffffffe1');r.addColorStop(1,'#ffffff00');
        pen(m,x-18,y-18,36,36,r);
      }
      ctx.drawImage(full,0,0);ctx.globalCompositeOperation='destination-in';ctx.drawImage(mask,0,0);
      ctx.globalCompositeOperation='destination-over';ctx.drawImage(blank,0,0);ctx.globalCompositeOperation='source-over';
      dirty=false;
    }
    const factor=()=>WW/(Land.east-west)*view.zoom;
    const xy=p=>[R(X+WW/2+(p.x-view.x)*factor()),R(Y+HH/2+(p.y-view.y)*factor())];
    // At a wide zoom, a remembered habitat and the clue that created it
    // often cover each other. Keep the precise clue and reveal both on zoom.
    function habitatPins(){
      const q=s.quest,near=q.sites.filter(a=>a.found);
      if(!q.done)near.push(Quests.next(q));
      const r=19/factor();
      return data.habitats.filter(h=>!near.some(p=>hypot(p.x-h.x,p.y-h.y)<r));
    }
    const unproject=(x,y)=>({x:R(view.x+(x-X-WW/2)/factor()),y:R(view.y+(y-Y-HH/2)/factor())});
    function fit(){
      const w=(Land.east-west)*.5/view.zoom,h=(Land.south-north)*.5/view.zoom;
      view.x=clamp(view.x,west+w,Land.east-w);
      view.y=clamp(view.y,north+h,Land.south-h);
    }
    const mapGoal=()=>s.tale?.guided?s.tale.lead():Requests.pin(s)?Villagers.spot(Requests.pin(s)):Requests.next(s)||Quests.next(s.quest);
    function clue(site){
      const task=Requests.ongoing(s);
      if(!task)return site;
      const evidence=s.roaming.traces.find(b=>b.id===task.target&&b.site===task.sites.indexOf(site));
      return {...site,story:Requests.job(s).name,evidence:evidence||{...site,id:task.target,kind:Requests.job(s).kind}};
    }
    function focus(){
      const q=s.tale?.guided?{sites:[]}:Requests.ongoing(s)||(Requests.pin(s)?{sites:[]}:s.quest),site=mapGoal()||s.camp;
      const points=[s.hero,site,...q.sites.filter(a=>a.found),...(s.tale?.cat?.map()||[])];
      const x=points.map(a=>a.x),y=points.map(a=>a.y);
      const left=min(...x),right=max(...x),top=min(...y),bottom=max(...y);
      const zoom=clamp(min(6540/(right-left+540),3620/(bottom-top+490)),1,6.4);
      view={x:(left+right)/2,y:(top+bottom)/2,zoom};fit();
    }
    function wheel(x,y,d){
      if(editing||!api.opened||!inside(x,y,X,Y,WW,HH))return;
      const p=unproject(x,y);
      view.zoom=clamp(view.zoom*(d<0?1.33:1/1.33),1,9);
      const q=unproject(x,y);view.x+=p.x-q.x;view.y+=p.y-q.y;fit();
    }
    function open(){
      if(dirty)rebuild();
      view.zoom=1;fit();
      album=false;detail=null;api.opened=true;selected=null;drag=null;hover=null;flush();
    }
    function close(){
      api.opened=false;drag=null;selected=null;hideEditor();flush();
    }
    function hideEditor(){
      memo.blur();memo.hidden=true;memo.value='';editing=null;
    }
    function edit(pin){
      selected=null;editing=pin;
      memo.value=pin.text||'';memo.hidden=false;
      memo.focus({preventScroll:true});memo.select();
    }
    function saveNote(){
      if(!editing)return;
      const pin=editing;pin.text=memo.value.trim().slice(0,45)||'내 표식';
      if(!data.notes.includes(pin))data.notes.push(pin);
      hideEditor();save();flush();selected=pin;MarshAudio.play('page');
    }
    function keyDown(e){
      if(editing){
        if(e.isComposing||e.keyCode===229)return;
        if(e.code==='Enter'){e.preventDefault();saveNote()}
        if(e.code==='Escape'){e.preventDefault();hideEditor()}
        return;
      }
      if(e.code==='Tab'){if(!e.repeat){selected=detail=null;album=!album;MarshAudio.play('page')}return}
      if(e.code==='Equal'||e.code==='NumpadAdd')wheel(341,253,-1);
      else if(e.code==='Minus'||e.code==='NumpadSubtract')wheel(341,253,1);
      else if(e.code==='Home')focus();
      else if(e.code==='Digit0'){view.zoom=1;fit()}
    }
    function hit(x,y,spots,r){
      return spots.find(p=>{const [a,b]=xy(p);return hypot(x-a,y-b)<r});
    }
    function center(o){
      view={x:o.x,y:o.y,zoom:7.2};fit();MarshAudio.play('page');
    }
    const shortcuts=[
      {id:'self',text:'내 위치',x:53,w:98,color:'#ef7134'},
      {id:'jeep',text:'지프',x:156,w:76,color:'#92cbac'},
      {id:'base',text:'본부',x:237,w:76,color:'#ffcf5a'}
    ];
    function locate(id){
      const o=id==='self'?s.hero:id==='base'?s.camp:s.journey.car;
      album=false;selected=o===s.hero?null:o;detail=null;center(o);
    }
    // Each dot stays exactly on its geographic location. The label has
    // its own hit box, especially important at the southern car park.
    // Keep the field notes at their surveyed coordinates. Close landmarks
    // share a numbered pin at wide zoom and separate on the next view.
    let plotted=[];
    function landmarks(){
      const all=[];
      const add=(type,o)=>{
        const [x,y]=xy(o);
        if(!inside(x,y,X-10,Y-10,WW+20,HH+20))return;
        const group=view.zoom<5&&all.find(p=>abs(p.x-x)<24&&abs(p.y-y)<21);
        if(group){group.count++;return}
        all.push({type,o,x,y,count:1});
      };
      for(const o of data.notes)add('note',o);
      for(const o of s.journey.camps)if(data.camps.has(o.id))add('camp',o);
      if(!s.tutorial){
        for(const p of Discoveries.list)if(Discoveries.found(s,p))add('place',p);
        for(const p of s.frontier.dens)add('den',p);
      }
      for(const o of habitatPins())add('animal',o);
      return all;
    }
    function markerAt(x,y){
      let best,distance=14;
      for(const p of plotted){
        const d=hypot(x-p.x,y-p.y);
        if(d<distance||p.count>1&&hypot(x-p.x-10,y-p.y+7)<10){
          best=p;distance=d;
        }
      }
      return best;
    }
    function waypoints(points=plotted){
      const car=s.journey.car;
      const spots=[s.hero,car,s.camp];
      const pins=shortcuts.map((a,i)=>{
        const o=spots[i],[x,y]=xy(o),ride=!i&&car.driving;
        return {...a,x,y,ride,w:ride?113:i?72:96};
      }).filter(p=>!(p.id==='jeep'&&car.driving)&&inside(p.x,p.y,X-1,Y-1,WW+2,HH+2));
      const obstacles=[...pins];
      if(!s.tutorial)for(const v of Districts.areas){
        if(!Districts.open(s,v.id)||view.zoom<=2.6&&Contracts.jobs[s.frontier.pin]?.zone!==v.id)continue;
        const [a,b]=xy(v);
        obstacles.push({x:a+26,y:b-20},{x:a-26,y:b-20},{x:a,y:b});
      }
      const goal=mapGoal();
      if(goal){
        const [x,y]=xy(goal);
        obstacles.push({x,y});
      }
      for(const pin of pins){
        const {x,y,w,id}=pin;
        const dir=(id==='jeep'?car.x<=s.hero.x:car.x>s.hero.x)?-1:1;
        const gap=dir*(w/2+19);
        const side=[[gap,-6],[gap,-30],[gap,25],[-gap,-6],[-gap,-36],[-gap,26]];
        const vertical=[[0,-35],[0,35],[gap,-61],[-gap,-61],[gap,61],[-gap,61],[0,-73],[0,73]];
        const offsets=id==='base'?[...vertical,...side]:[...side,...vertical];
        let best=Infinity;
        for(const [dx,dy] of offsets){
          const a=R(clamp(x+dx,X+w/2+4,X+WW-w/2-4)),b=R(clamp(y+dy,Y+17,Y+HH-18));
          let cost=abs(a-x-dx)+abs(b-y-dy)+hypot(a-x,b-y)*.12;
          for(const pt of obstacles){
            if(abs(a-pt.x)<w/2+12&&abs(b-pt.y)<23)cost+=400;
          }
          for(const m of points)if(abs(a-m.x)<w/2+11&&abs(b-m.y)<25)cost+=85;
          for(const placed of pins){
            if(placed===pin)break;
            if(abs(a-placed.a)<(w+placed.w)/2+6&&abs(b-placed.b)<33)cost+=1000;
          }
          if(cost<best){best=cost;pin.a=a;pin.b=b}
          if(best<10)break;
        }
      }
      return pins;
    }
    function inLabel(p,x,y){return inside(x,y,p.a-p.w/2,p.b-14,p.w,28)}
    function press(x,y,button){
      if(!editing&&api.bookTab>=0&&inside(x,y,329,466,203,28))return 'book';
      if(inside(x,y,881,36,35,36))return 'close';
      if(editing){
        if(inside(x,y,675,412,110,41))hideEditor();
        else if(inside(x,y,796,412,109,41))saveNote();
        return;
      }
      if(inside(x,y,805,38,66,36)){
        album=selected?false:!album;detail=selected=null;MarshAudio.play('page');return;
      }
      if(album){
        if(detail&&inside(x,y,676,412,230,41)){detail=null;return}
        if(!detail&&inside(x,y,674,127,232,290)){
          detail=guide[F((y-127)/58)];MarshAudio.play('page');return;
        }
      }
      if(!album&&!selected){
        const q=s.quest,goal=mapGoal();
        if(s.tale?.guided&&x>=670){
          if(inside(x,y,675,407,229,46)){s.tale.guide(false);focus();return}
          if(inside(x,y,675,351,229,46)){if(goal)center(goal);else focus()}
          return;
        }
        if(Requests.pin(s)){
          if(inside(x,y,675,407,229,46)){s.frontier.pin=-1;s.saveRequested=true;focus();return}
          if(inside(x,y,675,351,229,46)){center(goal);return}
        }else if(Requests.ongoing(s)){
          const a=Requests.ongoing(s);
          if(inside(x,y,674,411,232,57)){center(goal);return}
          if(inside(x,y,675,305,229,100)){
            const item=a.sites[F((y-305)/25)];
            if(item?.found){selected=clue(item);center(item)}
            else if(item===goal)center(item);
            return;
          }
        }
        if(!Requests.pin(s)&&!Requests.ongoing(s)&&inside(x,y,675,287,229,120)){
          const site=q.sites[F((y-287)/24)];
          if(site?.found){selected=site;center(site)}
          else if(site&&goal===site)center(site);
          return;
        }
        if(inside(x,y,674,411,232,57)){
          if(s.frontier.settled&&api.bookTab>=0&&!Requests.pin(s))return 'book';
          center(goal||s.camp);return
        }
      }
      if(selected){
        if(inside(x,y,676,412,230,41)){if(selected.evidence)focus();selected=null;return}
        if(!s.tutorial&&data.notes.includes(selected)){
          if(inside(x,y,675,355,110,39)){edit(selected);return}
          if(inside(x,y,796,355,109,39)){
            data.notes.splice(data.notes.indexOf(selected),1);save();flush();selected=null;return;
          }
        }
      }
      if(inside(x,y,434,43,70,33)){view.zoom=1;fit();return}
      if(inside(x,y,510,43,47,33)){focus();return}
      if(inside(x,y,560,43,32,33)){wheel(341,253,1);return}
      if(inside(x,y,597,43,32,33)){wheel(341,253,-1);return}
      for(const a of shortcuts)if(inside(x,y,a.x,427,a.w,30)){locate(a.id);return}
      if(inside(x,y,X,Y,WW,HH)&&!button)drag={x,y,a:view.x,b:view.y,moved:false};
    }
    function move(x,y){
      hover={x,y};
      if(!drag)return;
      if(!drag.moved&&hypot(x-drag.x,y-drag.y)<4)return;
      drag.moved=true;
      view.x=drag.a+(drag.x-x)/factor();view.y=drag.b+(drag.y-y)/factor();fit();
    }
    function drop(x,y){
      if(!drag)return;
      const click=!drag.moved&&inside(x,y,X,Y,WW,HH);drag=null;
      if(!click)return;
      const pins=waypoints();
      const pin=pins.find(p=>inLabel(p,x,y))||
        pins.sort((a,b)=>hypot(x-a.x,y-a.y)-hypot(x-b.x,y-b.y)).find(p=>hypot(x-p.x,y-p.y)<7);
      if(pin){locate(pin.ride?'jeep':pin.id);return}
      if(s.tale?.guided){
        const site=hit(x,y,s.tale.cat?.map()||[],10);
        if(site){
          album=false;detail=selected=null;s.tale.cat.pin(site);center(site);return;
        }
      }
      const at=markerAt(x,y);
      if(at&&at.count>1){center(at.o);return}
      if(s.tale?.guided&&mapGoal()&&hit(x,y,[mapGoal()],11)){center(mapGoal());return}
      const site=!s.tale?.guided&&hit(x,y,(Requests.ongoing(s)||s.quest).sites.filter(a=>a.found),10);
      const selectedSpot=(at?.type==='note'?at.o:null)||(site&&clue(site))||at?.o;
      if(selectedSpot){album=false;selected=selectedSpot;MarshAudio.play('page');return}
      if(!s.tutorial){album=false;edit(unproject(x,y))}
    }
    let grain;
    function binding(g,rect,cut){
      rect(0,0,960,540,'#130e0cb5');
      cut(23,22,914,504,'#170f0b9c',8);
      cut(24,15,912,504,'#352016',8);
      cut(28,18,904,497,'#814128',6);
      cut(32,22,896,489,'#a36335',6);
      cut(35,25,890,482,'#936239',4);
      cut(37,28,886,476,'#c09459',5);
      cut(38,27,884,473,paper,5);
      if(!grain){
        grain=canvas(882,470);
        const grainCtx=grain.getContext('2d'),rng=random(42);
        for(let i=0;i<49000;i++)pen(grainCtx,1+rng()*878,1+rng()*468,1+F(rng()*3),1,rng()>.5?'#9e572016':'#fffae124');
      }
      g.drawImage(grain,39,28);
      for(const x of [38,642,651,921]){
        const dark=g.createLinearGradient(x-17,0,x+17,0);
        dark.addColorStop(0,'#5b290e00');dark.addColorStop(.5,'#5b290e34');dark.addColorStop(1,'#5b290e00');
        rect(max(x-17,38),30,x===38||x===921?17:34,468,dark);
      }
      rect(645,27,3,474,'#845636');rect(648,28,2,473,'#f8dfa4');
      for(let i=0;i<11;i++){
        const y=50+43*i;
        cut(638,y,19,6,'#634329',2);rect(637,y,20,2,'#c79965');
        rect(638,y,6,1,cream);
      }
    }
    function compass(g,x,y,label){
      g.save();g.translate(x,y);g.globalAlpha=.83;
      g.strokeStyle='#644323ad';g.lineWidth=1;
      for(const r of [19,22]){g.beginPath();g.arc(0,0,r,0,PI*2);g.stroke()}
      for(let j=0;j<4;j++){
        const length=j===0?30:23;
        for(let i=0;i<length;i++){
          const r=R(5*(1-i/length));
          pen(g,-r,-i,r+1,1,j===0?red:ink);pen(g,1,-i,r,1,cream);
        }
        g.rotate(PI/2);
      }
      pen(g,-2,-2,5,5,ink);pen(g,-1,-1,3,3,paper);
      label('N',0,-39,16,ink);g.restore();
    }
    // Reconstruct only the sections bounded by two inspected signs. Neither
    // unseen ground ahead nor the moving animal is drawn on the paper.
    function surveyedTrail(g,q){
      if(!q.plan||q.count<2)return;
      for(let i=1;i<q.sites.length;i++){
        const a=q.sites[i-1],b=q.sites[i];
        if(!a.found||!b.found)continue;
        const path=q.route.slice(a.step,b.step+1).map(([x,y])=>xy({x,y}));
        g.save();
        g.beginPath();
        for(const [x,y] of path)g.lineTo(x,y);
        g.lineJoin='round';g.lineCap='round';
        g.strokeStyle='#ffedbc96';g.lineWidth=3;g.stroke();
        g.setLineDash([3,4]);g.strokeStyle=teal;g.lineWidth=1.6;g.stroke();
        let next=19;
        for(let j=1;j<path.length;j++){
          const [x,y]=path[j-1],[u,v]=path[j];
          const dx=u-x,dy=v-y,len=hypot(dx,dy);
          for(;next<len;next+=26){
            const px=x+dx*next/len,py=y+dy*next/len;
            if(hypot(px-path.at(-1)[0],py-path.at(-1)[1])<13)continue;
            Trails.ink(g,{x:px,y:py,dx,dy,kind:q.kind,type:'print',id:q.targetId},teal,cream,true);
          }
          next-=len;
        }
        g.restore();
      }
    }
    function render(g,{word,rect,icon,cut}){
      const print=(a,x,y,z=16,c=ink,align='center')=>word(a,x,y,z,c,align,0);
      const fitText=(a,x,y,w,z=16,c=ink,align='left')=>{
        print(a,x,y,MenuArt.fit(g,a,w,z,1),c,align);
      };
      const over=(x,y,w,h)=>hover&&inside(hover.x,hover.y,x,y,w,h);
      let clickable=false;
      const actionAt=(x,y,w,h)=>{
        if(!over(x,y,w,h))return false;
        clickable=true;return true;
      };
      const tab=(x,y,w,h,text,active=false,clr=teal)=>{
        const hot=actionAt(x,y,w,h);
        cut(x,y,w,h,hot?brown:clr,3);
        cut(x+1,y+1,w-2,h-2,active?hot?brown:clr:hot?'#fed796':'#e4bd7b',3);
        print(text,x+w/2,y+h/2,16,active?cream:ink);
      };
      const marker=(x,y,color)=>{
        cut(x-5,y-5,11,11,ink,3);cut(x-4,y-4,9,9,color,2);
        rect(x-2,y+5,5,3,ink);rect(x-1,y+8,3,2,ink);
        rect(x-2,y-2,3,3,'#fff4d3');
      };
      binding(g,rect,cut);
      print('탐험 지도',56,59,24,ink,'left');
      rect(179,47,1,23,'#96634398');
      fitText(s.region+'  ·  '+s.weather.name,196,60,225,16,teal);
      if(!editing){
        tab(434,43,70,33,'전체',view.zoom===1);
        tab(510,43,47,33,'목표');tab(560,43,32,33,'−');tab(597,43,32,33,'+');
      }
      rect(X-5,Y-5,WW+10,HH+10,'#8b6034');rect(X-4,Y-4,WW+8,HH+8,'#f8e4b6');rect(X-2,Y-2,WW+4,HH+4,brown);
      g.save();g.beginPath();g.rect(X,Y,WW,HH);g.clip();
      plotted=landmarks();
      const pins=waypoints(),zones=[],zoneNotes=[];
      const reserved=pins.map(p=>[p.a,p.b,p.w,28]);
      const reserve=(x,y,w=22,h=20)=>reserved.push([x,y,w,h]);
      const clear=(x,y,w,h)=>!reserved.some(([u,v,a,b])=>abs(x-u)<(w+a)/2+3&&abs(y-v)<(h+b)/2+2);
      function labelBox(x,y,w,area,h=21){
        const [l,t,r,b]=area||[X,Y,X+WW,Y+HH];
        const left=max(X,l)+w/2+2,right=min(X+WW,r)-w/2-2;
        const pad=Math.ceil(h/2)+1,top=max(Y,t)+pad,bottom=min(Y+HH,b)-pad;
        if(left>right||top>bottom)return;
        const u=clamp(x,left,right),v=clamp(y,top,bottom);
        for(const [dx,dy] of [[0,0],[0,-23],[0,23],[-26,0],[26,0],[-30,-23],[30,-23],[-30,23],[30,23],[0,-46],[0,46],[-62,0],[62,0]]){
          const a=R(clamp(u+dx,left,right)),z=R(clamp(v+dy,top,bottom));
          if(clear(a,z,w,h)){reserve(a,z,w,h);return [a,z]}
        }
        // A full map with many discoveries can leave only a narrow gap along
        // a border. Try the nearest open rectangle within the district.
        if(!area)return;
        const xs=[Math.ceil(left),Math.floor(right),R(u)],ys=[Math.ceil(top),Math.floor(bottom),R(v)];
        for(const [a,b,ww,hh] of reserved){
          const dx=(ww+w)/2+3,dy=(hh+h)/2+2;
          if(a+dx<left||a-dx>right||b+dy<top||b-dy>bottom)continue;
          if(a-dx>=left)xs.push(Math.floor(a-dx));
          if(a+dx<=right)xs.push(Math.ceil(a+dx));
          if(b-dy>=top)ys.push(Math.floor(b-dy));
          if(b+dy<=bottom)ys.push(Math.ceil(b+dy));
        }
        let best,dist=Infinity;
        for(const a of xs)for(const b of ys){
          const d=(a-u)**2+(b-v)**2;
          if(d<dist&&clear(a,b,w,h)){dist=d;best=[a,b]}
        }
        if(best){reserve(...best,w,h);return best}
      }
      for(const p of pins)reserve(p.x,p.y,13,13);
      for(const p of plotted)reserve(p.x,p.y,p.count>1?31:21,p.count>1?25:18);
      const x0=(view.x-west)/unit-W/(2*view.zoom),y0=(view.y-north)/unit-H/(2*view.zoom);
      g.imageSmoothingEnabled=false;g.drawImage(layer,x0,y0,W/view.zoom,H/view.zoom,X,Y,WW,HH);
      if(!s.tutorial)for(const o of Districts.areas){
        const [left,top]=xy({x:o.l,y:o.t}),[right,bottom]=xy({x:o.r,y:o.b});
        const locked=!Districts.open(s,o.id);
        if(right<X||left>X+WW||bottom<Y||top>Y+HH)continue;
        if(locked)rect(left,top,right-left,bottom-top,'#44352382');
        g.save();g.setLineDash([3,4]);g.strokeStyle='#53402985';g.lineWidth=1;
        g.strokeRect(left+.5,top+.5,right-left-1,bottom-top-1);g.restore();
        const label=o.name;
        const [x,y]=xy({x:(o.l+o.r)*.5,y:o.t+(o.id?(o.b-o.t)*.47:220)});
        if((view.zoom<1.8||locked)&&x>X+44&&x<X+WW-44&&y>Y+10&&y<Y+HH-9){
          zones.push({label,x,y,locked,area:[left,top,right,bottom]});
        }
      }
      for(let i=1;!s.tutorial&&i<tail.length;i++){
        const prev=tail[i-1],p=tail[i];
        if(hypot(prev.x-p.x,prev.y-p.y)>90)continue;
        const [a,b]=xy(prev),[x,y]=xy(p);
        line(g,a,b,x,y,'#662e1980',1);
        rect(x-1,y-1,3,3,'#854927be');
      }
      const q=s.quest,goal=mapGoal(),job=Requests.job(s),chosen=Requests.pin(s),story=s.tale?.guided;
      if(story){
        for(const spot of s.tale.cat?.map()||[]){
          const [x,y]=xy(spot);reserve(x,y,20,20);
          if(spot.pinned)cut(x-11,y-11,23,23,'#ffd777',4);
          cut(x-8,y-8,17,17,spot.seen?teal:red,3);print(spot.pinned?'◆':spot.seen?'✓':'?',x,y,15,cream);
          if(view.zoom>2.5)zoneNotes.unshift([x,y-21,spot.name]);
        }
      }else if(job){
        const sites=Requests.ongoing(s).sites.map((site,step)=>({...site,step}));
        surveyedTrail(g,{plan:true,kind:job.kind,count:sites.length,sites,route:sites.map(o=>[o.x,o.y]),targetId:s.frontier.active.target});
      }else if(!chosen)surveyedTrail(g,q);
      if(goal){
        const [x,y]=xy(goal);
        reserve(x,y,24,24);
        const radius=clamp(factor()*(story?goal.radius||71:Requests.ongoing(s)?goal.habitat?176:62:Quests.confirmed(q)?232:85),16,130);
        g.save();g.translate(x,y);
        g.beginPath();g.ellipse(0,0,radius,radius*.83,-.16,0,PI*2);
        g.fillStyle='#c9601730';g.fill();
        g.strokeStyle=red;g.lineWidth=2;g.setLineDash([6,3]);g.stroke();
        g.restore();
        if(story?goal.id===undefined||!s.tale.cat?.map().length:!chosen)print(goal.contact||goal.village?'!':'?',x,y,23,red);
      }
      for(const {o:p,x,y,type,count} of plotted){
        if(type==='animal'){
          cut(x-9,y-9,18,18,teal,4);icon('paw',x,y,1,false);
        }else if(type==='camp'){
          cut(x-12,y-9,25,18,ink,4);icon('tent',x,y-1,1.5,false);
        }else if(type==='place'){
          cut(x-9,y-9,19,19,'#74412a',4);print('★',x,y+1,14,'#ffe4a5');
          if(view.zoom>4)zoneNotes.push([x,y-22,p.name]);
        }else if(type==='den'){
          cut(x-11,y-9,23,17,'#f8dd9f',4);cut(x-10,y-8,21,15,'#663e2d',4);
          cut(x-5,y-4,11,11,'#31221f',3);rect(x-6,y+5,13,2,'#d49750');
          if(view.zoom>4)zoneNotes.push([x,y-22,s.species[p.kind].name+' 보금자리']);
        }else marker(x,y,red);
        if(count>1){
          const n=count>99?'99+':String(count),w=10+7*n.length;
          cut(x+9-w/2,y-16,w,16,ink,3);cut(x+10-w/2,y-15,w-2,14,'#ffdc7e',3);
          print(n,x+9,y-8,14,ink);
        }
      }
      if(!story&&!chosen)for(const site of (Requests.ongoing(s)||q).sites)if(site.found){
        const [x,y]=xy(site);
        reserve(x,y,16,16);cut(x-7,y-7,15,15,teal,3);line(g,x-4,y,x-1,y+3,cream,2);line(g,x-1,y+3,x+4,y-4,cream,2);
      }
      for(const o of Districts.areas)if(Districts.open(s,o.id)&&!s.tutorial){
        const [x,y]=xy(o),pin=Contracts.jobs[s.frontier.pin];
        const show=!story&&pin?.zone===o.id&&!Requests.ongoing(s);
        if((view.zoom>2.6||show)&&inside(x,y,X,Y,WW,HH)){
          reserve(x,y);cut(x-10,y-10,21,21,show?'#873628':'#3e5a45',4);
          print('!',x+1,y,18,cream);
          if(view.zoom>3||show&&view.zoom>=1.8)zoneNotes.unshift([x,y-23,o.village]);
        }
        if(show){const [u,v]=xy(Villagers.spot(pin));cut(u-4,v-4,9,9,red,2)}
      }
      for(const [x,y,title] of zoneNotes){
        const w=Math.ceil(MenuArt.width(g,title,15))+12,p=labelBox(x,y,w);
        if(!p||hypot(p[0]-x,p[1]-y)>40)continue;
        cut(p[0]-w/2,p[1]-10,w,21,'#fbe7b7ed',3);print(title,p[0],p[1],15,ink);
      }
      for(const z of zones){
        const {label,locked}=z,padding=locked?30:14;
        let w=Math.ceil(MenuArt.width(g,label,15))+padding,rows=[label],h=21;
        let p=labelBox(z.x,z.y,w,z.area);
        if(!p&&label.includes(' ')){
          rows=label.split(' ');h=21+16*(rows.length-1);
          w=Math.ceil(max(...rows.map(row=>MenuArt.width(g,row,15))))+padding-4;
          p=labelBox(z.x,z.y,w,z.area,h);
        }
        if(!p)continue;
        const [x,y]=p;
        cut(x-w/2,y-F(h/2),w,h,locked?'#402d20eb':'#fce3aae8',3);
        rows.forEach((row,i)=>print(row,x+(locked?8:0),y+1+16*i-8*(rows.length-1),15,locked?'#fbeabd':ink));
        if(locked){
          rect(x-w/2+9,y-6,6,6,'#efc679');rect(x-w/2+10,y-5,4,5,ink);
          rect(x-w/2+7,y-1,10,7,'#efc679');rect(x-w/2+11,y+1,2,3,ink);
        }
      }
      if(editing){const [x,y]=xy(editing);marker(x,y,red)}
      function symbol(id,x,y){
        if(id==='self'){
          cut(x-6,y-4,12,11,'#74311f',2);rect(x-4,y-1,9,7,'#fbc789');
          rect(x-3,y+1,2,2,ink);rect(x+2,y+1,2,2,ink);
          cut(x-6,y-8,12,7,'#ef8d20',2);rect(x-3,y-8,5,2,'#ffcf49');
          rect(x-8,y-3,16,3,'#ffb734');rect(x-4,y+6,9,2,'#eb5a25');
        }else if(id==='jeep'){
          cut(x-10,y-3,20,8,'#a8bf6a',2);cut(x-9,y-7,14,8,'#d0d588',2);
          rect(x-7,y-5,5,4,'#43605d');rect(x,y-5,3,4,'#38514a');
          rect(x-9,y+2,18,2,'#788644');rect(x+8,y-2,2,3,cream);
          for(const dx of [-7,3]){
            cut(x+dx,y+2,6,6,'#211c1c',1);rect(x+dx+2,y+4,2,2,'#e6ce92');
          }
        }else{
          rect(x-7,y-1,15,9,'#db9050');rect(x-3,y+2,5,6,'#6b3b2b');
          rect(x+3,y+1,3,3,'#fff3a9');rect(x-6,y+1,2,3,'#ffce72');
          rect(x+4,y-8,3,7,'#f9bb6b');
          for(let j=0;j<8;j++)rect(x-j-2,y-8+j,2*j+5,2,j===7?'#8e4225':'#e76c31');
          line(g,x-9,y-1,x,y-9,'#ffdc89',2);line(g,x+1,y-9,x+10,y-1,'#ffc35e',2);
        }
      }
      if(clear(X+WW-41,Y+50,60,82))compass(g,X+WW-41,Y+57,print);
      for(const {x,y,a,b} of pins){
        line(g,x-1,y-1,a-1,b-1,'#3f291e',3);line(g,x,y,a,b,cream);
      }
      let onLabel=false;
      for(const p of pins){
        const {id,x,y,w,a,b,color,ride}=p,left=R(a-w/2);
        const hot=!editing&&hover&&inLabel(p,hover.x,hover.y);
        if(hot)onLabel=true;
        cut(left,b-11,w,27,'#44241470',5);
        cut(left,b-14,w,28,hot?'#fffbcc':'#392419',4);
        cut(left+1,b-13,w-2,26,color,4);
        cut(left+2,b-12,w-4,24,hot?'#745135':'#342920',3);
        symbol(ride?'jeep':id,left+16,b);
        print(ride?'나 · 지프':p.text,left+30,b,16,cream,'left');
        const r=id==='self'?6:5;
        cut(x-r,y-r,2*r+1,2*r+1,'#322417',3);
        cut(x-r+1,y-r+1,2*r-1,2*r-1,cream,3);
        cut(x-r+2,y-r+2,2*r-3,2*r-3,id==='self'?red:id==='jeep'?teal:'#de8823',2);
        rect(x-1,y-1,3,3,color);
      }
      const focusPin=!editing&&hover&&!onLabel&&inside(hover.x,hover.y,X,Y,WW,HH)&&markerAt(hover.x,hover.y);
      if(focusPin&&(focusPin.o!==selected||focusPin.count>1)){
        const {o,x,y,count}=focusPin;
        const label=count>1?'표식 '+count+'개  ·  확대':o.text||o.name||(s.species[o.kind]?s.species[o.kind].name+(o.lair?' 보금자리':' 서식지'):'내 표식');
        const clean=label.replace(/\s+/g,' '),short=clean.length>14?clean.slice(0,13)+'…':clean;
        const w=min(224,Math.ceil(MenuArt.width(g,short,15))+22);
        const xx=clamp(x,X+w/2+4,X+WW-w/2-4),yy=y<Y+46?y+32:y-32;
        cut(xx-w/2,yy-13,w,26,'#462d1bf1',4);fitText(short,xx,yy,w-14,15,cream,'center');
      }
      g.restore();
      for(const {id,x,w,text} of shortcuts){
        const hot=!editing&&actionAt(x,427,w,30);
        cut(x,427,w,30,hot?brown:ink,4);
        cut(x+1,428,w-2,28,hot?'#98683d':'#573e2c',4);
        symbol(id,x+19,442);print(text,x+36,442,16,cream,'left');
      }
      rect(325,433,1,19,'#9663439b');
      print('?',342,442,20,red);print('목표',355,442,15,ink,'left');
      icon('tent',411,441,1.35);print('쉼터',427,442,15,ink,'left');
      cut(478,433,18,18,teal,4);icon('paw',487,442,1,false);
      print('서식지',501,442,15,ink,'left');marker(577,440,red);print('메모',592,442,15,ink,'left');
      rect(52,464,577,1,'#95704386');
      const clusters=plotted.some(p=>p.count>1);
      const hint=editing?'메모를 저장하면 지도에 표식이 남습니다.':s.tutorial?'내 위치나 지프, 본부를 눌러 확대하세요.':
        clusters?'숫자 표식 확대  ·  빈 곳에 메모':'빈 곳에 메모  ·  끌어서 이동';
      print(hint,56,481,15,muted,'left');
      if(api.bookTab>=0&&!editing){
        const label=api.bookTab===4?'이야기 수첩':api.bookTab===3?'숲의 기억 보기':api.bookTab===2?(api.bookTarget?'사냥 일지에서 보기':'사냥 일지 전체 보기'):'주민 의뢰 수첩';
        tab(329,466,203,28,(s.pointer.touch?'':'N  ')+label,true);
      }
      if(!s.pointer.touch&&!editing)MenuArt.shortcuts(g,{cut,word},[['M','닫기']],595,481,true);
      print(editing?'표식 메모':selected?'탐사 기록':album?'야생 도감':s.tutorial?'연습 지도':story?'이야기':chosen?'주민 위치':'추적 현황',677,58,22,ink,'left');
      if(!editing)tab(805,38,66,36,album||selected?'추적':'도감',album);
      tab(881,36,35,36,'×',false,brown);
      rect(675,82,230,1,'#90603989');
      if(editing){
        print('지도에 기억할 장소',789,128,19,teal);
        print(Land.location(editing.x,editing.y),789,164,16,brown);
        print(memo.value.length+' / 45자',898,331,15,muted,'right');
        if(!s.pointer.touch)MenuArt.shortcuts(g,{cut,word},[['Esc','취소'],['Enter','저장']],790,373,true);
        tab(675,412,110,41,'취소');tab(796,412,109,41,'저장',true);
      }else if(selected?.evidence){
        const b=selected.evidence;
        fitText((selected.story||q.name)+'   ·   조사한 단서',790,113,226,16,teal,'center');
        fitText(selected.sign,790,151,223,22,brown,'center');
        g.save();g.translate(790,218);g.scale(6,6);
        Trails.ink(g,{...b,x:0,y:0},'#704a28','#c8985c',true);
        g.restore();
        fitText(selected.place,790,276,226,16,teal,'center');
        rect(681,297,220,1,'#9a6e408a');
        const lines=MenuArt.wrap(g,selected.note,212);
        lines.forEach((line,i)=>print(line,790,326+i*24,16,ink));
        tab(676,412,230,41,'추적 현황으로',true);
      }else if(selected){
        const note=data.notes.includes(selected),camp=selected===s.camp;
        print(note?'내 표식':selected.point?'숲의 기억':selected.lair?'보금자리':selected.kind?'서식지 기록':selected===s.journey.car?'지프':camp?'본부':'야영지',790,123,18,muted);
        print(Land.location(selected.x,selected.y),790,160,22,teal);
        if(note){
          const lines=MenuArt.wrap(g,selected.text.replace(/\s+/g,' '),205,16);
          const spacing=min(28,133/max(1,lines.length-1));
          lines.forEach((line,i)=>print(line,690,201+i*spacing,16,ink,'left'));
          if(!s.tutorial){tab(675,355,110,39,'수정');tab(796,355,109,39,'지우기',false,red)}
        }else{
          if(selected.point){
            g.save();g.translate(790,286);g.scale(1.8,1.8);Discoveries.paint(g,selected,s.now,s.sun.night);g.restore();
            print(selected.name,790,324,18,brown);
            fitText(api.bookTab<0?'내린 뒤 길잡이에서 확인하세요.':'길잡이  ·  숲의 기억',790,365,220,16,teal,'center');
          }else if(selected.kind){
            g.save();g.translate(790,268);g.scale(2.2,2.2);Wildlife.draw(g,selected.kind,0,0,1,'idle',0,0,0,'idle',selected.coat);g.restore();
            print(s.species[selected.kind].name,790,286,19,ink);
            print(selected.lair?selected.name:'흔적과 관찰을 기록한 일대',790,323,16,brown);
            if(selected.lair)fitText(selected.kind==='croc'?'한낮의 물결에 주의하세요.':s.species[selected.kind].nocturnal?'해가 지면 활동합니다.':'새벽에 발자국을 찾아보세요.',790,358,223,16,teal,'center');
          }else if(selected===s.journey.car){
            g.save();g.translate(790,272);g.scale(1.9,1.9);
            Arrival.vehicle(g,{...selected,x:0,y:0,hx:1,hy:0},0);g.restore();
            print('연료 '+Math.ceil(selected.fuel*100)+'%  ·  예비 '+selected.reserve+'통',790,309,17,brown);
            print('짐칸 가죽 '+(s.wallet.stores.jeep?.length||0)+'장',790,343,16,teal);
          }else{
            g.save();g.translate(790,255);g.scale(2.4,2.4);
            if(camp)Campsite.draw(g,0,0,.8,.1);
            else Campsite.outpost(g,{...selected,x:0,y:0},.8,.1);
            g.restore();
            fitText(camp?'본부  ·  의뢰 보상과 거래':selected.name,790,290,222,16,ink,'center');
            fitText(camp?s.pointer.touch?'본부에서 쉬어 가세요.':'지도를 닫고 R로 복귀':selected.built?selected.level+'단계  ·  '+Outposts.levels[selected.level]:'빈 야영지',790,328,222,16,brown,'center');
            if(!camp)fitText((selected.fire>0?'모닥불  ·  ':'')+'맡긴 가죽 '+(s.wallet.stores[selected.id]?.length||0)+'장',790,359,222,16,muted,'center');
          }
        }
        tab(676,412,230,41,'추적 현황으로',true);
      }else if(album){
        const status=['미발견','흔적 조사','관찰 완료','사냥 기록'];
        const habitat=entry=>{
          const animal=s.marks.find(a=>a.coat===entry[0]);
          return animal?Land.location(animal.home.x,animal.home.y):entry[3];
        };
        function portrait(coat,kind,x,y,z,revealed){
          g.save();g.translate(x,y);g.scale(z,z);
          if(!revealed)g.globalAlpha=.32;
          Wildlife.draw(g,kind,0,0,-1,'idle',1,0,0,'idle',coat);
          g.restore();
        }
        if(detail){
          const [coat,kind,description]=detail,r=data.journal[coat],level=r?.level||0;
          print(Quests.coats[coat],789,115,25,brown);
          portrait(coat,kind,790,229,2.75,level>=2);
          print(description,789,255,16,ink);
          rect(676,277,228,1,'#92603978');
          print('분포  ·  '+habitat(detail),789,302,16,teal);
          if(r){
            print(r.day+'일차  ·  '+status[level],789,336,17,brown);
            fitText(r.place+'  /  '+r.weather,789,369,219,16,ink,'center');
          }else{
            print('1인칭 시야로 잠시 살펴보면',790,348,15,muted);
            print('이곳에 관찰 기록이 남는다.',790,372,15,muted);
          }
          tab(676,412,230,41,'도감 목록',true);
        }else{
          const n=guide.filter(([coat])=>data.journal[coat]?.level>=2).length;
          print('습지의 희귀종',679,106,17,brown,'left');
          print(n+' / '+guide.length,900,106,17,teal,'right');
          guide.forEach((entry,i)=>{
            const [coat,kind]=entry,r=data.journal[coat],level=r?.level||0,y=127+58*i;
            const hot=actionAt(674,y,232,53);
            cut(674,y,232,53,hot?'#d39958a0':level>=2?'#8f9c5f45':'#caa06e62',3);
            portrait(coat,kind,708,y+44,1.25,level>=2);
            print(Quests.coats[coat],743,y+16,17,ink,'left');
            fitText(level?status[level]+'  ·  '+r.place:habitat(entry)+' 일대',743,y+37,154,15,level?teal:muted);
          });
          print('조준경으로 1초간 관찰하세요.',790,429,15,muted);
          if(api.bookTab===2)print('사냥 일지  ·  전체 '+Object.keys(s.species).length+'종',790,466,15,teal);
        }
      }else if(story){
        const t=s.tale,n=t.current;
        fitText((t.q.chapter+1)+'장   '+t.chapter.title,790,111,224,19,brown,'center');
        print(Districts.areas[t.q.chapter].name,790,141,16,teal);
        g.save();g.translate(677,158);g.scale(2/3,2/3);StoryUI.vignette(g,t.q.chapter,0,0);g.restore();
        fitText(n.name,790,233,218,18,teal,'center');
        const rows=MenuArt.wrap(g,t.cat?.help()||StoryUI.hint(s,n),221,15);
        rows.slice(0,4).forEach((r,i)=>fitText(r,790,258+i*18,220,15,ink,'center'));
        const dest=goal?(goal.name||'조사 구역')+'  ·  '+Quests.bearing(s.hero,goal)+' '+Roaming.metres(s.hero,goal)+' m':'근처에서 기다리기';
        fitText(dest,790,334,225,16,brown,'center');
        tab(676,351,230,41,goal?'조사 구역 확대':'내 주변 보기',true);
        tab(676,407,230,41,job?'주민 의뢰 안내로 전환':'이야기 안내 끄기',false);
        print(s.pointer.touch?'수첩에서 길잡이를 켜세요.':'L로 이야기 수첩 펼치기',790,469,15,muted);
      }else if(chosen){
        const p=Villagers.spot(chosen),o=Districts.areas[chosen.zone];
        fitText(o.name,790,111,224,16,teal,'center');
        fitText(o.village,790,143,218,21,brown,'center');
        g.fillStyle='#8b5b34';g.fillRect(746,158,88,88);
        Conversation.portrait(g,p,748,160,84);
        fitText(chosen.role+'  '+chosen.who,790,260,226,18,ink,'center');
        fitText(chosen.name,790,283,220,16,brown,'center');
        const entry=Requests.progress(s,chosen);
        fitText(entry.label+'  '+entry.name+'  '+entry.count,790,306,224,15,ink,'center');
        print(Quests.bearing(s.hero,p)+'  ·  '+Roaming.metres(s.hero,p)+' m',790,330,16,teal);
        tab(676,351,230,41,'주민 위치 확대',true);
        tab(676,407,230,41,'안내 끄기',false);
        print(s.pointer.touch?'가까이에서 주민을 누르세요.':'가까이에서 E로 대화하세요.',790,469,15,muted);
      }else if(Requests.ongoing(s)){
        const a=Requests.ongoing(s),food=job.type==='food',ready=Requests.ready(s);
        fitText(job.name,790,111,224,21,brown,'center');
        print(job.who+'  ·  '+Requests.timeLabel(job),790,140,16,teal);
        cut(676,154,228,89,'#9b683420',4);
        g.save();g.translate(790,210);
        const scale=min(3.25,51/Wildlife.sizes[job.kind][1],180/Wildlife.sizes[job.kind][0]);
        if(food){
          CampArt.icon(g,'raw',-34,-26,2.5);CampArt.icon(g,'roast',34,-26,2.5);
        }else{
          g.scale(scale,scale);Wildlife.draw(g,job.kind,0,0,-1,'idle',s.now,0,0,'idle',job.coat);
        }
        g.restore();
        fitText(food?'생고기 또는 잘 익은 고기':Requests.trait(job),790,229,220,16,ink,'center');
        const entry=Requests.progress(s,job);
        fitText(entry.label+'  '+entry.name,680,260,175,16,brown,'left');
        print(entry.count,900,260,17,entry.full?teal:red,'right');
        const objective=Requests.objectives(s,job).find(o=>!o.done);
        fitText('목표  '+objective.text,790,286,225,16,teal,'center');
        rect(679,301,220,1,'#86563086');
        if(food){
          const {raw,roast}=s.meals.stock;
          for(const [i,name,n] of [[0,'생고기',raw],[1,'잘 익은 고기',roast]]){
            print(name,685,319+25*i,16,ink,'left');print(n+'점',893,319+25*i,16,brown,'right');
          }
          rect(679,361,220,1,'#86563086');
          print('배낭에 있는 고기',685,382,16,teal,'left');
          print((raw+roast)+'점',893,382,17,teal,'right');
        }else{
          a.sites.forEach((site,i)=>{
            const y=318+i*25,hot=(site.found||site===goal)&&actionAt(675,y-13,229,25);
            const c=site.found?teal:site===goal?red:muted;
            if(hot)cut(675,y-12,229,24,'#98683d30',3);
            print(site.found?'✓':site===goal?'?':'·',689,y,17,c);
            fitText(site.found||site===goal?site.sign:'미확인',708,y,169,16,c);
            if(site.found)print('›',892,y,17,c);
          });
        }
        const target=ready||food?job.who+'  ·  '+Districts.areas[job.zone].village:goal.place;
        const range=Roaming.metres(s.hero,goal);
        const hot=actionAt(674,411,232,57);
        cut(674,411,232,57,hot?'#3e7256':teal,4);
        fitText(target,790,428,218,16,cream,'center');
        fitText((range?Quests.bearing(s.hero,goal)+'  '+range+' m':'바로 근처')+'  ·  확대',790,451,218,15,'#fbd794','center');
      }else{
        print(s.day+'일차',901,104,16,muted,'right');
        print(q.name,679,110,25,brown,'left');
        print(s.species[q.kind].name,679,140,16,teal,'left');
        print(s.tutorial?'튜토리얼':q.reward+' G',901,139,16,brown,'right');
        g.save();g.translate(790,216);g.scale(2.53,2.53);
        Wildlife.draw(g,q.kind,0,0,-1,'idle',1.3,0,0,'idle',q.coat);g.restore();
        fitText(q.feature,789,239,232,16,ink,'center');
        rect(676,253,227,1,'#9673487a');
        fitText('목표  ·  '+(q.done?'본부로 복귀':Quests.confirmed(q)?q.name+' 사냥':'흔적 조사 '+q.count+'/'+q.sites.length),677,274,224,16,teal);
        for(let i=0;i<q.sites.length;i++){
          const item=q.sites[i],y=299+i*24;
          const c=item.found?teal:item===goal?red:muted;
          if((item.found||item===goal)&&actionAt(675,y-12,229,24))cut(675,y-12,229,24,'#98683d23',2);
          if(item.found){
            line(g,680,y,684,y+4,c,2);line(g,684,y+4,691,y-5,c,2);
          }else if(item===goal)print('?',686,y,18,red);
          else rect(685,y-2,4,4,'#a6804c');
          fitText(item.found?item.sign:item===goal?item.place:'미확인',704,y,181,16,c);
          if(item.found)print('>',892,y,16,c);
        }
        const hot=actionAt(674,411,232,57);
        cut(674,411,232,57,hot?'#cb965d':'#caa16a80',4);
        print(s.frontier.settled?'세 마리의 발자취 완료':q.done?'야영지에서 의뢰 정산':Quests.confirmed(q)?'마지막 목격지':'다음 탐색지',790,425,15,brown);
        fitText(s.frontier.settled?'N  주민 의뢰 살펴보기':goal?.place||'R  야영지로 복귀',790,450,217,17,ink,'center');
      }
      const onMap=over(X,Y,WW,HH);
      api.cursor=drag?.moved?'grabbing':clickable||onLabel||focusPin?'pointer':
        !editing&&onMap?view.zoom>1?'grab':'crosshair':'default';
    }
    return api;
  }
  window.Atlas={create};
})();
