// Only the loaded ford contributes to floor height. Preserve the underlying
// wetland for exposure, wading speed, scent, sounds and the source route.
let ford;
export function steppingStones(site){ford=site}
export function stoneLevel(x,z){
 if(!ford||Math.abs(x-ford.x)>ford.limit+1.6||Math.abs(z-ford.z)>ford.limit+1.6)return;
 const u=(x-ford.x)*ford.dz-(z-ford.z)*ford.dx;
 const w=(x-ford.x)*ford.dx+(z-ford.z)*ford.dz;
 if(Math.abs(w)>.77)return;
 for(const p of ford.stones){
    const a=Math.abs(u-p.r)/p.rx,b=Math.abs(w-p.t)/p.rz;
    if(a<1&&b<1&&(a<.87||b<.71))return p.level
 }
}
