// Keep the original objectives and advance/reward functions. The woodcutter
// asks after the drawing. The hunter may carry the third stone back to camp.
module.exports=function woodcutter(file,s,swap){
 if(file==='storyline.js'){   s=swap(s,'여럿이 달아났다. 발톱이 보이는 자국은 넓게 흩어지고, 둥근 자국 하나만 서쪽으로 향한다.',
    '발톱 자국은 전부 숲 바깥으로 향한다. 둥근 발 하나만 무리를 거슬러 굴로 들어갔어.');
   s=swap(s,'칼집에 새겨 자국의 간격을 옮겼다. 이 숲에서 오래 일한 한솔을 찾아가자.',
    '칼집에 간격을 옮겼다. 도윤도 늘 이렇게 했지. 숲에서 오래 일한 한솔이라면 알아볼 거야.');
   s=swap(s,'오른발에 발가락이 셋뿐이라… 예전에 그런 호랑이를 봤지. 왼쪽 귀가 반달 모양으로 찢겨 있었어.',
    '그 칼집, 어디서 봤는데. 도윤이도 딱 그렇게 눈금을 내 왔어. 발가락 셋 찍힌 그림도 말이야.');
   s=swap(s,'그래서 우린 그놈을 반달귀라고 불렀네. 잠깐만, 내가 본 대로 귀 모양을 그려 줄게.',
    '내가 본 건 범이었네. 왼쪽 귀가 이렇게 반달 모양으로 패였지. 우린 반달귀라고 불러. 종이 좀 줘 보게.');
   s=swap(s,'도윤도 그놈을 찾으러 왔었어. 구름 폭포 아래서 물을 마시곤 한다고 알려 줬는데… 자네는 꼭 조심하게.',
    '도윤이도 이 그림을 보더니 자네처럼 말이 없어지더군. 마지막으로 묻던 게 구름 폭포로 가는 길이었네.');
   s=swap(s,'벌목꾼 한솔에게 발자국을 베낀 그림 보여 주기','한솔에게 칼집의 눈금과 발자국 보여 주기')
 }
 if(file==='story.js'){
   s=swap(s,"      if(n.id==='boat'&&q.sawPass)",`      if(n.id==='name')return {...n,choiceAt:2,choices:['놈을 제 손으로 죽일 겁니다.','도윤이가 제 얘긴 안 했습니까?'],
        answers:[
         '…난 자네가 잘 웃는 사람인 줄 알았어. 도윤이가 그랬거든. 이걸 보게. 그날 내 화판 뒤에 붙여 놓고 갔어.',
         q.laces==='hurt'?'친구가 발목이 아프다 했다고. 그러면서 웃더군. 이제야 자기한테 아프단 소릴 한다고. 이거 보게.':
         q.laces==='knot'?'친구한테 신발 끈 푸는 걸 들켰다고. 다음엔 뭘 핑계 대고 쉬어 갈까 묻더군. 이거 보게.':
         q.sawEyes?'옷깃만 잡아 주면 된다고 하더군. 물가에서 자꾸 앞서 나간다고. 이거 보게, 그날 남긴 거야.':
         '했지. 자네만큼 휘파람 못 부는 사람도 없다고. 그러고는 내 화판 뒤에 이걸 붙여 놨네.'
        ]};
      if(n.id==='boat'&&q.sawPass)`);
   s=swap(s,"m.at===0&&n.choices&&m.choice===undefined","m.at===(n.choiceAt||0)&&n.choices&&m.choice===undefined");
   s=swap(s,"m.node?.choices&&m.at===0&&m.choice===undefined","m.node?.choices&&m.at===(m.node.choiceAt||0)&&m.choice===undefined");
   s=swap(s,"m.choice=i;m.answer=n.answers[i];","if(n.id==='name')m.askedAt=s.now;\n        m.choice=i;m.answer=n.answers[i];");
   s=swap(s,"if(node.id==='bank'&&modal?.sawEyes)","if(node.id==='name'&&modal?.sawStone)q.sawStone=true;\n      if(node.id==='bank'&&modal?.sawEyes)")
   s=swap(s,"if(node.id==='pages'&&modal?.grassMark)q.grassMark=true;",`if(node.id==='water'&&modal?.sawAlarm&&modal?.stopHand)q.firstAlarm=true;
      if(node.id==='pages'&&modal?.grassMark)q.grassMark=true;`);
   s=swap(s,"(!m.node?.choices||m.choice!==undefined)","(!m.node?.choices||m.at!==(m.node.choiceAt||0)||m.choice!==undefined)");

   s=swap(s,"      if(s.bankInput?.(m,code))", "      if(s.touchStone?.(s,m,code))return;\n      if(s.bankInput?.(m,code))");
   s=swap(s,"      if(s.bankInput?.(m,over?.i,true))","      if(s.touchStone?.(s,m,over?.i))return;\n      if(s.bankInput?.(m,over?.i,true))");
   s=swap(s,"      if(node.id==='name'&&modal?.sawStone)",`      if(node.id==='water'&&q.sawStone&&['third','kept'].includes(modal?.bringStone))q.bringStone=modal.bringStone;
      if(node.id==='name'&&modal?.sawStone)`);
 }
 if(file==='storyui.js'){
   s=swap(s,"n.choices&&m.at===0&&m.choice===undefined","n.choices&&m.at===(n.choiceAt||0)&&m.choice===undefined");
 }
 if(file==='audio.js'){
   s=swap(s,"      case 'pinchStem':{",`      case 'cairnMeet':{
        for(const [delay,k]of [[0,1],[.081,.241],[.153,.106]]){
           const at=t+delay;
           rustle(out,at,.041,1987,931,.066*k,.002);
           tone(out,at,.065,690,512,.054*k,'sine',.002);
           tone(out,at+.002,.036,1279,1011,.022*k,'sine',.001);
           tone(out,at+.004,.067,316,292,.043*k,'sine',.002)
        }
        rustle(out,t+.068,.091,2211,1260,.021,.013);break
      }
      case 'pinchStem':{`)
   s=swap(s,"      case 'cairnMeet':{",`      case 'needleIn':{
        // The eye snags, rubs against wool and slips through. Vary
        // the spacing along the seam without taking a game random draw.
        const drag=.5+.5*Math.sin(t*17.43);
        rustle(out,t,.112+.036*drag,1288,637,.022,.026);
        rustle(out,t+.019,.082,2476+drag*419,1366,.013,.013);
        rustle(out,t+.067+.021*drag,.157,1761+254*drag,766,.015,.043);
        tone(out,t+.021,.118,416,346,.0021,'sine',.021);
        break
      }
      case 'cairnMeet':{`);
   s=swap(s,"      case 'cairnMeet':{",`      case 'stoneWood':{
        for(const [delay,gain]of [[0,1],[.076,.153]]){
            const at=t+delay;
            rustle(out,at,.048,1439,617,.042*gain,.001);
            tone(out,at,.146,228,172,.047*gain,'sine',.003);
            tone(out,at,.062,713,587,.027*gain,'sine',.001);
            tone(out,at,.054,452,317,.035*gain,'sine',.002)
        }
        break
      }
      case 'cairnMeet':{`);
 }
 if(file==='afterword.js'){
   s=swap(s,"    if(s.bookSide?.tick(m,dt))return;",`    if(s.bookSide?.tick(m,dt))return;
    // Extend only the final return to the marsh. The kettle, speech
    // and whistle keep their ordinary cue points after the close-up.
    if(s.tale.q.bringStone==='kept'&&m.time>=14.168&&(m.byCup??0)<4.53){
       const before=m.byCup||0;
       m.byCup=before+Math.min(dt,Math.max(0,m.time-14.168));
       m.time=14.168;
       if(before<.418&&m.byCup>=.418)MarshAudio.play('emptySleeve',.42);
       if(before<2.573&&m.byCup>=2.573)MarshAudio.play('stoneWood',.377);
       if(before<3.064&&m.byCup>=3.064)MarshAudio.play('glovePick',.388);
       return
    }`);
   s=swap(s,"if(abs(u-k)>.66)continue;\n      g.save();g.globalAlpha=1-ease(abs(u-k),0,.65);",`const dissolve=abs(u-k)+(k===14?(m.byCup||0):0);
      if(dissolve>.66)continue;
      g.save();g.globalAlpha=1-ease(dissolve,0,.65);`);
   s=swap(s,"    if(!s.bookSide?.draw(g,m,d))StoryFilm.caption(g,d,caption,u);",`    if(m.byCup>1.823&&m.byCup<4.284){
       StoryFilm.caption(g,d,[1.823,4.284,'나','이제 내려놔도 되지?'],m.byCup)
    }else if(!s.bookSide?.draw(g,m,d))StoryFilm.caption(g,d,caption,u);`)
 }
 return s
}
