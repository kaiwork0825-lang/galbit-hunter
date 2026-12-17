// Three people at each station, in the same order as the portrait atlas.
(() => {
  'use strict';
  const {round:R,abs,sin,max,min}=Math;
  const houses=Districts.areas.map(o=>({village:true,house:true,x:o.x,y:o.y-9,zone:o.id}));
  const folks=Districts.areas.flatMap(o=>Contracts.people[o.id].map(([name,job],i)=>({
    village:true,x:o.x+[1,45,-46][i],y:o.y+[17,3,9][i],person:i,zone:o.id,
    name,job,look:o.id*3+i
  })));
  const spot=q=>folks[q.zone*3+q.person];
  const near=(s,r=32)=>folks.filter(p=>Districts.open(s,p.zone)&&Ecology.dist(p,s.hero)<r).sort((a,b)=>Ecology.dist(a,s.hero)-Ecology.dist(b,s.hero))[0];
  function at(s,x,y){
    // Two talk radii can intersect. A tap on a particular figure always
    // addresses that person, even if the story is pointing to a neighbour.
    return folks.filter(a=>abs(x-a.x)<20&&abs(y-a.y+13)<20&&
      Districts.open(s,a.zone)&&Ecology.dist(a,s.hero)<32)
      .sort((a,b)=>abs(x-a.x)-abs(x-b.x))[0];
  }
  const coats=[['#2b3631','#416150','#65916b','#95b481'],['#3b3034','#814236','#bb6338','#e69851'],
    ['#29303b','#384f62','#4c7a81','#91aea1'],['#3d3332','#74502f','#bd8635','#f4c45f'],
    ['#342833','#663552','#975069','#d7897c'],['#2c2d39','#656070','#969392','#ddd6c1']];
  const hair=['#382425','#613c29','#b3703c','#29212b','#b6a78c','#59464c'];
  const pixel=g=>(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(R(x),R(y),w,h)};
  function sprite(g,a,t,face=1){
    const i=a.look,role=a.person;
    const [dark,side,cloth,light]=coats[(i*5+role*2+Math.floor(i/6))%6];
    const ink='#281d20',cap=hair[(i*5+a.zone)%6],skin=['#ffc187','#d98d5e','#f6aa72','#e6a06a'][i%4];
    const p=pixel(g),lift=R(.55*sin(2.3*t+i)),arm=R(1.5*sin(t*1.6+i));
    g.save();if(face<0)g.scale(-1,1);
    p(-6,-1,13,2,'#34252367');
    for(let x of [-4,1]){
      p(x,-7,3,6,ink);p(x,-6,2,4,'#704735');p(x,-2,4,2,'#402b2b');p(x,-2,3,1,'#a16c46');
    }
    g.translate(0,lift);
    p(-6,-14,11,10,dark);p(-5,-15,9,11,side);p(-3,-14,7,8,cloth);p(-2,-14,4,4,light);
    p(-5,-8,10,2,'#573226');p(0,-8,2,2,'#e0a550');
    p(-5,-12,3,4,cloth);p(-6,-10,2,3,skin);
    if(role===2){p(-4,-11,7,6,'#775041');p(-3,-11,5,5,'#d0a46a');p(-2,-9,2,2,'#9a5732')}
    p(4,-13,3,5,side);p(5,-12+arm,2,3,skin);
    p(-5,-22,10,8,ink);p(-4,-21,9,6,cap);p(-2,-20,7,6,skin);
    p(-4,-19,2,3,'#b97051');p(4,-17,2,2,skin);
    const blink=(t+i*.72)%3.7<.14;
    p(0,-18,1,blink?1:2,ink);p(4,-18,1,blink?1:2,ink);p(2,-16,1,1,'#b96e4f');
    if(role===2&&i!==23){p(-2,-15,7,3,cap);p(0,-12,4,1,cap);p(1,-15,2,1,skin)}
    else if(i%2===0){p(-6,-20,3,7,cap);p(-7,-17,2,6,cap);p(-7,-12,2,1,light)}
    if(role===1){
      p(-4,-23,8,2,cap);p(-5,-21,6,2,cap);
      for(let x of [-1,3]){p(x,-19,3,3,ink);p(x+1,-18,1,1,'#def1dc')}
      p(2,-18,1,1,ink);
      p(2,-11+arm,6,6,'#5b3f30');p(2,-12+arm,5,6,'#f4e0ab');p(3,-10+arm,3,1,side);p(3,-8+arm,2,1,side);
    }else if(role===0){
      p(-5,-24,9,4,side);p(-4,-25,7,2,cloth);p(-7,-21,14,2,ink);p(-7,-21,14,1,light);
      p(-5,-14,10,2,'#b95d37');p(-4,-14,6,1,'#ffc467');
      p(7,-23,1,23,'#75402c');p(7,-22,1,3,'#e2a75f');p(6,-12+arm,2,2,skin);
    }else{
      p(-5,-23,9,3,cloth);p(-4,-24,7,2,light);p(-6,-22,11,2,side);p(0,-24,2,1,'#f8ce80');
      p(7,-9+arm,5,6,'#5c3827');p(8,-7+arm,4,3,'#b86934');p(7,-8+arm,6,1,'#f2b761');
    }
    g.restore();
  }
  const miniature=document.createElement('canvas');
  miniature.width=32;miniature.height=32;
  const ink=miniature.getContext('2d');
  // Blend a complete sprite once. Cross-fading every small rectangle
  // separately leaves opaque eyes and belt buckles on a fading figure.
  function fade(g,a,t,face,amount){
    if(amount<=0)return;
    if(amount>=1){sprite(g,a,t,face);return}
    ink.clearRect(0,0,32,32);ink.save();ink.translate(16,29);
    sprite(ink,a,t,face);ink.restore();
    g.save();g.globalAlpha*=amount;
    g.drawImage(miniature,-16,-29);g.restore();
  }
  function append(s,list){
    if(s.tutorial||s.arriving)return;
    for(const a of [...houses,...folks])if(a!==s.conversation.person&&Districts.open(s,a.zone)&&abs(a.x-s.cam.x-240)<304&&abs(a.y-s.cam.y-135)<204)list.push(a);
  }
  function paint(g,s,a){
    g.save();g.translate(R(a.x),R(a.y));
    if(s.hero.y<a.y&&Ecology.dist(s.hero,a)<(a.house?40:19))g.globalAlpha=.44;
    if(a.house){
      const p=pixel(g);
      Campsite.lodge(g,0,0,s.now,[0,2,0,1,2,3,1,0][a.zone],s.sun.night,a.zone===5);
      for(const side of [-1,1]){
        const x=side*38-8;
        p(x,-2,17,4,'#37271c55');
        for(let i=0;i<3;i++){
          p(x+i*6,-10,2,11,'#67402b');p(x+i*6,-11,2,3,'#c48649');
        }
        p(x-1,-8,16,3,'#76432d');p(x-1,-8,16,1,'#e0a65f');
        p(x-1,-4,16,1,'#77442b');
      }
      p(25,-22,2,21,'#563126');p(25,-23,9,2,'#bf8644');p(30,-21,1,4,'#392920');
      p(28,-19,5,7,'#5a3426');p(29,-18,3,4,'#ffb246');p(30,-18,1,3,'#fff2ae');
    }else{
      fade(g,a,s.now,s.hero.x<a.x?-1:1,max(0,1-s.conversation.weight*1.65));
      const active=s.frontier.active,contact=Requests.job(s)||Requests.pin(s);
      const mark=contact&&spot(contact)===a;
      const offer=!active&&!contact&&Contracts.jobs.some(q=>spot(q)===a&&!Requests.complete(s,q)&&Requests.available(s,q));
      if((offer||mark)&&!s.work&&!s.conversation.person&&Ecology.dist(s.hero,a)>34){
        const p=pixel(g),v=R(sin(s.now*2+a.look))-36;
        const hue=mark?'#a2f0c9':'#ffe183';
        p(-2,v,5,9,'#422a22');p(-1,v+1,3,4,hue);p(-1,v+6,3,2,hue);
      }
    }
    g.restore();
  }
  function field(g,s,{cut,key,word}){
    if(s.tutorial||s.journey.mounted||s.tracking||s.near||s.hover||s.returning)return;
    const next=s.tale?.near();
    const a=next?.village?next:near(s);
    if(!a)return;
    const x=max(68,min(892,(a.x-s.cam.x)*2)),raw=(a.y-s.cam.y)*2;
    const y=raw<150?raw+34:raw-76;
    cut(x-60,y-14,120,29,'#221a17ed',4);
    if(!s.pointer.touch)key(x-52,y+1,'E');
    word(a.name+' 대화',s.pointer.touch?x:x+13,y,16,'#ffe19b');
  }
  window.Villagers={houses,folks,near,at,spot,fade,append,paint,field};
})();
