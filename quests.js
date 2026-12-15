// A contract refers to one resident, never a species or a bag count.
// The route contains the places this animal actually visited before dawn.
(() => {
  'use strict';
  const hunts=[
    {name:'별등이',kind:'deer',coat:'star',title:'물 건너 별무늬',feature:'옆구리에 별 모양 흰 반점',
      route:[[239,447],[257,428],[258,389],[230,370],[206,348],[179,309],[168,270],[142,235],[157,186],[109,126],[151,68],[180,17],[158,-86],[218,-191],[290,-275],[348,-382]],
      sites:[
        [0,'지프 앞 물가','넓은 발굽','발자국이 징검다리로 향한다.'],
        [3,'징검다리 건너편','젖은 발굽','서쪽 물가를 돌아 북쪽 자작나무 숲으로 이어진다.'],
        [10,'습지 북쪽 자작나무','금빛 털','등에 흰 털이 섞였다. 북쪽 들판에서 풀을 뜯는다.']
      ],habitat:'바람 들판 남쪽',habitatNote:'풀밭에 남은 넓은 발굽을 따라가 보자.',reward:80},
    {name:'은갈기',kind:'boar',coat:'ash',title:'안개 너머의 은빛',feature:'검은 등 위로 솟은 은빛 갈기',
      route:[[175,-89],[267,-172],[188,-261],[40,-301],[-108,-315],[-277,-351],[-476,-346],[-616,-369],[-734,-496],[-779,-610],[-613,-718],[-570,-868],[-699,-895],[-801,-1055],[-976,-1079]],
      sites:[
        [0,'황금 습지 북쪽 길','둥근 발굽','발굽이 북서쪽 여울강을 향한다.'],
        [5,'여울강 동쪽 둔덕','파헤친 흙','뿌리를 캐 먹고 강 서쪽 솔숲으로 건넜다.'],
        [8,'솔바람 숲 남쪽','짧은 은빛 털','안개 폭포 쪽으로 갈수록 나무껍질이 벗겨져 있다.'],
        [11,'안개 폭포 서쪽','긁힌 나무껍질','거친 은빛 털이 묻었다. 북서쪽 솔숲으로 들어갔다.']
      ],habitat:'솔바람 숲 안쪽',habitatNote:'소나무 아래 둥근 발굽과 파인 흙을 살펴보자.',reward:140},
    {name:'달꼬리',kind:'fox',coat:'moon',title:'단풍골의 푸른 그림자',feature:'은회색 털과 새하얀 꼬리 끝',
      route:[[744,61],[741,-49],[692,-181],[783,-308],[891,-300],[974,-231],[1101,-196],[1253,-203],[1367,-279],[1431,-415],[1621,-463],[1717,-623],[1653,-770],[1565,-891],[1421,-939]],
      sites:[
        [0,'황금 습지 북동쪽','가느다란 발자국','습지를 벗어나 북쪽 강굽이로 향한다.'],
        [4,'들판 동쪽 강굽이','작은 깃털','깃털 옆으로 발바닥이 좁은 자국이 이어진다.'],
        [7,'단풍 폭포 서쪽 길','희끗한 꼬리털','북동쪽 단풍나무 사이에 누운 풀이 보인다.'],
        [9,'붉은 단풍골 어귀','눌린 풀','이끼에 작은 발톱 자국이 났다. 북쪽 못으로 가 보자.'],
        [12,'단풍골 작은 못 서쪽','은회색 털','달꼬리가 틀림없다. 북서쪽 골짜기에 굴이 있다.']
      ],habitat:'붉은 단풍골 북쪽',habitatNote:'바위 주변의 가는 발자국과 풀을 살펴보자.',reward:220}
  ];
  const coats={star:'별등이',ash:'은갈기',moon:'달꼬리',soot:'먹빛 토끼',silk:'금깃 두루미'};
  function make(day){
    const h=hunts[day-1];
    const site=(i,place,sign,note)=>({x:h.route[i][0],y:h.route[i][1],place,sign,note,step:i,found:false});
    const sites=h.sites.map(a=>site(...a));
    const habitat=site(h.route.length-1,h.habitat,'서식지',h.habitatNote);
    return {...h,sites,habitat,targetId:null,count:0,last:null,readTime:0,card:0,done:false};
  }
  function next(q){
    if(q.done)return null;
    return q.sites.find(site=>!site.found)||q.habitat;
  }
  const confirmed=q=>q.count===q.sites.length;
  const target=(s,a)=>!!a&&s.quest.targetId===a.id;
  const locked=(s,a)=>target(s,a)&&!confirmed(s.quest);
  const status=q=>q.done?'의뢰 완료':confirmed(q)?'개체 확인':'단서 '+q.count+' / '+q.sites.length;
  const title=(s,a)=>target(s,a)?s.quest.name:coats[a.coat]||s.species[a.kind].name;
  function inspect(s,b){
    const q=s.quest,site=q.sites[b.sign];
    if(!site||!target(s,b)||q.done)return false;
    q.last=site;q.readTime=5.4;
    if(!site.found){
      site.found=true;q.count++;
      MarshAudio.play(confirmed(q)?'identify':'page');
      s.saveRequested=true;
    }
    return true;
  }
  function finish(s,a){
    const q=s.quest;
    if(q.done||!confirmed(q)||!target(s,a))return false;
    q.done=true;q.readTime=0;q.card=5;
    return true;
  }
  function near(s,x,y,r){
    const q=s.quest;
    if(q.done)return;
    return q.sites.find(site=>!site.found&&Math.hypot(site.x-x,site.y-y)<r)?.evidence;
  }
  const heading=['동','남동','남','남서','서','북서','북','북동'];
  function bearing(p,dest){
    const theta=Math.atan2(dest.y-p.y,dest.x-p.x);
    return heading[(Math.round(theta*4/Math.PI)+8)%8]+'쪽';
  }
  function guide(s){
    const q=s.quest,p=s.hero,site=next(q);
    if(!site)return '남쪽 야영지로 돌아가자.';
    const d=Math.hypot(p.x-site.x,p.y-site.y);
    if(confirmed(q)){
      if(d>235)return bearing(p,site)+'  ·  '+site.place+'에서 흔적 찾기';
      return '이 일대에 산다. 멈춰서 주변 소리를 들어 보자.';
    }
    if(d<26)return site.sign+'  ·  '+(s.pointer.touch?'흔적 터치':'E 조사');
    if(d<81)return '이 근처에 '+site.sign+' 흔적이 있다.';
    return bearing(p,site)+'  ·  '+site.place+' 탐색';
  }
  window.Quests={make,coats,next,confirmed,target,locked,status,title,inspect,finish,near,guide,bearing};
})();
