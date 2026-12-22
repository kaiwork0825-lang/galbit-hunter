import {stamp} from './silver-lake/timekeeper.mjs';
import {loggerStrip} from './solbaram/charcoal.mjs';
import {tracing} from './sujin/impression.mjs';
import {inspection} from './lake-glass.mjs';
import {treeStrip} from './tree-study.mjs';
import {max,min,round,abs} from './land.mjs';

// One small four-bit drawing per completed sighting. Only the rendered
// landscape canvas is sampled, before any lens lettering is composited.
// Pack the two inks together so three pages take 21 KiB in the 3D save.
const width=144,height=75,bytes=width*height/2,plates=new Map();
const ink=[0x291918,0x4e3225,0x725137,0x977447,0xae8c5b,0xc5a16a,0xd4b77e,0xe1c590,0xeace98,0xf2d8a3,0xf6dfae,0xffedbf,
           0x744027,0x9a5128,0xbe7434,0xe4a451];
function page(){
 const c=document.createElement('canvas');
 c.width=width;c.height=height;
 return c.getContext('2d',{willReadFrequently:true})
}
export function drawStudy(m,source){
 // Use the instant the lifted head clears the shoulder, before the
 // animal dips to drink. Replays do not modify the original page.
 if(m.line&&!m.line.done)return;
 const age=m.line?.done?2.48:m.canyonAt===undefined?m.time:m.time-m.canyonAt+.231;
 if(m.replay||m.sketch!==undefined||age<2.31||age>2.9||m.step)return;
 m.sketch=null;
 const a=page();
 const ox=source.width*.208,oy=source.height*.109;
 a.drawImage(source,ox,oy,source.width*.534,source.height*.495,0,0,width,height);
 const pixels=a.getImageData(0,0,width,height).data;
 const grey=new Uint8Array(width*height),levels=new Uint16Array(256);
 for(let i=0;i<grey.length;i++){
   const p=4*i,v=round((pixels[p]*3+pixels[p+1]*6+pixels[p+2])*.1);
   grey[i]=v;levels[v]++
 }
 const cutoff=grey.length*.037;
 let low=0,high=255,n=0;
 while(low<254&&n<cutoff)n+=levels[low++];
 n=0;
 while(high>1&&n<cutoff)n+=levels[high--];
 if(high-low<28)return;
 let sample=0,strip='';
 for(let i=0;i<grey.length;i++){
   const p=i*4,v=grey[i],red=pixels[p],green=pixels[p+1],blue=pixels[p+2];
   const edge=abs(v-(grey[i-width]??v))+abs(v-(grey[i-1]??v));
   const k=min(.999,max(0,(v-low-min(36,.147*edge))/(high-low)));
   const amber=red>green*1.46&&green>blue*1.115&&red>74&&k>.066&&k<.872;
   const index=amber?12+min(3,Math.floor(4.77*k)):Math.floor(k*12);
   if(i%2)strip+=String.fromCharCode(sample*16+index);
   else sample=index
 }
 m.sketch=btoa(strip)
}
export function keepStudy(q,m){
 // Only a finished sighting commits the choice. A later look from
 // the journal may take the other route without replacing this one.
 if(m?.film==='falls'&&!m.replay&&m.step===2)q.calledAtFalls=m.canyonAt!==undefined;
 if(m?.film==='falls'&&!m.replay&&m.step===2&&m.printRead){
   q.printRead=true;if(m.showedBook)q.showedBook=true
 }
 if((m?.film==='lakeA'||m?.film==='lakeB')&&!m.moon&&!m.replay&&m.step===2&&m.kitSeen)q.smallPaw=m.film;
 if(m?.film==='lakeB'&&!m.replay&&m.step===2&&m.sharedFish)q.sawGift=true;
 if(!['falls','lakeA','lakeB'].includes(m?.film)||m.replay||!m.sketch||m.step!==2)return;
 if(!q.studies||typeof q.studies!=='object'||Array.isArray(q.studies))q.studies={};
 q.studies[m.film]=m.sketch
}
function unpack(value){
 if(typeof value!=='string'||value.length!==bytes*4/3||!/^[a-zA-Z0-9+/]+$/.test(value))return;
 if(plates.has(value))return plates.get(value);
 const s=atob(value),card=page(),image=card.createImageData(width,height),p=image.data;
 for(let i=0;i<width*height;i++){
   const b=s.charCodeAt(i>>1),c=ink[i%2?b&15:b>>4];
   p[4*i]=c>>16;p[4*i+1]=c>>8&255;p[4*i+2]=c&255;p[4*i+3]=255
 }
 card.putImageData(image,0,0);
 if(plates.size>=4)plates.delete(plates.keys().next().value);
 plates.set(value,card.canvas);return card.canvas
}
export function study(g,value,x,y,w,h){
 const drawing=unpack(value);
 if(!drawing)return false;
 g.save();g.imageSmoothingEnabled=false;
 g.drawImage(drawing,x,y,w,h);
 g.restore();return true
}

// The chapter strip turns into the actual field drawings on completion.
// If an older expedition has no plate, keep its original landscape.
export function studyStrip(g,q,chapter,x,y){
 if(chapter===2&&q.read.includes('name'))return loggerStrip(g,x,y);
 if(chapter===0&&q.read.includes('reed')){
   const known=q.read.includes('cabin')||q.room?.includes(3);
   g.save();g.fillStyle='#ddba7e';g.fillRect(x,y,342,76);
   g.imageSmoothingEnabled=false;g.drawImage(tracing(known),x,y,128,76);
   g.fillStyle='#5c3822';g.textAlign='left';g.font=MenuArt.font(18,'journal');
   g.fillText('수진의 현장 그림',x+147,y+29);
   g.font=MenuArt.font(15,'journal');
   g.fillText(known?'도윤이 내 앞에 섰다.':'두 켤레가 겹쳐 있다.',x+147,y+54);
   g.restore();return true
 }
 const set=q.studies;
 if(chapter===2)return treeStrip(g,q,x,y);
 if(!set||chapter<3||chapter>4)return false;
 const keys=chapter===3?['falls']:['lakeA','lakeB'];
 if(!keys.every(key=>unpack(set[key])))return false;
 g.save();
 g.fillStyle='#6b4426';g.fillRect(x,y,342,76);
 g.fillStyle='#eac996';g.fillRect(x+1,y+1,340,74);
 if(chapter===3){
   study(g,set.falls,x+5,y+2,141,72);stamp(g,q,x+5,y+54);
   g.fillStyle='#af8748';g.fillRect(x+155,y+6,1,64);
   g.translate(x+248,y+37);g.scale(3.02,3.02);
   StoryArt.comparison(g,{q},'pair',q.lake,0)
 }else{
   for(let j=0;j<2;j++){
     const left=x+171*j;
     study(g,set[keys[j]],left+2,y+2,136,72);
     g.save();g.translate(left+154,y+38);g.scale(1.41,1.41);
     StoryArt.paw(g,q.lake===j?'moon':'plain','#5e3d2a');g.restore()
   }
   g.fillStyle='#9e783c';g.fillRect(x+169,y,1,76)
 }
 g.restore();return true
}

// The same question, wrong-answer hint, index and hit handlers used by
// StoryUI. Leave the source's woodcuts visible even on pre-update saves.
export function comparePages(g,c,t,m,{rect,cut,panel,label,btn}){
 const gold='#ffd072',pale='#ffe9bc',mint='#b9e4bc';
 if(m.glass)return inspection(g,c,m,btn,study);
 rect(0,0,960,540,'#120d0aa3');
 const compact=c.sujinTracing&&!c.sujinTracing.offerPair;
 panel(149,33,662,compact?466:491);
 inspection(g,c,m,btn,study);
 label('도윤의 수첩',176,61,17,gold,'left',206,'journal');
 label('5장   ·   '+m.node.name,731,61,15,'#dcb68e','right',279);
 btn(754,46,32,28,'×',-1);
 rect(174,84,612,1,'#836241');
 label(m.test[0],480,112,21,pale,'center',586,'journal');
 for(let i=0;i<2;i++){
   const id=i?'lakeB':'lakeA',x=178+310*i,y=140,on=m.cursor===i;
   const drawing=t.q.studies?.[id],w=294;
   cut(x-2,y-2,w+4,234,on?gold:'#785536',4);
   cut(x,y,w,230,'#e4c896',3);
   const ink=study(g,drawing,x+3,y+3,288,150);
   if(ink)rect(x+3,y+153,w-6,1,'#ad8153');
   g.save();g.beginPath();g.rect(x,y,w,229);g.clip();
   g.translate(x+w/2,y+(ink?193:111));
   const k=ink?3.25:5.35;g.scale(k,k);
   StoryArt.comparison(g,t,'pair',i,m.time);g.restore();
   if(!ink)label('물가에서 남긴 탁본',x+w/2,y+199,16,'#603821','center',233,'journal');
   btn(x,378,w,41,(c.pointer.touch?'':(i+1)+'    ')+m.test[1][i],i);
   m.buttons.push({x,y,w,h:232,i})
 }
 const prompt=m.wrong?m.test[3]:c.pointer.touch?'범이 찾아온 물자리를 누르세요.':'←   →   고르기         E   확인';
 const lines=MenuArt.wrap(g,prompt,591,16,'journal');
 lines.forEach((s,i)=>label(s,480,(compact?458:446)+(i-.5*(lines.length-1))*19,16,m.wrong?gold:mint,'center',594,'journal'));
 return true
}
