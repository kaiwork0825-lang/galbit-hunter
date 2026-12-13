// Original 32 × 30 merchant bust. Transparent pixels leave the shop panel visible.
(() => {
  'use strict';
  const ink={
    x:'#231920',k:'#44242a',b:'#6c3630',c:'#954435',r:'#c4562d',o:'#f18b35',
    g:'#273731',j:'#345144',l:'#527451',m:'#82a455',n:'#c5c866',
    f:'#d87b4a',a:'#f3a259',s:'#ffc779',h:'#ffe6a2',
    q:'#735057',u:'#ae7960',v:'#dea374',w:'#ffdb99',e:'#fff0c5',
    d:'#bd6920',y:'#ffbd39',z:'#fff089'
  };
  const art=[
    '..........................yyzz..',
    '.........................oyzz...',
    '.............nnnnmm.....oyzyo...',
    '..........nnnmmmmlllj..oyzyo....',
    '.........nmmllllllljjj.oyzo.....',
    '........nmllllllljjjjjdzyoo.....',
    '.......nmlllllljjjjjjoyyo.......',
    '.......mllljjjjjjjjjdyok........',
    '......mlyyyyyyydoddozyykj.......',
    '....nmmmmllllllljjjdyodjjllm....',
    '..nmmmmllllllljjjjjjjjjjjjjllm..',
    '.mllljjjjjgggggggggggggggggjjlm.',
    '..ggggxxkkbbbbbbbbbbbkkkxxxxgg..',
    '.....xqvveeevfffffveeevvqqx.....',
    '.....xuvvuuaassssssauuvvuqx.....',
    '....kfvvsaaxxassssaxxaasvvfk....',
    '....ksvvaaxssxassaxssxaavvsk....',
    '....kfuvffffashhhsafffffvufk....',
    '.....kqvfsssvaaasavsssfvvqx.....',
    '.....xevvwweewffffweeewvvex.....',
    '.....xweeeewwwvwwvwwweeeewx.....',
    '....xxuwvvvuxeeeeeexuvvvwuxx....',
    '...xllquuvuqkkorrkkquvuuvqjlx...',
    '..xnmmlquuvwwvvvvvvvvuqujllmnj..',
    '.xmmjjlguuvwwwwwwwwwuugjjjjlmjx.',
    '.nlllooojquvvwwwwvvuujorrrrjjlj.',
    'mlllooyyocqquuvvvuuqqrrodyyorjlj',
    'lljjooyyorccqquvuqqcrrrrozyorjlj',
    'ljjjddoobccrbqrrqbcrrrrcdoocgjjj',
    'jjjjgbbbkbccrrrroorcccbkbkkggjjj'
  ];
  const spans=[];
  art.forEach((row,y)=>{
    for(let x=0,end;x<row.length;x=end){
      end=x+1;
      while(row[end]===row[x])end++;
      if(ink[row[x]])spans.push([x-16,y-15,end-x,ink[row[x]]]);
    }
  });
  window.drawMerchant=(ctx,centerX,centerY,scale=1)=>{
    ctx.save();
    ctx.translate(Math.round(centerX),Math.round(centerY));
    ctx.scale(scale,scale);
    for(const [x,y,w,c] of spans){ctx.fillStyle=c;ctx.fillRect(x,y,w,1)}
    ctx.restore();
  };
})();
