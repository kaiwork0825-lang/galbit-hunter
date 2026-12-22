import {animalPlate,alternatives,details,plates} from './album-field.mjs';
import {pairEcho,birdLine} from './pair-echo.mjs';
import {wingsVisible} from './lake-sails.mjs';
import {springPhoto} from './wolf-spring.mjs';
import {otterPhoto} from './otter-catch.mjs';
import {wolfVoice} from './wolf-calls.mjs';
import {T} from '../art/hunter/voxel.mjs';
import {clamp,obstacleBetween} from './land.mjs';
import {skyState} from './ephemeris.mjs';
import {filmRoll} from './film-roll.mjs';
import {gold,ivory,paper,ink,muted} from './paint.mjs';

const residents=[
 ['여울강 둑의 까마귀','까마귀'],
 ['나무다리 제비 1','제비'],['나무다리 제비 2','제비'],
 ['솔바람 숲 · 동고비 1','동고비'],['솔바람 숲 · 동고비 2','동고비'],
 ['오색딱따구리','오색딱따구리'],['오리 가족','오리 가족'],['청설모','청설모'],['물가 물총새','물총새'],
 ['갈대숲 멧새','멧새'],['물가 청개구리','청개구리'],['기러기 떼','기러기 떼'],
 ['물 위를 스치는 박쥐','박쥐'],['들꽃 나비','나비']
];
// Inspect the frame on exposure or during binocular observation. Animals use
// instances for each moving part, not a separate target or a hunting hitbox.
export function subject(v,c,s,limit=.68,expose=false){
 if(c.hover?.alive&&s.label){
   const swan=c.hover.kind==='swan'&&v.scene.children.find(o=>
     o.name==='swan'&&o.userData.subject===c.hover.uid);
   const display=swan&&wingsVisible(swan,v,expose?{u:0,r:0,crop:1}:null);
   const run=swan&&swan.userData.shoreRun;
   const launch=run?.out&&run.age>.284&&run.age<1.31;
   const rubbing=c.hover.kind==='deer'&&v.scene.children.some(o=>
     o.name==='deer'&&o.userData.subject===c.hover.uid&&o.userData.rubbing);
   return {label:s.label,kind:c.hover.kind,action:rubbing?'antler':display?'stretch':launch?'launch':c.hover.kind==='otter'?otterPhoto(c.hover,v):springPhoto(c.hover,v,expose?{u:0,r:0,crop:1}:null)||wolfVoice(c.hover)}
 }
 const p=new T.Vector3(),ndc=new T.Vector3(),m=new T.Matrix4();
 let best=limit,subject={},data,mesh;
 for(const [name,label] of residents){
   const node=v.scene.getObjectByName(name);
   if(!node?.visible||!node.count)continue;
   for(let i=0;i<node.count;i+=3){
     node.getMatrixAt(i,m);
     p.setFromMatrixPosition(m).applyMatrix4(node.matrixWorld);
     ndc.copy(p).project(v.eye);
     if(ndc.z<0||ndc.z>=1)continue;
     const r=Math.hypot(ndc.x,ndc.y*.82);
     if(r>=best||obstacleBetween(v.eye.position,p)!==Infinity)continue;
     const pair=i<node.userData.pairCount?node.userData.pairState:null;
     data=node.userData;mesh=node;
     best=r;subject={label,kind:label,action:pair||data.state,range:p.distanceTo(v.eye.position)}
   }
 }
 // Select a single visible performer before consulting its sound. Do
 // not tag scenery with the reply of a bird outside the viewfinder.
 if(expose&&subject.kind==='멧새'&&data.pairState&&subject.action===data.pairState){
   subject.echo=pairEcho(v.eye,data.duet,subject.action,s.time,mesh)
 }else if(subject.kind==='까마귀'){
   if(expose&&subject.action==='riverCry'){
     const echo=data.perch?.song?.echo?.();
     if(echo)subject.echo=echo
   }
 }else if(subject.kind==='제비'){
   if(data.together)subject.action='pairFlight';
   else if(subject.action==='together')subject.action='fly'
 }else if(subject.kind==='동고비'){
   const pose=data.state,echo=data.twig?.song?.echo?.();
   subject.action=pose?.air>.09?'fly':echo||pose?.sing>.09?'nuthatchCall':'sprig';
   if(expose&&echo)subject.echo=echo
 }else if(subject.kind==='오색딱따구리'&&data.echo){
   if(expose)subject.echo={...data.echo,notes:data.echo.notes.slice()};
   if(subject.action==='listen')subject.action='afterRoll'
 }
 return subject
}
const two=n=>String(n).padStart(2,'0');
function caption(v,c,s,animals){
 const {ms,night,sunAltitude,sunYaw}=skyState(c),date=new Date(ms+9*3600000);
 const clock=two(date.getUTCHours())+':'+two(date.getUTCMinutes());
 const {label,kind,action,echo,study}=animalPlate(v,c,animals,subject(v,c,s,.68,true));
 const sky=night>.54?'밤하늘':sunAltitude<.29?sunYaw<Math.PI?'아침 햇살':'저녁노을':'한낮의 풍경';
 const {x,y}=c.hero,place=Districts.at(x,y)?.name||c.region;
 const direction=['북','북동','동','남동','남','남서','서','북서'][(Math.round(s.yaw*4/Math.PI)+8)%8];
 let site=Land.location(x,y);
 const landmark=Discoveries.near(c,85);
 if(landmark)site=landmark.name;
 else if(Math.hypot(x-162,y-410)<30)site='첫 나무다리';
 else if(Math.hypot(x-339,y-368)<60)site='다리 동쪽 자작나무 숲';
 else if(Math.hypot(x-c.camp.x,y-c.camp.y)<66)site='남쪽 본부';
 else if(Crossings.at(x,y,5))site='나무다리';
 if(site===place)site='야외';
 if(kind==='멧새'&&['reply','joining','feeding','perched','leaving'].includes(action))site='낡은 야영지';
 if(kind==='까마귀')site='여울강 둑';
 if(kind==='제비')site='첫 나무다리';
 if(action==='spring')site='이끼 낀 옹달샘';
 const note={bearRoar:'뒷발로 서서 포효하는 순간',wolfThreat:'코를 치켜들고 울부짖는 순간',riverCry:'고개를 들고 우는 순간',listenBank:'물가에서 고개를 돌리는 중',probeMud:'진흙을 쪼는 중',pairFlight:'먼저 간 제비가 돌아와 둘이 나란히',skim:'물 위에 부리가 스치는 순간',together:'다리 위로 돌아오는 길',nuthatchCall:'잣나무 가지에서 짧게 우는 순간',sprig:'가지 끝에서 주위를 살피는 중',afterRoll:'껍질을 두드리고 귀를 기울이는 중',
   spring:'혀로 샘물을 뜨는 순간',antler:'뿔로 나무껍질을 벗겨 내는 순간',leap:'피라미를 따라 고개를 돌리는 순간',dip:'물속에 머리를 넣고 사냥하는 중',held:'수염 사이에 피라미를 문 순간',reply:'낡은 천막과 나무 사이에서 짝을 부르는 중',joining:'짝이 부르는 나무로 날아가는 중',feeding:'짝에게 풀씨 한 알을 건네는 순간',
   perched:'오래된 나무 위에서 쉬는 중',leaving:'낡은 야영지에서 날아오르는 순간',wolfCall:'고개를 들고 길게 우는 순간',wolfReply:'멀리서 들린 울음에 답하는 중',wolfWarn:'고개를 돌리고 짧게 짖는 순간',launch:'양발로 번갈아 물을 차며 날아오르는 순간',stretch:'물 위에서 양 날개를 활짝 편 순간',drum:'부리로 나무를 두드리는 중',listen:'나무에 붙어 귀를 기울이는 중',eat:'도토리를 먹는 중',watch:'고개를 든 순간',bolt:'숲으로 달리는 중',climb:'나무를 타는 중',
   cling:'나무에 매달려 쉬는 중',descend:'나무에서 내려오는 중',swim:'물 위를 헤엄치는 중',feed:'물속에서 먹이를 찾는 중',
   flee:'물살을 가르는 중',glide:'바람을 타고 활공하는 중',fly:'날개를 펴고 나는 중'}[action];
 return {title:label||sky,animal:kind,place,site,note,direction,...(study?{study}:{}),...(echo?{echo}:{}),
    day:c.frontier.days+1,clock,zoom:s.zoom.toFixed(1),weather:c.weather.name}
}

export function cameraBook(v,c,s,animals){
 let ui;
 const refresh=()=>{ui.dirty=true};
 let roll,opened=false,selected=0,large=false,confirm=false,notice='',flash=-1,queued=false;
 const load=()=>roll??=filmRoll(refresh);
 const say=msg=>{notice=msg;refresh()};
 let lastLens=null,stopVoice=null,playing=null,paired=-1;
 function silence(){
   stopVoice?.();stopVoice=playing=null
 }
 function listen(photo){
   if(stopVoice){const stop=playing===photo;silence();refresh();if(stop)return}
   if(!photo?.echo||large)return;
   notice='';
   stopVoice=MarshAudio.albumVoice(photo.echo,()=>{stopVoice=playing=null;refresh()});
   if(stopVoice)playing=photo;
   if(!stopVoice)say(MarshAudio.state()==='muted'?'소리를 켠 뒤 다시 들어 보세요.':'지금은 이 소리를 들을 수 없습니다.');
   refresh()
 }
 // Restarting the expedition or entering the lesson restarts s.t. An
 // exposure on the old clock must not lock the shutter or black the finder.
 function reset(){
   silence();paired=-1;lastLens=null;queued=false;flash=-1;notice='';confirm=large=opened=false
 }
 function take(){
   if(!c.lens?.photo||queued||s.t-flash<.42)return;
   load();
   if(roll.saving||!roll.ready){say('사진첩을 준비하고 있습니다.');return}
   if(roll.frames.length>=roll.limit){say('사진첩이 가득 찼습니다. 한 장을 비워 주세요.');return}
   queued=true;lastLens=c.lens
 }
 function expose(){
   if(!queued)return;
   queued=false;
   if(c.lens!==lastLens||!ui.playing)return;
   // The canvas is valid here, before hands, HUD and the next WebGL clear.
   const source=v.gpu.domElement;
   const canvas=document.createElement('canvas');
   canvas.width=source.width;canvas.height=source.height;
   canvas.getContext('2d',{alpha:false}).drawImage(source,0,0);
   flash=s.t;notice='사진을 담는 중';MarshAudio.grove('shutter');
   roll.save(canvas,caption(v,c,s,animals),say)
 }
 function finder(p){
   load();
   const {text,rect,bevel}=p,age=s.t-flash;
   if(age<.16)rect(0,0,960,540,'rgba(19,13,14,'+.77*(1-age/.16)+')');
   if(ui.hide)return;
   for(const x of [34,926])for(const y of [37,503]){
     rect(x,y,(x<480?1:-1)*33,2,'#ffefc8cc');rect(x,y,2,(y<270?1:-1)*24,'#ffefc8cc')
   }
   for(const x of [320,640])for(const y of [180,360]){
     rect(x-6,y,13,1,'#fff7e570');rect(x,y-6,1,13,'#fff7e570')
   }
   if(!ui.touch){
     bevel(81,24,157,28,'#211811c9',3);text('야외 사진기   × '+s.zoom.toFixed(1),159,39,14,ivory,'center',true);
     bevel(760,24,121,28,'#211811c9',3);text('사진  '+two(roll.frames.length)+' / '+roll.limit,820,39,13,gold,'center',true);
     bevel(247,477,466,32,'#211811d1',3);
     text('좌클릭  촬영     휠  배율     Tab  사진첩     K  내리기',480,494,14,paper,'center',true)
   }
   if(notice&&(age<2.36||roll.saving||roll.frames.length>=roll.limit||!roll.ready)){
     text(notice,480,ui.touch?91:444,15,ivory,'center',true,2)
   }
 }
 function open(){
   silence();paired=-1;load();opened=true;selected=0;large=false;confirm=false;notice='';queued=false;
   ui.buttons.length=0;MarshAudio.play('page');refresh()
 }
 function action(k){
   const {frames}=roll,n=frames.length,frame=frames[selected];
   if(roll.saving&&k==='remove')return;
   if(k!=='remove')confirm=false;
   if(paired>=0){
     const choices=alternatives(frames,selected),i=choices[paired];
     if(k==='KeyR'||k==='play1'){listen(frame?.photo);return}
     if(k==='KeyT'||k==='play2'){listen(frames[i]?.photo);return}
     if(!['next','ArrowRight','KeyD','prev','ArrowLeft','KeyA','KeyC','compare','Escape','close','Tab'].includes(k))return;
     silence();notice='';
     const dir=['next','ArrowRight','KeyD'].includes(k)?1:['prev','ArrowLeft','KeyA'].includes(k)?-1:0;
     paired=dir&&choices.length?(paired+choices.length+dir)%choices.length:-1;
     refresh();return
   }
   if((k==='KeyC'||k==='compare')&&!large&&!roll.saving&&alternatives(frames,selected).length){
     silence();paired=0;notice='';refresh();return
   }
   if(k==='KeyR'||k==='voice'){listen(frame?.photo);return}
   if(['Escape','Tab','close','next','ArrowRight','KeyD','prev','ArrowLeft','KeyA','remove','Enter','large'].includes(k)||k?.startsWith('pick')){
     silence();notice=''
   }
   if(k==='Escape'||k==='Tab'||k==='close'){
     if(large)large=false;
     else {opened=false;notice='';MarshAudio.play('page')}
   }else if(k==='next'||k==='ArrowRight'||k==='KeyD')selected=Math.min(Math.max(0,n-1),selected+1);
   else if(k==='prev'||k==='ArrowLeft'||k==='KeyA')selected=Math.max(0,selected-1);
   else if(k==='Enter'||k==='large')large=!!frame&&!large;
   else if(k==='download'&&frame)roll.download(frame);
   else if(k==='remove'&&frame){
     if(!confirm)confirm=true;
     else{
       confirm=false;
       roll.remove(frame,msg=>{selected=Math.min(selected,Math.max(0,frames.length-1));say(msg)})
     }
   }else if(k?.startsWith('pick'))selected=Number(k.slice(4));
   refresh()
 }
 function album(p){
   const {g,bevel,rect,text,plaque,diamond}=p;
   const {frames}=roll,n=frames.length,frame=frames[selected],photo=frame?.photo;
   g.clearRect(0,0,960,540);ui.buttons.length=0;
   function hit(id,x,y,w,h){ui.buttons.push({id,x,y,w,h});return id===ui.hover}
   function button(id,x,y,w,label,on=false){
     const hot=hit(id,x,y,w,34);
     plaque(x,y,w,34,on||hot);text(label,x+w/2,y+18,14,on||hot?ivory:paper,'center',true,1,w-6)
   }
   function picture(index,x,y,w,h){
     const img=frames[index]?.img;
     if(img?.naturalWidth)g.drawImage(img,x,y,w,h);
     else rect(x,y,w,h,'#281d19')
   }
   if(large&&photo){
     picture(selected,0,0,960,540);hit('large',0,0,960,540);return
   }
   rect(0,0,960,540,'#130f13b5');
   plaque(34,17,892,505,false,true);
   bevel(47,30,866,479,'#423023');
   for(let j=0;j<29;j++)rect(48,35+j*16,864,1,'#fdb95409');
   diamond(77,63,6,gold);diamond(77,63,3,ink);
   text(paired>=0?'발자국 대조':'숲의 사진첩',96,63,23,gold,'left',true);
   const count=new Set(frames.map(f=>f.photo.animal).filter(Boolean)).size;
   text('동물 '+count+'종    ·    사진 '+n+' / '+roll.limit,819,63,15,paper,'right');
   button('close',844,45,44,'×');
   if(!photo){
     bevel(73,103,815,340,'#281d18');
     text(!roll.ready?'사진첩을 펼치는 중':'아직 담아 둔 사진이 없습니다.',480,216,21,ivory,'center',true);
     text(ui.touch?'사진기를 열고 촬영을 눌러 보세요.':'K로 사진기를 들고 마우스 왼쪽 버튼을 누르세요.',480,272,17,gold,'center');
     text('첫 다리 서쪽 물가에서는 어미를 따라가는 아기 오리들을 만날 수 있습니다.',480,331,15,muted,'center');
     if(roll.warning)text(roll.warning,480,472,15,gold,'center');return
   }
   const choices=alternatives(frames,selected);
   if(!roll.saving&&choices.length){
     button('compare',323,45,170,(ui.touch?'':'C  ')+(paired>=0?'사진첩으로':'나란히 보기'));
     if(paired>=0&&paired<choices.length){
       plates(p,frames,selected,choices,paired,playing,notice,ui.touch,{button,picture});return
     }
   }
   // Warm paper mat, brass album corners and a strip of five proofs.
   rect(72,100,517,336,ink);rect(68,95,517,336,'#fcebc7');
   picture(selected,78,105,496,279);
   hit('large',78,105,496,279);
   const stats=details(photo);
   text(photo.title+(stats?'  ·  '+stats.mass:''),88,407,stats?16:18,'#452e21','left',true,0,262);
   text((stats?stats.distance+'   ·   ':'')+photo.direction+'쪽   ·   × '+photo.zoom,562,407,stats?14:15,'#7b5636','right');
   for(const x of [68,585])for(const y of [95,431])for(let i=0;i<17;i++){
     rect(x,y+(y<200?i:-i-1),(x<200?1:-1)*(17-i),1,'#c4904b')
   }
   const from=clamp(selected-2,0,Math.max(0,n-5));
   for(let i=from;i<Math.min(n,from+5);i++){
     const x=614+(i-from)*55,y=101;
     rect(x-2,y-2,52,34,hit('pick'+i,x-2,y-2,52,34)||i===selected?gold:ink);
     picture(i,x,y,48,30)
   }
   button('prev',614,151,48,'‹');button('next',835,151,48,'›');
   text(two(selected+1)+'  /  '+two(n),748,169,16,ivory,'center',true);
   rect(613,209,272,1,'#97704a');
   text(photo.place,615,236,21,gold,'left',true);
   text(photo.site,616,267,16,ivory,'left',false,0,265);
   text(photo.day+'일차    '+photo.clock+'    '+photo.weather,616,296,15,paper);
   if(photo.note)text(photo.note,616,326,14,muted,'left',false,0,265);
   if(photo.echo){
     button('large',615,352,110,'크게 보기');
     button('voice',738,352,144,(ui.touch?'':'R  ')+(stopVoice?'멈추기':'소리 듣기'),!!stopVoice)
   }else button('large',615,352,267,'크게 보기');
   button('download',615,397,158,'PNG 내려받기',true);
   button('remove',782,397,100,confirm?'삭제 확정':'삭제');
   rect(69,448,818,1,'#846044');
   const tip=confirm?'이 사진을 지우려면 삭제 확정을 눌러 주세요.':notice||roll.warning||
    (frame.unsaved?'브라우저에 저장되지 않은 사진입니다. 내려받아 보관하세요.':
     photo.echo?.animal==='bear'?'사진 속 불곰이 일어서며 내지른 포효':photo.echo?.animal==='wolf'?'사진 속 늑대가 고개를 들고 길게 뽑은 울음':
     photo.echo?birdLine(photo.echo):
     ui.touch?'사진을 누르면 크게 볼 수 있습니다.':'←  →   사진 넘기기       Enter   크게 보기       Esc   닫기');
   text(tip,480,475,14,confirm?gold:paper,'center')
 }
 return {bind(value){ui=value},...(__DEBUG__?{pairEcho}:{}),reset,load,take,expose,finder,open,action,album,get opened(){return opened}}
}
