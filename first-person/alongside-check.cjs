const assert=require('node:assert/strict');
module.exports=async function alongsideCheck(ev){
 const data=await ev(()=>{
   const {game,c,s,v,draw,step,core}=review,contact=MarshAudio.companion,wade=v.guideWade;
   const expect=(value,name)=>{if(!value)throw Error('guide '+name)};
   const paint=v.paint;
   v.paint=t=>v.uniforms.clock.value=t;
   const output=[],sounds=[],rings=[];
   MarshAudio.companion=(...a)=>{sounds.push(a);contact(...a)};
   v.guideWade=(...a)=>{rings.push(a);wade(...a)};
   const start=()=>{
     core.startLesson();game.reset();step(.17);
     sounds.length=rings.length=0;
     const b=c.tutorial.buddy;
     expect(b&&b.x===215&&b.y===496,'start');return b
   };
   const end=()=>{
     core.leaveLesson();step(.06);
     expect(!c.tutorial&&!v.scene.children.find(a=>a.name==='Doyun'&&a.visible),'gone');
     expect(!review.isBlocked(215/8,496/8),'left an obstacle');
     const n=sounds.length;step(.315);
     expect(sounds.length===n,'left a sound')
   };
   try{
     for(const fps of [15,30,60]){
       const b=start(),whistle=()=>sounds.filter(([name])=>name==='call').length;
       const h=c.hero;
       let halted=0,maximum=0,stable=0,average=0;
       const walk=(t,motion=0,shift=false)=>{
         for(let i=0;i<Math.round(fps*t);i++){
           const x=b.x,y=b.y;
           s.yaw=Math.atan2(b.x-h.x,h.y-b.y);
           step(1/fps,{x:0,z:motion,shift});
           const speed=Math.hypot(x-b.x,y-b.y)*fps/8;
           if(motion!==0&&speed<.066)halted++;
           if(motion!==0&&i>fps*.7){average+=speed;stable++}
           maximum=Math.max(maximum,speed);
           const n=sounds.length;draw();
           expect(n===sounds.length,'duplicate step')
         }
       };
       walk(.62);
       expect(!b.moving&&!sounds.length,'idle moving');
       c.quest.count=1;walk(.32);
       expect(!whistle(),'whistle too soon');
       walk(.29);
       const friend=v.scene.children.find(o=>o.name==='Doyun'&&o.visible);
       const pipe=friend.getObjectByName('Whistle');
       expect(pipe.visible&&whistle()===1,'signal');
       walk(1.44);
       expect(!pipe.visible&&whistle()===1&&friend.getObjectByName('Index').visible,'point after signal');
       walk(5.32,-1);
       const items=new Set(sounds.map(q=>q[0]));
       expect(items.has('water')&&rings.length>=2,'ford '+JSON.stringify([...items]));
       expect(items.has('grass')&&items.has('earth'),'land');
       expect(halted<3&&maximum<5.78,'pace '+[fps,halted,maximum]);
       walk(2.84);
       const separation=Math.hypot(h.x-b.x,h.y-b.y)/8;
       const count=sounds.length;
       walk(.67);
       expect(!b.moving&&count===sounds.length&&separation>=2.29&&separation<3.73,'settle '+[b.speed,separation,count,sounds.length]);
       output.push([fps,maximum,average/stable,halted,separation,sounds.length,rings.length]);end()
     }
     for(const shift of [false,true]){
       const b=start(),h=c.hero;
       let nearest=8;
       for(let i=0;i<245;i++){
         s.yaw=Math.atan2(b.x-h.x,h.y-b.y);
         step(1/60,{x:0,z:1,shift});
         nearest=Math.min(nearest,Math.hypot(h.x-b.x,h.y-b.y)/8)
       }
       expect(nearest>.76,'camera inside '+[shift,nearest]);
       output.push([shift,nearest]);end()
     }
     return output
   }finally{
     if(c.tutorial)core.leaveLesson();
     v.paint=paint;MarshAudio.companion=contact;v.guideWade=wade
   }
 });
 assert.equal(data.length,5);
 console.log('도윤의 신호와 장화, 물살, 두 사람의 간격',data.map(r=>r.map(n=>typeof n==='number'?+n.toFixed(3):n)))
}
