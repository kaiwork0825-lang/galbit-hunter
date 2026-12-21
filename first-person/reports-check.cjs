const assert=require('node:assert/strict');

module.exports=async({ev,fast,press})=>{
 const tip=()=>ev(()=>{
   const {c,v}=review,m=c.tale.modal;
   const board=v.scene.getObjectByName('유림의 관찰판');
   const stick=board.parent.parent.getObjectByName('지도에 댄 나뭇가지');
   const leaf=board.getObjectByName('두 사람이 그린 범');
   const p=leaf.worldToLocal(stick.getWorldPosition(stick.position.clone()));
   const {width,height}=leaf.geometry.parameters;
   const point=[(p.x/width+.5)*414,(.5-p.y/height)*276];
   const rise=leaf.geometry.attributes.position.getY(44*9+4)+height*.5;
   return {point,rise,visible:leaf.visible,at:m?.at,age:c.now-m?.reportTime,choice:m?.lines[0]}
 });
 for(const [dt,x,y] of [[1.064,91,122],[1.16,277,119],[1.443,84,251],[1.51,327,251]]){
   await fast(dt);
   const d=await tip();
   assert(d.visible&&d.at===0&&d.choice.includes('직접 그리셨군요')&&d.rise<.001);
   assert(Math.hypot(x-d.point[0],y-d.point[1])<13,'researcher missed note '+JSON.stringify(d))
 }
 assert(await ev(()=>{
   const {v,c}=review,m=c.tale.modal;
   if(m.handEnd||c.tale.q.studies.falls.length!==7200)return false;
   const image=v.scene.getObjectByName('두 사람이 그린 범').material.map.image;
   const raw=atob(c.tale.q.studies.falls);
   const colors=[0x291918,0x4e3225,0x725137,0x977447,0xae8c5b,0xc5a16a,0xd4b77e,0xe1c590,0xeace98,0xf2d8a3,0xf6dfae,0xffedbf,0x744027,0x9a5128,0xbe7434,0xe4a451];
   const d=image.getContext('2d').getImageData(190,60,204,107).data;
   // Match the browser's choice of pixel at exact half-texel ties.
   const paper=document.createElement('canvas');paper.width=204;paper.height=107;
   const g=paper.getContext('2d'),original=g.createImageData(144,75);
   for(let i=0;i<144*75;i++){
     const b=raw.charCodeAt(i>>1),color=colors[i%2?b&15:b>>4];
     original.data[4*i]=color>>16;original.data[4*i+1]=color>>8&255;
     original.data[4*i+2]=color&255;original.data[4*i+3]=255
   }
   g.putImageData(original,0,0);
   g.imageSmoothingEnabled=false;g.drawImage(paper,0,0,144,75,0,0,204,107);
   const ref=g.getImageData(0,0,204,107).data;
   return d.every((value,i)=>value===ref[i])
 }),'the report carries the actual recorded tiger');
 await fast(2.282);
 await press('e');await fast(.292);
 const fold=await tip();
 assert(fold.at===1&&fold.visible&&fold.rise>3&&fold.rise<10,'page folded '+JSON.stringify(fold));
 return async()=>assert(!(await tip()).visible,'no paper in front of the hide map')
}
