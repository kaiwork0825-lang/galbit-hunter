import mist from './music/mist.mp3';
import embers from './music/embers.mp3';
import {rng} from './land.mjs';

// 물안개 사이 / 남은 불씨. Both recordings travel inside the offline page.
const pieces=[mist,embers];
export const musicLevels=[
 {label:'꺼짐',gain:0},{label:'아주 작게',gain:.015},{label:'작게',gain:.03},{label:'보통',gain:.06}
];

export function fieldMusic(c,s,ui){
 const random=rng(Date.now());
 let bus,voice,previous,wait=6,last;
 function presence(){
   const ear=c.trailGuide?.ear;
   if(!ui.music||c.threat||s.whistling||c.lastSignal?.reeds?.active||
      ear?.active||ear?.ready||ear?.heard||ui.mode==='album'||c.tale.modal)return 0;
   if(!ui.playing)return .32;
   if(s.aiming||c.tracking)return .14;
   return s.crouch ? .48 : 1
 }
 function mix(){
   const next=musicLevels[ui.music].gain*presence();
   if(next===voice.level)return;
   const ctx=bus.context,now=ctx.currentTime;
   // Clear the field quickly for a call. Let the piano return slowly even
   // when the player repeatedly raises and lowers the scope.
   const volume=voice.gain.gain;
   if(!next&&ctx.state==='suspended')volume.setValueAtTime(0,now);
   else volume.setTargetAtTime(next,now,next<voice.level ? .065 : 1.55);
   voice.level=next
 }
 async function begin(index){
   const ctx=bus.context,current=voice={level:0};
   try{
     const bytes=atob(pieces[index]),data=new Uint8Array(bytes.length);
     for(let i=0;i<bytes.length;i++)data[i]=bytes.charCodeAt(i);
     const buffer=await ctx.decodeAudioData(data.buffer);
     if(current!==voice)return;
     if(!ui.playing||!ui.music||MarshAudio.state()!=='playing'||!presence()){
       voice=null;wait=2;return
     }
     const source=ctx.createBufferSource(),gain=current.gain=ctx.createGain();
     gain.gain.value=0;
     source.buffer=buffer;
     source.connect(gain).connect(bus);
     source.onended=()=>{
       source.disconnect();gain.disconnect();
       if(current!==voice)return;
       voice=null;wait=95+random()*70;last=undefined
     };
     mix();source.start();previous=index
   }catch(error){
     if(current!==voice)return;
     current.gain?.disconnect();
     voice=null;wait=95;previous=index;
     console.warn('배경음악을 재생하지 못했습니다.',error)
   }
 }
 return night=>{
   // The shared master handles global mute, tab visibility and suspension.
   // Use audio time, independent of frame rate and time skips at a camp.
   if(voice?.gain)mix();
   if(MarshAudio.state()!=='playing'){last=undefined;return}
   const output=MarshAudio.musicBus();
   if(output!==bus){
     bus=output;voice=null;wait=6;last=undefined
   }
   if(!ui.music){wait=3;last=undefined;return}
   if(voice||!ui.playing){last=undefined;return}
   const now=bus.context.currentTime;
   wait-=now-(last??now);last=now;
   if(wait<=0&&presence()===1)begin(previous==null?Number(night>.32):1-previous)
 }
}
