import mist from './music/mist.mp3';
import embers from './music/embers.mp3';
import {rng} from './land.mjs';

// 물안개 사이 / 남은 불씨. Both recordings travel inside the offline page.
const pieces=[mist,embers];
// The old four-position switch used 0, 1, 2 and 3. Keep those saves
// distinct from small percentages picked on the new continuous control.
export function musicPercent(saved){
 const value=saved?.musicPercent;
 if(Number.isInteger(value)&&value>=0&&value<=100)return value;
 const legacy=saved?.music;
 return Number.isInteger(legacy)?[0,10,20,50][legacy]??20:20
}
const normal=.06*1.30;
function musicGain(percent){
 // Preserve the quieter presets exactly at 10% and 20%. The middle
 // notch is the new normal, with room on the right for louder playback.
 if(percent<=20)return .03*percent/20;
 if(percent<50)return .03+(normal-.03)*(percent-20)/30;
 return normal*percent/50
}

export function fieldMusic(c,s,ui){
 const random=rng(Date.now());
 let bus,voice,previous,wait=6,last,setting=ui.music;
 function presence(){
   const ear=c.trailGuide?.ear;
   if(!ui.music||c.threat||s.whistling||c.lastSignal?.reeds?.active||
      ear?.active||ear?.ready||ear?.heard||ui.mode==='album'||c.tale.modal)return 0;
   if(!ui.playing)return .32;
   if(s.aiming||c.tracking)return .14;
   return s.crouch ? .48 : 1
 }
 function listening(){
   return ui.mode==='menu'&&!ui.confirm&&MarshAudio.state()==='playing'&&presence()>0
 }
 function mix(changed=false){
   const level=musicGain(ui.music),next=voice.preview?0:level*presence();
   const adjusting=changed&&listening();
   if(!adjusting&&next===voice.level)return;
   const ctx=bus.context,now=ctx.currentTime;
   const volume=voice.gain.gain;
   volume.cancelScheduledValues(now);
   if(adjusting){
     // Audition at the walking level, then return to the softer menu
     // mix. Schedule on the audio clock because a still menu stops drawing.
     volume.setTargetAtTime(level,now,.035);
     volume.setTargetAtTime(next,now+3,.18);
     if(voice.preview)voice.source.stop(now+4)
   }else if(!next&&ctx.state==='suspended')volume.setValueAtTime(0,now);
   else volume.setTargetAtTime(next,now,next<voice.level ? .065 : 1.55);
   voice.level=next
 }
 async function begin(index,preview=false){
   const ctx=bus.context,current=voice={level:0,preview};
   try{
     const bytes=atob(pieces[index]),data=new Uint8Array(bytes.length);
     for(let i=0;i<bytes.length;i++)data[i]=bytes.charCodeAt(i);
     const buffer=await ctx.decodeAudioData(data.buffer);
     if(current!==voice)return;
     if(preview?!listening():!ui.playing||MarshAudio.state()!=='playing'||!presence()){
       if(preview){voice=null;return}
       voice=null;wait=2;return
     }
     const source=current.source=ctx.createBufferSource(),gain=current.gain=ctx.createGain();
     gain.gain.value=0;
     source.buffer=buffer;
     source.connect(gain).connect(bus);
     source.onended=()=>{
       source.disconnect();gain.disconnect();
       if(current!==voice)return;
       voice=null;last=undefined;
       if(!preview)wait=95+random()*70
     };
     // Skip the quiet lead-in only for a short preview between pieces.
     source.start(0,preview&&index===0?2.94:0);
     mix(preview);
     if(!preview)previous=index
   }catch(error){
     if(current!==voice)return;
     current.gain?.disconnect();
     voice=null;
     if(!preview){wait=95;previous=index}
     console.warn('배경음악을 재생하지 못했습니다.',error)
   }
 }
 return night=>{
   // The shared master handles global mute, tab visibility and suspension.
   // Use audio time, independent of frame rate and time skips at a camp.
   const changed=setting!==ui.music;setting=ui.music;
   if(voice?.preview&&!listening()){
     if(voice.gain){
       const now=bus.context.currentTime;
       voice.gain.gain.cancelScheduledValues(now);
       voice.gain.gain.setTargetAtTime(0,now,.021);
       voice.source.stop(now+.13)
     }
     voice=null
   }
   if(voice?.gain)mix(changed);
   if(MarshAudio.state()!=='playing'){last=undefined;return}
   const output=MarshAudio.musicBus();
   if(output!==bus){
     bus=output;voice=null;wait=6;last=undefined
   }
   if(!ui.music){wait=3;last=undefined;return}
   if(changed&&!voice&&listening())begin(Number(night>.32),true);
   if(voice||!ui.playing){last=undefined;return}
   const now=bus.context.currentTime;
   wait-=now-(last??now);last=now;
   if(wait<=0&&presence()===1)begin(previous==null?Number(night>.32):1-previous)
 }
}
