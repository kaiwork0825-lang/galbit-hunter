// Walking the trail needs no key. Q briefly shows the last leg again
// and lets the hunter examine tracks other than the selected contract.
(() => {
  'use strict';
  const {min,max,round:R,hypot}=Math;
  const {dist}=Ecology;
  // World distances are measured in tenths of a metre.
  const reach=30,range=80,seconds=.6;
  const tier=d=>d<=150?'quiet':d<=300?'listen':d<500?'brush':'prints';
  function free(s){
    return s.mode==='play'&&!s.arriving&&!s.returning&&!s.work&&!s.lens&&!s.approach&&
      !s.journey.mounted&&!s.journey.busy&&!s.journey.panel&&!s.book.opened&&!s.atlas.opened&&
      !s.meals.action&&!s.meals.modal&&!s.meals.wheel&&!s.tale.modal&&!s.paused&&!s.shop&&!s.fieldDone;
  }
  function evidence(s,o,i){
    const site=o.sites[i];
    if(!site)return null;
    return site.evidence||s.roaming.near(site.x,site.y,2,o.target,true);
  }
  // The marker and any automatic interaction belong to precisely one
  // animal. An explicit E/touch can still inspect another animal.
  function current(s){
    if(StoryField.active(s,s.tale))return null;
    const a=Requests.ongoing(s),o=a||s.quest;
    if(a?(a.caught||a.fulfilled||!a.sites.length):o.done)return null;
    const id=a?a.target:o.targetId,animal=s.roaming.animal(id);
    if(!animal?.alive)return null;
    let v=s.trailGuide;
    if(!v||v.owner!==o||v.animal!==animal){
      v=s.trailGuide={owner:o,id,animal,ticket:a,job:Requests.job(s,a),index:-2,
        wave:null,echo:null,read:null,nextSound:0,rest:0,soon:0,sound:0,search:0,
        ran:0,lastRun:-1};
    }
    const i=o.sites.findIndex(b=>!b.found);
    if(i!==v.index){
      v.index=i;v.clue=evidence(s,o,i);
      const j=i<0?o.sites.length-1:i-1;
      v.previous=j<0?null:evidence(s,o,j);
    }
    v.distance=dist(s.hero,animal);v.tier=tier(v.distance);
    v.gap=v.clue?dist(s.hero,v.clue):Infinity;
    v.wait=!!(v.job&&!v.job.hunt&&i===o.sites.length-1&&!Requests.able(s,v.job));
    return v;
  }
  const living=(s,b)=>!b.covered&&s.roaming.age(b)<b.life;
  // The population stores residents' approach routes backwards, and live
  // steps forwards. Sort by the instant the foot actually hit the ground.
  function following(s,v,b){
    const beyond=v.clue?.time??Infinity;
    const prints=s.roaming.traces.filter(p=>p.id===v.id&&p.time>b.time&&p.time<beyond&&
      Math.abs(p.x-b.x)<145&&Math.abs(p.y-b.y)<145&&living(s,p)).sort((l,r)=>l.time-r.time);
    const out=[b];
    for(const p of prints){
      const last=out.at(-1),gap=dist(p,last);
      if(gap>39)break;
      if(gap<12)continue;
      out.push(p);
      if(out.length===5)break;
    }
    // Old surface prints can wash away. The recorded route still gives a
    // heading at the confirmed site. Never interpolate to the live animal.
    if(out.length===1&&(b.sign!=null||b.site!=null)){
      const path=v.ticket?[v.clue||v.ticket.home]:
        s.quest.route.slice(s.quest.sites[b.sign].step+1).map(([x,y])=>({x,y}));
      let left=17,from=b;
      for(const to of path){
        const d=dist(from,to);
        if(d<1)continue;
        const dx=(to.x-from.x)/d,dy=(to.y-from.y)/d;
        while(left<d&&out.length<5){
          const x=from.x+dx*left,y=from.y+dy*left;
          if(Crossings.at(x,y)||(!v.animal.meta.water&&Marsh.wet(x,y)))return out;
          out.push({x,y,dx,dy,kind:b.kind,type:'print'});left+=17;
        }
        if(out.length===5)break;
        left-=d;from=to;
      }
    }
    return out;
  }
  function reveal(s,v,b){
    if(!b||b.id!==v.id||!living(s,b)||dist(s.hero,b)>range)return;
    // Finish the investigation on the ground before switching to listening.
    // A fleeing animal leaves longer strides once it is out of close range.
    const run=b.running&&s.roaming.age(b)<100;
    const style=run?'flight':v.tier==='brush'?'brush':'prints';
    if(v.tier==='quiet'&&!(s.tutorial&&v.clue)||v.tier==='listen'&&!v.clue&&!run)return;
    const marks=following(s,v,b);
    v.wave={marks,start:s.now,style};
  }
  function recall(s){
    const v=s.trailGuide;
    if(!v||!free(s))return;
    const from=v.read||v.previous;
    if(!from)return;
    let best=range,b=null;
    if(dist(s.hero,from)<reach&&living(s,from))b=from;
    else for(const p of s.roaming.visible(s.cam,range)){
      if(p.id!==v.id||p.time<from.time||v.clue&&p.time>=v.clue.time)continue;
      const d=dist(s.hero,p);
      if(d<best){b=p;best=d}
    }
    reveal(s,v,b);
  }
  function finish(s,b){
    const v=current(s);
    if(!v||b.id!==v.id||v.clue&&b.time>=v.clue.time)return;
    v.read=b;v.wave=null;
    if(b.running){
      v.lastRun=b.seq;v.flight=null;
      v.stop={x:s.hero.x,y:s.hero.y};
    }
    if(b.site!=null||b.sign!=null||b.running){
      v.done={spot:b,at:s.now,final:!v.clue};
      v.soon=s.now+1.25;
    }
    reveal(s,v,b);
  }
  function listen(s,v,fx){
    const a=v.animal,h=s.hero;
    if(v.tier!=='listen'||s.tutorial||v.clue||s.threat){
      v.echo=null;v.rest=0;return;
    }
    if(h.moving||s.reading){v.rest=0;return}
    if(v.rest<.7||s.now<max(v.nextSound,v.soon))return;
    const n=v.sound++,bird=a.meta.bird,water=Marsh.wet(a.x,a.y);
    const calls={wolf:'howl',boar:'snuffle',deer:'hind',ibex:'hind',moose:'hind',reindeer:'hind',bear:'growl',tiger:'growl'};
    const call=calls[a.kind];
    const cue=bird?'wings':water?'splash':n%3===2&&call?call:n%3===1?'trailStep':'rustle';
    const what=bird?'날갯짓':water?'물장구':cue==='rustle'?'풀 스치는 소리':cue==='trailStep'?'조용한 발소리':'낮은 울음소리';
    // A patch of reeds moves on the near side of the sound, never on top
    // of the animal. Keep captions and direction available with audio off.
    const r=(82+n%3*11)/v.distance;
    const x=R(h.x+(a.x-h.x)*r),y=R(h.y+(a.y-h.y)*r);
    v.echo={x,y,at:s.now,wet:Marsh.wet(x,y),text:Quests.bearing(h,a)+'에서 '+what};
    v.nextSound=s.now+4.7+(n%3)*.35;
    fx?.(cue,h.x+(a.x-h.x)*240/v.distance);
  }
  function step(s,dt,fx){
    const v=current(s);
    if(!v){s.trailGuide=null;return null}
    if(!free(s))return null;
    const now=s.now,h=s.hero;
    if(v.wave&&(now-v.wave.start>3.6||v.tier==='quiet'&&!(s.tutorial&&v.clue)||
      v.tier==='listen'&&!v.clue&&v.wave.style!=='flight'))v.wave=null;
    if(v.done&&now-v.done.at>1.65)v.done=null;
    if(v.echo&&now-v.echo.at>2.1)v.echo=null;
    if(s.tutorial&&s.tracking)s.tutorial.triedTracking=true;
    v.rest+=dt;
    listen(s,v,fx);
    // Once a confirmed animal bolts, keep only its own fresh stride.
    // Ordinary tracks from nearby, unrelated animals never take priority.
    if(v.stop&&dist(h,v.stop)>reach)v.stop=null;
    if(!v.clue&&v.tier!=='quiet'&&!s.tutorial&&!v.stop&&now>=v.search){
      v.search=now+.24;
      v.flight=s.roaming.near(h.x,h.y,range,v.id,false,
        p=>p.running&&s.roaming.age(p)<100&&p.seq>v.lastRun);
    }else if(v.clue||v.tier==='quiet'||v.stop)v.flight=null;
    if(s.tracking&&!v.wave&&now>=v.ran&&h.moving&&v.previous){
      v.ran=now+1.4;
      recall(s);
    }
    if(h.moving||s.threat||s.reward||s.near||s.tale.near()||v.wait||s.reading&&!s.reading.auto)return null;
    if(v.clue&&v.gap<=reach)return v.clue;
    if(v.flight&&dist(h,v.flight)<=reach)return v.flight;
    return null;
  }
  function title(s,b){
    if(b.running)return '달아난 발자국';
    const label=Ecology.signs[b.type]||'흔적';
    return b.type==='print'?s.species[b.kind].name+' '+label:label;
  }
  function detail(s,v){
    if(v.wait&&v.gap<=range)return Requests.timeLabel(v.job)+'에 조사하기';
    if(v.clue&&v.gap<=range)return v.gap<=reach?'잠시 멈추기':Ecology.signs[v.clue.type]+' 가까이 가기';
    if(v.wave)return v.wave.style==='brush'?'눌린 풀 따라가기':'발자국 따라가기';
    if(v.flight)return '달아난 발자국 조사';
    return '';
  }
  window.TrailGuide={reach,range,seconds,tier,free,step,recall,finish,title,detail};
})();
