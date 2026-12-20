const assert=require('node:assert/strict');
module.exports=async({ev,key})=>{
 for(const k of ['Enter','Enter','k'])await key(k);
 const run=await ev(()=>{
   const {c,game,s,v,step,ui}=review;
   const old=v.paint;
   c.runSeed=917;c.frontier.permit=7;c.roaming.settle();c.peril.grace=107;
   v.paint=t=>v.uniforms.clock.value=t;
   const at=(p,dx,dz,touch=false)=>{
      ui.touch=touch;
      Object.assign(c.hero,{x:p.x+dx,y:p.y+dz});game.reset();
      Object.assign(s,{yaw:Math.atan2(-dx,dz),pitch:-.09,stowed:true,down:1,time:35,spent:35,permit:7});
      game.camera(0);step(.121);step(.2);
      return [v.nameReview?.name||'',s.near,v.nameReview?.alpha]
   };
   const seen=[],blocked=[],slips=[];
   try{
      for(const [i,who]of Villagers.folks.entries()){
         const front=at(who,1,41,i%2===1);
         if(front[0]!==who.name||front[2]!==1)slips.push([who.name,front]);
         else seen.push(who.look);
         if(!who.person){
            const wall=at(who,3,-94);
            if(wall[0]===who.name)slips.push([who.zone,'wall',wall]);else blocked.push(who.zone)
         }
      }
      const guest=Villagers.folks[0];
      const front=at(guest,0,64),behind=at(guest,3,-94);
      const bori=at(guest,-70,-18);
      const shop=at(c.trader,0,37);
      const side=at(guest,0,64);s.yaw+=1.98;game.camera(0);step(.24);
      const facingAway=v.nameReview?.name;
      // Face a resident, walk around the side and reverse while a foot is lifted.
      // Compare each sole in world space, including the rig's own motion.
      const rig=v.scene.getObjectByName('Resident'+guest.look);
      const shoes=['Left sole','Right sole'].map(x=>rig.getObjectByName(x));
      const angle=x=>Math.atan2(Math.sin(x),Math.cos(x));
      at(guest,3,-94);
      const pose={raised:[0,0],drift:0,jump:0,both:0,height:0};
      for(let i=0;i<50;i++)step(.05);
      pose.hidden=[rig.userData.attention?.clear,rig.userData.attention?.look,rig.rotation.y];
      let prev=null,planted=null;
      const pivot=rig.getObjectByName('Staff pivot');
      const ferrule=pivot.position.clone(),shaft=ferrule.clone();
      const hand=rig.getObjectByName('Waist').children.filter(o=>o.name==='Palm')[1];
      pose.slip=pose.reach=pose.staff=0;
      const dt=1/60;
      for(let i=0;i<194;i++){
        const dx=i<86?-19:18,dy=i<86?8:-14;
        Object.assign(c.hero,{x:guest.x+dx,y:guest.y+dy});
        Object.assign(s,{x:c.hero.x/8,z:c.hero.y/8,yaw:Math.atan2(-dx,dy)});
        step(dt);
        rig.updateMatrixWorld(true);
        ferrule.set(8,0,12).applyMatrix4(pivot.matrixWorld);
        shaft.set(8,23,12).applyMatrix4(pivot.matrixWorld).sub(ferrule).normalize();
        const gap=hand.getWorldPosition(pivot.position.clone()).sub(ferrule).cross(shaft).length();
        pose.reach=Math.max(pose.reach,gap);
        const lift=ferrule.y-rig.position.y;
        pose.staff=Math.max(pose.staff,lift);
        if(lift>.000001)planted=null;
        else{
           if(planted)pose.slip=Math.max(pose.slip,ferrule.distanceTo(planted));
           planted=ferrule.clone()
        }
        const sole=shoes.map(o=>[o.position.y,o.rotation.y+rig.rotation.y]);
        if(sole.every(([y])=>y>.00001))pose.both++;
        for(const [j,[y,rot]]of sole.entries()){
           if(y>.06)pose.raised[j]++;
           pose.height=Math.max(pose.height,y);
           if(!prev)continue;
           const change=Math.abs(angle(rot-prev[j][1]));
           pose.jump=Math.max(pose.jump,change);
           if(y===0&&prev[j][0]===0)pose.drift=Math.max(pose.drift,change)
        }
        prev=sole;
        if(i===85)pose.greeting=[rig.userData.attention?.look,rig.rotation.y];
      }
      return {pose,seen:seen.length,blocked:blocked.length,slips,front,behind,bori,shop,facingAway}
   }finally{v.paint=old}
 });
 console.log('인사와 디딤발',run.pose);
 const {raised,drift,both,jump,height,hidden,greeting}=run.pose;
 assert.ok(!hidden[0]&&hidden[1]<.05&&Math.abs(hidden[2]-.4)<.07);
 assert.ok(greeting[0]>.8&&greeting[1]<-.8);
 assert.ok(raised.every(n=>n>=4)&&both===0&&height>1&&height<=1.133);
 assert.ok(jump<.23&&drift<1e-6);
 assert.ok(run.pose.staff>.056&&run.pose.staff<.075&&run.pose.slip<1e-6&&run.pose.reach<1e-6);
 assert.deepEqual(run.slips,[],JSON.stringify(run));
 assert.equal(run.seen,24);assert.equal(run.blocked,8);
 assert.equal(run.front[0],'수진');assert.notEqual(run.behind[0],'수진');
 assert.equal(run.bori[0],'보리');assert.equal(run.bori[1],'보리 대화');
 assert.equal(run.shop[0],'상인 태수');
 assert.notEqual(run.facingAway,'수진');
 console.log('이름 표시 · 시야와 가림, 대화 상대 우선',run.seen,run.blocked,run.bori,run.shop)
}
