import {group,V} from '../../art/hunter/voxel.mjs';
import {fieldBrush} from '../field-hands.mjs';
import {sin,PI,smooth} from '../land.mjs';
import {pebble,pinch} from './spray-hand.mjs';

// The two cold mugs are already on the wood when we arrive. Only a
// hunter who pocketed the stone at the falls can take it out again.
export function byCup(view,home){
 const desk=group(home.camp,'커피 끓이기 전',home.x-.343,home.y+.451,home.z-1.164);
 // A remembered meal moves both cups to the old bench. The stone
 // needs a clear strip of the same planks, between the two lunches.
 const bench=home.camp.getObjectByName('반합 두 개가 놓인 빈자리');
 if(bench)desk.position.copy(bench.localToWorld(V(.088,.551,.713))).sub(V(.144,0,-.048));
 const ctx=fieldBrush(view.material);
 const stone=pebble(ctx,desk,'폭포에서 챙긴 붉은 돌'),hand=pinch(ctx,desk);
 const pos=V(),eyeIn=V(),focus=V();
 return (age,eye,aim)=>{
   const lean=smooth(.151,1.44,age)*smooth(4.538,3.497,age);
   const forward=smooth(.47,1.954,age);
   const down=smooth(1.766,2.573,age);
   const loose=smooth(2.601,2.912,age);
   const withdraw=smooth(2.879,3.817,age);
   const entry=1-forward;
   const arc=sin(PI*forward);
   const recoil=entry+withdraw;
   const x=bench?.144:.161,y=0,z=bench?-.048:.147;
   const turn=(bench?.632:.81)+.165*entry-.135*arc;
   pos.set(x+(bench?.46:.334)*entry,y+.23*(1-down)+.048*arc+.027*entry,z+(bench?.073:-.19)*entry);
   stone.visible=age>.422;
   stone.position.copy(pos);stone.rotation.set(0,turn,-.268*(1-down),'YXZ');
   // Lift the wrist clear of both enamel rims before drawing back.
   const up=smooth(2.871,3.484,age),out=smooth(3.323,3.817,age);
   pos.x+=(bench?.46:.334)*out;pos.y+=.027*loose+.23*up;pos.z+=(bench?.064:-.192)*out;
   hand(pos,turn+.113*withdraw,-.268*(1-down)-.023*withdraw+(bench?.64:.09)*down*(1-.71*up),loose,1-recoil,(bench?.255:.391)-.12*recoil,!!bench);
   if(lean>0){
      if(bench)bench.localToWorld(eyeIn.set(.257,1.108,1.331));
      else eyeIn.set(home.x+.166,home.y+.966,home.z-.869);
      eye.position.lerp(eyeIn,lean);
      focus.copy(desk.position);focus.x+=.088;focus.y+=.086+.072*(1-down);focus.z+=bench?-.038:.104;
      aim.lerp(focus,lean);
      eye.fov-=4.817*lean;eye.lookAt(aim)
   }
 }
}
