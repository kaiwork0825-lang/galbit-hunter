import {finalLeaf} from './third-leaf.mjs';
import {V} from '../../art/hunter/voxel.mjs';
import {PI,sin,cos,clamp,smooth,mix} from '../land.mjs';
import {TIN} from '../hearth-light.mjs';
import {glove} from '../wool-glove.mjs';

// In the closing shot the dented mug is already full. A second pour
// goes into the clean cup. Its rim remains a physical reference as the
// camera rises to the empty chair. All measurements here are metres.
function surface(ctx,cup,name){
 const drink=ctx.brush(cup,name);
 for(let i=-4;i<=4;i++){
   const width=Math.sqrt(.076**2-(i*.016)**2)*2;
   drink.box(0,0,i*.016,width,.006,.016,i%3?0x492419:0x51291a)
 }
 for(let j=0;j<13;j++){
    const theta=-.61+.193*j;
    drink.box(.064*sin(theta),.006,.063*cos(theta),j%3?.013:.006,.003,.007,j%4?0xc47738:0xe2a65b)
 }
 return drink.finish()
}

// Model the pot in a local frame with the very tip of its lip at zero.
// Tilting around that point keeps the pour over the mouth of the cup.
function pot(ctx,root){
 const {b,box,finish}=ctx.brush(root,'그을린 커피 주전자');
 const blue=0x365666,black=0x222b32,gold=0xc48d4e;
 for(let j=0;j<8;j++){
   b.local(0,-.174,-.238,PI*j/8);
   box(0,0,0,.226,.019,.154,black);
   box(0,.017,0,.248,.036,.137,0x28404b);
   box(0,.046,0,.234,.102,.132,blue);
   box(0,.136,0,.228,.014,.112,0x507987);
   box(0,.15,0,.217,.034,.088,blue);
   box(0,.184,0,.225,.014,.096,0xb8b59e,TIN);
   box(0,.198,0,.201,.011,.098,black);
   box(0,.209,0,.174,.017,.074,0x496f7f);
   box(0,.226,0,.136,.008,.082,0x7d99a1)
 }
 b.reset();
 box(0,.058,-.238,.037,.017,.035,black);
 box(0,.072,-.238,.073,.029,.059,0x8b532e);
 // Wall, lid catch, and a squared handle with a scorched wooden grip.
 for(const d of [-1,1]){
   box(.016*d,.002,-.204,.009,.021,.038,gold,TIN);
   box(.021*d,.019,-.209,.012,.011,.021,0x77502f)
 }
 for(const y of [-.026,-.123])box(0,y,-.397,.026,.016,.105,black);
 box(0,-.134,-.447,.029,.126,.026,black);
 box(0,-.108,-.448,.044,.091,.039,0x73422b);
 for(let i=0;i<8;i++){
    const f=i/7;
    box(0,-.107+.111*f,-.132+.121*f,.062-.034*f,.056-.033*f,.034,blue);
    box(.021-.012*f,-.092+.111*f,-.132+.121*f,.009,.038-.023*f,.028,0x5d8387)
 }
 box(0,0,-.009,.044,.012,.041,0xd7bf95,TIN);
 box(0,.009,-.002,.027,.006,.023,black);
 const kettle=finish(),hand=glove(ctx,kettle,1);
 hand(.028,-.086,-.418,1,-.13,.832);
 // Turn the wool cuff towards the forearm, clear of the pot.
 const wrist=kettle.getObjectByName('오른손 장갑');
 wrist.rotation.y=1.362;
 return kettle
}

export function serving(ctx,root,guest,mine,firstLeaf,shortStem){
 const showLeaf=finalLeaf(ctx,root,guest,firstLeaf,shortStem);
 const target=guest.position.clone();
 const brew=surface(ctx,guest,'도윤의 커피'),sugar=surface(ctx,mine,'설탕 두 숟갈');
 sugar.position.y=.134;
 const kettle=pot(ctx,root),trail=[],drops=[];
 for(let i=0;i<22;i++){
   const c=ctx.brush(root,'좁아지는 커피 줄기');
   const k=i%6?0x783e1b:0x944d21;
   c.box(0,0,0,.014,.021,.013,k);
   c.box(.005,0,-.002,.004,.021,.005,0xe18940);
   trail.push(c.finish())
 }
 for(let j=0;j<9;j++){
   const c=ctx.brush(guest,'잔에 부딪힌 커피');
   c.box(0,0,0,.008,.006,.008,j%3?0xb3622c:0xe7a964);
   drops.push(c.finish())
 }
 const lip=V();
 return (t,clock)=>{
   const raise=smooth(14.334,15.287,t),lower=smooth(17.22,18.612,t);
   const turn=smooth(15.176,15.911,t)*(1-smooth(16.846,17.441,t));
   const opening=smooth(15.438,15.728,t)*(1-smooth(16.928,17.319,t));
   const k=smooth(15.606,17.506,t),air=1-raise+lower;
   target.copy(guest.position);
   lip.copy(target);
   lip.x+=.019+.319*air+.004*sin(clock*3.016);
   lip.z-=.034+.94*air-.023*turn;
   lip.y+=.417+.185*air-.031*turn+.005*sin(3.46*clock);
   kettle.visible=t>14.271&&t<18.64;
   kettle.position.copy(lip);
   kettle.rotation.set(.18+.707*turn+.022*sin(2.955*clock),-.149-.366*air,.043*turn,'YXZ');
   brew.position.y=mix(.034,.139,k);
   brew.visible=k>.001;
   const level=target.y+brew.position.y+.007;
   const dy=lip.y-level;
   for(const [i,p] of trail.entries()){
      const u=i/trail.length;
      const laid=t-.224*Math.sqrt(u);
      const w=smooth(15.438,15.753,laid)*(1-smooth(16.838,17.265,laid));
      p.visible=w>.039;
      if(!p.visible)continue;
      const radius=.346+.955*clamp(w)*(1-.421*u)+.088*cos(i*.99-clock*18);
      const hit=Math.sqrt(u);
      p.position.set(lip.x-.014*hit+.002*sin(i*.43-clock*17),lip.y-dy*(u+.049),
        lip.z+.045*hit+.002*sin(i*.74-clock*22));
      p.scale.set(radius,dy/.421,radius)
   }
   for(const [j,p] of drops.entries()){
     const u=(clock*3.42+j/9)%1,f=sin(PI*u);
     const k=j*7.071+.15*clock;
     const r=.013+.051*u;
     p.visible=opening>.072&&t>15.617;
     p.position.set(r*sin(k),brew.position.y+.009+(.013+.021*cos(k*3)**2)*f,r*cos(k));
     p.scale.setScalar(f*opening)
   }
   showLeaf(t,clock);
   return k>.089
 }
}

import {bird,poseBird} from '../cranes.mjs';

// One distant crane leaves the bank behind the tent. Its call never
// duplicates the two notes the companion used to answer.
export function leaving(root,x,y,z){
 const rig=bird('crane'),pose=poseBird(rig);
 root.add(rig);rig.scale.setScalar(.023);
 rig.userData.waking=true;
 return t=>{
    const a=t-22.628;
    rig.visible=a>=0&&a<5.38;
    if(!rig.visible)return;
    const climb=smooth(.15,3.711,a);
    const f=4.721*a+.255*sin(1.734*a);
    rig.position.set(x+5.046-f,y+1.057+climb*2.03+.104*sin(9.1*a),z-10.8-1.295*a);
    rig.rotation.set(-.25*sin(PI*climb),-1.842+.086*cos(a*.901),.153*cos(a*.988),'YXZ');
    pose(11.73+t,0,0,0,0,0,0,0,1,0,0,0,'fly')
 }
}
