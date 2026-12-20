// Adapt only the first-person atlas. The paper, in-world projections,
// hit testing, note editor and controls still belong to the base game.
module.exports=(s,patch)=>{
 const add=(from,to)=>s=patch(s,from,to);
 add("      if(e.code==='Tab'){if(!e.repeat)",`      if(e.code==='KeyF'&&!e.repeat&&s.waypost){
        if(s.waypost.describe(selected))s.waypost.choose(selected);
        else if(s.waypost.place())center(s.waypost.place());
        return
      }
      if(e.code==='Tab'){if(!e.repeat)`);
 add("if(s.tale?.guided&&mapGoal()&&hit(x,y,[mapGoal()],11))",
     "if(!at&&s.tale?.guided&&mapGoal()&&hit(x,y,[mapGoal()],11))");
 add('hideEditor();save();flush();selected=pin;','s.waypost?.memo(pin,false);hideEditor();save();flush();selected=pin;');
 add('data.notes.splice(data.notes.indexOf(selected),1);','s.waypost?.memo(selected,true);data.notes.splice(data.notes.indexOf(selected),1);');
 add('      if(inside(x,y,805,38,66,36)){',`      if(s.waypost?.place()){
        if(inside(x,y,185,43,166,33)){center(s.waypost.place());return}
        if(inside(x,y,355,43,68,33)){s.waypost.clear();MarshAudio.play('page');return}
      }
      if(inside(x,y,805,38,66,36)){`);
 add('        if(inside(x,y,676,412,230,41)){if(selected.evidence)',`        if(s.waypost?.describe(selected)&&inside(x,y,770,412,136,41)){
          s.waypost.choose(selected);return
        }
        if(inside(x,y,676,412,230,41)){if(selected.evidence)`);
 add("      fitText(s.region+'  ·  '+s.weather.name,196,60,225,16,teal);",`      const ribbon=s.waypost?.place();
      if(ribbon&&!editing){
        tab(185,43,166,33,'',true);
        s.waypost.flag(rect,198,59);
        fitText(ribbon.label+'  '+Roaming.metres(s.hero,ribbon)+' m',215,60,129,15,cream);
        tab(355,43,68,33,'해제',false,brown)
      }else fitText(s.region+'  ·  '+s.weather.name,196,60,225,16,teal);`);
 add('      for(const [x,y,title] of zoneNotes){',`      if(ribbon){
        const [x,y]=xy(ribbon);
        cut(x-2,y-22,18,14,'#2a241b',2);
        for(let j=0;j<4;j++)rect(x-1-j,y-4-j,j*2+3,1,'#2a241b');
        rect(x-1,y-9,3,9,'#2a241b');
        s.waypost.flag(rect,x+2,y-15);
        reserve(x+6,y-14,21,19)
      }
      for(const [x,y,title] of zoneNotes){`);
 add('      if(editing){\n        print(\'지도에 기억할 장소\'',`      function returnToRoute(){
        if(!s.waypost?.describe(selected)){
          tab(676,412,230,41,'추적 현황으로',true);return
        }
        const same=s.waypost.same(selected,ribbon);
        tab(676,412,88,41,'현황',false,brown);
        tab(770,412,136,41,(s.pointer.touch?'':'F  ')+(same?'안내 해제':'길 표시'),true)
      }
      if(editing){
        print('지도에 기억할 장소'`);
 add("        tab(676,412,230,41,'추적 현황으로',true);\n      }else if(selected){",
   "        returnToRoute();\n      }else if(selected){");
 add("        tab(676,412,230,41,'추적 현황으로',true);\n      }else if(album){",
   "        returnToRoute();\n      }else if(album){");
 return s
};
