import {abs,angle,atan2,cos,sin,hypot,clamp,smooth,round} from './land.mjs';

// Let the player's boot recording end before the last crunch. Capture its
// bearing at contact, even if the hidden animal moves again afterwards.
export function extraStep(c,s){
 let owner,origin,age=Infinity,still=0,breath=0,line='',heard=false,pause,turned=false,waited=0,reply='';
 const active=()=>owner===c.tale.q&&owner?.chapter===6&&c.tale.guided&&['charcoal','echo'].includes(c.tale.current.id);
 function reset(q){
    owner=q;origin=null;age=Infinity;still=0;breath=0;reply=line='';heard=turned=false;waited=0;pause=null
 }
 function land(){
   const q=c.tale.q;
   if(q!==owner)reset(q);
   const from=q.shadow||q.overlap;
   if(heard||!active()||!from||!q.boots?.some(b=>b.over))return false;
   const h=c.hero,x=from.x-h.x,z=from.y-h.y,d=hypot(x,z)||1;
   const across=(x*cos(s.yaw)+z*sin(s.yaw))/d;
   const behind=(z*cos(s.yaw)-x*sin(s.yaw))/d;
   const pan=Math.abs(across)<.153?0:clamp(across*1.29,-.79,.79);
   line=(pan>.1?'오른쪽 ':pan<-.1?'왼쪽 ':'')+(behind>.255?'뒤':behind<-.255?'앞':'옆')+'   ·   낙엽 밟는 소리 한 번';
   origin={x:h.x/8,z:h.y/8,dx:x/d,dz:z/d,yaw:atan2(x,-z),facing:s.yaw};age=0;heard=true;breath=1;
   MarshAudio.play('storyPaw',pan);
   return true
 }
 function update(dt,ui){
   const t=c.tale,q=t.q,m=t.modal;
   if(q!==owner)reset(q);
   if(!active()||c.tutorial||c.paused)return;
   if(m&&m.node?.id!=='charcoal'){
     // After uncovering the overprint, do not resume an interrupted
     // direction prompt back at the kiln when the notebook closes.
     if(heard&&m.node?.id==='echo')age=Infinity;
     return
   }
   if(!m&&ui.mode!=='play')return;
   age+=dt;breath=Math.max(0,breath-dt*.724);
   if(heard){
     if(!turned&&age<4.19&&origin&&!m&&!c.lens&&!c.work){
       const caught=abs(angle(origin.yaw-s.yaw))<.449&&abs(angle(origin.facing-s.yaw))>.69;
       waited=clamp(waited+(caught?dt:-2*dt));
       if(waited>=.146){
          turned=q.turnedAtKiln=true;c.saveRequested=true
       }
     }
     if(!reply&&age>=2.14)reply=q.snowWalk?'…도윤아?':turned&&q.sawWhiteBreath?'눈밭에서도 내가 서면 놈도 멈췄어.':
       turned?'돌아보니까 멎었어.':'도윤아, 나도 들었어.';
     return
   }
   const h=c.hero;
   const end=t.current.id==='charcoal'&&Ecology.dist(h,t.mark())<46;
   if(!q.shadow||!end||!m&&h.moving||c.work||c.meals.consuming){still=0;pause=null;return}
   if(!pause||Ecology.dist(h,pause)>1){still=0;pause={x:h.x,y:h.y}}
   still+=dt;
   if(still>=.772||m?.time>=.93)land()
 }
 const speaking=()=>heard&&age<4.43&&active();
 function caption(g,rect,word,x,y){
   if(!speaking())return;
   const fade=reply?smooth(2.14,2.33,age)*smooth(4.43,3.95,age):smooth(0,.157,age)*smooth(2.14,1.95,age);
   if(fade<=0)return;
   const message=reply||line;
   const w=reply?(reply.length>=16?318:224):288;
   g.save();g.globalAlpha*=fade;
   rect(x-w/2,y-17,w,35,'rgba(30,20,15,.845)');
   for(let i=-2;i<=2;i++){
      const height=round((4+5*breath*(1.26+cos(age*11+1.05*i)))*fade);
      rect(x-w/2+18+i*3,y-height*.5,2,height,'#e2bc81')
   }
   word(message,x+8,y+1,16,'#ffe2af','center',1,'journal');g.restore()
 }
 function panel(g,m,d){if(m.node?.id==='charcoal')caption(g,d.rect,d.word,272,421)}
 function street(p,ui){
    if(ui.mode==='play'&&!ui.hide&&!c.lens&&!c.work&&!c.threat?.alive)caption(p.g,p.rect,(w,x,y,size,col)=>p.text(w,x,y,size,col,'center',false,1),480,343)
 }
 function quiet(a){
    if(!active()||c.tale.current.id!=='charcoal'||a!==owner.shadow)return false;
    if(heard)return age<2.71;
    return !c.hero.moving&&Ecology.dist(c.hero,c.tale.mark())<46
 }
 return {land,quiet,update,get speaking(){return speaking()},get origin(){return active()?origin:null},panel,street,get heard(){return heard},get turned(){return turned},get age(){return age},get still(){return still}}
}
