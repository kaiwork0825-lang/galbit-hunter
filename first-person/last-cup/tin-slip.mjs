import {T,group} from '../../art/hunter/voxel.mjs';
import {fieldBrush} from '../field-hands.mjs';
import {glove} from '../wool-glove.mjs';
import {sin,cos,PI,smooth,clamp,mix} from '../land.mjs';
import {charcoalPencil} from '../last-book.mjs';
import {letters,lastLine} from './last-line.mjs';

function paper(){
 const sheet=document.createElement('canvas');
 sheet.width=700;sheet.height=356;
 const g=sheet.getContext('2d');
 const b=(x,y,w,h,t)=>{g.fillStyle=t;g.fillRect(x,y,w,h)};
 const tex=new T.CanvasTexture(sheet);
 tex.colorSpace=T.SRGBColorSpace;
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
 const stock=sheet.cloneNode(),print=sheet.cloneNode();
 let prior='',strokes=[],edge=-1,clock=-1,last=-1;
 function compose(line){
   prior=line;clock=-1;strokes=[];last=-1;edge=-1;
   const wash=g.createLinearGradient(0,20,643,204);
   for(const [t,col] of [[0,'#cea267'],[.18,'#efd09a'],[.3,'#f6d9a3'],[.498,'#e5c287'],[.51,'#f4d293'],[.92,'#f9dfac'],[1,'#dab278']])wash.addColorStop(t,col);
   b(0,0,700,356,wash);
   for(let k=0;k<1408;k++)b((79*k+55)%700,(137*k+13)%355,3+k%5,2,k%3?'#fff6d520':'#66211210');
   b(24,20,2,308,'#9a5d4161');b(29,20,3,308,'#b65e496b');
   for(let i=0;i<5;i++)b(42,80+i*58,618,2,'#87613642');
   // A ring from the rim of a wet tin, interrupted by the fold.
   for(let i=0;i<249;i++){
     const t=i*2*PI/249;
     if(i%31<2)continue;
     b(Math.round(584+83*cos(t)),Math.round(323+79*sin(t)),i%6+3,i%5+3,'#70341424')
   }
   const ink=(txt,x,y,size,color,w)=>{
      g.textAlign='left';g.font=MenuArt.font(size,'journal');g.fillStyle=color;
      g.lineWidth=1.64;g.lineJoin='round';g.strokeStyle=color;g.strokeText(txt,x,y,w);
      g.fillText(txt,x,y,w)
   };
   ink('도윤아,',69,72,39,'#6f4427',214);
   for(const [x,y,n] of [[568,68,6],[614,56,5]]){
     for(let i=0;i<n;i++){
       for(const d of [-1,1])b(x+4*i*d,y-3*i,5,5,'#8d4631')
     }
     b(x,y+4,4,5,'#8d4631')
   }
   b(336,0,2,356,'#91633842');b(339,0,4,356,'#fff8d438');
   for(let k=0;k<7;k++)b(699-8*k,300+k*8,8*(k+1),8,k%2?'#cc955f':'#dcae71');
   stock.getContext('2d').drawImage(sheet,0,0);
   // Premeasure whole lines in the journal face. Keep grapheme clusters
   // together even when the player uses composed letters or emoji.
   const chars=letters(line),lines=[];
   g.font=MenuArt.font(40,'journal');
   const width=str=>g.measureText(str).width;
   while(chars.length){
      let count=1;
      while(count<chars.length&&width(chars.slice(0,count+1).join(''))<=546)count++;
      if(lines.length>=2)count=chars.length;
      else if(count<chars.length){
        const space=chars.lastIndexOf(' ',count);
        if(space>count*.63)count=space
      }
      lines.push(chars.splice(0,count));
      while(chars[0]===' ')chars.shift()
   }
   let time=.918;
   for(const [row,run] of lines.entries()){
      const y=133+58*row,words=run.join(''),ratio=Math.min(1,548/Math.max(1,width(words)));
      ink(words,72,y,40,'#2b2019',548);
      let prefix='',x=72;
      for(const glyph of run){
         prefix+=glyph;
         const right=72+ratio*width(prefix),quiet=/^\s$/u.test(glyph);
         const d=quiet?.093:.125+.042*Math.min(1,(right-x)/33)+.017*sin(time*16);
         strokes.push({x,right,y,row,start:time,d,end:time+d,quiet});
         time+=d;x=right
      }
      time+=.295
   }
   print.getContext('2d').drawImage(sheet,0,0)
 }
 function draw(line,t,pencil,sending){
   if(prior!==line)compose(line);
   if(t<clock)last=-1;
   clock=t;
   const end=strokes.at(-1).end;
   const lift=smooth(.404,.931,t)*(1-smooth(end,end+.488,t))*(1-sending);
   pencil.visible=lift>.002;
   let index=strokes.findIndex(o=>o.end>t);
   if(index<0)index=strokes.length-1;
   const o=strokes[index],prev=strokes[index-1];
   const u=clamp((t-o.start)/o.d),motion=smooth(0,1,u);
   const returning=prev&&o.start>prev.end&&t<o.start;
   let x=mix(o.x,o.right,motion),y=o.y-14;
   let raised=0;
   if(returning){
      const k=smooth(prev.end,o.start,t);
      x=mix(prev.right,o.x,k);y=mix(prev.y,o.y,k)-14;raised=sin(PI*k)
   }
   if(pencil.visible){
      const bob=sin(PI*u),arc=1-lift;
      const tipX=x+3.5*sin(PI*4*u)*bob,tipY=y+12*sin(PI*(u*4-.54))*bob;
      pencil.position.set(.334*(tipX/700-.5)+.257*arc,.17*(.5-tipY/356)-.166*arc,
         .003+.031*raised+.049*arc+.007*(o.quiet?bob:0));
      pencil.rotation.set(.026*sin(12*t),-.076*sin(6*t),-.108+.171*tipX/700+.037*sin(33*t)+.354*arc);
      if(last!==index&&t>=o.start&&u<.78&&!o.quiet&&!sending){
         MarshAudio.play('writeGlyph',.001*(x-350),o.d>.14);last=index
      }
   }
   // Reveal just the graphite under the point. The paper grain, water
   // stain and line wrapping stay fixed while the hand travels back.
   const span=returning?0:Math.round(mix(o.x,o.right,motion)-68);
   const mark=t>=end?3000:o.row*800+span;
   if(mark===edge)return;
   edge=mark;
   if(t>=end)g.drawImage(print,0,0);
   else{
      g.drawImage(stock,0,0);
      const top=93+58*o.row;
      if(o.row)g.drawImage(print,66,93,572,top-93,66,93,572,top-93);
      const reveal=Math.max(0,Math.min(572,span+2));
      if(reveal)g.drawImage(print,66,top,reveal,58,66,top,reveal,58)
   }
   tex.needsUpdate=true
 }
 return {tex,draw}
}
export function farewellSlip(view,root){
 const ctx=fieldBrush(view.material),node=group(root,'도윤에게 남긴 쪽지');
 const {box,finish}=ctx.brush(node,'접었던 자리');
 box(0,-.085,-.004,.339,.171,.005,0xc69055);
 box(-.003,-.084,-.002,.338,.171,.005,0xe1c398);
 box(-.099,-.089,-.002,.011,.004,.007,0xc58742);
 finish();
 const {tex,draw}=paper();
 const pencil=charcoalPencil(ctx,node,'쪽지에 쓰는 오른손');pencil.scale.setScalar(.604);pencil.visible=false;
 const ink=new T.Mesh(new T.PlaneGeometry(.334,.17),new T.MeshBasicMaterial({map:tex,color:0xefe6d4}));
 ink.name='보내지 못한 한 줄';ink.position.z=.004;node.add(ink);
 const grip=glove(ctx,node,-1);
 grip(-.169,-.067,.006,1,-.129,.566);
 node.scale.setScalar(.746);
 view.skipReflection.push(node);
 return {
   frame(m,q,eye){
      const value=lastLine(q);
      const t=m.time+(m.hold||0),age=m.hold-(m.wroteAt??-1);
      const ease=smooth(.018,.781,age)*smooth(19.248,18.705,m.time);
      const up=ease*smooth(18.229,18.696,m.time);
      node.visible=!!value&&up>.002;
      if(!node.visible)return;
      const sending=smooth(18.705,18.981,m.time);
      draw(value,m.wroteAt==null||m.replay?100:age+Math.max(0,m.time-18.705),pencil,sending);
      node.position.set(-.124+.151*up,-.33+.327*up+.002*sin(2.16*t),-.546+.086*up).multiplyScalar(.746);
      node.position.applyQuaternion(eye.quaternion).add(eye.position);
      node.quaternion.copy(eye.quaternion);
      node.rotateX(-.423+.402*up);
      node.rotateY(.148-.091*up+.006*cos(t));
      node.rotateZ(.132-.096*up+.005*sin(t*2))
   },
   release(){
      const i=view.skipReflection.indexOf(node);
      if(i>=0)view.skipReflection.splice(i,1);
      tex.dispose();ink.material.dispose()
   }
 }
}
