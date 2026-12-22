// Targeted scene tests skip the walk. The complete expedition in
// footpath-check walks to these same markers without repositioning.
module.exports=()=>{

 // Start the species-specific observation tests at the moment after
 // hearing. Use the real entry routine, with a fixed location so the
 // existing close-up, terrain and flock measurements stay comparable.
 review.startObservation=a=>{
   const {c}=review;
   const ticket=Requests.owner(c,a),job=ticket&&Requests.job(c,ticket);
   if(!a?.awaitCall||!ticket||!Requests.confirm(ticket)||job.type!=='watch')throw Error('not ready to observe '+a?.id);
   const p=ticket.home;
   for(let d=0;d<65;d+=4)for(let j=0;j<16;j++){
     const x=p.x+d*Math.cos(j*Math.PI/8),y=p.y+d*Math.sin(j*Math.PI/8);
     if(c.roaming.arrive(a,x,y))return
   }
   throw Error('no observation site '+a.id)
 };
 review.followEvidence=(start,close=false)=>{
    const {c,core,step,v}=review,t=c.tale,q=t.q;
    const pen=v.paint;
    const check=(p,msg)=>{if(!p)throw Error(start+' → '+t.current.id+' '+msg)};
    check(!t.modal&&t.current.id===start,'expected first piece of evidence');
    const chapter=q.chapter,count=q.read.length,old=c.frontier.permit;
    const list=t.chapter.steps.slice(q.index);
    if(['name','compare'].includes(list.at(-1).id))list.pop();
    try{
      v.paint=t=>v.uniforms.clock.value=t;
      for(const n of list){
        check(!t.modal&&n===t.current&&c.frontier.permit===old,'reward or step out of order');
        const p=t.mark();
        Object.assign(c.hero,{x:p.x+4,y:p.y+15,moving:false,running:false});
        step(.046);
        check(t.near()&&t.interact(),'no interaction');
        for(let j=0;j<12&&t.modal?.node;j++){
           const m=t.modal;
           core.key(m.asking?'Digit'+(m.test[2]+1):'KeyE')
        }
        check(q.read.includes(n.id),'step not recorded')
      }
      check(q.read.length===count+list.length,'repeated evidence');
      const ends=list.at(-1).referral;
      check(ends?!!t.modal?.summary&&q.chapter===chapter+1:!t.modal&&q.chapter===chapter,'wrong chapter');
      if(close&&t.modal?.summary)core.key('KeyE');
      step(.126);
      return t.current.id
    }finally{v.paint=pen}
 }
}
