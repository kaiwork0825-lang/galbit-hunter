import {goldTitle} from '../first-person/title-logo.mjs';

export function demoEnding(c,sync){
 const by=id=>document.getElementById('demo-'+id);
 const dialog=by('ending'),card=by('card'),review=by('review'),resume=by('continue');
 const revelation=dialog.querySelector('.revelation');
 const note=by('note'),status=dialog.querySelector('output'),manual=by('manual');
 const url=document.querySelector('link[rel=canonical]').href;
 by('name').append(goldTitle());
 const share=by('share');
 if(!navigator.share)share.textContent='데모 링크 복사';
 function message(line=''){
   manual.hidden=true;status.textContent=line
 }
 function write(on){
   message();review.hidden=!on;card.hidden=on;
   (on?note:by('write')).focus({preventScroll:true})
 }
 async function copy(text,done){
   try{
     await navigator.clipboard.writeText(text);
     message(done)
   }catch{
     message('아래 내용을 선택해 복사해 주세요.');
     manual.hidden=false;manual.value=text;manual.focus();manual.select()
   }
 }
 share.onclick=async()=>{
   message();
   if(navigator.share)try{
     await navigator.share({title:document.title,text:'사냥꾼 이야기 · 황금 습지 데모',url});
     return
   }catch(e){if(e.name==='AbortError')return}
   await copy(url,'데모 링크를 복사했습니다.')
 };
 by('write').onclick=()=>write(true);
 by('back').onclick=()=>write(false);
 by('copy').onclick=()=>{
   if(!note.value.trim()){message('먼저 후기를 적어 주세요.');note.focus();return}
   copy(note.value.trim()+'\n\n'+document.title+'\n'+url,'후기와 데모 링크를 복사했습니다.')
 };
 note.oninput=()=>message();
 resume.onclick=()=>{
   if(card.hidden||!dialog.open)return;
   dialog.close();note.value='';message();
   c.tale.close();sync()
 };
 dialog.oncancel=e=>{
   e.preventDefault();
   if(!review.hidden)write(false);
   else if(!card.hidden)resume.click()
 };
 // Prevent held action keys from dismissing the cinematic or firing in the
 // field. The native dialog also keeps touch input off the canvas beneath.
 dialog.addEventListener('keydown',e=>{
   e.stopPropagation();
   if(e.repeat&&e.target.tagName!=='TEXTAREA')e.preventDefault()
 });
 return supplies=>{
   c.demoStats.complete();
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   by('reward').textContent=supplies;
   card.hidden=review.hidden=true;revelation.hidden=false;message();
   dialog.showModal();
   setTimeout(()=>MarshAudio.play('marshEcho',-.29),reduced?700:3510);
   setTimeout(()=>{
     revelation.hidden=true;card.hidden=false;
     resume.focus({preventScroll:true})
   },reduced?2900:6100)
 }
}
