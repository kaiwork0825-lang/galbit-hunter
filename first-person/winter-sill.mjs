import {V,group} from '../art/hunter/voxel.mjs';
import {winterTit,coat} from './window-tit.mjs';
import {pressedReed} from './dry-reed.mjs';
import {sin,cos,smooth,abs,min,max,mix,PI,rng} from './land.mjs';
import {SNOWLIGHT,TIN} from './hearth-light.mjs';
import {glove} from './wool-glove.mjs';

const height=1.169,X=-1.651;
function woodwork(ctx){
 const {stage,brush}=ctx;
 const ledge=brush(stage,'못 두 개로 고정한 창밖 모이판',X,height,-2.421);
 const {box}=ledge;
 box(0,-.024,0,.544,.024,.257,0x996241,coat);
 for(let i=0;i<5;i++){
    box(-.211+i*.105,-.009,0,.102,.009,.252,i%2?0xb47d50:0xad764c,coat)
 }
 for(const s of [-1,1]){
   box(s*.261,-.065,.008,.023,.088,.257,0x784433,coat);
   box(s*.227,-.057,.046,.043,.036,.278,0x61352c,coat);
   box(s*.227,-.114,.121,.047,.068,.124,0x794329,coat);
   box(s*.227,-.078,.194,.047,.024,.033,0x4b3031,coat);
   box(s*.227,-.071,.213,.011,.009,.007,0xa39786,TIN);
   box(s*.157,0,.078,.012,.002,.012,0x504046,TIN);
   box(s*.155,.002,.078,.007,.001,.002,0xa8895f,TIN)
 }
 box(0,-.039,-.125,.548,.053,.017,0x865437,coat);
 const r=rng(4701);
 for(let j=0;j<56;j++){
    const x=r()*.516-.258,z=j<32?-.124+.018*r():.107+.025*r();
    const a=.007+.011*r();
    box(x,j<32?.007:0,z,.018+.034*r(),a,.014+r()*.021,0xdcecf9,SNOWLIGHT);
    if(j%2===0)box(x,j<32?.007+a:a,z,.021,r()*.009+.003,.015,0xfff9ee,SNOWLIGHT)
 }
 for(let j=0;j<41;j++){
    const x=.45*r()-.225,z=r()*.166-.088;
    box(x,0,z,.004+r()*.024,.00056,.003+r()*.004,j%3?0x945632:0xc0875b,coat)
 }
 // On a cold night the board is quiet. Two lines of miniature three-
 // toed impressions survive in snow on the sides of the feeding tray.
 const tracks=brush(stage,'창턱에 두 줄로 남은 발자국',X,height,-2.421);
 for(let j=0;j<2;j++){
   const s=j?1:-1,u=s*.147;
   tracks.box(u,.0006,-.004,.116,.0037,.201,0xd0dfed,SNOWLIGHT);
   for(let n=0;n<4;n++){
     const x=u+(n%2?.013:-.013),z=-.085+.044*n;
     tracks.box(x,.0043,z,.004,.0019,.015,0x798a9c,coat);
     for(let f=-1;f<=1;f++)tracks.box(x+f*.005,.0043,z+.009,.004,.0018,.009,0x7d8999,coat)
   }
 }
 tracks.finish().visible=false;
 ledge.finish();
 const sash=brush(stage,'나무 빗장을 단 작은 미닫이',X,1.103,-2.129);
 sash.box(0,0,0,.514,.035,.048,0x603929);
 sash.box(0,.026,.023,.518,.01,.012,0x925335);
 sash.box(0,.543,0,.513,.031,.042,0x744332);
 for(const s of [-1,1]){
    sash.box(s*.247,.032,0,.022,.517,.045,0x754636);
    sash.box(s*.235,.032,.016,.007,.508,.017,0xbd7b47)
 }
 for(let i=0;i<43;i++){
    const side=r()<.5?-1:1,x=.229*side*r(),h=.003+(.014+.074*abs(x/.229)**3)*r();
    sash.box(x,.034,.006,.006+r()*.014,h,.009,i%2?0xc4d5e3:0xd6dbd4,SNOWLIGHT)
 }
 sash.box(.107,.022,.033,.104,.035,.014,0x734022,TIN);
 sash.box(.107,.036,.048,.066,.012,.041,0xc28438,TIN);
 sash.box(.107,.031,.068,.086,.021,.013,0xe3b467,TIN);
 for(const j of [-1,1])sash.box(.107+.041*j,.034,.039,.007,.008,.007,0xe9ae63,TIN);
 const lift=sash.finish(),hand=glove(ctx,stage,1);
 const reed=group(stage,'황금 습지에서 가져온 이삭');
 const bookmark=pressedReed(ctx,reed),grip=glove(ctx,reed,-1);
 bookmark.position.set(.003,0,0);
 grip(-.018,-.097,-.013,1,-.068,.768);
 reed.visible=false;
 hand(0,0,0,0);
 return {lift,reed,hand,tracks:tracks.node}
}

// The grains leave the moving tassel on its forward stroke. They land
// on the feeding board, skip once, then settle where each bill reaches.
function grain(ctx,birds){
 const stream=[];
 const temp=V(),axis=V(.02,.106,0);
 for(let i=0;i<9;i++){
   const f=ctx.brush(ctx.stage,'창턱에 떨어진 씨앗');
   f.box(0,-.002,0,.0055,.0039,.007,i%3?0xd8932f:0x8c502b,coat);
   f.box(.001,.001,-.001,.005,.002,.005,0xffde86,coat);
   const point=i<2?birds[i].target.clone():V(X+.15*sin(i*5.3),height+.0026,-2.409+.066*cos(i*3.68));
   const node=f.finish();node.visible=false;
   stream.push({node,point,release:.484+i*.048,start:V(),visible:false,id:i})
 }
 return function seeds(w,t,reed,settled){
   for(const f of stream){
     const {node,release,point}=f;
     const a=t-release;
     node.visible=!!w&&w.marked&&a>=0&&(!settled[f.id]||w.night);
     if(!node.visible||!w){f.visible=false;continue}
     if(!f.visible){
        reed.updateWorldMatrix(true,false);
        f.start.copy(axis).applyMatrix4(reed.matrixWorld);f.visible=true
     }
     const flight=Math.sqrt(2*max(.013,f.start.y-point.y)/9.81);
     const prog=min(1,a/flight),skip=min(1,max(0,(a-flight)/.089));
     temp.copy(f.start).lerp(point,prog);
     temp.y=mix(f.start.y,point.y,prog*prog)+.026*skip*(1-skip);
     temp.x+=.013*(1-prog)*sin(f.id*9)+.0037*sin(skip*PI);
     node.position.copy(temp);node.rotation.y=.44*f.id+.33*prog;
     node.rotation.x=(1-prog)*7
   }
 }
}
// Syllable onsets of the two tit recordings are intentionally uneven.
// The partial opening before each whistle keeps the bill off the beat.
const song1=[[.009,.201],[.241,.331],[.394,.613],[.663,.785],[.821,1.056],[1.083,1.172],[1.241,1.475]];
const song2=[[.071,.345],[.454,.732],[.812,1.161],[1.233,1.518],[1.644,1.978]];
function chirp(now,rhythm){
 for(const [start,end]of rhythm)if(now>=start-.068&&now<end+.04){
    return smooth(start-.068,start+.023,now)*(1-smooth(end-.026,end+.04,now))*(.932+.068*sin(66*now))
 }
 return 0
}
export function winterSill(ctx){
 const {eye,stage}=ctx;
 const birds=[winterTit(ctx,stage,false),winterTit(ctx,stage,true)];
 const {lift,tracks,hand,reed}=woodwork(ctx);
 const grainFall=grain(ctx,birds);
 if(__DEBUG__)ctx.sill={birds,reed,lift};
 function hide(){
    hand(0,0,0,0);reed.visible=false;lift.position.y=1.103;tracks.visible=false;
    for(const bird of birds)bird.pose(-2);
    grainFall(null,-1,reed,[])
 }
 hide();
 let shown=false;
 return m=>{
    const room=m.roomView,w=room?.window;
    room.dark=ctx.uniforms.night.value>.638;
    if(!w){
       if(shown){hide();shown=false}
       return
    }
    shown=true;
    const stamp=min(m.time,w.end),t=stamp-w.at,a=max(-1,stamp-w.give),end=m.time-w.end;
    if(end>=1.693||end>=0&&t<=.125){hide();shown=false;room.window=null;return}
    const air=smooth(.968,1.896,t)*(1-smooth(.328,.946,end));
    const lean=smooth(.061,1.28,t)*(1-smooth(.548,1.661,end));
    const focus=smooth(1.673,3.132,t)*(1-smooth(.02,.77,end));
    w.air=air;
    const at=(id,time,key,pan,age=t)=>{
       if(age<time||w.played[id])return;
       w.played[id]=true;
       if(age-time<.238)MarshAudio.play(key,pan,id.startsWith('takeoff'))
    };
    at('handle',.85,'ringGrip',.273);
    at('open',1.129,'sashLift',.183);
    if(w.marked&&!isFinite(w.end)){
       at('lift',2.016,'glovePick',-.384);
       at('stroke',.294,'pinchStem',-.282,a);
       at('grain',.627,'sillGrains',-.071,a)
    }
    if(t>1.088)at('down',.436,'sashSet',.16,end);
    tracks.visible=w.night;
    const close=smooth(1.69,3.33,a);
    const dx=-1.652+.0047*sin(1.47*t)+.0074*sin(.624*t);
    const dy=1.423-.073*focus+.0035*cos(2.023*t);
    eye.position.x=mix(eye.position.x,dx,lean);
    eye.position.y=mix(eye.position.y,dy,lean);
    eye.position.z=mix(eye.position.z,-1.228-.278*focus-.108*focus*close,lean);
    eye.rotation.set(mix(eye.rotation.x,-.157-.027*focus+.0041*sin(1.132*t),lean),.004*focus,0,'YXZ');
    eye.fov=mix(eye.fov,38.44-6.28*focus*close,lean);
    eye.updateProjectionMatrix();eye.updateMatrixWorld(true);
    lift.position.y=1.103+.478*air;
    const grasp=smooth(.344,.896,t)*(1-smooth(1.884,2.41,t));
    const take=smooth(.463,.812,t)*smooth(.024,.336,end)*(1-smooth(.924,1.298,end));
    hand(X+.122,lift.position.y-.013,-2.053,max(grasp*(1-smooth(.923,1.291,end)),take),-.174,.736);
    const out=smooth(1.947,2.838,t)*(1-smooth(.967,1.732,a))*(1-smooth(0,.356,end));
    reed.visible=w.marked&&out>.002;
    const tip=smooth(.101,.473,a)*(1-smooth(1.005,1.302,a));
    const snap=tip*sin(26.298*a);
    const arc=out*(1-out);
    reed.position.set(X-.152+.043*tip-.098*arc-.146*(1-out)+.013*snap,
      1.281-.236*(1-out)+.211*arc-.042*tip+.017*snap+.0033*sin(m.time*3.17),
      -1.896-.363*out-.084*tip);
    reed.rotation.set(-.33-.652*tip+.106*snap,.07,-.314-.358*tip+.029*sin(4.69*t),'YXZ');
    const eaten=[false,false];
    if(!w.night){
       for(let i=0;i<birds.length;i++){
          const bird=birds[i],visit=a-(i?8.65:3.531),land=!i||w.marked;
          const retreat=max(0,end-.021-i*.102);
          const call=chirp(visit-(i?.191:.306),i?song2:song1);
          bird.pose(land?visit:-2,w.marked,call*(1-smooth(0,.074,retreat)),retreat);
          if(isFinite(w.end)&&bird.root.visible&&visit>-.134&&visit<bird.leave-.176){
             at('scatter'+i,.044,'sillWing',i?.29:-.291,retreat)
          }
          if(isFinite(w.end)||!land)continue;
          if(visit>=(i?-2.051:.296)&&!w.played['song'+i]){
             w.played['song'+i]=true;
             const stop=MarshAudio.sillBird?.(i,i?.624:-.309);
             if(stop)w.notes.push(stop)
          }
          if(i&&visit>.182&&!w.played.reply){
             w.played.reply=true;
             const stop=MarshAudio.sillBird(2,.314);
             if(stop)w.notes.push(stop)
          }
          if(visit>=0)w.landed=max(w.landed,i+1);
          if(w.marked&&visit>=bird.scoop)eaten[i]=true;
          const side=i?.292:-.347;
          at('flight'+i,-.404,'sillWing',side,visit);
          at('perch'+i,0,'sillToe',side,visit);
          at('hop'+i,i?.964:1.557,'sillToe',side*.83,visit);
          if(!i&&w.marked)at('answer',6.575,'sillToe',-.148,visit);
          if(w.marked)at('pick'+i,bird.scoop,'sillPick',side*.73,visit);
          at('takeoff'+i,bird.leave,'sillWing',side,visit)
       }
    }
    if(!isFinite(w.end))w.eaten=eaten;
    grainFall(w,a,reed,w.eaten||[]);
    if(!isFinite(w.end)){
       if(w.landed===2&&a>=9.164)room.watched='pair';
       else if(w.landed&&!w.marked&&a>=4.29)room.watched='single';
       else if(w.night&&a>2.516)room.watched='moon'
    }
 }
}
