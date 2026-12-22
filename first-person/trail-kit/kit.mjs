import {quick} from './quick.mjs';
import {pitched} from './pit.mjs';
import {twigs} from './twigs.mjs';
import {goods,refusal} from './catalog.mjs';
import {pack} from './pack.mjs';

export function outdoors(c,game,view){
 // This timer advances with the active hunter, never a modal or a pause.
 // Prepay one serving, then store the remaining benefit through a reload.
 function eat(i){
   const o=goods[i];
   c.wallet.trail[o.key]--;
   c.meals.fullness=Math.min(100,c.meals.fullness+o.food);
   c.frontier.kit[o.effect]=o.seconds;
   return o
 }
 function tick(dt){
   const a=c.frontier,k=a?.kit;
   if(!k||c.tutorial||a.health<=0||c.warmth<=0||c.peril.revive)return;
   fire.tick();
   if(dt<=0)return;
   for(let i=2;i<goods.length;i++){
     const {seconds,effect,points}=goods[i];
     if(k[effect]<=0)continue;
     const t=Math.min(dt,k[effect]);
     k[effect]-=t;
     const delta=t*points/seconds;
     if(effect==='heat')c.warmth=Math.min(1,c.warmth+delta*.01);
     else a.health=Math.min(100,a.health+delta);
     if(k[effect]<1e-7){k[effect]=0;c.saveRequested=true}
   }
 }
 const wood=twigs(view,c,game.s,game);
 const fire=pitched(view,c,game);
 return {quick,pack,eat,tick,wood,fire,prepare:fire.prepare,refuse:i=>refusal(c,goods[i])}
}
