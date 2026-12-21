# 나무와 갈대밭에서 들리는 소리

이 버전은 Freesound에서 [CC0](https://creativecommons.org/publicdomain/zero/1.0/)로 공개한 녹음 14건의 일부를 사용합니다. 각 녹음의 배포 페이지를 아래에 연결했습니다. 올린 이의 설명을 참고해 게임 안에서 들리는 역할을 정했습니다. 지역과 시간대에 따른 배치는 게임을 위해 연출했습니다.

| 게임 속 소리 | 녹음자와 원본 | 발췌 구간(초) |
| --- | --- | --- |
| 박새 | [isbeorn · 429156](https://freesound.org/people/isbeorn/sounds/429156/) | 0–1.576 |
| 박새 | [D4XX · 607242](https://freesound.org/people/D4XX/sounds/607242/) | 0–1.976 |
| 박새 | [straget · 418102](https://freesound.org/people/straget/sounds/418102/) | 5.31–7.368 |
| 동고비 | [newtad1 · 836414](https://freesound.org/people/newtad1/sounds/836414/) | 0.841–1.68 · 3.831–4.639 · 10.082–12.087 · 14.149–14.983 |
| 까치 | [naturenotesuk · 555096](https://freesound.org/people/naturenotesuk/sounds/555096/) | 4.93–5.903 · 14.31–15.468 · 18.827–19.929 |
| 까치 | [carthny · 707267](https://freesound.org/people/carthny/sounds/707267/) | 4.998–6.316 |
| 올빼미 | [Marcuspepsi · 450214](https://freesound.org/people/Marcuspepsi/sounds/450214/) | 1.79–3.18 · 7.17–8.798 |
| 올빼미 | [Cinetony · 558214](https://freesound.org/people/Cinetony/sounds/558214/) | 0.822–2.497 |
| 밤의 답신 | [inspire153 · 867131](https://freesound.org/people/inspire153/sounds/867131/) | 2.767–3.887 · 6.034–7.107 · 17.421–18.44 |
| 갈대밭의 새 | [arnasarnas · 701168](https://freesound.org/people/arnasarnas/sounds/701168/) | 5.34–7.94 · 11.499–13.38 · 13.38–15.84 |
| 까마귀 | [Benjifiguried · 661591](https://freesound.org/people/Benjifiguried/sounds/661591/) | 0.336–2.257 · 6.962–8.899 · 19.463–20.581 |
| 참새 무리 | [JKata · 626174](https://freesound.org/people/JKata/sounds/626174/) | 7.56–9.61 · 9.67–11.648 · 16.76–17.88 |
| 나무 두드리기 | [naturenotesuk · 428146](https://freesound.org/people/naturenotesuk/sounds/428146/) | 2.495–2.562 · 2.569–2.624 · 2.625–2.678 · 2.69–2.743 · 2.792–2.84 · 2.845–2.896 · 2.893–2.94 · 2.944–2.987 · 24.511–24.567 · 24.569–24.616 · 24.617–24.673 · 24.672–24.723 |
| 껍질 쪼기 | [newtad1 · 836415](https://freesound.org/people/newtad1/sounds/836415/) | 0.915–1.219 · 1.387–1.682 · 8.892–9.066 · 10.45–10.67 |

고음질 미리 듣기 파일에서 발췌했습니다. 바람이 부딪치는 저음과 날카로운 고음을 줄이고 짧은 음절의 크기에 맞춰 음량과 시작, 끝을 조절했습니다. 파일 두 개는 16 kHz 단일 채널 G.711 μ-law 형식입니다. 연결 없이도 실행되도록 빌드할 때 HTML에 포함합니다.

- `canopy.wav`에는 새가 부르는 26개 구간이 있습니다. 처음 들릴 때 해당 구간만 풀어 사용합니다. 나무의 위치와 고개를 돌린 방향, 거리, 강수에 따라 각 소리가 달라집니다. 답하는 새는 별개의 나무에 있습니다.
- `drumming.wav`에는 딱따구리가 두드리는 소리 12개와 따로 쪼는 소리 4개가 있습니다. 부리가 나무에 닿을 때마다 한 번씩 재생합니다.
- `node first-person/check.cjs --listen`으로 지역과 시간대, 방향, 발과 가지의 높이, 부리의 반응, 총성 이후 중단, 별등이의 추적 안내를 확인할 수 있습니다.
