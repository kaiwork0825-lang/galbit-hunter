// A route selected at a sign stays tentative until that sign is recorded.
// The third search changes the phase before we restore the chosen lookout.
module.exports=function route(file,s,swap){
 if(file==='storyline.js'){
   s=swap(s,'자주 다니는 곳을 지도에 표시해 뒀어요. 몇 군데만 돌아봐도 어디로 갔는지 짐작하실 수 있을 거예요.',
    '도윤 씨도 이 지도를 접어 갔어요. 오늘은 당신이 세 곳을 골라 보세요. 그 사람이 멈췄던 곳에서요.');
 }
 if(file==='story.js'){
   s=swap(s,"if(q.pin===modal.site.id)q.pin=null;",`if(q.pin===modal.site.id)q.pin=null;
        if(modal.marked!==undefined&&q.visits.length<3){
          q.pin=modal.marked;
          s.saveRequested=true
        }`);
   s=swap(s,"t.cat?.changed(node.id);",`t.cat?.changed(node.id);
      if(node.id==='lair'&&modal.marked!==undefined)q.pin=modal.marked;`);
 }
 return s
}
