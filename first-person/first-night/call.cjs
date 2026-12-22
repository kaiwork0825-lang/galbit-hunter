// Freeze only the story clock at each reply. The second clock belongs to
// the people, steam, water, wind and fire. A late reply waits until the
// last note of the demonstration so both players never whistle over it.
module.exports=function exchange(play){
 const waits=[8.602,24.137,35.688];
 function init(m){
    Object.assign(m,{pauseAt:0,prompt:0,waited:0,air:0,idle:0,early:false,end:45.2})
 }
 function teaching(m){return m.prompt===1&&m.waited>=4.68&&m.waited<6.5}
 function again(m){
   if(m.prompt!==1||teaching(m)||m.queued)return;
   m.waited=4.68;m.askedAgain=true;
   m.buttons=[];m.hot=-1
 }
 function respond(m){
   if(m.prompt){
     if(teaching(m)){m.queued=true;return}
     if(m.prompt===1)m.firstAnswer=true;
     m.prompt=0;m.pauseAt++;m.waited=0;m.early=false;m.queued=false;
     m.buttons=[];m.hot=-1;
     return
   }
   if(waits[m.pauseAt]-m.time<.52)m.early=true
 }
 function skip(s,t,m,finish){finish(s,t,m)}
 function tick(m,dt,cues){
   const prev=m.time-dt;
   m.air+=dt;
   if(m.time>=waits[m.pauseAt]){
     m.time=waits[m.pauseAt];m.prompt=m.pauseAt+1;
     const excess=Math.max(0,dt-(m.time-prev));
     m.waited+=excess;m.idle+=excess;
     if(m.prompt===1&&m.waited>=5.3&&m.waited-excess<5.3)play('whistleup',-.275);
     if(m.early||m.queued&&!teaching(m))respond(m)
   }
   for(const [at,name,pan] of cues)if(prev<at&&m.time>=at)play(name,pan,m)
 }
 function prompt(g,d,s,m,button){
   const t=m.time,mobile=s.pointer.touch;
   const answering=t>=8.98;
   // Draw the actual rising or falling notes. The last bar must die
   // away during the pause instead of hanging above the caption.
   const since=t>24?t-24.56:answering?t-9.04:m.prompt===1&&m.waited>4.62?m.waited-5.3:t-7.55+m.waited;
   if(since>-.05&&since<1.24){
     for(let j=0;j<2;j++){
       const age=since-.37*j;
       if(age<0||age>.861)continue;
       g.save();g.globalAlpha=Math.max(0,Math.min(1,age*16,(.861-age)*3));
       const x=469+22*j,y=401+(answering?4*j:-4*j);
       for(let i=0;i<5;i++){
         const h=[3,5,8,5,3][i];
         d.rect(x-7+i*3,y-h,2,2*h,answering?'#ffc779':'#c6f6cf')
       }
       g.restore()
     }
   }
   if(!m.prompt)return;
   const label=['',m.queued?'답할 준비':'도윤에게 답하기','도윤을 부르기','장갑 집기'][m.prompt];
   const desc=m.prompt===3?'':teaching(m)?'“이렇게 두 번. 너도 해 봐.”':'호루라기를 짧게 두 번 분다';
   const col=m.hot===2?'#ffe3a6':'#ffc779';
   const y=463,x=480,w=mobile?246:276;
   m.buttons.push({x:x-w/2-20,y:y-23,w:w+40,h:57,i:2});
   g.save();g.globalAlpha=Math.min(1,m.waited*7);
   if(desc){
     d.cut(x-127,410,254,29,'#1d1414ce',4);
     d.word(desc,x,425,16,'#ffebca','center',2,'journal')
   }
   d.cut(x-w/2,y-21,w,45,'#1e1615ed',5);
   const key=mobile?'터치':(m.prompt===3?'E  ·  클릭':'O  ·  클릭');
   d.cut(x-w/2+9,y-13,mobile?51:79,29,col,3);
   d.word(key,x-w/2+(mobile?34:48),y+2,15,'#31221b','center',0);
   d.word(label,x+(mobile?27:39),y+2,19,'#fff4d0','center',1,'journal');
   if(m.prompt===1&&!teaching(m))button(g,d,m,696,442,213,45,mobile?'한 번 더 들려줘':'F   한 번 더 들려줘',3);
   g.globalAlpha*=.91+.09*Math.cos(m.waited*2.64);d.rect(x-w/2+6,y+21,w-12,1,col);
   g.restore()
 }
 return {init,respond,tick,skip,prompt,again}
}
