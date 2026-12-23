import {bag,belt,pack,shoulderBag,collar,ink,hide,seam,oak,gold,light,linen,paper,iron,steel,rope,rust} from './clothes.mjs';

export function woodlands(b,i,p){
 const {cloth,shade,edge}=p;
 switch(i){
   case 18: // 가을 · 단풍잎 브로치와 끝이 뾰족한 짧은 망토
    b.b(-9,13,-6,9,27,7,'4f6240',2);
    belt(b,16);bag(b,4,13,7,6,6,'804323',oak);
    for(let j=0;j<5;j++){
      const w=5+j*2;
      b.b(-w,29-j*2,-8,w,32-j,8,cloth,3)
       .b(-w,29-j*2,-8,w,30-j*2,8,edge,3)
    }
    for(let j=0;j<6;j++)b.b(-11+2*j,20-j,-6,-8+2*j,25-j,9,cloth,1)
      .b(-11+2*j,20-j,8,-8+2*j,21-j,9,edge);
    collar(b,'92281d','ec5828');
    b.b(-3,25,8,2,29,11,rust,1).b(-3,21,8,0,26,10,'9c281a')
     .b(-1,22,9,2,26,11,'c4431e')
     .ink(-9,27,8,['..r..','r.rrr','.rrr.','rrgrr','..g..'],{r:'b5311e',g:gold});
    break;
   case 19: // 혜진 · 허리를 잡은 코트와 표본 압착판
    b.b(-10,11,-7,10,18,7,cloth,3).b(-10,11,-7,10,12,7,shade,3)
     .b(-4,22,6,4,32,8,paper).b(-1,21,7,1,31,9,linen);
    for(const side of [-1,1]){
      const x=side<0?-8:3;
      b.b(x,25,4,x+5,31,9,shade,1).b(x+1,26,8,x+4,28,10,edge);
      for(let j=0;j<4;j++){
        const u=side*(5-j);
        b.b(u-1,28-j*2,6,u+2,30-j*2,9,cloth)
      }
    }
    b.b(-5,12,6,5,22,8,cloth);
    belt(b,18,8,'542c24');
    for(const x of [-4,3])for(const y of [13,16,21,24])b.at(x,y,8,gold);
    b.b(-10,12,-8,10,28,-6,hide).b(-9,12,-10,9,28,-8,linen)
     .b(-10,12,-12,10,28,-10,oak).b(-11,19,-13,11,21,-6,hide)
     .b(-8,28,-10,-3,31,-8,'80883a').b(4,27,-10,6,31,-8,rust);
    bag(b,-10,14,6,5,6);break;
   case 20: // 종달 · 접어 올린 벌망, 벌 문양과 훈연기
    b.b(-10,13,-7,10,29,8,cloth,3).b(-9,14,-7,9,16,9,shade,2)
     .b(-1,16,7,1,26,9,shade).b(-11,26,-9,11,32,8,edge,3)
     .b(-10,24,-8,10,27,10,shade,2).b(-8,25,-7,8,28,10,paper,1);
    for(let x=-7;x<9;x+=3)b.b(x,25,9,x+1,27,10,linen);
    b.ink(1,24,9,['ww..ww','wwkkww','.yyyy.','..kk..','..yy..'],{w:paper,k:ink,y:gold});
    b.b(-9,12,6,-4,19,11,iron,1).b(-9,14,6,-4,18,11,steel,1)
     .b(-8,19,7,-5,21,10,iron,1).b(-9,20,8,-6,22,10,steel);
    b.b(4,15,7,9,18,9,hide).b(6,16,8,8,21,9,oak);break;
   case 21: // 범수 · 세운 옷깃, 빗물받이와 탄띠
    b.b(-10,10,-8,10,24,7,shade,3).b(-9,10,-7,9,12,7,cloth,2)
     .b(-11,22,-8,11,31,8,cloth,3).b(-11,22,-8,11,23,8,edge,3)
     .b(-10,30,-8,10,35,5,shade,2);
    for(const x of [-10,6])b.b(x,28,3,x+4,35,8,cloth,1).b(x,32,3,x+4,33,8,edge);
    belt(b,15,9,'342921');bag(b,-9,11,7,6,6,'46301f',hide);
    b.b(-6,27,7,6,31,10,'e04f23',2).b(-2,23,7,3,28,10,'b43418',1)
     .b(-3,24,9,0,27,11,'f16b21');
    for(let j=0;j<8;j++){
      const x=7-2*j,y=25-j;
      b.b(x-1,y-2,7,x+2,y+2,10,hide);
      if(j<4||j>5)b.b(x,y-1,9,x+1,y+1,11,oak).at(x,y+1,10,gold)
    }
    break;
   case 22: // 미루 · 검은 터틀넥과 송신기 조끼
    b.b(-7,15,6,7,31,7,'2e2935').b(-7,28,-6,7,32,7,'272330',2);
    for(const x of [-9,4]){
      b.b(x,14,-6,x+5,29,8,cloth,1).b(x,14,5,x+5,16,8,shade)
       .b(x+1,20,7,x+3,30,9,ink).b(x+1,24,8,x+3,25,10,steel)
    }
    shoulderBag(b,-1,12,ink,'48404a');pack(b,8,14,'393138','542635');
    b.b(-9,24,7,-4,30,10,iron,1).b(-8,25,9,-5,29,11,ink).at(-7,28,11,'7caa75')
     .b(-9,29,6,-8,36,8,ink).b(3,20,7,8,24,9,shade).b(4,21,9,7,23,10,linen);
    break;
   case 23: // 선화 · 사선으로 여민 옷, 채집 앞치마와 약초 광주리
    b.b(-9,13,-6,9,22,7,shade,2).b(-7,10,6,7,22,8,'527777',1)
     .b(-7,11,7,7,12,9,linen).b(-7,18,7,7,19,9,'efbc76');
    for(let k=0;k<7;k++){
      const x=-6+k;
      b.b(x-1,29-k,6,x+2,32-k,8,paper).b(4-k,29-k,6,7-k,32-k,9,linen)
    }
    b.b(-8,19,-7,8,22,9,hide,2).b(-6,14,7,1,17,9,'34565a')
     .b(3,16,8,6,22,10,rope);
    for(const x of [-8,6])b.b(x,23,5,x+2,32,9,rope).b(x,30,-9,x+2,32,5,rope);
    b.b(-12,16,-15,12,28,-6,oak,3).b(-13,26,-16,13,29,-6,hide,3);
    for(const y of [17,20,23,26])b.b(-12,y,-15,12,y+1,-6,rope,2);
    for(const x of [-11,-9,-6,0,3,8,10]){
      const y=34+Math.abs(x%5);
      b.b(x,28,-13,x+1,y,-12,'5c692f').b(x-1,y-4,-14,x+2,y-1,-11,'83a34e',1)
       .b(x-1,y,-14,x+2,y+2,-11,x%2?gold:paper,1)
    }
    break
 }
}
