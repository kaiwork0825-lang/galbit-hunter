// A few centimetres of wet sand under the eye, laid on the existing
// water cells. Preserve the source map, wading speed and encounter rules.
export const bars={
 falls:[-332.06,-308.65,.161,331,'구름 폭포'],
 lakeA:[-54.04,-371.23,-2.395,887,'북쪽 물자리'],
 lakeB:[57.19,-326.07,.792,579,'동쪽 물자리']
};
export const shore=.053;
const sites=Object.values(bars).map(([x,z,a])=>({x,z,c:Math.cos(a),s:Math.sin(a)}));
export function barLevel(x,z){
 if(z> -304||z< -377)return;
 for(const q of sites){
   const dx=x-q.x,dz=z-q.z;
   if(Math.abs(dx)>4.9||Math.abs(dz)>4.9)continue;
   const u=dx*q.c-dz*q.s,v=dz*q.c+dx*q.s;
   if(u> -2.88&&u<3.38&&v> -2.07&&v<(u<-.375?-.11:u<1.38?.51:.26))return shore
 }
}
