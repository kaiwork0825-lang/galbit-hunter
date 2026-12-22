// A photo contains take numbers and timing only, never a stream or a URL.
// Resolve the pictured performance against the same immutable sound banks.
module.exports=function albumSound(canopy,drum,clearCall,habitat,grove){
 return function albumVoice(echo,done){
    if(!active||muted||ctx.state!=='running'||echo?.v!==1)return;
    const {bird,notes}=echo,crow=bird==='crow',call=bird==='nuthatch'||crow,pair=bird==='bunting';
    const bear=echo.animal==='bear',cry=bear||echo.animal==='wolf';
    if(cry&&bird!=null||!cry&&echo.animal!=null)return;
    const bank=cry?grove:call?canopy:pair?habitat:bird==='drum'?drum:null;
    if(!bank||!Array.isArray(notes)||!notes.length||notes.length>(call||cry?1:pair?2:11))return;
    if(pair&&notes.length===2&&(notes[0]?.[1]!==0||notes[1]?.[1]!==1||notes[1]?.[0]<1200))return;
    let prev=-100;
    for(const note of notes){
       if(!Array.isArray(note)||cry&&note.length!==4)return;
       const [ms,id,rate,gain]=note;
       if(!Number.isInteger(ms)||ms<0||ms>(pair?2800:1450)||(prev<0?ms!==0:ms-prev<32)||
          !Number.isInteger(id)||(cry?id<0||id>=6||id%2!==(bear?0:1):crow?id<17||id>19:call?id<9||id>12:id<0||id>(pair?1:15))||
          !Number.isFinite(rate)||(cry?rate<.959||rate>1.062||gain!==1:rate<.76||rate>1.06)||
          !Number.isFinite(gain)||gain<.1||gain>1.26)return;
       prev=ms
    }
    const now=ctx.currentTime,master=ctx.createGain(),sources=[];
    // A fresh reply in the canopy can resemble part of the photo.
    // Leave the wind and water alone and give this call room to finish.
    const end=notes[notes.length-1];
    const tail=bank.clip(end[1]).duration/end[2];
    clearCall(end[0]/1000+tail+.43);
    master.connect(volume);
    let remaining=notes.length,cancelled=false;
    for(const [ms,id,rate,gain] of notes){
       const voice=ctx.createBufferSource(),level=ctx.createGain();
       voice.buffer=bank.clip(id);
       voice.playbackRate.value=rate;
       level.gain.value=(cry?bear?.248:.139:call?.089:pair?.019:id<12?.078:.063)*gain;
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
