# 옷에 스치는 풀과 가지

`foliage.wav`는 아래 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) 녹음의 공개 미리듣기에서 각 0.6초를 잘라 묶었습니다. 시간은 미리듣기 시작부터 초 단위로 셉니다. 칸 번호는 0부터 시작합니다.

| 칸 | 쓰임 | 녹음자와 원작 | 시작 시점 |
| --- | --- | --- | --- |
| 0~5 | 긴 풀 | Wigglesworth · [Rustling grass](https://freesound.org/people/Wigglesworth/sounds/767220/) | 1.5, 2.3, 8.7, 11.6, 10.1, 16.6 |
| 6, 8, 11 | 물가 풀과 덤불 | alegemaate · [Rustling Grass](https://freesound.org/people/alegemaate/sounds/364712/) | 0.5, 3.7, 4.88 |
| 7 | 갈대 | Wigglesworth · [Rustling grass](https://freesound.org/people/Wigglesworth/sounds/767220/) | 15.3 |
| 9 | 마른 가지 | \_sinny\_ · [dry bush 04](https://freesound.org/people/_sinny_/sounds/825425/) | 0.04 |
| 10 | 덤불 | Joshua_van_Zyl · [VEGEMisc-Ext.\_Bush Rustle\_JvZ\_OwSFX](https://freesound.org/people/Joshua_van_Zyl/sounds/764900/) | 1.947 |

121Hz 아래의 진동과 9.6kHz 위의 고음을 줄이고, 각 구간의 시작과 끝을 부드럽게 다듬었습니다. 단일 실행 파일에 24kHz 모노 G.711 μ-law 형식으로 담았습니다.

지형을 그릴 때 정해진 풀의 위치와 높이로 접촉을 판정합니다. 몸이 지나가는 방향과 귀를 돌린 방향을 따로 계산합니다. 다리를 건너거나, 제자리에서 시점만 돌리거나, 야영지에서 시간을 보낼 때는 새 소리가 나지 않습니다. 추적할 때는 소리를 낮추고, 젖은 잎에서는 고음을 한 번 더 줄입니다.
