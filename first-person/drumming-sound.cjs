// Separate strikes keep contact with the trunk at the real frame rate,
// and leave no unplayed roll in the air if a bird takes flight.
module.exports=function drummingSound(encoded){
 const read=fieldRecording(encoded),taps=[],bank=[-1,-1];
 let offset=0;
 for(const n of [1072,880,848,848,768,816,752,688,896,752,896,816,4864,4720,2784,3520]){
    taps.push({at:offset,n});offset+=n
 }
 function choose(probe){
    const k=+probe,count=probe?4:12;
    const pick=bank[k]=(bank[k]+1+Math.floor(random(0,count-1)))%count;
    choose.last=pick+12*k;
    return choose.clip(choose.last)
 }
 choose.clip=i=>{
    const t=taps[i];
    return t.clip??=read(t.at,t.n,16000)
 };
 return choose
};
