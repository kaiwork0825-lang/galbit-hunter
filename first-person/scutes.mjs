import {group,vox,sin,min,max,abs} from '../art/hunter/voxel.mjs';

const sides=[-1,1],{round,floor}=Math;
const tooth='f4e6be';
export const crocFrame=size=>size<1.042?0:size<1.108?1:2;

// Shells share a spine and a waterline. Change girth and the shape of
// the armour without lifting a small animal's belly out of the water.
export function riverScales(coat,frame,[deep,dark,moss,sun,belly]){
 const girth=7+frame;
 for(let z=-21;z<=21;z++){
   const u=abs(z)/21,neck=z>11?1-(z-11)*.034:1;
   const r=girth*(1-.246*u**3)*neck;
   const top=z>17?4:z<-17||z>13?5:6;
   const bottom=z>11?5:z<-15?5:6;
   for(let y=-bottom;y<top;y++){
     const q=abs((y+.5)/(y<0?bottom:top));
     const half=round(r*(1-.36*q**2.8));
     const row=floor((z+34+(y>=0?0:2))/4);
     const pocket=sin(row*2.487+frame)>.14;
     let colour=y<-3?belly:y<-1?dark:y>=3?moss:y>0?moss:dark;
     if(pocket&&y>=-3&&y<1)colour=moss;
     if(y>=0&&y<3&&row%3===0)colour=dark;
     coat.b(-half,y,z,half,y+1,z+1,colour)
   }
 }
 // Pairs of wide rectangular shields, with the outer keel half a
 // plate behind the inner one. The back narrows into the nuchal shield.
 for(const side of sides){
   const lay=(e,w,y,h,z,n,col)=>coat.b(side<0?-e-w:e,y,z,side<0?-e:e+w,h,z+n,col);
   for(let j=0;j<10;j++){
     const z=-20+j*4,neck=j>=8,base=j<1||j>8?5:6;
     const peak=base+(j<2||j===9?1:2);
     const inner=j===0?1:0;
     lay(inner,3,base-2,base+1,z,3,j%4===1?dark:moss);
     lay(inner+1,1,base,peak,z,3,j%4===1?moss:sun);
     if(j===9||j===0)continue;
     const start=neck?3:j<2?3:3+frame;
     lay(start,2,base-3,base,z+1,3,dark);
     lay(start,2,base-1,base+1,z+1,2,(j+frame)%3===0?sun:moss);
     if(j>1&&j<8&&frame===2)lay(start+1,1,base-2,base,z+2,2,moss)
   }
   for(const z of [-13,-5,7,13]){
     const w=girth-(z>10||z<-9?1:0);
     lay(w-1,1,-2,2,z,2,dark);
     lay(w-1,1,1,3,z+1,1,moss);
     if(z<10)lay(w-1,1,-3,-1,z+3,2,sun)
   }
 }
}

// The paired dorsal ridges converge into one keel near the tail tip.
// Each row overlaps the joint to hide the seam at full lateral flexion.
export function paddleScales(part,i,frame,[deep,dark,moss,sun,belly]){
 const widths=[[5,4,3,3,2,1],[6,5,4,3,2,1],[7,6,5,4,2,1]][frame];
 const r=widths[i],next=widths[i+1]||1;
 const h=[5,5,4,4,3,2][i];
 for(let z=-7;z<1;z++){
   const band=(z===-4||z===-3||i===1&&z===-2);
   const w=z<-4?next:r;
   for(let y=-h;y<h;y++){
     const a=max(1,w-(abs(y+.5)>h-1?1:0));
     part.b(-a,y,z,a,y+1,z+1,y<-h+1?(i<2?belly:dark):band?dark:y<1&&w>1?dark:moss)
   }
 }
 for(const z of [-6,-3]){
   const w=z===-6?next:r;
   if(i<3){
     const e=max(1,w-3);
     for(const s of sides){
       const a=s<0?-e-2:e;
       part.b(a,h-2,z,a+2,h+1,z+2,dark);
       part.b(a+(s>0?0:1),h,z,a+(s>0?1:2),h+2,z+1,sun);
     }
   }else{
     part.b(-1,h-1,z,1,h+1,z+3,dark).b(-1,h,z,1,h+(i===5?1:2),z+2,i===5?moss:sun)
   }
 }
}

// The cheek carries the width of the head. Keep the nostrils at z=22
// and both eye pivots on the same landmarks as the close bank view.
export function broadJaw(head,id,frame,[deep,dark,moss,sun,belly]){
 const roof=vox(head,'Scales'),jaw=group(head,'Jaw',0,-2,2),chin=vox(jaw,'Chin');
 const cheeks=6+frame,lip=4+frame;
 const half=z=>z<5?cheeks:z<9?cheeks-1:z<15?lip:z<20?lip-1:z<23?lip:z<24?lip-1:lip-2;
 for(let z=-6;z<=24;z++){
   const w=half(z),h=z<5?5:z<9?4:z<20?3:4;
   roof.b(-w,-1,z,w,h-1,z+1,z<5?moss:dark);
   roof.b(1-w,0,z,w-1,h,z+1,moss);
   if(z>8)roof.b(-w,-1,z,w,0,z+1,sun);
   if(z>=5)roof.b(1-w,-2,z,w-1,-1,z+1,z<18?'5b3930':'764139');
   if(z>=6&&z<11||z>=20)roof.b(-w,-2,z,w,-1,z+1,z>=23?dark:moss);
   if(z<0)continue;
   const b=z<9?w-1:w;
   chin.b(-b,-2,z-2,b,1,z-1,belly);
   chin.b(1-b,-3,z-2,b-1,-2,z-1,z<9||z>19?belly:sun);
   if(z>=4&&z<23)chin.b(1-b,0,z-2,b-1,1,z-1,'8b4137')
 }
 chin.b(-2,0,2,2,2,13,'ab6350',1).b(-2,0,13,2,1,19,'ad5d51',1);
 for(const s of sides){
   const x=s*(3+frame);
   // Brow slopes back from a narrow glint of the iris. Avoid two
   // isolated yellow cubes hovering above a submerged face.
   roof.b(x-2,3,-1,x+2,6,9,dark,1);
   roof.b(x-2,5,1,x+2,7,8,moss,1);
   roof.b(x-1,6,3,x+1,8,8,sun,1);
   roof.b(x-2,4,7,x+2,7,9,deep).b(x-2,6,7,x+2,7,9,moss).b(x-1,7,4,x+1,8,8,moss);
   roof.b(x-1,4,9,x+1,5,11,dark);
   roof.b(x-1,3,9,x+1,4,14,moss);
   const eye=group(head,'Eye'+s,x,5.61,8.88);
   eye.rotation.y=s*.421;
   vox(eye,'Iris',0,0,0,.372)
     .b(-4,-2,-1,4,2,2,deep).b(-3,-2,1,3,1,3,id==='legend1'?'ffd521':'dc9c38')
     .b(-1,-2,2,1,1,4,'151a1a').at(1,0,3,'ffefca').build();
   const n=s>0?1:-4;
   roof.b(n,3,20,n+3,5,24,moss,1).b(n+1,4,21,n+2,6,23,dark).at(n+1,5,22,deep);
   const y=s>0?0:-1;
   // Offset the larger upper teeth and the fourth lower tooth. Keep
   // all their roots inside the lip so the open jaw carries them.
   for(const z of [8,11,14,18,21,23]){
     const edge=y+s*(half(z)-1);
     const bottom=z===11||z===21?-4:z===14||z===23?-2:-3;
     roof.b(edge,bottom,z,edge+1,-1+(z>10&&z<20?1:0),z+1,z===14||z===8?'cfba8f':tooth)
   }
   for(const z of [9,13,16,19,22]){
     const edge=y+s*(half(z)-(z<10?2:1));
     chin.b(edge,-1,z-2,edge+1,z===19?3:z===9||z===16?1:2,z-1,z===19?tooth:'dcc997')
   }
   const tip=y+s*(lip-3);
   roof.b(tip,-3,24,tip+1,-1,25,tooth);
   chin.b(tip,0,21,tip+1,2,22,tooth);
   for(const z of [11,14,19,21]){
     const u=y+s*(half(z)-2);
     roof.b(u,2,z,u+1,z>=19?4:3,z+2,z===14?dark:sun)
   }
 }
 roof.build();chin.build()
}

// Upper arms and wrists end at separate pivots. The broad hind toes
// point outwards when on land and fold against the tail while swimming.
export function webFoot(hip,foot,front,frame,[deep,dark,moss,sun,belly]){
 const thigh=vox(hip,'Thigh'),shin=vox(foot,'Shin');
 const w=frame===2||!front?3:2;
 foot.position.y=-5;
 thigh.b(-w,-3,-3,w,2,3,moss,1).b(-2,-6,-2,2,-1,2,dark,1);
 thigh.b(-w,-3,-1,w,0,2,moss).b(-2,-1,-2,2,2,1,moss);
 shin.b(-2,-2,-2,2,1,2,dark,1).b(-2,-4,-1,2,0,2,moss,1);
 shin.b(-1,-4,-1,1,-1,1,dark);
 thigh.build();shin.build();
 const sole=vox(foot,'Paw',0,-4,0,.5);
 sole.b(-4,-2,-5,4,1,1,dark,1).b(-3,-1,-5,3,2,1,moss,1);
 for(const x of [-4,-2,0,2]){
   const toe=4-(x===-4||x===2?2:0);
   sole.b(x,-2,0,x+2,0,toe,dark).b(x,-2,toe,x+1,-1,toe+1,deep)
 }
 sole.build()
}
