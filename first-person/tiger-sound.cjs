// Separate pools for a low warning and the last snarl before rushing.
// A buffer is decoded once, the first time a particular cut is heard.
module.exports=function tigerSound(encoded){
 let read;
 const clips=[],recent=[-1,-1];
 return name=>{
   let i=Math.floor(Math.random()*3);
   const close=Number(name==='snarl');
   if(recent[close]===i)i=(i+1+(Math.random()<.5?1:0))%3;
   recent[close]=i;
   read??=fieldRecording(encoded);
   return clips[3*close+i]??=close?read(66240+28400*i,28400,20000):read(i*22080,22080,20000)
 }
}
