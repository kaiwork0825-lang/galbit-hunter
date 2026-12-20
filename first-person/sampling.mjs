// Requests owns the sample. This display clock never grants an item,
// delays movement or changes the deadline for the last inspection.
export function sampling(c,prior,dt){
 if(c.tutorial||c.lens||c.work||c.returning||c.meals.action||c.threat?.alive||c.fieldDone||
    c.tale.modal||c.journey.busy||c.approach)return null;
 const mark=c.reading?.b;
 if(mark?.site!=null){
   const route=Requests.owner(c,mark);
   if(route&&route.sites.length===mark.site+1&&!route.fulfilled){
     const card=Requests.job(c,route);
     if((card.type==='sample'||card.type==='plant')&&Requests.able(c,card)){
       if(!prior||prior.mark!==mark||prior.closing){
         prior={mark,route,card,time:0,ready:false,plant:card.type==='plant',site:route.sites[mark.site]}
       }
       prior.time=.6*c.reading.progress;
       return prior
     }
   }
 }
 if(!prior)return null;
 if(!prior.ready&&!prior.closing){
   if(!prior.site.found||!prior.route.fulfilled){
     prior.closing=true;
     prior.time=Math.min(.57,prior.time)
   }else{
     prior.time=.6;prior.ready=true;
     MarshAudio.grove(prior.plant?'looseWing':'openPacket',c.hero.x/8,c.hero.y/8,.811)
   }
 }
 if(prior.closing){
   prior.time-=2.13*dt;
   return prior.time<=0?null:prior
 }
 if(!Requests.tickets(c).includes(prior.route))return null;
 const before=prior.time;
 prior.time+=dt*(c.hero.running?2.2:c.hero.moving?1.32:1);
 for(const [at,sound] of [[1.037,'openPacket'],[1.847,'mapTap'],[2.37,'drawCord']]){
   if(prior.time>=at&&before<at)MarshAudio.grove(sound,c.hero.x/8,c.hero.y/8,.734)
 }
 return prior.time>=3.143?null:prior
}
