import {smooth,round} from '../land.mjs';

const site={x:-1552,y:-2404,name:'구름재 관측함',relay:true};
const ink='#573b29',umber='#905328',red='#9f3924',teal='#27514e';

function type(g,text,x,y,px,fill=ink,align='center'){
 g.fillStyle=fill;g.textAlign=align;g.textBaseline='middle';g.font=MenuArt.font(px,'journal');g.fillText(text,x,y)
}
export function stamp(g,q,x,y){
 if(typeof q.seenAt!=='string')return;
 g.save();g.fillStyle='#2b2318de';g.fillRect(x,y,141,20);
 type(g,q.seenAt,x+70,y+11,14,'#ffdea3');g.restore()
}

function ticket(g,m,stamp,x,y,lake,small,t){
 const col=lake?teal:umber;
 const w=small?236:307,h=small?111:146;
 g.save();g.translate(round(x),round(y));
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 box(5,8,w,h,'#120d0a7d');
 box(0,0,w,h,lake?'#e5d6a7':'#efd097');
 box(4,4,w-8,2,col);box(4,h-7,w-8,2,col);
 for(let k=10;k<h-7;k+=12){
   box(4,k,3,4,'#583119b0');box(w-7,k,3,4,'#583119b0')
 }
 for(let k=12;k<w-12;k+=7)box(k,small?34:43,4,1,col);
 type(g,lake?'은달 호수    /    유림':'구름 폭포    /    나',w/2,small?20:25,small?15:19,col);
 const y0=small?55:72;
 type(g,stamp||'관찰 시각 미상',w/2,y0,small?21:26,ink);
 type(g,lake?'물 마시는 범 한 마리':'바위 아래 범 한 마리',w/2,small?87:115,small?14:18,col);
 if(t>0&&stamp){
   const a=round(smooth(0,.53,t)*(small?166:208));
   for(let i=0;i<a;i+=2)box(round((w-(small?166:208))*.5)+i,y0+(small?15:22)-round(Math.sin(i*.054)),2,2,red)
 }
 g.restore()
}

export function station(c){
 const open=t=>t.current?.id==='lake'&&t.q.read.includes('watch')&&!t.q.relayRead&&t.q.seenAt;
 const near=t=>open(t)&&Ecology.dist(c.hero,site)<27;
 // Both paths join at the box. Keep the detour available from the
 // waterfall and from Eungyeong's lodge until the hunter passes it.
 const point=t=>{
   if(!open(t)||c.hero.x>=site.x+33)return null;
   const lodge=Villagers.spot({zone:3,person:0});
   const west=Math.min(1,Math.max(0,(site.x-c.hero.x)/(site.x-lodge.x)));
   const dy=c.hero.y-site.y;
   return dy>-340&&dy<Math.max(340,west*(lodge.y-site.y)+148)?site:null
 };
 function detour(t){
   if(!point(t))return '';
   return near(t)?'선택 · 관측함에서 전보 읽기':
     '선택 · 관측함 '+Quests.bearing(c.hero,site)+' '+Roaming.metres(c.hero,site)+' m'
 }
 function summary(g,q,x,y){
   if(!q.seenAt)return false;
   g.save();g.fillStyle='#e1c28c';g.fillRect(x,y,342,76);
   g.fillStyle='#ab7e4d';g.fillRect(x+9,y+6,3,64);
   type(g,'구름 폭포    ·    '+q.seenAt,x+172,y+23,18,teal);
   type(g,'선택 · 산길 관측함에서 전보 읽기',x+172,y+52,16);
   g.restore();return true
 }
 function draw(g,m,d){
   const q=c.tale.q,id=m.node?.id,stamp=q.seenAt;
   if(!stamp)return;
   const {cut,word,rect}=d,t=m.time;
   if(id==='lake'&&!m.at&&!q.printRead){
     // Leave the surveyor's face and speech visible between the two slips.
     for(const i of [0,1]){
       const x=i?275:24;
       ticket(g,m,stamp,x,387+22*(1-smooth(i*.169,.58+i*.169,t)),i,true,t-.72-i*.49)
     }
     return
   }
   if(id!=='relay')return;
   const pair=m.at>0,e=smooth(0,.59,t);
   const text=(str,x,y,size=19,color='#ffe8c0')=>word(str,x,y,size,color,'center',2,'journal');
   if(!pair){
      const open=smooth(2.056,2.53,t);
      cut(33,26,236,41,'#241a16ed',4);
      text('구름재 관측함',151,47,18,'#ffd079');
      if(open<1){
        g.save();g.globalAlpha*=1-open;
        cut(590,209,303,75,'#1c1714e0',4);
        text('달물 연구소',741,232,19,'#ffdb96');
        text('전보를 받는 중',741,260,17);
        g.restore()
      }
      if(open>0){
        g.save();g.globalAlpha*=open;
        ticket(g,m,stamp,574,157+53*(1-open),1,false,t-2.631);
        cut(607,325,242,41,'#2d2018e2',4);
        text('잠깐. 이 시각은…',728,346,18);g.restore()
      }
   }else{
     rect(0,0,960,540,'rgba(12,16,16,'+(.29+.52*e)+')');
     text('구름재 관측함',480,83,24,'#ffd079');
     text('도윤의 수첩과 달물 연구소의 전보',480,118,17);
     g.save();g.globalAlpha*=e;
     ticket(g,m,stamp,169,167+157*(1-e),0,false,t-.644);
     g.restore();
     ticket(g,m,stamp,574-88*e,157+10*e,1,false,t-1.128);
     g.save();g.globalAlpha*=smooth(.454,.726,t);
     text('그 시각에 나는 폭포 앞에 서 있었다.',480,354,20);
     g.restore();
     if(t>.79)text('놈이 둘인가?',480,389,22,'#ffe08e')
   }
   const button=(x,y,w,id,text)=>{
     m.buttons.push({x,y,w,h:42,i:id});
     const hi=m.hot===id&&id>=0;
     cut(x-2,y-2,w+4,46,'#2a190f',6);
     cut(x,y,w,42,id<0?'#382817':hi?'#ffda8b':'#dcaf64',5);
     word(text,x+w/2,y+21,17,id<0?'#f7dbb1':'#382519','center',0,'journal')
   };
   const touch=c.pointer.touch;
   button(pair?341:589,432,278,0,(touch?'':'E    ')+(pair?'두 기록을 챙긴다':'내 기록 꺼내기')+'    ›');
   button(817,18,122,-1,touch?'닫기':'Esc    닫기')
 }
 return {near,point,site,detour,summary,draw}
}
