// These adaptations run on the embedded first-person copy only.
module.exports=function rules(file,s,patch){
 if(file==='frontier.js'){
   s=patch(s,"if(!prev||prev.schema!==1)return c;",`
    c.kit={heat:0,heal:0,pits:[],picked:[],day:0};
    if(!prev||prev.schema!==1)return c;`);
   s=patch(s,'c.health=Math.min(c.health,100);',`
    const k=c.kit,valid=(v,hi)=>Number.isFinite(v)&&v>=0&&v<=hi?v:0;
    const pits=Array.isArray(k.pits)?k.pits.filter(o=>Number.isFinite(o?.x)&&Number.isFinite(o.z)&&
      Math.abs(o.x)<4096&&Math.abs(o.z)<4096&&valid(o.end,Number.MAX_SAFE_INTEGER)).slice(-6):[];
    const picked=Array.isArray(k.picked)?k.picked.filter(Number.isSafeInteger).slice(-8192):[];
    c.kit={heat:valid(k.heat,20),heal:valid(k.heal,20),pits,picked,day:valid(k.day,Number.MAX_SAFE_INTEGER)};
    c.health=Math.min(c.health,100);`)
 }
 if(file==='game.js'){
   s=patch(s,'    const previous=ceil(scene.warmth*5);',`
    scene.outdoors?.tick(dt);
    const previous=ceil(scene.warmth*5);`)
 }
 if(file==='supplies.js'){
   s=patch(s,"for(const at of a.beats||[])if(crossed(at))fx('munch');",`for(const at of a.beats||[])if(crossed(at)){
          fx(a.key==='chocolate'?'cocoaSnap':a.key==='candy'?'honeySnap':'munch')
        }`);
   s=patch(s,'      if(m.consuming){',`      if(a.type==='kindle'){
        for(const at of [.518,.828,1.11,1.713,a.strike]){
          if(before<at&&a.time>=at)fx(at===a.strike?'coalCatch':at>1.5?'ironTap':'branchLay')
        }
      }
      if(m.consuming){`);
   s=patch(s,'      s.wallet.stock=stock;',`      s.wallet.stock=stock;
      const trail=s.wallet.trail;
      s.wallet.trail={};
      for(const id of ['branches','flint','chocolate','candy']){
        const n=trail?.[id];
        s.wallet.trail[id]=Number.isSafeInteger(n)&&n>=0?min(99999,n):0
      }`);
   s=patch(s,"        if(id.startsWith('item-')){",`        if(!t&&id.startsWith('kit-')){
          if(id==='kit-open'||id==='kit-food'){
            b.outdoors=id==='kit-open';b.pocket??=0;fx('page')
          }else if(b.outdoors&&/^kit-[0-3]$/.test(id)){
            b.pocket=Number(id.slice(-1));fx('tick')
          }
          b.message='';return
        }
        if(b.outdoors){
          if(id==='use'){
            const reason=s.outdoors.refuse(b.pocket);
            if(reason){b.message=reason;return}
            const i=b.pocket;
            dismiss();stop();m.noticeTime=0;
            if(i<=1)s.outdoors.prepare();
            else{
              const o=s.outdoors.eat(i);
              m.action={type:'eat',key:o.key,time:0,...eating,from:'pack',amount:1};
              changed()
            }
          }
          return
        }
        if(id.startsWith('item-')){`);
   s=patch(s,"          if(k==='KeyI')dismiss();",`          if(!t&&k==='KeyQ')act(b.outdoors?'kit-food':'kit-open');
          else if(b.outdoors&&k.startsWith('Arrow'))act('kit-'+(b.pocket^(k==='ArrowLeft'||k==='ArrowRight'?1:2)));
          else if(b.outdoors&&k!=='KeyE'&&k!=='Enter'&&k!=='KeyI')return true;
          else if(k==='KeyI')dismiss();`)
 }
 if(file==='audio.js'){
   s=patch(s,"      case 'munch':",`      case 'ironTap':
      case 'coalCatch': {
        const warm=name==='coalCatch';
        rustle(out,t,.135,5800,2360,.147,.003);
        tone(out,t,.086,2246,1754,.033,'triangle',.003);
        tone(out,t+.012,.135,784,594,.021);
        rustle(out,t+.047,.185,4130,1510,.053,.015);
        if(warm){
          rustle(out,t+.048,.882,467,126,.302,.163);
          rustle(out,t+.206,.53,3109,1682,.066,.037)
        }
        break
      }
      case 'branchLay':
        tone(out,t,.13,137,106,.087,'triangle');
        rustle(out,t,.128,1620,355,.095,.006);break;
      case 'cocoaSnap':
        rustle(out,t,.092,2751,1373,.083,.004);
        tone(out,t+.012,.064,315,164,.034,'triangle');
        rustle(out,t+.066,.217,1543,317,.081,.027);break;
      case 'honeySnap':
        rustle(out,t,.067,3205,1851,.073,.004);
        rustle(out,t+.039,.128,2329,814,.069,.009);
        tone(out,t+.101,.097,351,168,.022,'sine');break;
      case 'branchLift':
        rustle(out,t,.138,2360,1600,.129,.007);
        tone(out,t+.021,.074,281,161,.066,'triangle');
        rustle(out,t+.104,.153,1440,520,.099,.02);
        break;
      case 'munch':`)
 }
 if(file==='backpack.js'){
   s=patch(s,"      word('나의 배낭',341,119,24,'#ffdf95');",`      if(s.tutorial)word('나의 배낭',341,119,24,'#ffdf95');
      else{
        const wild=!!s.meals.pack.outdoors;
        tag('kit-food',249,101,89,34,'식량',!wild,wild?'Q':'');
        tag('kit-open',343,101,90,34,'야영',wild,!wild?'Q':'')
      }`);
   s=patch(s,'      satchel();',`      satchel();
      if(b.outdoors)return s.outdoors.pack(g,s,b,{...d,area,tag,stitched});`)
 }
 return s
};
