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

// Keep the file header and metadata out of the game bundle.
module.exports.asset=function recording(file,rate,length){
  const bytes=require('node:fs').readFileSync(require('node:path').join(__dirname,file+'.wav'));
  const begin=bytes.indexOf('data');
  if(begin<12||bytes.readUInt16LE(20)!==7||bytes.readUInt16LE(22)!==1||
     bytes.readUInt32LE(24)!==rate||bytes.readUInt32LE(begin+4)!==length||
     bytes.length!==begin+8+length)throw Error('Invalid field recording '+file);
  return "'"+bytes.subarray(begin+8).toString('base64')+"'"
};
