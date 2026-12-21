import {sin,cos,rng} from './land.mjs';

// Enamel lunch boxes with dark rolled rims, one red and one green. Use
// the same silhouette for the pair by the cold fire on the way home.
export function messTin(ctx,parent,mine,rice=true){
 const b=ctx.brush(parent,mine?'붉은 반합':'도윤의 초록 반합');
 const edge=mine?0x773721:0x274336,ink=mine?0xa0402b:0x426e54;
 const shine=mine?0xde6237:0x7aa175;
 const food=0xe6c999,ivory=0xffedc7;
 const strip=(y,h,w,d,corner,c)=>{
   b.box(0,y,0,w-2*corner,h,d,c);
   b.box(0,y+.0003,0,w-.82*corner,h+.0003,d-corner,c);
   b.box(0,y+.0006,0,w,h+.0001,d-2*corner,c)
 };
 strip(0,.014,.251,.203,.028,edge);
 strip(.012,.049,.259,.211,.027,ink);
 strip(.021,.013,.264,.215,.024,shine);
 strip(.061,.016,.268,.22,.028,edge);
 strip(.076,.007,.265,.217,.03,ivory);
 strip(.083,.002,.242,.196,.023,rice?food:0xaea381);
 for(const side of [-1,1]){
    b.box(.136*side,.043,0,.014,.023,.056,0x807462);
    b.box(.145*side,.06,0,.017,.012,.037,0xe5c78b);
    b.box(0,.041,.108*side,.052,.019,.004,0xdcb675);
    for(let j=0;j<2;j++)b.box(-.012+.018*j,.044,.111*side,.006,.014,.004,edge)
 }
 if(rice){
   const r=rng(mine?123:898);
   for(let i=-6;i<=6;i++)for(let j=-5;j<=5;j++){
     if(Math.abs(i)+Math.abs(j)>10)continue;
     const x=i*.0165+.003*r(),z=j*.0162-.001;
     const kind=r(),h=.007+.007*r()+.009*cos(x*13.56)*cos(z*14.4);
     b.box(x,.084,z,.017+.004*r(),h,.017+.002*r(),kind<.3?food:kind<.95?ivory:0xfff8d6)
   }
   for(let i=0;i<3;i++){
     b.box(-.083-.006*i,.109,-.034+i*.037,.046,.021,.027,i===2?0xe8ad37:0xffc54d);
     b.box(-.089-.006*i,.129,-.033+i*.037,.019,.003,.021,0xfddc72)
   }
   for(let j=0;j<6;j++){
     const a=j*.417;
     b.box(.07+.018*cos(a),.103+.001*j,.061-.009*j,.041-.003*j,.009,.031,j%2?0x597733:0x819335)
   }
 }
 return b.finish()
}

export function serving(ctx,parent,side){
 const b=ctx.brush(parent,'불에 구운 고기 '+(side===1?'오른쪽':'왼쪽'));
 for(let i=-3;i<4;i++){
    const w=(Math.abs(i)===3?.044:Math.abs(i)===2?.053:.061);
    const h=.024+.012*cos(i*.43);
    const u=(w/2-.032)*side,z=i*.014;
    b.box(u,0,z,w,h,.015,i%3?0xb0502c:0x873419);
    b.box(u,h,z,w-.001,.006,.015,i%3?0xcf6931:0x9a3f21);
    b.box(.024*side,.005,z,.009,h-.003,.015,0xeea559);
    if(i%3===0)b.box(.021*side,.009,z,.014,h,.016,0xf9bc62)
 }
 for(let i=0;i<5;i++){
   b.box(.017*sin(i*5.7),.034,-.031+i*.015,.009,.006,.007,i%2?0xf7b65c:0x6b361e)
 }
 return b.finish()
}

export function bench(ctx,parent){
 const top=ctx.brush(parent,'나무 궤짝 위의 소반');
 for(let j=0;j<6;j++){
   const z=.45+j*.119;
   top.box(-.029,.512,z,1.104,.037,.117,[0x975028,0x87522c,0xb1673a,0x96522a,0x9f5c33,0xb77542][j]);
   for(let i=0;i<3;i++){
     const x=.41*sin(i*1.87+j*3.88);
     top.box(x,.5494,z+.017*i-.031,.174,.001,.006,0x663c23)
   }
   for(const x of [-.482,.403])top.box(x,.5498,z,.012,.004,.012,0x48403a)
 }
 for(const side of [-1,1]){
   top.box(-.038+side*.438,.453,.746,.071,.059,.701,0x6f4026);
   for(const z of [.456,1.047]){
     const x=-.038+side*.438;
     top.box(x,-.223,z,.059,.678,.059,0x733f29);
     top.box(x,.316,z,.068,.056,.065,0x3e322a)
   }
   top.box(-.029,.467,.748+.327*side,1.041,.046,.032,0x86502b)
 }
 // Cloth below the hunter's lunch. A frayed hand-stitched stripe links
 // this very ordinary meal back to the patched wall of the tent.
 for(let i=0;i<13;i++){
   top.box(-.167+i*.035,.551,.926,.035,.003,.333,i%2?0xbfa173:0xb39567);
   for(const z of [.798,1.06])top.box(-.166+i*.035,.554,z,.022,.002,.009,0x9a3b26);
   top.box(-.171+i*.035,.542,1.096,.021,.012,.015,0xd4b27b)
 }
 return top.finish()
}
