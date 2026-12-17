// Hand-painted provisions are shared by the satchel, camp, and field icons.
(() => {
  'use strict';
  const {round:R,floor:F,abs,max,min,sin,cos,PI}=Math;
  const clamp=(x,l=0,h=1)=>max(l,min(h,x));
  function smooth(x){const t=clamp(x);return t*t*(3-2*t)}
  const palette={
    k:'#281923',b:'#4e2720',c:'#763425',d:'#a94d24',e:'#cb6729',f:'#e98f2b',g:'#ffbf42',h:'#ffdc78',i:'#fff2b7',
    q:'#85493c',t:'#b88854',p:'#dcb984',w:'#ffffe8',s:'#4b3e3e',n:'#806054',u:'#ed9b5a',
    a:'#213742',v:'#376166',x:'#458b92',z:'#62bbc0',l:'#afeee2',m:'#d8f7f1',
    j:'#385238',o:'#698038',y:'#9cac4a',r:'#ca3230',R:'#ee5243',P:'#ffb48b',B:'#8c2230',A:'#f98367'
  };
  const roast=[
    '...............bb..',
    '........bbbbb.bwwb.',
    '.......bghggfbbipbb',
    '......bhfffefedpwwb',
    '.....bgfedgffeddbb.',
    '...bbgedddddgeddb..',
    '..bfffgfeddefffcb..',
    '..bgfffgedgffeecck.',
    '..bfeeeeffeeeddck..',
    '.bgedfgeddedddcb...',
    '.bfdddeeddccckk....',
    '.bcddddcccbbk......',
    '..bcccccbkk........',
    '.bbpbbbk...........',
    'bwipk..............',
    'biwwb..............',
    '.bpb...............',
    '..b................'
  ];
  const sprites={roast,
    char:roast.map(row=>row.replace(/[bcdefgh]/g,k=>({b:'k',c:'k',d:'s',e:'k',f:'s',g:'n',h:'q'})[k])),
    raw:[
      '........bbbbbb....',
      '......bbiiPAAAb...',
      '.....biPAAARRRAk..',
      '....biARrrrPPRPAk.',
      '...biARrrPAARRiik.',
      '..bPARrrPARRrPPik.',
      '.biARRrPARrrBAwpk.',
      '.bPRrrrAPrrBAPpqk.',
      'biARrBARrrBAPiqbk.',
      'biARRrBArrAPiqbk..',
      'bPArrrBAAAPpqbkk..',
      'bPiPAAAAPipqbk....',
      'bqpiPPiiqqqbk.....',
      '.bqqqqqqbbkk......',
      '..bkbkbkk.........'
    ],
    rice:[
      '.......kkkk.......',
      '......kwwiwk......',
      '.....kwwwwwik.....',
      '....kwiwwwiwwk....',
      '...kwiwwiwwwiik...',
      '..kiwwiwwwiwwwwk..',
      '..kwwwwwwwwwiwwk..',
      '.kwiwwwwwwwiwwwik.',
      '.kwwwkaaaaakwwipk.',
      'kiwwkavavvakkwiipk',
      'kiwikavavvakwwiipk',
      'kiwwkaavavakwiippk',
      '.kppkaaaaaakppptk.',
      '..kkkkkkkkkkkkkk..'
    ],
    berry:[
      '.....jj......jjj..',
      '...jjyyj..jjyyyj..',
      '...joyyj.jyyyyoj..',
      '....jooyjyyoooj...',
      '..bbbjjjojjojj....',
      '.bRARrbjbrrrb.....',
      'bRPRrrBbrPArrb....',
      'bRrrrBbrRrrrBb....',
      '.bBBbrrrbrBBBb....',
      '..bbrPArrbbrRrb...',
      '...bRrrrBbrAPrBb..',
      '....brBBbbrRrrBb..',
      '.....bbb..bBBBb...',
      '...........bbb....'
    ],
    water:[
      '......kkkk......',
      '.....khgfgk.....',
      '.....kppppk.....',
      '....kkvaaakk....',
      '...kzzllzzxak...',
      '..kxlzzzzzxvak..',
      '..klzzzzzxxvak..',
      '.kxlzzziizzxvak.',
      '.kxlzziiiizxvak.',
      '.kxzzliiwiixvak.',
      '.kxzzliiiilxvak.',
      '.kvxxzlllzxxaak.',
      '.kaxxzzzzxxvaak.',
      '.ktphhhhhhppttk.',
      '..kttpppttttbk..',
      '...kvxxxxvvak...',
      '....kaaaaaak....',
      '.....kkkkkk.....'
    ],
    drop:[
      '......a......','.....aza.....','.....ala.....','....alzza....','...alzzzza...','..alzzzzzza..',
      '..alzzzzzza..','.almzzzzzzxa.','.amlzzzzzzxa.','.alzzzzzzxxa.','.axzzzzzxxva.',
      '..axxxxxxva..','...avvvvva...','....aaaaa....'
    ],
    fire:[
      '........b.......','.......bgb......','......bggb......','......bgffb.....','.....bgfffbb.b..',
      '..b.bfffeeebbgb.','.bfbgffeeeeefeb.','.bfffeeegfeeeeb.','.beeeefgggeeeeb.',
      '.beeefgggffeedb.','.bdeefghhggfedb.','..bdffhiihggdb..','...bdgiiihfdb...',
      '....bdfhgfcb....','.....bbbbb......'
    ],
    pack:[
      '......kkkk......','.....kttttk.....','..bbbkkkkkkbbb..','.bghggppggggggb.',
      '.btpffffffpeptb.','.bttppppppppttb.','bbccbbppppbbccbb','beedbbtggtbbdeeb',
      'bfeeccbbbbbccefb','bddbeeeeeeeebddb','bddbgffffffgbddb','bdebtttggtttbedb',
      'bcebccbtpbccbecb','kbdbdddbbdddbdbk','.kkbccccccccbkk.','...kkkkkkkkkk...'
    ]
  };
  const art={};
  for(const [name,rows] of Object.entries(sprites)){
    const width=max(...rows.map(row=>row.length)),height=rows.length;
    const image=Object.assign(document.createElement('canvas'),{width,height});
    const g=image.getContext('2d');
    rows.forEach((row,y)=>[...row].forEach((v,x)=>{
      if(!palette[v])return;
      g.fillStyle=palette[v];g.fillRect(x,y,1,1);
    }));
    art[name]=image;
  }
  function icon(g,id,x,y,z=1,tilt=0){
    const a=art[id];if(!a)return;
    g.save();g.imageSmoothingEnabled=false;g.translate(R(x),R(y));
    if(tilt)g.rotate(tilt);
    const w=R(a.width*z),h=R(a.height*z);
    g.drawImage(a,-R(w/2),-R(h/2),w,h);
    g.restore();
  }
  function view(s){
    const px=R(s.hero.x)-s.cam.x,py=R(s.hero.y)-s.cam.y;
    const wheel=s.meals.wheel;
    // At the landscape boundary the close-up cannot pan any farther.
    // Compose the portrait inside the frame without moving the player.
    if(wheel){
      const z=1.25,w=480/z,h=270/z;
      const left=px-R(wheel.x/(z*2)),top=py-R((wheel.y+22)/(z*2));
      const x=clamp(left,0,480-w),y=clamp(top,0,270-h);
      return {x,y,w,h,z,dx:x-left,dy:y-top};
    }
    const c=s.meals.cook;
    const a=c.stage==='close'?1-smooth(c.time/.56):smooth(c.age/.83);
    const z=1+1.84*a,w=480/z,h=270/z;
    const dx=R((clamp(px,32,448)-px)*a),dy=R((clamp(py,58,232)-py)*a);
    const x=clamp(px+dx+c.face*14-w/2,0,480-w);
    const y=clamp(py+dy-h*.61,0,270-h);
    return {x,y,w,h,z,dx,dy};
  }
  function draw(g,s,hunterLayer){
    const p=s.hero,c=s.meals.cook,t=c.age;
    const unfold=c.stage==='close'?1-smooth(c.time/.52):smooth(t/.81);
    const result=c.stage==='result',late=c.outcome==='char',song=c.stage==='song';
    const open=smooth((unfold-.13)/.85);
    const raise=result?smooth((c.time-.03)/.49):0;
    const flame=clamp(1-raise*.37)*open;
    const {dx,dy}=view(s);
    const X=R(p.x)+dx,Y=R(p.y)+dy;
    g.save();g.translate(X,Y);g.scale(c.face,1);
    const r=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(R(x),R(y),R(w),R(h))};
    const line=(x,y,X,Y,w,h,color)=>{
      const n=max(1,abs(X-x),abs(Y-y));
      for(let i=0;i<=n;i++)r(x+(X-x)*i/n,y+(Y-y)*i/n,w,h,color);
    };
    const oval=(x,y,a,b,k)=>{
      if(!b)return;
      for(let j=-b;j<=b;j++){
        const dx=R(a*Math.sqrt(max(0,1-j*j/((b+.36)*(b+.36)))));
        r(x-dx,y+j,2*dx+1,1,k);
      }
    };
    const pad=R(open*43);
    oval(7,0,10+pad,2+R(open*6),'#2d1c1b58');
    if(open>.05){
      // Unfurl the woven mat and its fringe from the hunter's side.
      const left=-13,right=left+R(open*63);
      for(let j=0;j<13;j++){
        const off=R((12-j)*.31);
        r(left+off,-6+j,right-left,1,j===0||j===12?'#392b28':j%2?'#977054':'#876446');
        if(j%2===0)r(right+off-1,-6+j,3,1,'#d9ac76');
      }
      for(const a of [left+2,right-7]){
        line(a+4,-5,a,5,4,1,'#673823');line(a+5,-5,a+1,5,1,1,'#e3b16b');
      }
      r(right-1,-6,4,11,'#533123');r(right,-6,3,10,'#b07d48');r(right+1,-5,2,9,'#d4a35e');
    }
    if(open>.1){
      const fireX=R(10+18*open);
      g.save();g.translate(fireX,1);
      const glow=g.createRadialGradient(0,-5,0,0,-5,38);
      glow.addColorStop(0,'#ffc152db');glow.addColorStop(.47,'#ff86163d');glow.addColorStop(1,'#ea5e0600');
      g.globalAlpha=flame*(.94+.06*sin(t*17));r(-38,-43,76,76,glow);g.globalAlpha=1;
      // Folding legs, blackened iron pan, split wood and live coals.
      for(const side of [-1,1]){
        line(side*10,-5,side*14,1,2,2,'#30212a');
        r(side*14-1,1,4,2,'#393039');
      }
      r(-12,-5,25,5,'#372432');r(-10,-3,21,2,'#815136');r(-14,-6,29,3,'#30202a');
      r(-13,-6,27,1,'#be8951');r(-12,-7,25,1,'#6f3928');
      for(let j=-10;j<=10;j+=3)r(j,-6,2,2,sin(t*9+j)>0?'#ffb72e':'#e95716');
      for(let j=-9;j<=9;j+=3){
        const h=R(flame*(5+4*(1-abs(j)/9)+2*sin(t*12+j*1.7)+sin(t*9-j)));
        for(let i=0;i<h;i++){
          const x=j+sin(t*8+j*.5+i*.3)*1.3;
          r(x,-7-i,i>h*.73?2:4,1,i<h*.34?'#ffe68a':i<h*.7?'#ffac22':'#f76b21');
          if(i<h*.36)r(x+1,-7-i,1,1,'#fff9c9');
        }
      }
      for(let i=0;i<14;i++){
        const u=(t*(.42+i%5*.1)+i*.236)%1;
        const x=(i*19%23)-10+sin(t*3+i+u*4)*3+u*6;
        const y=-9-u*(15+i%5*3);
        g.globalAlpha=(1-u)*flame*.95;
        r(x,y,1,1+i%2,i%4===1?'#ffe172':'#ffb12d');
      }
      g.globalAlpha=1;
      const height=R(16*open);
      for(const a of [-14,14]){
        line(a-3,0,a,-height,2,1,'#412524');line(a+4,1,a,-height,2,1,'#56322b');
        line(a+4,-1,a,-height,1,1,'#b67f54');
        r(a-2,-height-2,2,4,'#362326');r(a+2,-height-2,2,4,'#362326');r(a-1,-height,4,2,'#c79b5c');
      }
      if(result?raise<.35:s.meals.stock.raw>0&&!(c.stage==='close'&&c.outcome)){
        const spin=song?c.time*4.2:0;
        r(-19,-height-1,40,2,'#332632');r(-17,-height-1,37,1,'#d0bb98');
        r(-21,-height-1,6,3,'#5b2f22');r(-20,-height-1,5,1,'#c98c43');
        line(19,-height,20,-height+R(sin(spin)*4),2,1,'#3e2d29');
        r(20,-height-1+sin(spin)*4,4,2,'#e9b660');
        // The turning joint is drawn in layers, with moving sear highlights.
        const brown=c.outcome==='roast'?1:clamp((c.time-1.4)/3.25);
        const shade=late?['#221e24','#312635','#52444a','#796663']:
          !song&&!result||brown<.24?['#712438','#a32b38','#df4b46','#ffa083']:
          brown<.66?['#743527','#aa4431','#e66e3d','#ffbf77']:
          ['#68281c','#ab4019','#df7622','#ffca58'];
        const y=-height-1;
        oval(0,y,10,5,'#522323');oval(0,y,9,5,shade[0]);oval(0,y-1,9,4,shade[1]);
        oval(-1,y-2,8,3,shade[2]);r(-6,y-4+sin(spin),8,1,shade[3]);
        for(let j=-4;j<=5;j+=4)line(j,y-4+cos(spin),j-2,y+2,1,1,shade[1]);
        r(-8,y-3,1,2,shade[3]);r(5,y-3,2,1,shade[3]);
      }
      if(late||song&&c.time>1.7)for(let j=0;j<4;j++){
        const u=(t*.83+j*.25)%1;
        g.globalAlpha=(1-u)*(late?.8:.52);
        oval(R(sin(6*u+j)*3+u*8-4),-22-R(u*17),1+R(u*4),1+R(u*3),late?'#352f32':'#fff3d2');
      }
      g.restore();
      // An enamel mug and a rolled olive blanket on the edge of the mat.
      r(39,-1,6,5,'#30282b');r(40,-1,4,4,'#6faba3');r(39,-1,6,1,'#e6e4bc');
      r(45,0,2,2,'#494443');r(40,0,1,2,'#c2d9b3');
      r(-17,-3,12,6,'#373024');r(-16,-4,10,6,'#7a7440');r(-15,-4,8,2,'#b3a25b');
      for(const x of [-14,-9]){r(x,-4,2,7,'#58331f');r(x,-3,2,1,'#e59843')}
    }
    g.restore();
    const actor=hunterLayer(X,Y,40,52);
    actor.save();actor.translate(X,Y);actor.scale(c.face,1);
    Hunter.cooking(actor,c,open,raise);
    actor.restore();
  }
  window.CampArt={draw,view,icon};
})();
