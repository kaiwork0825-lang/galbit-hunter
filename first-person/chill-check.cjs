const assert=require('node:assert/strict');
module.exports=async({ev,step,key})=>{
 await ev(()=>{TrailPlan.newSeed=()=>917});
 for(const k of ['Enter','Enter','k']){await key(k);await step(.06)}
 const intro=await ev(()=>{
    const {s,c,v,game,step}=review;
    c.tale.guide(false);c.frontier.permit=7;c.roaming.settle();c.peril.grace=120;
    Object.assign(c.hero,{x:32.1*8,y:60.92*8});game.reset();
    Object.assign(s,{spent:28,yaw:-.639,pitch:-.111});
    const vapour=v.scene.getObjectByName('사냥꾼의 입김');
    const sounds=[],play=MarshAudio.play;
    const start=AudioBufferSourceNode.prototype.start,breaths=[];
    AudioBufferSourceNode.prototype.start=function(...args){
      if(this.buffer?.sampleRate===24000&&this.buffer.duration>1.02&&this.buffer.duration<1.68){
        const data=this.buffer.getChannelData(0),rms=Math.sqrt(data.reduce((sum,x)=>sum+x*x,0)/data.length);
        breaths.push([this.buffer.duration,rms])
      }
      return start.apply(this,args)
    };
    MarshAudio.play=(id,...p)=>{
      if(id==='coldAir'||id==='shiver')sounds.push([id,s.t]);
      return play(id,...p)
    };
    review.brr={sounds,vapour};
    c.warmth=.31;step(.55);
    if(s.chill||vapour.count||sounds.length)throw Error('premature chill');
    c.warmth=.30;step(.3);step(.13);step(.11);step(.09);
    const first=[s.chill?.ice,s.chill?.count,vapour.count,sounds[0]?.[0]];
    step(.48);step(1.17);
    AudioBufferSourceNode.prototype.start=start;
    return [first,s.chill?.ice,vapour.count,c.warmth,breaths]
 });
 const [[edge,n,air,id],ice,empty,heat,breaths]=intro;
 assert.equal(heat,.30);
 assert(breaths.some(([d,rms])=>d>1.4&&rms>.007&&rms<.055),'missing or clipped shiver '+JSON.stringify(breaths));
 assert.equal(n,1);assert.equal(id,'shiver');
 assert(air>1&&edge>.28&&ice>edge&&ice>.69&&empty===0,'breath and frost '+JSON.stringify(intro));
 const test=await ev(()=>{
   const {s,c,e,game,brr}=review;
   const measure=(warmth,hold)=>{
     c.warmth=warmth;game.lower();c.focus=s.focus=0;s.exhausted=false;s.breath=1;
     s.aim=0;s.chill=null;s.t=12;s.stamina=1;
     const tick=()=>game.update(1/60,{x:0,z:0,shift:hold},true);
     game.act('aim');
     for(let i=0;i<85;i++)tick();
     let squared=0,peak=0,speed=0,x,y;
     const n=256,count=brr.sounds.length;
     for(let i=0;i<n;i++){
       tick();
       const dx=-e.rotation.y-s.yaw,dy=e.rotation.x-s.pitch;
       squared+=dx*dx+dy*dy;
       if(i){
         const delta=Math.hypot(dx-x,dy-y);
         speed+=delta;peak=Math.max(peak,delta)
       }
       x=dx;y=dy
     }
     return {amount:Math.sqrt(squared/n)*1000,delta:speed*1000/(n-1),
       peak:peak*1000,focus:s.focus,n:brr.sounds.length-count,clouds:s.chill?.count||0}
   };
   return [measure(.6,false),measure(.6,true),measure(.3,false),measure(.3,true),measure(.12,true)]
 });
 const [normal,still,cold,hold,low]=test;
 assert(cold.amount>normal.amount*1.4&&cold.delta>normal.delta*2,JSON.stringify(test));
 assert(hold.amount>still.amount*1.8&&hold.amount<cold.amount*.6);
 assert(hold.focus>.92&&hold.clouds===0&&hold.n===0&&low.clouds===0);
 assert(low.amount>hold.amount&&cold.peak<3.2);
 const last=await ev(()=>{
   const {s,c,game,step,brr}=review;
   game.lower();step(.49);step(.3);step(.13);
   const cloud=brr.vapour.count;
   c.warmth=.43;step(.48);
   const ice=s.chill?.ice,n=brr.sounds.length;
   step(4.22);
   return {cloud,ice,melt:s.chill===null,air:brr.vapour.count,newSounds:brr.sounds.length-n}
 });
 assert(last.cloud>0&&last.ice>0&&last.melt&&!last.air&&!last.newSounds,JSON.stringify(last));
 console.log('한기 · 체온 30 입김과 떨리는 숨, 서리와 해빙, 평소와 한기의 조준과 숨참기 (mrad)',intro,
   test.map(({amount,delta})=>[+amount.toFixed(3),+delta.toFixed(3)]),last)
};
