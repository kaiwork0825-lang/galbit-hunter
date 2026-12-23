// Hand-lettered on the same 27-row grid as the opening art in the
// overhead edition. Draw once so the title is ready before fonts load.
export function goldTitle(){
 const w=160,h=27,ink=new Uint8Array(w*h);
 function block(x,y,width,height){
   for(let j=y;j<y+height;j++)ink.fill(1,j*w+x,j*w+x+width)
 }
 // 사
 block(6,1,5,8);
 for(let j=0;j<15;j++){
   const d=Math.round((j/14)**1.4*5.65);
   block(6-d,8+j,5,1);block(6+d,8+j,5,1)
 }
 block(19,0,4,27);block(23,10,4,4);
 // 냥
 block(30,0,4,12);block(34,9,9,3);
 block(45,0,4,13);block(49,2,4,3);block(49,8,4,3);
 for(let j=0;j<13;j++){
   const a=Math.min(j,12-j),d=[5,3,2,1,1,0,0][a],r=[0,0,0,3,5,6,6][a];
   block(30+d,14+j,10-d-r,1);block(40+r,14+j,10-d-r,1)
 }
 // 꾼
 for(const x of [56,67]){block(x,0,9,3);block(x+5,3,4,7)}
 block(54,12,23,3);block(64,15,4,6);block(56,17,4,10);block(60,23,16,4);
 // 이, 야. Keep the counters open even at phone size.
 for(const x of [85,111]){
   for(let j=0;j<22;j++){
     const a=Math.min(j,21-j),d=[5,3,2,1,1,0,0,0,0,0,0][a];
     if(a<4)block(x+d,1+j,16-2*d,1);
     else{
       const t=a===4?6:a===5?5:4;
       block(x+d,1+j,t-d,1);block(x+16-t,1+j,t-d,1)
     }
   }
   block(x+19,0,4,27)
 }
 block(134,5,4,4);block(134,14,4,4);
 // 기
 block(140,1,13,4);block(148,5,5,4);
 for(let j=0;j<14;j++){
   const d=Math.round((j/13)**1.85*8);
   block(148-d,9+j,5,1)
 }
 block(156,0,4,27);

 const canvas=document.createElement('canvas');
 canvas.width=w*3+18;canvas.height=h*3+29;
 const g=canvas.getContext('2d');
 g.translate(9,9);
 const set=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&ink[y*w+x];
 const box=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
 // Build the stepped outline from whole runs so the shadow stays even.
 for(const [r,drop,colour]of [[5,10,'#1a101e99'],[5,8,'#25121c'],[4,5,'#31111c'],
   [5,1,'#2b1920'],[4,0,'#301c25'],[2,5,'#864121'],[1,4,'#c46925'],[1,2,'#722e21'],[1,0,'#773617']]){
   const s=Math.max(0,r-2);
   for(let y=0;y<h;y++)for(let x=0;x<w;){
     if(!set(x,y)){x++;continue}
     const left=x;
     while(set(x,y))x++;
     box(left*3-r,y*3+drop-s,(x-left)*3+2*r,3+2*s,colour);
     box(left*3-s,y*3+drop-r,(x-left)*3+2*s,3+2*r,colour)
   }
 }
 const face=g.createLinearGradient(0,0,0,h*3);
 face.addColorStop(0,'#fffad5');face.addColorStop(.45,'#ffde87');
 face.addColorStop(.46,'#ffd16a');face.addColorStop(1,'#ef942b');
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   if(!set(i,j))continue;
   const x=i*3,y=j*3;
   box(x,y,3,3,face);
   if(!set(i-1,j))box(x,y,1,3,'#fff2ae');
   if(!set(i+1,j))box(x+2,y,1,3,j<12?'#f5b54b':'#df762b');
   if(!set(i,j-1))box(x,y,3,1,j<16?'#fffff3':'#ffe999');
   if(!set(i,j+1))box(x,y+2,3,1,j<11?'#e68830':'#bf5a21')
 }
 return canvas
}
