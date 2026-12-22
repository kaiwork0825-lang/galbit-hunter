import {group,vox} from '../../art/hunter/voxel.mjs';
import {sin,cos,smooth,mix,max} from '../land.mjs';

// The origin is the fold of fur above the shoulders. Nothing hangs
// from the jaw until the tips have reached that point in the world.
export function cub(parent){
 const root=group(parent,'가문비 밑의 새끼'),body=group(root,'어깨와 엉덩이'),skull=group(body,'어린 머리',0,-4,6);
 const unit=.0184;
 const coal='292532',shade='433640',ear='745e58',mantle='77645b',fur='9b856b',tan='d6b480',milk='f6db9b';
 root.scale.setScalar(unit);
 const coat=vox(body,'다 자라지 않은 등털');
 coat.b(-4,-11,-11,4,-2,4,mantle,1).b(-4,-9,-13,4,-3,-4,ear,1)
   .b(-3,-7,-14,3,-4,0,shade,1).b(-4,-8,-5,4,-2,5,fur,2)
   .b(-4,-10,1,4,-7,5,tan,1).b(-3,-9,3,3,-5,6,milk,1)
   .b(-3,-4,-11,3,-1,1,shade,1).b(-2,-3,-8,2,-1,2,ear,2)
   .b(-2,-3,-2,2,1,2,mantle).b(-1,-2,-1,1,1,2,fur).build();
 vox(skull,'짧은 주둥이').b(-5,-3,-3,5,4,5,mantle,1)
   .b(-4,3,-2,4,5,4,ear,1).b(-4,-4,-2,4,3,6,fur,2)
   .b(-5,-3,1,5,0,5,tan,1).b(-3,-3,4,3,0,9,tan)
   .b(-2,-1,6,2,1,9,mantle).b(-2,-2,8,2,0,10,coal)
   .b(-1,-1,9,1,0,10,'706466').b(-3,3,4,3,4,6,ear,1)
   .b(-1,0,5,1,4,6,mantle).build();
 const chin=group(skull,'숨 몰아쉬기',0,-3,4);
 vox(chin,'입술').b(-2,-1,-1,2,0,5,milk).b(-2,0,0,2,1,4,'935051').build();
 const eyes=[],ears=[],limbs=[];
 for(const s of [-1,1]){
   const flap=group(skull,'둥근 귀',s*3,3,1);ears.push(flap);
   vox(flap,'귀 뒤의 검은 털').b(-2,0,-2,2,4,1,shade,1).b(-1,3,-1,2,5,1,coal,1)
      .b(-1,1,0,1,3,2,'aa7460').b(-2,0,-1,-1,3,2,fur).build();
   const eye=group(skull,'눈',3*s,1,6);eyes.push(eye);
   vox(eye,'눈동자',0,0,0,.5).b(-2,-2,-2,2,2,1,coal).b(-1,-1,0,1,1,1,'ac8156')
     .b(-1,0,0,0,1,2,'fff2c5').build();
   for(const side of [1,-1]){
     const leg=group(body,'짧은 다리',s*2.5,-7,side>0?2:-10);
     const paw=group(leg,'발목',0,-5,0);
     vox(leg,'앞다리').b(-2,-6,-2,2,1,2,side>0?fur:mantle,1).b(-2,-5,0,2,-3,2,fur).build();
     vox(paw,'작은 발').b(-1,-5,-1,1,0,1,tan).b(-2,-6,-1,2,-4,3,milk,1)
       .b(-1,-6,2,1,-5,3,'88604a').build();
     limbs.push({s,side,leg,paw})
   }
 }
 const tail=group(body,'솜털 꼬리',0,-5,-12);
 vox(tail,'꼬리 끝').b(-2,-2,-6,2,2,1,ear,1).b(-2,-2,-6,2,1,-4,tan).build();
 function pose(t,cry,carry,drift,flinch){
    const wriggle=.035*sin(5.3*t)+.041*cry;
    body.rotation.x=.119+carry*(.386+.024*sin(t*6.924))-.077*cry;
    body.rotation.z=.036*sin(t*2.421)*(1-carry)+drift*.147;
    skull.rotation.set(.066-.43*cry+.046*sin(t*3.66)+.235*carry,
       .36+.174*sin(1.608*t)-.239*carry+.15*cry,.112*sin(2.752*t)+.076*cry,'YXZ');
    skull.position.y=-4.56+1.38*cry+.208*sin(t*5.6)-.831*carry;
    const blink=smooth(.142,0,Math.abs((t+1.47)%3.6-1.8));
    for(const [i,eye] of eyes.entries()){
      eye.scale.y=max(.012,(1-blink)*(1-.38*carry-.581*flinch));
      ears[i].rotation.set(-.208-.48*flinch-.5*carry,.11*cos(1.375*t+i),(.54-.21*cry+.27*carry)*(i?-1:1))
    }
    chin.rotation.x=.07+.46*cry+.044*sin(12*t);
    for(const {s,leg,paw,side} of limbs){
       const front=side>0;
       leg.rotation.x=mix(front?.66:-.84,-.43-.037*side+.129*sin(t*7+s)*drift,carry)+wriggle;
       leg.rotation.z=s*(.19-.076*carry);
       paw.rotation.x=mix(front?-1.993:2.144,.103+.103*side+.118*sin(s*4+t*6.37),carry)
    }
    tail.rotation.set(-.97-.363*carry,.265*sin(3*t)+flinch*.35,.21)
 }
 return {root,pose,unit}
}
