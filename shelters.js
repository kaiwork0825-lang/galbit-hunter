// Resting sites belong to an individual. Only sites that the hunter has
// examined go in the atlas, and their locations never follow a moving animal.
(() => {
  'use strict';
  const {round:R,floor:F,min,max,abs,sin,cos}=Math;
  const types={croc:'갈대 둥지',leopard:'바위 굴',wolf:'늑대 굴',bear:'큰 바위 굴',tiger:'바위 굴',
    badger:'흙 굴',raccoon:'뿌리 밑 굴',fox:'여우 굴',lynx:'작은 바위 굴'};
  const label=k=>types[k]||'풀밭 잠자리';
  function mark(a,point){
    a.lair={lair:true,x:point.x,y:point.y,uid:a.uid,kind:a.kind,coat:a.coat,name:label(a.kind)};
    return a.lair;
  }
  function settle(s,animals,zone,leave,now){
    const denizens=[...s.frontier.dens,...animals.filter(a=>a.lair).map(a=>a.lair)];
    for(const a of animals){
      if(!a.alive||a.area!==zone||a.id>=10000||a.id<1000||a.lair||a.leader||!types[a.kind]||!a.meta.predator)continue;
      const rng=Ecology.random(s.runSeed^a.id),water=a.meta.water;
      for(let i=0;i<80;i++){
        const angle=rng()*6.283,r=rng()*(water?95:38),x=R(a.home.x+r*cos(angle)),y=R(a.home.y+9+r*sin(angle));
        const p={x,y},d=Marsh.shore(x,y);
        if(x<Land.west+47||x>Land.east-47||y<Land.north+74||y>Land.south-42||
          d<(water?3:10)||water&&d>14||Districts.index(x,y)!==zone||!Ecology.land(x,y)||
          denizens.some(b=>Ecology.dist(b,p)<150)||s.frontier.story?.cabin&&Ecology.dist(s.frontier.story.cabin,p)<106)continue;
        const b=leave(a,x,y,cos(angle),sin(angle),now,'bed');
        if(b){b.den=true;b.life=Infinity;denizens.push(mark(a,p))}
        break;
      }
    }
  }
  function inspect(s,b){
    if(s.tutorial||!b.den)return;
    const a=s.marks.find(o=>o.id===b.id),p=a?.lair;
    if(!p||s.frontier.dens.some(x=>x.uid===p.uid))return;
    s.frontier.dens.push({...p});
    s.saveRequested=true;
    Requests.show(s,a.meta.name+' 보금자리  ·  지도에 기록했습니다.',3.2);
    MarshAudio.play('page');
  }
  function visible(s,p){
    return abs(p.x-s.cam.x-240)<280&&abs(p.y-s.cam.y-135)<175;
  }
  function append(s,list){
    if(s.tutorial)return;
    for(const a of s.marks)if(a.lair&&visible(s,a.lair))list.push({...a.lair,y:a.lair.y-5});
    for(const p of s.frontier.dens)if(visible(s,p)&&!s.marks.some(a=>a.lair?.uid===p.uid))list.push({...p,y:p.y-5});
  }
  function paint(g,s,p){
    const x=R(p.x),y=R(p.y),kind=p.kind,seed=R(p.x*367+p.y*91);
    const lake=kind==='croc',snow=Land.region(x,y)==='snow',small=['fox','badger','raccoon','lynx'].includes(kind);
    const rng=Ecology.random(seed);
    const r=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(R(a),R(b),w,h)};
    const shade=snow?['#3f4043','#635f59','#837f72','#aca796','#dad6b9','#fff7d6']:
      ['#38302c','#56493c','#766147','#907e5c','#afa064','#d3b574'];
    const green=['#3d432a','#626235','#878534','#bbae46'];
    g.save();g.translate(x,y);
    if(s.hero.y<y+1&&Ecology.dist(p,s.hero)<32||s.hover?.y<y+1&&Ecology.dist(p,s.hover)<31)g.globalAlpha=.42;
    if(small)g.scale(.76,.76);
    for(let i=0;i<19;i++){
      const len=R(31*Math.sqrt(max(0,1-((i-9)/9.1)**2)));
      r(-len,i-6,len*2,1,'#37281f44');
    }
    if(!lake&&types[kind]){
      // Stacked outcrops, cool overhang, opening and an apron of scree.
      const rock=(cx,cy,w,h,n)=>{
        for(let k=0;k<h;k++){
          const cut=k<h*.25?R((h*.25-k)*1.36):0;
          const left=cx-F(w/2)+cut,t=cy-h+k;
          r(left,t,w-2*cut,1,shade[k>h*.84?0:n]);
          if(k<h*.72)r(left,t,F((w-2*cut)*.67),1,shade[k<2?min(5,n+2):n+1]);
          if(k<2&&snow)r(left,t-1,w-2*cut,2,shade[5]);
        }
      };
      rock(1,0,44,20,1);rock(-6,-10,23,14,2);rock(11,-8,19,14,1);
      for(let i=-15;i<=0;i++){
        const w=R(11*Math.sqrt(1-i*i/225));
        r(-w,i,2*w,1,i< -11?'#3d312a':'#271e20');r(-w,i,3,1,'#18171b');
      }
      for(const side of [-1,1]){
        rock(18*side,-2,12,14,2);rock(24*side,1,10,9,1);rock(14*side,2,9,6,1);
        for(let i=0;i<12;i++){
          const xx=side*(12+rng()*15),yy=R(1+rng()*6);
          r(xx,yy,2+F(rng()*3),2,shade[F(rng()*3)+1]);
        }
      }
      rock(1,-15,25,8,2);
      for(let i=0;i<52;i++){
        const xx=R(-21+42*rng()),yy=R(-21+abs(xx)*.39+rng()*4);
        r(xx,yy,1+F(rng()*4),1+F(rng()*2),snow?shade[4+F(rng()*2)]:green[F(rng()*4)]);
      }
    }
    for(let i=0;i<(lake?125:45);i++){
      const a=rng()*6.283,w=9+rng()*(lake?11:5);
      const xx=cos(a)*w,yy=R(4+sin(a)*w*.39);
      r(xx-1,yy,3+F(rng()*4),2,shade[1]);r(xx,yy,3+F(rng()*4),1,i%3?'#b48749':'#efd58a');
    }
    for(let i=0;i<24;i++){
      const xx=R((i%2?1:-1)*(18+rng()*12)),yy=R(-1+rng()*7),h=3+F(rng()*(lake?20:8));
      const w=sin(s.now*1.54+xx*.75)*2;
      for(let j=0;j<h;j++)r(xx+R(w*j/h),yy-j,1+(j<5),1,green[(i+1)%4]);
      if(h>13)r(xx+w-1,yy-h-4,2,6,'#7a4640');
      else if(i%6===2)r(xx+w-1,yy-h-1,3,3,'#f8c043');
    }
    if(lake)for(let i=0;i<3;i++){
      const u=-8+i*5,v=1+i%2;
      r(u,v,4,4,'#927047');r(u,v-1,3,4,'#ded1a1');r(u+1,v-2,2,3,'#fff1bb');
    }
    if(!lake&&Fauna.species[kind].predator){
      r(9,8,6,1,'#c8b995');r(8,7,2,3,'#eee0b9');r(14,7,2,3,'#ecddaf');
    }
    g.restore();
  }
  window.Dens={mark,label,settle,inspect,append,paint};
})();
