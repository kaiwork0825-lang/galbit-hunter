const assert=require('node:assert/strict');

// Walk the same forest twice, keeping the game clock and the private
// recording clock in step. No microphone, external file or live save.
async function plates({ev,key,step,page}){
 await ev(()=>{TrailPlan.newSeed=()=>917});
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.12);
 await page.waitForFunction(()=>review.game.photos.load().ready);
 await ev(async()=>{
   const {game,c,s,v,ground,step}=review,ctx=albumClock;
   const first=ctx.suspend(.003);window.song=ctx.startRendering();await first;
   c.runSeed=917;c.frontier.permit=7;c.roaming.settle();
   Object.assign(c.weather,{wind:.23,rain:0,cover:.185,fog:.104,wet:.16,snow:0});
   c.phase=c.dayLength*.227;c.sun=Daylight.path(.227);
   const snap=JSON.stringify(c.roaming.snapshot()),paint=v.paint;
   let n=0,actor;
   window.placeAnimal=id=>{
     game.lower();
     c.roaming.restore(JSON.parse(snap));
     const a=actor=c.marks.find(a=>a.id===id);
     const bear=a.kind==='bear',r=bear?9.5:8.91;
     const phi=(id===5121?12:id===5021?26:-25)*Math.PI/18;
     Object.assign(c.hero,{x:a.x+8*r*Math.sin(phi),y:a.y+8*r*Math.cos(phi),moving:false,running:false,cool:0});
     c.peril.grace=300;
     game.reset();
     Object.assign(s,{stowed:true,down:1,time:36,spent:19,crouch:bear,creep:bear?1:0,yaw:-phi});
     game.camera(0);if(!c.lens?.photo)game.act('KeyK');s.zoom=s.lens=2.063;
     s.pitch=Math.atan2(ground.height(a.x/8,a.y/8)+.923-v.eye.position.y,r);
     game.camera(0)
   };
   window.exposeAt=async([time,back])=>{
     const a=actor;
     const still=()=>time<0?n<-time:a.pursuit?.stage!=='challenge'||a.pursuit.t<time;
     async function advance(shoot){
       const suspended=ctx.suspend(++n/24);await ctx.resume();await suspended;
       const q=game.animals.ridgeStag(a),e=v.eye.position;
       if(q){
         const point=game.animals.head(a);
         s.yaw=Math.atan2(point.x-e.x,e.z-point.z)+(shoot&&back?Math.PI:0);
         s.pitch=Math.atan2(point.y-e.y,Math.hypot(point.x-e.x,point.z-e.z))
       }
       if(shoot)game.act('fire');
       step(1/24)
     }
     const before=n;
     v.paint=t=>v.uniforms.clock.value=t;
     try{
       while(still()){
         if(n-before>172)throw Error('late '+[a.id,a.pursuit?.stage,a.pursuit?.t]);
         await advance(false)
       }
     }finally{v.paint=paint}
     await advance(true);
     const voice=MarshAudio.heardChallenge(a);
     if((time>0)!==!!voice)throw Error('missing call '+[a.id,a.pursuit?.t]);
     return {id:a.id,uid:a.uid,hover:c.hover?.id,kg:a.mass,voice,n}
   }
 });
 const scenes=[[5121,-18],[5121,1.27],[5021,.74,true],[5021,1.45],[2630,1.19]];
 let previous;
 const actual=[];
 for(const [id,time,back] of scenes){
    if(previous!==id)await ev(id=>placeAnimal(id),id);
    previous=id;
    const row=await ev(q=>exposeAt(q),[time,back]);
    actual.push(row);
    await page.waitForFunction(()=>!review.game.photos.load().saving)
 }
 await ev(async()=>{await albumClock.resume();await song});
 const films=()=>ev(()=>review.game.photos.load().frames.map(({photo:p})=>
      [p.animal,p.study,p.echo,p.note,p.blob.size]));
 const list=await films();
 console.log('사진첩 · 피사체와 현장음',JSON.stringify({actual,list}));
 assert.equal(list.length,5);
 for(const [i,j] of [[0,4],[1,3],[3,1],[4,0]]){
   assert.equal(list[i][0],i===0?'wolf':'bear');
   assert.deepEqual(list[i][1].kg,actual[j].kg);
   assert.deepEqual(list[i][2]||null,actual[j].voice||null);
   assert(list[i][4]>1800);
 }
 assert(!list[2][2]&&!list[2][1],'turned away from the roar');
 assert(list[1][1].foot>list[3][1].foot&&list[1][1].distance===9.5);
 assert.equal(list[3][1].tag,list[4][1].tag);
 assert.notEqual(list[1][1].tag,list[3][1].tag);
 assert.match(list[0][3],/울부짖/);assert.match(list[1][3],/포효/);
 await page.reload();await key('Enter');await step(.08);await key('Tab');
 await page.waitForFunction(()=>review.game.photos.load().ready);await step(.04);
 assert.deepEqual(await films(),list);
 const buttons=()=>ev(()=>review.ui.buttons.map(b=>b.id));
 const press=async k=>{await key(k);await step(.04)};
 const tap=async id=>{
   const {x,y,w,h}=await ev(id=>review.ui.buttons.find(b=>b.id===id),id);
   await page.touchscreen.tap(x+w/2,y+h/2);await step(.04)
 };
 assert(!(await buttons()).includes('compare'));
 await press('r');await press('ArrowRight');
 assert((await buttons()).includes('compare'));
 await press('c');
 for(const k of ['play1','play2','next'])assert((await buttons()).includes(k),k);
 await press('r');await tap('play2');
 await press('ArrowRight');
 assert(!(await buttons()).includes('play2'));
 await tap('prev');await press('t');await tap('play1');
 await press('Escape');
 assert(await ev(()=>review.game.photos.opened&&!review.c.paused));
 await tap('compare');await tap('compare');
 assert((await buttons()).includes('large'));
 const tape=await ev(()=>[albumVoices,voiceCuts]);
 const original=actual.reverse();
 assert.equal(tape[1],5);
 for(const [i,j] of [0,1,3,3,1].entries()){
    const [len,speed]=tape[0][i];
    assert.equal(len,j===0?72000:57600);
    assert(Math.abs(speed-original[j].voice.notes[0][2])<.00001);
 }
 // A silent photo from an older version must stay browsable by itself.
 await ev(()=>{delete review.game.photos.load().frames[1].photo.study;review.ui.dirty=true});
 await step(.04);await press('c');
 assert(!(await buttons()).includes('compare'));
 await press('Escape');
 assert(await ev(()=>!review.game.photos.opened&&!review.c.paused));
 await ev(()=>{
   const play=(notes,extra)=>MarshAudio.albumVoice({v:1,animal:'bear',notes,...extra},()=>{});
   const note=[[0,0,1,1]];
   for(const bad of [[],[false],[[0,0,1]],[[0,0,1,1,1]],[[0,2,NaN,1]],[[0,0,2,1]],[[0,1,1,1]],[[0,6,1,1]],note.concat(note)]){
     if(play(bad))throw Error('invalid note '+JSON.stringify(bad))
   }
   if(play(note,{bird:'crow'})||play(note,{animal:'wolf'}))throw Error('different animal');
   MarshAudio.mute(true);
   if(play(note))throw Error('muted')
 });
 console.log('현장 촬영 5장 · 개체 구분 · 발자국과 울음 복원 · 키보드 · 터치 · 이전 사진 · 잘못된 기록',tape)
}
plates.install=()=>{
 window.AudioContext=class extends OfflineAudioContext{
   constructor(){super(2,48000*27,48000);window.albumClock=this}
   get state(){return 'running'}
 };
 window.albumVoices=[];window.voiceCuts=0;
 const p=AudioBufferSourceNode.prototype,start=p.start,stop=p.stop;
 const calls=new WeakSet();
 p.start=function(...args){
   if(window.review?.game.photos.opened&&[57600,72000].includes(this.buffer?.length)){
     calls.add(this);albumVoices.push([this.buffer.length,this.playbackRate.value])
   }
   return start.apply(this,args)
 };
 p.stop=function(...args){if(calls.has(this))window.voiceCuts++;return stop.apply(this,args)}
};
module.exports=plates;
