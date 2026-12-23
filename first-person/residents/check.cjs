const assert=require('node:assert/strict');

module.exports=async({ev,key})=>{
 for(const k of ['Enter','Enter','k'])await key(k);
 const {cast}=await import('./cast.mjs');
 const report=await ev(async()=>{
   const {c,s,v,game,step}=review;
   const sheet=document.getElementById('residentSheet');
   await sheet.decode();
   const g=document.createElement('canvas').getContext('2d');
   const size=sheet.naturalWidth/3;
   g.canvas.width=g.canvas.height=size;
   const cards=new Set(),heads=new Set(),coats=new Set(),names=[],glasses=[];
   // Project the front of each quad onto a half-block grid. The outlines
   // ignore colour, lighting, and the order in which the quads were drawn.
   function shape(mesh,head){
     const {position:p,normal:n}=mesh.geometry.attributes;
     const cells=new Set(),rim=new Set();
     for(let j=0;j<p.count;j+=4){
       if(n.getZ(j)<.99)continue;
       for(let x=2*p.getX(j);x<2*p.getX(j+2);x++)
       for(let y=2*p.getY(j);y<2*p.getY(j+2);y++){
         if(!head||y>14)cells.add(128*x+y);
         if(head&&p.getZ(j)===9.5)rim.add(128*x+y)
       }
     }
     const outline=[...cells].sort((a,b)=>a-b).join();
     if(!outline)throw Error('empty '+mesh.name);
     // Both upper and lower rims and the bridge, independent of frame colour.
     const framed=[[-8,13],[-8,3],[8,13],[8,3],[0,9]].every(([x,y])=>rim.has(128*x+y));
     return {outline,framed}
   }
   c.runSeed=917;c.frontier.permit=7;c.roaming.settle();c.peril.grace=300;
   const paint=v.paint;
   v.paint=t=>v.uniforms.clock.value=t;
   try{
     for(const [i,a]of Villagers.folks.entries()){
       names.push(a.name);
       c.book.close();c.tale.close();c.conversation=Conversation.create(c);
       Object.assign(c.hero,{x:a.x,y:a.y+16});game.reset();
       Object.assign(s,{yaw:0,pitch:-.14,time:40,spent:40,down:1,stowed:true,permit:7});
       // Workers can bow over their tools. Take eye height once they
       // have put those down and turned to address the player.
       game.camera(0);step(.12);c.book.open(a);step(.115);step(1.1);step(.11);
       const rig=v.scene.getObjectByName('Resident'+i);
       if(!rig?.visible||a.look!==i||c.storyFacing?.person!==a)throw Error(a.name+' missing on site');
       const y=rig.getObjectByName('Eyes').getWorldPosition(rig.position.clone()).y-rig.position.y;
       if(!(y>1.55&&y<1.67))throw Error(a.name+' eye height '+y);
       const face=shape(rig.getObjectByName('Face'),true);
       if(face.framed)glasses.push(a.name);
       heads.add(face.outline);coats.add(shape(rig.getObjectByName('Jacket'),false).outline);
       Conversation.portrait(g,a,0,0,size);
       const card=g.canvas.toDataURL();
       g.drawImage(sheet,i%3*size,Math.floor(i/3)*size,size,size,0,0,size,size);
       if(card!==g.canvas.toDataURL())throw Error('portrait mismatch '+a.name);
       cards.add(card)
     }
   }finally{v.paint=paint}
   const shop=v.scene.getObjectByName('태수');
   if(!shop?.getObjectByName('깃털 모자')||!shop.getObjectByName('흰 수염'))throw Error('outfitter');
   return {names,glasses,counts:[heads.size,coats.size,cards.size],rows:sheet.naturalHeight/size,
     saved:localStorage.getItem('goldmarsh.expedition.v1')}
 });
 assert.deepEqual(report.names,cast.map(p=>p.name));
 assert.deepEqual(report.glasses,['윤호','유림']);
 assert.deepEqual(report.counts,[24,24,24]);
 assert.equal(report.rows,8);
 assert.equal(report.saved,'2D preserved');
 console.log('마을 주민 · 머리 윤곽, 옷 윤곽, 초상화',report.counts,'안경',report.glasses)
}
