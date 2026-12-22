// The resident and its wound travel together in Roaming.snapshot. No
// second census, new save slot, damage roll or change to rifle dispersion.
function encounterHits(){
  const adult={
    wolf:159,bear:313,croc:279,tiger:235,leopard:158,boar:148,
    moose:281,buffalo:307,reindeer:159,deer:87,ibex:84,mouflon:91,lynx:79
  };
  function capacity(a){
    const mass=Math.max(.1,a.meta.mass||1);
    const build=Math.min(1.58,Math.max(.3,(a.mass||mass)/mass));
    const amount=adult[a.kind]||Math.min(77,22+Math.sqrt(mass)*8.56);
    return Math.round(amount*build**.446)
  }
  // Resolve only on arrival. A non-lethal impact cannot issue a pelt,
  // a bounty, a score event or a completion. Interrupted shots on a
  // now absent subject likewise create no duplicate.
  return function resolve(a,m){
    if(!a.alive)return;
    const zone=m.zone||'body',severe=zone==='heart'||zone==='head';
    const hp=capacity(a);
    const before=Number.isFinite(a.vitality)?Math.min(hp,Math.max(1,a.vitality)):hp;
    const remaining=severe||scene.tutorial?0:Math.max(0,before-(zone==='limb'?62:100));
    if(m.receipt){
      m.receipt.impact=true;m.receipt.zone=zone;
      m.receipt.down=!remaining;m.receipt.remaining=remaining
    }
    if(!remaining){
      capture(a,m.stealth);
      return
    }
    a.vitality=remaining;a.capacity=hp;a.flinch=.396;
    scene.saveRequested=true;
    fx('impact',a.x);
    roaming.spook(hero.x,hero.y,245,a);
    // A wounded predator within its territory turns on the hunter.
    // Distant residents bolt away from the report, not toward the camera.
    if(a.meta.predator&&dist(a,hero)<(a.kind==='croc'?107:147)&&!Threats.safe(scene)){
      a.provoked=2.71;a.hostileWait=a.calm=a.warning=a.suspicion=a.worry=0;
      a.retreat=null;a.direct=false;
      if(!a.pursuit||a.pursuit.stage==='recover'){
        a.pursuit=null;a.activity='rest';a.goal=null;a.time=1.8;
        a.state=a.kind==='croc'&&Marsh.wet(a.x,a.y)?'submerged':'alert';
        a.vx=a.vy=0
      }
    }else if(!a.pursuit){
      a.retreat=null;
      a.from={x:hero.x,y:hero.y};a.direct=true;a.warning=.26;
      a.warnAge=0;a.activity=a.state='alert';a.goal=null;a.vx=a.vy=0;
      a.face=hero.x<a.x?-1:1
    }
    hint(a.meta.name+'  ·  '+(zone==='limb'?'다리에 맞았습니다':'몸통에 맞았습니다')+'  ·  아직 움직입니다',2.19)
  }
}

module.exports=(file,s,patch)=>{
 if(file==='roaming.js'){
   s=patch(s,'function spook(x,y,r){','function spook(x,y,r,except){');
   s=patch(s,"for(const a of animals)if(a.alive&&!a.storyAnimal&&a.activity!=='flee'",
     "for(const a of animals)if(a!==except&&a.alive&&!a.storyAnimal&&a.activity!=='flee'");
   s=patch(s,'a.calm=max(0,a.calm-elapsed);',
     'a.calm=max(0,a.calm-elapsed);if(a.flinch>0)a.flinch=max(0,a.flinch-elapsed);');
 }
 if(file==='game.js'){
   s=patch(s,'function shoot(animal,band,vital){',
     'const resolveHit=('+encounterHits.toString()+')();\n  function shoot(animal,band,vital,zone,receipt){');
   s=patch(s,'vital:animal.storyAnimal?vital:null','zone,receipt,vital:animal.storyAnimal?vital:null');
   s=patch(s,'else if(struck)capture(struck,m.stealth);','else if(struck)resolveHit(struck,m);');
 }
 return s
}
