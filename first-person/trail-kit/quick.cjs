// Only the embedded copy of Supplies, Backpack and the pointer handler
// needs adapting. All twelve shortcuts use their usual
// transaction, equipment, tutorial and safety checks.
module.exports=function quick(file,s,patch,edit){
 if(file==='supplies.js'){
   s=edit(s,'    function ring(hold){','    const drinking={',`    function ring(hold){
      const keys=t?order.filter(k=>k!=='raw'&&stock[k]>0):null;
      if(!keys?.length&&t){say('먹을 것이 없어요. 물가에서 수통을 채워 보세요.');return}
      stop();
      m.wheel=s.outdoors.quick.create(s,keys,hold);
      m.noticeTime=0;m.hot='';
      fx('page');report('퀵 메뉴. 바깥쪽으로 움직여 고르고 가운데에서 놓으면 취소합니다.');sync();
    }
    function point(x,y,press=false){
      if(m.wheel)s.outdoors.quick.point(m.wheel,x,y,press)
    }
    function usePocket(i,from){
      const reason=s.outdoors.refuse(i);
      if(reason){if(m.pack)m.pack.message=reason;else{dismiss();say(reason)}return}
      dismiss();stop();m.noticeTime=0;
      if(i<=1)s.outdoors.prepare();
      else{
        const o=s.outdoors.eat(i);
        m.action={type:'eat',key:o.key,time:0,...eating,from,amount:1};
        changed()
      }
    }
    function choose(key){
      const p=s.outdoors.quick.entry(s,key);
      if(p.reason){dismiss();say(p.reason);return}
      if(p.pocket!=null){usePocket(p.pocket,'wheel');return}
      dismiss();
      if(key==='aid')Threats.aid(s);
      else if(key==='craft')s.outdoors.quick.bench(s);
      else if(key==='fill')waterAction(true);
      else use(key,'wheel')
    }`);
   s=edit(s,"        if(b.outdoors){\n          if(id==='use'){","        if(id.startsWith('item-')){",
    `        if(b.outdoors){
          if(id==='use')usePocket(b.pocket,'pack');
          return
        }`);
   s=patch(s,"if(id==='choose'&&w.selected)use(w.selected,'wheel');","if(id==='choose'&&w.selected)choose(w.selected);");
 }
 if(file==='backpack.js'){
   s=edit(s,'    function wheel(){','    return {field,reset,hit,pack,wheel,kitchen};',
    `    function wheel(){s.outdoors.quick.draw(g,s,d)}`);
 }
 if(file==='game.js'){
   s=patch(s,'if(meals.wheel)meals.point(x,y);','if(meals.wheel&&!meals.wheel.relative)meals.point(x,y,true);');
   s=patch(s,'if(m.wheel)m.point(x,y);','if(m.wheel&&!m.wheel.relative)m.point(x,y);');
   s=patch(s,'if(scene.meals.wheel)scene.meals.wheel.selected=null;',`if(scene.meals.wheel&&!scene.meals.wheel.relative)scene.meals.point(480,270,true);`)
 }
 return s
};
