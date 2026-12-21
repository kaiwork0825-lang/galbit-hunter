import {group,V} from '../art/hunter/voxel.mjs';
import {fieldBrush} from './field-hands.mjs';
import {sin,smooth} from './land.mjs';
import {messTin,serving,bench} from './mess-tins.mjs';

// The pair of cups is part of the original ending. Set the two portions
// beside them in the exact arrangement the hunter remembers. They are
// film props and have no connection to the current stock of provisions.
export function lastSupper(view,home,bite){
 const {camp,guest}=home;
 const table=group(camp,'반합 두 개가 놓인 빈자리',guest.x,guest.y,guest.z);
 const ctx=fieldBrush(view.material);
 table.rotation.y=1.004;
 table.updateMatrixWorld(true);
 bench(ctx,table);
 const green=messTin(ctx,table,false),red=messTin(ctx,table,true);
 green.position.set(-.128,.552,.578);
 red.position.set(.039,.56,.932);
 const whole=bite==='whole';
 for(const side of [-1,1]){
   const plate=whole||side===1?green:red;
   const piece=serving(ctx,plate,side);
   piece.position.set(whole?.033*side:0,.113,0)
 }
 const world=p=>p.applyMatrix4(table.matrixWorld);
 {
   const theirs=world(V(.364,.552,.625)),mine=world(V(.36,.555,.935));
   camp.userData.placeCups=(a,b)=>{
      a.position.copy(theirs);a.rotation.y=1.23;
      b.position.copy(mine);b.rotation.y=1.82
   }
 }
 const seat=V(),plate=V();
 return function recall(t,eye,target){
   const clear=smooth(16.15,22.63,t);
   if(clear===1)return;
   const lift=smooth(14.5,19.81,t);
   const sway=.0034*sin(1.751*t);
   seat.set(.226+.085*lift,1.223+.195*lift+sway,1.713+.461*lift);
   plate.set(.013,.665+.240*lift+sway,.676-.279*lift);
   eye.position.lerp(world(seat),1-clear);
   eye.position.x+=.761*sin(clear*Math.PI);
   eye.position.z-=.349*sin(clear*Math.PI);
   target.lerp(world(plate),1-clear)
 }
}
