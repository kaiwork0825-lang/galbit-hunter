import {V} from '../../art/hunter/voxel.mjs';
import {hand} from '../../art/hunter/motion.mjs';
import {sin,smooth} from '../land.mjs';
import {skyState} from '../ephemeris.mjs';

// Only the gesture and speech wait. Keep breath, smoke, the lake and the
// fire moving in real seconds even if the player takes time to respond.
export function warmMemory(view,root,home,m){
 const {eye}=view,look=V(),{x,y,z,guest}=home;
 root.userData.tin=m;
 root.userData.placeCups=(_guest,mine,held)=>{
    const t=m.time,shake=.006*sin(m.air*2.043);
    const tip=smooth(4.993,6.14,t)*smooth(8.85,7.83,t);
    const raise=smooth(1.66,3.276,t)*smooth(9.717,8.317,t);
    const settle=smooth(7.824,9.87,t);
    mine.visible=true;
    mine.position.set(-.228+.066*raise+.049*tip,-.305+.149*raise+.14*tip+shake-.158*settle,
      -.692+.084*raise+.127*tip-.128*settle);
    mine.position.applyQuaternion(eye.quaternion).add(eye.position);
    mine.quaternion.copy(eye.quaternion);
    mine.rotateZ(.071-.124*raise+.125*tip);
    mine.rotateX(.134+.028*raise-1.716*tip);
    mine.rotateY(-.203+.23*tip);
    held(-.143,.067,.017,1,-.329,.84)
 };
 function pose(h){
    const {head,eyes,pelvis}=h,t=m.time;
    const wait=smooth(2.14,3.71,t)*smooth(6.371,4.927,t);
    const grin=smooth(6.54,7.981,t)*smooth(9.67,8.46,t);
    const laugh=smooth(11.977,12.339,t)*smooth(14.948,13.911,t);
    const pulse=sin(t*17.88)*.67+sin(t*20.37)*.33;
    const glance=wait*(.77+.23*sin(m.air*1.457));
    h.torso.rotation.x+=.051*grin+(.167+.081*pulse)*laugh+.011*sin(m.air*2.48);
    head.rotation.z+=.141*glance+.085*grin+.059*laugh;
    head.rotation.x+=.089*glance-.069*grin-(.167+.102*pulse)*laugh;
    head.rotation.y+=.031*glance*sin(m.air*2.02);
    eyes.scale.y*=1-.319*grin-(.82+.135*pulse)*laugh;
    pelvis.position.y+=.49*pulse*laugh;
    if(laugh>0)hand(h,1,V(8-5*laugh,12+8.3*laugh,10+.57*pulse*laugh))
 }
 function frame(stage,friend,refresh){
    const t=m.time,clock=m.air;
    const forward=smooth(7.99,10.81,t),laugh=smooth(12.88,13.19,t)*smooth(14.91,13.93,t);
    const shake=.006*laugh*sin(19*t),nudge=.006*sin(clock*1.826);
    eye.position.set(x+1.738-forward*.432,y+1.216+nudge+shake,z+.53-.231*forward);
    look.set(guest.x+.078,guest.y+.927+.23*forward+.021*sin(clock*1.91)+shake,guest.z+.32);
    eye.lookAt(look);eye.fov=48.87-9.78*forward;
    eye.updateProjectionMatrix();eye.updateMatrixWorld();
    friend(2.17+t*.299,false,clock,0);
    stage.sun=Daylight.path(.821+.00046*t);stage.sun.skyDay=0;
    const {night,amber}=skyState(stage),tone=night>.56?2:amber>.35?1:0;
    if(view.mode!==tone)view.light(tone);
    const w=stage.weather;
    w.fall=2+clock;w.drift=1.947+6.121*clock;w.cloud=.61+.59*clock;
    stage.hero.x=eye.position.x*8;stage.hero.y=eye.position.z*8;
    home.frame(clock,eye,false,0);
    view.paint(7.47+clock,refresh,w,stage)
 }
 return {pose,frame}
}
