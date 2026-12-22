import {V,group} from '../art/hunter/voxel.mjs';
import {min,max,clamp,angle,floorY,bank,wet,deck,atan2,hypot,smooth,exp,sin,cos,abs} from './land.mjs';
import {streamLeaves} from './stream-leaves.mjs';

const open=-71,willow=-72,maple=-73,close=-74;
const drop=.789,stagger=.449,duration=5.136;
const ready=m=>m?.asking&&m.node?.id==='reedbed'&&m.closeView?.[0].float;

// Follow the same course as the flower petals in this particular bend.
// Try several points along the mapped course. Both leaves, their edges and
// the near camera must clear the stepped bank, stones and bridge deck.
export function raceCourse(shore,track){
 if(!track)return;
 const {path,lo,hi}=track;
 let best,score=-Infinity;
 const clean=(x,z)=>bank(x,z)<-.086&&wet(x,z)&&!deck(x,z)&&floorY(x,z)<.006;
 for(const start of [-.25,-.63,.26,-1.04,.61,-1.64,-2.41,lo+.162]){
   if(start<lo||start>hi-1.02)continue;
   const [x,z]=path(start),[nextX,nextZ]=path(start+.35);
   const across=angle(atan2(x-nextX,z-nextZ)-shore.a);
   // Looking down-current keeps left and right on separate tracks,
   // even where this bank curls back on itself.
   for(const offset of [clamp(across,-.236,.236),0,-clamp(across,-.196,.196)]){
     const turn=shore.a+across-offset,u=sin(turn),v=cos(turn);
     let span=0;
     for(let i=0;i<=3.24&&i<=hi-start-.01;i+=.064){
       const [a,b]=path(start+i);
       if(!clean(a+.153*v,b-.153*u)||!clean(a-.153*v,b+.153*u))break;
       span=i
     }
     if(span<.896)continue;
     const n=min(span,3)*1.414-.45*abs(start)-.21*abs(across-offset);
     if(n>score){
       score=n;
       best={x,z,turn,u,v,span,at:s=>path(start+s)}
     }
   }
 }
 return best
}

function scene(parent,course,short){
 const root=group(parent,'도윤과 나뭇잎 경주');
 const pair=[-1,1].map(side=>({side,...streamLeaves(root,side,short)}));
 const {x,z,u,v,turn,span,at}=course,aim=V();
 const speed=min(.79,span/4.25);
 function draw(m,view,time){
   const r=m.race,e=view.eye,age=m.time-r.start;
   const fall=r.first?m.time-r.release:-1;
   const down=smooth(0,.754,age),hold=1-smooth(.08,.691,fall);
   const follow=smooth(1,4.97,fall),end=smooth(4.1,duration,fall);
   const height=.576+.528*(1-down)+.152*follow+.164*end;
   const bob=.004*sin(2.7*age);
   for(let k=0;k<2;k++){
      const o=pair[k],{leaf,side}=o;
      const f=fall-(r.first===side?0:stagger),open=smooth(.581,.962,f);
      const retreat=smooth(.784,1.454,f);
      const contact=max(0,f-drop),ease=smooth(0,.646,contact);
      const phase=age*2.1+side*.892;
      const run=speed*(contact-.178*(1-exp(-contact/.178)));
      const shift=side*(.147-.029*ease)+.008*sin(phase)*ease;
      const [px,pz]=at(run);
      const lower=smooth(.023,.639,f);
      const point=.051+.174*(1-lower);
      const h=.008+point*(1-clamp((f-.676)/.113)**2);
      const back=.092*(1-lower);
      const wave=.0027*sin(3.98*age+5*k)+.001*cos(4.73*phase);
      leaf.position.set(px+shift*v+back*u,h+wave,pz-shift*u+back*v);
      const unwind=.157*side+.714*contact*side+.184*sin(phase)*ease;
      leaf.rotation.set(.096*(1-open)+.049*sin(phase),turn+unwind,side*(.046+.064*sin(phase))*(1-.544*ease),'YXZ');
      o.hold(open,retreat,turn,age);
      if(f>=.594&&!r.rub[k]){
         r.rub[k]=true;
         if(f<.764)MarshAudio.play('pinchStem',side*.319)
      }
      if(f>=drop&&!r.wet[k]){
         r.wet[k]=true;
         const waves=view.uniforms.impulses.value;
         let at=4;
         for(let j=5;j<waves.length;j++)if(waves[j].z<waves[at].z)at=j;
         waves[at].set(leaf.position.x,leaf.position.z,time,side>0?.17:.114);
         if(f<drop+.21)MarshAudio.grove('float',leaf.position.x,leaf.position.z,.81)
      }
   }
   aim.copy(pair[0].leaf.position).lerp(pair[1].leaf.position,.5);
   const track=.193*follow;
   const dx=x+.485*u+(aim.x-x)*track,dz=z+.485*v+(aim.z-z)*track;
   e.position.set(dx,max(floorY(dx,dz)+.37,height+bob),dz);
   aim.y=max(.016,aim.y-.018*hold);
   e.lookAt(aim);
   e.fov=48-12.64*follow+7.64*end;e.updateProjectionMatrix();e.updateMatrixWorld();
   root.visible=true;
   if(fall>3.1)m.raced=r.first<0?'willow':'maple'
 }
 return {draw,hide(){root.visible=false}}
}

export function leafRace(view,c){
 let field;
 const sites=new WeakMap();
 c.floatLeaf=(m,key)=>{
    if(!ready(m))return false;
    const r=m.race;
    if(!r){
       if(key!=='KeyF'&&key!==open)return false;
       m.race={start:m.time,first:0,wet:[],rub:[],short:!!c.tale.q.stemStory};
       m.buttons=[];m.hot=-1;MarshAudio.play('glovePick',.049);return true
    }
    if(['KeyF','Escape',close,-1].includes(key)){
       m.race=null;m.buttons=[];m.hot=-1;return true
    }
    const side=[willow,'KeyQ','Digit1','ArrowLeft'].includes(key)?-1:
       [maple,'KeyE','Digit2','ArrowRight','Enter','Space'].includes(key)?1:0;
    if(!r.first&&side&&m.time>r.start+.202){
      r.release=m.time;r.first=side;m.buttons=[];m.hot=-1;
    }
    return true
 };
 return (m,time)=>{
   if(m?.race?.first&&m.time-m.race.release>=duration){
     m.raced=m.race.first<0?'willow':'maple';m.race=null;m.hot=-1;m.buttons=[]
   }
   const plan=ready(m);
   if(!plan||!m.race){
     field?.hide();field=null;return false
   }
   const k=+m.race.short;
   if(!sites.has(plan))sites.set(plan,[]);
   const versions=sites.get(plan);
   field=versions[k]??=scene(plan.site(),plan.course,k);
   field.draw(m,view,time);
   return true
 }
}

export function floatPage(c,m,{g,cut,label}){
 if(!ready(m))return false;
 const touch=c.pointer.touch,r=m.race;
 function button(i,x,y,w,h,name){
   const on=i===m.hot;
   cut(x-2,y-2,w+4,h+5,'#1b100eed',5);
   cut(x,y,w,h,on?'#ffde92':'#39261ced',4);
   cut(x+5,y+2,w-10,1,on?'#fff3cb':'#ad824bd4',1);
   label(name,x+w/2,y+h/2,16,on?'#382219':'#ffdb8f','center',w-12);
   m.buttons.push({i,x:x-2,y:y-2,w:w+4,h:h+5})
 }
 if(!r){
   button(open,137,452,291,45,(touch?'':'F   ')+(m.raced?'나뭇잎 다시 띄우기':'물살에 나뭇잎 띄우기'));
   return false
 }
 button(close,770,27,158,40,touch?'돌아가기':'Esc   돌아가기');
 if(!r.first){
   cut(241,23,478,69,'#231911ec',5);
   cut(249,31,52,52,'#deb068',3);
   c.mentor.portrait(g,251,33,m.time-r.start);
   label('도윤',319,57,16,'#ffcc70','left');
   label(r.short?'“넌 이거 해. 짧아서 못 물어 가.”':'“난 버들잎. 넌 또 단풍잎이지?”',531,57,18,'#ffedc1','center',336,'journal');
   button(willow,169,449,249,49,(touch?'':'Q   ')+'도윤의 버들잎 먼저');
   button(maple,542,449,249,49,(touch?'':'E   ')+'내 단풍잎 먼저')
 }else{
   const age=m.time-r.release;
   if(age>.728&&age<4.97){
     cut(236,451,488,46,'#231913d9',4);
     const line=age>=2.719?'잎은 나란히 흘러가는데, 저 갈대는……':r.short?
       r.first<0?'먼저 가. 한 판 더 하면 되잖아.':'이번엔 네가 사는 거다, 도윤아.':
       r.first<0?'먼저 가, 도윤아.':'이번엔 내가 앞장설게.';
     label(line,480,474,18,'#ffedc6','center',461,'journal')
   }
 }
 return true
}
