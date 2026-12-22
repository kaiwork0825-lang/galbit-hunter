import {sprite,localTime} from './field-hud.mjs';
import {gold,ivory,mint,ink,paper,muted} from './paint.mjs';
import {wounded} from './safety.mjs';

// Use the camp and journal sheets for the same objects in the field.
// The camera, folded chart and optics only exist in the first-person view.
function glyph(p,name,x,y,k=2){
 const {rect,g}=p;
 if(['pack','berry','fire','roast','water','drop'].includes(name)){
    CampArt.icon(g,name,x,y,k*.73);return
 }
 if(FieldInk.icons[name]){sprite(p,name,x,y,k*.84);return}
 const b=(a,d,w,h,c)=>rect(x+k*a,y+k*d,w*k,h*k,c);
 const dark='#5d321d',red='#ce5b36',copper='#b27137',olive='#89a964',glass='#51807e',blue='#9bd9cf';
 switch(name){
 case 'map':
   for(const i of [-1,0,1]){
     const X=-2+4*i,Y=i===0?-6:-4;
     b(X,Y,4,10,i===-1?paper:i===0?'#dba86d':'#ffe3a9');
     b(X,Y+9,4,1,copper)
   }
   for(let j=0;j<8;j++)b(-6+j*.72,4-j,2,1,glass);
   b(-5,-3,2,3,olive);b(-4,-2,2,2,olive);b(2,1,3,2,olive);
   b(3,-3,1,3,red);b(2,-2,3,1,red);
   break;
 case 'journal':
   b(-6,-5,11,11,copper);b(-5,-6,10,11,gold);
   b(-4,-5,9,10,'#8a4b29');b(-2,-4,6,3,paper);b(-1,-3,4,1,copper);
   b(1,2,2,5,red);for(const j of [-3,0,3])b(-7,j,3,1,'#fff1bd');
   break;
 case 'photo':
   b(-7,-3,14,8,copper);b(-6,-4,12,8,gold);b(-6,-2,12,5,'#804326');
   b(-2,-6,5,2,paper);b(-5,-5,2,1,'#ef8c45');b(5,-3,1,1,ivory);
   b(-3,-2,7,5,ink);b(-2,-3,5,7,ink);b(-2,-1,5,3,glass);b(-1,-2,3,5,blue);b(-1,-2,2,2,ivory);
   break;
 case 'glass':
   b(-4,-1,8,2,muted);b(-1,-3,2,4,gold);
   for(const sign of [-1,1]){
     const a=4*sign;
     b(a-2,-5,4,10,'#b87c3f');b(a-2,-4,4,1,paper);b(a-3,-1,6,6,gold);
     b(a-2,0,4,4,'#173639');b(a-1,1,3,3,glass);b(a-2,0,2,2,blue)
   }
   break;
 case 'lines':
   for(let j=-3;j<5;j+=3){
     b(-5,j,2,2,gold);b(-2,j,8,2,paper)
   }
   break;
 case 'note':
   b(-5,-6,10,12,copper);b(-5,-6,9,11,paper);b(-2,-7,4,3,gold);
   for(let i=0;i<3;i++){b(-4,-3+i*3,2,1,olive);b(-1,-3+i*3,4-i,1,dark)}
   b(1,2,2,5,red);b(0,1,4,3,'#ef8350');break;
 case 'rifle':
   for(let i=0;i<12;i++)b(-6+i,4-Math.floor(i*.8),2,2,i<4?copper:i<8?gold:blue);
   b(-6,3,3,3,copper);b(-3,4,3,1,paper);b(0,-3,3,1,paper);b(-1,2,3,1,dark);break;
 case 'rounds':
   for(const a of [-4,0,4]){
     b(a,-5,1,2,'#ee8948');b(a-1,-3,3,7,copper);
     b(a-1,-1,3,5,gold);b(a-1,0,1,3,ivory);b(a-1,5,3,1,gold)
   }
   break;
 case 'aid':
   b(-6,-4,12,9,copper);b(-5,-5,10,10,paper);b(-1,-4,2,7,red);b(-3,-2,6,3,red);
   break;
 case 'album':
   b(-3,-6,9,9,muted);b(-6,-3,10,9,ivory);b(-5,-2,8,6,glass);
   b(1,-1,1,1,gold);b(-5,2,8,2,olive);b(-4,1,4,2,olive);
   break;
 case 'trail':
   b(-1,-7,2,13,copper);b(-5,-5,10,3,gold);b(5,-4,1,1,gold);
   b(-4,-1,8,3,mint);b(-5,0,1,1,mint);b(-4,5,9,1,olive);
   break
 }
}
function target(ui,id,x,y,w,h){ui.buttons.push({id,x,y,w,h})}
export function toolRow(p,game,ui){
 const {c,s}=game,{bevel,text,rect}=p,photo=c.lens?.photo;
 if(s.aiming||c.tutorial||c.work)ui.kit=false;
 const parts=[['menu','메뉴','lines'],['map','지도','map']];
 if(photo)parts.push(['Tab','사진첩','album']);
 else if(!s.aiming&&!c.tutorial){
   parts.push(['kit','도구','pack'],['KeyK','사진','photo']);
   if(Gear.rank(c,'glass'))parts.push(['KeyZ','쌍안경','glass'])
 }
 const x=944-66*parts.length;
 bevel(x,14,944-x,58,'#211813cb');rect(x+4,14,940-x,1,'#fbd495b8');
 for(const [i,[id,label,icon]] of parts.entries()){
   const cx=911-i*66,active=ui.kit&&id==='kit';
   if(active)bevel(cx-31,16,62,54,'#6f4226');
   if(i)rect(cx+32,21,1,44,'#d9a36365');
   glyph(p,icon,cx,32);
   text(label,cx,57,14,active?gold:ivory,'center',true,1);
   target(ui,id,cx-33,10,66,66)
 }
 if(!s.aiming&&!c.tutorial&&!ui.hide&&!c.fieldDone&&!c.tale.q.closed){
   // A short press on the actual assignment swaps navigation.
   if(!ui.kit&&!c.returning&&s.time>=s.findUntil&&(!ui.simple||s.track))target(ui,'KeyY',12,10,304,83)
 }
}

export function pocket(p,game,ui){
 const {c,s}=game,{text,bevel,rect,plaque}=p;
 const x=572,y=84,width=372;
 const supply=c.frontier.supply,raw=c.meals.stock.raw;
 const hurt=wounded(c),action=c.tale.guided?'사냥 안내':'메인 안내';
 const slots=[
   ['KeyL','이야기','journal'],['KeyN','의뢰','note'],['KeyJ','야영지','tent'],
   ['KeyI','배낭','pack'],['AltLeft','퀵 메뉴','berry'],['KeyG','굽기','fire',raw],
   ['KeyR','장전','rounds',s.ammo+'/5'],['KeyU',s.stowed?'총 들기':'총 내리기','rifle'],['Tab','사진첩','album'],
   ['KeyV','붕대','aid',supply.bandage,hurt],['KeyY',c.tale.q.closed?'안내':action,'trail'],['KeyX','본부 복귀','arrow']
 ];
 plaque(x,y,width,408,false,true);
 const region=Districts.at(c.hero.x,c.hero.y);
 text(region.name,x+21,y+26,18,gold,'left',true,1,174);
 text(localTime(c),x+width-72,y+26,16,ivory,'right');
 bevel(x+width-58,y+9,44,36,'#65432c');
 text('×',x+width-36,y+26,25,paper,'center',true);
 target(ui,'kit',x+width-66,y,65,52);
 rect(x+12,y+51,width-24,1,'#c39051aa');
 for(const [i,[id,name,key,count,urgent]] of slots.entries()){
    const a=x+14+i%3*116,b=y+59+Math.floor(i/3)*78;
    bevel(a,b,112,74,urgent?'#bf6038':'#996437');
    bevel(a+1,b+1,110,71,urgent?'#773823':'#473023');
    rect(a+5,b+1,102,1,urgent?'#f8b26b':'#d6a3638e');
    glyph(p,key,a+56,b+24,2.17);
    if(count!=null){
      const v=String(count),w=8*v.length+12;
      bevel(a+107-w,b+5,w,19,'#261716ed',2);
      text(v,a+107-w/2,b+15,12,gold,'center',true);
    }
    text(name,a+56,b+56,16,ivory,'center',true,1);
    target(ui,id,a-2,b-2,116,78)
 }
 text('바깥을 누르면 닫힙니다',x+width/2,y+384,14,muted,'center')
}
