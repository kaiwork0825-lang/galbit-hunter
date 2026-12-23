// This runs on new, contract and restored residents. Derive size from
// the already generated mass; never draw a new trait or compound scale
// when a player reloads an older expedition.
function stature(a){
 const ref=Fauna.species[a.kind]?.mass,kg=a.mass;
 if(!(ref>0&&kg>0))return a.scale||1;
 const large=a.kind==='bear',wolf=a.kind==='wolf',reptile=a.kind==='croc';
 const power=large?.39:wolf?.374:reptile?.33:ref<2?.28:.33333;
 const sex=a.sex==='수컷'?1.016:.987;
 const metres=large?1.114:wolf?1.031:reptile?1.014:1;
 const size=metres*sex*(kg/ref)**power;
 const lo=a.young?.648:large?.982:.865;
 const hi=a.young?.832:large?1.283:wolf?1.189:1.151;
 return Math.round(Math.max(lo,Math.min(hi,size))*10000)/10000
}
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
    if(!m.receipt)hint(a.meta.name+'  ·  '+(zone==='limb'?'다리에 맞았습니다':'몸통에 맞았습니다')+'  ·  아직 움직입니다',2.19)
  }
}

module.exports=(file,s,patch)=>{
 if(file==='ecology.js'){
   s=patch(s,"a.scale=juvenile?.77:a.sex==='암컷'?.95:1;","a.scale=stature(a);");
   s=patch(s,'  window.Ecology={terrain,','  '+stature.toString()+'\n  window.Ecology={stature,terrain,')
 }
 if(file==='roaming.js'){
   s=patch(s,'a.young=false;a.scale=detail.legend?1.09:1;','a.young=false;');
   s=patch(s,'      if(sites.at(-1).type===','      a.scale=Ecology.stature(a);\n      if(sites.at(-1).type===');
   s=patch(s,'        owners.set(a.id,a);animals.push(a);locate(a);','        a.scale=Ecology.stature(a);\n        owners.set(a.id,a);animals.push(a);locate(a);');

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
 if(file==='moontrail.js'){
   // The final encounter uses the original side profile and breath
   // tolerance. Only its own resolver knows a graze from a miss.
   const at='const done=!miss&&(direct||actor.injured&&body&&v>9);';
   s=patch(s,at,at+`
      if(missile.receipt&&!miss){
        const r=missile.receipt;
        r.impact=true;r.down=done;
        r.zone=chest?'heart':direct?'head':'body';
        if(chest)r.radius2=(d/(.80+focus*.26))**2;
        else if(direct)r.radius2=((u-16.5)/3.5)**2+((v-18)/3)**2
      }`);
 }
 if(file==='audio.js'){
   // Let the report and the natural impact lead. These small resonances
   // come through the existing volume bus and never restart on a redraw.
   s=patch(s,"      case 'impact':",`      case 'weakHit':
        tone(out,t+.067,.287,1043,1027,.112,'triangle',.003);
        tone(out,t+.069,.164,2322,2220,.047);
        tone(out,t+.073,.426,748,739,.053,'sine',.006);
        tone(out,t+.073,.193,387,265,.059,'triangle',.007);
        break;
      case 'criticalHit':
        tone(out,t+.019,.32,125,56,.188,'sine',.008);
        tone(out,t+.022,.115,816,329,.076,'triangle');
        tone(out,t+.116,.213,187,92,.132,'triangle',.007);
        tone(out,t+.119,.278,1332,1291,.071,'triangle',.003);
        tone(out,t+.121,.386,666,641,.049);
        tone(out,t+.122,.147,2751,2432,.039);
        break;
      case 'impact':`);
 }
 return s
}
