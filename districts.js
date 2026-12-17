// The first charter covers every tile from the original three-day game.
// Each adjoining reserve has a ranger station and a separate camp site.
(() => {
  'use strict';
  const areas=[
    ['황금 습지','갈대 나루',-1440,-1620,2400,540, 386,218, 102,-71,'brook'],
    ['여울강 하류','갈대섬 어촌',-3360,-540,-1440,540, -1928,-284, -2753,176,'delta'],
    ['솔바람 숲','잣나무 벌목장',-3360,-1620,-1440,-540, -2112,-1026, -2854,-1336,'sawmill'],
    ['구름 폭포','구름재 산장',-3360,-3780,-720,-1620, -2398,-1940, -1820,-3012,'cloud'],
    ['은달 호수','달물 연구소',-720,-3780,780,-1620, -354,-2260, 422,-3252,'moon'],
    ['별빛 설산','별지기 대피소',780,-3780,4320,-1620, 1550,-2455, 3270,-3132,'summit'],
    ['붉은 단풍령','홍엽 숲길',2400,-1620,4320,-440, 2940,-1285, 3768,-897,'ridge'],
    ['범바위 늪','마지막 나루',2400,-440,4320,540, 2832,156, 3834,304,'tiger']
  ].map(([name,village,l,t,r,b,x,y,cx,cy,camp],id)=>({id,name,village,l,t,r,b,x,y,cx,cy,camp}));
  function index(x,y){
    if(y< -1620)return x< -720?3:x<780?4:5;
    if(x< -1440)return y< -540?2:1;
    if(x>=2400)return y< -440?6:7;
    return 0;
  }
  const at=(x,y)=>areas[index(x,y)];
  const open=(s,i)=>i<=s.frontier.permit;
  const allowed=(s,x,y)=>open(s,index(x,y));
  const camps=areas.slice(1).map(o=>[o.camp,o.cx,o.cy,o.name+' 쉼터']);
  function boundary(s,x,y){
    const a=at(x,y);
    if(open(s,a.id))return '';
    return a.name+'  ·  이야기 '+a.id+'장 또는 '+areas[a.id-1].name+' 전설 사냥으로 개방';
  }
  function reserve(x,y){
    const a=at(x,y);
    return Math.abs(x-a.x)<87&&Math.abs(y-a.y+6)<62;
  }
  // Bend the path around closed districts on the way back to base.
  function home(s,from,to){
    const z=at(from.x,from.y),via=[];
    if(z.id===1)via.push({x:-1312,y:from.y});
    if(z.id===3)via.push({x:-1050,y:-1698});
    if(z.id===5)via.push({x:2020,y:Math.min(-1698,from.y)});
    if(z.id===6)via.push({x:2294,y:from.y});
    const points=[from,...via,to];
    let first,tail;
    for(let i=1;i<points.length;i++){
      const p=Land.route(points[i-1],points[i]);
      if(!first)first=p;else tail.next=p;
      tail=p;while(tail.next)tail=tail.next;
    }
    return first;
  }
  window.Districts={areas,at,index,camps,open,allowed,boundary,reserve,home};
})();
