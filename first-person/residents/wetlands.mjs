import {bag,belt,pack,collar,ink,hide,seam,oak,gold,light,linen,paper,steel,rope,rust} from './clothes.mjs';

export function wetlands(b,i,p){
 const {cloth,edge,shade}=p;
 switch(i){
   case 0: // 수진 · 나루 관리복, 삼각 스카프와 황동 견장
    b.b(-9,14,-6,9,20,7,cloth,2).b(-8,15,-6,8,16,7,edge,1)
     .b(-1,17,6,1,29,8,shade);
    belt(b,17);
    for(const x of [-9,4]){
      b.b(x,29,-4,x+5,32,5,shade,1).b(x+1,31,0,x+4,32,5,gold)
       .b(x+1,22,6,x+5,26,8,shade).b(x+1,25,6,x+5,27,9,edge).at(x+2,25,9,light)
    }
    b.b(-7,30,-6,7,33,7,'886127',2);
    for(let j=0;j<5;j++){
      b.b(-7+j,30-j,5,-4+j,32-j,8,light).b(4-j,30-j,5,7-j,32-j,8,gold)
    }
    b.b(-2,25,7,2,28,10,'cf6b20',1).b(-2,22,7,0,26,9,gold).at(0,20,8,light);
    bag(b,-11,13,5,5,6);break;
   case 1: // 윤호 · 접어 올린 셔츠와 관찰 조끼, 목에 건 쌍안경
    b.b(-8,14,-5,8,31,7,linen,1).b(-3,17,6,3,28,8,paper);
    belt(b,15);
    for(const x of [-9,3]){
      b.b(x,18,-6,x+6,31,8,cloth,2).b(x+1,19,7,x+6,23,9,shade,1)
       .b(x+1,22,8,x+5,23,10,edge).b(x+1,29,-5,x+5,32,5,cloth);
    }
    b.b(-5,28,7,-1,32,9,paper,1).b(1,28,7,5,32,9,paper,1);
    for(const x of [-5,4])b.b(x,25,8,x+1,32,9,hide);
    for(const x of [-5,1]){
      b.b(x,21,8,x+4,26,12,'25303b',1).b(x,21,8,x+4,23,13,'415662',1)
       .b(x+1,25,9,x+3,27,11,ink).b(x+1,21,12,x+3,22,13,'8cb9b2')
    }
    b.b(-2,24,9,2,25,11,steel).b(-8,26,7,-6,29,9,linen).at(-7,27,9,rust);
    pack(b,7,12,hide,oak);break;
   case 2: // 보리 · 남색 줄무늬와 높은 턱받이, 나룻줄
    b.b(-9,18,-6,9,30,7,'29364b',2);
    for(const y of [21,25,29])b.b(-9,y,-6,9,y+2,7,paper,2);
    b.b(-9,13,-6,9,21,8,'294456',2).b(-6,19,6,6,25,9,'396477',1)
     .b(-5,21,8,5,23,10,'527685').b(-5,19,8,5,21,10,'244056');
    for(const x of [-7,4])b.b(x,22,6,x+3,32,8,hide).b(x,29,-6,x+3,32,7,hide)
     .b(x,23,8,x+3,26,10,gold).at(x+1,24,9,ink);
    b.b(-10,14,3,-6,23,7,oak,1);
    for(const x of [-10,-8])b.b(x,12,6,x+1,21,8,rope).b(x,11,5,x+2,13,7,linen);
    b.b(-9,15,6,-6,17,9,hide).b(4,14,7,7,17,9,steel);break;
   case 3: // 해성 · 뒤가 긴 방수 우비와 호루라기
    b.b(-9,11,-7,9,26,8,cloth,2).b(-10,9,-8,10,14,4,cloth,2)
     .b(-10,10,-8,10,11,4,shade,2).b(-9,11,7,9,12,8,edge)
     .b(0,12,7,2,31,9,shade).b(1,14,8,4,28,9,edge);
    for(const y of [14,18,22,26])b.at(2,y,9,ink);
    for(const x of [-8,4])b.b(x,15,7,x+5,17,9,shade).b(x,16,8,x+5,18,10,edge);
    b.b(-10,26,-7,10,32,8,cloth,3).b(-9,30,-9,9,34,4,edge,3);
    collar(b,'9a291e','ec7541');
    b.b(-5,23,8,-2,30,10,rust).b(-4,22,9,-1,27,11,'e1542b')
     .b(5,23,7,6,30,9,hide).b(4,22,8,7,25,10,steel).at(5,23,10,ink);break;
   case 4: // 여울 · 자주색 실험복, 교차 끈과 물 표본 주머니
    b.b(-9,12,-7,9,23,7,cloth,2).b(-4,14,6,4,31,8,paper)
     .b(-4,14,6,4,22,8,'695152');
    for(const side of [-1,1])for(let k=0;k<4;k++){
      const x=side*(6-k);
      b.b(x-1,29-k*2,6,x+2,32-k*2,9,edge)
    }
    for(let j=0;j<15;j++)b.b(-8+j,30-j,7,-6+j,32-j,9,hide);
    bag(b,2,12,8,8,8,'8d5130',oak);
    b.b(-8,26,7,-5,28,9,gold).at(-7,27,9,light);
    for(const x of [-8,-5])b.b(x,16,6,x+2,20,9,'468783').b(x,20,7,x+2,21,9,linen);
    break;
   case 5: // 복만 · 도톰한 목폴라와 그물의 코르크 찌
    b.b(-9,17,-7,9,30,8,cloth,2).b(-9,11,-6,9,20,8,'394846',2);
    for(let x=-7;x<8;x+=3)b.b(x,21,7,x+1,30,9,'7d6961');
    collar(b,'534347','aa8b70');
    for(const x of [-7,5])b.b(x,18,6,x+2,30,9,'273d39').b(x,18,8,x+2,21,10,linen);
    for(let k=0;k<6;k++){
      const y=27-Math.floor(k*1.13),x=-9+k*3;
      b.b(x,y,8,x+4,y+1,10,rope).b(x,y-1,8,x+2,y+2,11,k%2?'c78447':'e3af68',1)
    }
    b.b(-7,14,7,6,18,9,'52635a',1).b(-7,17,8,6,18,10,'8b9074');break
 }
}
