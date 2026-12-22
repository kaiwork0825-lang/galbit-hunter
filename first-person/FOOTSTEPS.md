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

## 별빛 설산

`snowboots.wav`는 아래 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) 공개 미리듣기 세 편으로 만들었습니다. 20kHz 모노 G.711 μ-law로 한 걸음에 440ms씩 담았습니다.

| 바닥 | 녹음자와 원작 | 원음에서 자른 시점 (초) |
| --- | --- | --- |
| 새 눈 | Vrymaa · [Footsteps Snow 1 - Walk](https://freesound.org/people/Vrymaa/sounds/773736/) | 1.691, 3.301, 4.189, 4.858, 5.710, 6.363, 25.555, 29.426, 27.386, 35.490 |
| 굳은 눈 | eZZin · [Walking in cold snow](https://freesound.org/people/eZZin/sounds/683920/) | 0.826, 1.486, 1.979, 2.675, 3.288, 4.349, 5.105, 5.728, 6.317, 7.014 |
| 굳은 눈 위의 얇은 겉눈 | SoundsLikeYukon · [Lone person walking on packed snow](https://freesound.org/people/SoundsLikeYukon/sounds/720417/) | 2.047, 2.624, 3.180, 3.744, 4.357, 4.894, 5.502, 10.020, 10.511, 11.074 |

각 구간의 저음과 높은 잡음을 줄이고 앞뒤에 페이드를 넣었습니다. 뒤의 열 걸음은 굳은 눈에 겉눈이 부서지는 소리를 약하게 섞었습니다. 설산의 길이나 방금 남긴 발자국을 밟으면 굳은 눈이 들립니다. 눈이 내려 자국이 메워지면 새 눈 소리로 돌아옵니다. 지면별로 최근 세 번 쓴 구간을 피합니다.

게임 안에서는 새 눈을 밟을 때 녹음에 겹쳐 든 저음을 더 줄이고, 뒤꿈치에 눌린 눈이 흩어지는 소리를 짧게 더합니다. 단단한 길과 이미 밟은 자리에서는 표면이 부서지는 소리를 더 오래 남깁니다. 걷거나 달릴 때의 재생 속도에 맞춰 뒷소리도 함께 짧아집니다.

## 본부에 놓인 빈 잔

엔딩 뒤 본부에 놓인 빈 잔을 내려다보고 E 또는 화면의 상호작용 버튼을 누르면 짧은 기억을 다시 볼 수 있습니다. 웃음은 [hsmith1986의 deep laugh chuckle](https://freesound.org/people/hsmith1986/sounds/458101/)과 [jodybruchon의 Voices · male laughter · mild chuckles](https://freesound.org/people/jodybruchon/sounds/459455/)을 사용했습니다. 두 녹음 모두 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)입니다. 앞뒤 무음과 바닥 잡음을 걷고 소리 크기와 방향을 조정했습니다. 1인칭판에 24 kHz 모노 μ-law로 포함해 오프라인에서도 재생합니다.

[RealSquink의 Coffee Pour and Stir](https://freesound.org/people/RealSquink/sounds/788304/)는 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)으로 공개되어 있습니다. 작가가 공유한 미리 듣기에서 약 0.150~1.224초와 3.243~4.345초를 골라 167밀리초씩 겹쳐 이었습니다. 잔이 차오르는 두 부분을 이어 원래 높이와 속도를 살렸습니다. 저역과 고역을 조금씩 걷어 내고 급한 음량 변화를 다듬어 24kHz 모노 μ-law로 저장했습니다.

## 솔바람 숲에서 들리는 새끼 울음

`solbaram/whimpers.wav`는 [YUXUANZHAO의 Whinning.wav](https://freesound.org/people/YUXUANZHAO/sounds/625282/)에서 7.102초와 7.932초부터 각각 0.750초, 0.481초를, [noellenichols의 Whining Puppy (Shih Tzu)](https://freesound.org/people/noellenichols/sounds/174746/)에서 8.588초와 11.026초부터 각각 0.764초, 0.778초를 이어서 담았습니다. 두 강아지 녹음은 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)입니다. 공개 미리 듣기의 들숨과 낑낑거림 네 곳을 골라 앞뒤를 다듬고 저역과 고역을 줄였습니다. 재생 속도는 각각 91%, 101.6%, 95%, 89.4%이며 24kHz 모노 μ-law로 저장합니다. 장면 안의 머리 방향과 거리에 따라 울음 위치가 달라집니다.

## 물가에서 멈춰 들을 때

추적 중 물장구와 여울강 수달 그림의 물소리도 위 녹음에서 가져옵니다. 첫 소리에 이어 0.4~0.6초 뒤에 작게 한 번 더 물을 가릅니다. 장화 발걸음의 재생 순서는 바뀌지 않습니다. 황금 습지에서 청둥오리가 두 음에 대답할 때는 방향을 알려 주는 물장구를 잠시 쉽니다.
