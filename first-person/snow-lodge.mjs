import {pocket} from './first-night/portrait.mjs';
import {photoKey,photoTick,closer,notesForPhoto} from './first-night/cabin-photo.mjs';
import {reveal,flipped,turnTime} from './sujin/heel.mjs';
import {skyState} from './ephemeris.mjs';
import {sillKey,sillPanel} from './sill-moment.mjs';
import {winterSill} from './winter-sill.mjs';
import {engraving,engravingPanel,engravingKey} from './paired-carving.mjs';
import {V} from '../art/hunter/voxel.mjs';
import {min,max,PI,mix,sin,cos,smooth,round} from './land.mjs';
import {hearthLight} from './hearth-light.mjs';
import {porch,thresholdTime} from './hearth-door.mjs';
import {logRoom} from './hearth-room.mjs';
import {keepsakes} from './keepsakes.mjs';

const gold='#ffd382',paper='#f9dfae',mint='#b7ddb4',ink='#301f17';
const names=['사진','양철잔','엽총','지도','일지'];
function panel(g,c,t,m,d){
 if(!m.roomView||m.memory)return false;
 const {rect,word,cut}=d,touch=c.pointer.touch;
 const btn=(x,y,w,h,title,i)=>StoryFilm.button(g,d,m,x,y,w,h,title,i);
 if(m.unlocking){
   const v=m.time;
   if(v<3.51){
     const w=225,x=710,y=448;
     cut(x-2,y-2,w+4,63,'#1d1110d9',5);cut(x,y,w,59,'#2a1a15ef',4);
     word('도윤의 산막',x+16,y+26,18,gold,'left',0,'journal');
     btn(x+105,y+10,111,32,touch?'건너뛰기':'E  건너뛰기',7);
     rect(x+13,y+48,w-26,3,'#6f4f3b');
     rect(x+13,y+48,(w-26)*min(1,v/3.51),3,gold)
   }
   btn(803,18,138,34,(touch?'':'Esc   ')+'나가기',9);
   const dim=1-smooth(.014,.291,v);
   if(dim>0)rect(0,0,960,540,'rgba(20,14,16,'+dim+')');
   return true
 }
 if(sillPanel(g,c,m,d))return true;
 if(engravingPanel(g,c,m,d))return true;
 if(m.detail){
   const i=m.index;
   const x=562,y=97,w=365,h=346;
   cut(x-3,y-3,w+6,h+9,'#100d0ae9',7);cut(x-1,y-1,w+2,h+2,'#c79658',6);
   cut(x,y,w,h,'#2b1e19fa',5);rect(x+11,y+4,w-22,1,'#795335');
   word('도윤의 산막',x+22,y+31,16,gold,'left',0,'journal');
   word((i+1)+'   /   5',x+w-23,y+31,15,paper,'right');
   rect(x+21,y+52,w-42,1,'#7c553d');
   word(Storyline.keepsakes[i],x+22,y+83,22,paper,'left',0,'journal');
   const notes=i===0&&m.roomView.wallet?notesForPhoto(c.tale.q,m):flipped(m)&&turnTime(m)>.958?[
      c.tale.q.readHeel==='heard'?'“왜, 또 터졌어?” 그날 네가 그랬지. 아직도 기억나. 빨간 실로 내가 꿰맨 자리야.':
      c.tale.q.readHeel?'지난겨울 눈에 찍혔던 세 땀. 네 오른발 뒤축도 여기 그려 놨네.':'네 장화는 해마다 같은 데가 터졌지. 그날은 빨간 실밖에 없어서 영 티가 났는데.',
      m.matchedHeel||c.tale.q.heelMatch?'내 앞을 가로지른 게 너였구나.':'세 땀. 수진의 그림에도 이런 자국이 있었는데…'
   ]:SnowCabin.pages[i];
   let v=y+128;
   for(const [j,paragraph] of notes.entries()){
     for(const row of MenuArt.wrap(g,paragraph,w-46,17,'journal')){
       word(row,x+22,v,17,j?gold:paper,'left',0,'journal');v+=23
     }
     v+=14
   }
   const title=i===3&&!flipped(m)?'지도 뒤집기':i===2&&m.age<2.5?'엽총 손질 중':i===4?'기억 떠올리기':m.replay?'내려놓기':'수첩에 담기';
   cut(x+21,y+h-60,w-42,39,m.hot===8?'#ffd781':'#e1a154',4);
   word((touch?'':'E   ')+title+'   ›',x+w*.5,y+h-41,17,ink,'center');
   m.buttons.push({x:x+21,y:y+h-60,w:w-42,h:39,i:8});
   if(i===2)rect(x+23,y+h-17,(w-46)*min(1,m.age/2.5),3,gold)
 }else{
   cut(22,17,279,47,'#241910e8',5);
   word('도윤의 산막',39,40,20,gold,'left',0,'journal');
   word('기억   '+m.visited.length+' / 5',281,40,16,paper,'right');
   if(!m.walking&&m.roomView.settled)for(const [i,spot] of m.roomView.labels.entries()){
     const on=m.hot===i||((m.hot??-1)<0&&m.index===i);
     const done=m.visited.includes(i),lock=i===4&&m.visited.length<4;
     const w=i===1||lock?102:88;
     const x=round(min(945-w/2,max(w/2+16,spot.x+(i===1&&m.roomView.hung?22:0))));
     const y=round(min(377,max(i===0?74:57,spot.y-(i===1?62:i===4?55:81))));
     cut(x-w/2-1,y-1,w+2,33,'#251810e7',4);
     cut(x-w/2,y,w,30,on?'#f7c370':'#281d18ef',4);
     const line=done?mint:on?gold:lock?'#d0b090':paper;
     word((done?'✓  ':touch?'':i+1+'   ')+names[i],
          x,y+15,16,on?ink:line,'center',0,'journal');
     rect(x,y+32,1,spot.y-y-32,line+'97');
     for(let j=-3;j<=3;j++)rect(x-3+Math.abs(j),spot.y+j,7-2*Math.abs(j),1,line);
     m.buttons.push({x:x-w*.55,y:y-2,w:w*1.1,h:spot.y-y+43,i})
   }
   const info=m.lock?'나머지 네 가지를 살피면 마지막 일지를 펼칠 수 있습니다.':
       m.walking?'다가가는 중…':touch?'살펴볼 물건을 눌러 보세요.':'←   →    물건 고르기         E   다가가기          1  –  5   바로 보기';
   const w=m.walking?168:touch&&!m.lock?292:565;
   cut(480-w/2,482,w,42,'#211713e5',4);
   word(info,480,503,17,m.lock?gold:paper,'center')
 }
 if(m.detail&&m.index===0&&closer(g,c,m,d))return true;
 if(m.detail&&m.index===3){reveal(g,c,m,d);if(m.heelCompare)return true}
 btn(803,18,138,34,(touch?'':'Esc   ')+(m.detail?'내려놓기':'나가기'),9);
 const dim=m.entered?0:1-smooth(.02,.71,m.time);
 if(dim>0)rect(0,0,960,540,'rgba(20,14,16,'+dim+')');
 return true
}

function lodgeSound(m){
 let snap=.743,creak=2.993,last=0,burst=.4;
 return ()=>{
   if(m.time>=snap){
     snap=m.time+.77+Math.random()*2.983;
     MarshAudio.play('hearthHiss',m.detail?[.46,.38,-.131,-.33,-.51][m.index]:-.087);
     if(m.time>=burst){
       MarshAudio.crackle(.263+Math.random()*.258);
       burst=m.time+1.41+Math.random()*3.5
     }
   }
   if(m.time>=creak){
     creak=m.time+6.7+Math.random()*5.03;
     MarshAudio.play('roofTimber',Math.sin(1.36*m.time)*.73)
   }
   if(!m.detail){last=0;return}
   const hit=at=>last<at&&m.age>=at;
   if(m.index===0&&m.roomView?.wallet&&hit(.552))MarshAudio.play('glovePick',.236);
   if(m.index===1&&!m.visited.includes(1)){
     if(hit(.153))MarshAudio.play('tinLift',-.319);
     if(hit(1.721))MarshAudio.play('tinSet',-.54)
   }
   if(m.index===2&&m.age<2.442){
     for(let i=0;i<4;i++)if(hit(.192+i*.597)){
       MarshAudio.play('oilWipe',i%2?-.031:-.417);
       break
     }
   }
   if((m.index===3||m.index===4)&&hit(.542))MarshAudio.play('mapFold',-.246);
   last=m.age
 }
}

export function snowLodge(v,c,photos){
 c.photoKey=photoKey;c.photoTick=photoTick;
 c.sillKey=sillKey;c.engravingKey=engravingKey;
 c.lodgePanel=panel;c.lodgeThreshold=thresholdTime;
 let session,ctx,animate,sill,items,carve,audio,entryDoor,blend,selected=-1;
 function close(){
   if(!session)return;
   session.roomView?.stopBirds?.();
   session.roomView?.window?.notes.forEach(stop=>stop?.());
   sill=null;ctx.retired=true;ctx.dispose();
   if(__DEBUG__)delete v.lodge;
   delete session.roomView;
   session=ctx=items=carve=animate=audio=entryDoor=undefined;
   selected=-1;blend=0
 }
 function prepare(){
   const m=c.tale.modal;
   if(session&&(m!==session||m.memory))close();
   if(m?.film!=='cabin'||m.memory)return false;
   if(!session){
     session=m;
     ctx=hearthLight();ctx.pocket=pocket(c.tale.q);animate=logRoom(ctx);audio=lodgeSound(m);items=keepsakes(ctx);
     carve=engraving(ctx,photos);sill=winterSill(ctx);
     if(m.unlocking)entryDoor=porch(ctx);
     m.roomView={labels:items.points.map(()=>({}))};
     if(ctx.pocket){
       const room=m.roomView,loan=ctx.pocket;
       room.hung=!!c.tale.q.sparePhoto;
       if(loan.visible)room.wallet=loan.sheet;
       loan.ready.then(ok=>{if(ok&&m.roomView===room)room.wallet=loan.sheet})
     }
     blend=0;
     if(__DEBUG__)v.lodge=ctx
   }
   return true
 }
 const look=V();
 function frame(dt){
   const m=session,{eye,uniforms,stage}=ctx,t=m.time;
   uniforms.clock.value=t;uniforms.night.value=skyState(c).night;
   animate(t);
   if(entryDoor?.(m)){
     if(t>=3.629)audio();
     items.update(m,0,t,0);v.interior(stage,eye);return
   }
   entryDoor=undefined;audio();
   const was=selected;
   if(m.walking||m.detail)selected=m.index;
   if(was!==selected)blend=0;
   const home=!m.walking&&!m.detail;
   if(home)blend=max(0,blend-dt*(selected===3&&m.heelAt!==undefined?1.66:2.74));
   else if(m.walking)blend=.82*smooth(0,max(.562,m.walkSpan),m.age);
   else blend=min(1,blend+dt*2.84);
   m.roomView.settled=blend<.13;
   const i=max(0,selected);
   items.update(m,i,t,blend);
   const entry=m.entered?0:1-smooth(0,1.216,t),follow=smooth(0,1,blend);
   const [radius,tilt,fov]=[[m.roomView.wallet?1.163:1.02,.094,42],[.91,.424,43],[1.64,.139,49],[1.032,.127,42],[.794,1.289,42]][i];
   const spot=items.points[i];
   const dx=radius*.406*eye.aspect*Math.tan(fov*PI/360);
   const step=m.walking?.029*sin(m.hero.stride*2)*sin(follow*PI):0;
   const sway=.006*sin(t*1.893)+.0018*sin(t*3.261);
   eye.position.set(mix(.053+.059*entry,spot.x+dx,follow)+sway,
     mix(1.542+.036*entry,spot.y+radius*sin(tilt),follow)+step+sway,
     mix(1.991+.325*entry,spot.z+radius*cos(tilt),follow));
   eye.rotation.set(-mix(.105,tilt,follow),0,0,'YXZ');
   eye.fov=mix(55,fov,follow);eye.updateProjectionMatrix();eye.updateMatrixWorld(true);
   for(const [index,p] of items.points.entries()){
     look.copy(p).project(eye);
     const label=m.roomView.labels[index];
     label.x=(look.x+1)*480;label.y=(1-look.y)*270
   }
   carve(m,eye);sill(m);
   v.interior(stage,eye)
 }
 return {prepare,frame}
}
