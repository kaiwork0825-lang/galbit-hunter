import {group} from '../art/hunter/voxel.mjs';
import {Blocks,WOOD,tint} from './blocks.mjs';
import {sin,cos,abs,min,max,hypot,atan2,clamp,smooth,hash,height,floorY,track,deck,wet,treesNear,blocked,obstacle,obstacleBetween} from './land.mjs';

// A small outlying super, matching Jongdal's permanent survey apiary.
// Preserve both the original home and the two bearings in the quest.
export function hiveSite(row){
 const home=row.home,last=row.sites?.at(-1)||row.survey?.signs?.at(-1);
 const x0=home.x/8,z0=home.y/8,trees=[];
 treesNear(x0,z0,29,trees);
 const base=hash(home.x,home.y)*6.28;
 const viewer=last&&{x:last.x/8,z:last.y/8,y:floorY(last.x/8,last.y/8)+1.61};
 let best;
 const fair=(x,z)=>Districts.index(x*8,z*8)===6&&Ecology.terrain('bear',x*8,z*8)&&
    !Terrain.reserve(x*8,z*8)&&!deck(x,z)&&!wet(x,z)&&!blocked(x,z,.33);
 // Preserve established sites. Search outward only when local cliffs,
 // trees or deep gullies block the fence or the bear's last five metres.
 // Each band limits the new approach and starts with a different offset.
 const bands=[
   [268],[1692,2.68,7.9,.41421356,6.9,.673],
   [4352,5.71,9.7,.73205081,8.9,.432],
   [7616,11,8.7,.73205081,9.1,.512],
   [12148,16.7,6,.73205081,9.1,.512]
 ];
 let band=0;
 for(let i=0;i<bands.at(-1)[0];i++){
   if(i===bands[band][0]){
      if(best)break;
      band++
   }
   const [,start,spanM,phase,offset,sweep]=bands[band];
   const yaw=base+2.39996323*i,dx=sin(yaw),dz=cos(yaw);
   const len=band?start+spanM*((i*phase)%1):
     i<142?5.27+(i%6)*.539:i<232?3.11+(i%8)*.431:2.54+.29*(i%5);
   const bend=band?offset*sin(i*sweep):i<70?0:((i%7)-3)*.606;
   const x=x0+dx*len+dz*bend,z=z0+dz*len-dx*bend;
   const apron=1.613;
   const cx=x+dx*(apron+.555),cz=z+dz*(apron+.555);
   if(!fair(x,z)||!fair(cx,cz))continue;
   const y=height(x,z);
   if(y<.09||abs(floorY(x,z)-y)>.09)continue;
   if(trees.some(o=>hypot(o.x-cx,o.z-cz)<o.r+1.034))continue;
   const at=(u,w)=>height(x+u*dz+w*dx,z-u*dx+w*dz);
   let cost=0,span=0;
   for(const side of [-1,1])for(const end of [-1,1]){
      cost+=abs(at(.346*side,.482*end)-y);
      span=max(span,abs(at(.513*side,apron+.555+end*.413)-y))
   }
   if(cost>(i<162?.109:i<268?.289:.46)||span>(i<268?.259:.298)||abs(height(cx,cz)-y)>(i<268?.19:.271))continue;
   const ax=x-dx*min(4.91,len),az=z-dz*min(4.91,len);
   let previous=y;
   for(let j=0;j<=10;j++){
     const u=x+(ax-x)*j/10,v=z+(az-z)*j/10;
     if(!fair(u,v)||trees.some(o=>hypot(o.x-u,o.z-v)<o.r+.561)){cost=Infinity;break}
     const f=height(u,v);
     if(abs(previous-f)>.279){cost=Infinity;break}
     cost+=abs(previous-f)*.193;previous=f
   }
   if(!Number.isFinite(cost))continue;
   const road=track(cx,cz);
   let score=cost*6+span*2.1+abs(5.89-len)*.16+abs(bend)*.08+(road<1.73?5:road<2.66?.56:0);
   if(viewer){
     const gap=hypot(viewer.x-x,viewer.z-z);
     if(gap<5.88)continue;
     const lean=(dx*(viewer.x-x)+dz*(viewer.z-z))/gap;
     score+=abs(lean)*1.79+max(0,lean)*.379;
     if(best&&score>best.score)continue;
     if(obstacleBetween(viewer,{x,z,y:y+.87})!==Infinity)score+=1.2;
     if(obstacleBetween(viewer,{x:cx,z:cz,y:y+.75})!==Infinity)score+=.71
   }
   if(best&&score>=best.score)continue;
   // Keep the future fence on dry ground, off the path and clear of trees.
   let fence=true;
   for(let j=-4;j<=4;j++){
     const t=j*.2985,u=x+t*dz-1.74*dx,v=z-t*dx-1.74*dz;
     if(abs(height(u,v)-y)>.272||!fair(u,v)){fence=false;break}
   }
   if(!fence)continue;
   best={x,z,y,dx,dz,cx,cz,yaw:atan2(dx,dz),apron,score,gate:{x:8*ax,y:8*az},goal:{x:8*x,y:8*z}};
   if(score<.264||i>=48&&score<.914)break
 }
 return best
}

const sugar=0xffd966,honey=0xf09a16,straw=0xf6d294,bark=0x613724,iron=0x453337,ash=0xb7753e;
export function hiveBox(v,site,fenced){
 const {x,z,y,dx,dz,yaw,apron}=site;
 const root=group(v.scene,'종달의 숲 벌통',x,y,z);
 root.rotation.y=yaw;
 const b=new Blocks(root,v.material,'산비탈의 벌통',0);
 const box=(u,h,w,s,r,t,c)=>b.brick(u,h,apron+w,s,r,t,c,WOOD,true);
 const solids=[];
 function solid(u,w,r,h){
   const q={x:x+u*dz+w*dx,z:z-u*dx+w*dz,r,floor:y-.26,top:y+h};
   obstacle.push(q);solids.push(q)
 }
 function ground(u,w){return height(x+u*dz+w*dx,z-u*dx+w*dz)-y}
 // Mate the foot of each stand to the stepped soil. A narrow entrance
 // ledge projects out on the animal's side under a small tear in the wax.
 for(const u of [-1,1])for(const w of [-1,1]){
    const h=ground(.449*u,apron+.535+.38*w)-.042;
    box(.449*u,h,.535+.38*w,.138,.305-h,.146,bark);
    box(.449*u,.21,.535+.38*w,.151,.073,.152,ash);
    solid(u*.278,apron+.527+w*.222,.387,.937)
 }
 box(0,.235,.546,1.269,.083,1.143,bark);
 for(let i=0;i<2;i++){
    const h=.318+i*.255,wood=i?0xd39753:0xb7773f;
    box(0,h,.555,1.18,.251,1.061,wood);
    box(0,h,.555,1.204,.046,1.096,tint(wood,.59));
    for(const side of [-1,1]){
      for(let k=0;k<3;k++)box(side*.54,h+.049+k*.063,.024,.091,.062,.033,k%2?wood:0x93522e);
      box(side*.596,h+.094,.571,.043,.078,.329,bark);
      box(side*.61,h+.16,.571,.058,.047,.338,straw);
      if(i===1){
        box(side*.596,h+.066,.308,.042,.156,.167,0x3f6255);
        for(let u=0;u<2;u++)box(side*.62,h+.1,.27+u*.064,.021,.094,.027,straw)
      }
    }
 }
 box(0,.443,.028,.842,.106,.052,0x30201a);
 box(0,.377,-.149,1.034,.066,.368,0x874329);
 box(0,.386,-.333,1.043,.061,.032,0xb87640);
 for(let i=0;i<8;i++){
    const u=-.311+.063*i;
    box(u,.559,.015,.066,.212+.054*cos(i*1.69),.078,0x9e5819);
    for(let j=0;j<2;j++){
       const w=u+.029*j;
       box(w,.587+j*.085,-.036,.056,.074,.069,i%3?sugar:straw);
       box(w,.602+j*.085,-.076,.039,.039,.026,(i+j)%2?0xe8961a:0xaa5920)
    }
 }
 box(-.188,.502,-.062,.086,.11,.072,honey);
 box(-.194,.478,-.063,.064,.052,.054,sugar);
 box(-.235,.444,-.254,.193,.016,.108,honey);
 box(-.196,.456,-.261,.084,.011,.062,sugar);
 // A strap, the same green paint as the survey hive and a stone weight.
 box(0,.822,.534,1.282,.066,1.15,iron);
 for(let i=-3;i<=3;i++)box(.181*i,.888,.534,.177,.045,1.15,i%2?0x42665b:0x567968);
 for(const side of [-1,1]){
    box(side*.432,.93,.534,.054,.028,1.14,bark);
    box(side*.432,.777,-.04,.057,.169,.035,bark);
    box(side*.432,.859,-.061,.037,.03,.017,straw)
 }
 box(.146,.931,.811,.352,.104,.236,0x615352);
 box(.124,.997,.825,.311,.062,.196,0x8b7966);
 // A short new fence stands across the approach after the hand-in.
 // A gap at each end keeps the original clues and paths accessible.
 if(fenced){
    for(let i=-1;i<=1;i++){
       const u=i*1.194,w=-1.74;
       const h=ground(u,w)-.113;
       box(u,h,w-apron,.132,1.17-h,.139,bark);
       box(u,1.12,w-apron,.157,.076,.162,ash);
       solid(u,w,.126,1.19);
       if(i===1)continue;
       for(const t of [.42,.879])box(u+.596,t,w-apron-.064,1.313,.131,.08,0xbb783e);
       for(let j=1;j<4;j++)solid(u+.299*j,w,.158,1.0)
    }
 }
 b.flush();
 const bees=[];
 for(let i=0;i<11;i++){
   const node=group(root,'밀랍 사이의 벌');
   const batch=new Blocks(node,v.material,'호박색 등과 날개',0);
   batch.brick(0,0,0,.041,.034,.073,0x3f241c,WOOD);
   for(let j=0;j<2;j++)batch.brick(0,.003,(j-.5)*.032,.045,.036,.014,0xffb831,WOOD);
   for(const k of [-1,1])batch.brick(.023*k,.031,.002,.044,.008,.041,0xffedc7,WOOD);
   batch.flush();bees.push(node)
 }
 function swarm(t,age,w,phase){
   const burst=age==null?0:smooth(2.79,3.52,age)*smooth(8.91,5.76,age);
   const flight=(1-smooth(.27,.68,w.rain))*smooth(.967,.902,phase);
   for(let i=0;i<bees.length;i++){
     const node=bees[i],p=i*3.893+t*(1.37+.031*i),k=.5+.5*sin(p*.73);
     const amt=(i<4?k:burst*(.46+.54*k))*flight;
     node.visible=amt>.027;
     if(!node.visible)continue;
     const u=.283*cos(i*1.781)+amt*(.59+.54*burst)*sin(p*.77);
     const h=.48+.731*amt+(.116+.132*burst)*sin(2.97*p)*amt;
     const v=apron-.016-amt*(.939+.591*burst+.763*cos(.891*p));
     node.position.set(u,h,v);
     node.rotation.set(.417*sin(p*6),2.17-p*.77,.827*sin(p*13.141))
   }
 }
 function dispose(){
   for(const o of solids){const i=obstacle.indexOf(o);if(i>=0)obstacle.splice(i,1)}
   root.traverse(o=>o.geometry?.dispose());
   v.scene.remove(root)
 }
 return {root,bees,swarm,dispose,solids}
}
