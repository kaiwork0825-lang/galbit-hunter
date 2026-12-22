import {goods,stock,benefit,life,recipe,refusal} from './catalog.mjs';
import {stamp} from './sprites.mjs';

export function pack(g,c,b,d){
 const {word,cut,rect,plate,icon,tag,area,stitched}=d;
 const gold='#ffcb60',pale='#ffefca',mint='#b9e3ab',red='#ffa47d';
 for(const [i,o] of goods.entries()){
   const x=182+(i%2)*162,y=172+(i>>1)*109;
   const active=b.pocket===i,hot=area('kit-'+i,x,y,156,103),n=stock(c,o);
   cut(x,y,156,103,active?gold:hot?'#edbf79':'#785236',5);
   cut(x+2,y+2,152,99,active?'#794522':'#281a16',4);
   cut(x+4,y+4,148,95,active?'#ad6d34':hot?'#634531':'#513527',3);
   if(active)stitched(x+6,y+6,144,91,'#f3bc66');
   g.save();if(!n)g.globalAlpha=.47;
   stamp(g,o.key,x+78,y+36);g.restore();
   cut(x+11,y+67,134,25,'#291b16df',3);
   word(o.name,x+18,y+80,14,n?pale:'#c59a74','left',1);
   word(n+o.unit,x+137,y+80,14,n?gold:'#c59a74','right',1)
 }
 const o=goods[b.pocket],k=c.frontier.kit,detail=refusal(c,o);
 const cx=730,remaining=Math.ceil(k[o.effect]||0);
 plate(591,71,279,397);
 word('야영 보급품',611,100,18,gold,'left');
 const close=area('close',819,82,36,35);
 cut(819,82,36,35,close?'#995935':'#543425',4);icon('cross',837,99,1.5,false);
 rect(610,125,241,1,'#845735');
 stamp(g,o.key,cx,179,5);
 word(o.name+'   '+stock(c,o)+o.unit,cx,242,20,pale);
 if(o.food){
   word(benefit(o)+'   포만 +'+o.food,cx,281,16,mint);
   const n=o.effect==='heat'?100*c.warmth:c.frontier.health;
   word(o.benefit+'  '+Math.round(n)+' → '+Math.min(100,Math.round(n+o.points)),cx,311,16,'#f1d693')
 }else{
   word(recipe,cx,281,16,mint);
   word(o.source,cx,311,15,'#f1d693')
 }
 rect(610,334,241,1,'#845735');
 const tip=remaining?o.benefit+' 회복 중  ·  '+remaining+'초':
   b.message||detail||(o.food?'천천히 걸으며 먹을 수 있어요.':'마른 땅에서 '+life/60+'분간 타올라요.');
 word(tip,cx,364,MenuArt.fit(g,tip,237,16),remaining?mint:detail||b.message?red:gold);
 if(!detail)tag('use',611,399,238,46,o.food?'먹기':'모닥불 자리 고르기',true,'E');
 else{
   cut(611,399,238,46,'#281c17',5);
   word(o.food?'먹기':'모닥불 자리 고르기',cx,423,16,'#a98971')
 }
 if(!c.pointer.touch){
   cut(260,493,440,35,'#201713e8',4);
   MenuArt.shortcuts(g,d,[['Q','식량'],['방향키','선택'],['E','사용'],['I / Esc','닫기']],480,511,false,15)
 }
}
