// A pressed specimen and its standing parent share one cut. Dimensions
// are integer voxels, with the cut stem at the origin and +Y up.
export function herbShape(kind,voxel){
 const ears=kind==='pheasant',alpine=kind==='ibex',reed=kind==='moose';
 const stem=ears?0xae7424:alpine?0x65683c:reed?0x416238:0x5f6f1e;
 const leaf=ears?0xc2972a:alpine?0x67964a:reed?0x328357:0x79a633;
 const light=ears?0xffce57:alpine?0xb2c985:reed?0x7ac47b:0xb3d645;
 const bite=ears?0xffda93:alpine?0xebdfa6:reed?0xdbda80:0xffeb87;
 const cell=(x,y,z,w,h,col)=>voxel(x,y,z,w,h,1,col);
 const path=y=>Math.round(1.78*Math.sin(.14*y-.7));
 for(let j=0;j<(ears?31:24);j++){
   const x=path(j);
   cell(x-1,j,0,2,1,stem);
   cell(x,j,1,1,1,j%7?light:bite)
 }
 if(ears){
   for(let j=0;j<8;j++){
     const s=j%2?1:-1,Y=17+j*2,X=path(Y);
     if(j===4||j===5){
       cell(X+2*s-1,Y,1,2,1,0x85642b);continue
     }
     cell(X+2*s-2,Y,1,4,2,0xa36219);
     cell(X+3*s-1,Y+1,2,3,2,j%2?0xe89b24:0xf6b440);
     cell(X+3*s,Y+2,3,1,1,0xffe8a4);
     cell(X+4*s,Y+3,0,1,4,bite)
   }
 }
 const blade=(sx,sy,dir,len,reach,width,nicked)=>{
   for(let j=0;j<len;j++){
     const f=j/len;
     const x=sx+Math.round(dir*reach*f**1.31),y=sy+j;
     const w=Math.ceil(width*Math.sin(3.12*f)**.77);
     for(let i=-w;i<=w;i++){
       const notch=nicked&&((j>len-7&&j<len-2&&i*dir>0&&i*dir>Math.abs(len-4-j)-1)||
         (j>=len-2&&i<=0&&i>=-1));
       if(notch)continue;
       const col=j===len-1&&nicked?bite:i===0?light:i<0?stem:leaf;
       cell(x+i,y,0,1,1,col);
       if(i===0&&j%5<4)cell(x,y,1,1,1,light)
     }
   }
 };
 blade(path(5),5,-1,ears?10:alpine?8:14,ears?8:10,ears?1:alpine?4:2,false);
 blade(path(9),9,1,alpine?9:11,7,ears?1:alpine?4:2,alpine);
 if(!ears)blade(path(14),14,-1,alpine?14:19,reed?1:4,alpine||reed?5:4,true)
}
export const plantTitle=kind=>kind==='pheasant'?'쪼다 남긴 이삭':kind==='moose'?'뜯긴 물풀':kind==='ibex'?'바위틈 잎':'뜯긴 풀잎';
