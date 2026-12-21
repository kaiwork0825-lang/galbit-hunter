import {companionInFrame,insideGlass} from './lake-sails.mjs';
import {bearing} from './bearings.mjs';
import {localTime} from './field-hud.mjs';
import {floorY,wet,round,hypot,clamp,max,atan2,PI} from './land.mjs';
import {holdingPrint} from './held-print.mjs';

const bearingTo=(a,b)=>bearing(atan2(b.x-a.x,a.y-b.y))+'쪽';
const length=(a,b)=>hypot(b.x-a.x,b.y-a.y)/8;
const waterAt=a=>wet(a.x/8,a.y/8)&&floorY(a.x/8,a.y/8)<.021;

// A short answer to the question in Contracts.reply. Do not infer a
// direction of travel from a resting pose, or an injury from folded wings.
function answer(q,f){
 const here=f.side+' '+f.near+'m',way=f.travel;
 if(f.obscured)return here+'에서 잠깐 봤어요. 가려져서 자세한 모습은 못 봤어요.';
 switch(q.kind){
   case 'duck':
     if(f.together)return here+'에서 두 마리가 마주 보고 떠 있었어요. 갈색 깃을 가진 녀석도요.';
     return here+'에서 봤어요. '+(f.flight?'물 위로 날아갔어요.':
       f.feeding?'고개를 숙여 먹이를 찾았어요.':
       f.water?way?way+'으로 헤엄쳤어요.':'물 위에 떠 있었어요.':
       way?way+'으로 걸어갔어요.':'뭍에서 쉬고 있었어요.');
   case 'otter':
     return '여기서 '+here+'쯤 가니 '+(f.fish?'피라미를 물고 물 위로 올라왔어요.':
       f.leap?'피라미가 튄 쪽으로 고개를 돌렸어요.':f.dive?'물속으로 머리를 쑥 집어넣었어요.':
       f.water?'물살 사이로 머리를 내밀고 있었어요.':'물 밖에 나와 있었어요.');
   case 'lynx':
     return f.favor?'오른쪽 뒷발이요. '+(way?'디디자마자 다시 들었어요.':'그 발에 무게를 싣지 않았어요.'):
       '어느 발을 저는지까지는 보이지 않았어요.';
   case 'wolf':
     return f.spring?here+'쯤 가면 이끼 낀 돌 틈에 샘이 있어요. 거기서 물을 핥아 마셨어요.':
       here+'에서 '+(f.drink?'고개를 숙이고 물을 마셨어요.':
       f.water?'물에 들어가 있었어요. 마시는 건 못 봤어요.':'봤어요. 물을 마시지는 않았어요.');
   case 'swan':
     return f.wings?f.flock?'다른 고니가 날아간 뒤, 물 위에서 두 날개를 활짝 폈어요.':'네. 양쪽 날개를 한껏 펴는 걸 봤어요.':
       f.cutWing?'날개를 들었는데, 날개 끝까지는 안 보였어요.':f.flight?'두 날개를 펴고 나는 건 봤어요.':
       f.unfold?'날개를 살짝 들었어요. 활짝 펴는 건 못 봤어요.':'날개를 펴는 모습까지는 못 봤어요.';
   case 'reindeer':
     if(way&&f.followers)return f.clock+' 무렵에 '+way+'으로 걸었어요. 뒤에 '+(f.followers>1?'두':'한')+' 마리가 더 따라갔어요.';
     return way?way+'으로 '+(f.fast?'달려갔어요.':'걸어갔어요.')+' '+f.clock+' 무렵이에요.':
       here+'에 있었어요. 제가 볼 때는 움직이지 않았어요.';
   case 'bear':
     if(f.incoming)return '벌통 '+f.incoming+' 숲에서 나왔어요. '+(f.honey?'앞발을 걸치고 꿀을 핥았어요.':'그쪽에 울타리를 치세요.');
     if(f.honey)return '벌통에 앞발을 올리고 꿀을 핥았어요. 오는 길은 놓쳤어요.';
     return way?way+'으로 걷는 건 봤는데, 어디서 왔는지는 놓쳤어요.':
        here+'에서 쉬고 있었어요. 어느 쪽에서 왔는지는 못 봤어요.';
   case 'croc':
     if(f.ford)return '징검돌 사이로 콧등을 내밀었어요. 오늘은 나무다리로 건너세요.';
     return here+'에서 봤어요. '+(f.water?'수면에 바짝 붙어 있었어요.':'물 밖에 나와 있었어요.')
 }
}
const images=new WeakMap();
export function photograph(note){
 if(!note?.fieldPlate||typeof note.fieldPlate!=='string'||note.fieldPlate.length>14000||!/^data:image\/(?:webp|jpeg);base64,/.test(note.fieldPlate))return;
 let img=images.get(note);
 if(!img||img.src!==note.fieldPlate){
   img=new Image();images.set(note,img);img.src=note.fieldPlate
 }
 if(img.complete&&img.naturalWidth>0)return img
}

// Work from the same camera and posed body as the optical sight. Each
// attempt reads a 12 x 8 mask, never a full-size screenshot over WebGL.
function viewOf(v,game,b){
 const at=game.animals.center(b),d=max(.45,at.distanceTo(v.eye.position));
 at.project(v.eye);
 if(at.z<0||at.z>=1||Math.abs(at.x)>1||Math.abs(at.y)>1)return;
 const height=2*d*Math.tan(v.eye.fov*PI/360);
 const size={duck:1.07,otter:1.46,lynx:1.61,wolf:2.26,swan:2.78,reindeer:3.41,bear:2.92,croc:2.14}[b.kind]*(b.scale||1);
 const extent=size/height;
 const front=game.animals.front(b)-.078;
 const cover=v.covered(.5+.5*at.x,.5+.5*at.y+.025*extent,.235*extent/v.eye.aspect,.16*extent,front,waterAt(b));
 const crop=clamp(extent,.282,.942);
 return {cover,crop,x:(1+at.x)*.5,y:(1-at.y)*.5,u:clamp((1+at.x)*.5-crop*.5,0,1-crop),r:clamp((1-at.y)*.5-crop*.491,0,1-crop)}
}

// Count only the bodies caught in the same clear exposure. Widen the
// contact print just enough for the other walkers, inside the lens.
function followers(v,game,b,view){
 const {c}=game;
 if(!view||view.cover>.254||b.state!=='walk')return 0;
 const row=Requests.owner(c,b)?.ridge;
 if(!row?.age||row.done)return 0;
 let n=0,l=view.u,r=l+view.crop,t=view.r,h=t+view.crop;
 for(const id of row.ids.slice(1)){
   const a=c.roaming.animal(id);
   if(!a?.alive||a.state!=='walk'||a.vx*b.vx+a.vy*b.vy<.83)continue;
   const dx=b.x-a.x,dy=b.y-a.y;
   if(dx*b.vx+dy*b.vy<13||hypot(dx,dy)>74)continue;
   const p=game.animals.center(a).project(v.eye),x=.5+p.x*.5,y=.5-p.y*.5;
   if(p.z<0||p.z>=1||!insideGlass(c.lens,x,y)||!insideGlass(c.lens,x+.038,y)||
      !insideGlass(c.lens,x-.038,y)||!insideGlass(c.lens,x,y-.046))continue;
   const other=viewOf(v,game,a);
   if(!other||other.cover>.21||hypot(x-view.x,y-view.y)<.141*view.crop)continue;
   l=Math.min(l,other.u);t=Math.min(t,other.r);
   r=max(r,other.u+other.crop);h=max(h,other.r+other.crop);n++
 }
 if(n){
   const k=max(r-l,h-t);
   view.u=clamp((l+r-k)/2,0,1-k);view.r=clamp((h+t-k)/2,0,1-k);view.crop=k
 }
 return n
}

// One miniature, before the HUD and hands. Its size is bounded
// independently of screen resolution. It never writes to the camera roll.
function plate(v,{u,r,crop}){
 const src=v.gpu.domElement,w=src.width,h=src.height;
 if(!w||!h)return;
 const paper=document.createElement('canvas');
 paper.width=256;paper.height=144;
 const g=paper.getContext('2d',{alpha:false});
 g.imageSmoothingEnabled=w*crop>paper.width;
 g.drawImage(src,round(w*u),round(h*r),round(w*crop),round(h*crop),0,0,256,144);
 const frame=paper.toDataURL('image/webp',.843);
 if(frame.length<14000&&frame.startsWith('data:image/webp'))return frame;
 const jpg=paper.toDataURL('image/jpeg',.616);
 if(jpg.length<14000&&jpg.startsWith('data:image/jpeg'))return jpg
}

function facts(c,q,b,entry,phase){
 const {x,y}=b,from=Requests.contact(q),origin=entry.origin;
 const f={day:c.frontier.days+1,clock:localTime(c),x:round(x),y:round(y),
   side:bearingTo(from,b),near:round(length(from,b)),distance:round(length(c.hero,b)),
   water:waterAt(b),...phase};
 if(length(origin,b)>.39)f.travel=bearingTo(origin,b);
 if(b.state==='run'||b.state==='flee')f.fast=true;
 if(b.flight>.48)f.flight=true;
 if(f.spring)f.drink=true;
 else if(b.state==='graze'&&q.kind!=='wolf'){
    if(b.activity==='drink')f.drink=true;
    else f.feeding=true
 }
 return f
}
function quality(b,p){
 return p.fish||p.spring?5:p.wings||p.leap||b.flight>.48?4:p.dive?2:p.unfold||p.favor||b.kind!=='wolf'&&b.activity==='drink'&&b.state==='graze'?3:1
}

// Requests owns the two-second timer. A look through the wrong glass,
// a break in the sight line or a different animal never carries over.
// A clearer look at the same animal can still improve the plate before
// hand-in. The reward, hours and original non-photographic saves stay valid.
export function fieldEye(v,game){
 const {c}=game;
 let live,hand;
 function sample(a,q,b,dt,limit){
   if(!a.watch||!live||a!==live.ticket||b!==live.subject){
     live={ticket:a,q,subject:b,origin:{x:b.x,y:b.y},next:.676,elapsed:0,quality:0,cover:1}
   }
   live.elapsed=a.watch+dt;
   if(live.elapsed>=limit){
     if(!live.facts)live.facts=facts(c,q,b,live,{});
     if(live.blocked&&!live.quality)live.facts.obscured=true;
     live.facts.reply=answer(q,live.facts);
     a.sighting=live.facts
   }
 }
 function take(dt){
   // A returning player can wait for another approach without having to
   // undo the watch, pay for the binoculars twice or discard an old print.
   const bear=c.lens&&c.hover?.id===10063&&c.hover.kind==='bear'&&Requests.owner(c,c.hover);
   const croc=c.lens&&c.hover?.id===10070&&c.hover.kind==='croc'&&Requests.owner(c,c.hover);
   if(croc?.fulfilled&&croc.sighting?.ford)return;
   const two=c.lens?.glass&&!c.lens.photo&&game.animals.duckSubject(c.hover);
   const target=two||c.hover;
   const pair=c.lens&&target?.id===10000&&target.kind==='duck'&&Requests.owner(c,target);
   if(pair?.fulfilled&&pair.sighting?.together)return;
   const repeat=croc||bear||pair;
   if(bear?.fulfilled&&bear.sighting?.honey&&bear.sighting?.incoming)return;
   if(repeat?.fulfilled&&(!live||live.ticket!==repeat||live.subject!==target)){
     live={ticket:repeat,subject:target,q:Requests.job(c,repeat),origin:{x:target.x,y:target.y},next:.3,
       elapsed:0,quality:repeat.sighting?.fieldPlate?1:0,cover:1,facts:repeat.sighting}
   }
   const a=live?.ticket,b=live?.subject;
   if(live?.bearFrom&&!bear)live.bearFrom=null;
   if(!a||!c.lens||target!==b||Requests.owner(c,b)!==a||!(a.watch>0||a.fulfilled))return;
   const q=live.q;
   if(a.fulfilled){
     live.elapsed+=dt;
     if(!Requests.able(c,q))return
   }
   if(dt<=0||live.elapsed<live.next)return;
   if(b.kind==='swan'&&!live.flock&&live.elapsed>=(live.peek||0)){
     live.peek=live.elapsed+.218;
     live.flock=companionInFrame(c,v,b)
   }
   let phase=game.animals.observed(b);
   const moved=length(live.origin,b)>.39?.25:0;
   let score=quality(b,phase)+moved;
   const herd=b.kind==='reindeer'&&moved&&b.state==='walk';
   const aiming=!!bear&&b===c.hover;
   const wider=herd||aiming||croc||pair?viewOf(v,game,b):null;
   if(pair){
     live.next=live.elapsed+.218;
     if(game.animals.duckFrame(b,c.lens,wider)){phase.together=true;score=9}
     else if(a.fulfilled&&(b!==c.hover||a.sighting?.fieldPlate))return
   }
   if(croc){
     live.next=live.elapsed+.26;
     if(game.animals.fordFrame(b,c.lens,wider)){phase.ford=true;score=9}
     else if(a.fulfilled&&a.sighting?.fieldPlate)return
   }
   if(aiming){
      live.next=live.elapsed+.215;
      const frame=game.animals.honeyFrame(b,c.lens,wider);
      if(frame==='walk'||frame==='approach'){
        const from=live.bearFrom??={x:b.x,y:b.y,t:live.elapsed};
        if(length(from,b)>.44&&live.elapsed-from.t>.28){
          live.incoming=bearingTo(b,from)
        }
      }else live.bearFrom=null;
      const best=a.sighting||live.facts;
      const incoming=live.incoming||best?.incoming;
      const honey=frame==='paw';
      if(incoming)phase.incoming=incoming;
      if(honey)phase.honey=true;
      if(incoming&&best?.honey&&!best.incoming&&!honey){
        best.incoming=incoming;best.reply=answer(q,best);
        if(a.fulfilled)c.saveRequested=true
      }
      if(best?.honey&&!honey)return;
      score=(honey?8:frame==='approach'?3:1)+(incoming?3:0)+moved;
   }
   const number=herd&&wider?followers(v,game,b,wider):0;
   if(number){phase.followers=number;score+=number*1.56}
   if(herd)live.next=live.elapsed+.364;
   if(live.quality>score||live.quality===score&&(live.cover<.145||a.fulfilled))return;
   live.next=live.elapsed+((aiming||croc)?.215:herd?.364:a.fulfilled?.71:.436);
   const view=wider||viewOf(v,game,b);
   if(view&&b.kind==='swan')view.lens=c.lens;
   if(view&&(phase.fish||phase.leap||phase.dive||phase.spring||phase.wings)){
      phase=game.animals.observed(b,view);
      if(phase.cutWing)live.next=live.elapsed+.154;
      score=quality(b,phase)+moved;
      if(score<live.quality)return
   }
   live.blocked=!view||view.cover>(live.blocked?.203:.251);
   if(live.blocked||score===live.quality&&view.cover>=live.cover-.051)return;
   const f=facts(c,q,b,live,phase);
   if(f.wings&&live.flock)f.flock=true;
   f.fieldPlate=plate(v,view);
   f.reply=answer(q,f);
   live.quality=score;live.cover=view.cover;live.facts=f;
   if(f.fieldPlate){
     photograph(f);
     if(f.together)c.pairPrintAt=c.now
   }
   if(a.fulfilled){a.sighting=f;c.saveRequested=true}
 }
 function frame(dt){
   take(dt);
   const book=c.book;
   const word=c.witness?.active;
   const q=word?.job||book.contact&&Contracts.jobs[book.zone*10+book.row];
   const job=q&&q.type==='watch'&&Requests.ongoing(c,q);
   const note=word?.f||(job?.fulfilled&&job.sighting);
   const img=note&&photograph(note);
   if((word||img)&&!hand)hand=holdingPrint(v);
   if(hand&&c.conversation.active)hand(dt,img,note,q,word);
   else if(hand)hand(0,null)
 }
 function blocked(a){return live?.ticket===a&&live.blocked&&!live.quality}
 return {sample,frame,blocked}
}
