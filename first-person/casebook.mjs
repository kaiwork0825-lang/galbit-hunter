import {recollection} from './witness-lines.mjs';
// Each line belongs to the step the player has reached, not the next
// discovery. The journal and the HUD read the original story cursor.
const pages={
 reed:['도윤의 행적','수진에게 도윤을 죽인 범 묻기','그날 밤 친구 도윤을 죽인 짐승의 흔적을 찾아 몇 달 만에 습지로 돌아왔다.'],
 meal:['두 사람의 야영지','보리의 노에 걸린 천 조각 살피기','장화 두 켤레와 세 발가락. 보리가 그날의 천막을 봤단다.'],
 pages:['노란 천막','물가에서 도윤의 노란 천막 찾기','물이 빠지며 노란 천막이 드러났다. 도윤은 늘 나무껍질 틈에 불쏘시개를 말렸다.'],
 first:['도윤의 수첩','오른쪽 앞발을 수첩과 대조하기','두 그림에 똑같이 빈자리 하나. 서쪽 진흙길에도 남았을까?'],
 boat:['강에서 끊긴 자국','복만에게 범이 강을 건넌 곳 묻기','세 발가락은 수첩의 그림과 같았다. 놈은 서쪽으로 갔다. 이 물길을 아는 어부를 찾자.'],
 bank:['강기슭의 사슴','강기슭에서 쓰러진 사슴 살피기','복만의 그물에 굵은 털이 딸려 왔다. 그물을 친 물가에 사슴 한 마리가 쓰러져 있다.'],
 reedbed:['건너간 자리','물살을 거슬러 누운 갈대 찾기','사슴이 끌린 홈이 물에서 끊겼다. 건너편 갈대가 물살과 다른 쪽으로 누워 있다.'],
 burr:['가시에 남은 털','북서쪽 가시덤불에서 털 찾기','강을 빠져나온 자리에서 세 발가락을 찾았다. 가시에 털이 걸렸는지 살펴보자.'],
 mill:['도윤의 털 표본','재인에게 검은 띠가 있는 털 보여 주기','도윤이 끼워 둔 표본과 같은 털이다. 잣나무 벌목장의 수의사라면 알아볼지도 모른다.'],
 pack:['달아난 늑대','흩어진 늑대의 발톱 자국 찾기','재인은 늑대 털이 아니라고 했다. 밤새 늑대 무리가 무언가에 쫓겨 내려왔다.'],
 den:['비어 버린 굴','늑대 굴과 나무에 남은 자국 조사','둥근 자국은 서쪽으로 이어진다. 낮에 굴이 보이면 거리를 두고 몸을 낮춰 보자.'],
 name:['벌목꾼의 기억','한솔에게 칼집과 발자국 보여 주기','늑대가 쓰러진 자리에서 내 키보다 높은 긁힌 자국을 찾았다. 간격을 칼집에 옮겼다.'],
 ledge:['반달귀의 물자리','은경에게 폭포가 보이는 곳 묻기','한솔은 그 범을 반달귀라 불렀다. 도윤도 떠나기 전 구름 폭포로 가는 길을 물었다.'],
 water:['날아오른 새들','폭포 아래 젖은 바위와 깃털 조사','은경이 알려 준 물자리다. 깃대를 찾기 전에 물가의 새들이 남긴 흔적부터 살피자.'],
 watch:['물안개 속의 범','깃대에서 물 마시는 범 관찰','새들이 한꺼번에 날아올랐다. 한솔의 그림처럼 왼쪽 귀가 파였는지 직접 확인하자.'],
 lake:['호숫가의 목격담','연구소의 유림에게 목격담 듣기','수첩에 목격 시각을 적었다. 동쪽 산길의 관측함에 달물 연구소의 전보가 와 있을까?'],
 north:['두 마리의 범','북쪽 관찰막에서 귀와 어깨 확인','서로 닿을 수 없는 두 곳에서 같은 시각에 범이 나타났다. 두 마리 중 어느 쪽일까?'],
 south:['다른 물자리','동쪽 관찰막에서 오른쪽 앞발 확인','첫 번째 범의 모습은 그려 두었다. 수첩을 접고 동쪽에서 다른 범의 앞발을 살피자.'],
 compare:['두 장의 탁본','유림과 그림을 맞춰 반달귀 가리기','두 장의 그림을 포갰다. 한솔이 그린 왼쪽 귀와 발가락이 셋뿐인 오른발을 기억하자.'],
 hut:['도윤의 산막','백준에게 도윤의 산막 열쇠 받기','두 범 중 반달귀의 길을 가려냈다. 그쪽으로 고개를 넘으면 도윤의 산막이 있다.'],
 drift:['돌아본 발자국','북쪽 눈밭에서 크게 우회한 자국 찾기','백준에게 열쇠를 받았다. 도윤은 혼자서도 꼭 두 잔 분량의 커피를 갈았다고 한다.'],
 cabin:['두 개의 양철잔','산막에서 도윤이 남긴 유품 조사','눈길을 우회한 놈이 내가 온 방향을 바라봤다. 소나무 사이로 도윤의 산막이 보인다.'],
 ridge:['돌아가는 화살표','가을에게 도윤이 접어 둔 지도 보여 주기','지도에는 되돌아가는 화살표가 있다. 자국이 사라지면 온 길을 보라고 도윤은 썼다.'],
 post:['바람이 부는 쪽','붉은 경계목에 손수건 묶기','가을의 장화 자국 위로 범이 지나갔다. 손수건을 묶어 내 냄새가 흐르는 쪽을 보자.'],
 charcoal:['뒤따르는 발소리','발소리를 들으며 숯가마로 걷기','손수건이 펄럭이자 새들이 날아올랐다. 숯가마까지 내 걸음을 남기고 되짚어 보자.'],
 echo:['내 뒤의 한 걸음','되돌아가 내 장화 위에 찍힌 자국 찾기','내가 멈춘 뒤에도 낙엽이 한 번 더 울렸다. 그날 도윤이 들은 소리와 닮았다.'],
 marsh:['늪으로 향한 범','마지막 나루에서 미루 만나기','세 발가락이 내 뒤꿈치를 밟았다. 나를 뒤쫓던 반달귀가 남쪽 늪으로 사라졌다.'],
 lair:['다섯 갈래의 길','반달귀가 다닌 다섯 곳 중 세 곳 조사','새벽에는 물가, 낮에는 그늘, 저녁에는 먹이터. 미루가 아는 길을 직접 살핀다.'],
 hunt:['반달귀','바람을 읽고 반달귀 기다리기','모든 자국이 이 늪으로 이어진다. 도윤의 말대로 한 호흡 더 기다린다.'],
 farewell:['마지막 장','반달귀 곁에서 도윤의 수첩 펼치기','추적이 끝났다. 도윤의 그림 옆에 오늘 내가 본 얼굴을 그려 주고 싶다.']
};

const entries=new Map(Storyline.chapters.flatMap(ch=>ch.steps.map(n=>[n.id,n])));
export function recap(id,q){
 const study=entries.get(id);
 if(study?.reason)return study.reason;
 if(id==='reed'&&!q?.keptGlove&&!q?.askedAgain&&!q?.answeredAtFire)return Storyline.trail[0][1];
 if(id==='meal'&&q?.reedStudy===3)return '우리 발끝 바로 앞에 세 발가락. 보리에게 옛 천막을 묻자.';
 if(id==='meal'&&q?.reedStudy===2)return '오른쪽 앞발에 발가락 셋. 보리라면 옛 천막을 봤을 거다.';
 if(id==='meal'&&q?.reedStudy===1)return '내 발자국을 밟은 건 너였을까? 보리에게 천막을 묻자.'
 if(id==='reed'&&q?.askedAgain)return '“한 번 더 들려줘.” 그게 마지막 부탁이 될 줄 몰랐다. 수진에게 그날 밤 이야기를 듣자.';
 if(id==='reed'&&q?.keptGlove)return '장갑에 새 두 마리. 네가 한 땀씩 수놓은 거다. 수진에게 네 수첩도 남아 있는지 물어보자.';
 if(id==='reed'&&q?.answeredAtFire)return '높은 음부터 짧게 두 번. 지금도 눈을 감으면 네가 답할 것 같다. 수진은 그날 밤 뭘 봤을까.'
 if(id==='hunt'&&q?.foundWhere)return q.pushedAway?
    '방금 내가 서 있던 자리를 놈이 맡았다. 그날 네가 내 어깨를 밀지 않았다면… 도윤아, 내가 끝낼게.':
    '내가 떠난 자리에 코를 댔다. 호루라기를 불고 빈자리를 내주면 된다. 이번에는 내가 놈의 뒤를 밟는다.';
 if(id==='hunt'&&q?.sawItTurn)return '짧게 두 번 불었다. 풀잎이 갈라지기 전에 귀가 먼저 돌아갔다. 바람을 마주 보며 방금 있던 곳에서 비켜서자.';
 if(id==='hunt'&&q?.sentSignal)return '둘이 길을 잃으면 두 번 불었다. 오늘은 대답 대신 무엇이 들릴까. 발을 멈추고 소리가 난 자리를 지켜보자.';
 if(id==='hunt'&&q?.emptyReach)return '할미새를 보자 나도 모르게 빈 옆자리를 막았다. 네가 늘 그랬지. 몸을 낮추고 호루라기를 불어 볼까.';
 if(id==='hunt'&&q?.sawWagtails&&!q.windLesson)return '폭포에서 본 할미새가 여기서도 부들에 앉는다. 총을 내리고 몸을 낮춰 보자. 새들이 먼저 알아챌지도 몰라.';
 if(id==='farewell'&&q?.foundWhere)return '방금 내 자리까지 내려왔던 놈이다. 도윤아, 네게 보여 줄 얼굴을 한 번 더 가까이서 볼게.';
 if(id==='lake'&&q?.relayRead)return '관측함에서 읽은 전보에 내가 적은 시각이 찍혀 있다. 같은 시각에 두 마리. 유림에게 직접 물어보자.';
 if(id==='lake'&&!q?.seenAt)return '폭포에서 본 범이 호수까지 갔을까? 달물 연구소의 유림에게 목격담을 듣자.';
 if(id==='lake'&&q?.showedBook)return '범을 찾으면 그 자리에서 끝내겠다고 벼렀는데, 수첩부터 네 쪽으로 내밀었어. 호수에서 놈을 본 유림에게 이걸 가져가야겠다.';
 if(id==='lake'&&q?.printRead)return '도윤의 그림에 방금 뜬 자국을 겹쳤다. 발가락 하나가 빈 자리까지 맞았다. 호수에 사는 유림도 그 발을 봤을까?';
 if(id==='lake'&&q?.calledAtFalls)return '호루라기를 불자 파인 왼쪽 귀가 먼저 돌았다. 호숫가의 유림도 그 범을 봤을까?';
 if(q?.sawStone&&id==='ledge')return '화판 뒤에 붙어 있던 그림이다. 먼저 오면 두 개, 늦게 오면 하나 더. 은경한테 폭포로 가는 길부터 물어보자.';
 if(id==='water'&&q?.sawStone&&q?.answers?.ledge!=null)return q.answers.ledge===0?'수첩에 두 깃을 끼웠다. 둘이 만나자는 표시도 남겼댔지. 폭포 아래 흰 돌이 포개진 바위를 찾자.':'빨간 깃은 은경이 갖고 있다. 도윤과 만나기로 한 폭포 아래 바위엔 흰 돌이 두 개 있을 거야.';
 if(id==='water'&&q?.answers?.ledge===0)return '수첩 안에 깃이 두 개다. 반달귀가 나타나면 할미새가 먼저 반응한댔다. 폭포 아래 바위를 찾자.';
 if(id==='water'&&q?.answers?.ledge===1)return '두 분이냐고 묻기에 오늘은 혼자라고만 했다. 폭포 아래 바위에서 할미새를 찾아보자.';
 if(q?.sawStone&&id==='water')return '도윤과 만나기로 한 바위가 폭포 아래에 있다. 흰 돌이 포개진 곳을 찾자.';
 if(id==='watch'&&q?.bringStone)return q.bringStone==='third'?'이제 돌이 셋이다. 건너편을 볼 수 있는 깃대까지 가 보자.':'셋째 돌은 주머니에 넣었다. 깃대에서 쌍안경을 들어 건너편을 살피자.';
 if(id==='watch'&&q?.firstAlarm)return '돌이 구르자 할미새 두 마리가 왼쪽을 봤다. 도윤이 가리키던 바위다. 깃대에서 쌍안경을 들어 보자.';
 if(id==='watch'&&q?.sawWagtails&&!q.firstAlarm)return '할미새 두 마리가 동시에 왼쪽을 봤다. 그날 밤에도 새가 먼저 날았지. 깃대에서 건너편을 보자.';
 if(id==='mill'&&q?.sawFlight)return '새들이 날아오르자 ‘우리 쪽’이라고 말해 버렸다. 강가엔 나 혼자였는데. 숲에서 무슨 일이 있었는지 재인에게 묻자.';
 if(id==='pack'&&q?.heardTheCub)return '재인이 본 늑대는 새끼를 데리러 돌아갔다. 셋뿐인 오른발 발가락. 이 자국의 주인은 늑대들과 달리 서쪽 굴로 향했다.';
 if(id==='pack'&&q?.sawFleeingWolf)return '늑대가 서쪽을 돌아봤다. ‘뒤로 물러서!’ 도윤이가 마지막으로 한 말이 생각났다. 늑대가 달려온 길을 짚어 보자.';
 if(id==='pack'&&q?.millStory)return '혼자서도 우리라고 했다니. 너도 이 길을 걸었겠지. 북서쪽에 있는 늑대 굴까지 발자국을 거슬러 가자.';
 if(id==='pack'&&q?.sawFlight)return '새도 늑대도 강 쪽으로 달아났다. 그 뒤를 쫓던 녀석은 어디로 갔을까. 잣나무 숲에서 발자국부터 보자.';
 if(id==='den'&&q?.sawFleeingWolf&&!q.sawReturn)return '늑대는 숲을 빠져나왔고 둥근 발 하나만 굴로 갔다. 굴에 남은 녀석은 왜 달아나지 못했을까.';
 if(id==='den'&&q?.sawReturn)return '한 마리가 굴로 돌아왔다. 쓰러진 늑대에게 코를 대고 조용히 기다렸다.';
 if(id==='name'&&q?.laces==='hurt')return '한솔 어르신한테 네 얘길 조금 더 듣고 싶어. 이 세 줄 간격이 맞는지도 물어보자.';
 if(id==='name'&&q?.laces==='knot')return '너도 이 길을 내려가 한솔 어르신을 만났겠지. 내 칼집에 새긴 세 줄을 보여 드리자.';
 if(id==='name'&&q?.sawReturn)return '쓰러진 늑대 곁에서 울던 소리가 자꾸 떠오른다. 칼집에 옮긴 세 줄을 한솔에게 보여 주자.';
 if(id==='reedbed'&&q?.riverTale===1&&q.sawEyes)return '악어가 있을지 몰라. 기슭을 돌아 갈대 앞에 잎자루 짧은 단풍잎을 띄워 보자.';
 if(id==='reedbed'&&q?.sawEyes)return q.sawPass?
   '풀이 갈라지던 게 생각나 뛰어들 뻔했다. 꽃잎 사이로 악어의 눈이 솟았다. 기슭을 따라 누운 갈대를 찾자.':
   '악어였다. 물 위로 눈만 내밀고 나를 보고 있었다. 기슭을 돌아 건너편에 누운 갈대를 찾자.';
 if(id==='south'&&q?.crossing)return q.crossing==='early'?'총을 내리고 나니 범 뒤에 배가 한 척 보였다. 동쪽 물자리도 천천히 살펴보자.':
   q.crossing==='heard'?'노가 물을 가르는 소리. 그제야 범 너머로 배가 보였다. 동쪽 물자리에서도 주변부터 살피자.':
   '배 한 척에 사람이 둘이나 타고 있었는데 나는 범밖에 못 봤다. 동쪽 물자리도 확인하자.';
 if(id==='south'&&q?.smallPaw==='lakeA')return '큰 자국 안에 작은 발이 쏙 들어갔다. 동쪽의 범은 어떤 발을 하고 있을까. 저쪽 물가도 확인하자.';
 if(id==='cabin'&&q?.sawTitPair)return '늦게 날아온 박새가 그루터기에 앉았다. 도윤아, 산막에도 늘 둘이 왔었지. 창가에 모이가 남아 있는지 봐야겠다.';
 if(id==='cabin'&&q?.joinedHands)return '눈길에 손을 내밀던 도윤이 떠올랐다. 손을 펴니 장갑에 묻은 눈이 녹았다. 소나무 사이로 산막이 보인다.';
 if(id==='cabin'&&q?.snowWalk)return '네 발자국을 밟았더니 바람이 멎었어. 네가 그때 내 걸음에 맞춰 줬구나. 소나무 너머에 산막이 있다.';
 if(id==='hut'&&q?.smallPaw)return '새끼가 어미의 자국을 딛고 갔다. 도윤아, 눈이 깊은 날은 꼭 네가 먼저 걸었지. 백준에게 산막 열쇠를 받으러 간다.';
 if(id==='compare'&&q?.sawGift&&q.lastBite==='half')return '작은 물고기를 건네던 두 부리. 밥 위에 한 점씩 올려놓고 마주 보며 웃던 저녁이 떠올랐다. 유림에게 가자.';
 if(id==='compare'&&q?.sawGift&&q.lastBite==='whole')return '작은 물고기를 건네는 걸 봤어. 다음엔 큰 걸 주겠다고 해 놓고, 여태 못 줬네. 유림에게 두 탁본을 가져가자.';
 if(id==='compare'&&q?.sawGift)return '고기 한 점이 남으면 내 밥 위에 슬쩍 올려놓던 네 손이 떠올랐다. 유림에게 두 탁본을 가져가자.';
 if(id==='pages'&&q?.redThread)return '빨간 실로 기운 자국 두 줄. 보리의 노에 걸린 건 우리 천막 조각이었다. 북서쪽 물가로 가자.';
 if(id==='bank'&&q?.netMemory)return '젖은 매듭을 쥐자 그날 네 소매가 생각났다. 복만이 그물을 쳤던 물가에 사슴이 쓰러져 있다.';
 if(id==='bank'&&q?.tiedNet)return '복만과 같이 그물을 당겼다. 검은 줄이 든 털이 걸렸다. 그물을 친 물가에 사슴이 쓰러져 있다.';
 if(id==='boat'&&q?.sawPass)return '발소리를 따라 고개를 들자 풀이 쫙 갈라졌다. 여울강에서 그물을 걷는 복만도 봤을까?';
 if(id==='first'&&q?.firstSignal&&!q.grassMark)return q.firstSignal==='me'?
   '먼저 부른 쪽이 커피를 사기로 했지. 빚진 게 한 잔 더 있더라. 서쪽 진흙길에 네 수첩을 가져갈게.':
   '그날 네가 먼저 불렀어. 내일부터라며 웃던 네가 자꾸 생각나. 서쪽 진흙길에서 수첩과 발을 대조하자.';
 if(id==='first'&&q?.grassMark)return q.words?.[0]===2?
   '내 젖은 양말을 말려 주려 했다니. 네가 둔 풀 한 줄기를 속표지에 끼웠어. 서쪽 진흙길에서 그림을 맞춰 보자.':
   '마른 갈대 한 줄기로 도윤의 그림을 표시해 뒀다. 서쪽 진흙길에서 오른쪽 앞발을 찾자.';
 if(id==='burr'&&q?.leafRace)return q.leafRace==='willow'?
   '네 버들잎을 먼저 보냈어. 두 잎이 흘러간 반대쪽에 세 발가락이 찍혔다. 북서쪽 가시덤불로 가자.':
   '오늘은 내 단풍잎이 앞섰어. 두 잎이 흘러간 반대쪽에 세 발가락이 찍혔다. 북서쪽 가시덤불로 가자.';
 if(q?.windLesson&&id==='hunt')return '도윤은 먼저 내 손에 부들 씨앗을 쥐여 줬다. 씨앗이 날아가는 쪽으로 내 냄새도 간다. 바람을 안고 다가가자.';
 if(id==='marsh'&&q?.missedSleeve&&q.mendedCuff)return '내가 기운 소매에서 실이 풀렸다. 이 손으로 반달귀를 잡겠다. 마지막 나루에서 미루에게 늪으로 가는 길을 묻자.';
 if(id==='marsh'&&q?.missedSleeve)return '그때 내 손안에 남은 건 네 소매를 기운 초록 실 한 올이었다. 반달귀가 늪으로 내려갔다. 마지막 나루의 미루를 찾아간다.';
 if(id==='marsh'&&q?.pushedAway)return '네가 보고 있던 건 내 뒤였어. 나를 밀쳐 냈던 손이 떠오른다. 마지막 나루에 가면 미루가 반달귀의 길을 알 거다.';
 if(id==='echo'&&q?.snowWalk)return '눈길에서 날 따라오던 도윤의 걸음인 줄 알았다. 숯가마로 왔던 길을 되짚어 내 장화 자국을 살피자.';
 if(id==='ridge'&&q?.heelMatch)return q.sawWhiteBreath?
   '눈밭의 흰 숨. 도윤은 내 뒤에서 그 숨을 먼저 봤겠다.':
   '세 땀. 네가 내 앞에 섰구나. 숯가마까지 그 길을 걸어 보자.';
 if(q?.turnedAtKiln){
   if(id==='echo')return q.sawWhiteBreath?
     '눈밭에서처럼 내가 서자 놈도 멈췄다. 숯가마로 온 길에 세 발가락이 찍혀 있을 거다.':
     '내가 돌아보자 낙엽 밟는 소리도 멎었다. 내 장화 위에 겹친 자국을 찾아보자.';
   if(id==='marsh')return '숯가마에서 내 뒤에 있던 놈이다. 도윤아, 그날은 네가 먼저 소리를 들었지. 이번엔 내가 갈게.'
 }
 if(id==='ridge'&&q?.winterWindow==='pair')return q.sawWhiteBreath?
   '창밖에 정말 한 마리가 더 왔어. 아까 눈밭에서 내 뒤를 밟던 놈도 네가 그려 둔 화살표 끝에 있었다.':
   '네 말대로 한 마리가 더 왔어. 지도에 그린 화살표도 믿어 볼게. 자국이 끊기면 온 길을 돌아보라고.';
 if(id==='ridge'&&q?.winterWindow==='moon'&&!q.sawWhiteBreath)
   return '창턱에 남은 작은 발자국 두 줄. 네가 접어 둔 지도에는 자국이 끊기면 온 길을 돌아보라는 말이 있다.';
 if(q?.sawWhiteBreath){
   if(id==='cabin')return '돌아보니 흰 숨이 흩어졌다. 내 등 뒤에 발가락 셋. 도윤도 마지막에 이 소리를 들었을까.';
   if(id==='ridge')return '눈밭에서 돌아섰을 때 놈은 이미 내 뒤에 있었다. 도윤이 지도에 그린 화살표도 내 뒤를 가리킨다.'
 }
 const previous=['boat','mill','ledge','lake','hut','ridge','marsh'].indexOf(id);
 return recollection(q,id)||(previous>=0?Storyline.trail[previous][2]:pages[id]?.[2])
}
const goals=['범이 돌아온 증거','강을 건넌 자리','늑대 굴을 덮친 범','반달귀의 왼쪽 귀','어미와 반달귀','도윤이 돌아선 고개','내 뒤를 밟는 범','도윤의 복수'];
export function chapterName(t){return (t.q.chapter+1)+'장  ·  '+(goals[t.q.chapter]||t.chapter.title)}
export function thread(t){return (t.q.chapter+1)+'장  '+(pages[t.current.id]?.[0]||t.current.name)}

export function direction(c,point){
 const t=c.tale,n=t.current,near=point&&Ecology.dist(c.hero,point);
 if(point?.relay)return near<27?'관측함에서 전보 꺼내기':'동쪽 산길의 관측함  ·  선택';
 if(point?.village&&near<32&&c.tracking)return (c.pointer.touch?'추적 끄고 ':'Q로 추적 끄고 ')+point.name+'에게 말 걸기';
 if(n.id==='bank'&&point&&near<194&&!Fauna.night(c)){
    const a=c.marks.find(a=>a.id===8711&&a.alive&&a.state==='submerged');
    if(a?.pursuit)return '물가를 벗어나 높은 둑으로';
    if(a&&!c.hero.sneak&&near>=27)return (c.pointer.touch?'은신':'C')+'  ·  몸을 낮추고 마른 둑 따라가기';
    if(a&&near<27&&t.near())return c.pointer.touch?'사슴을 살피고 수면 보기':'E로 사슴 조사 후 수면 살피기'
 }
 if(n.id==='den'&&point&&near>=48&&near<=186){
    const watch=c.denWatch?.();
    if(watch)return watch
 }
 if(n.id==='charcoal'&&near<46&&t.q.shadow){
    if(!c.extraStep?.heard)return c.hero.moving?'숯가마 앞에 멈추기':'발소리에 귀 기울이기';
    return t.near()?(c.pointer.touch?'숯가마 조사하기':'E로 숯가마 조사하기'):'숯가마 입구 살피기'
 }
 if(point?.search&&near<point.radius)return c.hero.moving?'붉은 흔적 가까이에서 멈추기':'붉은 흔적 옆에 잠시 머물기';
 if(n.id==='cabin'&&t.q.room?.length)return '산막에 남은 유품 확인  '+t.q.room.length+' / 5';
 if(n.id==='hunt'&&point)return (Number.isInteger(t.q.pin)?'표시한 곳  ·  ':t.q.last?'':'조사한 곳  ·  ')+(point.name||'흔적')+'  ·  '+Quests.bearing(c.hero,point);
 return t.cat?.detail()||pages[n.id]?.[1]||n.hint
}

export function side(c){
 const pin=Requests.pin(c),job=pin&&Districts.open(c,pin.zone)?pin:Requests.job(c);
 if(job)return '주민 의뢰  ·  '+job.name;
 if(c.frontier.settled)return '자유 탐사';
 return '사냥  ·  '+(c.fieldDone?'정산':c.quest.name+'  '+Quests.status(c.quest))
}
