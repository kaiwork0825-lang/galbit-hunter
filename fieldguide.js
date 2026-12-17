// Context-sensitive keys and tutorial art on the HUD's 960 × 540 pixel grid.
(() => {
  'use strict';
  const {round:R,min,max,abs,sin,cos,PI}=Math;
  const ink='#281c16',cream='#ffedc5',gold='#ffcf62',mint='#b9e3b1';
  function create(g,s,d){
    const {rect,cut,word,icon,plate,button,hot}=d;
    function bindings(touch){
      const t=s.tutorial,menu=['Esc','메뉴'],walk=['WASD','이동'],look=['rightMouse','1인칭'];
      const sprint=['Shift','달리기'],map=['M','지도'];
      const m=s.meals;
      if(t?.pelt){
        if(m.action)return [];
        if(m.cook){
          const c=m.cook;
          if(c.stage==='setup'||c.stage==='close')return [];
          const action=c.stage==='result'?(c.outcome==='roast'?'장비 접기':'다시 굽기'):c.stage==='song'?'꺼내기':'굽기 시작';
          return touch?[['tap',action]]:[['G',action],['Esc','접기']];
        }
        if(touch){
          return [['drag','이동'],['tap',t.filled?'바로 먹기':t.ate?'물가 이용':t.roasted?'배낭':'굽기']];
        }
        if(t.filled)return [['Alt','바로 먹기'],menu];
        if(t.ate)return [walk,sprint,['F','마시기'],['T','채우기'],map,menu];
        return [walk,[t.roasted?'I':'G',t.roasted?'배낭':'굽기'],map,menu];
      }
      if(s.lens?.glass)return [['Shift','숨 참기'],['Z','접기'],['N','일지'],menu];
      if(touch){
        if(s.work)return [['tap','타이밍 맞추기']];
        if(s.lens)return [['tap','사격'],['out','시야 닫기']];
        if(s.journey.car.driving)return [['drag','운전'],['tap','하차']];
        if(t&&s.bodies.length||s.near)return [['drag','이동'],['tap','무두질']];
        return [['drag','이동'],['tap',s.tracking?'조사':t&&!Quests.confirmed(s.quest)?'관찰':'1인칭']];
      }
      if(s.work)return [['E','타이밍'],menu];
      if(s.lens)return [['Shift','숨 참기'],['mouse',Requests.target(s,s.hover)&&!Requests.job(s).hunt?'보호':'사격'],['rightMouse','닫기'],menu];
      if(s.journey.car.driving)return [['WASD','운전'],['J','하차'],map,menu];
      if(s.fieldDone)return [['B','거래'],['Enter','정산'],walk,menu];
      const dress=s.near||s.bodyHover||s.approach||t&&s.bodies.length;
      const inspect=['E',dress?'무두질':!t&&!s.tracking&&Villagers.near(s)?'대화':'조사'],sneak=['C','은신'];
      const observe=['Q',s.tracking?'관찰 중':'관찰'];
      if(t){
        if(dress)return [walk,sprint,inspect,['mouse','자동 이동'],map,menu];
        if(Quests.confirmed(s.quest))return [walk,sneak,['aim','가리키기'],look,map,menu];
        return [walk,sprint,observe,inspect,map,menu];
      }
      const near=s.journey.near();
      const trip=['J',near===s.journey.car?'지프':near===s.camp?'본부':near?'야영':'지프·야영'];
      return [walk,sprint,sneak,observe,inspect,look,map,trip,['N','의뢰'],['L','이야기'],['R','복귀'],['I','배낭'],['H','붕대'],menu];
    }
    function pressed(label){
      if(label==='WASD')return s.hero.moving||s.journey.car.driving&&s.journey.car.speed>1;
      if(label==='Shift')return s.lens?s.focus>.02:s.hero.running;
      if(label==='C')return s.hero.sneak;
      if(label==='Q')return s.tracking;
      if(label==='E')return !!s.reading;
      return false;
    }
    function keycap(label,x,y,lit,active){
      const mouse=label==='mouse'||label==='rightMouse'||label==='aim';
      const text=({drag:'끌기',tap:'터치',out:'원 밖'})[label]||label;
      g.font='16px Neo,monospace';
      const w=mouse?30:max(25,R(g.measureText(text).width)+9);
      const a=x-w/2;
      cut(a-1,y-10,w+2,22,'#1b1512',2);
      cut(a,y-10,w,21,lit?'#a65520':active?'#4f765a':'#855f41',2);
      cut(a,y-10,w,18,lit?'#ffc64f':active?'#bfe3ad':'#eddbb7',2);
      rect(a+3,y-10,w-6,1,lit?'#ffe694':'#fff2cd');
      if(mouse){
        cut(x-6,y-8,12,15,ink,3);
        rect(x-4,y-6,3,5,label==='mouse'?'#ffb637':'#f4e8d4');rect(x+1,y-6,3,5,label==='rightMouse'?'#ffb637':'#b6a385');
        cut(x-4,y,8,5,'#f4e8d4',1);
        if(label==='aim')for(let j=-1;j<=1;j+=2)for(let i=-3;i<=3;i++)rect(x+j*(11-abs(i)),y-2+i,2,2,ink);
      }else word(text,x,y-1,16,'#322117','center',0);
      return w;
    }
    function energy(x,y){
      const p=s.hero;
      if(p.stamina>=1||s.lens||s.work||s.journey.mounted)return;
      const color=p.exhausted?'#ff986a':p.running||p.recovery>0?gold:mint;
      cut(x,y,242,32,'#281b17eb',4);
      const caption=p.exhausted?'지침':p.running||p.recovery>0?'스태미너':'회복 중';
      word(caption,x+12,y+16,16,color,'left',1);
      cut(x+84,y+9,147,14,ink,2);
      rect(x+86,y+11,143,10,'#594132');
      const w=R(143*p.stamina);
      rect(x+86,y+11,w,10,color);
      rect(x+86,y+11,w,2,'#ffffdb80');
      rect(x+86,y+18,w,3,'#44231650');
      for(let i=1;i<6;i++)rect(x+85+i*24,y+10,2,12,ink);
    }
    function controls(guide){
      if(s.journey.busy||s.tutorial?.result||s.lens?.shot||s.work?.item)return;
      if(s.pointer.touch&&s.stick.id!==null){energy(16,490);return}
      const rows=bindings(s.pointer.touch);
      if(!rows.length)return;
      const single=rows.length===1;
      const x=16,h=14+26*Math.ceil(rows.length/2),y=524-h;
      const w=single?179:242;
      const px=(s.hero.x-s.cam.x)*2,py=(s.hero.y-s.cam.y)*2;
      g.save();
      if(!s.lens&&!s.work&&px<x+w+20&&py>y-10)g.globalAlpha=.39;
      energy(x,y-37);
      cut(x,y+2,w,h,'#140d0996',5);
      cut(x,y,w,h,'#291d18e8',5);
      rect(x+7,y,w-14,1,'#eac48498');
      rect(x+7,y+h-1,w-14,1,'#492c20');
      if(!single)rect(x+w/2,y+9,1,h-18,'#d3a66850');
      for(let i=0;i<rows.length;i++){
        const [k,label]=rows[i],left=x+8+(i%2)*119,mid=y+21+26*(i>>1);
        const lit=guide?.key===k||!guide&&(k==='E'&&(s.near||s.trace||s.work?.active)||k==='rightMouse'&&s.hover&&!s.lens);
        const active=pressed(k);
        keycap(k,left+25,mid,lit,active);
        g.font='16px Neo,monospace';
        const size=min(16,Math.floor(16*(single?105:55)/g.measureText(label).width));
        word(label,left+53,mid,size,lit?gold:active?mint:cream,'left',1);
      }
      g.restore();
    }
    function illustration(name,x,y){
      cut(x-28,y-26,56,54,'#211914',4);cut(x-27,y-26,54,51,'#ae7d43',4);
      cut(x-26,y-25,52,48,'#e8c68a',4);
      rect(x-21,y-24,42,1,'#ffe0a1');
      for(let i=0;i<17;i++)rect(x-23+(i*11)%44,y-20+(i*31)%39,2+i%5,1,'#ab743b54');
      g.save();g.translate(x,y-1);
      if(['pack','roast','raw','drop','fire','water'].includes(name)){
        CampArt.icon(g,name,0,0,2.12);
      }else if(name==='deer'){
        g.scale(1.22,1.22);Wildlife.draw(g,'deer',0,18,1,'idle',s.now,0,0,'idle');
      }else if(name==='glass'){
        for(let i=0;i<11;i++)rect(3+i,2+i,6,7,'#4e301e');
        for(let i=0;i<9;i++)rect(5+i,4+i,3,4,'#b45c27');
        cut(-18,-18,27,27,'#472d1e',8);cut(-16,-16,23,23,'#996234',7);
        cut(-14,-14,19,19,'#385453',6);cut(-12,-12,15,15,'#82b7aa',5);
        rect(-9,-10,8,2,'#d9f1ce');rect(-10,-8,3,5,'#fffae4');
      }else if(name==='hoof'||name==='fur'){
        g.scale(3,3);
        Trails.ink(g,{kind:'deer',id:1,type:name==='hoof'?'print':'fur',x:0,y:0,dx:.37,dy:-1},
          name==='hoof'?'#593720':'#fcdd76',name==='hoof'?'#bb8449':'#945b2f',name==='fur');
      }else if(name==='breath'){
        for(let k=-1;k<=1;k++)for(let i=0;i<28;i+=2){
          const yy=k*9+R(3*sin(i*.19-s.now*2+k));
          rect(i-14-4*k,yy,3,3,k?'#67885a':'#375d49');
        }
      }else icon(name,0,0,2.5);
      g.restore();
    }
    function card(line){
      const t=s.tutorial,part=Tutorial.stage(s);
      const tip=Tutorial.provisionTip(s);
      const x=16,y=16,narrow=!!s.lens,w=narrow?218:352,h=narrow?133:tip?129:106;
      g.save();
      plate(x,y,w,h,false,true);
      illustration(line.icon,x+40,y+38);
      word('튜토리얼  '+(part+1)+' / 9',x+80,y+22,16,gold,'left',1);
      word(line.title,x+80,y+48,narrow?17:21,cream,'left',2);
      if(!narrow)for(let i=0;i<9;i++){
        const sx=x+w-117+12*i;
        for(let j=-5;j<=5;j++)rect(sx-5+abs(j),y+22+j,11-2*abs(j),1,i<part?mint:i===part?gold:'#795940');
        if(i===part)rect(sx-1,y+21,3,3,'#fff4c7');
      }
      const bar=s.reading?min(1,s.reading.progress):s.lens&&!s.lens.shot?min(1,s.focus/.8):0;
      rect(x+15,y+69,w-30,1,'#96684291');
      if(bar)rect(x+15,y+68,(w-30)*bar,3,mint);
      else if(t.flash){
        g.globalAlpha=min(1,t.flash*2);
        rect(x+15,y+68,(w-30)*min(1,(.85-t.flash)*3),3,mint);
        g.globalAlpha=1;
      }
      const lines=[];
      g.font='16px Neo,monospace';
      for(const token of line.text.split(' ')){
        const last=lines.at(-1);
        if(last&&g.measureText(last+' '+token).width<=w-30)lines[lines.length-1]=last+' '+token;
        else lines.push(token);
      }
      if(narrow)lines.forEach((msg,i)=>word(msg,x+16,y+87+i*20,16,cream,'left',1));
      else{
        const size=min(16,Math.floor(16*(w-30)/g.measureText(line.text).width));
        word(line.text,x+16,y+86,size,cream,'left',1);
        if(tip)word(tip,x+16,y+109,15,'#e6bd83','left',1);
      }
      g.restore();
    }
    function waypoint(){
      const a=Tutorial.goal(s),q=s.quest;
      if(!a||s.reading||s.approach||s.lens||!s.tracking&&!Quests.confirmed(q))return;
      const actor=a.kind==='deer',alive=actor&&a.alive;
      const x=(a.x-s.cam.x)*2,y=(a.y-s.cam.y)*2;
      const off=x<25||x>935||y<42||y>523||x<380&&y<(s.tutorial.pelt?176:133)||x<268&&y>422||s.tutorial.pelt&&x>684&&y>406;
      const pulse=sin(s.now*3),ink='#4e2b13';
      if(off){
        const xx=min(928,max(32,x)),yy=min(xx<268||s.tutorial.pelt&&xx>684?395:493,max(s.tutorial.pelt?169:152,y));
        g.save();g.translate(xx,yy);g.rotate(Math.atan2(y-yy,x-xx)-PI/2);
        cut(-16,-16,32,32,'#241811de',6);icon('arrow',0,0,1.5);g.restore();
        return;
      }
      if(!actor){
        const r=22+R(2.5*pulse);
        for(let j=0;j<24;j++){
          const theta=PI*j/12;
          rect(x+cos(theta)*r-1,y+sin(theta)*r*.53-1,3,3,s.tutorial.pelt?j%3?'#c5fffb':'#34b1cd':j%3?'#fff4b9':'#f3b444');
        }
        if(s.tutorial.pelt){
          CampArt.icon(g,'drop',x,y-21+R(pulse*3),1.58);
          return;
        }
      }
      const height=alive?Wildlife.sizes.deer[1]*2+17:actor?31:44;
      const bottom=y-height<(x<380?140:75);
      const at=bottom?y+31:y-height;
      g.save();g.translate(R(x),R(at+3*pulse));
      if(bottom)g.rotate(PI);
      for(let i=0;i<3;i++){
        const r=12-i*3;
        for(let j=0;j<r;j++)rect(-r+j,j-2-i,r*2-2*j,2,[ink,gold,'#fff3aa'][i]);
      }
      g.restore();
    }
    function lesson(){
      const line=Tutorial.instruction(s);
      Doyun.prompt(g,s,{word,cut,rect});waypoint();
      if(!s.lens?.shot)card(line);
      controls(line);
      const [x,y,w,h]=d.positions.skipLesson;
      plate(x,y,w,h,hot('skipLesson'),true);
      word('건너뛰기',x+45,y+19,16,cream,'center',1);
      for(let i=-4;i<=4;i++)rect(x+92-abs(i),y+18+i,3,2,gold);
    }
    function complete(){
      const t=s.tutorial,grade=Pelts.grade(t.result.damage);
      rect(0,0,960,540,'#1b14107f');
      plate(280,130,400,280);
      for(let i=0;i<9;i++){
        const x=408+i*18;
        for(let j=-5;j<=5;j++)rect(x-5+abs(j),156+j,11-2*abs(j),1,gold);
      }
      word('튜토리얼 완료',480,188,28,gold);
      cut(310,213,340,49,'#231914',4);
      icon('hide',337,237,2);
      word('연습 가죽',359,238,16,cream,'left');
      word(grade+'등급',486,238,19,mint);
      word('손상 '+t.result.damage+'%',627,238,16,cream,'right');
      word('요리와 배낭, 수통 사용까지 마쳤어요!',480,282,16,'#ffdc91');
      word('연습용 가죽과 음식은 여기에 남겨 둡니다.',480,311,16,cream);
      button('finishLesson',t.first?'도윤과 야영하기':'탐험으로 돌아가기',true);
    }
    return {controls,lesson,complete};
  }
  window.FieldGuide={create};
})();
