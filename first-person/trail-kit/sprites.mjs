// Four small, hand-inked backpack stamps. Shared with Tae-su's counter.
const palette={
  k:'#351e1b',o:'#713623',r:'#ad5937',a:'#de8747',b:'#f4b96a',e:'#ffdf8a',w:'#fff4c9',
  p:'#fadeac',g:'#335849',l:'#7a9d55',h:'#c5d76c',v:'#172432',s:'#34495a',d:'#527684',i:'#80b1b2',j:'#c0e4de',
  t:'#8c2e27',c:'#d53d28',f:'#fe5e28',y:'#ffad11',u:'#fff067'
};
const stamps={
 branches:[
  '..........k......',
  '.....kk..kbk..k..',
  '...kkhkk.kak.kbk.',
  '.k.klhgkkrokkrkk.',
  'kbk.kggkarokokk..',
  '.krkk.kkarkrk..k.',
  '..krakkrorkk..kbk',
  '...koraborkkkark.',
  '....krawpkraark..',
  '..kkkewkbpkokk...',
  '.kbarorkewkk..kk.',
  '..kkkarork..kkbk.',
  '...karokk..krak..',
  '..kbrkrkkrarkk...',
  '..kkkbk.kkk......',
  '....kk...........'
 ],
 flint:[
  '..........y...w..',
  '.........uye..y..',
  '.....k....y..y...',
  '....kjk.k....kk..',
  '...kijkkjkk.kak..',
  '...kijjjiik.kbk..',
  '..kijididik.kek..',
  '.kjidssddsk.kek..',
  '.kiddsssdskkbpk..',
  'kidisvsdskbpak...',
  'kjisvvsskbbrok...',
  'kiisssskorook....',
  '.kddsskkrokk.....',
  '..kkkkkekk.......',
  '....kkbk.........',
  '.....kk..........'
 ],
 chocolate:[
  '......kkkkkk.....',
  '....kkaarrookk...',
  '..kkbaorrroorkk..',
  '.krrakkkarrorok..',
  '.krookrakkkarkk..',
  '.kkkbroorrroork..',
  '.kaakkkarroorok..',
  '.krooraakkkrork..',
  'kwwkkkkorraaook..',
  'kpjwwwwkkkorkjwk.',
  'kccccffjwwwwjcok.',
  '.ktccceeeffffctk.',
  '.kttccuywuccttk..',
  '..kottceectttok..',
  '....kkoottookk...',
  '......kkkkkk.....'
 ],
 candy:[
  '.................',
  '...............k.',
  '.............kkck',
  '.......kkkk.kffck',
  '......kyyeakkcck.',
  '.....kewuuyaack..',
  '....kewuuyyyakk..',
  '....kueuyyayak...',
  '....keyyyaafrk...',
  '...kfkyaaafrk....',
  '..kcckkaaork.....',
  '.kffctkkkkk......',
  'kffcck...........',
  'kctkk............',
  '.kk..............',
  '.................'
 ]
};
export function stamp(g,key,x,y,k=3){
 const rows=stamps[key];
 const left=Math.round(x-8.5*k),top=Math.round(y-8*k);
 g.save();
 for(let j=0;j<rows.length;j++){
   const row=rows[j];
   for(let i=0;i<row.length;i++){
     if(row[i]==='.')continue;
     g.fillStyle=palette[row[i]];g.fillRect(left+k*i,top+k*j,k,k)
   }
 }
 g.restore()
}
