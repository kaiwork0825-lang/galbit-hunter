// Store actual camera frames as blobs. The album has its own database so
// even a full roll never consumes the localStorage budget of a saved hunt.
export function filmRoll(refresh){
 const frames=[],limit=24;
 let db,ready=false,warning='',saving=false;
 function unpack(photo){
   const img=new Image();
   img.onload=refresh;img.src=URL.createObjectURL(photo.blob);
   return {photo,img}
 }
 function unavailable(){
   warning='브라우저 저장 불가  ·  사진을 내려받아 보관하세요';
   ready=true;db=null;refresh()
 }
 try{
   const opening=indexedDB.open('fp.goldenMarsh.photos',1);
   opening.onupgradeneeded=()=>opening.result.createObjectStore('film',{keyPath:'id'});
   opening.onerror=opening.onblocked=unavailable;
   opening.onsuccess=()=>{
     if(ready){opening.result.close();return}
     db=opening.result;db.onversionchange=()=>{db.close();unavailable()};
     const request=db.transaction('film').objectStore('film').getAll();
     request.onerror=unavailable;
     request.onsuccess=()=>{
       for(const p of request.result.reverse())if(p.blob instanceof Blob)frames.push(unpack(p));
       ready=true;refresh()
     }
   }
 }catch{unavailable()}
 function write(op,key,done){
   if(!db)return done(false);
   try{
     const tx=db.transaction('film','readwrite');
     tx.objectStore('film')[op](key);
     tx.oncomplete=()=>done(true);tx.onabort=()=>done(false)
   }catch{done(false)}
 }
 function save(canvas,stamp,done){
   saving=true;
   function result(blob){
     if(!blob){saving=false;done('사진을 담지 못했습니다.');return}
     const photo={...stamp,blob,id:Math.max(Date.now(),(frames[0]?.photo.id||0)+1)};
     const frame=unpack(photo);frames.unshift(frame);
     write('add',photo,ok=>{
       saving=false;frame.unsaved=!ok;
       done(ok?stamp.echo?'사진과 소리를 함께 담았습니다.':'사진첩에 담았습니다.':'임시 보관  ·  사진첩에서 내려받으세요')
     })
   }
   try{canvas.toBlob(result,'image/png')}catch{result(null)}
 }
 function remove(frame,done){
   if(!frame||saving)return;
   saving=true;
   function finish(ok){
     saving=false;
     if(!ok){done('사진을 지우지 못했습니다.');return}
     frames.splice(frames.indexOf(frame),1);
     URL.revokeObjectURL(frame.img.src);done('')
   }
   if(frame.unsaved)finish(true);else write('delete',frame.photo.id,finish)
 }
 function download(frame){
   if(!frame)return;
   const {photo:p,img}=frame,a=document.createElement('a');
   a.download=[document.title,p.place,p.title,p.id].join(' · ')+'.png';
   a.href=img.src;a.click()
 }
 return {frames,save,remove,download,limit,get ready(){return ready},get warning(){return warning},get saving(){return saving}}
}
