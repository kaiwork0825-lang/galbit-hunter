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
  const figures=document.getElementById('residentActors');
  const looks=new WeakMap();
  const pixel=g=>(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(R(x),R(y),w,h)};
  // The boots stay on the same world pixel when the camera moves in.
  // Frames 56..63 turn through a front view as the hunter crosses the path.
  function draw(g,a,dx,frame,now,dy=0){
    if(!figures.naturalWidth)return;
    // Direction changes have their own short clock. Standing on the
    // centreline must not leave a resident frozen mid-turn.
    const prev=looks.get(a),dt=prev?now-prev.time:Infinity;
    const side=abs(dx)<2&&prev?prev.side:dx<0?-1:1;
    // The normal field view is a three-quarter profile. In conversation
    // turn through it to face a hunter standing on either side of the path.
    const bearing=dy<-.5*abs(dx)?2:dy>2*abs(dx)?0:1;
    const target=side*bearing,delta=dt>=0?dt*6:4;
    const angle=prev?prev.angle+max(-delta,min(delta,target-prev.angle)):target;
    looks.set(a,{side,angle,time:now});
    const turn=R(abs(angle)*8);
    if((turn===0&&bearing===0)||(turn===16&&bearing===2)){
      // Same speech and breath cycles as the profile, sampled more sparsely.
      const pose=frame<24?Math.floor(frame/2):frame<27?12:frame<31?13:14;
      frame=(bearing===0?64:81)+pose;
    }else if(turn<8)frame=56+turn;
    else if(turn>8)frame=turn<13?79:80;
    g.save();
    if(angle<0)g.scale(-1,1);
    g.drawImage(figures,frame*64,a.look*64,64,64,-16,-30,32,32);
    g.restore();
  }
  function idle(a,t){
    // Stagger the 3-second breaths and occasional work at each lodge.
    const clock=(t+a.look*4.73)%(12+3*(a.look%3));
    return clock<3?36+Math.floor(clock*20/3):24+Math.floor(clock*4)%12;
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
      g.globalAlpha*=max(0,1-s.conversation.weight*1.65);
      const dx=s.hero.x-a.x,distance=Ecology.dist(s.hero,a);
      // People look towards the path until the hunter is close.
      const rest=a.person===1?-32:32,attention=min(1,max(0,(108-distance)/54));
      g.fillStyle='#32202955';g.beginPath();g.ellipse(0,0,7,1.8,0,0,2*Math.PI);g.fill();
      draw(g,a,rest+(dx-rest)*attention,idle(a,s.now),s.now);
      const contact=Requests.pin(s)||Requests.job(s);
      const mark=contact&&spot(contact)===a;
      const ready=Requests.tickets(s).some(t=>{const q=Requests.job(s,t);return spot(q)===a&&Requests.ready(s,q)});
      const offer=Contracts.jobs.some(q=>spot(q)===a&&!Requests.ongoing(s,q)&&!Requests.complete(s,q)&&Requests.available(s,q));
      if((offer||mark||ready)&&!s.work&&!s.conversation.person&&distance>34){
        const p=pixel(g),v=R(sin(s.now*2+a.look))-39;
        const hue=mark||ready?'#a2f0c9':'#ffe183';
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
  window.Villagers={houses,folks,near,at,spot,draw,append,paint,field};
})();
