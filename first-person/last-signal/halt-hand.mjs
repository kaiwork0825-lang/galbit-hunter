import {group} from '../../art/hunter/voxel.mjs';
import {fieldBrush} from '../field-hands.mjs';
import {sin,smooth,PI,mix} from '../land.mjs';

// Both hunters extend the left hand across the other hunter's path.
// The friend walks on the right, the player to his left. In the marsh
// the player has to reach back across the space where he used to be.
export function haltHand(view,friend){
 const root=group(view.scene,friend?'처음 멈춘 손':'빈 옆자리까지');
 const {brush}=fieldBrush(view.material);
 const sleeve=brush(root,friend?'도윤의 숲빛 소매':'내 주황색 소매');
 const shirt=friend?0x415539:0xb95824,lit=friend?0x697149:0xd87d2f;
 for(let j=0;j<16;j++){
    const f=j/15,w=.117+.037*f;
    const x=friend?-.124*f:.242*f,y=-.032*f-.087*f*f,z=.087+f*.465;
    sleeve.box(x,y-.046,z,w,.097+.026*f,.059,j%5?shirt:lit);
    sleeve.box(x,y+.044,z,w-.041,.016,.053,j%3?lit:shirt)
 }
 sleeve.finish();
 const hinge=group(root,'손목',0,0,.058);
 const palm=brush(hinge,friend?'장갑 위의 제비 둘':'낡은 반장갑');
 const low=friend?0x26382f:0x552d26,mid=friend?0x43593c:0x83402a;
 const high=friend?0x676f49:0x9e5e35,seam=0xeac478,skin=0xd68e58;
 // Local -Z runs from the wrist to the four fingertips. With palm
 // down, the left thumb is on the wearer's right (+X).
 const b=palm.box;
 b(0,-.022,-.051,.103,.042,.11,low);
 b(0,.002,-.055,.104,.023,.097,mid);
 b(-.002,.016,-.047,.083,.014,.064,friend?0x485f43:0x904d2c);
 b(0,-.034,.006,.115,.068,.042,high);
 b(0,-.036,.011,.119,.074,.023,friend?0xab3824:0x512b20);
 b(0,.038,.018,.118,.006,.006,friend?0xe66836:0xcc9257);
 b(.027,.038,.006,.022,.007,.017,seam);b(.027,.045,.006,.007,.003,.006,low);
 for(let k=0;k<6;k++)b(-.041+k*.015,.031,-.023,.009,.003,.004,friend?0xac975e:0xd1914b);
 if(friend)for(const [u,v,n] of [[-.019,-.063,4],[.018,-.044,3]]){
   for(let j=0;j<n;j++)for(const d of [-1,1])b(u+d*j*.005,.031,v-j*.004,.006,.005,.006,seam);
   b(u,.031,v+.004,.005,.005,.012,seam);
   for(const d of [-1,1])b(u+d*.005,.031,v+.01,.006,.005,.008,seam)
 }
 palm.finish();
 const fingers=[];
 for(let j=0;j<4;j++){
   const len=[.039,.045,.041,.032][j],x=.038-.025*j;
   const first=brush(hinge,'손가락 '+j,x,-.001,-.095+(j===3?.006:0));
   first.box(0,-.015,-.5*len,.024,.031,len+.011,low);
   first.box(0,.001,-.5*len,.025,.019,len+.007,mid);
   first.box(0,.017,-.4*len,.019,.006,.62*len,high);
   first.box(0,.015,-len,.021,.004,.006,low);
   first.finish();
   const second=brush(first.node,'끝마디',0,0,-len);
   const tip=len*.968;
   second.box(0,-.013,-.45*tip,.022,.024,tip+.011,friend?low:0xb76540);
   second.box(0,-.006,-.47*tip,.022,.019,tip+.006,friend?0x5f7048:skin);
   second.box(0,-.011,-tip,.019,.022,.013,friend?0xbb8249:0xf0ad71);
   second.box(0,.01,-.67*tip,.014,.005,.013,friend?0x9f9861:0xffc888);
   second.finish();fingers.push([first.node,second.node])
 }
 const thumb=brush(hinge,'엄지 밑',.042,-.007,-.034);
 thumb.box(.012,-.013,-.013,.042,.034,.053,low);
 thumb.box(.015,.005,-.016,.038,.019,.047,mid);thumb.finish();
 const end=brush(thumb.node,'엄지 끝',.02,.004,-.039);
 end.box(0,-.016,-.018,.027,.031,.049,friend?mid:skin);
 end.box(0,.008,-.02,.021,.01,.037,friend?high:0xf6ba7a);
 end.box(0,-.009,-.042,.023,.021,.014,friend?0x8f663f:0xf3ad75);
 end.finish();root.visible=false;
 return (amount,point=0,pause=0,time=0,close=0)=>{
    root.visible=amount>.002;
    if(!root.visible)return;
    const eye=view.eye,side=friend?1:-1;
    const lens=Math.tan(eye.fov*PI/360)/.279;
    const bend=sin(3.87*time)*.003;
    root.position.set(side*mix(.38,friend?.166+.009*point:.014,amount)*lens,
       (mix(-.169,friend?-.091:-.061,amount)+bend+.004*pause-.012*close)*lens,-.515);
    root.position.applyQuaternion(eye.quaternion).add(eye.position);
    root.quaternion.copy(eye.quaternion);
    root.rotateZ(side*(-.36+.167*amount+.044*pause-.263*point+(friend?0:-.085*pause-.166*close)));
    root.rotateX(.775-.252*close+.046*sin(time*3.01)+.097*amount);
    root.rotateY(side*(1.666-.084*pause+.139*point));
    root.scale.setScalar((friend?.77:.566)*lens);
    hinge.rotation.set(-.037-.103*pause+.122*bend,.079*point-.14*pause,.114*pause,'ZYX');
    for(let j=0;j<4;j++){
      const [low,high]=fingers[j],delay=sin(time*5.013-.4*j);
      const grip=(1-amount)*.228+pause*(.057+.011*j)+(j?point:0)+(.391+.064*j)*close;
      low.rotation.x=.008-.018*j-1.213*grip+.013*delay+(j?0:.303*point);
      high.rotation.x=-.103-1.11*grip+.015*delay+(j?0:.076*point);
      low.rotation.y=(j-1.5)*(.114+.067*amount-.116*point)
    }
    thumb.node.rotation.y=-.662+.27*point-.21*amount+.467*close;
    thumb.node.rotation.x=.197+.083*amount;
    end.node.rotation.x=-.193-.374*point-.063*pause
 }
}
