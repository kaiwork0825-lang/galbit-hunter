const assert=require('node:assert/strict');
// Survey the live surface under the renderer. One measurement per square
// metre and two half-metre neighbours, with closer spacing on the boards.
module.exports=async function relief({ev,key,step}){
 await ev(()=>{TrailPlan.newSeed=()=>917});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.15);
 const {a,start,deck,edge,along,wood,bank}=await ev(() => {
 const {c,ground:g}=review;
 c.runSeed=917;c.frontier.permit=7;c.roaming.settle();
 c.tale=Tale.create(c,c.tale.events,false);g.refreshClues();
 const a=[],start=[0,0,0,0];
 for(const district of Districts.areas){
  const piles=[],slope=[],road=[];
  let water=0;
  for(let z=district.t/8+.25;z<district.b/8;z+=1)for(let x=district.l/8+.25;x<district.r/8;x+=1){
   const b=g.bank(x,z),y=g.height(x,z);
   const v=Math.round(y*100);
   if(!district.id){
     start[0]++;start[1]+=v;start[2]+=v*v;
     start[3]=(Math.imul(start[3],65599)+v)|0
   }
   if(b<0){
     if(y>0)throw Error('waterline raised');
     water++;continue
   }
   const d=Math.max(Math.abs(g.height(x+.5,z)-y),Math.abs(g.height(x,z+.5)-y));
   piles.push(y);slope.push(d);
   if(g.track(x,z)<1.38&&b>.48)road.push(d);
  }
  const take=(a,...levels)=>{
   a.sort((a,b)=>a-b);
   return levels.map(h=>+a[Math.floor(h*(a.length-1))].toFixed(2))
  };
  a.push({name:district.name,terrain:take(piles,.25,.5,.95,1),slope:take(slope,.95,.999,1),road:take(road,.95,.999,1),water})
 }
 let deck=0,edge=0,bank=0,wood=0,along;
 for(const b of [...g.bridges,...g.approaches]){
   const l=b.length/8;
   let before;
   for(let j=-15;j<=Math.ceil(l*10)+15;j++){
     const d=j*.1,x=b.x/8+d*b.dx,z=b.y/8+d*b.dy;
     const h=g.floorY(x,z),on=g.deck(x,z);
     if(d>.12&&d<l-.12) {
       deck=Math.max(deck,Math.abs(h-g.bridgeY));wood++
     }
     if(Districts.index(x*8,z*8)&&before!==undefined){
       const gap=Math.abs(before-h);
       if(gap>edge){edge=gap;along=[x,z,d,b.x,b.y]}
       if(!on&&g.bank(x,z)>0)bank=Math.max(bank,h)
     }
     before=h
   }
 }
 return {a,start,deck,edge,along,wood,bank}
});
 // Snapshot from the previous map at the same seed, including underwater
 // cells. A level block, a sum and a sequence check catch displaced banks.
 assert.deepEqual(start,[129600,10178793,1488466125,-237068853]);
 assert.deepEqual(a.map(t=>t.water),[24546,6274,5908,11875,12460,12861,5066,6885]);
 assert.equal(deck,0);assert(wood>=6754&&edge<.32&&bank<.78,'deck transition '+JSON.stringify([wood,edge,bank,along]));
 const peaks=[[2,3],[4,6],[9,12],[15,19],[8,10],[19,24],[10,14],[4,6]];
 for(const [i,t] of a.entries()){
   const [low,high]=peaks[i];
   assert(t.terrain[3]>low&&t.terrain[3]<high,t.name+' peak '+t.terrain);
   if(!i)continue;
   assert(t.slope[2]<.81&&t.road[2]<.5,t.name+' abrupt change '+t.slope+' '+t.road);
   assert(t.road[1]<.32,t.name+' trail '+t.road)
 }
 console.table(a.map(t=>[t.name,...t.terrain,t.road[2]]));
 const shots=await ev(() => {
 const {c,v,game,step,ground:g}=review;
 c.frontier.permit=4;c.roaming.settle();c.peril.grace=180;
 const shots=[];
  for(const [index,list]of [[1,[47,159,171,182,226]],[2,[89,128,297,576,683]]]){
   for(const seed of list){
    c.runSeed=seed;const t=c.tale=Tale.create(c,c.tale.events,false);
    Object.assign(t.q,{chapter:4,index,guide:true,read:index===1?['watch','name','lake']:['watch','name','lake','north']});
    const id=t.current.id,m=t.mark();Object.assign(c.hero,{x:m.x+3,y:m.y+16});game.reset();step(.13);
    const p=v.scene.getObjectByName(t.current.name)?.userData?.hide;
    if(!p)throw Error('missing '+id);
    const info=[seed,id,p.x,p.z,m.x/8,m.y/8];
    for(const h of [1.18,1.61]){
     if(p.x!==m.x/8||p.z!==m.y/8)throw Error('stale hide for '+seed);
     const d=g.obstacleBetween({x:p.x,y:p.y+h,z:p.z},{...p.water,y:.93});info.push(isFinite(d)?+d.toFixed(2):'ok')
    }
    shots.push(info)
   }
 }
 return shots
});
 for(const [seed,id,x,z,u,v,...both] of shots)assert.deepEqual(both,['ok','ok'],id+' '+seed);
 console.log('서거나 웅크려 관찰막 너머로 모래톱 보기',shots.length,'곳 · 다리',wood,'지점');
};
