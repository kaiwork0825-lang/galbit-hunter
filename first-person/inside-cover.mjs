import {damselfly} from './fen-water.mjs';
import {keepQuills} from './two-quills.mjs';
import {mix,smooth,sin,cos,atan2,floorY,max} from './land.mjs';
import {T,group} from '../art/hunter/voxel.mjs';
import {fieldBrush} from './field-hands.mjs';
import {glove} from './wool-glove.mjs';

const eligible=m=>m?.film==='falls'&&m.step===2&&m.moon;
const open=48,place=49,raise=50,fold=51,offer=52;
const blank=m=>{m.buttons=[];m.hot=-1};
const begin=m=>{
 m.leaf={start:m.time,from:0,to:0,at:m.time,covered:null,leaving:null};
 blank(m);MarshAudio.play('page',-.24)
};
function reach(a,t){
 return mix(a.from,a.to,smooth(0,.907,t-a.at))
}
function close(m){
 m.leaf.leaving=m.time;blank(m);MarshAudio.play('glovePick',-.09)
}
function align(m,value){
 const a=m.leaf;
 if(a.to===value)return;
 a.from=reach(a,m.time);a.to=value;a.at=m.time;a.covered=null;
 MarshAudio.play('oilWipe',.21);blank(m)
}
function key(m,k){
 if(!eligible(m))return false;
 if(!m.leaf){
   if(k!=='KeyF')return false;
   begin(m);return true
 }
 const a=m.leaf;
 if(a.leaving!==null)return true;
 if(k==='Escape'||k==='KeyF'){close(m);return true}
 if(m.time-a.start<.22)return true;
 if(a.show!=null){
   if(['KeyE','Enter','Space'].includes(k)&&m.time-a.show>.56)close(m);
   return true
 }
 if(k==='KeyA'||k==='ArrowLeft')align(m,1);
 if(k==='KeyD'||k==='ArrowRight')align(m,0);
 if(k==='KeyE'||k==='Enter'||k==='Space'){
   if(!a.to)align(m,1);
   else if(a.covered!==null&&m.time-a.covered>.47){
     a.show=m.time;blank(m);
     MarshAudio.play('glovePick',.262)
   }
 }
 return true
}
function press(m,b){
 if(!eligible(m))return false;
 if(!m.leaf)return b?.i===open&&key(m,'KeyF');
 const k=b?.i===offer?'KeyE':b?.i===place?'ArrowLeft':b?.i===raise?'ArrowRight':b?.i===fold||b?.i===5?'Escape':'';
 return key(m,k)
}
function tick(m){
 const a=m.leaf;
 if(!a)return;
 if(a.leaving!==null){
   if(m.time-a.leaving>.41){delete m.leaf;blank(m)}
   return
 }
 if(a.show!=null&&m.time-a.show>1.275&&!a.offered){
   a.offered=true;m.showedBook=true;
   MarshAudio.play('oilWipe',-.236)
 }
 if(a.covered!==null&&!a.rubbed&&m.time-a.covered>=1.248){
   a.rubbed=true;MarshAudio.play('pinchStem',.081)
 }
 if(a.to&&a.covered===null&&m.time-a.at>.918){
   a.covered=m.time;a.rubbed=false;m.printRead=true;
   MarshAudio.play('glovePick',.033)
 }
}
export const fallsBook={press,key,tick};

export function leafOffer(g,c,m,d){
 if(!eligible(m)||m.leaf)return;
 StoryFilm.button(g,d,m,604,474,297,42,(c.pointer.touch?'':'F   ')+(m.printRead?'두 자국 다시 겹치기':'도윤의 첫 장 펼치기'),open)
}
export function leafPage(g,c,t,m,d){
 const a=m.leaf;
 if(!eligible(m)||!a)return false;
 const now=m.time,closed=a.leaving!==null,over=a.covered!==null;
 const complete=over&&now-a.covered>.47;
 const {cut,word,rect}=d,touch=c.pointer.touch;
 const since=now-a.start,exit=closed?now-a.leaving:-1;
 const veil=closed?1-smooth(.016,.178,Math.abs(exit-.206)):1-smooth(.016,.161,Math.abs(since-.166));
 const alpha=smooth(.237,.65,since)*(closed?1-smooth(0,.153,exit):1);
 const side=a.show==null?-1:now-a.show;
 const hint=(x,w,label,button)=>StoryFilm.button(g,d,m,x,471,w,43,label,button);
 if(alpha>.002){
   g.save();g.globalAlpha*=alpha;
   if(side<.308){
     cut(331,21,298,38,'#25180fea',6);
     word('도윤의 수첩   ·   속표지',480,41,18,'#ffcf79','center',1,'journal')
   }
   const voice=side<0?1:side<1.13?smooth(1.13,.77,side):smooth(2.798,3.33,side)*smooth(7.13,6.37,side);
   if(voice>.007){
     g.save();g.globalAlpha*=voice;
     const w=over?312:414;
     cut(480-w/2,399,w,50,'#231812ee',6);
     const message=over?(side>1?'…또 너부터 찾네.':side>=0?'이거 봐.':'찾았다, 도윤아.'):
       a.to?'발가락 세 개. 하나씩 맞춰 보자.':'네가 그린 발이랑 나란히 놓고 보자.';
     word(message,480,425,18,over?'#ffdf98':'#ffedca','center',1,'journal');
     g.restore()
   }
   if(!closed){
     if(side<0){
       if(complete){
         hint(126,218,(touch?'':'→   ')+'다시 떼기',raise);
         hint(353,254,(touch?'':'E   ')+'옆을 돌아보기',offer);
         hint(616,218,(touch?'':'Esc   ')+'관찰 기록으로',fold)
       }else{
         if(!a.to)hint(242,225,(touch?'':'E   ')+'두 자국 겹치기',place);
         else hint(242,225,(touch?'':'→   ')+'다시 떼기',raise);
         hint(493,225,(touch?'':'Esc   ')+'관찰 기록으로',fold)
       }
     }else if(side>2.738||touch){
       hint(706,225,(touch?'':'E   ')+'관찰 기록으로',fold)
     }
   }
   g.restore()
 }
 if(veil>.001)rect(0,0,960,540,'rgba(13,17,16,'+veil+')');
 return true
}

// From the glass to the real post. Only the view moves. The hunter and
// all free-roaming animals keep their field positions during the memory.
function glance(a,t){
 return a.show==null?0:smooth(.134,1.654,t-a.show)
}
export function besideTheFlag(c,m,eye,root,at){
 const a=m.leaf;
 if(!a||m.time-a.start<.166||a.leaving!==null&&m.time-a.leaving>=.206)return;
 const p=c.tale.mark(Storyline.chapters[3].steps.find(n=>n.film==='falls'),3);
 const x=p.x/8+.397,z=p.y/8+2.268;
 const side=glance(a,m.time);
 const theta=atan2(root.position.x-x,z-root.position.z)+.289+.877*side;
 const y=max(.022,floorY(x,z))+1.613+.009*sin(m.time*2.115)-.043*side;
 eye.position.set(x,y,z);
 eye.lookAt(at.set(x+sin(theta),y-.232+.173*side,z-cos(theta)));
 eye.fov=61.71+2.14*side
}

// Both pages have the same drawing scale. Charcoal goes over the ochre
// underdrawing. The thumb, sheet and shadow travel together.
const w=.176,h=.217;
function inkPage(which){
 const canvas=document.createElement('canvas');canvas.width=312;canvas.height=384;
 const g=canvas.getContext('2d');
 const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
 const write=(s,x,y,n,color)=>{
   g.font='bold '+n+'px Galmuri, monospace';g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;
   g.fillText(s,x,y)
 };
 const dark=which?'#24494c':'#62321f',light=which?'#42736b':'#99512c';
 rect(0,0,312,384,which?'#ecdfb5e5':'#edd093');
 rect(0,0,6,384,which?'#c1a874ad':'#b29055');
 rect(4,380,308,4,which?'#b39364c5':'#aa7840');
 rect(11,0,1,384,'#86633777');
 rect(291,5,17,12,which?'#b7996a99':'#d4a661');
 const r=Ecology.random(which?19703:456);
 for(let j=0;j<1123;j++){
   const x=Math.floor(r()*312),y=Math.floor(r()*384);
   rect(x,y,Math.ceil(r()*7),Math.ceil(r()*3),j%3?'#86491d11':'#fff5c019')
 }
 for(const y of [63,312])rect(27,y,258,2,light+'ba');
 for(const x of [28,277])for(const y of [75,298])rect(x,y,6,6,light);
 write(which?'구름 폭포':'황금 습지',156,37,28,dark);
 g.save();g.translate(159,193);g.scale(8,8);
 if(!which){
   for(const x of [-.48,.48])for(const y of [-.48,.48]){
     g.save();g.translate(x,y);StoryArt.paw(g,'moon',light);g.restore()
   }
 }
 StoryArt.paw(g,'moon',which?'#204247':'#e4b66a');
 g.restore();
 // Charcoal catches the fibres unevenly. Do not brighten the dark toes.
 for(let j=0;j<212;j++)rect(63+Math.floor(r()*163),103+Math.floor(r()*166),1+Math.ceil(r()*5),2,which?'#ecd2a935':'#85491b22');
 if(!which){
   rect(268,320,22,46,'#963b22');rect(274,326,10,10,'#f1cd83');rect(274,344,10,14,'#f1cd83')
 }
 write(which?'방금 남긴 자국':'도윤의 그림',156,344,24,dark);
 if(which===2){
   // Leave only the impression as light gets through the tracing paper.
   // Two headings and the little date stamp should never bleed together.
   g.clearRect(0,0,312,384);
   rect(0,0,312,384,'#ffefbf19');
   g.save();g.translate(159,193);g.scale(7.816,7.816);
   StoryArt.paw(g,'moon','#285052');g.restore();
   const mark=Ecology.random(193);
   for(let j=0;j<248;j++)rect(71+Math.floor(mark()*155),111+Math.floor(mark()*153),1+Math.ceil(mark()*5),2,'#eed99936')
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 map.magFilter=T.NearestFilter;map.minFilter=T.LinearMipmapLinearFilter;map.anisotropy=4;
 const page=new T.Mesh(new T.PlaneGeometry(w,h,which?14:1,which?7:1),
   new T.MeshBasicMaterial({map,transparent:!!which,depthWrite:!which}));
 page.name=which?'폭포의 기름종이':'도윤이 그린 오른발';
 return page
}

function openBook(ctx,node){
 const {box,finish}=ctx.brush(node,'눌어붙은 속표지와 책갈피');
 box(0,-.122,-.015,.207,.244,.011,0x482818);
 box(-.002,-.119,-.01,.203,.238,.01,0x905634);
 box(-.095,-.123,-.004,.016,.246,.014,0x60341e);
 for(let j=0;j<5;j++){
   box(.005,-.115+.0008*j,-.008+.002*j,.186,.226,.003,j%2?0xe4bc75:0xa6793d)
 }
 for(let j=0;j<7;j++){
   box(-.095,-.098+j*.032,.003,.021,.005,.006,0xeab35e);
   box(.097,-.101+j*.034,-.003,.006,.02,.006,0xdba65f)
 }
 box(.052,-.142,-.004,.016,.058,.004,0xaa3423);
 box(.055,-.142,-.001,.003,.052,.003,0xf4b457);
 for(let j=0;j<4;j++)box(.072+.004*j,.103-j*.004,.004,.025-j*.003,.01,.005,0xbf7e31);
 finish()
}


// Rest in the quiet space beside the book. Work in eye space so the feet
// ride the feather through every breath and every change of wrist angle.
function nearSpray(scene,ctx,edge){
 const pose=damselfly({root:scene,brush:ctx}),landing=new T.Vector3();
 const feathers=['연두 실을 감은 깃','붉은 실을 감은 깃'].map(name=>
   edge.getObjectByName(name).getObjectByName('흰 날개깃'));
 return (u,t,enabled)=>{
   for(const plume of feathers)plume.rotation.x=0;
   if(!enabled||u<3.133||u>9.886){pose(0,0,-2,0,0,0,0);return}
   const feather=feathers[1].parent.visible?feathers[1]:feathers[0];
   const hover=smooth(3.133,4.507,u),alight=smooth(4.568,5.483,u);
   const lift=smooth(7.659,8.469,u),away=smooth(8.092,9.886,u);
   const weight=smooth(5.34,5.583,u)*smooth(7.998,7.743,u);
   const tremor=.049*sin(26*(u-5.445))*smooth(6.181,5.46,u);
   feather.rotation.x=-(.081+tremor)*weight;
   landing.set(0,.02,.149);
   feather.localToWorld(landing);
   const drift=1-hover,arc=sin(Math.PI*hover),flit=1-alight+lift;
   const x=landing.x+2.19*drift+.063*(1-alight)+arc*.169+.021*flit*sin(u*6.824)+.088*lift-1.889*away;
   const y=landing.y+.48*drift+.078*(1-alight)+.069*arc+.011*flit*sin(u*10.81)+.138*lift+.159*away;
   const z=landing.z-1.871*drift-.102*(1-alight)-.125*lift-1.757*away;
   const flight=1-smooth(5.369,5.855,u)+smooth(7.616,7.828,u);
   const open=smooth(6.166,6.638,u)*smooth(7.238,6.805,u);
   const yaw=-1.269+.696*arc+.105*sin(3.257*t)*flit+.347*open-1.077*lift;
   pose(x,y,z,yaw,t,flight,.404,open)
 }
}

// Draw at the same field of view as the hunter's hands. The far bank
// remains behind the pages, with its own time, water and weather.
export function printHands(view,c){
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(44,16/9,.018,3);
 const material=new T.MeshLambertMaterial({vertexColors:true}),ctx=fieldBrush(material);
 const wrists=group(scene,'물가에 펼친 속표지'),book=group(wrists,'왼손 수첩'),slip=group(wrists,'오른손 탁본');
 openBook(ctx,book);
 const edge=group(book,'폭포 앞에서 꺼낸 두 깃');
 edge.position.set(.006,.002,-.008);
 edge.scale.setScalar(.648);
 const quills=keepQuills({brush:ctx.brush,material},edge,c,true);
 const left=glove(ctx,book,-1),right=glove(ctx,slip,1);
 left(-.107,-.063,.004,1,-.168,.714);right(.091,-.048,-.003,1,-.236,.694);
 const colour=new T.Color();
 const visitor=nearSpray(scene,ctx,edge);
 scene.traverse(o=>{
   if(!o.isMesh)return;
   const a=o.geometry.attributes.tint,colors=new Float32Array(a.count*3);
   for(let i=0;i<a.count;i++)colour.setRGB(a.getX(i),a.getY(i),a.getZ(i),T.SRGBColorSpace).toArray(colors,3*i);
   o.geometry.setAttribute('color',new T.BufferAttribute(colors,3))
 });
 const old=inkPage(false),fresh=inkPage(true),ink=inkPage(2);
 ink.name='기름종이에 비친 세 발가락';ink.renderOrder=1;slip.add(ink);
 const paper=fresh.geometry.attributes.position,uv=fresh.geometry.attributes.uv;
 book.add(old);old.position.z=.002;slip.add(fresh);
 const ambient=new T.HemisphereLight(0xfff0dd,0xadb6c1,1.683);
 const sun=new T.DirectionalLight(0xffe8c6,2.03);sun.position.set(-2,4,3);
 scene.add(ambient,sun);
 if(__DEBUG__)view.tracings={scene,eye,old,fresh,ink};
 return m=>{
   const a=m.leaf;
   const age=m.time-a.start,t=m.time;
   const over=reach(a,t),press=smooth(.638,.942,over);
   const holding=smooth(.137,.764,age)*(a.leaving===null?1:1-smooth(.002,.413,t-a.leaving));
   const up=sin(Math.PI*over),dip=1-holding;
   const k=a.covered!==null?smooth(0,.636,t-a.covered):0;
   const held=t-(a.covered??-5);
   const tremble=.00123*sin(11.38*t)*k*smooth(2.54,1.06,held);
   const marked=quills(t,false,.108*sin(2.19*t));
   const thumb=smooth(.69,1.279,held)*smooth(2.724,2.08,held);
   right(.091-.029*thumb,-.048+.018*thumb-(marked?.031:0)*press,-.003+.006*thumb+.31*tremble,1,-.236-.088*thumb,.694);
   wrists.position.set(.0033*sin(1.561*age)+.37*tremble,.025+tremble+.004*press-.356*dip+.0023*sin(2.731*t),-.532+.005*press-.016*dip);
   wrists.rotation.set(-.086-.644*dip+.009*sin(1.939*t),.014*sin(t),-.031-.165*dip+tremble*3+.011*sin(t*1.576),'YXZ');
   // Leave space for the leather flap. The tracing has to pass over
   // the feather tips before the two sets of toe marks touch.
   book.position.set(-(marked?.166:.112)*(1-over)-.007,0,0);
   book.rotation.set(.022,.114*(1-over),.083*(1-over),'YXZ');
   slip.position.set((marked?.134:.121)*(1-over)-.007,-.011*(1-over)+.035*up,.012-.00939*over+(marked?.074:.026)*up);
   slip.rotation.set(.022-.138*up,-.131*(1-over),-.109*(1-over)-.18*up,'YXZ');
   const side=glance(a,t),give=a.show==null?0:smooth(.033,.915,t-a.show)*smooth(3.439,1.72,t-a.show);
   wrists.position.x-=.248*side-.047*give;
   wrists.position.y-=.198*side-.16*give;
   wrists.position.z-=.021*side+.117*give;
   wrists.rotation.y+=.49*side+.216*give;
   wrists.rotation.z+=.119*side;
   wrists.rotation.x-=.198*side;
   const shown=a.show==null?-1:t-a.show;
   const visitorDay=marked&&c.weather.rain<.307&&view.uniforms.night.value<.289;
   const hold=visitorDay?smooth(3.176,4.925,shown)*smooth(9.928,8.558,shown):0;
   wrists.position.y+=.039*hold-(marked?.014:0)*(1-side);
   wrists.position.x-=.018*hold;
   visitor(shown,t,visitorDay);
   const transfer=smooth(.944,.998,over);
   fresh.material.opacity=.992*(1-transfer);
   fresh.visible=transfer<1;
   ink.visible=transfer>.001;
   ink.material.opacity=.888*transfer;
   if(fresh.visible){
     const bend=(.012+.008*sin(3.156*t)+.028*up)*(1-press);
     for(let i=0;i<paper.count;i++){
       const x=1-uv.getX(i),y=uv.getY(i);
       paper.setZ(i,bend*x*x*(.782-.438*y+.267*sin(4.01*t+y*3.29)))
     }
     paper.needsUpdate=true
   }
   const night=view.uniforms.night.value;
   sun.intensity=1.994-1.059*night;ambient.intensity=1.624-.54*night;
   for(const p of [old,fresh,ink])p.material.color.setRGB(1-.251*night,.985-.233*night,.933-.116*night);
   view.gpu.clearDepth();view.gpu.render(scene,eye)
 }
}
