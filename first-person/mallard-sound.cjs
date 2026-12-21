// Mono, 20 kHz. The long response includes the softer fourth note.
// Keep the clips independent: each bill and position belong to one bird.
module.exports=function mallardSound(encoded){
 const slots={drake:[0,9600],henOverWater:[9800,16000],henClose:[26400,9000],lowQuack:[35800,5400]};
 let read;
 const clips={};
 return name=>{
   read??=fieldRecording(encoded);
   const [a,n]=slots[name];
   return clips[name]??=read(a,n,20000)
 }
}
