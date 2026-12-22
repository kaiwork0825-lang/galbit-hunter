import {smooth,sin,clamp,mix,round,damp} from '../land.mjs';

// A 4:3 opening inside the viewfinder. Sample the rendered world before
// the HUD and shutter curtain. No pointer, labels or subtitles go on paper.
const fx=200,fy=60,fw=560,fh=420;
const amber='#ffcc78',cream='#ffecca',brown='#301d18';
const shooting=m=>m?.film==='prologue'&&!m.tin&&m.prompt===1&&!m.queued;
const chosen=new Map();
function expose(canvas){
 const sheet=document.createElement('canvas');
 sheet.width=384;sheet.height=288;
 const g=sheet.getContext('2d',{alpha:false});
 g.imageSmoothingEnabled=false;
 g.drawImage(canvas,canvas.width*fx/960,canvas.height*fy/540,canvas.width*fw/960,canvas.height*fh/540,0,0,384,288);
 for(const [mime,q] of [['image/webp',.932],['image/jpeg',.78],['image/jpeg',.59]]){
    const uri=sheet.toDataURL(mime,q);
    if(uri.startsWith('data:'+mime)&&uri.length<62500)return {uri,sheet}
 }
 return {sheet}
}
export function button(m,g,d,n,x,y,w,label,hot=false,h=39){
 const on=m.hot===n;
 d.cut(x-2,y-2,w+4,h+6,'#100e12cb',5);
 d.cut(x,y,w,h,hot?on?'#ffe1a4':'#edb659':on?'#68452c':'#30201dec',4);
 d.rect(x+6,y,w-12,1,hot?'#ffe4ab':'#b57a47');
 d.word(label,x+w/2,y+h/2+1,15,hot?brown:cream,'center',0);
 m.buttons.push({i:n,x,y,w,h})
}
function corners(g,d,x,y,w,h,len,color){
 for(const i of [-1,1])for(const j of [-1,1]){
   const l=x+(i>0?w:0),t=y+(j>0?h:0);
   d.rect(l-(i>0?len:0),t,len,2,color);
   d.rect(l,t-(j>0?len-2:0),2,len,color)
 }
}
export function portrait(c,canvas){
 let drag=null;
 const fillWallet=m=>m.replay&&!c.tale.q.firePortrait&&!!m.camera?.print?.uri;
 function open(m){
   if(!shooting(m)||m.camera)return;
   m.lowerLens=null;
   m.camera={age:0,zoom:1.2,mag:1,x:0,y:0,pan:0,tilt:0,call:-8,print:null,ready:false};
   m.buttons=[];m.early=false;MarshAudio.play('glovePick',.08)
 }
 function leave(m,keep){
   const a=m.camera;
   if(keep&&a.print?.uri&&(!m.replay||fillWallet(m))){
     const p=a.print;
     m.pocket=p;m.printRequest=m.air;
     c.tale.q.firePortrait=p.uri;
     c.tale.q.portraitWave=!!p.wave;
     c.portrait.onKeep?.(p);
     chosen.clear();chosen.set(p.uri,p.sheet);
     c.saveRequested=true
   }
   const {mag,pan,tilt,age}=a;
   m.lowerLens={mag,pan,tilt,age,at:m.air};
   m.camera=null;m.buttons=[];m.waited=8.18;m.early=false;drag=null;
   MarshAudio.play('mapFold',-.16)
 }
 function pans(a,x,y){
   if(!a||a.print||a.ready)return;
   a.x=clamp(a.x+x,-1,1);a.y=clamp(a.y+y,-1,1)
 }
 function zoom(a,d){
   if(a&&!a.print&&!a.ready)a.zoom=clamp(round((a.zoom+d)*10)/10,1,2.4)
 }
 function key(m,k){
   if(!shooting(m))return false;
   if(!m.camera){
     if(k!=='KeyK')return false;
     open(m);return true
   }
   const a=m.camera;
   if(k==='Escape'||k==='KeyK')leave(m,false);
   else if(a.print){
     if(k==='KeyR'){a.print=null;MarshAudio.play('page')}
     else if(k==='KeyP'&&a.age-a.at>.25&&fillWallet(m))leave(m,true);
     else if(['Enter','Space','KeyE'].includes(k)&&a.age-a.at>.25)leave(m,!m.replay)
   }else if(k==='ArrowLeft'||k==='KeyA')pans(a,-.195,0);
   else if(k==='ArrowRight'||k==='KeyD')pans(a,.195,0);
   else if(k==='ArrowUp'||k==='KeyW')pans(a,0,-.195);
   else if(k==='ArrowDown'||k==='KeyS')pans(a,0,.195);
   else if(k==='Equal'||k==='NumpadAdd')zoom(a,.2);
   else if(k==='Minus'||k==='NumpadSubtract')zoom(a,-.2);
   else if(k==='KeyF'&&a.age-a.call>2.1){
     a.call=a.age;m.wavedAt=m.air;MarshAudio.play('glovePick',-.23)
   }else if(['Enter','Space','KeyE'].includes(k)&&a.age>.18)a.ready=true;
   return true
 }
 function tap(m,i){
   if(!shooting(m))return false;
   const command={31:'KeyK',32:'KeyE',33:'KeyF',34:'Equal',35:'Minus',36:'Escape',37:'KeyR',38:'KeyP'};
   return key(m,command[i]||(!c.pointer.touch&&m.camera&&!m.camera.print?'KeyE':''))
 }
 function tick(m,dt){
   const a=m.camera;
   m.time=8.602;m.air+=dt;m.idle+=dt;a.age+=dt;
   const elapsed=a.age-a.call;
   if(elapsed>=.887&&elapsed-dt<.887)MarshAudio.play('friendLaugh',-.12);
   a.pan=damp(a.pan,a.x,13,dt);a.tilt=damp(a.tilt,a.y,13,dt);
   a.mag=damp(a.mag,a.zoom,8.51,dt)
 }
 function frame(m,eye,target,guest,fov){
   const a=m.camera||m.lowerLens;
   if(!a)return fov;
   const k=smooth(.016,.398,a.age)*(m.camera?1:smooth(.364,0,m.air-a.at));
   if(!m.camera&&!k){m.lowerLens=null;return fov}
   // Lean round the near side of the fire as the finder comes up.
   eye.position.x+=.224*k;eye.position.z-=.303*k;
   target.x=mix(target.x,guest.x+.082,k);
   target.y=mix(target.y,guest.y+1.038+.006*sin(m.air*1.98),k);
   target.z=mix(target.z,guest.z+.12,k);
   eye.lookAt(target);
   eye.rotateY(-.212*k*a.pan/a.mag);
   eye.rotateX(-.152*k*a.tilt/a.mag);
   return mix(fov,42.7/a.mag,k)
 }
 function shutter(m){
   const a=m.camera;
   if(!a?.ready)return;
   a.ready=false;a.at=a.age;
   MarshAudio.grove('shutter');
   const pose=a.age-a.call;
   a.print={...expose(canvas),wave:pose>.63&&pose<2.76};
   m.buttons=[]
 }
 function panel(g,d,m){
   if(!shooting(m))return;
   const a=m.camera,mobile=c.pointer.touch,key=k=>mobile?'':k+'   ';
   if(!a){
     g.save();g.globalAlpha=Math.min(1,m.waited*6);
     button(m,g,d,31,42,444,202,key('K')+(m.replay?'도윤 사진 찍어 보기':m.pocket||c.tale.q.firePortrait?'사진 다시 찍기':'도윤 사진 찍기'));
     g.restore();
     const since=m.air-m.printRequest;
     if(m.pocket&&(c.walletNotSaved||c.saveError)){
        d.cut(142,340,676,46,'#201516e3',5);
        d.word('사진을 저장하지 못했어요. 이 기기의 저장 공간을 확인하세요.',480,364,17,cream,'center',0);
     }else if(since>.287&&since<3.973&&m.waited>8){
        g.save();g.globalAlpha*=smooth(.287,.582,since)*smooth(3.973,3.394,since);
        d.cut(267,340,426,46,'#201516e3',5);
        d.rect(270,345,2,36,'#c88342');
        d.word('도윤',289,364,16,amber,'left',0);
        d.word('내 것도 한 장 뽑아 줘. 산막에 걸게.',345,364,18,cream,'left',0,'journal');
        g.restore()
     }
     return
   }
   if(!a.print){
     const shade='#120f13dc';
     d.rect(0,0,fx,540,shade);d.rect(fx+fw,0,fx,540,shade);
     d.rect(fx,0,fw,fy,shade);d.rect(fx,fy+fh,fw,fy,shade);
     corners(g,d,fx,fy,fw,fh,29,'#ffecc1');
     d.word('모닥불 앞에서',fx,31,18,amber,'left',0,'journal');
     d.word(mobile?'사진 안을 끌어 구도 잡기':'마우스  ·  방향키로 구도 잡기',fx+fw,31,15,cream,'right',0);
     d.word('× '+a.zoom.toFixed(1),854,259,21,amber,'center',0);
     button(m,g,d,34,812,174,85,'',false,51);
     button(m,g,d,35,812,292,85,'',false,51);
     d.rect(844,198,21,3,cream);d.rect(853,189,3,21,cream);d.rect(844,316,21,3,cream);
     button(m,g,d,36,27,21,135,key(document.pointerLockElement?'K':'Esc')+'닫기');
     button(m,g,d,33,206,491,179,key('F')+'도윤아!');
     button(m,g,d,32,571,491,182,key('E')+'사진 찍기',true);
     if(a.age-a.call>.46&&a.age-a.call<2.235){
       d.word('“김치!”',480,511,21,cream,'center',1,'journal')
     }
     return
   }
   const t=a.age-a.at,u=smooth(0,.39,t),soft=smooth(.075,.865,t);
   d.rect(0,0,960,540,'#150e12bf');
   g.save();
   g.translate(480,229+465*(1-u));g.rotate(-.049+.128*(1-u));
   d.rect(-252,-193,522,421,'#00000083');
   d.rect(-260,-200,520,418,'#ecd6ab');
   d.rect(-258,-198,516,414,'#f8e7c2');
   d.rect(-241,-181,482,362,'#b59672');g.imageSmoothingEnabled=false;
   g.globalAlpha*=soft;g.drawImage(a.print.sheet,-240,-180,480,360);
   d.word('도윤이랑  ·  황금 습지',-238,199,16,'#5c3928','left',0,'journal');
   g.restore();
   if(t<.23){g.save();g.globalAlpha=1-smooth(.043,.226,t);d.rect(0,0,960,540,'#100d0f');g.restore()}
   if(t>.25){
     const empty=fillWallet(m);
     if(m.replay||!a.print.uri){
       d.cut(225,429,510,32,'#160f0cf3',4);
       d.word(empty?'지갑이 비어 있어요. 사진 한 장을 간직할 수 있습니다.':m.replay?'다시 보는 동안에는 지갑 사진이 바뀌지 않습니다.':'사진을 저장할 수 없습니다. 다시 찍어 보세요.',480,446,15,cream,'center',0)
     }
     button(m,g,d,37,empty?143:205,478,168,key('R')+'다시 찍기');
     if(empty)button(m,g,d,38,581,478,236,key('P')+'지갑에 한 장 간직하기');
     button(m,g,d,32,empty?342:550,478,208,key('E')+(m.replay?'회상 계속하기':a.print.uri?'지갑에 넣기':'그냥 돌아가기'),true);
     button(m,g,d,36,27,21,135,key(document.pointerLockElement?'K':'Esc')+'취소')
   }
 }
 const field=document.querySelector('#field');
 const state=()=>c.tale.modal?.camera;
 document.addEventListener('mousemove',ev=>{
   const a=state();if(!a||c.pointer.touch||a.age<.17||Math.abs(ev.movementX)>210||Math.abs(ev.movementY)>140)return;
   pans(a,ev.movementX/298,ev.movementY/211)
 });
 field.addEventListener('wheel',ev=>{
   const a=state();if(!a||ev.ctrlKey||ev.altKey||ev.metaKey||!ev.deltaY)return;
   ev.preventDefault();ev.stopImmediatePropagation();
   if(Math.abs(ev.deltaX)>=Math.abs(ev.deltaY))return;
   if(!a.last||ev.timeStamp-a.last>162||ev.deltaY*a.travel<0)a.travel=0;
   a.last=ev.timeStamp;
   a.travel+=ev.deltaY*(ev.deltaMode?30:1);
   if(Math.abs(a.travel)>=29){zoom(a,-.2*Math.sign(a.travel));a.travel=0}
 },{passive:false,capture:true});
 const pt=ev=>{
    const r=field.getBoundingClientRect();
    return {id:ev.pointerId,x:(ev.clientX-r.left)*960/r.width,y:(ev.clientY-r.top)*540/r.height}
 };
 field.addEventListener('pointerdown',ev=>{
    const a=state();if(!a||a.print||drag||ev.pointerType==='mouse')return;
    const p=pt(ev);
    if(p.x<fx||p.x>fx+fw||p.y<fy||p.y>fy+fh)return;
    c.pointer.touch=true;drag=p;ev.preventDefault();ev.stopImmediatePropagation();
    if(field.hasPointerCapture(ev.pointerId)||!ev.isTrusted)return;
    field.setPointerCapture(ev.pointerId)
 },true);
 field.addEventListener('pointermove',ev=>{
   if(ev.pointerId!==drag?.id||!state())return;
   const p=pt(ev);
   pans(state(),(drag.x-p.x)/230,(drag.y-p.y)/162);drag=p
 },true);
 for(const event of ['pointerup','pointercancel','lostpointercapture'])field.addEventListener(event,ev=>{
    if(ev.pointerId===drag?.id)drag=null
 },true);
 return {key,tap,tick,frame,shutter,panel}
}

const valid=uri=>typeof uri==='string'&&uri.length<62500&&/^data:image\/(?:webp|jpeg);base64,[a-zA-Z0-9+/]+=*$/.test(uri);
export function pocket(q){
 const uri=q.firePortrait;
 if(!valid(uri))return null;
 const cached=chosen.get(uri);
 if(cached)return {sheet:cached,visible:true,ready:Promise.resolve(true)};
 const sheet=document.createElement('canvas');sheet.width=384;sheet.height=288;
 const img=new Image();
 const ready=new Promise(resolve=>{
   img.onload=()=>{
     if(img.naturalWidth!==384||img.naturalHeight!==288){resolve(false);return}
     sheet.getContext('2d').drawImage(img,0,0);
     chosen.clear();chosen.set(uri,sheet);resolve(true)
   };
   img.onerror=()=>resolve(false);
   img.src=uri
 });
 return {sheet,ready}
}
