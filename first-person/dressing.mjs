import {V,group,vox} from '../art/hunter/voxel.mjs';
import {sin,cos,PI,smooth,clamp,mix,rng} from './land.mjs';

const hides={
 deer:'8a3e20 b65a28 d87532 f69e44 fff0c8',waterdeer:'704028 91512d b26d3e d39356 f6d99d',
 boar:'342428 51332b 704435 926048 c39a72',badger:'292630 443938 695144 9d8878 efe4c3',
 fox:'8b321f b64b1b e46b1d f89c36 fff1cf',rabbit:'755340 906c55 b19075 cfa882 ffe4b2',
 duck:'193a37 21504a 346e59 83a88a f5e2b8',crane:'514c50 8f8881 bbb3a1 eee3c6 fff6df',
 ash:'36333a 504951 6c6363 9a9087 e3ded4',moon:'3b3946 61606f 888da2 b4b6c5 fff7ed'
};
export function fieldKnife(parent){
 const handle=group(parent,'Skinning knife');
 const v=vox(handle,'Walnut, brass and steel',0,0,0,.003);
 v.b(-5,-22,-4,5,18,4,'3c2321',2).b(-5,-20,-4,5,16,4,'85402b',2)
  .b(-6,-21,-5,6,-18,5,'c88635',2).b(-5,-18,-4,5,-17,4,'ffd172',1)
  .b(-6,13,-5,6,17,5,'9c5822',2).b(-9,16,-5,8,19,5,'d99b3b',2)
  .b(-8,18,-4,8,20,4,'fed784',2).b(-4,20,-2,6,23,2,'31313f');
 for(let y=22;y<68;y++){
  const u=(y-22)/46;
  const l=-5+Math.floor(7*u**5),r=7-Math.floor(5*u**10);
  v.b(l,y,-2,r,y+1,2,'535971').b(l+1,y,-2,r-1,y+1,2,'96adb2')
   .b(l+2,y,1,r-1,y+1,2,u>.67?'b5d0cd':'84969f')
   .b(r-1,y,-1,r+1,y+1,2,'f7f4d3');
  if(y<32)v.at(l+2,y,2,'504d55');
 }
 v.build();
 const glint=vox(handle,'Edge shine',0,0,0,.002);
 glint.b(-1,-5,0,1,6,1,'fff8c0').b(-4,-1,0,4,1,1,'fff5cf');
 return {handle,shine:glint.build()}
}

// Each strip has its own hinge. Pull the hide taut as the blade engages,
// then curl the strips around the long axis and slip the tie over the roll.
function hide(parent,body){
 const colors=(hides[body.coat]||hides[body.kind]||hides.deer).split(' ');
 const sheet=group(parent,'Pelt'),random=rng(5218);
 const panels=[];
 for(let j=0;j<14;j++){
  const row=vox(sheet,'Fold '+j,0,0,0,.004);
  const edge=Math.floor(6*((j-6.5)/6.5)**2),width=60-edge-Math.floor(random()*3);
  for(let i=edge;i<width;i++){
   const base=1+Math.round(.58*sin(.19*i+j*.42)+.39*sin(.83*i-j)+random()*.83);
   const spotted=body.kind==='deer'&&((i+Math.floor(j/4)*8)%15<3&&j%5===2);
   const tip=j>=12||spotted?4:clamp(base,0,3);
   const length=2+Math.floor(1.38*random());
   row.b(i,0,-2,i+1,3,0,'ae6235').b(i,0,0,i+1,3,length,colors[tip]);
   if(random()<.37)row.at(i,2,length,colors[clamp(tip+1,1,4)]);
   if(j===0)row.b(i,-Math.floor(random()*3),0,i+1,1,2,colors[tip]);
  }
  panels.push(row.build())
 }
 const strap=group(sheet,'Leather tie'),band=vox(strap,'Brass clasp',0,0,0,.003);
 for(let i=0;i<44;i++){
  const a=2*PI*i/44,y=Math.round(13*cos(a)),z=Math.round(13*sin(a));
  band.b(-3,y-1,z-1,3,y+2,z+2,'522820').b(-2,y-1,z-1,2,y+2,z+2,'8d4421')
 }
 band.b(-5,-4,13,5,4,15,'d59136').b(-3,-3,13,3,3,15,'4c2820')
  .b(-4,0,14,1,1,16,'ffdb7a').build();
 function bend(tension,curl,wave){
  let y=0,z=0;
  for(const [i,row] of panels.entries()){
   const angle=(i-6.5)*(.048*(1-tension)-curl*.398)+.039*sin(wave+i*.4);
   row.position.set(0,y,z);
   row.rotation.x=angle;
   y+=.012*cos(angle);z+=.012*sin(angle);
  }
  strap.visible=curl>.97;
  strap.position.set(.11,y*.5,.026);
  strap.scale.x=smooth(.97,1,curl)
 }
 return {sheet,bend}
}

export function dressing(root,left,right){
 const {handle,shine}=fieldKnife(root),tip=V(),offset=V(),grip=group(root,'Tension');
 let current,pelt;
 const flecks=Array.from({length:9},(_,i)=>
   vox(root,'Tuft',0,0,0,.002).b(-1,-1,-1,1+(i%2),1,1,['ffda97','d7944a','fff3d4'][i%3]).build());
 return function pose(w,clock){
  if(current!==w){
   if(pelt){
    pelt.sheet.traverse(node=>node.geometry?.dispose());
    root.remove(pelt.sheet)
   }
   current=w;pelt=hide(root,w.body)
  }
  const {sheet,bend}=pelt,t=w.t;
  const lift=smooth(.1,.54,t),wrap=smooth(9.73,10.58,t),put=smooth(10.73,11.34,t);
  const phase=((t-.54)/.59+1)%1,wait=w.active;
  const after=w.feedback?t-w.feedback.when:99,slip=w.feedback?.result==='damage';
  const cut=smooth(0,.54,phase)-smooth(.6,1,phase);
  const drive=smooth(0,.14,after)-smooth(.17,.43,after);
  const waiting=wait?smooth(0,.17,t-wait.start):0;
  const quick=slip?-drive:drive;
  const draw=mix(cut,.24+.23*(wait?.pos||0),waiting);
  const push=clamp(draw+.54*quick);
  const recovery=smooth(.48,.72,phase)-smooth(.75,1,phase);
  const pull=.014*push+.006*sin(3*t),breath=.002*sin(4*clock);
  const drop=.31*(1-lift)+put*.36;
  const slide=.081*wrap-.062*put;
  const take=1-smooth(.1,.59,t)+smooth(9.65,10.15,t);
  const forward=.024*sin(2.3*t)+.054*wrap;
  sheet.rotation.set(-.49+.21*push+.46*wrap,-.14+.14*sin(2*t),-.16+.14*wrap-.06*draw,'YXZ');
  sheet.position.set(-.121-pull+slide,-.128-drop+breath+.012*draw+.085*wrap,-.439+forward);
  bend(push,wrap,t*8);
  grip.position.set(-.132-pull+slide,-.066-drop+breath+.012*draw+.04*wrap,-.416+forward);
  grip.rotation.set(-.29,.39,-.42+.09*draw-.55*wrap,'YXZ');
  left.place(grip.position,grip.quaternion,true);
  const roll=1.23+.31*push+.12*sin(4*t)+.21*quick-.71*take;
  handle.rotation.set(-.17-.15*recovery,-.33-.18*push,roll,'YXZ');
  // Keep the edge on the sheet during the draw and lift it on the return.
  tip.set(.059+.071*push,.119-.087*push,.008+.038*recovery*(1-waiting));
  tip.applyQuaternion(sheet.quaternion).add(sheet.position);
  tip.y+=.012*quick-.33*take;
  tip.x+=.022*sin(t*2.3)+.16*take;
  handle.position.copy(tip).sub(offset.set(0,.185,0).applyQuaternion(handle.quaternion));
  right.place(handle.position,handle.quaternion,true);
  shine.visible=after<.28&&!slip;
  if(shine.visible){
   shine.position.set(.016,.085+after*.34,.008);
   shine.scale.setScalar(sin(PI*after/.28)*1.3)
  }
  for(const [i,f] of flecks.entries()){
   const u=(after-i*.015)/.38;
   f.visible=u>=0&&u<1;
   if(!f.visible)continue;
   f.position.set(-.01+u*(.09*cos(2.4*i)+.053),-.086+u*(.17+.064*sin(i))-.31*u*u,-.425+.085*u);
   f.rotation.set(7*u,i,11*u);f.scale.setScalar(1-u*u)
  }
 }
}
