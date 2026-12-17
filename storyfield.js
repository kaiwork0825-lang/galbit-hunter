// Place signs on the same ground as the encounter. A river interrupts
// impressions and the four-toed wolf trail veers off at the torn tree.
(() => {
  'use strict';
  const {sin,cos,min,max,round:R,floor:F,hypot,abs,PI}=Math;
  const {oval,draw}=StoryArt;
  const plans={bank:['croc',8711],pack:['wolf',8712],den:['wolf',8713]};
  function guard(s,n,p){
    if(!plans[n.id])return;
    const [kind,id]=plans[n.id],q=s.tale.q;
    q.guards??={};
    if(q.guards[id]===s.day)return;
    const rng=Ecology.random(s.runSeed^id);
    for(let j=0;j<350;j++){
      const theta=rng()*PI*2,r=(kind==='wolf'?40:20)+rng()*32;
      const x=R(p.x+r*cos(theta)),y=R(p.y+r*sin(theta)),h=Marsh.shore(x,y);
      if(!Ecology.land(x,y)||Districts.index(x,y)!==q.chapter)continue;
      if(kind==='croc'?h> -4||h< -25:h<9)continue;
      s.roaming.sentry(kind,id,x,y);
      q.guards[id]=s.day;break;
    }
  }
  function encounter(s,t,dt){
    if(!t.guided||s.journey.mounted)return;
    const n=t.current;
    if(!plans[n.id])return;
    const a=t.mark(),d=Ecology.dist(s.hero,a);
    if(d>370)return;
    guard(s,n,a);
    if(n.id==='pack'&&d<123&&!t.q.howl){
      t.q.howl=true;
      t.events.fx('howl',a.x);
      s.roaming.spook(a.x,a.y,100);
    }
  }
  const inFrame=(s,a)=>abs(a.x-s.cam.x-240)<313&&abs(a.y-s.cam.y-135)<202;
  function append(s,t,actors){
    if(s.tutorial)return;
    // Leave the abandoned camp and any inspected field objects in place.
    // Only search assistance moves on to the next object.
    for(let k=0;k<=t.q.chapter;k++)for(const n of Storyline.chapters[k].steps){
      if(n===t.current||!n.at||!t.q.read.includes(n.id))continue;
      const area=Districts.areas[k];
      if(s.cam.x>area.r+80||s.cam.x+560<area.l||s.cam.y>area.b+80||s.cam.y+350<area.t)continue;
      const a=t.mark(n,k);
      if(inFrame(s,a))actors.push({...a,taleProp:n,past:true});
    }
  }
  // The first bearing points to a stretch of ground, not to the answer.
  // Reuse these exact points for the map, footprints and directional hints.
  const signs={
    first:['오른발만 세 발가락이다','진흙 위 동그란 자국'],
    bank:['끌린 자국이 물가로 향한다','짓눌린 강풀'],
    reedbed:['물 밖으로 나온 쪽에 물방울이 남았다','거슬러 누운 갈대'],
    burr:['낮은 가지에 털이 스쳤다','부러진 가시'],
    pack:['늑대 자국 사이로 둥근 발이 파고든다','흩어진 늑대 무리'],
    den:['높은 곳의 껍질이 벗겨졌다','나무의 긁힌 자국'],
    water:['새들이 한꺼번에 날아올랐다','바위에 흩어진 깃털'],
    drift:['새 눈이 내리기 전에 멈춘 자국이다','움푹 들어간 눈길']
  };
  function search(s,t){
    const n=t.current;
    if(!signs[n.id])return null;
    if(t.search?.id===n.id)return t.search;
    const a=t.mark(),prev=t.chapter.steps[t.q.index-1],start=prev&&t.mark(prev);
    const base=Math.atan2((start?.y??a.y+13)-a.y,(start?.x??a.x+184)-a.x);
    const isDry=p=>Districts.index(p.x,p.y)===t.q.chapter&&Marsh.shore(p.x,p.y)>1;
    let points,best=-Infinity;
    for(const turn of [0,.44,-.44,.91,-.91,1.52,-1.52,2.41,-2.41,3.14]){
      const path=[];
      for(let k=0;k<13;k++){
        const r=17+k*14,theta=base+turn+.18*sin(k*.7+a.x*.018);
        const x=R(a.x+cos(theta)*r+4*(k%2)),y=R(a.y+sin(theta)*r+3*(k%2));
        if(isDry({x,y}))path.push({x,y,k,theta});
      }
      const score=path.length-abs(turn)*2.7+path.filter(p=>p.k>=3&&p.k<=5).length*2;
      if(score>best&&path.length){points=path;best=score}
    }
    points??=[];
    const mid=points.find(p=>p.k>=3&&p.k<=5)||points[0]||a;
    const area={x:mid.x,y:mid.y,radius:max(94,Ecology.dist(a,mid)+17),search:true,name:'수색 구역'};
    return t.search={id:n.id,points,area,sign:signs[n.id],progress:0};
  }
  function guide(s,t){
    const plot=search(s,t);
    return plot&&!t.q.traces.includes(plot.id)&&!t.near()?plot.area:t.mark();
  }
  function nearby(s,plot,rad){
    let point,range=rad;
    for(const p of plot.points){
      const d=Ecology.dist(s.hero,p);
      if(d<range){range=d;point=p}
    }
    return point;
  }
  function active(s,t){
    if(!t.guided)return false;
    const plot=search(s,t);
    return plot?Ecology.dist(s.hero,plot.area)<285:['charcoal','echo','lair','hunt'].includes(t.current.id);
  }
  function recall(s,t){
    const plot=search(s,t);
    if(!plot||!t.q.traces.includes(plot.id))return;
    const p=nearby(s,plot,TrailGuide.range+1);
    if(p){plot.start=s.now;plot.k=p.k}
  }
  function read(s,t,dt){
    const plot=search(s,t);
    if(!plot||t.q.traces.includes(plot.id))return;
    const ready=TrailGuide.free(s)&&!s.hero.moving&&!s.reading&&!s.near&&!s.threat&&!s.reward;
    const p=ready&&nearby(s,plot,TrailGuide.reach+.001);
    if(plot.point!==p)plot.progress=0;
    plot.point=p;
    if(!p)return;
    plot.progress=min(1,plot.progress+dt/TrailGuide.seconds);
    if(plot.progress>=1-1e-6){
      t.q.traces.push(plot.id);
      s.saveRequested=true;
      recall(s,t);
      t.events.fx('charcoal',s.hero.x);
    }
  }
  function mark(p,plot){
    return {x:p.x,y:p.y,dx:-cos(p.theta),dy:-sin(p.theta),type:'print',
      kind:plot.id==='pack'?'wolf':p.k%2?'tiger':'moon'};
  }
  function highlight(g,s,t){
    const plot=search(s,t);
    if(!plot)return;
    if(!t.q.traces.includes(plot.id)){
      const p=nearby(s,plot,TrailGuide.range+1+28*s.observation);
      if(!p)return;
      TrailLight.stamp(g,mark(p,plot),s.now,1,true);
      if(plot.progress)TrailLight.circle(g,p.x,p.y,plot.progress);
    }else if(s.now-plot.start<3.6){
      for(const p of plot.points){
        const i=plot.k-p.k;
        if(i<0||i>4)continue;
        const age=s.now-plot.start-i*.26,alpha=min(1,age*6,(2.5-age)*1.1);
        if(alpha>0)TrailLight.stamp(g,mark(p,plot),s.now,alpha,age<.58);
      }
    }
  }
  function sense(s,t){
    if(!t.guided)return null;
    const plot=search(s,t);
    if(!plot)return null;
    const a=t.mark(),d=Ecology.dist(s.hero,a);
    if(t.q.traces.includes(plot.id)||d<42){
      return [plot.sign[0],Quests.bearing(s.hero,a)+' '+Roaming.metres(s.hero,a)+' m  ·  '+t.current.name];
    }
    if(nearby(s,plot,TrailGuide.reach+.001))return [plot.sign[1],'잠시 멈춰 발자국의 방향을 읽는다.',plot.progress];
    const p=nearby(s,plot,103);
    if(p)return [plot.sign[1],Quests.bearing(s.hero,p)+'에서 희미한 흔적이 보인다'];
    const area=plot.area;
    return [t.current.name,'수색 구역  ·  '+Quests.bearing(s.hero,area)+' '+Roaming.metres(s.hero,area)+' m'];
  }
  function scatter(g,s,t){
    const n=t.current,plot=search(s,t);
    if(!plot)return;
    const a=t.mark(),hh=s.hero;
    if(!inFrame(s,a)&&Ecology.dist(hh,a)>475)return;
    const wolf=n.id==='pack',ice=n.id==='drift';
    g.save();
    for(const p of plot.points){
      if(!inFrame(s,p))continue;
      g.globalAlpha=s.tracking?.64:ice?.57:.38;
      const shade=ice?'#5d687d':'#432e24';
      Footprints.draw(g,mark(p,plot),10,[shade,null,null,ice?'#fffde4':'#e6c88e']);
      if(wolf&&p.k<6){
        Footprints.draw(g,{kind:'moon',x:a.x-p.k*11+2,y:a.y+p.k*3+2,dx:1,dy:-.27},10,[shade]);
      }
    }
    g.restore();
  }
  function prop(g,s,a){
    const n=a.taleProp,p=draw(g),art=n.art||n.id,x=R(a.x),y=R(a.y),t=s.now;
    const ink='#38251f',bark='#69402d',edge='#c28c4a',lit='#eed488',twig='#765830';
    const seed=Ecology.random(x*81+y*119);
    if(art==='cabin'){SnowCabin.outside(g,s,a);return true}
    if(['wolfden','lair','kiln'].includes(art)){
      Dens.paint(g,s,{x,y,kind:art==='wolfden'?'wolf':'tiger'});
    }
    g.save();g.translate(x,y);
    if(s.hero.y<y&&Ecology.dist(a,s.hero)<30)g.globalAlpha=.55;
    if(art==='wolfden'||art==='prey'||art==='bank'){
      const dx=art==='wolfden'?-12:0,dy=art==='wolfden'?7:0;
      oval(p,dx,dy,21,3,'#301c2066');
      Wildlife.drawFallen(g,art==='wolfden'?'wolf':'deer',dx,dy,1,1,'idle',undefined,.92,true);
      for(let j=0;j<9;j++)p(dx+3+j,dy-2+sin(j)*2,3,1,j%2?'#75352c':'#552727');
      for(let j=0;j<8;j++)p(-22-j*2,1+sin(j*.3)*3,3,1,'#6f543188');
    }else if(art==='reedbed'){
      for(let j=0;j<23;j++){
        const a=seed()*32-15,b=seed()*8-4;
        for(let x=0;x<13;x++)p(a+x,b+x*.4,2,1,seed()>.5?'#92733c':'#dec368');
        p(a+11,b+4,6,2,'#764536');p(a+13,b+4,3,1,'#bc6f37');
      }
    }else if(art==='burr'||art==='scrape'){
      oval(p,0,0,14,3,'#251b1861');
      for(let i=0;i<29;i++){
        const x=sin(i*.14)*2;
        p(x-5,-i,9,1,ink);p(x-4,-i,6,1,bark);p(x-4,-i,2,1,twig);
        if(i<18)for(const sign of [-1,1])p(x+sign*i,-i*1.24,3,3,sign<0?twig:bark);
      }
      if(art==='scrape'){
        for(let j=0;j<3;j++)for(let i=0;i<7;i++)p(-4+j*3+R(i*.5),-17-i,1,2,lit);
      }else{
        for(let j=0;j<9;j++){
          const dx=R(sin(t*3+j*.35)*1.6);
          p(4+j,-11-j+dx,3,2,j%3===0?ink:edge);p(5+j,-12-j+dx,2,1,lit);
        }
      }
    }else if(art==='flag'){
      const w=Moontrail.wind(s);
      oval(p,0,0,10,2,'#31231b66');p(-2,-34,4,35,bark);p(-1,-34,1,33,edge);p(-1,-36,2,3,lit);
      for(let j=0;j<16;j++){
        const off=-32+R(j*(.14+w.y*.17)+sin(t*4-j*.56)*min(1.8,j/5));
        p(R(j*w.x),off,2,7-(j>11?j-11:0),'#aa3521');p(R(j*w.x),off,2,2,'#f57437');
      }
    }else if(art==='blind'){
      for(let j=-4;j<=4;j++){
        const top=-25+R(2*sin(j*4));
        p(j*5,top,5,23,twig);p(j*5,top+1,2,22,edge);
        if(abs(j)<3)p(j*5,-19,5,6,'#302523');
      }
      for(const y of [-26,-11,-3]){p(-24,y,52,4,ink);p(-24,y,50,2,edge)}
      for(let j=0;j<26;j++)p(-24+2*j,-30+seed()*3,3,5,seed()>.46?'#9b893a':'#c4ac4a');
    }else if(art==='cache'||art==='kiln'){
      oval(p,0,-1,21,5,art==='kiln'?'#392b27':'#67432d');
      for(let j=0;j<30;j++)p(seed()*35-18,-5+seed()*8,3,2,art==='kiln'?'#56423a':j%2?'#966639':'#be8f3f');
    }else if(art==='drink'){
      for(let j=0;j<8;j++)p(-14+j*4,-2+sin(j),4,2,j%3?'#685139':'#af8a4e');
      for(let k=0;k<2;k++){g.save();g.translate(k*8-6,k*4-3);g.scale(.38,.38);StoryArt.paw(g);g.restore()}
    }else if(art==='water'){
      for(let j=0;j<9;j++){
        const u=seed()*35-16,v=seed()*13-7;
        p(u,v,4,2,'#d8e5d4');p(u+3,v-2,3,2,'#fff6bc');p(u+6,v-3,3,1,'#4f6760');
      }
    }else{g.restore();return false}
    g.restore();return true;
  }
  window.StoryField={encounter,append,prop,scatter,guide,read,sense,active,highlight,recall};
})();
