import {TAU,sin,cos,PI} from '../../art/hunter/voxel.mjs';
import {grip} from '../craft-tools.mjs';
import {costume} from './wardrobe.mjs';

// Same joints as the old field figures: the grip, turns, paper handovers
// and prop animations use local hand coordinates, never a mesh's bounds.
export function lodgeResident(i,p){
 const rig=costume(i,p),waist=rig.getObjectByName('Waist'),head=rig.getObjectByName('Head');
 const {move}=grip(waist),role=i%3;
 const fieldBook=role===1;
 const carry=fieldBook?[6,4.5,3,2.5,5.6,3.2,4.7,3.8][Math.floor(i/3)]:0;
 const easy=[2,5,11,14,20,23].includes(i);
 const sway=easy ? .024 : .013;
 function pose(frame){
   const speak=frame<24,busy=frame>=36;
   const u=speak?frame/24:busy?(frame-36)/20:(frame-24)/12;
   const breath=sin(TAU*u),pulse=sin(PI*u)**2;
   const beat=speak?pulse*(.78+.22*cos(TAU*2*u)):0;
   const scan=busy&&!role?pulse:0,read=busy&&fieldBook?pulse:0,tie=busy&&role===2?pulse:0;
   waist.rotation.set(.018+beat*.061+.081*read+.12*tie,.04-.09*beat-.19*scan,sway*breath+.04*tie,'YXZ');
   head.rotation.set(-.09+.10*beat+.022*sin(2*TAU*u)+.32*read+.25*tie-.09*scan,
     (fieldBook?-.025:.13)-.04*breath-.56*scan-.22*read,.028*breath+.07*beat-.08*read,'YXZ');
   move(0,-10.7+5*tie+4*read,-.9+8.5*beat+.43*breath+7*read+6*tie,
     4+10.3*beat+10*read+6*tie,-.08-.13*beat,.105*beat);
   if(!role)move(1,8,6,12);
   else if(fieldBook)move(1,8.5-2.7*read,carry+beat+5*read+.18*breath,
     13+2*read,-.29-.36*read,-.15+.11*read,-.085+.09*read);
   else move(1,10.5-6*tie,-1+beat+5*tie-.1*breath,4+7*tie)
 }
 return {rig,pose}
}
