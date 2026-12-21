// The return to Seonhwa is available to the main hunt whether or not
// the player took her wildlife survey. Never grant or clear a contract.
const clean=value=>(typeof value==='string'?value:'').slice(0,96).normalize('NFC')
 .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/gu,' ')
 .replace(/\s+/gu,' ').trim();
const valid=/^[\p{L}\p{N} .·_-]+$/u;
const letters=s=>Array.from(s).length;
export function nickname(q){
 const name=clean(q?.fordReturn?.name);
 return name&&valid.test(name)&&/[\p{L}\p{N}]/u.test(name)&&letters(name)<=8?name:''
}
export const comingBack=q=>!!q&&(q.closed||q.read?.includes('hunt'));
export const atFerry=(q,p)=>p?.zone===7&&p.person===2&&comingBack(q);
export function fordStory(q){
 const name=nickname(q),asked=q.words?.[7],waited=q.fordReturn?.waited??(asked===1||asked===2);
 const welcome=asked===2?'약속 지켰네요. 도윤 씨 이름은 아직 기억해요. 이제 당신을 뭐라고 부르면 될까요?':
    asked===1?'오셨네요. 약초를 널다가도 장화 소리만 나면 이쪽을 봤어요. 이렇게 얼굴 보니 좋네요.':
    '늪에 가셨던 분이죠? 미루가 몇 번이나 나루 쪽을 보더라고요. 뭐라고 부르면 될까요?';
 const greeting=waited?'오늘만 세 번이나 발소리에 속았어요. 이번엔 정말 당신이네요.':'미루한테도 전할게요. 여기까지 잘 걸어왔다고.';
 const who=name?name+' 씨':'사냥꾼님';
 return {step:'hunt',place:'마지막 나루',opening:welcome,
    pair:[
     [name?'도윤이가 부른 이름  ·  '+name:'도윤이가 부르던 이름 적기',
       who+', 어서 오세요. '+greeting,'잘 돌아왔어요.',
       '선화한테 네가 부르던 이름을 알려 줬다. 누가 날 그렇게 부르는 게 얼마 만인지.'],
     ['그냥 사냥꾼이라고 불러 줘요.','그럼, 사냥꾼님. 잘 돌아오셨어요. 여기 잠깐 앉았다 가요. 강물이 잔잔해질 때까지만.',
       '잠깐 앉았다 가요.','선화가 강 쪽으로 앉을 자리를 내줬어. 둘이 한참 물소리만 들었다.']
    ]}
}
export function signAtFord(c,accepted){
 const dialog=document.querySelector('#ford-name'),input=dialog.querySelector('input');
 const message=dialog.querySelector('output'),submit=dialog.querySelector('[data-sign]');
 const viewport=window.visualViewport;
 let owner=null,composing=false;
 function layout(){
   if(!owner||!viewport)return;
   dialog.style.setProperty('--fh',Math.floor(viewport.height*.97)+'px');
   dialog.style.setProperty('--fy',(viewport.offsetTop+viewport.height*.5)+'px');
   dialog.classList.toggle('small',viewport.height<294)
 }
 function update(){
   const name=clean(input.value),n=letters(name);
   const wrong=!!n&&(!valid.test(name)||!/[\p{L}\p{N}]/u.test(name));
   submit.disabled=composing||!n||n>8||wrong;
   message.textContent=n>8?(n-8)+'자 초과':wrong?'글자와 숫자로 적어 주세요':n+' / 8'
 }
 function close(keep=false){
   const m=owner;
   if(!m)return;
   if(keep){update();if(submit.disabled)return}
   const name=clean(input.value);
   owner=null;input.value='';dialog.close();
   viewport?.removeEventListener('resize',layout);viewport?.removeEventListener('scroll',layout);
   if(keep&&m===c.witness.active&&comingBack(c.tale.q))accepted(m,name);
   else MarshAudio.play('mapFold',.1)
 }
 function edit(m){
   if(owner||!m?.returning)return;
   owner=m;composing=false;input.value=nickname(c.tale.q);
   dialog.querySelector('p').textContent=window.storyRehearsal?'장면 체험을 나가면 사라집니다.':'별명으로도 좋아요. 이 기기의 1인칭 저장에만 남습니다.';
   layout();update();
   viewport?.addEventListener('resize',layout);viewport?.addEventListener('scroll',layout);
   dialog.showModal();input.focus({preventScroll:true});input.select();
   MarshAudio.play('page',-.16)
 }
 input.addEventListener('input',update);
 input.addEventListener('compositionstart',()=>{composing=true;update()});
 input.addEventListener('compositionend',()=>{composing=false;update()});
 dialog.addEventListener('cancel',e=>{e.preventDefault();if(!composing)close()});
 dialog.addEventListener('keydown',e=>{
   e.stopPropagation();
   if(composing||e.isComposing||e.keyCode===229)return;
   if(e.key==='Escape'||e.key==='Enter'&&e.target===input){
     e.preventDefault();
     if(!e.repeat)close(e.key==='Enter')
   }
 });
 for(const k of ['keyup','pointerdown','pointerup','pointermove','wheel','contextmenu'])dialog.addEventListener(k,e=>e.stopPropagation());
 submit.addEventListener('click',()=>close(true));
 dialog.querySelector('[data-leave]').addEventListener('click',()=>close());
 return {edit,close,get writing(){return !!owner}}
}
