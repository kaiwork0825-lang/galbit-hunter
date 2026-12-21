# 1인칭 야외 발소리

`footsteps.wav`에는 Freesound에 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)으로 공개된 아래 녹음 여덟 편에서 추린 46개 구간이 들어 있습니다. 각 작품 페이지가 제공하는 공개 공유용 오디오를 사용했습니다. 녹음자의 이름과 원작은 아래와 같습니다.

| 바닥 | 녹음자와 원작 | 원음에서 고른 시점 (초) |
| --- | --- | --- |
| 풀 | Fission9 · [Hiking Boot Footsteps on Grass](https://freesound.org/people/Fission9/sounds/521587/) | 0.11, 0.81, 1.50, 2.28, 3.06, 3.80 |
| 자갈 | Fission9 · [Hiking Boot Footsteps on Gravel](https://freesound.org/people/Fission9/sounds/521588/) | 0.10, 0.86, 1.56, 2.23 |
| 판자 | Fission9 · [Hiking Boot Footsteps on Wooden Planks](https://freesound.org/people/Fission9/sounds/521589/) | 0.10, 0.54, 0.93, 1.40, 1.82, 2.26 |
| 돌 | Fission9 · [Hiking Boot Footsteps on Stone](https://freesound.org/people/Fission9/sounds/521590/) | 0.10, 0.69, 1.26, 1.81, 2.40, 3.01 |
| 흙길 | aglinder · [Footsteps Dirt 01](https://freesound.org/people/aglinder/sounds/264469/) | 8.61, 9.14, 9.66, 10.77, 11.29, 11.82 |
| 진흙 | Vrymaa · [Footsteps Mud — Walk & Run](https://freesound.org/people/Vrymaa/sounds/770097/) | 2.73, 4.50, 6.80, 10.81, 11.72, 14.07 |
| 얕은 물 | ChristopherJngs · [Splashing Footsteps Shallow Water](https://freesound.org/people/ChristopherJngs/sounds/861369/) | 0.734, 1.318, 2.383, 3.134, 5.660, 6.782 |
| 숲 바닥 | Dominik_W · [Footsteps / Walking on foliage in a forest](https://freesound.org/people/Dominik_W/sounds/398685/) | 0.077, 0.729, 1.462, 2.192, 2.864, 3.564 |

## 편집과 재생

각 시점의 27ms 앞에서 시작해 420ms씩 분리했습니다. 저역의 바람 소리를 줄이고 접촉음의 처음과 끝을 부드럽게 다듬은 뒤 피크와 평균 음량을 맞췄습니다. 24kHz 모노 G.711 μ-law WAV로 묶어 위 표 순서대로 한 구간에 10,080개 표본을 담았습니다.

빌드할 때 `environment-sound.cjs`가 음원을 HTML에 포함합니다. `boot-sound.cjs`는 필요한 구간만 처음 한 번 풀어 두고 발이 닿은 지면, 걸음 방향, 속도, 젖은 정도에 맞춰 재생합니다. 실행 시 외부 음원 서버에 연결하지 않습니다.

## 물에 잠긴 장화

`ford.wav`는 ryansitz의 [Wading in Shallow Water.wav](https://freesound.org/people/ryansitz/sounds/342932/) 공개 미리듣기에서 얻은 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) 녹음입니다. 3.812, 5.760, 9.590, 12.351, 13.367, 14.385, 15.417, 16.513, 21.419초에서 0.6초씩 잘랐습니다. 양 끝에 짧은 페이드를 넣고 거슬리는 저음과 고음을 줄여 20kHz 모노 G.711 μ-law로 묶었습니다.

양발이 닿는 위치에서 물의 깊이를 잽니다. 얕은 곳에서는 위의 장화 소리를 또렷하게 남기고 깊어질수록 정강이 둘레에서 밀려나는 물소리를 키웁니다. 직전 두 걸음에 쓴 구간은 건너뜁니다. 물결과 물보라도 같은 발 위치를 따릅니다.

## 강가의 동물

동물이 발을 디딘 물가에서는 위 진흙 녹음 여섯 개 중 흙이 눌리는 소리만 따로 씁니다. 각 녹음의 72, 104, 129, 71, 125, 89ms 지점부터 198ms를 잘라서 발굽이나 발바닥의 무게에 맞게 재생합니다. 사냥꾼의 장화와 재생 순서를 따로 관리합니다. 같은 발이 눈이나 진흙에 남긴 자국에서 소리가 나고, 발이 물에 잠기면 물결과 물소리로 바뀝니다.
