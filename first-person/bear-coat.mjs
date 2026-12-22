// Keep each animal's established coat. Build broader shoulders on a
// heavier frame without stretching the muzzle, the jaw or a planted pad.
const {max,abs,round,sin,floor}=Math;
const mix=(a,b,t)=>a+(b-a)*t;
function between(a,b,t){
 a=parseInt(a.replace('#',''),16);
 b=parseInt(b.replace('#',''),16);
 return [16,8,0].map(n=>round(mix((a>>n)&255,(b>>n)&255,t)).toString(16).padStart(2,'0')).join('')
}
export function bearFrame(size){
 return size<1.073?0:size<1.197?1:2
}
export function bearCoat(vox,frame,[ink,deep,fur,warm,pale],id){
 const root=between(deep,fur,.49),tip=between(fur,warm,.462),glow=between(warm,pale,.3);
 const heavy=frame-1;
 for(let z=-20;z<=21;z++){
   const u=z/21,knee=max(0,1-abs(u-.445)*1.765),shoulder=knee*knee*(3-2*knee);
   const shell=max(0,1-abs(u)**3.51)**.422;
   const hip=max(0,1-abs(u+.62)*2.5);
   const bib=max(0,1-abs(z-16)/6.8);
   const height=round((10.25+1.65*hip+heavy*.57)*shell+(4.86+heavy*1.49)*shoulder+3.27*bib);
   const low=round((10.32+.62*hip+heavy*.91+1.96*shoulder)*shell+3.61*bib);
   const chest=(10.58+heavy+shoulder*(1.11+.61*heavy)+hip-.65*max(0,1-abs(u+.21)*4.11))*shell+2.46*bib;
   for(let y=-low;y<height;y++){
     const t=(y+.5+low)/(low+height);
     const width=round(chest*max(0,1-abs(2*t-1)**2.47)**.411);
     // Large, joined patches survive the small in-game pixel grid.
     for(let x=-width;x<width;x++){
       const r=abs(x+.5),n=sin(floor((z+floor(y/4))/3)*34.45+floor((r+1)/3)*11.43);
       const v=t+(.052+.01*heavy)*n;
       let color=v<.14?ink:v<.269?deep:v<.4?root:v<.71?fur:v<.877?tip:warm;
       if(shoulder>.1&&v>.993-.072*shoulder&&r<7.61+.28*n)color=glow;
       if(bib>.2&&r>4.5&&v<.65)color=v>.52?root:deep;
       if(id==='legend6'&&r<4+n*.7&&v>.75)color=v>.93?'ffe894':pale;
       vox.at(x,y,z,color)
     }
   }
 }
 // Deep throat under the jaw. A broken collar rolls around each side
 // and appears as the bear stands to give its warning.
 const r=9+frame;
 vox.b(1-r,-8,13,r-1,7,20,root,2).b(2-r,-7,14,r-2,6,22,deep,2);
 for(let x=-r;x<r;x++){
   const half=abs(x+.5),edge=round(half*.92);
   const lo=-12-round((r-half)*.34),yr=-10+edge;
   const depth=half>7?20:half>4?21:22;
   vox.b(x,lo,12,x+1,6-round(half*.2),depth,deep)
     .b(x,yr,depth-1,x+1,yr+2+(x%3===0?0:1),depth+1,half>6?fur:root);
   if(half>6)vox.b(x,-6+floor(half/3),14,x+1,6-floor(half/5),depth+1,fur)
 }
}

export function bearFace(f,side,frame,[deep,dark,fur,light,cream]){
 const band=(x,y,z,X,Y,Z,color)=>f.b(side<0?-X:x,y,z,side<0?-x:X,Y,Z,color);
 const tip=between(fur,light,.61),mask=between(dark,fur,.53);
 // Deep-set eyes, an arch above each socket and a short pale bridge.
 band(4,-4,-3,6+Number(frame>0),2,5,fur);
 band(5,-3,-1,6+Number(frame===2),1,4,mask);
 band(4,-2,4,6,3,6,mask);
 band(3,1,6,6,3,7,dark);
 band(2,3,4,5,5,8,fur);
 band(4,4,0,6,5,6,tip);
 band(2,0,6,3,3,9,light);
 band(3,-2,6,4,1,10,tip);
 band(3,-4,9,4,-2,12,light);
 band(2,-2,10,3,-1,13,cream);
 band(0,-3,12,2,-1,14,deep);
 band(1,-2,12,3,0,14,'211b20');
 band(0,-1,12,2,0,14,'514344');
 band(0,0,9,2,1,12,light);
 band(0,1,7,2,2,9,tip)
}

export function bearEar(e,[ink,deep,fur]){
 const inner=between(deep,fur,.59);
 for(let j=0;j<10;j++){
   const width=j<2?4:j<6?5:j<8?4:j===8?3:2;
   e.b(-width,j,-3,width,j+1,2,j>=8?fur:ink);
   if(j>0&&j<8)e.b(1-width,j,1,width-1,j+1,3,deep);
   if(j>1&&j<7)e.b(2-width,j,2,width-2,j+1,3,j>5?inner:ink)
 }
}
export function bearLimbs(thigh,shin,front,frame,knee,ankle,[,deep,fur,light]){
 const root=between(deep,fur,.55),top=between(fur,light,.387);
 const w=4+(front&&frame===2?1:0);
 thigh.b(-w,-knee+1,-5,w,2,6,fur,1).b(-w,-knee,-4,w,4-knee,6,root,1);
 if(front){
   thigh.b(-w-1,-6,-4,w+1,3,4,fur,2);
   for(const s of [-1,1]){
     const x=s<0?-w-1:w;
     thigh.b(x,-4,1,x+1,1,4,top).b(x,-6,-2,x+1,-2,1,root)
   }
 }
 const a=w-1;
 shin.b(-a,-ankle+1,-3,a,2,4,deep,1).b(-a,-2,-3,a,2,4,root,1);
 if(front&&frame)shin.b(-a,1-ankle,-2,a,0,3,deep,1)
}

// On its side the shoulder is wider than the hip. Roll the chest onto
// both contours, tuck the lower elbow and allow the head to settle.
export function settleBear(d,drop){
 const {rig,k,bulk,side,zones:{head}}=d;
 rig.position.y+=k*(1.14*bulk-.306)*drop;
 rig.rotation.x-=.103*drop;
 head.position.x=-side*(2.89+.63*bulk)*drop;
 head.rotation.y-=side*(.15+.029*bulk)*drop;
 const fore=rig.getObjectByName('Hip'+(-side)+'/1');
 const tuck=bulk===0?1.55:.56;
 fore.position.x=-rig.getObjectByName('Hip'+side+'/1').position.x+side*(tuck+.204)*drop;
 fore.rotation.z-=side*(.058+.028*bulk)*drop;
 const rear=rig.getObjectByName('Hip'+(-side)+'/-1');
 rear.position.x=-rig.getObjectByName('Hip'+side+'/-1').position.x+side*tuck*drop;
 rear.rotation.z+=side*(.004-.045*bulk)*drop
}
