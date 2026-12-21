// Each lap comes from its own contact. Avoid repeating any of the
// previous four, even when a new view opens in the middle of a drink.
module.exports=function catSound(encoded){
 const clips=[],recent=[];
 let read,last=-1;
 return name=>{
    let i;
    if(name==='lapping'){
       i=Math.floor(Math.random()*15);
       while(recent.includes(i))i=(i+1)%15;
       recent.push(i);if(recent.length>4)recent.shift()
    }else{
       i=15+Math.floor(Math.random()*3);
       if(i===last)i=i===17?15:i+1;
       last=i
    }
    read??=fieldRecording(encoded);
    return clips[i]??=i<15?read(i*4440,4440,20000):read(66600+(i-15)*9440,9440,20000)
 }
}
