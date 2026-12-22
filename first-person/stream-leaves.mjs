import {group,vox,V} from '../art/hunter/voxel.mjs';
import {sin,cos,abs,min,max,round,smooth} from './land.mjs';

// Shorter stems are pinched closer to the blade. Both hand and mesh
// use the same tip, in 5 mm voxels, even while the hand turns.
const stem=short=>short?15:21;
function maple(root,short=false){
 const b=vox(root,'내 단풍잎',0,0,0,.005);
 const arms=[[0,17,4.31],[.754,17,3.89],[1.584,14,3.617],[2.197,10,2.49]];
 for(let z=-17;z<=12;z++)for(let x=-16;x<=16;x++){
    let vein=false,inLeaf=false,edge=false,h=0,depth=0;
    for(let i=0;i<4;i++){
       const a=arms[i][0],len=arms[i][1],ax=abs(x);
       const reach=ax*sin(a)-(z-3)*cos(a),offset=ax*cos(a)+(z-3)*sin(a);
       const w=(1-reach/len),teeth=(round(reach*.817)+i)%3===1?.934:0;
       const width=arms[i][2]*min(1.18,1.55*w+.04)+teeth;
       if(reach<-.75||reach>len||abs(offset)>width)continue;
       if(abs(offset)<.552&&reach<len-2)vein=true;
       h=max(h,Math.floor(max(0,reach-6)/7.1));
       inLeaf=true;depth=max(depth,reach/len);
       if(abs(offset)>width-.835)edge=true
    }
    if(!inLeaf)continue;
    const k=sin(x*1.23+z*.293)+.46*cos(z-x*.923);
    const color=vein?'ffbb58':depth>.84?'ffd15c':edge?'ffa437':k>.85?'fc7c24':k<-.69?'b72d17':z>5?'9d2518':'ea491b';
    b.at(x,h,z,color);
    if(h||z===3)b.at(x,h-1,z,'a9321d')
 }
 const tip=stem(short);
 b.b(0,0,2,1,1,tip+1,'ef8c32').b(0,-1,11,1,0,tip+1,'9f4e1f');
 b.at(0,0,tip,'ffda83');
 return b.build()
}
function willow(root){
 const b=vox(root,'도윤의 버들잎',0,0,0,.005);
 for(let z=-21;z<=14;z++){
   const t=(z+21)/35,x=round(2.57*sin(t*3.14159)-2*(1-t));
   const w=round((t<.5?8.3*t:7.6*(1-t))+.49+.414*sin(z*1.68));
   for(let j=-w;j<=w;j++){
      const edge=abs(j)>.9*w;
      const c=j===0?'fff19c':edge?'dfe86d':j<0?'b1c647':(z-j)%4?'7b9b2e':'a8b944';
      b.at(x+j,0,z,c);
      if(z< -12||j< -1&&j===-w)b.at(x+j,1,z,j===0?'fff0a3':edge?'ebec82':'c7ca57')
   }
 }
 b.b(0,0,14,1,1,22,'eccc5b').at(0,0,21,'f8ef83');
 return b.build()
}

// Right and left hand share a palm coordinate frame. Local +Z follows
// the forearm, with the thumb on the inside and the knuckles on top.
export function pinchingHand(root,side){
 const hand=group(root,side>0?'단풍잎을 쥔 오른손':'버들잎을 쥔 왼손');
 hand.scale.x=side;
 const dark='351d1c',hide='69352a',stitch='e0a968',welt='9b5337',skin='e79757',shade='a95839',top='ffc784';
 const palm=vox(hand,'손등과 웃옷',0,0,0,.004);
 palm.b(-6,-9,11,15,2,34,dark,2).b(-6,-8,12,15,3,32,hide,3)
     .b(-5,2,14,14,4,28,welt,2).b(-4,3,16,12,5,26,'86412a',2)
     .b(-8,-9,29,15,4,35,dark,2).b(-8,3,30,14,5,34,'552822')
     .b(-7,4,30,-3,6,34,'c99246').b(-6,5,31,-2,6,33,'f3c673')
     .b(-8,-12,33,17,6,40,'482321',4).b(-9,-14,38,17,7,45,'7d3720',3);
 for(let i=0;i<8;i++)palm.at(-4+2*i,4,27,stitch);
 for(let i=0;i<11;i++){
   const y=-15+round(1.243*i),x=-11+round(i*1.66),z=42+i*7,w=29+min(i,5);
   palm.b(x,y,z,x+w,y+23,z+9,i===0?'f99c25':i%4===3?'a44c21':i<5?'db6c1d':'bf5817',4);
   palm.b(x+5,y+19,z+3,x+13,y+24,z+7,i<6?'fb9126':'e57422')
 }
 palm.build();
 const digits=[];
 for(let i=0;i<4;i++){
    const digit=group(hand,'장갑 손가락 '+i,i*.0205+(i?.008:.003),-.012,.06+.005*i);
    const long=[10,11,11,9][i];
    vox(digit,'손가락 마디',0,0,0,.004)
      .b(-3,-3,-long,2,3,2,dark,1).b(-3,-2,-long,2,3,1,hide,1)
      .b(-3,2,2-long,2,4,1,welt,1).b(-3,2,-long,2,3,2-long,stitch).build();
    const tip=group(digit,'손끝',0,0,-.004*long);
    vox(tip,'잎을 받친 손끝',0,0,0,.0036)
      .b(-3,-2,-7,3,3,2,shade,1).b(-3,-1,-7,3,3,1,skin,1)
      .b(-2,2,-6,2,4,-1,top,1).b(-2,1,-7,2,3,-5,'edab71').build();
    digits.push([digit,tip])
 }
 const thumb=group(hand,'줄기를 누른 엄지',-.026,.013,.059);
 vox(thumb,'엄지 밑동',0,0,0,.004)
   .b(-4,-4,-8,3,3,4,hide,2).b(-4,-2,-7,3,4,4,welt,2)
   .b(-3,-3,-8,3,4,-6,dark,1).build();
 const pad=group(thumb,'엄지 끝',0,0,-.029);
 vox(pad,'엄지손톱',0,0,0,.0037)
    .b(-3,-3,-10,4,3,2,shade,2).b(-3,-2,-10,4,3,1,skin,1)
    .b(-2,2,-9,3,4,-3,top,1).b(-1,3,-8,3,4,-5,'ffdaa1',1).build();
 return {hand,open(f,grip){
   thumb.rotation.set(-.012+.342*f,-.369+.752*f,-.018);
   pad.rotation.set(.013+.29*f,-.18+.148*f,0);
   for(let i=0;i<4;i++){
     const [digit,tip]=digits[i];
     const spread=smooth(i*.087,.724+i*.072,f);
     digit.rotation.set(i===0?-.063-.39*spread:-.262-.127*i+.275*spread,
       (.017*i+.018)+(.31-.173*i)*spread-.012*grip,0);
     tip.rotation.x=i===0?.085-.108*spread:-.719+.547*spread
   }
 }}
}
export function streamLeaves(root,side,short=false){
 const pinch=V(0,.002,stem(side>0&&short)*.005+.001);
 const leaf=side>0?maple(root,short):willow(root);
 const arm=pinchingHand(root,side);
 return {leaf,arm:arm.hand,hold(open,withdraw,turn,t){
   const o=arm.hand;
   o.visible=withdraw<.998;
   if(!o.visible)return;
   o.position.copy(pinch).applyQuaternion(leaf.quaternion).add(leaf.position);
   o.position.x+=withdraw*.566*sin(turn+.68*side);
   o.position.z+=withdraw*.566*cos(turn+.68*side);
   o.position.y+=.146*sin(withdraw*2.1)+.063*withdraw;
   o.rotation.set(-.079-.241*withdraw+.016*sin(t*2),turn+side*(.34+.29*withdraw),side*(.406-.273*open+.031*sin(t*1.67)),'YXZ');
   arm.open(open,sin(t*1.73))
 }}
}

export {willow,maple};
