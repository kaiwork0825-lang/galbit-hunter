// The closing shot of the trailer, separated into transparent planes.
// Rebuild with node art/title/bake.cjs using @napi-rs/canvas and sharp.
// The game animates the remaining layers on the original 640 by 360 grid.
'use strict'
const {createCanvas}=require('@napi-rs/canvas')
const path=require('node:path')
const sharp=require('sharp')
const {round:R,floor:F,ceil:C,min,max,abs,sqrt,PI,sin,cos,exp}=Math
const W=640,H=360
const ctx=c=>{let g=c.getContext('2d');g.imageSmoothingEnabled=false;return g}
let g
const cache=new Map()
const cl=(v,a=0,b=1)=>min(b,max(a,v))
const sm=v=>cl(v)**2*(3-2*cl(v))
const mix=(a,b,t)=>a+(b-a)*t
const hash=n=>{let t=Math.imul((n|0)^(n>>>16),0x7feb352d);t=Math.imul(t^(t>>>15),0x846ca68b);return ((t^(t>>>16))>>>0)/4294967296}
const rand=seed=>(a=0,b=1)=>a+(b-a)*hash(++seed)
const noise1=(x,s=0)=>{let i=F(x);return (mix(hash(s+i),hash(s+i+1),sm(x-i))-.5)*2}
const ridge=(x,s=0)=>noise1(x*.009,s)+.55*noise1(x*.019,s+357)+.24*noise1(x*.047,s+821)+.15*noise1(x*.13,s+71)+.06*noise1(x*.3,s+39)
const hex=(v)=>('0'+R(cl(v,0,255)).toString(16)).slice(-2)
function blend(a,b,w){let i=parseInt(a.slice(1,7),16),j=parseInt(b.slice(1,7),16);return '#'+[16,8,0].map(s=>hex(mix(i>>s&255,j>>s&255,cl(w)))).join('')}
const op=(c,a)=>c.slice(0,7)+hex(255*cl(a))
function paint(c,f){const prev=g;g=ctx(c);f(g);g=prev;return c}
function make(w,h,fn){return paint(createCanvas(w,h),fn)}
function once(k,w,h,fn){if(!cache.has(k))cache.set(k,make(w,h,fn));return cache.get(k)}
function b(x,y,w,h,c){if(!w||!h)return;g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))}
function dot(x,y,c){b(x,y,1,1,c)}
function put(c,x=0,y=0,w=c.width,h=c.height){g.drawImage(c,R(x),R(y),R(w),R(h))}
function at(x,y,scale,f,sy=scale){g.save();g.translate(R(x),R(y));g.scale(scale,sy);f();g.restore()}
function line(x,y,u,v,col,w=1,h=w){
  const n=max(1,abs(R(u-x)),abs(R(v-y))),dx=F(w/2),dy=F(h/2)
  g.fillStyle=col
  for(let i=0;i<=n;i++)g.fillRect(R(x+(u-x)*i/n)-dx,R(y+(v-y)*i/n)-dy,w,h)
}
function chain(p,c,w=1,h=w){for(let i=2;i<p.length;i+=2)line(p[i-2],p[i-1],p[i],p[i+1],c,w,h)}
function oval(x,y,rx,ry,c){
  if(rx<=0||ry<=0)return
  ry=R(ry);g.fillStyle=c
  for(let i=-ry;i<=ry;i++){let r=R(rx*sqrt(1-(i/(ry+.18))**2));g.fillRect(R(x)-r,R(y)+i,2*r+1,1)}
}
function poly(P,c){
  g.fillStyle=c
  let lo=10000,hi=-10000
  for(let i=1;i<P.length;i+=2){lo=min(lo,P[i]);hi=max(hi,P[i])}
  for(let y=F(lo);y<=C(hi);y++){
    let pos=[]
    for(let i=0,j=P.length-2;i<P.length;j=i,i+=2){
      const a=P[i+1],b=P[j+1]
      if((a>y)!=(b>y))pos.push(R(P[i]+(P[j]-P[i])*(y-a)/(b-a)))
    }
    pos.sort((a,b)=>a-b)
    for(let j=1;j<pos.length;j+=2)g.fillRect(pos[j-1],y,pos[j]-pos[j-1]+1,1)
  }
}
function grad(x,y,n,r,stops){const c=g.createLinearGradient(x,y,n,r);for(const [j,t] of stops.entries())Array.isArray(t)?c.addColorStop(...t):c.addColorStop(j/(stops.length-1),t);return c}
function haze(x,y,r,h,c,a,glow=false){
 if(a<.001)return
 g.save();g.translate(R(x),R(y));g.scale(1,h/r)
 if(glow)g.globalCompositeOperation='screen'
 let o=g.createRadialGradient(0,0,0,0,0,r)
 o.addColorStop(0,op(c,a));o.addColorStop(.32,op(c,a*.6));o.addColorStop(.69,op(c,a*.18));o.addColorStop(1,op(c,0))
 g.fillStyle=o;g.fillRect(-r,-r,2*r,2*r);g.restore()
}

function pine(x,y,h,c,s,side=null,wide=.27){
 const rng=rand(s),w=max(1,R(h/40))
 x=R(x);y=R(y);h=R(h)
 b(x-F(w/2),y-h,w,h,c)
 for(let a=1;a<h*.88;){
   const size=(2+a*wide)*rng(.64,1)
   for(let k of [-1,1]){
     const xx=x+k*size,yy=y-h+a+size*rng(.32,.77)
     poly([x,y-h+a-size*.62,xx,yy,x+k*.4*size,yy-1,x,y-h+a+size*.55],c)
     if(h>20){
       const col=side&&k===1&&rng()>.2?side:c
       line(x,y-h+a-size*.3,xx,yy,col)
       for(let i=1;i<size;i+=rng(1.3,2.6)){
         const py=mix(y-h+a-size*.43,yy,i/size)
         line(x+k*i,py,x+k*(i+size*.19),py+size*rng(.21,.49),c,1,max(1,R(size*.11)))
       }
     }
   }
   a+=max(2,size*rng(.25,.77))
 }
}
function skyPlate(){
 const key='sky'
 return once(key,745,280,()=>{
   let r=rand(1713)
   const s=['#4b485f','#ac6062','#ec7853','#ffa75b','#ffce68','#fee6a0']
   b(0,0,745,280,grad(0,0,0,193,s))
   for(let i=0;i<260;i++){
     let x=r(0,748),y=r(0,175)
     b(x,y,r(15,190),r(1,4),r()>.75?'#c957350b':'#fff4ba0a')
   }
   const col='#ffe399'
   for(let i=0;i<32;i++){
     const x=F(r(-83,728)),y=F(r(5,152)),w=r(20,180)
     const h=r(4,23)*(1-y/210)
     if(y<80&&x>130&&x<520&&r()<.83)continue
     for(let a=0;a<w;a++){
       const height=R((.67+.43*noise1(a*.036,457+i*108)+.13*noise1(a*.13,1890+i*98))*h*sin(a*PI/w))
       if(height<=0)continue
       b(x+a,y-height,1,height,op('#b54642',.33))
       b(x+a,y,1,max(1,F(height*.25)),op(col,.5))
     }
     for(let j=0;j<6;j++)b(x+r(-15,w),y+r(-1,7),r(3,w*.48),1,op(col,r(.13,.39)))
   }
 })
}
function hills(id,w,horizon,s,base,amp,c,light,tree=0){
 let r=rand(s+302),k='range'+id
 return once(k,w,horizon+1,()=>{
   for(let i=0;i<w;i++){
     let y=R(base+ridge(i,s)*amp+r(-.8,.8))
     y=min(horizon-1,y)
     b(i,y,1,horizon-y+1,c)
     if(tree){
       if(r()>.43)pine(i,y+2,r(.25,1)*tree,c,F(r(17000,99873)),light,.19)
     }else{
       const d=R((ridge(i+6,s)-ridge(i-7,s))*amp)
       if(d>0){
         const z=min(horizon-y,2*d+R(r(1,4)))
         for(let j=0;j<z;j++){
           let m=2*noise1(.17*(i-j*.65),s*12)+noise1(j*.3,s+i)
           if(j/z<.83+m*.29)dot(i,y+j,op(light,.6))
         }
       }
     }
   }
 })
}
function skyline(t,drift,horizon,sunx,suny){
  put(skyPlate(),-28-drift*.012+t*.9,0)
  haze(sunx,suny,185,121,'#ff9c38',.76,true)
  const rs=42
  oval(sunx,suny,rs+6,rs+6,'#ffe98d46')
  oval(sunx,suny,rs,rs,grad(0,suny-rs,0,suny+rs,['#fffde1','#fff8be','#ffda65']))

  const layers=[
   [25,72,31,'#cb6a51','#ffb65a',0,.018],[764,55,29,'#91414a','#df6b3a',0,.035],
   [397,33,19,'#653449','#ac5150',9,.065],[91,18,10,'#392941','#723848',16,.09]
  ]
  layers.forEach(([seed,offset,amp,c,l,tree,k],i)=>{
    put(hills(i,870,horizon,seed,horizon-offset,amp,c,l,tree),-90-drift*k,0)
    haze(sunx,suny+33,260,119,'#ff8f35',.37,true)
    if(i>0)b(0,horizon-55,640,55,grad(0,horizon-58,0,horizon,[op(l,0),op('#ff8d56',.24)]))
  })
}
const mapleTones=[
 ['#522e32','#81362a','#b64526','#e87428','#ffbd4a','#ffe487'],
 ['#473331','#8e5329','#b96e22','#e79e28','#ffd85d','#fff09a'],
 ['#263b3b','#494a2e','#817829','#b7a43b','#f2ce5c','#ffe880'],
 ['#212c33','#2e3e39','#48563d','#747539','#9d9836','#d6b64a'],
 ['#24202c','#33202a','#52302e','#85442a','#be5a27','#fb9133'],
 ['#151924','#1c202b','#262433','#3f2831','#803622','#bd5525']
]
function tuft(x,y,w,h,pal,seed){
 const r=rand(seed)
 for(let k=0;k<5;k++){
   let ky=y+h*(.08-k*.18),kw=w*(1.05-k*.11),kh=h*(1.05-k*.16)
   if(k===0)oval(x,y,w*.89,h*.9,pal[0])
   if(k<4)oval(x,ky,kw*.85,kh*.91,pal[k])
   for(let j=0;j<9;j++){
     let a=.46-j*.49+r(-.14,.12)
     const u=x+cos(a)*kw*.76,v=ky+sin(a)*kh*.8
     oval(u,v,kw*r(.19,.39),kh*r(.24,.5),pal[k])
     for(let m=0;m<12;m++){
       let xx=u+r(-.35,.35)*kw,yy=v+r(-.58,.53)*kh
       b(xx,yy,r(1,max(2,kw*.16)),r(1,max(1.7,kh*.14)),pal[cl(k+(r()>.47?1:-1),0,5)])
     }
   }
 }
 for(let m=0;m<w*3;m++){
   let dx=r(-.97,.97),dy=sqrt(max(0,1-dx*dx))
   let px=x+dx*w,py=y-h*dy*r(.88,1.56)
   const l=r(.8,max(2,w*.14))
   b(px,py,l,l*.7,pal[r()>.25?3:5])
   if(r()>.25)b(px+l,py-1,l*.8,1,pal[4])
 }
}
function bankcover(key,scroll,top,palette){
 const L=once('bank'+key,1450,160,()=>{
   const r=rand(2356+palette)
   for(let i=0;i<98;i++){
     let x=r(-18,1480),y=r(103,175)
     for(let j=0;j<70;j++){
       const u=x+r(-18,18),h=r(5,34)
       line(u,y,u+r(-13,8),y-h,mapleTones[palette][F(r(0,3))],F(r(1,4)),1)
     }
   }
   for(let i=0;i<55;i++){
     const x=r(-10,1460),y=127+25*sin(x*.011)+r(-18,20),w=r(24,51)
     tuft(x,y,w,w*.69,mapleTones[palette],F(r(1,32256)))
   }
 })
 put(L,-scroll,top)
}


function cliff(){
 const r=rand(7481)
 for(let x=0;x<385;x++){
   const y=226+ridge(x,62)*5+.00051*x*x+max(0,x-214)*.85
   b(x,y,1,365-y,'#201b2c')
   b(x,y,1,15+r(-4,6),'#4c2d2b')
   if(r()<.36)b(x,y+r(-4,3),r(2,8),r(2,7),'#a34424')
   line(x,y+5,x+r(-2,12),y-10*r(),r()>.4?'#cb5826':'#7e3724')
 }
 for(let j=0;j<68;j++){
   const x=r(0,366),y=248+.00051*x*x+max(0,x-202)*.85+r(-2,33),h=r(16,85),w=r(6,44)
   poly([x-w,y+6,x-3,y-6,x+w,y-4,x+w+3,y+7,x+w*.44,y+h,x-w*.7,y+h],j%4===0?'#2e1d2a':'#1a1927')
   poly([x-w,y+6,x-3,y-6,x+w,y-4,x+w-6,y+3,x,y+1],j%2===0?'#673027':'#43252e')
   line(x+w-1,y-4,x+w,y+5,'#b64325')
   poly([x+w,y+3,x+w+4,y+7,x+w*.58,y+h*.6,x+w*.6,y+21],'#482130')
 }
 for(let i=0;i<430;i++){
   let x=r(6,261),y=232+.00051*x*x+max(0,x-217)*.85+r(-4,23)
   let a=r(2,20)
   const j=r()
   const c=j>.77?'#c0532a':j>.44?'#7a3429':'#381f2a'
   line(x,y,x-a*.52,y-a,c,r(1,4)|0)
   b(x-a*.52-1,y-a,r(1,5),r(1,3),j>.77?'#ffb536':'#c66120')
 }
 for(let i=0;i<169;i++){
  const x=r(0,209),y=r(252,364)+x*x*.0009
  b(x,y,r(1,23),r(1,4),r()>.7?'#190f20':'#37202c')
 }
}
function duskWood(){
 const r=rand(934)
 for(let i=0;i<16;i++){
   const x=i*9,h=r(120,259)
   if(x>102)continue
   pine(x-15,258,h,'#332132',550+i,'#9e472c',.23)
 }
 for(let i=0;i<16;i++)tuft(r(-19,71),r(121,250),r(17,48),r(12,34),mapleTones[F(r(4,6))],1458+i*347)
}
function sunsetTree(){
 let r=rand(2827)
 // Long tapering branch strokes with torn bark.
 chain([16,339,23,168,59,74,44,5,13,-74],'#1b1827',41,32)
 chain([42,214,26,161,65,72,50,13,16,-26],'#36202c',18)
 chain([41,282,47,181,85,67,63,4],'#6e3029',4)
 chain([28,180,73,69,149,41,185,-12],'#281929',16,17)
 chain([19,189,69,84,158,41,170,9,183,-14],'#421e2a',8)
 chain([27,175,81,79,151,47,232,39,286,10],'#261728',6)
 chain([27,175,81,79,151,49,232,42,286,13],'#963525',2)
 chain([135,51,161,63,194,60,213,73],'#301a24',3)
 chain([203,44,231,36,249,44,271,40,294,28,321,34,338,41],'#301a25',3)
 chain([259,42,278,45,303,36,321,41],'#533027',2)
 chain([268,40,289,31,307,18,325,-12],'#301926',4)
 for(let i=0;i<44;i++){
    let x=r(-15,330),y=r(-27,29)+21*sin(x*.021)+14
    if(x>210)y-=6
    const w=r(12,57)*(1.3-x/360)
    tuft(x,y,w,w*r(.56,.9),mapleTones[i%4===0?4:5],F(r(7,19086)))
 }
 for(let i=0;i<17;i++)tuft(r(-11,89),r(34,119),r(11,30),r(10,28),mapleTones[i%2?5:4],F(r(74,40924)))
 for(let i=0;i<10;i++)tuft(166+7*i,60+7*sin(i*.82),r(7,17),r(5,9),mapleTones[4],F(r(61,17004)))
 for(let i=0;i<18;i++)tuft(r(-11,183),r(-30,38),r(13,46),r(8,32),mapleTones[5],i*888+451)
}
function typeface(){
 let mask=once('mask',134,29,()=>{
   const c='#fff',p=(x,y,w,h)=>b(x,y,w,h,c)
   // 갈
   at(1,1,1,()=>{
     p(0,0,14,4);p(10,3,4,8);p(17,0,4,11);p(20,4,5,4)
     p(2,13,19,3);p(17,15,4,5);p(2,18,19,3);p(2,20,4,6);p(2,24,20,3)
   })
   // 빛
   at(29,1,1,()=>{
     p(0,0,4,11);p(10,0,4,11);p(3,3,8,3);p(3,8,8,3);p(17,0,4,12)
     p(8,12,6,2);p(1,15,20,3)
     for(let j=0;j<9;j++){let d=F((j/8)**1.56*9);p(8-d,18+j,6,1);p(8+d,18+j,6,1)}
   })
   // 사
   at(59,1,1,()=>{
     p(5,1,5,8)
     for(let j=0;j<15;j++){
       let d=R((j/14)**1.4*5.65)
       p(5-d,8+j,5,1);p(5+d,8+j,5,1)
     }
     p(18,0,4,27);p(21,10,5,4)
   })
   // 냥
   at(88,1,1,()=>{
     p(0,0,4,12);p(0,9,13,3);p(15,0,4,13);p(18,2,5,3);p(18,8,5,3)
     for(let j=0;j<13;j++){
       const a=min(j,12-j),d=[5,3,2,1,1,0,0][a],gap=[0,0,0,6,10,12,12][a]
       if(gap){p(d,14+j,10-d-gap/2,1);p(10+gap/2,14+j,10-d-gap/2,1)}
       else p(d,14+j,20-d*2,1)
     }
   })
   // 꾼
   at(112,1,1,()=>{
     p(1,0,9,3);p(6,2,4,8);p(12,0,9,3);p(17,2,4,8)
     p(-1,12,23,3);p(9,15,4,6);p(1,17,4,10);p(1,23,20,4)
   })
 })
 const m=mask.data(),f=(x,y)=>x>=0&&y>=0&&x<134&&y<29&&m[(y*134+x)*4+3]>120
 return once('goldtype',425,125,()=>{
   g.translate(11,13)
   const unit=3
   for(let [radius,yshift,c] of [[5,10,'#1a101e8a'],[5,8,'#25121c'],[4,5,'#31111c'],[5,1,'#2b1920'],[4,0,'#301c25'],[2,5,'#864121'],[1,4,'#c46925'],[1,2,'#722e21'],[1,0,'#773617']]){
     for(let i=0;i<134;i++)for(let j=0;j<29;j++){
       if(!f(i,j))continue
       const x=i*unit,y=j*unit+yshift,n=radius
       b(x-n,y-n+min(n,2),unit+2*n,unit+2*max(0,n-2),c)
       b(x-n+min(n,2),y-n,unit+2*max(0,n-2),unit+2*n,c)
     }
   }
   for(let i=0;i<134;i++)for(let j=0;j<29;j++)if(f(i,j)){
     const x=i*unit,y=j*unit,u=cl((j-2)/26)
     const top=!f(i,j-1),btm=!f(i,j+1),left=!f(i-1,j),right=!f(i+1,j)
     const v=j<13?blend('#fff9d3','#ffda80',u*2):blend('#ffcf60','#ef942b',u*2-1)
     b(x,y,3,3,v)
     if(left)b(x,y,1,3,'#fff2ae')
     if(right)b(x+2,y,1,3,j<12?'#f5b54b':'#df6d29')
     if(top)b(x,y,3,1,j<16?'#fffff3':'#ffe999')
     if(btm)b(x,y+2,3,1,j<11?'#e68830':'#bf5a21')
     if(top&&left)b(x,y,1,1,'#fff8bf')
     if(hash(i+1222*j)>.95&&!top&&!btm)b(x+1,y+1,2,1,'#f57f1036')
   }
 })
}

// Pack only the scenery. Water, cranes, fire, hunter and falling leaves
// are painted in real time. The 118-pixel last strip holds the gold lettering.
const planes=createCanvas(W,219+H+H+118)
function layer(y,h,draw){
 const plane=make(W,h,draw)
 ctx(planes).drawImage(plane,0,y)
}
layer(0,219,()=>skyline(10,19.18,219,189,122))
layer(219,H,()=>{
 put(once('distant',789,360,()=>{
    const r=rand(2718)
    for(let i=0;i<29;i++){
      let x=r(573,797),y=239+x*.035-22*exp(-.001*(x-668)**2),h=r(13,123)*(x-531)/180
      b(x-13,y,35,20,'#2a2130');pine(x,y,h,'#291e30',F(r(198,7566)),'#703548',.22)
    }
    for(let i=0;i<55;i++)tuft(r(549,781),r(241,278),r(15,43),r(10,22),mapleTones[5],F(r(5,2866)))
 }),37,0)
 put(once('duskwood',280,360,duskWood),1,0)
 put(once('cliff',430,360,cliff),-2,0)
 oval(132,237,39,5,'#261522da')
})
layer(579,H,()=>{
 put(once('sunsetTree',416,360,sunsetTree),-32,0)
 bankcover(4,198,246,5)
})
layer(939,118,()=>put(typeface(),212,0,397,118))
sharp(planes.toBuffer('image/png')).webp({lossless:true})
 .toFile(path.resolve(__dirname,'../../opening/planes.webp'))
 .then(({size})=>console.log('Opening scene',size,'bytes'))
 .catch(e=>{console.error(e);process.exitCode=1})
