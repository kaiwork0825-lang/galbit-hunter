import {group} from '../art/hunter/voxel.mjs';
import {fieldBrush} from './field-hands.mjs';
import {sin,cos,smooth,PI} from './land.mjs';

// Hold the page in the left hand and use the right index finger to test
// the lip of the print. The fingertip, not the wrist, stays planted.
export function testClay(root,material){
 const {brush}=fieldBrush(material);
 const tip=group(root,'오른손 검지 끝');
 const leather=0x89492b,edge=0x4e2c23,light=0xc8854a,seam=0xebba71;
 const index=brush(tip,'검지의 덧댄 가죽');
 index.box(0,.003,.012,.032,.033,.043,leather);
 index.box(0,.013,.006,.029,.026,.036,light);
 index.box(0,.02,.038,.034,.034,.035,0xa66032);
 index.box(0,.039,.024,.031,.006,.021,0xca894e);
 index.box(0,.053,.041,.028,.004,.004,edge);
 index.finish();
 const stain=brush(tip,'묻어난 흙');
 stain.box(-.006,.006,-.011,.019,.018,.011,0x583126);
 stain.box(-.014,.012,-.007,.011,.012,.021,0x6a3927);
 stain.box(.004,.017,-.009,.011,.01,.007,0x9e5731);
 stain.finish();
 const wrist=brush(tip,'접힌 손가락',0,.041,.045);
 const {box}=wrist;
 box(0,-.015,.026,.034,.039,.064,leather);
 box(-.002,.016,.017,.032,.01,.041,light);
 box(0,.023,.041,.027,.004,.009,edge);
 box(-.002,.022,.043,.03,.005,.004,seam);
 box(.043,-.023,.109,.133,.067,.105,leather);
 box(.041,-.01,.139,.133,.06,.082,0x9d5430);
 box(.048,.043,.109,.101,.008,.043,0xa5643b);
 box(.043,.047,.149,.097,.009,.041,edge);
 for(let i=0;i<6;i++)box(.007+i*.014,.056,.129,.009,.004,.005,light);
 for(let i=0;i<3;i++){
   const x=.034+i*.034,z=.066+i*i*.007;
   box(x,-.005,z,.033,.042,.062,i%2?0x935738:0x9b5832);
   box(x,.019,z+.006,.031,.023,.029,i?0xad673b:light);
   box(x,-.032,z-.006,.031,.048,.037,0x663524);
   box(x,-.058,z+.009,.03,.037,.036,leather);
   box(x,-.05,z+.021,.028,.029,.029,0xae7145)
 }
 box(-.032,-.02,.125,.045,.053,.067,leather);
 box(-.044,-.025,.094,.039,.044,.049,0xa66036);
 box(-.049,-.04,.08,.036,.042,.033,light);
 box(.044,-.031,.188,.142,.091,.059,edge);
 box(.044,-.027,.202,.15,.091,.024,0xab774d);
 box(-.002,.061,.201,.027,.01,.018,seam);
 for(let i=0;i<11;i++){
   const w=.162+.005*i;
   box(.053+i*.012,-.059+.003*i,.252+.046*i,w,.148,.083,i<1?0xe49437:i%3?0xc66426:0xb65921);
   box(.011+i*.012,.089+.003*i,.252+.046*i,.027,.004,.081,0xe57b30)
 }
 wrist.finish();
 return t=>{
   const arrive=smooth(.519,1.212,t),lift=smooth(1.618,2.248,t),away=smooth(2.157,2.874,t);
   const press=smooth(1.067,1.321,t)*smooth(1.983,1.573,t);
   tip.visible=t>.52&&t<2.875;
   if(!tip.visible)return;
   const inAir=1-arrive;
   tip.position.set(.102+.26*inAir-.034*press+.032*lift+.284*away,
     .033+.19*inAir-.017*press+.147*lift-.092*away+.002*sin(5*t),
     .196+.514*inAir-.046*press+.076*lift+.516*away);
   tip.rotation.set(-.029-.088*inAir-.032*lift,.318-.154*press+.046*sin(t*2.69),.051-.812*lift,'YXZ');
   wrist.node.rotation.x=-.076+.034*press-.061*lift;
   stain.node.visible=t>1.303
 }
}
