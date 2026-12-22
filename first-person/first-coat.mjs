// The summer coat follows the curve of the ribs. The larger marks
// belong together, so they stay legible against sunlit grass.
const {abs}=Math;
const rows=[
 [-16,32,1.28],[-12,34,1.43],[-7,34,1.2],[-3,33,1],[1,34,1.1],[5,34,1.3],[10,35,1.26],[14,33,1.1],
 [-14,28,1.64],[-10,30,1.36],[-5,29,1.32],[-1,30,1.11],[4,30,1.26],[8,31,1.12],[13,29,1.37],
 [-11,25,1.12],[-7,26,.86],[0,26,1.45],[6,26,1.1],[10,27,.93]
];
export function firstCoat(kind,z,y,r,t,C){
 if(kind==='deer'||kind==='waterdeer'){
   const small=kind==='waterdeer';
   if(r>3.1&&t>.198&&t<.95){
     for(const [u,v,width] of rows){
       if(small&&u>6&&v>32)continue;
       const a=abs(z-u),b=abs(y-v),w=width*(small?.826:1.172);
       if(a*a+b*b*1.141<w*w)return y<v-.203?C.butter:C.pale
     }
   }
   if(t>.856&&r<1.8)return C.rust;
   if(t<.176&&z<10&&z>-14)return t<.09?C.pale:C.butter;
   if(t>.24&&t<.43&&r>3.43)return C.chestnut
 }else if(kind==='reindeer'){
   if(z<-15.2&&t>.2&&t<.89)return t<.54?C.cream:C.pale;
   if(t>.32&&t<.69)return C.chestnut;
   if(t>.67&&r<2.3)return C.walnut;
 }else if(kind==='moose'){
   if(r>4&&t>.315&&t<.822)return t<.572?C.coat:C.chestnut;
   if(t>.842&&r<2.5)return C.rust
 }else{
   if(t>.885&&r<1.6)return C.walnut;
   if(t<.314&&r>2)return t<.25?C.pale:C.cream;
   if(z<-16&&t>.2&&t<.796)return C.butter
 }
}

// Leave the four ankle pivots and the crouching muzzle solution intact.
export function calfShape(rig){
 const get=name=>rig.getObjectByName(name);
 const kind=rig.name,goat=kind==='ibex'||kind==='mouflon',elk=kind==='moose';
 const skull=get('Poll'),neck=get('Neck'),tail=get('Flag');
 skull.scale.x*=goat?1.136:1.128;
 skull.scale.y*=goat?1.147:1.12;
 skull.scale.z*=elk?.91:.938;
 neck.scale.x*=.862;neck.scale.z*=.89;
 tail.scale.set(.87,.84,.741);
 for(const side of ['R','L']){
   const ear=get('Ear_'+side),eye=get('Kohl_'+side);
   ear.scale.x*=goat?1.196:1.126;
   ear.scale.y*=kind==='waterdeer'?1.04:1.139;
   eye.scale.set(1.145,1.151,1.04);
   for(const end of ['Fore','Rear']){
     const thigh=get('Thigh_'+end+side);
     thigh.scale.x=.812;
     thigh.scale.z=.853
   }
 }
 rig.userData.young=true
}
