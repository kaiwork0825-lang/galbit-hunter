import {bag,belt,pack,collar,shoulderBag,ink,hide,seam,oak,gold,light,linen,paper,iron,steel,rope,rust} from './clothes.mjs';

export function highlands(b,i,p){
 const {cloth,shade,edge}=p;
 switch(i){
   case 6: // 도하 · 수피 채집 가방과 숲지기의 짧은 덧저고리
    b.b(-6,16,6,6,31,8,'c17a26').b(-2,21,7,3,30,9,'d6942a');
    for(const x of [-9,4])b.b(x,20,-6,x+5,30,8,cloth,1)
     .b(x,20,7,x+5,21,9,shade).b(x+1,26,6,x+4,28,9,edge);
    belt(b,16);
    shoulderBag(b,-1,12,'693c27','93532f');
    b.b(-10,27,-7,10,31,6,cloth,3).b(-8,29,-8,8,33,6,shade,2)
     .b(-5,27,7,5,31,9,'f4a72c',1).b(-2,26,8,3,28,10,light)
     .b(-8,25,7,-5,27,9,'727835').at(-7,27,8,'93a748');
    b.b(-8,20,-12,8,26,-6,'74673a',2);
    for(const x of [-6,4])b.b(x,20,-13,x+2,26,-11,hide);
    break;
   case 7: // 재인 · 진료복과 청진기
    b.b(-9,12,-6,9,25,7,cloth,2).b(-1,13,6,1,28,8,shade)
     .b(-5,27,6,5,32,8,'d5dfc4').b(-3,25,6,3,28,8,'9cc2ad');
    for(const x of [-6,3]){
      b.b(x,26,7,x+3,32,9,edge).b(x,30,-5,x+3,32,7,edge);
      b.b(x+1,22,8,x+2,32,10,ink).b(x+1,22,9,x+2,25,10,steel)
    }
    b.b(-5,21,8,-2,23,10,iron).b(-3,20,8,0,22,10,steel)
     .b(-2,21,8,1,23,10,iron).b(0,22,8,1,26,10,steel)
     .b(3,19,8,6,23,11,iron,1).b(3,20,10,6,22,12,'c7ceba');
    b.b(-8,16,6,-2,20,8,shade).b(-7,17,8,-3,19,9,paper).at(-6,18,9,rust);
    bag(b,3,12,7,7,6,'85472c',seam);
    b.b(4,13,9,9,16,10,paper).b(6,13,10,7,16,11,rust).b(5,14,10,8,15,11,rust);break;
   case 8: // 한솔 · 체크 셔츠, 가죽 멜빵과 도끼집
    b.b(-9,15,-7,9,31,8,(x,y,z)=>{
      const dark=(z<=-5||z>=5?x+12:z+10)%6<2,cross=y%6<2;
      return dark&&cross?ink:dark||cross?'7e3c20':edge
    },2);
    b.b(-2,18,7,1,30,9,'82411e').b(-7,24,7,-3,25,9,hide);
    for(const y of [20,23,26])b.at(0,y,9,light);
    for(const x of [-7,5]){
      b.b(x,16,7,x+2,32,9,hide).b(x,29,-7,x+2,32,7,hide)
       .b(x-1,20,8,x+3,23,10,gold).b(x,21,9,x+2,22,10,hide)
    }
    belt(b,15,9,'512a20');bag(b,-10,12,7,6,6);
    b.b(7,13,5,10,21,8,hide).b(7,8,6,9,19,8,oak)
     .b(6,16,6,12,20,9,iron,1).b(9,14,6,13,19,9,seam,1).at(10,16,9,gold);break;
   case 9: // 은경 · 어깨 망토와 등반 안전벨트
    b.b(-9,13,-6,9,22,6,shade,1).b(-9,20,-8,9,32,6,cloth,3)
     .b(-11,25,-8,11,31,8,shade,4).b(-12,24,-7,12,29,7,cloth,3)
     .b(-12,24,-7,12,25,7,edge,3);
    collar(b,shade,cloth);
    b.b(-4,26,6,4,30,10,gold,2).b(-2,23,8,1,27,10,light).b(1,25,8,4,28,10,'df7629');
    for(const side of [-1,1])for(let k=0;k<6;k++){
      const x=side*(k+1);
      b.b(x-1,15-k,5,x+1,18-k,8,ink).b(x-1,17+k,6,x+2,20+k,8,hide)
    }
    belt(b,15,9,ink);
    for(const x of [-8,-6,-4])b.b(x,14,8,x+1,21,10,rope);
    b.b(-8,13,8,-3,15,10,linen).b(-8,19,8,-3,21,10,linen)
     .b(-7,16,8,-4,18,11,hide).b(4,17,7,8,19,10,hide)
     .ink(4,18,10,['.aa.','aa.a','a..b','a..b','a..a','aaaa'],{a:steel,b:gold});
    pack(b,7,16,'602537','b24249');break;
   case 10: // 산호 · 지질 망치와 회색 모직 재킷
    b.b(-7,18,6,7,31,7,'483840').b(-3,27,7,3,31,9,paper)
     .b(-1,25,8,1,30,9,hide).b(-1,21,7,1,26,9,'834834');
    for(const side of [-1,1]){
      const x=side<0?-9:3;
      b.b(x,12,-6,x+6,30,8,cloth,1).b(x+1,16,7,x+5,17,9,shade);
      for(let k=0;k<4;k++){
        const a=side*(6-k);
        b.b(a-1,29-2*k,7,a+2,32-2*k,9,edge)
      }
    }
    b.b(1,14,5,3,24,8,cloth);
    for(const y of [16,19,22])b.at(2,y,8,gold);
    b.b(-10,11,6,-8,21,8,oak).b(-12,19,6,-5,22,9,iron)
     .b(-12,18,6,-10,22,9,steel).b(-10,14,5,-7,17,9,hide);
    bag(b,3,12,7,7,6,hide,'986448');break;
   case 11: // 바우 · 목이 높은 니트와 허리 앞치마, 행주와 열쇠
    b.b(-9,14,-7,9,31,8,cloth,3);collar(b,cloth,edge);
    for(let k=-7;k<=7;k+=3)b.b(k,21,7,k+1,29,9,'83833d').b(k,29,7,k+1,32,9,shade);
    b.b(-8,10,5,8,20,9,'804226',2).b(-9,18,-6,9,20,10,hide,2)
     .b(-6,13,8,0,17,10,'ac6536').b(-6,16,9,0,17,11,oak)
     .b(3,10,9,8,20,11,linen).b(4,9,10,7,19,12,paper)
     .b(3,11,10,8,12,12,rust);
    b.b(-7,16,9,-4,19,11,gold,1).b(-6,13,10,-5,18,12,light).at(-5,13,11,gold);break
 }
}
