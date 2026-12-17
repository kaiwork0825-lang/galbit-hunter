// Extra populations are seeded separately for each reserve. Changing a coat
// or opening a distant area must not reshuffle the original marsh census.
(() => {
  'use strict';
  const {floor,min,max,sin,cos,hypot,round}=Math;
  function random(seed){
    return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  }
  const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
  function terrain(kind,x,y){
    const d=Marsh.shore(x,y);
    if(kind==='croc')return d>=-44&&d<5;
    return Fauna.species[kind].water?d>=-26&&d<=9:d>=.6;
  }
  const land=(x,y)=>!Terrain.reserve(x,y,8)&&!Districts.reserve(x,y)&&!Discoveries.list.some(p=>Math.abs(p.x-x)<30&&Math.abs(p.y-y)<21)&&!Journey.clearing(x,y)&&!Crossings.at(x,y,5);
  function spot(zone,kind,rng,origin,radius=650,dry=false){
    const o=Districts.areas[zone],water=Fauna.species[kind].water;
    for(let i=0;i<2500;i++){
      const direction=rng()*6.2832,r=radius*(.21+rng()*.79);
      const x=round(origin&&i<1300?origin.x+r*cos(direction):o.l+90+rng()*(o.r-o.l-180));
      const y=round(origin&&i<1300?origin.y+r*sin(direction):o.t+84+rng()*(o.b-o.t-168));
      if(x<o.l+50||x>o.r-50||y<o.t+66||y>o.b-50)continue;
      if(!zone&&(hypot(x-249,y-338)<280||x>0&&y>0&&x<960))continue;
      const d=Marsh.shore(x,y);
      if(dry?d<5||water&&d>29:!terrain(kind,x,y))continue;
      if(land(x,y))return {x,y};
    }
  }
  function individual(a,rng){
    const f=Fauna.species[a.kind],juvenile=rng()<.14&&!f.predator&&!a.coat;
    a.sex=rng()>.5?'수컷':'암컷';
    if(a.kind==='deer'&&a.coat==='star')a.sex='수컷';
    a.young=juvenile;
    a.mass=round(f.mass*(.77+rng()*.51)*(juvenile?.47:a.sex==='수컷'?1.1:.94)*10)/10;
    a.scale=juvenile?.77:a.sex==='암컷'?.95:1;
    a.temperament=(.84+rng()*.3)*(juvenile?1.18:1);
    a.area=Districts.index(a.home.x,a.home.y);
    if(!a.coat&&a.id>=1000&&a.id<10000){
      const roll=rng();
      if(roll<.06)a.coat=(roll<.024?'pale_':'onyx_')+a.kind;
    }
  }
  function populate(s,zone,add,animals){
    const rng=random((s.runSeed^Math.imul(s.day*11+zone+1,0x9953eb))>>>0);
    const pool=Object.keys(Fauna.species).filter(k=>Fauna.species[k].areas.includes(String(zone))&&(zone||!['deer','fox','rabbit','crane','boar'].includes(k)));
    const o=Districts.areas[zone],count=zone?max(29,round((o.r-o.l)*(o.b-o.t)/89000)):14;
    let id=1000+zone*800;
    const spawn=(k,p)=>{
      const a=add(k,p.x,p.y,id++);individual(a,rng);
      a.time=1+rng()*9;
      return a;
    };
    for(let j=0;j<count;j++){
      const kind=pool[j%pool.length];
      let p;
      for(let n=0;n<6;n++){
        p=spot(zone,kind,rng);
        if(p&&!animals.some(a=>Math.abs(a.x-p.x)<90&&dist(a,p)<90))break;
      }
      if(!p)continue;
      const a=spawn(kind,p);
      if(['wolf','reindeer','waterdeer','deer','buffalo','duck','mouflon'].includes(kind)&&(kind==='wolf'||rng()<.38)){
        for(let n=0;n<2;n++){
          for(let i=0;i<15;i++){
            const x=round(p.x+(rng()-.5)*127),y=round(p.y+(rng()-.5)*88);
            if(land(x,y)&&terrain(kind,x,y)&&hypot(x-p.x,y-p.y)>26&&Districts.index(x,y)===zone&&
               x>Land.west+34&&x<Land.east-34&&y>Land.north+54&&y<Land.south-35){
              const b=spawn(kind,{x,y});b.leader=a.id;b.offset={x:x-p.x,y:y-p.y};break;
            }
          }
        }
      }
    }
    if(zone){
      const a=animals.find(a=>a.area===zone&&a.id>=1000&&!a.leader&&!a.coat);
      if(a)a.coat=(zone%2?'pale_':'onyx_')+a.kind;
    }
  }
  const kinds=['print','branch','grass','feather','bark','fur','soil','scat','bed','kill','feed'];
  const signs={print:'발자국',scat:'배설물',grass:'눌린 풀',kill:'포식 흔적',bed:'잠자리',feed:'먹이 자국',fur:'털 뭉치',bark:'긁힌 껍질',soil:'파인 흙',feather:'깃털',branch:'꺾인 가지'};
  window.Ecology={terrain,land,individual,populate,random,spot,kinds,signs,dist};
})();
