// Original 24-unit cuts. The toes point north. Use the same outline on the
// ground, on paper and in tracking mode, never a painted route arrow.
(() => {
  'use strict';
  const {round:R,PI,atan2}=Math;
  // Each half has a heel and a separate toe. Boar dewclaws are outside
  // the heel line. Keep a visible strip of soil even after rotation.
  const hooves={
    boar:'M8 1 Q10 1 10.2 5 L10.6 12 Q10 18 5 16 Q1 14 3 7 Q5 2 8 1 Z M.5 18.8 Q4 18 5.5 22 Q5 24 2.5 22.6 Q0 21 .5 18.8 Z',
    deer:'M10 1 Q11 4 10.6 9 L10 19 Q9 24 4 21 C0 17 4 6 10 1 Z',
    waterdeer:'M10 2 Q11 8 10.4 16 Q10 23 6 21 Q2 18 6 9 Z',
    mouflon:'M8 2 Q10 1 10.4 5 L10.8 18 Q11 24 5 22 Q0 21 3 11 Z',
    ibex:'M7 1 Q9 0 9 5 L10.5 15 Q12 19 6 18 Q1 17 3 9 Z M5 20 L10 21 Q5 25 5 20 Z',
    moose:'M10 0 Q10 6 9 9 Q13 18 7 19 Q1 19 3 10 Q4 3 10 0 Z M7 21 Q11 20 10 24 L6 23 Z',
    reindeer:'M9 1 Q8 6 10 12 Q10 19 4 17 Q0 15 1 9 Q2 2 9 1 Z M3 18 Q5 16 10 23 Q4 23 3 18 Z',
    buffalo:'M9 2 Q11 3 10.4 9 L10 17 Q6 23 2 18 Q0 14 1 10 Q2 4 9 2 Z'
  };
  // A pad and individual toe impressions. Dogs have an open X-shaped
  // space and claw points. Cat pads have two front lobes and three at
  // the heel. Forefoot widths, toe offset and claw length vary by species.
  const cat='M5 19 Q6 15 9 12 Q10 10 12 11 Q15 10 16 13 L19 18 Q21 25 15 22 Q12 24 9 22 Q4 25 5 19 Z';
  const dog='M6 19 L10 14 Q12 12 14 14 L18 19 Q20 24 15 22 Q12 21 9 22 Q4 24 6 19 Z';
  const paws={
    wolf:[dog,[[9,7,2.3,3.7,-8],[15,7.3,2.3,3.6,7],[3,13,2.2,3.2,-21],[21,13,2.2,3.2,21]],2.6],
    fox:['M5 21 Q9 14 12 15 Q16 15 19 21 Q18 24 12 21 Q5 24 5 21 Z',[[9.5,7,1.7,3.6,-6],[14.5,7,1.7,3.6,7],[4,14,1.6,3.2,-27],[20,14,1.6,3.2,27]],2],
    raccoon:[dog,[[9,8,2,3,-10],[15,8,2,3,10],[3.6,12.5,2.2,2.8,-18],[20.4,12.5,2.2,2.8,18]],2.3],
    tiger:[cat,[[8.8,4.5,2.6,4,-6],[15.4,5.3,2.6,3.7,12],[3,10,2.4,3.5,-17],[21,11,2.4,3.4,21]]],
    // The missing toe on the right forepaw is a story clue.
    moon:[cat,[[8.8,4.5,2.6,4,-6],[15.4,5.3,2.6,3.7,12],[21,11,2.4,3.4,21]]],
    lynx:['M5 18 Q8 10 12 12 Q16 11 19 18 Q21 23 16 22 Q12 24 8 22 Q3 24 5 18 Z',[[9,5,2.8,3.8],[15.5,5.4,2.6,3.8],[3,10,2.6,3.4,-17],[21,10,2.4,3.2,20]]],
    leopard:[cat,[[8.8,5.8,2.6,3.5,-12],[15,4.2,2.4,3.5,8],[3,11.4,2.5,3.1,-22],[21,10,2.5,3.3,18]]],
    bear:['M2 17 C4 11 7 10 14 11 Q21 11 22 16 Q23 22 17 21 Q13 19 7 22 Q0 24 2 17 Z',[[2.2,10,1.7,2.7,-8],[6.8,7,1.9,2.9],[11.8,6.2,2,2.9],[16.9,6.6,2,2.9],[21.8,8.3,1.8,2.7,9]],3],
    badger:['M2 18 Q4 13 12 14 Q21 14 22 18 Q22 22 17 22 Q12 20 7 22 Q2 23 2 18 Z',[[2.5,12,1.6,2.6],[7,9.5,1.8,2.6],[12,9,1.8,2.6],[17,9.5,1.8,2.6],[21.5,11.2,1.6,2.6]],5.5],
    otter:['M3 17 Q4 13 9 12 Q14 10 20 14 Q24 19 16 20 Q13 25 9 20 Q2 20 3 17 Z',[[2.5,12,1.8,2.6,-17],[6.6,7.6,2,3,-9],[11.5,5,2,3.1],[16.5,5.7,2,3],[21.3,9,1.9,2.7,20]]],
    squirrel:['M5 16 Q9 11 14 12 Q20 13 19 19 L13 17 Q8 17 7 21 Z M10 20 L15 20 Q16 24 11 23 Z',[[2.6,11,1.3,3,-31],[7.2,7,1.4,4,-15],[12,5.4,1.4,4],[16.7,7,1.3,3.8,16],[21,11,1.3,3.3,26]]]
  };
  // Three long toes for a wader, webbing for a swimmer. A bounding hare
  // lands its long hind feet ahead of its two staggered forefeet.
  const other={
    crane:'M11 16 L11 3 L12 0 L13 3 L13 16 L22 6 L23 5 L22 9 L13 19 L12 22 L10 19 L1 9 L0 5 L3 7 Z',
    pheasant:'M11 14 L12 0 L13 4 L13 14 L21 6 L21 9 L13 17 L9 24 L10 17 L2 9 L1 6 L4 7 Z',
    duck:'M1 5 L10 11 L12 1 L14 11 L23 5 L20 13 L14 21 L10 21 L4 14 Z',
    swan:'M0 4 Q5 10 9 9 L12 0 L15 9 Q20 8 24 4 L21 14 L15 22 L9 22 L3 14 Z',
    beaver:'M1 9 L5 10 L4 4 L9 7 L10 1 L14 6 L17 2 L18 9 L23 8 Q19 15 17 20 Q14 26 10 22 Q8 17 1 9 Z',
    croc:'M3 11 L0 5 L8 10 L6 1 L12 9 L16 0 L15 11 L23 5 L18 13 Q15 15 16 21 Q15 25 11 23 Z',
    rabbit:'M4 1 Q10 -1 9 8 Q9 15 5 13 Q2 12 3 6 Z M20 1 Q14 -1 15 8 Q15 15 19 13 Q22 12 21 6 Z M8 15 Q13 13 13 17 Q11 21 8 18 Z M12 21 Q15 17 17 21 Q16 25 12 23 Z',
    snowhare:'M1 4 L3 1 L5 2 L7 0 Q12 2 10 11 Q5 19 2 10 Z M23 4 L21 1 L19 2 L17 0 Q12 2 14 11 Q19 19 22 10 Z M6 16 Q10 14 12 17 Q11 23 6 20 Z M13 19 Q16 15 19 19 Q18 26 13 23 Z'
  };
  const cache=new Map();
  function cut(c,kind){
    if(hooves[kind]){
      const half=new Path2D(hooves[kind]);
      c.fill(half);c.translate(24,0);c.scale(-1,1);c.fill(half);
    }else if(paws[kind]){
      const [pad,toes,claw]=paws[kind];
      c.fill(new Path2D(pad));
      for(const [x,y,w,h,angle=0] of toes){
        c.save();c.translate(x,y);c.rotate(angle*PI/180);
        c.beginPath();c.ellipse(0,0,w,h,0,0,PI*2);c.fill();
        if(claw){
          c.beginPath();c.moveTo(-.95,-h-1);c.lineTo(.95,-h-1);
          c.lineTo(0,-h-1-claw);c.fill();
        }
        c.restore();
      }
    }else c.fill(new Path2D(other[kind]));
  }
  // Rasterise once per direction, not per step. A hard alpha cut prevents
  // soft diagonal edges and the holes caused by rotating individual dots.
  function frame(kind,dir,n,tone){
    const key=[kind,dir,n,...tone].join(':');
    let icon=cache.get(key);
    if(icon)return icon;
    icon=document.createElement('canvas');
    const w=icon.width=icon.height=2*Math.ceil(n*.67)+4;
    const g=icon.getContext('2d',{willReadFrequently:true});
    g.save();g.translate(w/2,w/2);g.rotate(dir*PI/16);
    g.scale(n/24,n/24);g.translate(-12,-12);
    cut(g,kind);g.restore();
    const a=g.getImageData(0,0,w,w).data;
    const inside=i=>a[4*i+3]>=(n<15?89:125);
    const [body,rim,lit,shade]=tone;
    g.clearRect(0,0,w,w);
    for(let y=1;y<w-1;y++)for(let x=1;x<w-1;x++){
      const i=y*w+x;
      if(inside(i)){
        g.fillStyle=!inside(i-w)&&lit?lit:!inside(i+w)&&shade?shade:body;
      }else if(rim&&(inside(i-w)||inside(i+w)||inside(i-1)||inside(i+1)))g.fillStyle=rim;
      else continue;
      g.fillRect(x,y,1,1);
    }
    if(cache.size>=640)cache.delete(cache.keys().next().value);
    cache.set(key,icon);
    return icon;
  }
  const red=['#eb3b36','#571923','#ffac88','#a01e2b'];
  const warm=['#ff5343','#56151d','#ffc59a','#b8222e'];
  function draw(g,b,size,palette,step=1){
    const angle=atan2(b.dx,-b.dy);
    const pic=frame(b.kind,R(angle*16/PI),size,palette);
    const w=pic.width*step;
    g.drawImage(pic,R(b.x)-w/2,R(b.y)-w/2,w,w);
  }
  window.Footprints={draw,red,warm};
})();
