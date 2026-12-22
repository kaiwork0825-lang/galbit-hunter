// Keep the tracks and durable identity of the quarry, but do not enroll
// an unheard animal in the moving population, neighbourhood or sight lists.
// All mutations here belong to the private first-person simulation.
module.exports=function listening(file,s,patch){
 if(file==='roaming.js'){
   s=patch(s,'    function release(ticket,reported=false){',`    function present(id){
      const a=animal(id);
      return a?.awaitCall?null:a
    }
    function holdForCall(a){
      a.awaitCall=true;
      const i=animals.indexOf(a);
      if(i>=0)animals.splice(i,1);
      neighbours.get(cellOf.get(a))?.delete(a);
      cellOf.delete(a);
    }
    function landing(a,x,y){
      return a.awaitCall&&a.alive&&owners.get(a.id)===a&&good(a,x,y)&&!occupied(a,x,y)
    }
    function arrive(a,x,y){
      if(!landing(a,x,y))return false;
      a.awaitCall=false;
      // An observation starts on the last heading left in the tracks.
      // Give the animal time to finish its stream or nesting behaviour.
      const watch=Requests.job(s,Requests.owner(s,a))?.type==='watch';
      halt(a,'rest',watch?12:4.65);
      Object.assign(a,{x,y,warning:0,debt:0,suspicion:0,calm:6,alert:0,direct:false,
        pursuit:null,retreat:null,face:watch?a.face:(s.hero.x<x?-1:1),region:Terrain.region(x,y)});
      if(a.kind==='croc'&&Marsh.wet(x,y))a.state='submerged';
      // Small ground animals take two short steps through the foliage.
      // Keep the sound where that first foot lands, even once they move.
      if(!a.meta.water&&!a.meta.predator&&!a.meta.bird&&a.mass<34&&!watch){
        const facing=atan2(s.hero.y-y,s.hero.x-x);
        for(const offset of [1.04,-1.04,.39,-.39]){
          const t=facing+offset*(a.id%2?1:-1);
          const dx=cos(t)*5.2,dy=sin(t)*5.2;
          if(!good(a,x+dx,y+dy)||occupied(a,x+dx,y+dy)||!clear(a,x+dx,y+dy))continue;
          headFor(a,{x:x+dx,y:y+dy},'walk',5.3,'rest');break
        }
      }
      animals.push(a);locate(a);
      s.saveRequested=true;
      return true
    }
    if(!q.done&&!s.frontier.settled)holdForCall(chosen);
    function release(ticket,reported=false){`);
   s=patch(s,'a.face=sites.at(-1).dx>0?1:-1;',`a.face=sites.at(-1).dx>0?1:-1;
      if(!ticket.fulfilled&&(detail.hunt||detail.type==='watch'))holdForCall(a);`);
   s=patch(s,'const residents=animals.filter(a=>a.alive&&!a.storyAnimal)',
       'const residents=Array.from(owners.values()).filter(a=>a.alive&&!a.storyAnimal)');
   // Keep a previously revealed, wounded, or already encountered animal
   // in place when migrating a run from before manual listening.
   s=patch(s,'owners.set(a.id,a);animals.push(a);locate(a);',`owners.set(a.id,a);
        const ticket=Requests.owner(s,a),job=ticket&&Requests.job(s,ticket);
        const pending=ticket?!ticket.fulfilled&&!ticket.caught&&(job?.hunt||job?.type==='watch'):
            q.targetId===a.id&&!q.done&&!s.frontier.settled;
        const unseen=!ticket?.sighting&&!ticket?.watch&&!ticket?.reedTime&&!ticket?.ridge&&!a.warning&&a.activity!=='flee';
        if(pending&&(a.awaitCall===true||a.awaitCall==null&&unseen&&!a.pursuit&&!(a.vitality<a.capacity)))a.awaitCall=true;
        else{if(pending)a.awaitCall=false;else delete a.awaitCall;animals.push(a);locate(a)}`);
   s=patch(s,'return {animals,traces,animal,step,sentry,','return {animals,traces,animal,present,landing,arrive,step,sentry,')
 }
 if(file==='game.js'){
   s=patch(s,'function shoot(animal,band,vital,zone,receipt){',`function shoot(animal,band,vital,zone,receipt){
    if(animal?.awaitCall)return;`)
 }
 if(file==='requests.js'){
   s=patch(s,"if(!a||a.caught)return false;", "if(!a||a.caught||s.roaming.animal(a.target)?.awaitCall)return false;");
   s=patch(s,"const a=s.lens&&owner(s,s.hover);","const a=s.lens&&!s.hover?.awaitCall&&owner(s,s.hover);");
   s=patch(s,"return !able(s,q)?waitUntil(q)+'까지 휴식':q.hunt?", "return !able(s,q)?waitUntil(q)+'까지 휴식':s.roaming?.animal(a.target)?.awaitCall?'귀 기울이기':q.hunt?");
   s=patch(s,"if(dist(s.hero,p)>164)return brief?",`if(s.roaming?.animal(a.target)?.awaitCall)return dist(s.hero,p)>164?
      '소리 듣는 곳  ·  '+where:(s.pointer.touch?'귀 기울이기 누르기':'E로 귀 기울이기');
    if(dist(s.hero,p)>164)return brief?`);
   s=patch(s,"if(q.type==='watch')add('조준경으로 '",`const heard=a&&found===total&&!s.roaming?.animal(a.target)?.awaitCall;
      add('활동 구역에서 귀 기울이기',report||a?.caught||heard);
      if(q.type==='watch')add('조준경으로 '`);
   s=patch(s,"add(animal+' 사냥',a?.caught||report);\n        if(q.type==='pelt')add('무두질',report);",
     "if(q.type==='pelt')add(a?.caught&&!report?'무두질':kind+' 사냥 후 무두질',report);\n        else add(animal+' 사냥',a?.caught||report);");
   s=patch(s,"if(!v.clue&&able(s,q)){","if(!v.clue&&able(s,q)&&!v.animal?.awaitCall){");
   s=patch(s,"'쉼터에서 '+waitUntil(q)+(brief?", "'야영지나 모닥불에서 '+waitUntil(q)+(brief?")
 }
 if(file==='shelters.js'){
   // A discovered den belongs on the map before its occupant emerges.
   s=patch(s,'const a=s.marks.find(o=>o.id===b.id),p=a?.lair;', 'const a=s.roaming.animal(b.id),p=a?.lair;')
 }
 if(file==='trails.js'){
   // A print belongs to its author even before that author is visible.
   s=patch(s,'!s.marks.some(a=>a.id===b.id&&a.alive)','!s.roaming.animal(b.id)?.alive');
   s=patch(s,'!s.marks.some(a=>a.id===s.track.id&&a.alive)','!s.roaming.animal(s.track.id)?.alive')
 }
 if(file==='trailguide.js'){
   s=patch(s,'v.distance=dist(s.hero,animal);v.tier=tier(v.distance);',
     'v.distance=dist(s.hero,animal.awaitCall?(a?.home||o.habitat):animal);v.tier=tier(v.distance);')
 }
 return s
};
