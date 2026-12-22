// A fire is a place to sleep for as long as it burns. Never register it
// as an outpost, a fast-travel destination, or a permanent storage ID.
module.exports=function rest(file,s,patch){
 if(file==='journey.js'){
   s=patch(s,'const isCamp=o=>o===s.camp||camps.includes(o);',
     'const isCamp=o=>o===s.camp||camps.includes(o)||!!o?.trailFire&&o===s.outdoors?.fire.camp();');
   s=patch(s,'return candidates.sort((a,b)=>dist(a,s.hero)-dist(b,s.hero))[0];',
     `const fire=s.outdoors?.fire.camp();
      if(fire)candidates.push(fire);
      return candidates.sort((a,b)=>dist(a,s.hero)-dist(b,s.hero))[0];`);
   s=patch(s,'본부나 쉼터 옆에서 J를 누르세요.','야영지나 피워 둔 모닥불 곁에서 J를 누르세요.');
   s=patch(s,'api.panel=o;api.sub=null;api.subPage=0;', "api.panel=o;api.sub=o.trailFire?'time':null;api.subPage=0;");
   s=patch(s,'if(!api.sub){close();return}','if(!api.sub||api.panel?.trailFire){close();return}');
   s=patch(s,'return isCamp(api.panel)?Outposts.menu(s,api,api.panel,pelts):[];',`
      if(!isCamp(api.panel))return [];
      if(api.panel.trailFire)return Outposts.times.map(([label,when,extra])=>({
        id:'rest',text:label+'까지',extra,when,label
      }));
      return Outposts.menu(s,api,api.panel,pelts);`);
   // No doorway to walk to or bed to climb out of. In rough terrain even
   // a single step after the camera cut could put the player into a tree.
   s=patch(s,'p.up=r.sleep;p.down=p.diagonal=false;',`p.up=r.sleep;p.down=p.diagonal=false;
      if(o.trailFire){p.x=r.from.x;p.y=r.from.y;p.up=p.moving=false}`);
   s=patch(s,'p.x=r.o.x-2;p.y=r.o.y+3;', 'if(!o.trailFire){p.x=r.o.x-2;p.y=r.o.y+3}');
   s=patch(s,'if(t>4.4&&t<5.36){p.up=false;', 'if(o.trailFire){p.up=p.down=p.moving=false}else if(t>4.4&&t<5.36){p.up=false;');
   s=patch(s,'s.saveRequested=true;api.rest=null;p.unarmed=false;',`if(r.sleep)s.outdoors?.fire.tick();
        s.saveRequested=true;api.rest=null;p.unarmed=false;`);
 }
 if(file==='game.js'){
   s=patch(s,'Object.assign(hero,{x:o.x-2,y:o.y+3,stamina:1,',
     'Object.assign(hero,{x:o.trailFire?hero.x:o.x-2,y:o.trailFire?hero.y:o.y+3,stamina:1,')
 }
 if(file==='camp.js'){
   s=patch(s,'function draw(g,x,y,t,night=0,lit=true,style=0) {',
     'function draw(g,x,y,t,night=0,lit=true,style=0,pitOnly=false) {');
   s=patch(s,'// Ground contact, rear guy and ridge.','if(!pitOnly){');
   s=patch(s,'// Stone fire ring, split logs and a looping flame.','}')
 }
 if(file==='journeyui.js'){
   s=patch(s,'else Campsite.outpost(g,{...o,x:0,y:0},s.now,night?1:.2);',`else if(o.trailFire){
        g.scale(1.59,1.59);
        Campsite.draw(g,-19,0,s.now,night?1:.2,true,0,true)
      }else Campsite.outpost(g,{...o,x:0,y:0},s.now,night?1:.2);`);
   s=patch(s,"word('목재 '+s.frontier.supply.wood,walletX-43,101,16,cream,'right');",
     "word(o.trailFire?'남은 불길 '+ceil(o.remaining)+'초':'목재 '+s.frontier.supply.wood,walletX-43,101,16,cream,'right');");
   s=patch(s,"if(j.sub)word('↩',","if(j.sub&&!o.trailFire)word('↩',");
   s=patch(s,"['Esc',j.sub?'뒤로':'닫기']","['Esc',j.sub&&!o.trailFire?'뒤로':'닫기']");
   s=patch(s,'if(b.off)return b.why||({',`if(o?.trailFire)return Outposts.trip(s,b).elapsed>=o.remaining?
      '눈을 뜰 때쯤이면 모닥불은 꺼져 있을 거예요.':'불이 꺼지기 전에 이 자리에서 일어납니다.';
    if(b.off)return b.why||({`)
 }
 return s
};
