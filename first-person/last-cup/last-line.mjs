// Only plain text is saved. Use the same 28 graphemes on the slip,
// the last letter and the editing counter. Suppress game keys during IME input.
const segments=typeof Intl.Segmenter==='function'?new Intl.Segmenter('ko',{granularity:'grapheme'}):null;
export const letters=s=>segments?Array.from(segments.segment(s),o=>o.segment):Array.from(s);
const clean=s=>(typeof s==='string'?s:'').normalize('NFC')
   .replace(/[\x00-\x1f\x7f\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/gu,' ').replace(/\s+/gu,' ').trim();
export const lastLine=q=>letters(clean(q?.tinLine).slice(0,180)).slice(0,28).join('');

export function parting(c,description='이 기기의 1인칭 저장에만 남습니다.'){
 const inLetter=m=>m===c.book&&m.opened&&c.letters?.canWrite&&c.tale.q.closed;
 const available=m=>m&&(inLetter(m)||m===c.tale.modal&&m.film==='ending'&&m.offered&&!m.replay);
 const dialog=document.getElementById('parting');
 const el=s=>dialog.querySelector(s);
 const input=el('#last-word'),counter=el('output'),send=el('[data-confirm]');
 let scene=null,composing=false;
 const viewport=window.visualViewport;
 function arrange(){
    if(!scene||!viewport)return;
    const height=viewport.height;
    dialog.style.setProperty('--room',Math.floor(height*.975)+'px');
    dialog.style.setProperty('--mid',(viewport.offsetTop+height*.5)+'px');
    dialog.classList.toggle('tight',height<308)
 }
 viewport?.addEventListener('resize',arrange);
 viewport?.addEventListener('scroll',arrange);
 function paint(){
   if(!scene)return;
   const line=clean(input.value),n=letters(line).length;
   counter.textContent=n>28?n-28+'자 초과':n+' / 28';counter.style.color=n>28?'#942e1a':'';
   send.disabled=composing||n>28||!n&&!lastLine(c.tale.q);
   send.textContent=!n&&lastLine(c.tale.q)?'빈칸으로 두기':'한 줄 남기기'
 }
 function edit(m){
   if(dialog.open||!available(m))return;
   scene=m;composing=false;
   input.value=lastLine(c.tale.q);
   el('p').textContent=description;
   paint();arrange();dialog.showModal();input.focus({preventScroll:true});
   input.setSelectionRange(input.value.length,input.value.length);
   MarshAudio.play('page',.1)
 }
 function close(keep=false){
   if(!scene)return;
   const m=scene,q=c.tale.q;
   if(keep){
     paint();
     if(send.disabled||composing||!available(m))return;
     const line=clean(input.value);
     if(line)q.tinLine=line;else delete q.tinLine;
     c.saveRequested=true;
     if(!inLetter(m))m.wroteAt=m.hold;
     MarshAudio.play(inLetter(m)?'page':'glovePick',-.115)
   }else MarshAudio.play('mapFold',.17);
   scene=null;input.value='';dialog.close()
 }
 input.addEventListener('input',paint);
 input.addEventListener('compositionstart',()=>{composing=true;paint()});
 input.addEventListener('compositionend',()=>{composing=false;paint()});
 dialog.addEventListener('cancel',ev=>{ev.preventDefault();if(!composing)close()});
 dialog.addEventListener('keydown',ev=>{
   ev.stopPropagation();
   if(composing||ev.isComposing||ev.keyCode===229)return;
   if(ev.key==='Escape'||ev.key==='Enter'&&ev.target===input){
      ev.preventDefault();
      if(!ev.repeat)close(ev.key==='Enter')
   }
 });
 for(const name of ['keyup','pointerdown','pointerup','pointermove','wheel','contextmenu'])dialog.addEventListener(name,ev=>ev.stopPropagation());
 for(const option of dialog.querySelectorAll('[data-option]'))option.addEventListener('click',()=>{
    input.value=option.textContent;composing=false;paint();input.focus()
 });
 el('[data-back]').addEventListener('click',()=>close());
 el('[data-erase]').addEventListener('click',()=>{input.value='';composing=false;paint();input.focus()});
 send.addEventListener('click',()=>close(true));
 function button(g,d,m,touch){
    if(!m.offered||m.replay)return;
    const line=lastLine(c.tale.q);
    const b={x:654,y:438,w:197,h:54,i:8};
    m.buttons.push(b);
    const x=b.x+98,y=b.y+27;
    d.cut(b.x+3,b.y+5,b.w-6,44,'#261e1adb',5);
    d.word((touch?'':'K   ')+(line?'한 줄 고치기':'한 줄 남기기'),x,y,17,m.hot===8?'#fff7cd':'#ffcc82','center',1,'journal')
 }
 return {edit,button,get writing(){return !!scene},tick(){
    if(scene&&!available(scene))close()
 }}
}
