// Continue the final shot in the trailer's coordinate system. Time is
// continuous, so neither the camera move nor the opening music restarts.
(() => {
  'use strict';
  window.TitleVista=(canvas,planes)=>{
    const {round:R,floor:F,ceil:C,min,max,abs,sqrt,PI,sin,cos}=Math;
    const W=640,H=360,TAU=2*PI;
    const g=canvas.getContext('2d',{alpha:false});
    if(!g)return null;
    g.imageSmoothingEnabled=false;
    const mod=(v,n)=>v-Math.floor(v/n)*n
    const cl=(v,a=0,b=1)=>min(b,max(a,v))
    const hash=n=>{let t=Math.imul((n|0)^(n>>>16),0x7feb352d);t=Math.imul(t^(t>>>15),0x846ca68b);return ((t^(t>>>16))>>>0)/4294967296}
    const rand=seed=>(a=0,b=1)=>a+(b-a)*hash(++seed)
    const hex=(v)=>('0'+R(cl(v,0,255)).toString(16)).slice(-2)
    const op=(c,a)=>c.slice(0,7)+hex(255*cl(a))
    function b(x,y,w,h,c){if(!w||!h)return;g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))}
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
    function vignette(col,p=.75){
     const v=g.createRadialGradient(W*.5,H*.49,82,W*.5,H*.49,375)
     v.addColorStop(0,op(col,0));v.addColorStop(.55,op(col,p*.15));v.addColorStop(1,op(col,p))
     b(0,0,W,H,v)
    }
    function glint(x,y,r,c='#fffbc0',warm='#ffbc46'){
     if(r<.8)return
     haze(x,y,3.6*r,2.8*r,warm,.52,true)
     b(x-R(r*.8),y,1+R(r*.8)*2,1,c);b(x,y-R(r),1,1+2*R(r),c)
     if(r>3){b(x-1,y-R(r/2),3,R(r)+1,c);b(x-R(r*.37),y-1,2*R(r*.37)+1,3,c)}
     if(r>7)oval(x,y,.23*r,.23*r,'#fffdee')
    }
    function dust(t,n,color='#fff2b8',s=12,v=21){
     for(let i=0;i<n;i++){
       const a=hash(i*123+s)*20,w=hash(i+4*s)
       const x=mod(a*238+t*(.5+w)*v+10*sin(2*t+a)+20,680)-20
       const y=mod(hash(i+2*s)*383+6*sin(a+t*3)-t*(4+7*w),383)-7
       const m=sin(a*4+t*3)
       if(m>-.5)b(x,y,w>.91?3:1+w,w>.96?2:1,op(color,.32+m*.38))
     }
    }
    function leaf(x,y,w,a,side,colors){
     const u=cos(a)*w,v=sin(a)*w,s=side*.43
     const h=s*v,k=-s*u,cx=x+u*.25,cy=y+v*.25
     poly([x-u,y-v,cx+h,cy+k,x+u,y+v,cx-h,cy-k],colors[0])
     poly([x-u,y-v,cx+h,cy+k,x+u,y+v],colors[1])
     if(w>6)line(x-u*1.25,y-v*1.25,x+.54*u,y+.54*v,colors[2])
    }
    const foliagePal=[['#c4462c','#ee7831','#ffb833'],['#e9912e','#f7c344','#ffe485'],['#b53722','#e35a21','#ff9240'],['#974127','#b76b25','#ffb735']]
    function leaves(t,n,s=5,size=1,velocity=72){
     for(let i=0;i<n;i++){
       const p=i+s*779,z=.32+hash(p)*.88,k=hash(p+763)*11
       const x=mod(hash(p+2)*790+z*t*velocity+14*sin(t*3+k),790)-66
       const y=mod(hash(p+3)*490+z*t*45+15*cos(3*t+k),490)-60
       leaf(x,y,max(2,size*6*z),k+.4*t+sin(3*t+k),.2+sin(4*t+k),foliagePal[F(hash(2*p)*4)])
     }
    }

    function crane(x,y,size,phase,dir=1,dark=false){
     // Long neck, trailing legs, broad primary feathers on the downstroke.
     const color=dark?'#3c3039':'#ffefcd',shadow=dark?'#523742':'#b6bab2',tip=dark?'#302333':'#334550'
     at(x,y,dir*size,()=>{
       const wing=(flap,far)=>{
          const k=sin(flap),u=sin(flap-.75)
          const ex=far?-6:1,ey=-6-8*k
          const hx=ex-5-(far?1:0),hy=ey-7*u
          const q=far?shadow:color
          poly([3,1,ex+3,ey,hx,hy,hx-5,hy+1,ex-4,ey+4,-4,1],q)
          for(let i=0;i<5;i++){
            const ux=hx-i*1.7,uy=hy+R(i*1.18)
            line(ux+1,uy,ux-3-max(0,3-i),uy-3*u+i*.28,tip,1+i%2)
          }
          line(ex+2,ey,hx+1,hy,q)
       }
       wing(phase+.28,true)
       line(-4,1,-21,3,tip);line(-5,0,-18,4,tip)
       oval(-1,0,8,2,shadow);oval(0,-1,6,2,color)
       chain([4,-1,11,-3,16,-4],color,2)
       b(13,-5,5,2,tip);b(15,-6,2,1,dark?color:'#e6572e');b(17,-5,5,1,tip)
       wing(phase,false)
     },size)
    }
    function kites(t,baseX,baseY,facing=1,dark=false,scale=1){
     for(const [i,[u,v,k]] of [[0,0,.71],[-48,-14,.58],[-78,-7,.48],[-36,10,.45],[-95,-21,.42]].entries()){
       let phase=t*5.65+i*4.1
       crane(baseX+u*scale*facing,baseY+v*scale+sin(phase)*1.5,scale*k,phase,facing,dark)
     }
    }
    function smallFire(x,y,t){
     const r=rand(7823)
     haze(x,y-6,88,76,'#ff4d13',.51+.07*cos(t*18),true)
     for(let j=0;j<3;j++){
       const n=9-j*2
       for(let i=-n;i<=n;i++){
         let h=(1-abs(i)/(n+1))*(18+6*sin(t*15+i*.67)+5*sin(t*9+i*.44))*(1-j*.2)
         for(let v=0;v<h;v++){
           let u=v/h
           b(x+i*2+R(u*(5*sin(5*t-v*.29)-6)),y-v,2,1,['#fa471a','#ffa92b','#fff1a5'][j])
         }
       }
     }
     for(let k=0;k<7;k++){
       const u=k/6
       oval(x-20+u*40,y+5*sin(u*PI),5,3,'#2c1926')
       b(x-23+u*40,y-2+5*sin(u*PI),6,2,'#be4722')
     }
     for(let i=0;i<34;i++){
       let u=mod(r()+t*r(.55,1.1),1)
       b(x+r(-9,9)-u*26+sin(t*7+i*2)*7,y-u*r(24,80)-10,1+R(1-u),2,op(r()>.37?'#ffe370':'#ff7125',1-u))
     }
    }
    function lake(t,y,sx){
     const floor='#2b293e',peak='#db805c'
     b(0,y,W,H-y,grad(0,y,0,H,[peak,'#914e4f',floor]))
     for(let j=0;j<H-y;j++){
       const u=j/(H-y),z=j*.7,sw=sin(z*.57+t*2.7)+sin(z*.22-t*1.9)+sin(z*1.54+t*1.26)
       const dx=R((.4+3.2*u)*sw)
       const yy=R(y-j*.76+sw*1.4)
       g.globalAlpha=.72-.47*u
       g.drawImage(planes,0,cl(yy-1,0,y-1),W,1,dx,y+j,W,1)
       g.globalAlpha=1
       const w=(29+u*92)*(.22+.78*hash(j*35)),f=hash(764+j*47)*TAU
       if(sin(f+t*2+j*.07)>-.48)b(sx+26*sw*.57-w/2,y+j,w,1,op('#ffaf47',.55-.22*u))
       if(sin(f+t*3)>.14)b(sx+13*sw-w/5,y+j,w*.44,1,op('#fffbd7',.93-.4*u))
     }
     const r=rand(3221)
     for(let i=0;i<1060;i++){
       let x=r(0,640),z=r()**2,p=r(0,TAU),alpha=.09+.35*max(0,sin(p+2.4*t))
       b(x+sin(3*t+p)*3,y+z*(360-y),r(2,6)*(1+2*z),1,op(r()>.7?peak:floor,alpha))
     }
     for(let j=0;j<23;j++){
       const x=sx+r(-75,75),h=y+r(0,H-y)
       glint(x+sin(j+t)*7,h,(3)*max(0,sin(t*3.8+j*7))**7,'#fff8bf')
     }
    }

    function flight(t){
      // The flock from the film leaves through the trees. Each subsequent
      // flock starts beyond the right edge and follows a different height.
      const u=t-6.94,laps=F((32*u+441)/842);
      const y=69-8*sin(u*.98)-((laps*13)%22);
      kites(t,401-32*u+laps*842,y,-1,true,.8-(laps%3)*.075);
    }
    const hunter={x:0,y:0,up:true,face:-1,cast:0,moving:false};
    function draw(seconds){
      const t=10+seconds;
      g.drawImage(planes,0,0,W,219,0,0,W,219);
      for(const [dx,dy,w] of [[-70,12,53],[10,16,44],[-35,21,57],[-90,-11,87]]){
        // Keep the wisps moving through the light of the sun.
        const x=mod(189+dx+t*1.35+100,800)-100;
        b(x,122+dy,w,2,'#ffca7099');
      }
      lake(t,219,189);
      haze(189,150,211,126,'#ff8632',.54,true);
      flight(t);
      g.drawImage(planes,0,219,W,H,0,0,W,H);
      haze(147,159,85,87,'#ffae46',.23,true);
      at(132,235,4,()=>Hunter.draw(g,hunter,t));
      smallFire(56,255,t);
      g.drawImage(planes,0,579,W,H,0,0,W,H);
      dust(t,93,'#ffe881',185,-26);
      leaves(t,14,479,1.1,-73);
      vignette('#1a122c',.64);
      g.drawImage(planes,0,939,W,118,0,88,W,118);
    }
    return draw;
  };
})();
