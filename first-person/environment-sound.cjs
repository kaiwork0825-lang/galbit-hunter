// Runs inside the original audio closure. Use its one AudioContext, master
// mute, breath filter and ambient timer, including across expedition resets.
function fieldSound(layer){
 const {sin,cos,hypot,max,min,PI}=Math;
 const wash=layer(true),song=layer(true),owl=layer(true),fire=layer(true);
 const reeds=layer(true),voices=[layer(true),layer(true)];
 let nextCall=0,nextGust=0,occupied=0;
 let heading=0,land,scene,listener,trees,canopy=0,perch=null,quietUntil=0,foot=1;
 const nearby=[];
 // Two independent trains of little waves. The crest is filtered foam,
 // followed by a few short, upward-sweeping bubbles as the wave retreats.
 function lapping(side,seconds){
   const rate=16000,clip=ctx.createBuffer(1,Math.floor(rate*seconds),rate);
   const samples=clip.getChannelData(0);
   for(let t=.05;t<seconds-1.15;t+=random(.39,1.57)){
     const amp=random(.025,.062),offset=Math.floor(t*rate),length=random(.35,.93)*rate;
     let low=0,high=0;
     for(let k=0;k<length;k++){
       const u=k/length,n=random(-1,1);
       high+=.41*(n-high);low+=.12*(high-low);
       samples[offset+k]+=amp*(high-low)*sin(PI*u)**2*(.76+.19*sin(u*20)+.13*cos(u*57))
     }
     for(let j=0;j<12;j++){
       const i=offset+Math.floor(length*random(.25,.9));
       const freq=2*PI*random(390,1760)/rate,size=random(.018,.067)*rate;
       const volume=amp*random(.07,.31);
       for(let k=0;k<size;k++){
         const u=k/size;
         samples[i+k]+=volume*sin(freq*k*(1+.18*u))*min(1,u*13)*(1-u)**3
       }
     }
   }
   const source=ctx.createBufferSource();
   source.buffer=clip;source.loop=true;source.connect(channel(side,wash.bus));source.start()
 }
 lapping(-.52,9.41);lapping(.58,12.73);

 // The world uses +Z south. Project horizontal offsets onto camera right.
 function right(x,z,yaw=heading){return x*cos(yaw)+z*sin(yaw)}
 function campfire(s,yaw){
   // sites.mjs places each fire 2.25 m east and .49 m north of its tent.
   // The base fire is permanent. Upgraded shelters can be warm but unlit.
   const x=s.hero.x-18,y=s.hero.y+3.92;
   let dx=s.camp.x-x,dz=s.camp.y-y,d2=dx*dx+dz*dz;
   for(const site of s.journey.camps){
     if(!(site.fire>0))continue;
     const u=site.x-x,v=site.y-y,r2=u*u+v*v;
     if(r2<d2){dx=u;dz=v;d2=r2}
   }
   if(d2>=96*96)return 0;
   // Soften the left/right transition underfoot. Keep the occasional
   // crisp pop distinct up close, folding it back into the wind by 12 m.
   if(fire.pan)ease(fire.pan.pan,Math.round(86*right(dx,dz,yaw)/Math.sqrt(d2+100))/100,.095);
   return (1-d2/(96*96))**2/Math.sqrt(1+d2/(30*30))
 }
 function locate(x,z){
   if(!perch)return;
   const dx=perch.x-x,dz=perch.z-z,range=hypot(dx,dz);
   const pan=.86*right(dx,dz)/hypot(range,2.8);
   const gain=unit((36-range)/29)*(1-.74*damp);
   fade(song,gain*(1-night),pan);fade(owl,gain*night,pan)
 }
 // A short throat trill or a group of stridulations. Synthesize each
 // once, then give individual callers their own pitch and stereo position.
 function chirr(frog){
   const rate=16000,clip=ctx.createBuffer(1,rate,rate),data=clip.getChannelData(0);
   for(let j=0;j<(frog?2:4);j++){
     const start=Math.floor(rate*(frog?.347*j:.092*j)),len=Math.floor(rate*(frog?.24:.057));
     let phase=0;
     for(let i=0;i<len;i++){
       const u=i/len;
       if(frog){
         const pulse=.68-.32*cos(2*PI*(6.2*u+.48*u*u));
         phase+=2*PI*(438+64*sin(PI*u)-72*u-32*j+12*pulse)/rate;
         const throat=.5*sin(phase)+sin(2*phase)+.31*sin(3*phase)+.12*sin(5*phase);
         data[start+i]=.011*throat*pulse*sin(PI*u)**1.2
       }else{
         phase+=2*PI*(3030+172*u+42*sin(j*2))/rate;
         data[start+i]=.006*(sin(phase)+.13*sin(2*phase))*sin(PI*u)**2
       }
     }
   }
   return clip
 }
 const trills=[];
 // Use fixed patches in world metres. Look for a shoreline or seeded
 // grass only when a sound is due, never on every rendering frame.
 function patchNear(x,z,wet,other){
   const cx=Math.floor(x/4),cz=Math.floor(z/4);
   let chosen=null,best=0;
   for(let i=cx-3;i<=cx+3;i++)for(let j=cz-3;j<=cz+3;j++){
     const u=4*(i+.2+.6*land.hash(i,j)),v=4*(j+.2+.6*land.hash(j+59,i));
     const dx=u-x,dz=v-z,d=hypot(dx,dz);
     if(d>13||d<(wet?1.6:2.4)||other&&hypot(u-other.x,v-other.z)<6)continue;
     const bank=land.bank(u,v);
     if(wet?bank< -1.92||bank>.31:bank<.4||land.track(u,v)<1.6||
       land.noise(u*.31+3,v*.31)+.74*land.noise(u*.82,v*.82)<.64)continue;
     if(land.protectedSite(u,v))continue;
     const score=random(.55,1)/(2+d);
     if(score>best){best=score;chosen={x:u,z:v,frog:wet}}
   }
   return chosen
 }
 function position(bus,x,z,level){
   const dx=bus.site.x-x,dz=bus.site.z-z,d=hypot(dx,dz);
   const gain=level*unit((16-d)/12);
   if(bus.pan)ease(bus.pan.pan,Math.round(87*right(dx,dz)/hypot(d,1.5))/100,.11);
   ease(bus.bus.gain,Math.round(gain*100)/100,level?.17:.056)
 }
 function banks(s,x,z,w){
   const now=ctx.currentTime,h=s.hero;
   const winter=land.snowy(habitat,x,z)||w.snow>.08;
   if(now>=nextGust&&water>.1&&!winter&&w.wind>.1){
     nextGust=now+random(2.7,6.1)*(1-.48*w.wind);
     const spot=patchNear(x,z,true);
     if(spot){
       reeds.site=spot;reeds.until=now+1.25;
       const amp=random(.025,.052)*(.28+.72*w.wind);
       rustle(reeds.bus,now+.02,1.14,1450,2680,amp,.29);
       rustle(reeds.bus,now+.33,.71,3760,1890,amp*.59,.15)
     }
   }
   if(now<reeds.until)position(reeds,x,z,winter?0:1-.57*damp);
   const dusk=unit((night-.22)/.62);
   const activity=winter||s.threat||s.work||s.meals.cook||s.focus>.25?0:
     dusk*unit(1-.79*w.wind-.92*damp);
   const soft=h.sneak||s.tracking;
   if(h.moving)nextCall=max(nextCall,now+(h.running?3.8:soft?.7:1.9));
   if(now>=max(nextCall,quietUntil,occupied)&&activity>.14){
     nextCall=now+random(4.3,8.2);
     const first=water>.08?patchNear(x,z,true):null;
     const lead=first||patchNear(x,z,false);
     if(lead){
       for(let i=0;i<voices.length;i++){
         const site=i?patchNear(x,z,false,lead):lead;
         if(!site||i&&Math.random()>.72)break;
         const bus=voices[i],source=ctx.createBufferSource(),k=+site.frog;
         source.buffer=trills[k]??=chirr(site.frog);
         source.playbackRate.value=.87+.25*land.hash(Math.floor(site.x),Math.floor(site.z));
         const at=now+(i?random(.89,1.42):.13);
         source.connect(bus.bus);source.start(at);
         bus.site=site;bus.until=at+1.16;
         occupied=bus.until+.72
       }
     }
   }
   for(const bus of voices)if(now<bus.until){
     const flee=h.running?10:soft?2.2:5.3;
     if(!activity||h.moving&&hypot(bus.site.x-x,bus.site.z-z)<flee)bus.until=0;
     position(bus,x,z,bus.until?activity:0)
   }
 }
 function update(s,yaw,ground){
   if(!ground)return;
   if(listener!==s.hero){
     listener=s.hero;perch=null;quietUntil=0;foot=1;
     fade(song,0);fade(owl,0)
     for(const bus of [...voices,reeds]){bus.until=0;fade(bus,0)}
     occupied=nextGust=nextCall=ctx.currentTime+1.5
   }
   scene=s;land=ground;heading=yaw;
   const {x,y}=s.hero,u=x/8,v=y/8,w=s.weather;
   habitat=Land.region(x,y);
   let falls=0,pan=0;
   for(const f of Terrain.falls){
     const dx=f.x-x,dy=f.y+f.h*.7-y,d=hypot(dx,dy);
     const reach=unit((355-d)/285);
     if(reach<=falls)continue;
     falls=reach;pan=.8*right(dx,dy)/hypot(d,94)
   }
   fade(spray,falls*falls*(3-2*falls),pan);
   // Sample the hand-painted southern bay as well as the generated lakes.
   const d=Marsh.shore(x,y);
   const dx=Marsh.shore(x-21,y)-Marsh.shore(x+21,y);
   const dy=Marsh.shore(x,y-21)-Marsh.shore(x,y+21);
   bankPan=.76*Math.tanh(right(dx,dy)/34);
   water=unit(1-max(0,d)/88)**1.4*(1-.77*falls);
   const still=habitat==='lake'||habitat==='marsh';
   fade(lake,still?water*(habitat==='marsh'?.46:.83):0,bankPan);
   fade(current,still?0:water*.93,bankPan);
   fade(wash,water*(.79+.18*w.wind)*(1-.54*damp),bankPan);

   // Trunks from the terrain generator are stable even when WebGL chunks
   // are unloaded. Weight the nearest canopy more heavily on the windward side.
   nearby.length=0;
   let density=0,side=0;
   trees??=land.obstacle.filter(b=>b.r&&b.top-b.floor>=3);
   for(const tree of trees){
     const ax=tree.x-u,az=tree.z-v,r2=ax*ax+az*az;
     if(r2>26*26)continue;
     if(r2>5*5)nearby.push(tree);
     if(r2>=15*15)continue;
     const weight=(1-r2/225)**3;
     density+=weight;side+=weight*right(ax,az)/hypot(ax,az,2)
   }
   canopy=1-Math.exp(-density*.31);
   fade(forest,canopy*(.72+.56*w.wind),.67*side/max(1,density));
   fade(gale,(w.wind+.25*w.snow)*(1-.34*canopy),-.42*cos(yaw));
   locate(u,v);banks(s,u,v,w)
 }
 function brush(t,soft){
   if(menu||!scene||!land||!scene.hero.moving)return;
   const x=scene.hero.x/8,z=scene.hero.y/8;
   if(land.deck(x,z)||land.protectedSite(x,z))return;
   // Use the same path edge and seeded grass patches as the rendered blades.
   const n=land.noise(x*.31+3,z*.31),m=land.noise(x*.82,z*.82);
   if(land.track(x,z)<1.33+.71*(m-.42)||n+.74*m<.64)return;
   foot=-foot;
   const out=channel(foot*random(.18,.44),outdoors);
   const amp=(soft?.018:scene.hero.running?.051:.037)*(.54+n*n)*random(.71,1.14)*(1-.33*damp);
   rustle(out,t+.024,.32,random(1450,2140),600,amp,.078);
   rustle(out,t+.09,.23,random(2850,3950),1200,.46*amp,.041)
 }
 // Keep a song anchored to its tree through head turns. Leave a quiet
 // interval after a rifle report so an echo or nearby animal stays audible.
 function songbird(out,t){
   const hz=random(1620,2460),count=Math.floor(random(2,5));
   for(let i=0;i<count;i++){
     const length=random(.12,.23),at=t+i*.194+random(0,.03);
     const f=hz*random(.92,1.07),last=i===count-1;
     const osc=ctx.createOscillator();
     osc.frequency.setValueAtTime(f*.91,at);
     osc.frequency.exponentialRampToValueAtTime(f*random(1.1,1.3),at+length*.34);
     osc.frequency.exponentialRampToValueAtTime(f*(last?.74:.99),at+length*.78);
     osc.connect(envelope(out,at,length,random(.012,.021),.043));
     osc.start(at);osc.stop(at+length)
   }
 }
 function call(){
   if(!scene||ctx.currentTime<max(quietUntil,occupied)||scene.threat||scene.meals.cook||scene.work||scene.focus>.25)return 2300;
   if(!nearby.length)return random(3200,5900);
   perch=nearby[Math.floor(random(0,nearby.length))];
   locate(scene.hero.x/8,scene.hero.y/8);
   const t=ctx.currentTime+.17;
   occupied=t+2.9;
   if(night>.5){
     const f=random(320,397);
     for(const [off,d,p] of [[0,.36,1.06],[.41,.7,1],[1.07,.89,.88]]){
       tone(owl.bus,t+off,d,f*p,f*p*.92,.021,'sine',.084);
       tone(owl.bus,t+off+.03,d*.87,f*p*2,f*p*1.87,.0035,'sine',.06)
     }
     return random(12500,23800)
   }
   if(canopy>.54&&Math.random()<.29){
     const f=random(397,473);
     tone(song.bus,t,.56,f,f*1.09,.013,'sine',.13);
     tone(song.bus,t+.41,.91,f*.97,f*.81,.017,'sine',.12)
   }else songbird(song.bus,t);
   return random(5600,10400)*(1.29-.48*canopy)
 }
 function quiet(){
   quietUntil=ctx.currentTime+random(6,11);
   for(const bus of voices){bus.until=0;ease(bus.bus.gain,0,.056)}
   ease(song.bus.gain,0,.085);ease(owl.bus.gain,0,.085);perch=null
 }
 return {update,brush,call,quiet,right,campfire,fire}
}

module.exports=function environmentSound(s,patch,edit){
 s=patch(s,'  function landscape() {','  let surroundings;\n'+fieldSound.toString().replaceAll('\r\n','\n')+'\n  function landscape() {');
 s=patch(s,'    forest = layer(false);','    surroundings=fieldSound(layer);\n    forest = layer(true);');
 s=patch(s,'gale=layer(false);','gale=layer(true);');
 s=patch(s,'function setNight(darkness, warmth = 0) {',`function setNight(darkness,scene,yaw=0) {
    const warmth=active && scene?.hero ? surroundings.campfire(scene,yaw) : 0;`);
 s=patch(s,'hearth = ctx.createGain();','hearth = surroundings.fire.bus;');
 s=patch(s,'[birds, evening, hearth]','[birds, evening]');
 // Local insects replace the two always-on loops, leaving the low night air.
 s=edit(s,'        ambienceLoop(evening, -0.7,','        breeze(0.16, 510,');
 s=patch(s,'breeze(0.16, 510, 0.041, 0.75, hearth);','breeze(0, 470, .047, .61, hearth);');
 s=patch(s,'ambienceLoop(hearth, 0.18, 8.7, true);','ambienceLoop(hearth, 0, 13.7, true);');
 s=patch(s,'embers ? 1 :','embers ? (Math.random()<.2?2:1) :');
 s=patch(s,'random(0.018, 0.065)','random(.021, .089)');
 s=patch(s,'function setEnvironment(s) {','function setEnvironment(s,heading=0,ground) {');
 s=patch(s,'    landmark(s);','');
 s=patch(s,'    fade(gale,weather.wind+.25*weather.snow);','');
 s=patch(s,'channel(.75*dx/Math.hypot(d,31),outdoors)','channel(.75*surroundings.right(dx,p.y-h.y)/Math.hypot(d,31),outdoors)');
 s=edit(s,'    const {x, y} = s.hero;', '  // Independently looping', '    surroundings.update(s,heading,ground);\n    landmark(s);\n  }');
 s=edit(s,'  function afterDark()', '  function sync() {',`  function marsh(){
    if(active)marshTimer=setTimeout(marsh,menu?2500:surroundings.call())
  }`);
 s=patch(s,"      case 'step':","      case 'step':\n        surroundings.brush(t,soft);");
 s=patch(s,"      case 'report':","      case 'report':\n        surroundings.quiet();");
 return s
};
