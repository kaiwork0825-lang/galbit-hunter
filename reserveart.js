// Articulated game-pixel poses. Each foot, neck, tail and wing is placed
// separately so a running gait, a lowered muzzle and a fall can overlap.
(() => {
  'use strict';
  const {sin,cos,round:R,max,min,abs,sqrt,PI}=Math;
  function paint(g,k,state,t,coat,fall=0,bare=false){
    const m=Fauna.species[k],form=m.form,[w,h]=Fauna.sizes[k];
    const [deep,shade,mid,base,hi]=Fauna.ramp(k,coat);
    const ink='#201d25',cream='#f4e6c6',sand='#cfaf81',nose='#2e232a',gold='#e9ac3e';
    const run=state==='run'||state==='rush',move=run||state==='walk',graze=state==='graze';
    const angry=state==='snarl'||state==='rush',alert=state==='alert'||angry;
    const phi=t*(run?17:9),swing=move?sin(phi):0,breath=R(.55*sin(3.5*t)),lean=angry?1:0;
    const u=min(1,fall*1.65),sink=u*u*(3-2*u),fold=min(1,max(0,(fall-.13)*1.45));
    const tilt=alert?-1:graze?1:0,legend=coat?.startsWith('legend');
    const spot=(x,y,c,w=1,h=1)=>{g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))};
    function bar(x,y,xx,yy,c,w=1){
      const steps=max(1,R(max(abs(xx-x),abs(yy-y))));
      g.fillStyle=c;
      for(let j=0;j<=steps;j++)g.fillRect(R(x+(xx-x)*j/steps),R(y+(yy-y)*j/steps),w,w);
    }
    function blob(x,y,a,b,c){
      g.fillStyle=c;a=R(a);b=R(b);
      for(let i=-b;i<=b;i++){
        const d=R(a*sqrt(1-i*i/(b+.28)**2));
        g.fillRect(R(x)-d,R(y)+i,2*d+1,1);
      }
    }
    function eye(x,y){
      spot(x-1,y-1,deep,3,2);spot(x,y-1,ink,2,2);
      if(fall<.28&&state!=='sleep')spot(x+1,y-1,angry?'#ffad3c':legend?gold:'#fff7d4');
      else spot(x-1,y-1,mid,3);
    }
    function tail(x,y,tip,n,wave,power,ring=false){
      let a=x,b=y;
      for(let i=0;i<n;i++){
        const d=(i+1)/n,xx=x-Math.sin(d*1.52)*power+d**3*2;
        const yy=y+d*(tip-y)+wave*sin(PI*d)*(1-sink);
        const c=ring&&i%4<2?ink:d>.86?tipColor:mid;
        bar(a,b,xx,yy,deep,3);
        bar(a,b-1,xx,yy-1,c,2);
        a=xx;b=yy;
      }
    }
    const tipColor=k==='wolf'?deep:cream;
    if(form==='reptile'){
      if(state==='submerged'&&!fall){
        for(let j=-2;j<=2;j++){
          const y=-2+sin(t*2.5+j)*1.4;
          spot(j*5-2,y,'#cadccac9',4);
          spot(j*4-2,y+1,'#273e3e95',4);
        }
        blob(4,-4,4,1,deep);spot(3,-6,hi,3,2);spot(4,-6,ink,1,2);
        spot(13,-4,deep,3,1);return;
      }
      const y=-5+R(sink*2),open=angry?(state==='rush'?5:3):0;
      for(let j=0;j<18;j++){
        const x=-28+j,z=y+sin(t*(move?9:2)+j*.19)*(1-j/18)*3;
        const r=1+R(j/6);
        spot(x,z-r,shade,2,1+2*r);spot(x,z-r,mid,2,r);if(j%3===0)spot(x,z-r-1,hi,2,2);
      }
      blob(-3,y,15,5,deep);blob(-4,y-1,14,4,mid);blob(-4,y-3,11,2,base);
      for(let i=0;i<8;i++){
        const x=-14+i*3;
        spot(x,y-5+abs(i-4)*.45,shade,2,2);spot(x,y-6+abs(i-4)*.45,hi,2);
        spot(x+1,y-2,shade,2,1);spot(x,y,base,1,1);
      }
      for(let j of [-1,1]){
        const x=-3+8*j;bar(x,y,x-2*j,y+2,shade,3);
        bar(x-2*j,y+2,x+3*j*swing,-2,deep,2);spot(x+3*j*swing,-1,deep,4);
      }
      blob(12,y,7,4,mid);blob(19,y+1,9,2,shade);
      bar(13,y+2,26,y+2,'#c9b071',2);
      if(open)bar(13,y,26,y,'#893e32',2);
      bar(12,y-2,25,y-2-open,deep,4);bar(12,y-3,25,y-3-open,base,3);
      for(let j=0;j<6;j++)spot(15+j*2,y+1-open*(j+1)/6,cream,1,open?2:1);
      spot(25,y-4-open,deep,2,2);blob(12,y-4,4,2,base);eye(13,y-3);
      return;
    }
    if(form==='wing'){
      const duck=k==='duck',swan=k==='swan',fly=state==='fly'&&fall<.5;
      const size=swan?10:duck?7:8,cy=-R((duck?5:swan?8:8)-sink*3)+R(abs(swing));
      const plumes=duck?'#234f45':swan?base:'#30392e';
      for(let side of [-1,1]){
        const x=side*2;
        bar(x,cy+2,x+swing*side*2-sink*6,-2,fly?deep:'#8a5326');
        spot(x+swing*side*2-sink*6,-1,fly?deep:gold,3);
      }
      if(!duck&&!swan){
        for(let i=0;i<3;i++)bar(-4,cy+i-2,-18+i,cy+4+i, i===2?shade:base);
        for(let j=-17;j< -7;j+=3)spot(j,cy-(j+7)*.47,deep,1,2);
      }
      blob(-1,cy,size,swan?5:4,deep);blob(-1,cy-1,size-1,swan?5:4,base);
      blob(-3,cy-1,size-3,3,mid);blob(-4,cy-2,size-5,1,hi);
      if(duck){spot(-6,cy,cream,5);spot(-5,cy-1,'#29526f',5)}
      if(fly){
        const dy=sin(11*t)*10;
        for(let i=0;i<8;i++){
          const x=-i;
          bar(x+3,cy-2,x-4,cy+dy-i*.6,shade,3);
          bar(x+3,cy-2,x-4,cy+dy*.77-i*.6,hi,2);
        }
      }
      const nx=R(size-2+fold*4),ny=R((-(swan?23:duck?10:14)+breath+tilt*(swan?7:2))*(1-fold)-4*fold);
      if(swan){
        let x=nx-3,y=cy-2;
        for(let i=1;i<=9;i++){
          const xx=nx-2+sin(i*.62+.7)*2,yy=cy-1+(ny-cy+1)*i/9;
          bar(x,y,xx,yy,mid,4);bar(x+1,y-1,xx+1,yy-1,hi,3);x=xx;y=yy;
        }
      }else{
        bar(nx-2,cy,nx,ny,mid,4);bar(nx-2,ny+2,nx+1,ny+3,cream,2);
      }
      blob(nx,ny-1,3,3,plumes);blob(nx-1,ny-3,2,1,swan?hi:'#4e846a');
      if(!duck&&!swan)blob(nx+1,ny,2,2,'#bd4424');
      bar(nx+2,ny,nx+(swan?6:5),ny+1,swan?'#d48231':gold,2);
      eye(nx,ny);return;
    }
    if(form==='hare'){
      const lift=(move?R(max(0,swing)*4):0),y=-5-lift+sink*2;
      blob(-5,y+2,3,2,hi);blob(-2,y,5,4,mid);blob(-2,y-1,4,3,base);
      bar(-2,y+2,-3+R(swing*3)-sink*3,-1-lift,shade,2);
      bar(2,y,4+R(swing*2)+sink*3,-1-lift,mid,2);
      const ny=y-3+tilt+fold*2;
      for(const j of [-1,1]){
        const x=4+j;
        bar(x,ny-2,x-2+j-4*fold,ny-8+fold*7,j===1?shade:deep,2);
        bar(x,ny-2,x-2+j-4*fold,ny-7+fold*7,'#d69a8d');
      }
      blob(4,ny,3,3,base);blob(6,ny+1,2,1,hi);eye(5,ny);return;
    }
    const hoof=form==='hoof',heavy=form==='heavy',low=form==='low',cat=form==='cat',stag=k==='moose'||k==='reindeer';
    const bear=k==='bear',tiger=k==='tiger',ibex=k==='ibex',lynx=k==='lynx',wolf=k==='wolf';
    const width=low?(k==='squirrel'?5:k==='otter'?8:7):heavy?15:cat?(lynx?9:13):stag?(k==='moose'?13:10):wolf?11:9;
    const depth=heavy?9:low?(k==='otter'||k==='squirrel'?3:5):stag||tiger?6:5;
    const torso=low?depth+2:hoof?m.center:heavy?13:wolf?11:m.center;
    const cy=R(-torso+(torso-depth)*sink+abs(swing)*(run?-2:1));
    const gait=move?run?5:2.5:0;
    function leg(side,back){
      const joint=cy+depth-3,x=R(width*.64)*side-(back?1:0);
      const step=phi+(back?PI:0)+(side>0?(run?.85:PI):0);
      const dx=R(gait*sin(step)*(1-sink)+side*6*sink);
      const y=-1-R(gait*max(0,cos(step))*.55*(1-sink));
      const kx=R(x+dx*.5+(side>0?-1:2)*(1-sink)),ky=R((joint+y)*.5)-R(2*sink);
      const bw=low?2:heavy?5:hoof?3:4;
      bar(x-1,cy,kx-1,ky,back?deep:shade,bw);
      bar(kx-1,ky,x+dx-1,y-bw+2,back?deep:shade,max(1,bw-1));
      if(!back){
        bar(x,cy,kx,ky,mid,bw-2||1);
        if(hoof)bar(kx,ky,x+dx,y-1,base);
      }
      spot(x+dx-1,y-1,hoof?deep:back?deep:mid,bw+1,2);
      spot(x+dx,y,ink,bw,1);
    }
    leg(-1,true);leg(1,true);
    if(hoof||heavy||lynx)bar(-width+1,cy-3,-width-2,cy+R(sin(t*3)*1.4),lynx?deep:hi,2);
    else if(k==='squirrel'){
      const bend=R(sin(t*3)*1.2);blob(-6,cy-3,3,5,shade);blob(-7+bend,cy-7+sink*6,4,4,mid);
      blob(-6+bend,cy-8+sink*6,3,3,base);spot(-7+bend,cy-10+sink*6,hi,4);
    }else if(k==='beaver'){
      blob(-11,cy+2,5,2,deep);spot(-14,cy+1,shade,6);
    }else if(wolf){
      const yy=cy+3+R(sin(t*3)*2);bar(-9,cy-1,-16,yy,deep,4);bar(-10,cy-2,-17,yy,mid,3);
      spot(-18,yy+1,deep,3,2);
    }else tail(-width+1,cy,cy+(cat?0:4),cat?14:9,cat?4*sin(2*t):2,cat?13:k==='otter'?10:6,cat);
    blob(0,cy,width,depth,deep);
    blob(-1,cy-1,width-1,depth-1,mid);
    blob(-1,cy-2,width-2,max(1,depth-3),base);
    blob(-width*.55,cy,depth-1,depth-1,mid);
    blob(-width*.56,cy-2,depth-2,max(1,depth-3),base);
    bar(-width+4,cy-depth+1,1,cy-depth+1,hi);
    if(!heavy)bar(-width*.33,cy+depth-1,width*.51,cy+depth-1,cat||low?cream:hi);
    if(wolf||bear||k==='buffalo'){
      blob(width*.47,cy-2,depth+1,depth+1,shade);
      blob(width*.49,cy-4,depth,depth-2,mid);
      bar(1,cy-depth,width*.65,cy-depth-2,base,2);
      if(wolf||legend){
        for(let j=0;j<4;j++)bar(3+j,cy-depth-1,6+j,cy+R(1.5*sin(j))+(bear?2:-1),wolf?hi:gold,2);
      }
    }
    // Broken fur highlights keep the broad flank from becoming a flat oval.
    for(let i=0;i<(low?6:19);i++){
      const x=R(sin(i*6.97)*width*.7),y=cy+R(cos(i*2.7)*depth*.56);
      if(heavy||wolf||hoof||low)spot(x,y,y<cy-1?(i%4===0?hi:mid):i%3===0?base:shade,1+i%2,1);
    }
    if(bear){
      blob(6,cy-6,6,5,mid);bar(1,cy-8,7,cy-11,base);bar(8,cy-10,12,cy-7,shade,2);
      for(let j=0;j<6;j++)bar(6+j,cy-7+j*.65,5+j,cy-5+j*.65,j%2?base:shade);
    }
    if(tiger||lynx||k==='leopard'){
      for(let i=0;i<(lynx?5:8);i++){
        const x=R(i*3-width*.79),y=cy-depth+1+R(abs(x)*.1);
        if(tiger){
          bar(x,y,x+(x<0?2:-1),y+3+i%3,ink);
          if(i%2===0)bar(x+1,cy+depth-2,x+2,cy+1,deep);
        }else{
          spot(x,y,deep,2,1);spot(x+1,y+1,deep);spot(x-1,y+3,shade);
          spot(x,cy+1+i%2,deep,2);spot(x+1,cy+2+i%2,shade);
        }
      }
    }
    if(k==='mouflon')blob(-2,cy,3,4,cream);
    if(k==='badger')bar(-5,cy-4,3,cy-4,hi,2);
    if(k==='reindeer')blob(5,cy-2,4,5,hi);
    leg(-1,false);leg(1,false);
    const neck=hoof?(stag?8:5):low?1:k==='buffalo'?-2:heavy?3:4;
    const lower=graze?neck+torso-4:alert?-2:0;
    const nx=R(width+(low?1:heavy?2:3)+fold*3+(graze?2:0));
    const ny=R((cy-neck+lower+breath)*(1-fold)- (low?3:heavy?6:4)*fold);
    const snout=hoof?(stag?5:3):low?3:cat?3:5;
    const thick=low?3:heavy?6:4;
    const start=width*.61;
    bar(start,cy-1,nx-3,ny-1,shade,thick+1);
    bar(start-1,cy-3,nx-4,ny-2,mid,thick);
    if(hoof||wolf)bar(start,cy-3,nx-2,ny-3,base,2);
    const hy=ny+(graze||fall>.5?2:1);
    if(hoof||wolf||lynx){
      for(const side of [-1,1]){
        const px=nx-1+side*2;
        bar(px,ny-2,px+side*(alert?1:3)-2*fold,ny-6+fold*5,deep,2);
        spot(px,ny-4,base,1,2);
        if(lynx)spot(px+side*2,ny-8,ink,1,3);
      }
    }else if(!low){
      blob(nx-3,ny-4,2,2,deep);blob(nx+2,ny-4,2,2,deep);
      spot(nx-3,ny-5,hi,1,2);
    }
    if(!bare&&(hoof&&k!=='waterdeer'||k==='buffalo')){
      const horn=legend?'#ffdb88':k==='buffalo'?cream:'#d6b682';
      for(const side of [-1,1]){
        const length=R((stag?11:ibex?9:k==='buffalo'?7:5)*(1-fold*.78));
        const x=nx-1+side*2,y=ny-3,xx=x+side*(stag?6:4)-2,yy=y-length;
        if(k==='mouflon'){
          blob(x-1,y,4,4,deep);blob(x-1,y-1,4,3,sand);blob(x,y,2,2,shade);spot(x,y,hi,2,1);
        }else if(ibex){
          bar(x,y,x-3,yy+2,deep,2);bar(x-3,yy+2,x-8,yy,shade,2);
          bar(x,y-1,x-3,yy+1,horn);bar(x-3,yy+1,x-8,yy-1,horn);
          for(let j=1;j<4;j++)spot(x-j,y-j*2,hi,2);
        }else{
          bar(x,y,xx,yy+3,shade,2);bar(x,y,xx,yy+2,horn);
          if(k==='moose')blob(xx,yy+3,4,2,horn);
          for(let j=0;j<(stag?4:1);j++){
            const ax=xx-side*(j*2-1);
            bar(ax,yy+2+j,ax+side,yy-2+j,horn);
            spot(ax+side,yy-2+j,cream);
          }
        }
      }
    }
    blob(nx,ny,thick,thick,deep);blob(nx,ny-1,thick-1,thick-1,cat?base:mid);
    if(k==='badger'||k==='raccoon'){
      bar(nx-3,ny-2,nx+3,ny,cream,2);
      bar(nx-2,ny,nx+2,ny,ink,2);spot(nx+1,ny-1,cream,2);
    }
    const chin=cat||low||wolf?cream:hi;
    if(cat){
      bar(nx-3,ny-3,nx-1,ny-1,ink);bar(nx+1,ny-4,nx+1,ny-2,ink);
      bar(nx-4,ny+1,nx-1,ny+3,cream,2);
    }
    if(!low)blob(nx+1,hy+1,3,2,chin);
    bar(nx,hy,nx+snout-1,hy+(graze?1:0),chin,2);
    if(wolf||hoof||heavy)bar(nx,hy-1,nx+snout-2,hy-1,mid,2);
    spot(nx+snout,hy-1,nose,2,2);
    if(angry){
      spot(nx+2,hy+1,'#632625',snout,2+lean);spot(nx+2,hy+1,cream,1,2);
      spot(nx+snout,hy+1,cream,1,1);spot(nx+1,hy+3,chin,snout);
    }
    if(k==='waterdeer')bar(nx+2,hy+1,nx+2,hy+3,cream);
    if(bear){
      blob(nx-4,ny-6,2,2,deep);spot(nx-4,ny-7,base,2);
      bar(nx+1,ny+1,nx+6,ny+2,hi,3);spot(nx+6,ny+1,ink,3,2);
      spot(nx+2,ny-3,base,2);
    }
    if(k==='buffalo'){
      blob(nx+3,ny+3,4,3,deep);spot(nx+4,ny+2,hi,3,1);spot(nx+3,ny+3,ink,2);
      const height=ny-9+fold*8;
      bar(nx-1,ny-3,nx-8,height+3,deep,3);bar(nx-8,height+3,nx-9,height-3,deep,2);
      bar(nx-1,ny-4,nx-8,height+2,cream,2);bar(nx-8,height+2,nx-9,height-3,sand);
      bar(nx+1,ny-4,nx+5,height,cream,2);bar(nx+5,height,nx+4,height-3,hi);
    }
    if(wolf){
      bar(nx-6,ny-3,nx-3,ny+2,mid,2);
      bar(nx+1,ny-3,nx+4,ny-1,base);bar(nx+3,ny,nx+6,ny,shade);
    }
    eye(nx+1,ny-1);
  }
  window.ReserveArt={paint};
})();
