# 불곰과 늑대의 소리

[미국 국립공원관리청 옐로스톤 소리 자료실](https://www.nps.gov/yell/learn/photosmultimedia/soundlibrary.htm)의 현장 녹음을 사용했습니다. 원본 녹음은 National Park Service & MSU Acoustic Atlas의 Jennifer Jerrett이 맡았습니다.

- [불곰의 포효](https://www.nps.gov/yell/learn/photosmultimedia/grizzlysounds.htm)는 2016년 6월 26일 녹음에서 48.62초의 짧은 포효와 날숨, 10.89초의 거칠게 끓는 포효, 29.04초에 이어지는 두 번의 울음을 골랐습니다. 같은 녹음에서 낮은 숨과 목울림을 작게 겹쳤습니다.
- [늑대의 울음](https://www.nps.gov/yell/learn/photosmultimedia/sounds-wolves.htm)은 2013년 12월 25일 49.74초부터의 가파르게 높아지는 소리와 2016년 1월 11일 소다뷰트 인근 무리의 38.82초, 63.91초 구간을 사용했습니다. 배경의 저음과 바람을 줄이고 길이를 다듬었습니다.

체격에 따라 녹음을 고르고 개체별로 재생 속도를 조금씩 달리했습니다. 같은 개체를 다시 만나면 같은 목소리로 웁니다. 울음의 세기를 40밀리초 간격으로 측정해 입과 목의 움직임에 반영합니다. 소리를 끄고도 포효와 하울링 자세를 볼 수 있습니다.

`challenge.wav`에는 24 kHz 모노 μ-law 형식으로 불곰 2.4초와 늑대 3초를 한 쌍씩 세 차례 이어 담았습니다. 첫 쌍은 원래의 두 녹음입니다. 사냥꾼이 돌아서면 울려 오는 방향이 바뀌고, 동물이 위협을 멈추면 소리도 잦아듭니다.

노란 느낌표가 뜰 때는 [소다뷰트의 늑대 무리](https://www.nps.gov/yell/learn/photosmultimedia/sounds-wolves.htm)가 짧게 짖는 소리가 납니다. 2016년 1월 11일 녹음 중 10.34초, 9.80초, 11.03초 근처에서 무리의 긴 울음과 바람을 줄여 세 소리를 분리했습니다. 속도와 낮은 울림을 다듬고 나무 사이로 되돌아오는 잔향을 짧게 남겼습니다. `wolf-barks.wav`는 0.72초짜리 세 구간을 차례로 담은 24 kHz 모노 μ-law입니다. 입이 닫힌 뒤의 잔향은 턱을 움직이지 않습니다.

`node first-person/check.cjs --voices`로 아홉 녹음의 재생과 도중 취소, 같은 개체와의 재회, 턱의 움직임과 고개가 제자리로 돌아오는지 검사할 수 있습니다.
