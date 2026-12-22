// Broad slopes are calculated once on the river map. A separate surface
// sample still paints every half-metre voxel, trail bend and shallow.
const {max,min,sin,cos,abs,floor,ceil,sqrt}=Math;
const blend=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,n)=>{
 const t=max(0,min((n-a)/(b-a),1));
 return t*t*(3-2*t)
};
function ridge(zone,x,z,noise){
 const warp=noise(.0161*x+34,.0161*z+27)-.5;
 const u=x+warp*17,v=z+14*(noise(x*.022-7,z*.018-23)-.5);
 const belt=(frequency,along)=>.5+.5*sin(frequency*along);
 const swell=noise(.023*u+102,.021*v-81);
 switch(zone){
 case 1:{
   // Low floodplain hemmed by long sandy levees.
   const bank=belt(.153,v+.24*u+3.6*sin(.044*u));
   const flood=smooth(14,57,abs(v+5))*.67+.33*swell;
   return .11+bank*(.7+1.47*flood)+2.02*flood*swell
 }
 case 2:{
   // Fir-covered spurs angle up to the northwest logging roads.
   const spur=belt(.104,u*.64+v+.124*u*sin(v*.027));
   const comb=belt(.052,v-.82*u);
   return .46+4.59*spur+2.37*comb*comb+1.47*swell
 }
 case 3:{
   // Broad flanks, then two broken stone shelves over the mill valley.
   const spine=belt(.073,u+v*.42+6.41*cos(v*.016));
   const fold=belt(.096,v-.433*u);
   const k=.34*spine+.19*fold+.47*swell;
   return .94+3.1*k+smooth(.219,.41,k)*2.38+smooth(.43,.72,k)*4.1+
     smooth(-256,-384,v)*(1.79+4.81*spine)
 }
 case 4:{
   // Rounded coves and open ground, high over the northern lakeshore.
   const distance=sqrt((u+8)**2+(.73*(v+294))**2);
   const rim=smooth(32,70,distance);
   return .24+.86*swell+rim*(1.36+3.29*belt(.076,distance+7.84*swell))+
     smooth(-333,-423,v)*2.35
 }
 case 5:{
   // Long snowy divides, with a lower pass where two faces meet.
   const summit=1-abs(sin(.036*(u+.39*v+10.64*cos(.017*v))));
   const flank=belt(.058,v-.41*u);
   const north=smooth(-222,-366,v);
   return 1.72+flank*3.94+summit*(4.38+5.13*north)+swell*(3.76+north*2.38)+north*4.48
 }
 case 6:{
   // Double ridges with a distinct saddle on the autumn pass.
   const saddle=belt(.115,v+.46*u+6.6*sin(.036*u));
   const range=belt(.051,u-.881*v);
   return .32+saddle*(2.46+4.22*range)+1.65*range+2.83*swell
 }
 case 7:{
   // Mostly wet flats crossed by isolated, uneven islands of firm earth.
   const spine=belt(.198,u*.531-v);
   const island=noise(.039*u+21,.036*v);
   return .05+.41*spine+.33*swell+smooth(.44,.846,island)*(.87+2.36*spine)+
     smooth(.631,.922,swell)*2.84
 }
 default:return 0
 }
}

// Constrain slope from both ends of each edge. An ungraded ridge can be
// high, but a bank, road, footbridge or tent always has a walkable apron.
// The diagonal passes keep bends in a road from becoming square terraces.
export function watershed(limit,bank,track,noise,reserved,approachGap){
 const stride=2,left=limit.west-22,top=limit.north-22;
 const width=ceil((limit.east-left+22)/stride)+1,depth=ceil((limit.south-top+22)/stride)+1;
 const count=width*depth;
 const shore=new Float32Array(count),values=new Float32Array(count),grade=new Float32Array(count);
 const bare=[0,.229,.332,.442,.29,.48,.406,.24];
 for(let j=0;j<depth;j++)for(let i=0;i<width;i++){
   const x=left+i*stride,z=top+j*stride,k=j*width+i;
   const id=Districts.index(x*8,z*8);
   const b=bank(x,z);
   shore[k]=smooth(3.67,12.2,b);
   if(!id)continue;
   const dx=min(x-limit.west,limit.east-x,z-limit.north,limit.south-z);
   grade[k]=.17;
   if(dx< -19||b<2.36||reserved(x,z,false)||approachGap(x,z)<3.53)continue;
   const free=smooth(1.28,8.12,track(x,z));
   const hill=ridge(id,x,z,noise);
   // Weathered ribs spread the runoff into small convex and concave
   // faces, so the high banks need not repeat one pitch to the skyline.
   const ribs=(id===3||id===5||id===6)?.71+.54*noise(.111*x+26.6,.103*z+.034*x-79.4):1;
   grade[k]=stride*blend(.121,bare[id]*ribs,free);
   // The two snow benches above the upper stream carry the old
   // footpath. The banks still meet the water at their original level.
   if(id===5&&x>226&&x<311&&z< -379){
     const bend=266.6+3.9*sin(.048*(z+427));
     const flank=x-bend;
     const inner=abs(flank)-(flank<0?16.6:17.3);
     const lip=1-smooth(6.48,12.24,abs(inner));
     const bench=lip*smooth(-381,-403,z)*smooth(-477,-454,z);
     grade[k]=blend(grade[k],.058,bench)
   }
   values[k]=hill*(.673+.327*free)*smooth(-19,-2,dx)
 }
 function sweep(k,row,col){
   const a=k+row,b=k+col;
   const g=grade[k];
   values[k]=min(values[k],
     values[a]+.5*(g+grade[a]),values[b]+.5*(g+grade[b]),
     values[a+col]+.70710678*(g+grade[a+col]),values[a-col]+.70710678*(g+grade[a-col]))
 }
 for(let pass=0;pass<2;pass++){
   for(let j=1;j<depth-1;j++)for(let i=1;i<width-1;i++)sweep(j*width+i,-width,-1);
   for(let j=depth-2;j>0;j--)for(let i=width-2;i>0;i--)sweep(j*width+i,width,1)
 }
 // Smooth the shoulders first. A zero constraint stays at zero, including
 // the outline of Golden Marsh. No terrain state enters the saved game.
 const heights=new Float32Array(count);
 for(let j=1;j<depth-1;j++)for(let i=1;i<width-1;i++){
   const k=j*width+i;
   if(!values[k])continue;
   const ring=values[k-1]+values[k+1]+values[k-width]+values[k+width];
   const corners=values[k-width-1]+values[k-width+1]+values[k+width-1]+values[k+width+1];
   let y=min(values[k],.25*values[k]+.125*ring+.0625*corners);
   // Small wind scoops and gullies between the long rock ribs.
   if(grade[k]>.57&&y>.46){
     const x=left+i*stride,z=top+j*stride;
     const spoon=noise(.183*x+.031*z-13.4,.214*z+37.8);
     y+=smooth(.57,.88,grade[k])*smooth(.46,1.84,y)*(.45-spoon)*.785
   }
   heights[k]=y
 }
 function lookup(grid,x,z){
   const u=(x-left)/stride,v=(z-top)/stride;
   if(u<=0||v<=0||u>=width-1||v>=depth-1)return 0;
   const i=floor(u),j=floor(v),k=i+j*width;
   return blend(blend(grid[k],grid[k+1],u-i),blend(grid[k+width],grid[k+width+1],u-i),v-j)
 }
 return {upland:(x,z)=>lookup(heights,x,z),margin:(x,z)=>lookup(shore,x,z)}
}
