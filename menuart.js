// Canvas typography shared by the field menus. All dimensions are HUD units.
(() => {
  'use strict';
  const coins=n=>n.toLocaleString('en-US')+' G';
  // Use the same face to measure, wrap and paint each line. The symbols
  // after Galmuri11 cover the return arrow and completion check marks.
  const ui='Galmuri11, "Segoe UI Symbol", "Apple Symbols", sans-serif';
  function font(size,face){
    if(face==='journal')return '700 '+size+'px GowunBatang, '+ui;
    return (size>=18?'700 ':'')+size+'px '+ui;
  }
  function width(g,value,size,face){
    g.font=font(size,face);
    return g.measureText(String(value)).width;
  }
  function fit(g,value,space,size,floor=14,face){
    const measured=width(g,value,size,face);
    if(measured<=space)return size;
    const min=Math.min(size,floor);
    let n=Math.max(min,Math.floor(size*space/measured));
    while(n>min&&width(g,value,n,face)>space)n--;
    return n;
  }
  // Break at a word boundary first. Player notes can also be a single long word.
  function wrap(g,value,space,size=16,face){
    const result=[];
    for(const paragraph of String(value).split('\n')){
      let row='';
      for(const part of paragraph.trim().split(/\s+/)){
        const trial=row?row+' '+part:part;
        if(width(g,trial,size,face)<=space){row=trial;continue}
        if(row)result.push(row);
        row='';
        for(const ch of part){
          if(row&&width(g,row+ch,size,face)>space){result.push(row);row=''}
          row+=ch;
        }
      }
      result.push(row);
    }
    return result;
  }
  // A row of keys in the margin uses the same spacing as the field prompts.
  function shortcuts(g,d,items,cx,y,paper=false,size=14,gap=15){
    const {cut,word}=d;
    const parts=items.map(([key,action])=>{
      const w=Math.max(19,Math.ceil(width(g,key,size))+10);
      return {key,action,w,len:w+6+Math.ceil(width(g,action,size))};
    });
    let x=Math.round(cx-(parts.reduce((sum,a)=>sum+a.len+gap,0)-gap)/2);
    for(const {key,action,w,len} of parts){
      cut(x,y-10,w,20,paper?'#a97743':'#513521',2);
      cut(x+1,y-9,w-2,17,paper?'#f5ddaa':'#f3d69b',2);
      word(key,x+w/2,y-1,size,'#462b1c','center',0);
      word(action,x+w+6,y,size,paper?'#593d28':'#f4dfba','left',paper?0:1);
      x+=len+gap;
    }
  }
  function line(d,x,y,w){
    d.rect(x,y,w,1,'#896443');d.rect(x,y+1,w,1,'#221811');
  }
  window.MenuArt={coins,font,width,fit,wrap,shortcuts,line};
})();
