// The keepsake shelf remains open behind the recollection. Give the
// scene its own clock and controls. No story modal, field visit or loot.
import {supperInput,supperPage} from './shared-supper.mjs';
const recorded=q=>q.lastBite==='half'||q.lastBite==='whole';
export const dinnerItem=name=>name==='기름종이 수첩'||name==='찌그러진 양철잔';
export function supperAlbum(c){
 let page=null;
 function start(){
   if(page)return;
   const q=c.tale.q;
   page={node:{id:'pages'},at:0,time:0,closeView:true,buttons:[],fromBook:true,
     recorded:recorded(q)?q.lastBite:null};
   supperInput(page,61);c.pointer.inside=false
 }
 function clear(){page=null}
 function press(code){
   if(!page)return;
   const m=page;
   supperInput(m,['Backspace','KeyL','KeyN'].includes(code)?'Escape':code);
   if(m.supper)return;
   // Old saves may predate this choice. Recording it is explicit. All
   // subsequent visits are read-only, even if the other reply is tried.
   const q=c.tale.q;
   if(!m.recorded&&m.bite&&!recorded(q)){
      q.lastBite=m.bite;c.saveRequested=true
   }
   clear();c.pointer.inside=false
 }
 function render({word,rect,cut,hit}){
   page.buttons=[];
   const label=(s,x,y,size,color,align,width,font)=>{
     word(s,x,y,size,color,align,0,font)
   };
   return supperPage(c,page,{rect,cut,label,button:(x,y,w,h,i)=>hit(x,y,w,h,()=>press(i))})
 }
 return {get page(){return page},start,press,clear,render}
}
