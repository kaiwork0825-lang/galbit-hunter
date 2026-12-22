module.exports=function heel(name,s,swap){
 if(name==='story.js'){
   s=swap(s,"MarshAudio.play(m.closeView?'sketchMatch':'identify');","MarshAudio.play(m.closeView||n.test==='pair'?'sketchMatch':'identify');");
 }
 if(name==='snowcabin.js'){
   s=swap(s,'단풍령의 숯가마로 이어지는 선. 돌아오는 길에는 화살표가 반대쪽으로 그어져 있다.','숯가마로 가는 길에 화살표가 두 개다. 네가 그린 화살표 하나가 나를 향해 돌아온다.');
   s=swap(s,'“발자국이 사라지면 네가 온 길을 봐.”','종이 뒤쪽에 뭔가 꾹꾹 눌러 썼다.');
   s=swap(s,'내가 가만히 서면 놈도 멈췄다. 몇 걸음을 옮기면 뒤에서 다시 낙엽이 울렸다.','숯가마에서 돌아오는 길. 내가 걸으면 같이 걷고, 내가 멈추면 딱 한 걸음이 더 들린다.');
   s=swap(s,'네가 내게 그랬지. 급할수록 한 호흡 더 기다리자고. 돌아가면 꼭 그 얘기를 해야겠다.','돌아보면 비어 있다. 오늘도 네가 앞서 가겠지. 내일은 내가 앞에 설게.');
   s=swap(s,'그날 저녁, 넌 내 뒤의 소리를 먼저 들었구나.','난 네가 먼저 뛰어간 줄 알았어.');
   s=swap(s,'m.walking=false;m.detail=true;m.age=0;',`m.walking=false;m.detail=true;m.age=0;
      delete m.heelAt;m.heelCompare=0;m.heelSound=false;m.matchedHeel=false;`);
   s=swap(s,"      if(!m.visited.includes(i))m.visited.push(i);",`      if(i===3&&!m.replay&&m.matchedHeel)t.q.heelMatch=true;
      if(!m.visited.includes(i))m.visited.push(i);`);
   s=swap(s,'      if(m.index===2&&m.age<2.5){m.age=2.51;return}',`      if(m.detail&&m.index===3&&m.heelAt===undefined){
        m.heelAt=m.age;m.buttons=[];MarshAudio.play('mapFold',-.247);return
      }
      if(m.index===2&&m.age<2.5){m.age=2.51;return}`);
   s=swap(s,"if(code==='Escape'){if(m.detail)m.detail=false;else t.close();return}",`if(m.index===3&&m.detail&&m.heelAt!==undefined){
      if(m.heelCompare){
        if(['KeyF','Escape','Space','Enter','KeyE'].includes(code)){
          if(m.age-m.heelCompare>=1.64)m.matchedHeel=true;
          m.heelCompare=0;m.buttons=[];MarshAudio.play('page')
        }
        return
      }
      if(code==='KeyF'){
        if(m.age-m.heelAt>=1.016){m.heelCompare=m.age;m.buttons=[];MarshAudio.play('page')}
        return
      }
    }
    if(code==='Escape'){if(m.detail)m.detail=false;else t.close();return}`);
   s=swap(s,"    if(b?.i===7||m.walking)return;",`    if(b?.i===10||m.heelCompare){if(b?.i===10)key(s,t,m,'KeyF');return}
    if(b?.i===7||m.walking)return;`)
 }
 return s
}
