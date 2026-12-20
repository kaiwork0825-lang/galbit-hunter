# 밤하늘의 별

`bright-stars.json`에는 겉보기 V등급이 5.8 이하인 별 3,956개를 밝은 순으로 담았습니다. 한 행은 `[적경, 적위, V등급, B−V 색지수]`입니다. [J2000.0](https://www.wikidata.org/wiki/Q1264450)을 기준으로 적경과 적위는 도 단위로 소수점 셋째 자리까지, 등급과 색지수는 소수점 둘째 자리까지 표시합니다.

[위키데이터 질의 서비스](https://query.wikidata.org/)에서 2026년 12월 20일에 받은 구조화 데이터입니다. 위키데이터는 이 데이터를 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)으로 공개합니다. [위키데이터 이용 조건](https://www.wikidata.org/wiki/Wikidata:Licensing)

- [적경](https://www.wikidata.org/wiki/Property:P6257)과 [적위](https://www.wikidata.org/wiki/Property:P6258)가 있고 [목록 식별자](https://www.wikidata.org/wiki/Property:P528)가 HD, HIP, HR 중 하나로 시작하는 항목을 골랐습니다. 성단, 은하, 신성, 초신성은 제외했습니다.
- [겉보기 등급](https://www.wikidata.org/wiki/Property:P1215)의 [관측 필터](https://www.wikidata.org/wiki/Property:P1227)에서 [B](https://www.wikidata.org/wiki/Q6746395)와 [V](https://www.wikidata.org/wiki/Q4892529)를 구했습니다. 같은 필터에 여러 값이 있으면 가장 밝은 값을 썼습니다. B 측정값이 없거나 B−V가 −0.4에서 4 사이를 벗어난 19개에는 색지수 0.4를 적용했습니다.
- 각거리가 0.02° 이내인 항목은 게임 화면에서 겹치므로 가장 밝은 별만 남겼습니다. 별의 고유 운동과 변광 주기는 데이터에 포함하지 않았습니다.
