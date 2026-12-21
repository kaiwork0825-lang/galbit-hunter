// Three calls and six foot splashes. Select a new transient at contact
// instead of playing a full take-off recording on an unrelated clock.
module.exports=function swanSound(encoded){
 const samples=[];
 let read,last=0,foot=0;
 return name=>{
   read??=fieldRecording(encoded);
   if(name==='swanFeet'){
     foot=(foot+1+Number(Math.random()>.68))%6;
     return samples[foot+3]??=read(24000+foot*4600,4600,20000)
   }
   if(name==='swanUp')last=1-last;
   const i=name==='lonelySwan'?2:last;
   return samples[i]??=read(i*8000,8000,20000)
 }
}
