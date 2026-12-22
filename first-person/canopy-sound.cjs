// Runs in MarshAudio's closure. Each call gets a stable source in the
// terrain. Two buses let the reply stay across the water as the view turns.
module.exports=function canopySound(encoded,layer,right){
 const {hypot,min,max,abs}=Math;
 const read=fieldRecording(encoded),lookup=[],cache=[];
 const lengths=[25216,31616,32928,32800,31648,17920,41600,30096,39360,13424,12928,32080,
    13344,15568,18528,17632,21088,30736,30992,17888,22240,26048,26800,17920,17168,16304];
 for(const n of lengths)lookup.push(lookup.length?lookup[lookup.length-1]+lengths[lookup.length-1]:0);
 const groups={
   tit:[0,1,2],sparrow:[3,4,5],reed:[6,7,8],nuthatch:[9,10,11,12],
   magpie:[13,14,15,16],crow:[17,18,19],owl:[20,21,22],reply:[23,24,25]
 };
 // Gains refer to the loudest sustained syllable of each recording.
 const loudness={tit:.071,sparrow:.054,reed:.078,nuthatch:.067,magpie:.061,crow:.082,owl:.124,reply:.088};
 const ground=[
   ['reed','sparrow','tit','reed','sparrow','magpie'],
   ['reed','sparrow','reed','tit','magpie'],
   ['nuthatch','tit','tit','nuthatch','crow'],
   ['tit','magpie','crow','nuthatch'],
   ['reed','tit','reed','sparrow','magpie'],
   ['crow','nuthatch','crow','tit'],
   ['nuthatch','magpie','tit','magpie','crow'],
   ['reed','crow','reed','magpie','tit']
 ];
 const previous=new Map();
 let last='',hushed=0,ends=0;
 const pick=a=>a[Math.floor(random(0,a.length))];
 const stereo=[layer(true),layer(true)].map(output=>{
    const air=ctx.createBiquadFilter();
    air.type='lowpass';air.Q.value=-2.8;air.frequency.value=8100;
    air.connect(output.bus);
    return {air,output,until:0,owner:null}
 });
 function release(v){
    if(v.song&&v.owner?.song===v.song)v.owner.song=null;
    v.owner=null;v.source=null;v.song=null;v.until=0
 }
 const clip=i=>cache[i]??=read(lookup[i],lengths[i],16000);
 function singing(v,t,id,bird){
    // Measure only the syllable under the bill, including a small
    // anticipation for the breath. A suspended context holds its frame.
    const src=v.source,tree=v.owner;
    const pcm=src.buffer.getChannelData(0);
    const clock=()=>{
       const at=Math.floor((ctx.currentTime-t)*src.playbackRate.value*16000);
       if(at< -500||v.source!==src||!tree.live)return 0;
       let q=0;
       for(let i=0;i<18;i++)q+=Math.abs(pcm[at-96+i*39]||0);
       return unit(q*.637-.044)
    };
    clock.echo=()=>{
       if(v.source===src&&tree.live&&ctx.currentTime>=t&&ctx.currentTime<v.until)
          return {v:1,bird,notes:[[0,id,src.playbackRate.value,1]]}
    };
    tree.song=v.song=clock
 }
 function place(channel,scene,x,z){
    if(ctx.currentTime>=channel.until)return;
    const {owner,output,kind,air}=channel;
    if(channel.song&&!owner.live){
       ease(output.bus.gain,0,.061);
       channel.source.stop(ctx.currentTime+.219);release(channel);return
    }
    const dx=owner.x-x,dz=owner.z-z;
    const d=hypot(dx,dz,Math.min(owner.h*.498,6.87));
    const p=.913*right(dx,dz)/hypot(dx,dz,3.239);
    const range=unit((42.9-d)/26.9)/Math.sqrt(1+d*d/231);
    const behind=right(dz,-dx);
    const off=unit(.5+behind/(d*2));
    const shade=1-.76*unit(.82*scene.weather.rain+.58*scene.weather.snow);
    const exposure=unit(1-1.57*(scene.focus||0));
    const volume=loudness[kind]*channel.level*shade*range*(.62+.38*exposure);
    if(output.pan)ease(output.pan.pan,Math.round(p*200)/200,.069);
    ease(air.frequency,Math.round(7950-2880*unit((d-7)/23)-1517*off),.111);
    ease(output.bus.gain,Math.round(volume*10000)/10000,.061)
 }
 function silence(delay){
    const now=ctx.currentTime;
    hushed=max(hushed,now+delay);ends=0;
    for(const v of stereo){
       if(v.until>now&&v.source){
          ease(v.output.bus.gain,0,.048);
          v.source.stop(now+.201)
       }
       release(v)
    }
 }
 function reset(){
    silence(.236);
    hushed=ctx.currentTime+.34;
    previous.clear();last=''
 }
 function send(index,tree,kind,t){
    const v=stereo[index],choices=groups[kind];
    const i=pick(choices.filter(n=>n!==previous.get(kind)));
    previous.set(kind,i);
    const src=ctx.createBufferSource();
    src.buffer=clip(i);src.playbackRate.value=random(.972,1.032);
    release(v);v.kind=kind;v.owner=tree;v.source=src;
    v.level=random(.84,1.06)*(index?.828:1);
    v.until=t+src.buffer.duration/src.playbackRate.value;
    src.connect(v.air);src.start(t);
    if(tree.live&&(kind==='nuthatch'||kind==='crow'&&tree.byDeer))singing(v,t,i,kind);
    src.onended=()=>{if(v.source===src)release(v)};
    return v.until
 }
 function update(scene,x,z){
    if(ctx.currentTime>=ends)return;
    if(scene.threat?.alive||scene.work||scene.meals?.cook||scene.journey?.busy){
       silence(1.76);return
    }
    for(const v of stereo)place(v,scene,x,z)
 }
 function call(scene,trees,water,canopy,night){
    const now=ctx.currentTime;
    if(now<max(hushed,ends)||!trees.length)return;
    const x=scene.hero.x/8,z=scene.hero.y/8;
    const zone=Districts.index(x*8,z*8);
    const nightfall=night>.515;
    const wet=water>.078&&[0,1,4,7].includes(zone);
    const suite=nightfall?['owl','owl','reply']:ground[zone]||ground[0];
    const pool=suite.filter(k=>(k!=='reed'||wet)&&(k!==last||k==='owl'));
    let kind=pick(pool.length?pool:suite);
    const seats=[];
    if(!nightfall&&zone===2){
       for(const tree of trees)if(tree.pineSeat?.live)seats.push(tree.pineSeat);
       if(seats.length&&last!=='nuthatch'&&(!last||random(0,1)<.566))kind='nuthatch'
    }
    const range=t=>hypot(t.x-x,t.z-z);
    function rate(t){
      const d=range(t),air=kind==='crow'||nightfall;
      let cost=abs((air?17:11)-d)+random(0,8);
      if(kind==='reed')cost+=unit(Marsh.shore(t.x*8,t.z*8)/74)*10;
      if(kind==='nuthatch'&&t.wood===2)cost-=2.9;
      return cost
    }
    let at,cost=Infinity;
    // Nearby trees are already collected for the wind mix.
    const from=kind==='nuthatch'&&seats.length?seats:trees;
    for(const tree of from){
       const score=rate(tree);
       if(score<cost){at=tree;cost=score}
    }
    let end=send(0,at,kind,now+.146);
    last=kind;
    const chance=nightfall?.481:kind==='sparrow'||kind==='crow'?.061:kind==='nuthatch'?.39:.231;
    if(random(0,1)<chance){
       const axis=t=>right(t.x-x,t.z-z)/Math.max(1,range(t));
       const p=axis(at);
       let answer,score=0;
       for(const other of from.length>1?from:trees){
         const d=range(other);
         if(d<6.3||d>24||hypot(other.x-at.x,other.z-at.z)<8.9)continue;
         const v=abs(p-axis(other))+.023*d+random(0,.283);
         if(v>score){answer=other;score=v}
       }
       if(answer){
          const answerKind=kind==='owl'?'reply':kind==='reply'?'owl':kind;
          end=send(1,answer,answerKind,end+(nightfall?random(1.711,3.411):random(.751,1.733)))
       }
    }
    ends=end;update(scene,x,z);
    const rain=1+.539*scene.weather.rain+.73*scene.weather.snow;
    const wait=nightfall?random(11.2,20.3):random(4.038,8.411)*(zone===5?1.36:1.066-.214*canopy);
    return {end,wait:1000*(end-now+wait*rain)}
 }
 // Use an available channel only. The wind, other birds and the
 // player's listening window can postpone the sentry's first call.
 function river(scene,perch){
    const now=ctx.currentTime;
    if(!perch?.byDeer||!perch.live||now<max(ends,hushed)||scene.threat?.alive||scene.meals?.cook||
       scene.work||scene.journey?.busy||scene.focus>.25)return;
    ends=send(0,perch,'crow',now+.07);last='crow';
    stereo[0].level*=.89;
    update(scene,scene.hero.x/8,scene.hero.y/8);
    return ends
 }
 return {call,river,update,silence,reset,clip}
};
