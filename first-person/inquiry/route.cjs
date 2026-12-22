// Keep the identifiers and world coordinates of the old evidence. Only
// the two last conversations in the forest and lake change ordinal.
function investigation(chapters,questions){
 const trail=[
   ['도윤을 죽인 범이 다시 왔는가','친구 도윤을 죽인 범에게 복수하러 돌아왔다. 수진이 그날 발자국을 베껴 뒀다.','도윤을 죽인 범의 오른발이 오늘도 찍혔다. 수진이 말한 어부 복만을 찾자.'],
   ['범이 강을 건넌 자리 찾기','물에서 끊긴 세 발가락을 따라간다. 반대편에서 같은 자국과 털을 찾아야 한다.','가시와 그물에 걸린 털에 똑같은 검은 띠가 있다. 재인에게 늑대 털인지 물어보자.'],
   ['늑대 굴을 덮친 범의 정체','복만에게 받은 털이 늑대 것인지 가린다. 굴의 발자국과 나무에 남은 상처가 단서다.','한솔이 그린 반달귀. 도윤을 죽인 범과 오른발이 같은지 폭포에서 확인하자.'],
   ['반달귀를 내 눈으로 확인하기','한솔의 그림과 같은 왼쪽 귀, 오른발의 세 발가락. 폭포에서 두 특징을 직접 확인한다.','폭포에서 반달귀를 본 시각에 호수에도 범이 있었다. 유림의 기록과 맞춰 보자.'],
   ['두 범 중 반달귀 가려내기','같은 시각에 두 곳에서 범이 목격됐다. 새끼를 데리고 다니는 어미를 쫓지 않도록 귀와 앞발을 살핀다.','반달귀가 설산에 올랐다. 도윤의 지도가 남은 산막 열쇠를 백준이 맡았다.'],
   ['도윤이 마지막에 걸은 길 찾기','눈에 남은 범의 보폭과 산막의 지도를 맞춰 도윤이 그날 어디로 가려 했는지 밝힌다.','도윤의 자국 위에 범의 발이 찍혔다. 그 길을 함께 걸은 가을에게 지도를 보이자.'],
   ['반달귀가 내 뒤를 밟는지 확인하기','숯가마에서 길을 되짚어 장화 자국 위를 확인한다. 놈이 내 냄새를 따라왔다면 방향을 바꿔야 한다.','내 장화 위에 세 발가락. 날 뒤쫓던 반달귀가 늪으로 내려갔다. 미루는 놈의 길을 안다.'],
   ['도윤을 죽인 반달귀에게 복수하기','다섯 활동지 중 세 곳에서 가장 새 흔적을 잇는다. 바람을 살피고 도윤을 죽인 반달귀를 찾아낸다.','도윤의 수첩에 마지막 발자국을 남겼다.']
 ];
 const step=id=>chapters.flatMap(ch=>ch.steps).find(n=>n.id===id);
 const sign=(id,name,at,tip,reason,lines,trace,edge=0)=>({id,name,at,hint:tip,reason,lines,trace,edge,
   glyph:'paw',clue:true,art:'evidence',evidence:true});
 const fit=(id,name,person,hint,reason,lines,task,table,at)=>({id,name,person,hint,reason,lines,
   glyph:at?'book':'talk',at,task,test:id,art:at?'evidence':undefined,
   work:true,table});
 const tell=(id,name,person,hint,reason,lines,choices,answers)=>({id,name,person,hint,reason,lines,
   glyph:'talk',handover:true,choices,answers});
 const route=(i,find,work,report)=>{
   const ch=chapters[i],list=ch.steps;
   ch.lead=trail[i][1];
   const final=report||list.pop();
   find.region=work.region=final.region=i;
   final.referral=true;
   work.next=final.hint;
   list.push(find,work,final);
   questions[work.id]=[work.task,work.table.map(t=>t[0]),work.table.findIndex(t=>t[2]),work.table.find(t=>t[2])[1]];
 };
 route(0,sign('silt','새벽에 패인 둑',[-490,-152,97],
   '버드나무 둑에서 새 발자국 찾기','진흙길에서 수첩과 같은 발을 봤다. 그날 남은 자국인지, 다시 와서 찍은 것인지 알아야 한다.',[
     '밤새 불어난 물이 풀잎을 한쪽으로 눕혔다. 그 위를 밟아 뭉갠 오른쪽 앞발. 이건 오늘 찍힌 거다.',
     '가장자리에 붙은 모래까지 종이에 눌러 담았다. 나루에서 새 발자국을 재던 윤호한테 가 보자.'
   ],['떠내려온 풀 위에 발자국이 찍혔다','모래가 묻은 버들잎'],1),
   fit('overlay','한 칸이 빈 오른발',1,'윤호와 두 오른발을 포개기','갈대 나루의 윤호가 젖은 종이를 말리고 있다. 도윤의 수첩과 탁본을 겹쳐 보자.',[
     '수진 씨가 맡긴 그날 밤 탁본이에요. 오늘 가져온 종이를 여기 포개 보세요. 비어 있는 자리가 어디죠?',
     '여기요. 바깥쪽 한 칸이 비었고 발바닥의 작은 홈까지 같아요. 이만한 범이 둑을 두 번 밟았군요.',
     '수진 씨한테 두 장을 같이 가져가세요. 도윤 씨가 돌아오지 않은 날에도 그분이 여기서 기다리셨어요.'
   ],'오늘 찍힌 자국과 겹치는 탁본은?',[
     ['둥근 앞발','발가락 넷이 모두 남았다.'],['오른발 바깥쪽','세 발가락 아래 작은 홈이 맞는다.',1],['오른발 안쪽','빈 쪽은 같아 보여도 홈이 반대다.']
   ]),
   tell('crossingWord','수진이 지킨 약속',0,'수진에게 두 탁본 보여 주기','두 탁본의 홈이 같다. 수진에게 보여 주고 서쪽 물길을 묻자.',[
     '젖은 풀 위에 찍혔다고? 그럼 도윤 씨를 죽인 바로 그 범이 오늘 새벽에도 여길 지나간 거구나.',
     '도윤 씨를 찾던 날, 난 강 앞에서 돌아섰어. 강물에 자국이 다 지워져 버렸거든.',
     '여울강 하류 갈대섬 어촌으로 가. 어젯밤 그물 지킨 어부가 복만이야. 이 탁본을 보여 주고 어디로 건넜는지 물어봐.'
   ],
   ['도윤이의 원수를 갚으러 왔어요.','이번엔 강 너머까지 갈게요.'],
   ['그럴 줄 알았어. 그래서 오늘도 배를 묶어 두고 널 기다렸어. 내 말 좀 듣고 출발해.','가겠다면 건넌 자리부터 찾아. 물을 잘못 읽으면 엉뚱한 쪽을 종일 걷게 돼.']));
 route(1,sign('netShred','떠내려온 부표',[-2421,-181,127],
   '강굽이의 그물 조각 건져 내기','가시덤불에서 찾은 털에 복만이 쓰던 붉은 실이 감겼다. 강굽이에 걸린 부표를 찾자.',[
     '고리째 뜯겨 나간 그물이다. 검은 띠가 있는 털이 매듭 안에서 나왔다. 강을 건넌 놈이 여길 찢고 나간 거다.',
     '나무 부표에 복만이 새긴 물고기 두 마리. 어촌의 그물 건조대에 남은 쪽과 맞춰 보자.'
   ],['부표가 물살을 가르며 흔들린다','올이 풀린 붉은 실'],1),
   fit('netJoin','찢긴 그물의 두 끝',undefined,'어촌 건조대에서 그물 조각 맞추기','그물에 달린 납추가 강바닥 쪽이다. 찢긴 실과 부표의 방향을 복원해 보자.',[
     '맨 위에는 나무 부표, 아래엔 납추가 달렸다. 짧고 긴 붉은 매듭이 어디에서 뜯겨 나갔을까.',
     '왼쪽 매듭과 오른쪽 실밥이 이어졌다. 추를 매단 줄까지 바깥으로 딸려 올라갔다. 북쪽 숲으로 빠져나간 거다.',
     '이렇게 그물을 밀고 나간 놈이라면 복만도 봤을 거야. 가시에 걸린 털을 가져가자.'
   ],'어느 방향으로 조각을 끼울까?',[
     ['부표가 아래로','추가 수면 쪽에 매달리게 된다.'],['매듭이 안쪽','짧은 붉은 실이 건조대와 맞지 않는다.'],['부표가 위로','찢긴 붉은 실 두 가닥이 이어진다.',1]
   ],[-2058,-290,32]),
   tell('riverWord','북쪽으로 뜯긴 그물',2,'복만에게 털을 보이고 행적 묻기','그물과 가시덤불에서 같은 털을 찾았다. 북쪽 숲에 무슨 짐승이 사는지 복만에게 묻자.',[
     '아이고, 이걸 다 건져 왔어? 저 위에 뜯긴 매듭 좀 보게. 두 손으로 힘껏 잡아도 안 끊어지던 건데.',
     '그물에 붙어 있던 털이 이거야. 물 밖으로 나가더니 잣나무 우거진 데로 쑥 들어가더군. 그때부터 늑대들이 울었지.',
     '북쪽 솔바람 숲 잣나무 벌목장의 수의사 재인에게 이 털을 보여 주게. 검은 띠를 보면 늑대 털인지 알 거야.'
   ],
   ['저도 같은 털을 주웠습니다.','어젯밤에 놈이 보였나요?'],
   ['한번 줘 보게. 뿌리는 희고 끝에는 검은 띠가 있지? 내 것도 그래.','달은 떴는데 물안개가 꼈지. 놈이 빠져나가더니 그물 무게가 반으로 줄었어.']));
 route(2,sign('resin','송진이 맺힌 잣나무',[-2719,-965,91],
   '굴 동쪽에서 새 송진 자국 찾기','굴 앞 나무의 상처가 내 키보다 높다. 동쪽 숲에도 같은 자국이 있을까.',[
     '생채기 셋에 맑은 송진이 맺혔다. 앞에 쌓인 솔잎을 들추니 오른발 한쪽이 비어 있다.',
     '칼집에 그어 온 눈금이 다 맞아떨어진다. 나무껍질을 한 겹 떠서 재인에게 가져가자.'
   ],['솔잎 사이로 송진 냄새가 짙어진다','뜯긴 껍질과 누런 송진']),
   fit('scratch','칼집의 세 눈금',1,'재인과 껍질의 홈 세 줄 대조하기','재인과 두 나무를 대조하자. 늑대가 닿을 수 있는 높이였을까.',[
     '이건 굴 앞 나무에서 옮긴 눈금이고요. 가져온 껍질을 돌려서 벌어진 폭까지 맞춰 보시겠어요?',
     '위 두 줄은 좁고 아래 한 줄은 넓게 벌어졌네요. 두 나무 모두 제 키보다 높아요. 저 늑대들은 쫓기는 쪽이었군요.',
     '저 끝에 한솔 어르신이 계세요. 세 발가락이 찍힌 그림과 이 칼집을 함께 보여 드려요.'
   ],'세 눈금에 맞는 나무껍질은?',[
     ['위쪽 두 줄이 좁다','세 줄의 간격이 모두 맞았다.',1],['간격이 일정하다','아래 눈금까지 거리가 모자란다.'],['아래쪽이 좁다','벌어진 자리가 거꾸로다.']
   ]));
 route(3,sign('tube','물안개에 젖은 기록통',[-2471,-2172,78],
   '깃대 아래 길에서 관측 기록통 찾기','폭포 건너편에서 귀가 패인 범을 봤다. 젖은 바위길에서 관측 시각을 적을 기록통을 찾자.',[
     '안개 속에서도 보이게 뚜껑을 주홍색으로 칠했다. 은경 씨가 말한 기록통이다. 물에 젖지 않은 종이가 한 장 남아 있다.',
     '왼쪽 귀가 반달 모양으로 패였고, 오른쪽 앞발은 발가락 셋. 시각도 적었다. 산장 주인 바우에게 시계를 맞춰 달라고 하자.'
   ],['기록통 뚜껑에서 물이 떨어진다','주홍색 표식']),
   fit('timeSlip','산장 시계와 내 기록',2,'바우와 폭포 목격 시각 맞추기','산장과 호수는 같은 시계를 쓴다. 바우와 내가 범을 본 시각을 맞추자.',[
     '여기 시계 셋 중 하나는 멎었고 하나는 느려요. 폭포에서 적어 온 시각과 바늘이 맞는 걸 골라 봐요.',
     '맞소. 지금 그 시각 옆에 도장을 찍었어요. 호수에서 전보를 받는 날엔 그쪽과 분침까지 맞춥니다.',
     '은경이가 이 종이를 기다렸어요. 방금 본 녀석의 왼쪽 귀 모양도 꼭 그려 줘요.'
   ],'시곗바늘과 관측 기록을 맞춰 보자',[
     ['첫 번째 시계','긴 바늘이 가리키는 분이 다르다.'],['산장 벽시계','두 바늘이 관측 기록과 일치한다.',1],['회중시계','짧은 바늘이 한 시간 앞을 가리킨다.']
   ]),
   tell('fallsWord','같은 시각의 두 물가',0,'은경에게 귀 그림과 목격 시각 보여 주기','물가에서 본 범의 생김새와 시각을 기록했다. 한솔이 본 범이 맞는지 은경과 확인하자.',[
     '여기 왼쪽 귀가 딱 반달처럼 파였네요. 도윤 씨도 앉자마자 그 귀부터 그렸어요. 그날도 종이가 흠뻑 젖었는데.',
     '이상해요. 호수에서 방금 범을 봤다는 무전이 왔거든요. 여기서 저 시간 안에 호수까지 갈 수는 없어요.',
     '동쪽 은달 호수로 가세요. 달물 연구소의 유림에게 이 시각과 그림을 보여 줘요. 가는 길에 산길 관측함에 들르면 먼저 전보를 볼 수 있어요.'
   ],
   ['귀도 발도 똑같았습니다.','호수 쪽에도 자주 나타납니까?'],
   ['여기 발 하나가 비어 있군요. 이쪽도 제가 베껴 둬야겠어요. 잠깐만요, 지금 몇 시라고요?','관측소에서 이번 달에만 두 번 봤다고 했어요. 그런데 이 기록을 보면 시간이 안 맞아요.']));
 route(4,sign('smallTracks','갈대섬으로 이어진 두 줄',[48,-2268,106],
   '두 물자리 사이의 작은 발자국 찾기','한 마리는 새끼와 다닌다. 갈대섬 쪽으로 난 두 줄의 발자국을 찾자.',[
     '큰 발자국 한가운데, 내 엄지보다 조금 더 큰 자국들이 들어 있다. 어미가 멈춘 자리마다 옆에 작은 자국 두 개가 나란하다.',
     '도윤아, 이 녀석들은 그냥 보낼게. 두 줄을 나눠 그려서 호수 순찰대 노을에게 보여 주자.'
   ],['보폭이 다른 두 줄이 나란하다','잘게 눌린 갈대'],1),
   fit('pace','걸음 사이의 빈칸',0,'순찰대 노을과 두 보폭 재기','발자국을 크기별로 나누면 어미가 멈춰서 새끼를 기다린 자리가 보인다.',[
     '어미 한 걸음이면 새끼가 두 번 뛰어요. 작은 발 두 개가 큰 발 하나를 따라가는 줄을 찾아보세요.',
     '저 큰 발에는 발가락이 넷 다 있죠. 이쪽은 어미예요. 새끼한테 길을 내주느라 천천히 걸었던 거고요.',
     '유림 씨가 두 관찰막에서 그린 그림을 기다려요. 작은 발자국도 옆에 그려 두었으니 같이 보세요.'
   ],'어미 한 걸음에 새끼가 두 번 뛴 줄은?',[
     ['갈대 사이','작은 발이 큰 발 사이를 두 번 밟았다.',1],['물결 옆','어른 한 마리만 물가를 지났다.'],['마른 모래','나란한 두 줄의 보폭이 같다.']
   ]));
 route(5,sign('oldPost','눈에 묻힌 이정표',[2268,-2739,124],
   '산막 서쪽 눈길의 이정표 찾기','도윤의 접힌 지도에 삼각형이 하나 그려져 있다. 산막 서쪽의 옛 표식과 맞는지 살펴보자.',[
     '눈을 털어 내니 세모난 놋쇠 못이 드러났다. 바로 아래 새 두 마리. 도윤아, 여기서 네가 길을 돌렸구나.',
     '산등성이 세 개를 이어 그렸다. 별지기 대피소의 조사원 이든에게 지도와 함께 보여 주자.'
   ],['나무 표지판에서 눈이 미끄러졌다','눈 위로 나온 세모난 못']),
   fit('mapTurn','등성이가 겹치는 방향',1,'이든과 접힌 지도의 방향 맞추기','방위 표시가 떨어졌다. 설산의 세 봉우리를 도윤의 그림과 맞춰 보자.',[
     '접힌 선 때문에 거꾸로 보기 쉬워요. 왼쪽이 가장 낮고 가운데 봉우리가 가장 높은 쪽을 살펴보세요.',
     '가운데 움푹 팬 고개까지 들어맞네요. 도윤 씨가 길을 꺾은 지점을 이쪽에 옮기면 남쪽 홍엽 숲길이 나와요.',
     '대피소 주인 백준 어르신께 이 삼각형을 보여 드려요. 표지판을 세울 때 두 분이 같이 계셨거든요.'
   ],'지도 가장자리와 이어지는 능선은?',[
     ['왼쪽으로 돌리기','높은 봉우리가 왼편에 왔다.'],['지도를 뒤집기','가운데는 맞지만 좌우 높이가 바뀌었다.'],['접힌 선 펴기','낮은 봉우리부터 고개까지 이어졌다.',1]
   ]),
   tell('snowWord','도윤이 돌아선 고개',2,'백준에게 도윤이 돌아선 고개 묻기','돌아선 지점에 새 두 마리가 새겨져 있다. 백준은 그 자리에 도윤과 함께 있었다.',[
     '세모난 못 밑에 새 두 마리? 도윤이가 저걸 다 새길 때까지 내가 등불을 들고 있었지. 눈 밑에 파묻혀도 자넨 찾아낼 거라고 했어.',
     '도윤이는 고개를 넘자마자 돌아오더니 제 자국 위에 범 발이 찍혔다고 했네. 누가 앞이고 누가 뒤였는지 꼭 확인하랬지.',
     '남쪽 붉은 단풍령으로 내려가게. 홍엽 숲길의 산지기 가을에게 그 지도를 보여 줘. 도윤이와 마지막으로 그 길을 걸은 사람이야.'
   ],
   ['그날 도윤이가 왜 돌아왔습니까?','저한테 남긴 말이 있었나요?'],
   ['눈구덩이 앞에서 자꾸 뒤를 봤어. 늦기 전에 같이 돌아가야 한다면서 말이야.','“겁이 없어서 탈이에요. 고개에선 꼭 한 번 뒤를 보라고 해 주세요.” 그러더군.']));
 route(6,sign('redLint','가시에 걸린 붉은 올',[3438,-916,110],
   '남쪽 샛길의 붉은 실밥 찾기','내 자국 위에 범이 발을 디뎠다. 경계목에서 뜯긴 손수건은 어디로 갔지?',[
     '가시 끝에 손수건의 붉은 올이 매달렸다. 밑에는 반달귀의 오른발. 내 냄새를 따라 바람 아래로 돌아간 거다.',
     '낙엽과 붉은 올이 서로 다른 쪽을 가리킨다. 벌통을 돌보는 종달이라면 이 골짜기 바람을 잘 알겠지.'
   ],['장화가 닿지 않은 쪽에 붉은 실이 있다','손수건에서 풀린 실']),
   fit('windBend','연기가 휘는 쪽',2,'종달과 숯가마 바람길 짚기','종달에게 숯가마의 바람길을 묻자. 어디서 놈이 내 냄새를 맡았을까.',[
     '숯가마에서 뜬 연기가 고개를 돌아 남쪽으로 꺾이죠? 연기가 가 닿는 그 끝에 사냥꾼 냄새도 모여요.',
     '거기가 맞아요. 나무 뒤에 숨어 바람이 자기를 향해 불 때까지 기다린 거죠. 늪 쪽으로 내려가는 길목이에요.',
     '가을 씨한테 어느 길에서 그놈이 당신을 기다렸는지 말해 줘요. 이 아래 나루를 잘 아는 분이니까.'
   ],'연기를 따라 내 냄새가 닿는 곳은?',[
     ['북쪽 숯가마','연기가 시작된 곳이다.'],['남쪽 낮은 골','두 줄로 흐른 연기가 여기서 만난다.',1],['동쪽 산등성이','연기는 바위 아래로 흘렀다.']
   ]),
   tell('ridgeWord','쫓는 쪽과 쫓기는 쪽',0,'가을에게 샛길의 자국과 늪길 묻기','반달귀가 길목을 지켰다. 이번엔 내가 먼저 보려면 어디로 가야 할까.',[
     '장화 위로 세 발가락이 찍혔지? 도윤이가 내 장화 자국도 그렇게 들여다봤어. 그때 같이 돌아봤어야 했는데.',
     '어제 해 질 녘에 숯가마 아래서 그놈을 봤어. 바람이 나한테 불어서 다행이었지. 놈은 남쪽 물길로 내려갔어.',
     '범바위 늪 마지막 나루의 미루한테 가. 반달귀가 물 마시는 곳과 먹이를 감춰 두는 곳을 알아. 이번엔 자네가 먼저 찾아야 해.'
   ],
   ['도윤이는 제 뒤를 보고 있었어요.','놈이 저한테서 먼저 등을 보였어요.'],
   ['그랬구나. 자네 등 뒤에 있던 놈을 도윤이가 먼저 봤구나.','날 따라왔다 그만둔 게 아니야. 먼저 내려가서 바람이 맞는 곳을 고르고 있을 거야.']));
 chapters[7].lead=trail[7][1];
 // The same chapter goal and signed handoff appear in the dialogue,
 // journal, travel map and in-world direction strip.
 step('reed').lines[1]='도윤 씨를 죽인 범을 찾으러 온 거지? 물이 차기 전에 그날 발자국을 베껴 뒀어. 오른쪽 앞발에 발가락이 셋뿐이었어.';
 step('first').lines[1]='서쪽으로 향한 자국이다. 밤새 물이 불었으니 버드나무 둑에서 언제 지나갔는지 확인할 수 있겠다.';
 step('burr').lines[1]='도윤아, 네 표본에도 똑같은 줄이 있어. 그런데 가시에 걸린 이 붉은 실은… 복만이 그물에 쓰던 실이다.';
 step('den').lines[1]='나무에 긁힌 세 줄을 칼집에 새겼다. 동쪽으로 더 가면 송진이 마르지 않은 나무가 있을 거다.';
 step('name').lines.push('구름 폭포의 구름재 산장으로 가게. 안내인 은경한테 이 그림을 보여 주고 망볼 곳을 물어봐. 반달귀가 폭포 아래서 물을 마시거든.');
 step('compare').lines[1]='반달귀는 별빛 설산으로 올라갔어요. 별지기 대피소 백준 어르신에게 도윤 씨 산막 열쇠를 받으세요. 마지막 지도가 거기 있대요. 이 외투도 챙기고요.';
 step('echo').lines[1]='낙엽이 남쪽으로 일었다. 아까 묶은 손수건이 찢겨 있었다. 남쪽 샛길에 실밥이 남았을지도 몰라.';
 step('boat').lines[0]='수진이가 보낸 탁본이군. 강이 굽은 데서 그물에 털이 걸렸어. 어디, 저 매듭 좀 잡아 주게.';
 step('mill').lines[0]='복만 씨 그물에도 이런 털이요? 검은 띠가 있고 뻣뻣하죠? 늑대 털은 아니에요. 간밤에 늑대들이 뭔가에 쫓겨 내려왔어요.';
 step('burr').hint='북서쪽 가시덤불에서 검은 띠가 있는 황갈색 털을 찾는다.';
 step('marsh').lines[0]='가을 씨가 본 놈이라면 반달귀예요. 해 뜨면 물을 마시고 한낮엔 그늘에 숨어요. 해 질 무렵엔 먹이를 감춘 곳으로 돌아오죠.';
 // One destination per chapter, shared by the previous conversation,
 // chapter card, field, journal and resume card. Keep the evidence visible.
 const errand=[
   '수진에게 도윤을 죽인 범 묻기','복만에게 범이 건넌 곳 묻기',
   '재인에게 털 표본 보이기','은경에게 반달귀 물자리 묻기',
   '유림과 목격 시각 맞추기','백준에게 산막 열쇠 받기',
   '가을에게 도윤의 지도 보이기','미루에게 반달귀 행적 묻기'
 ];
 chapters.forEach((ch,i)=>{
   const area=Districts.areas[i],first=ch.steps[0];
   first.hint=area.village+' · '+errand[i];
   if(i)chapters[i-1].steps.at(-1).next=area.name+' '+first.hint;
 });
 return trail
}

// The original cursor and save format remain authoritative. Returning to
// town is a real objective, with its own map pin, walking stamp and save.
module.exports=(file,s,swap)=>{
 if(file==='storyline.js'){
   s=swap(s,'  window.Storyline={chapters,keepsakes,questions};',
    '  const trail=('+investigation.toString()+')(chapters,questions);\n  window.Storyline={chapters,keepsakes,questions,trail};');
 }
 if(file==='storyfield.js'){
   s=swap(s,'  function search(s,t){',`  for(const ch of Storyline.chapters)for(const n of ch.steps)if(n.trace)signs[n.id]=n.trace;
  function search(s,t){`);
 }
 if(file==='story.js'){
   s=swap(s,'    q.chapter=int(q.chapter,7);',`    q.chapter=int(q.chapter,7);
    // Historical walks stamped Hansol and Yurim at ordinal 3. Only
    // their completed chapters need remapping. Never award new gear,
    // move the current chapter back or manufacture investigation stamps.
    if(!q.trailRevision){
      for(const [i,id] of [[2,'name'],[4,'compare']]){
        const history=q.walks?.[i]?.points;
        if(q.chapter>i&&Array.isArray(history)&&Array.isArray(q.read)&&q.read.includes(id)){
          for(const p of history)if(Array.isArray(p)&&p[2]===3)p[2]=chapters[i].steps.findIndex(n=>n.id===id)
        }
      }
      q.trailRevision=1
    }`);
   s=swap(s,"asking:test&&n.test!=='pair'","asking:test&&!n.work&&n.test!=='pair'");
   s=swap(s,"if(n.test==='pair')m.at++;","if(n.test==='pair'||n.work)m.at++;");
   s=swap(s,"if(i!==m.test[2]){m.wrong=true;","if(i!==m.test[2]){m.tried=i;m.wrong=true;");
   s=swap(s,'else if(m.test&&!m.solved){m.asking=true;m.cursor=0}',`else if(m.test&&!m.solved){
        m.asking=true;m.cursor=n.work?(m.test[2]+1+(s.runSeed&1))%3:0
      }`);
   // A hunter who visited the den saw the same spacing as the others.
   s=swap(s,'내 키보다 높은 곳에 세 줄. 칼집에 간격을 새겼다. 이 숲에서 오래 일한 한솔에게 보여 주자.',
     '내 키보다 높은 곳에 세 줄. 칼집에 간격을 새겼다. 동쪽 숲에서 막 긁힌 나무를 찾아보자.');
   s=swap(s,'바위 곁 낡은 깃대 뒤에서 보세요.','낡은 깃대 뒤에서 보세요. 아래 길의 주홍빛 기록통에 시각도 적어 주세요.');
   // The field investigation ends by naming the next actual action.
   s=swap(s,"events.hint('수첩 갱신  ·  '+t.current.name,2.1);",`events.hint(t.current.evidence||t.current.work||t.current.referral?
          '메인  ·  '+t.current.hint:'수첩 갱신  ·  '+t.current.name,t.current.reason?3.8:2.1);`);
 }
 if(file==='moontrail.js'){
   s=swap(s,"    function help(){",`    function help(){
      if(s.pointer.touch){
        if(current()==='lair')return '다섯 곳 중 세 곳을 살핀다. 지도에서 물음표를 누르고 현장에서 조사한다. 추적으로 방향을 읽는다.';
        if(current()==='hunt'&&!q.beast?.injured)return '추적으로 흔적을 찾거나 은신한 채 2초간 멈춰 소리를 듣는다. 조준하고 호흡을 고른 뒤 앞다리 위를 노린다.'
      }`);
   s=swap(s,'Q로 흔적을 찾거나 C로 잠복해 소리를 듣는다.','Q로 흔적을 찾거나 C로 은신하고 2초간 멈춰 소리를 듣는다.');
   s=swap(s,"q.beast?.injured?'핏자국':'Q 흔적'","q.beast?.injured?'핏자국':s.pointer.touch?'추적':'Q 흔적'");
 }
 if(file==='storyui.js'){
   s=swap(s,"mealGoal(s):step.hint;","mealGoal(s):s.pointer.touch?step.hint.replace('Q로 ','추적으로 '):step.hint;");
   s=swap(s,"      const info=close?detail(s,t,a):a?dest+",`      const oldSite=step.id==='hunt'&&a&&!Number.isInteger(q.pin)&&!q.last;
      const info=oldSite?'마지막 조사  ·  '+dest:close?detail(s,t,a):a?dest+`);
   s=swap(s,'const film=chapters[i].steps.at(-1).film;', 'const film=chapters[i].steps.findLast(n=>n.film)?.film;');
   s=swap(s,'const replay=step.film&&q.memories.includes(step.film);','const replay=q.memories.includes(ch.steps.findLast(n=>n.film)?.film);');
   s=swap(s,"tag:(t.q.chapter+1)+'장  ·  '+n.name,","tag:'메인  '+(t.q.chapter+1)+'장  ·  '+n.name,");
   s=swap(s,"m.test&&!m.solved?'그림 대조':end?'기록하기':'계속 읽기'",`m.test&&!m.solved?n.work?'증거 맞추기':'그림 대조':end?n.referral?'다음 길 듣고 출발하기':'기록하기':'계속 읽기'`);
 }
 return s
}
