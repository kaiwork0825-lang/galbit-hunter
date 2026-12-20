// Exercise the outdoor effects on a new, isolated save. No mouse events.
module.exports=async function natureCheck({ev,key,step}){
 for(const k of ['Enter','Enter','k'])await key(k);
 await step(.16);
 const result=await ev(()=>{
   const {c,s,e,v,draw,step,ui}=review;
   const check=(ok,why)=>{if(!ok)throw Error(why)};
   const gl=v.gpu.getContext(),u=v.uniforms;
   const bird=v.scene.getObjectByName('갈대숲 멧새');
   const fireflies=v.scene.getObjectByName('갈대밭 반딧불이');
   const mist=v.scene.getObjectByName('물안개');
   Object.assign(s,{stowed:true,down:1,crouch:true});
   ui.hide=true;
   function visit(x,y){
     Object.assign(c.hero,{x,y});step(.07);
     e.position.set(x/8,s.y+1.61,y/8);
     e.fov=59;e.updateProjectionMatrix()
   }
   function view(hour,t,rain=0){
     Object.assign(c.weather,{cover:.07,rain,wind:.23,wet:0,fog:0,snow:0,pulse:0,cloud:6,drift:3});
     c.sun=Daylight.path(hour);s.time=t;draw(true);
     check(!gl.getError(),'outdoor WebGL pass')
   }
   visit(209,435);view(.34,5);
   check(bird.visible&&bird.count>0&&!mist.visible&&!fireflies.visible,'dry midday');
   const perch=bird.instanceMatrix.array[13];
   s.shots++;view(.34,5.4);
   check(bird.visible&&bird.instanceMatrix.array[13]>perch+.25,'bird takes flight');
   view(1.041,8);
   check(!bird.visible&&fireflies.visible&&fireflies.geometry.drawRange.count>0,'night bank');
   view(1.041,9,.9);check(!fireflies.visible,'rain stops fireflies');
   visit(317,393);view(.29,10);
   const swim=v.beforePaint[0],b=u.shoals.value[0];
   for(let i=1;i<=60;i++)swim(e.position,10+i/60);
   check(b.w>.2,'nearby fish');
   const radius=()=>Math.sqrt(b.z);
   const rest=radius();u.wakes.value[0].set(b.x,b.y,11);
   for(let i=1;i<=30;i++)swim(e.position,11+i/60);
   const panic=radius();
   for(let i=31;i<=240;i++)swim(e.position,11+i/60);
   check(panic>rest+.2&&panic>radius()+.2,'fish scatter and regroup');
   visit(251,420);
   const face=yaw=>{e.rotation.set(-6*Math.PI/180,-yaw*Math.PI/180,0,'YXZ');e.updateMatrixWorld()};
   face(116);view(.105,16);
   check(mist.visible&&mist.geometry.instanceCount>0,'dawn mist over water');
   const frame=()=>{
     const a=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
     gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,a);
     return a
   };
   // One quarter of a pixel of camera rotation. Count abrupt luma changes
   // and ensure the result still contains many distinct high-contrast edges.
   const a=frame(),matrix=u.toMirror.value.clone();
   face(116.046);v.paint(16,false);
   const b2=frame();
   check(matrix.equals(u.toMirror.value),'small turn reuses reflection');
   const luma=(a,i)=>a[i]*.25+a[i+1]*.625+a[i+2]*.125;
   let changed=0,edges=0;
   for(let i=4;i<a.length;i+=4){
     if(Math.abs(luma(a,i)-luma(b2,i))>28)changed++;
     if(Math.abs(luma(a,i)-luma(a,i-4))>28)edges++;
   }
   check(edges>3000&&changed>0&&!gl.getError(),'detailed moving view');
   if(v.gpu.capabilities.maxSamples>=4)check(changed<9200,'subpixel shimmer '+changed);
   return {shoalMetres:[rest,panic,radius()].map(x=>+x.toFixed(2)),changed,edges}
 });
 console.log('대낮과 새벽 물안개 · 멧새 이륙 · 비와 반딧불이 · 피라미와 파문 · 미세 회전',result)
}
