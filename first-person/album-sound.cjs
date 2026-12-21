// A photo contains take numbers and timing only, never a stream or a URL.
// Resolve the pictured performance against the same immutable sound banks.
module.exports=function albumSound(canopy,drum,clearCall){
 return function albumVoice(echo,done){
    if(!active||muted||ctx.state!=='running'||echo?.v!==1)return;
    const {bird,notes}=echo,call=bird==='nuthatch';
    if(!Array.isArray(notes)||!(call?notes.length===1:bird==='drum'&&notes.length>0&&notes.length<=11))return;
    let prev=-100;
    for(const note of notes){
       if(!Array.isArray(note))return;
       const [ms,id,rate,gain]=note;
       if(!Number.isInteger(ms)||ms<0||ms>1450||(prev<0?ms!==0:ms-prev<32)||
          !Number.isInteger(id)||(call?id<9||id>12:id<0||id>15)||
          !Number.isFinite(rate)||rate<.76||rate>1.06||
          !Number.isFinite(gain)||gain<.1||gain>1.26)return;
       prev=ms
    }
    const now=ctx.currentTime,master=ctx.createGain(),sources=[];
    // A fresh reply in the canopy can resemble part of the photo.
    // Leave the wind and water alone and give this call room to finish.
    const end=notes[notes.length-1];
    const tail=(call?canopy:drum).clip(end[1]).duration/end[2];
    clearCall(end[0]/1000+tail+.43);
    master.connect(volume);
    let remaining=notes.length,cancelled=false;
    for(const [ms,id,rate,gain] of notes){
       const voice=ctx.createBufferSource(),level=ctx.createGain();
       voice.buffer=call?canopy.clip(id):drum.clip(id);
       voice.playbackRate.value=rate;
       level.gain.value=(call?.089:id<12?.078:.063)*gain;
       voice.connect(level);level.connect(master);
       voice.onended=()=>{
          voice.disconnect();level.disconnect();
          if(!--remaining){master.disconnect();if(!cancelled)done()}
       };
       voice.start(now+.018+ms/1000);sources.push(voice)
    }
    return ()=>{
       if(cancelled||!remaining)return;
       cancelled=true;
       const t=ctx.currentTime;
       master.gain.setTargetAtTime(0,t,.013);
       for(const source of sources)source.stop(t+.068)
    }
 }
};
