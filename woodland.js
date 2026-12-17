// Pixel-scale vegetation shared by all woodland chunks.
(() => {
  'use strict';
  const {round:R,floor:F,abs,cos,sin,sqrt,min,max,imul}=Math;
  function hash(a,b,k){
    let n=imul(a,73856093)^imul(b,19349663)^imul(k,83492791);
    n=imul(n^(n>>>16),0x7feb352d);n=imul(n^(n>>>15),0x846ca68b);
    return (n^(n>>>16))>>>0;
  }
  function random(seed){
    const next=()=>((seed=imul(seed,1664525)+1013904223>>>0)/4294967296);
    const int=(a,b)=>a+F(next()*(b-a+1));
    return {next,int,pick:arr=>arr[F(next()*arr.length)]};
  }
  // Native-size sprites, rendered lazily. Never rotate or interpolate the pixels.
  const cache=new Map();
  function sprite(w,h,ox,oy){
    const img=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const g=img.getContext('2d',{willReadFrequently:true});
    g.translate(ox,oy);
    function dot(x,y,w,h,c){g.fillStyle=c;g.fillRect(R(x),R(y),w,h)}
    function line(x,y,u,v,c,w=1){
      const n=max(1,abs(x-u),abs(y-v));
      g.fillStyle=c;
      for(let i=0;i<=n;i++)g.fillRect(R(x+(u-x)*i/n),R(y+(v-y)*i/n),w,1);
    }
    function oval(x,y,w,h,c){
      for(let j=-h;j<=h;j++){
        const rad=R(w*sqrt(1-j*j/((h+.33)*(h+.33))));
        dot(x-rad,y+j,2*rad+1,1,c);
      }
    }
    return {img,dot,line,oval};
  }
  const cones=[
    ['#233736','#2c4240','#37564a','#46675a','#657c5e','#90a365','#b4b779'],
    ['#273831','#344637','#3d5b42','#586c43','#6d864a','#95a456','#c2c578'],
    ['#233335','#2a4745','#335953','#466e60','#668774','#8da478','#b6c089']
  ];
  const boughs=[
    ['#474634','#695f31','#80762e','#ac8534','#daa335','#f5c658','#ffe78b'],
    ['#3a402c','#54562e','#6d6c30','#858536','#a59d3e','#c8b64e','#ebdc8a'],
    ['#493129','#733c26','#984625','#b75a26','#df7c31','#fba441','#ffd373'],
    ['#442d2a','#69322a','#8a3521','#ab4525','#bc5627','#eb7935','#ffac41'],
    ['#3b4333','#4b5a32','#5e7037','#7f873a','#a0a549','#bfc45d','#e0d27b']
  ];
  const stems=[
    ['#423739','#665052','#99847c','#e1cfae','#fff1cc'],
    ['#33282a','#50382c','#775239','#966a40','#c69455'],
    ['#302c28','#453935','#684c39','#876543','#b38458']
  ];
  function treeForm(type,id,frost=false){
    const key=type+id+(frost?'ice':'');
    if(cache.has(key))return cache.get(key);
    const {next,int,pick}=random(hash(id,type.charCodeAt(0),11));
    const pine=type==='fir',birch=type==='birch',willow=type==='willow';
    const h=pine?int(59,92):willow?int(39,54):int(41,72);
    const r=pine?R(h*.27):birch?int(15,24):int(19,28);
    const lean=int(-5,5),bw=max(4,R(h/(birch?12:10)));
    const trunk=sprite(64,h+19,32,h+12);
    const {line,dot,oval}=trunk;
    const bark=stems[birch?0:pine?2:1];
    const curve=j=>R(lean*j/h+.67*sin(j*.12+id));
    oval(1,0,bw+5,3,'#362e2654');
    oval(2,0,bw+1,2,'#2b222966');
    for(let side of [-1,1]){
      line(0,-9,side*(bw+1),-1,bark[0],2);
      line(0,-9,side*bw,-2,bark[2],2);
      line(0,-9,side*R(bw*.65),-2,bark[1],3);
    }
    for(let j=h-5;j>=0;j--){
      const w=R(bw*(1-.58*j/h))+max(0,3-j);
      const x=curve(j)-F(w*.5),c=j<5||j>h*.75;
      dot(x,-j,w,1,bark[c?1:2]);dot(x,-j,max(1,F(w*.68)),1,bark[c?2:3]);
      if(j>6)dot(x,-j,1,1,bark[4]);
      if(next()<.26){
        const strip=int(1,max(1,w-2));
        dot(x+(next()<.38?0:w-strip),-j,strip,int(1,2),bark[j<7?0:1]);
      }
    }
    for(let i=0;i<(pine?8:5);i++){
      const side=i%2?1:-1,j=R(h*(pine?.24:.51))+int(0,R(h*.31));
      const x=curve(j),end=x+side*int(5,pine?15:13),ty=-j-int(5,12);
      line(x,-j,end,ty,bark[0],2);
      line(x,-j-1,end,ty-1,bark[2],2);
      line(end,ty,end+3*side,ty+(pine?2:-8),bark[1]);
      if(!pine)line(end-side*3,ty+1,end-side*2,ty-7,bark[2]);
    }
    // Moss, bracken and isolated grass around the roots.
    for(let i=0;i<23;i++){
      const x=int(-bw-4,bw+4),y=int(0,3);
      const c=pick(['#42432c','#545d30','#6f793e','#848841']);
      line(x,y,x+int(-2,2),y-int(2,6),c,2);
      if(next()<.25)dot(x,y-5,2,1,'#acaa53');
    }
    const layers=[];
    if(pine){
      const color=frost?['#22313e','#2c4250','#44616c','#658080','#8da29c','#b6cbc0','#edf4e2']:pick(cones);
      // Sweeping shelves of downward needles; lit edges turn upwards.
      for(let z=0;z<3;z++){
        const b=sprite(80,112,40,104);
        for(let j=0;j<3;j++){
          const row=z*3+j,f=row/8;
          const y=R(-h*(.27+f*.68)),cx=curve(-y),reach=max(3,R(r*(1-f*.88)))+(row%2?0:2);
          for(const side of [1,-1]){
            const tips=max(2,reach+int(-3,3)),u=cx+side*tips,v=y+int(0,4);
            b.line(cx,y-7,u,v,color[0],2);
            const sag=int(1,4),shift=next()*6.28;
            for(let i=tips;i>=0;i--){
              const k=i/tips,xx=cx+side*i;
              const bottom=R(y+1+sag*k+sin(shift+i*.69)*1.7+int(-1,2));
              const top=R(y-10+k*10+sin(shift+i*.91)*1.2+int(-1,1));
              const shade=(side<0?1:0)+(row>=5?1:0);
              b.dot(xx,top,1,max(2,bottom-top),color[0]);
              b.dot(xx,top,1,max(1,bottom-top-int(1,3)),color[1+shade]);
              b.line(xx,top,xx+side,top+int(2,5),color[2+shade],2);
              if(next()<.58)b.line(xx,top,xx+side*2,top-2,color[3+shade],1);
              if(next()<.21)b.dot(xx,top-1,2,1,color[4+shade]);
              if(next()<.28)b.dot(xx,bottom,1,int(1,3),color[1]);
              if(frost&&k<.93&&Math.sin(row*2.4+xx*.59)+Math.cos(i*.31+shift)>-.9){
                const snowTop=R(y-9+k*9+sin(shift+i*.73)*1.6);
                b.dot(xx,snowTop-1,2,3,'#8ba7b0');
                b.dot(xx,snowTop-2,2,2,side===-1?'#edf1de':'#cad9d7');
              }
            }
            // Sunlight catches the outward-facing tips of each spray.
            for(let j=0;j<4;j++){
              const d=R(tips*(.6+.16*j)),x=cx+side*d,yy=y-3+int(-2,1);
              const lit=side<0?4:2;
              b.line(x-side*3,yy-1,x+side,yy+1,color[lit],2);
              b.dot(x+side,yy,2,1,color[lit+1]);
              if(side<0&&next()>.66)b.dot(x-2,yy-1,1,1,color[6]);
            }
          }
        }
        if(z===2)b.line(lean,-h-1,lean,-h-8,color[4],2);
        layers.push({img:b.img,half:40,height:56,level:z,dy:-48});
      }
    }else{
      const color=boughs[willow?4:birch?pick([0,0,1]):pick([0,2,2,3,3])];
      const clusters=[];
      for(let i=0;i<31;i++){
        const a=next()*6.28,d=sqrt(next());
        const x=R(cos(a)*r*d),y=R(sin(a)*r*d*.64);
        clusters.push({x,y,w:int(R(r*.22),R(r*.49))});
      }
      clusters.sort((a,b)=>b.y-a.y);
      for(let z=0;z<3;z++){
        const b=sprite(96,112,48,42);
        for(let i=z*11;i<min(31,(z+1)*11);i++){
          const {x,y,w}=clusters[i],hh=R(w*.7);
          const light=min(4,max(1,1+z+int(0,1)-(x>9?1:0)));
          if(willow&&i<17){
            for(let q=-w;q<=w;q+=int(1,3)){
              const length=int(12,27),dx=int(-3,2);
              const c=next()<.5?1:2;
              b.line(x+q,y,x+q+dx,y+length,color[c]);
              for(let j=1;j<length;j+=int(1,3)){
                const tx=x+q+R(dx*j/length);
                b.dot(tx-1,y+j,2,2,color[c+int(0,2)]);
              }
            }
          }
          b.oval(x+1,y+2,w+1,hh+1,color[0]);
          b.oval(x,y,w+1,hh,color[max(1,light-1)]);
          b.oval(x-1,y-2,w,max(2,hh-1),color[light]);
          for(let j=0;j<w*2.4;j++){
            const dx=int(-w,w),dy=int(-hh-2,hh-1);
            if(dx*dx+dy*dy>w*w+3)continue;
            const c=color[min(6,max(1,light+int(-1,1)+(dy< -hh*.56?1:0)))];
            b.dot(x+dx,y+dy,int(1,4),int(1,2),c);
            if(next()<.3)b.dot(x+dx+1,y+dy-2,2,2,c);
          }
          for(let j=0;j<w*.65;j++){
            const dx=int(-w,0),dy=-R(hh*sqrt(1-dx*dx/(w*w)))-int(1,3);
            b.dot(x+dx,y+dy,int(1,3),int(1,2),color[min(6,light+int(0,2))]);
          }
        }
        layers.push({img:b.img,half:48,height:56,level:z,dy:14-h});
      }
    }
    const form={h,bw,lean,trunk:trunk.img,layers};
    cache.set(key,form);return form;
  }
  const leaves=[
    ['#36432f','#495535','#5c6937','#7b873d','#a6a85a'],
    ['#3e4130','#525230','#746934','#998541','#c2a853'],
    ['#2d4035','#3d5640','#587148','#819155','#a9b56c']
  ];
  const petals=[
    ['#b97a22','#e8b31c','#ffd831','#ffef7e'],
    ['#c1b17f','#eddeb6','#fff4d3','#fffdda'],
    ['#863b31','#cb6235','#f38a44','#ffcd6e'],
    ['#624050','#976078','#d28f99','#f6ccd0']
  ];
  function plant(style,n){
    const key=style+n;
    if(cache.has(key))return cache.get(key);
    const {int,next,pick}=random(hash(n,style.length,style.charCodeAt(0)));
    const b=sprite(48,32,24,25), {dot,line,oval}=b;
    const leaf=pick(leaves);
    const tuft=(x,y,size)=>{
      for(let i=0;i<size*2;i++){
        const dx=int(-size,size),dy=int(1,4)+R((size-abs(dx))*.63);
        line(x,y,x+dx,y-dy,leaf[0],2);
        dot(x+dx,y-dy,2,2,leaf[int(1,3)]);
        if(next()<.55)dot(x+dx-1,y-dy-1,2,1,leaf[4]);
      }
    };
    if(style==='bracken'||style==='berries'){
      const w=int(7,15),h=int(6,11);
      oval(2,0,w+2,3,'#3c351f50');
      for(let j=0;j<4;j++){
        const y=-R(h*(.38+j*.19));
        for(let k=0;k<6;k++)oval(int(-w,w),y+int(-1,2),int(2,4),int(1,4),leaf[j]);
        for(let k=0;k<w*3;k++){
          const xx=int(-w-1,w+1),yy=y+int(-4,3);
          dot(xx,yy,int(1,4),int(1,3),leaf[int(j,j+1)]);
          if(j===3&&style==='berries'&&next()<.23){
            dot(xx,yy+1,2,2,'#842e23');dot(xx,yy,2,1,'#d35d2c');dot(xx,yy,1,1,'#fa9c46');
          }
        }
      }
    }else if(style==='rock'){
      const w=int(5,13),h=R(w*next()*.5+w*.42);
      oval(3,1,w+2,3,'#342b2855');
      const pal=pick([
        ['#464137','#635f4c','#89816a','#ada17a','#dac08b'],
        ['#3b4039','#56594d','#737462','#a3a28c','#d8d4ab'],
        ['#46443e','#575855','#76746a','#a29a83','#dbcca0']
      ]);
      const peak=int(-R(w*.6),2);
      for(let j=0;j<h;j++){
        const dx=R(peak*j/h),rad=R(w*(1-.26*j/h-.22*(j===0||j===h-1)));
        dot(dx-rad,-j,rad*2+1,1,pal[j<3?0:1]);
        dot(dx-rad+1,-j,max(2,rad+R((j-h*.6)*.4)),1,pal[j<3?1:2]);
        if(j>=h*.68)dot(dx-rad,-j,R(rad*1.55)+1,1,pal[3]);
      }
      dot(peak-R(w*.5),1-h,R(w*.84),1,pal[4]);
      line(peak+1,2-h,peak+4,-2,pal[1]);
      if(next()<.68){
        for(let j=0;j<10;j++)dot(int(-w,-1),int(-h,-h+3),int(2,4),2,leaf[int(1,4)]);
      }
      if(next()<.6)tuft(-w+2,2,4);
    }else if(style==='log'){
      const w=int(11,17),slope=(next()-.5)*.22;
      oval(3,0,w+3,3,'#31251e51');
      for(let i=-w;i<w;i++){
        const y=R(i*slope);
        dot(i,y-7,1,8,'#503327');dot(i,y-7,1,6,pick(['#8d5637','#825134','#76442d']));
        dot(i,y-7,1,2,pick(['#b07b43','#c5925e']));
        if(next()<.43)dot(i,y-3,int(1,4),1,'#63392f');
        if(next()<.65)dot(i,y-8,int(1,4),int(1,3),leaf[int(1,4)]);
      }
      const ty=R(w*slope)-3;
      oval(w,ty,3,4,'#4b3228');oval(w,ty-1,2,3,'#d7a369');oval(w,ty,1,2,'#945634');
      line(-4,-7,-9,-14,'#5b3828',3);line(-4,-7,-9,-14,'#a66e44');
      line(-7,-11,-12,-12,'#69422b');
      tuft(-w,2,5);tuft(w-6,3,3);
    }else if(style==='fern'){
      oval(1,0,8,2,'#322c2159');
      for(let k=0;k<7;k++){
        const dx=(k-3)*3;
        for(let j=0;j<9;j++){
          const x=R(dx*j/8),y=-R(j*(1.8-abs(dx)*.07)-.079*j*j);
          dot(x,y,1,2,leaf[2]);
          if(j>1){
            dot(x-2,y+1,2,1,leaf[1]);dot(x+1,y+1,2,1,leaf[1]);
            dot(x-2,y,int(1,2),1,leaf[3]);dot(x+1,y,int(1,2),1,leaf[j>6?4:2]);
          }
        }
      }
    }else if(style==='caps'){
      oval(1,1,6,2,'#38281b48');
      tuft(-4,0,3);
      for(let i=0;i<2+(n%2);i++){
        const x=i*5-5+int(-1,1),y=int(-2,2),h=int(2,5);
        dot(x,y-h,2,h,'#b79970');dot(x,y-h,1,h,'#f5ddaa');
        dot(x-2,y-h,6,2,'#813326');dot(x-2,y-h,6,1,'#cb4e27');
        dot(x-1,y-h-1,4,1,'#e77230');dot(x,y-h-1,1,1,'#ffe0a2');
      }
    }else if(style==='pad'){
      const w=int(3,5);
      oval(1,1,w,2,'#486557');oval(0,0,w,2,'#788a4e');
      dot(-w+1,-1,w+1,1,'#b3b972');dot(1,0,w,1,'#6c8067');
      if(n%5===0){
        dot(-2,-3,5,2,'#ecd5ad');dot(-1,-4,3,2,'#fff6d7');dot(0,-3,1,1,'#ffd552');
      }
    }else if(style==='stump'){
      oval(1,1,9,3,'#31271d48');
      for(let i=-5;i<=5;i++){
        const h=int(4,7);
        dot(i,-h,1,h+1,pick(['#583e30','#684231','#7d5233']));
      }
      oval(0,-6,6,3,'#452e22');oval(0,-6,5,2,'#d8a967');oval(1,-6,3,1,'#a7653c');
      dot(-2,-6,4,1,'#f2c785');tuft(-6,2,4);tuft(5,1,3);
    }else{
      const w=int(3,6);
      oval(1,0,w+1,2,'#42392147');
      tuft(0,0,w);
      const q=petals[Number(style.slice(-1))];
      if(q)for(let j=0,m=int(1,3);j<m;j++){
        const x=int(-w,w),h=int(5,11);
        line(R(x*.6),-2,x,-h,leaf[1]);
        dot(x,-h,2,2,q[0]);dot(x-1,-h,4,1,q[1]);dot(x,-h-1,2,2,q[2]);
        dot(x,-h-2,1,2,q[3]);dot(x-1,-h-1,1,1,q[2]);
      }
    }
    cache.set(key,b.img);return b.img;
  }
  // Use the world grid instead of the chunk seed for every anchor.
  // Replaying the same nearby anchors in both chunks keeps the cut edges
  // of logs and rocks identical even when loading in a different order.
  function generate(ctx,x0,y0,w,h,seed){
    const right=x0+w,bottom=y0+h,trees=[],flowers=[],reeds=[],grass=[];
    const {shore,region,reserve,trail}=Terrain;
    const original=(x,y)=>x>=0&&x<960&&y>=0&&y<540;
    const inside=(x,y)=>x>=x0&&x<right&&y>=y0&&y<bottom&&!original(x,y);
    function scatter(dx,dy,k,pad,draw){
      for(let j=F((y0-pad)/dy);j*dy<bottom+pad;j++){
        for(let i=F((x0-pad)/dx);i*dx<right+pad;i++){
          const n=hash(i,j,k),x=i*dx+n%dx,y=j*dy+(n>>>13)%dy;
          if(x<x0-pad||y<y0-pad||x>=right+pad||y>=bottom+pad||original(x,y))continue;
          draw(x,y,n);
        }
      }
    }
    const distance=(x,y)=>trail?abs(trail(x,y)):999;
    const stamp=(style,x,y,n)=>ctx.drawImage(plant(style,n%10),x-24,y-25);
    const dot=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
    ctx.save();ctx.beginPath();ctx.rect(x0,y0,w,h);ctx.clip();
    // Broken lines of dry grass. Leave footpaths relatively bare.
    scatter(11,8,4,7,(x,y,n)=>{
      if(shore(x,y)<.6||reserve(x,y))return;
      const {int,pick}=random(n);
      const c=pick(['#edd28669','#ede4b849','#76572544','#f5dd8846','#40351d36','#dca94857']);
      if((n&7)===1&&inside(x,y)&&distance(x,y)>10)grass.push([x,y,c,n%7]);
      const count=int(1,8);
      for(let i=0;i<count;i++){
        const u=x+int(-5,5),v=y+int(-2,2),k=int(1,4);
        dot(u,v,1,k,c);
        if(k>=3)dot(u+1,v-1,1,1,c);
      }
    });
    // Leaf litter and weathered pebbles.
    scatter(19,14,8,13,(x,y,n)=>{
      if(shore(x,y)<2||reserve(x,y))return;
      const place=region(x,y),{int,pick,next}=random(n);
      if(next()<.35){
        dot(x-1,y+1,4,1,'#3a332b69');dot(x,y,3,1,'#938268');dot(x,y-1,2,1,'#cfbd8d');return;
      }
      if(place!=='maple'&&next()<.6)return;
      const count=int(3,place==='maple'?16:6);
      for(let i=0;i<count;i++){
        const a=x+int(-10,10),b=y+int(-4,4);
        const c=place==='maple'?pick(['#99411c97','#ad572087','#f1a52cbd','#ef8c318f']):pick(['#d7be5d87','#cd873974','#e6bf4eaa']);
        dot(a,b,2,1,c);dot(a+1,b-1,1,1,c);dot(a+1,b+1,2,1,'#37332437');
      }
    });
    // Pockets of dense woodland alternate with long open sight lines.
    scatter(40,34,42,33,(x,y,n)=>{
      const d=shore(x,y);
      if(d<4||reserve(x,y)||reserve(x,y-49)||distance(x,y)<14||Journey.clearing(x,y)||Districts.reserve(x,y)||Discoveries.list.some(a=>Math.abs(x-a.x)<32&&Math.abs(y-a.y)<29)||Crossings.at(x,y,6))return;
      const place=region(x,y),{int,next}=random(n);
      const density={snow:.32,pine:.51,maple:.39,meadow:.075,falls:.33,lake:.18,river:.19,marsh:.15}[place]||.12;
      const grove=sin(x*.022+sin(y*.021))*.31+cos(y*.042+x*.009)*.21+sin(y*.011-x*.015)*.36;
      if(next()>density*max(.08,1+grove*1.52))return;
      const type=place==='snow'?'fir':d<27&&place!=='pine'&&next()<.69?'willow':
        place==='pine'||place==='falls'&&next()<.77?(next()<.88?'fir':'birch'):
        place==='maple'?(next()<.88?'maple':'birch'):next()<.72?'birch':'maple';
      const id=int(0,11),{h,bw,lean,trunk,layers}=treeForm(type,id,place==='snow');
      // Contact shade in the soil is independent of the projected shadow.
      for(let q=-7;q<=7;q++){
        const dx=R(20*sqrt(1-q*q/52));
        dot(x-dx,y+q,dx*2,1,'#362b2020');
      }
      if(next()<.7)stamp(type==='fir'?'fern':'bracken',x+int(-9,9),y-3,n);
      if(!inside(x,y))return;
      trees.push({img:trunk,x:x-32,y:y-h-12,root:y,shadow:[x,y,h,bw,lean]});
      for(const part of layers)trees.push({...part,x:x+(type==='fir'?0:lean),y:y+part.dy,root:y});
    });
    scatter(52,39,11,33,(x,y,n)=>{
      const d=shore(x,y);
      if(d<0||reserve(x,y)||distance(x,y)<8)return;
      const {int,next,pick}=random(n),place=region(x,y);
      const pickType=next();
      if(place==='snow'){
        if(pickType<.24){
          stamp('rock',x,y,n);dot(x-4,y-7,9,3,'#c3d6d9');dot(x-3,y-8,7,2,'#faf9eb');
        }else if(pickType<.4)stamp('stump',x,y,n);
        return;
      }
      if(pickType<(d<19?.55:place==='falls'?.39:.18)){
        stamp('rock',x,y,n);
        if(next()<.65)stamp('rock',x+int(-8,8),y+int(2,6),n+3);
      }else if(pickType<.65){
        stamp(pick(['berries','bracken','bracken','fern']),x,y,n);
      }else if(pickType<.73){
        stamp(pick(['stump','log']),x,y,n);
      }else if(pickType<.77&&place!=='meadow'){
        stamp('caps',x,y,n);
      }
    });
    // Flowers and banks move across the chunk edges, so each stalk
    // is owned exclusively by the chunk containing its root.
    scatter(38,29,21,23,(x,y,n)=>{
      if(reserve(x,y))return;
      const d=shore(x,y),{int,pick,next}=random(n),place=region(x,y);
      if(d<-24||place==='snow')return;
      if(d<3){
        if(next()<.29)return;
        const pads=d<0&&(place==='lake'||place==='marsh')&&next()<.42;
        const count=int(9,23);
        for(let j=0;j<count;j++){
          const xx=x+int(-15,15),yy=y+int(-9,9);
          if(original(xx,yy)||reserve(xx,yy))continue;
          const v=shore(xx,yy);
          if(pads){
            if(v< -6)stamp('pad',xx,yy,n+j);
          }else if(v<4&&v> -18){
            const h=int(7,17),lean=int(-5,1),c=pick(['#58343a','#713f34','#72434a','#63424a']);
            if(inside(xx,yy))reeds.push([xx,yy,h,lean,c,v<0]);
          }
        }
        return;
      }
      if(distance(x,y)<8)return;
      const meadow=place==='meadow',pine=place==='pine';
      const style=pick(pine?[1,1,2,3]:meadow?[0,0,1,1,2,3]:[0,0,0,1,1,2]);
      const count=next()<(meadow?.49:pine?.15:.21)||d<19?int(8,16):int(1,3);
      for(let i=0;i<count;i++){
        const a=next()*6.28,rad=sqrt(next());
        const xx=R(x+cos(a)*rad*19),yy=R(y+sin(a)*rad*11);
        const st=next()<(pine?.22:count>4?.65:.29)?'flower'+style:'tuft',id=int(0,9);
        if(!inside(xx,yy)||shore(xx,yy)<0||reserve(xx,yy))continue;
        flowers.push([xx,yy,plant(st,id),n%91+i]);
      }
    });
    ctx.restore();
    flowers.sort((a,b)=>a[1]-b[1]);
    function animate(g,t,cam){
      const l=cam.x-20,r=cam.x+500,u=cam.y-8,v=cam.y+294;
      if(x0>=r||right<=l||y0>=v||bottom<=u)return;
      const wind=(x,y)=>{
        const a=t*1.54-x*.031-y*.024,b=t*.82-x*.014+y*.019;
        return Weather.gust*(.77+.52*sin(a*.75))+.33+.41*sin(a)+.25*sin(b)+.16*sin(2.12*a-b*.37)+.8*max(0,cos(b*.71+a*.26))**4;
      };
      for(const [x,y,c,k] of grass){
        if(x<l||x>r||y<u||y>v)continue;
        const dx=R(wind(x,y)*1.9);
        g.fillStyle=c;
        for(let j=0;j<4;j++){
          const h=2+(k+j)%4;
          g.fillRect(x+j*2,y-h+2,1,h-1);
          g.fillRect(x+j*2+R(dx*.5),y-h,1,2);
          g.fillRect(x+j*2+dx,y-h-1,1,1);
        }
      }
      for(const [x,y,img,phase] of flowers){
        if(x<l||x>r||y<u||y>v)continue;
        const dx=R(wind(x,y)*1.24+.23*sin(3*t+phase));
        if(!dx){g.drawImage(img,x-24,y-25);continue}
        g.drawImage(img,16,11,16,9,x-8+dx,y-14,16,9);
        g.drawImage(img,16,20,16,3,x-8+R(dx*.5),y-5,16,3);
        g.drawImage(img,16,23,16,6,x-8,y-2,16,6);
      }
      for(const [x,y,h,dx,c,wet] of reeds){
        if(x<l||x>r||y<u||y>v)continue;
        const lean=wind(x,y)*.21;
        const tip=R(dx+h*lean);
        if(wet){
          g.fillStyle='#fff5cf8c';g.fillRect(x-2,y,5,1);
          g.fillStyle='#52433955';g.fillRect(x,y+1,1,F(h*.36));
        }
        g.fillStyle='#5b4d43';
        for(let j=1;j<=h;j++)g.fillRect(x+R(tip*(j/h)**1.55),y-j,1,2);
        g.fillStyle=c;g.fillRect(x+tip,y-h-2,2,4);
        g.fillStyle='#a66f50';g.fillRect(x+tip,y-h-2,1,2);
      }
    }
    return {trees,animate};
  }
  window.Woodland={generate};
})();
