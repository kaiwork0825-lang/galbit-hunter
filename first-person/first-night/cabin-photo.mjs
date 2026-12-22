import {smooth,mix,sin} from '../land.mjs';
import {button} from './portrait.mjs';

const tack=1.431,done=2.674;
const amount=(m)=>{
 const pin=m.roomView?.pin;
 if(!pin)return m.roomView?.hung?1:0;
 const t=(pin.back??m.time)-pin.start;
 return smooth(.204,tack,t)*(pin.back?smooth(.594,0,m.time-pin.back):1)
};

export function notesForPhoto(q,m){
 const r=m.roomView;
 if(r.hung)return [
    '모서리가 다 닳도록 두 장 다 들고 다녔어. 이제 네 건 여기 둘게.',
    '늦어서 미안해, 도윤아.'
 ];
 return [
    q.portraitWave?'이름만 불렀는데 네가 손을 흔들었다. 바로 코앞에 앉아서, 꼭 멀리서 날 본 것처럼.':'첫눈을 맞던 우리 둘. 네가 마지막으로 찍힌 저녁 사진을 그 옆에 대 봤다.',
    '산막에 걸어 놓는다며. 네 것도 뽑아 왔어.'
 ]
}
export function photoKey(c,m,key){
 const r=m.roomView;
 if(m.index!==0||!m.detail||!r?.wallet)return false;
 if(r.pin){
   if(key==='Escape'&&!r.pin.back){
     if(!r.hung){r.pin.back=m.time;MarshAudio.play('mapFold',.088)}
     else r.pin=null
     m.buttons=[]
   }
   return true
 }
 if(key==='KeyR'&&!r.hung&&m.age>=1.165){
    m.walletAt=0;m.buttons=[];r.pin={start:m.time};
    MarshAudio.play('page',.232);return true
 }
 if(m.walletAt){
   if(['KeyF','Escape','Space','Enter','KeyE'].includes(key)){
     m.walletAt=0;m.buttons=[];MarshAudio.play('mapFold',.243)
   }
   return true
 }
 if(key!=='KeyF')return false;
 if(m.age>=1.132){m.walletAt=m.age;m.buttons=[];MarshAudio.play('page')}
 return true
}
// Tuck a second print under the brass tab on the frame. Cancelling
// the approach leaves no flag. A replay can only change this room.
export function photoTick(c,m){
 const r=m.roomView,p=r.pin;
 if(p.back){if(m.time-p.back>.6)r.pin=null;return}
 const age=m.time-p.start;
 if(age>=tack&&!r.hung){
   r.hung=true;
   if(!m.replay){c.tale.q.sparePhoto=true;c.saveRequested=true}
   MarshAudio.play('pinchStem',-.254)
 }
 if(age>1.978&&!p.release){p.release=true;MarshAudio.play('glovePick',.297)}
 if(age>=done)r.pin=null
}

// The first snow photo has always hung on the wall. The newer print
// comes out of our own wallet, not the cabin of someone who didn't return.
export function fromWallet(ctx,parent,glove){
 const loan=ctx.pocket;
 if(!loan)return ()=>0;
 const {node,box,finish}=ctx.brush(parent,'지갑에서 꺼낸 사진');
 box(0,-.155,0,.355,.304,.004,0xc49468);
 box(0,-.153,.003,.351,.299,.003,0xf6dfb4);
 box(.062,-.151,.006,.087,.014,.002,0xe9c993);
 box(.091,-.151,.009,.036,.008,.002,0xcb9a68);
 const page=ctx.paper(node,loan.sheet,'모닥불 앞의 도윤',0,.016,.006,.326,.2445);
 finish();
 const grip=glove(ctx,node,1);
 let visible=loan.visible;
 loan.ready.then(ok=>{
   if(!ok||ctx.retired)return;
   visible=true;page.material.uniforms.image.value.needsUpdate=true
 });
 // The existing enamel tab sits at x=.15, y=-.21 on the frame.
 const tab=ctx.brush(parent,'사진을 받치는 놋쇠 고리');
 tab.box(.15,-.222,.054,.019,.043,.059,0xd9a553);
 tab.box(.15,-.223,.086,.029,.024,.009,0xf5c76a);
 tab.box(.15,-.209,.091,.009,.006,.003,0xffda86);tab.finish();
 return (k,u,t,m)=>{
   const r=m.roomView;
   const place=amount(m),latch=r?.hung;
   const up=smooth(.529,1.552,u)*smooth(.68,.983,k);
   tab.node.visible=!!(visible&&(latch||place>.58));
   node.visible=!!(visible&&(up>0||latch));
   if(!node.visible)return 0;
   const settle=sin(up*Math.PI),bend=sin(place*Math.PI);
   node.scale.setScalar(mix(.923,.758,place));
   node.position.set(mix(.267+.082*(1-up),.256,place)+.051*bend,
      mix(-.185-.568*(1-up)+.004*sin(t*1.433),-.289,place)+.159*bend,
      mix(.146+.041*settle,.065,place)+.029*bend);
   node.rotation.set(mix(-.129-.163*settle,0,place),mix(-.173+.054*sin(t*1.691),0,place),
      mix(.113+.021*sin(t*1.73)-.247*settle,-.046,place)+.126*bend,'YXZ');
   const hold=latch&&r.pin?smooth(2.372,1.574,t-r.pin.start):latch?0:1;
   grip(.154,-.122,.004,hold,.194-.143*bend,.936);
   return up
 }
}
export function closer(g,c,m,d){
 if(!m.roomView?.wallet)return false;
 const touch=c.pointer.touch;
 const r=m.roomView;
 if(r.pin){
   m.buttons.length=0;
   if(!r.pin.back)button(m,g,d,9,788,18,153,(touch?'':'Esc   ')+(r.hung?'손 떼기':'취소'));
   d.cut(571,372,335,57,'#2b1e19',4);
   d.word(r.hung?'첫눈 사진 아래에 걸었다.':r.pin.back?'다시 지갑으로':'사진을 고리에 끼우는 중',743,403,17,'#ffd484','center',0,'journal');
   return true
 }
 if(!m.walletAt){
   if(m.age>=1.165){
     button(m,g,d,12,r.hung?611:44,478,r.hung?265:215,(touch?'':'F   ')+'사진 크게 보기');
     if(!r.hung)button(m,g,d,42,273,478,239,(touch?'':'R   ')+'도윤 몫 걸어 두기');
   }
   return false
 }
 m.buttons.length=0;
 const t=m.age-m.walletAt,up=smooth(0,.34,t);
 g.save();g.globalAlpha=up;
 d.rect(0,0,960,540,'#190e0bdc');
 g.translate(480,232+39*(1-up));g.rotate(-.025+.112*(1-up));
 d.rect(-261,-201,542,437,'#0f0d12ce');d.rect(-270,-207,540,436,'#f3dfb5');
 g.imageSmoothingEnabled=false;
 g.drawImage(m.roomView.wallet,-256,-192,512,384);
 d.word('도윤이랑  ·  황금 습지',-251,210,17,'#653722','left',0,'journal');
 g.restore();
 button(m,g,d,12,r.hung?359:224,481,242,(touch?'':'F   ')+'사진 내려놓기',true);
 if(!r.hung)button(m,g,d,42,486,481,249,(touch?'':'R   ')+'도윤 몫 걸어 두기');
 return true
}
