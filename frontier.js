// Campaign state lives with the expedition. The lesson always gets a
// disposable copy, so practising cannot spend supplies or claim rewards.
(() => {
  'use strict';
  const copy=x=>structuredClone(x);
  function create(prev){
    const c={schema:1,permit:0,cleared:[],lessons:[],active:null,otherJobs:[],profile:{},gear:[],camps:{},places:[],dens:[],
      vouchers:0,supply:{bandage:3,wood:3},health:100,bleed:0,injury:0,skills:{},records:{},log:[],
      album:[],collection:[],witnessed:[],days:0,rescues:0,settled:false,story:null,trophy:'',pin:-1};
    if(!prev||prev.schema!==1)return c;
    for(const [key,value] of Object.entries(c)){
      const stored=prev[key];
      if(Array.isArray(value)?Array.isArray(stored):
        key==='active'?stored===null||stored?.id&&typeof stored.id==='string':
        typeof value==='number'?Number.isFinite(stored)&&stored>=0:
        typeof value==='object'?stored&&!Array.isArray(stored)&&typeof stored==='object':
        typeof stored===typeof value)c[key]=copy(stored);
    }
    c.health=Math.min(c.health,100);
    c.permit=Math.min(7,Math.floor(c.permit));
    // Pre-existing expeditions have just "active". Keep that ticket selected
    // and store each additional contract once, with its own trail and hide.
    const seen=new Set(c.cleared);
    const accepted=[c.active,...c.otherJobs].filter(a=>{
      const q=a&&Contracts.find(a.id);
      if(!q||seen.has(a.id)||!Array.isArray(a.sites)||a.target!==10000+q.key)return false;
      // Loading an expedition interrupts an unfinished sighting.
      if(q.type==='watch'&&!a.fulfilled)a.watch=0;
      seen.add(a.id);return true;
    });
    c.active=accepted.shift()||null;c.otherJobs=accepted;
    return c;
  }
  function saveCamps(s){
    const c=s.frontier;
    for(const o of s.journey.camps)if(o.built)c.camps[o.id]={
      level:o.level||1,fire:o.fire,trophy:o.trophy||null,decor:o.decor||0,pantry:o.pantry||{}
    };
  }
  function loadCamps(s){
    s.camp.trophy=s.frontier.trophy;
    for(const o of s.journey.camps){
      const data=s.frontier.camps[o.id];
      if(data)Object.assign(o,{built:true,level:data.level||1,fire:data.fire||0,
        trophy:data.trophy,decor:data.decor||0,pantry:data.pantry||{}});
    }
  }
  const has=(s,key)=>!s.tutorial&&!!s.frontier?.gear.includes(key);
  const identity=(s,id)=>s.runSeed.toString(36)+'-'+(id>=10000?'q':s.day)+'-'+id;
  const canTrade=s=>!s.tutorial&&s.home&&(s.fieldDone||s.frontier.settled||s.frontier.story?.closed||s.frontier.cleared.length>0);
  window.Frontier={create,saveCamps,loadCamps,has,identity,canTrade};
})();
