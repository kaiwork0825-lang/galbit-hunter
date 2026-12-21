// All recordings use mono G.711 µ-law PCM. Decode only the requested
// slice when the sound first comes into earshot, on the existing context.
module.exports=function fieldRecording(encoded){
 const src=atob(encoded);
 const table=new Float32Array(256);
 for(let i=0;i<256;i++){
   const u=255-i,amp=(((u&15)*8+132)<<((u>>4)&7))-132;
   table[i]=(u&128?-amp:amp)/32768
 }
 return (offset,length,rate,level=1)=>{
   const sound=ctx.createBuffer(1,length,rate),out=sound.getChannelData(0);
   for(let i=0;i<length;i++)out[i]=table[src.charCodeAt(offset+i)]*level;
   return sound
 }
};
