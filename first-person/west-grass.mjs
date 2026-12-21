import {group} from '../art/hunter/voxel.mjs';
import {Blocks,WOOD,GRASS,CROWN,tint} from './blocks.mjs';
import {bed} from './earth-signs.mjs';
import {abs,cos,sin,PI,min,max,smooth,clamp,hash,blocked,deck,bank,obstacleBetween} from './land.mjs';

// The line runs away from the viewer and curls towards the river (west).
// A view may cross an inlet, but reeds only take root near a bank.
function layout(p){
 let best=probe(p,.41,0);
 for(const [f,s] of [[-.144,.369],[-.166,-.387],[-.677,0],[.82,-.494],[.82,.494]]){
    if(best.score>=8.7&&best.path[1].open)break;
    const other=probe(p,f,s);
    if(other.score>best.score)best=other
 }
 return best
}

function probe(p,f,s){
 const base=p.yaw,eye={x:p.x+f*sin(base)+s*cos(base),z:p.z-f*cos(base)+s*sin(base)};
 eye.y=max(p.y,bed(eye.x,eye.z))+.984;
 let best=-Infinity,chosen;
 for(const turn of [-1,1]){
  for(const [delta,start] of [[.661,3.489],[.552,3.933],[.722,3.172],[.491,2.817],[.583,2.317]]){
    const dir=base+turn*delta;
    const toward=dir-turn*.864;
    const path=[];
    let score=(hash(271*p.x+turn*76,373*p.z+start*65)-.5)*2;
    for(let i=0;i<10;i++){
       const d=i*.358,slip=.094*sin(d*2.15);
       const x=eye.x+start*sin(dir)+d*sin(toward)+slip*cos(toward);
       const z=eye.z-start*cos(dir)-d*cos(toward)+slip*sin(toward);
       const y=bed(x,z),wet=bank(x,z)<.12;
       const ok=!deck(x,z)&&bank(x,z)>-1.76&&!blocked(x,z,.21);
       const open=ok&&obstacleBetween(eye,{x,y:y+1.072,z})===Infinity;
       score+=open?1.5:ok?-.4:-2;
       if(!open&&i<3)score-=1.27;
       score-=.41*abs(y-p.y);
       path.push({x,y,z,wet,i,ok,open})
    }
    score-=abs(start-3.48)*.71;
    if(score>best){
       best=score;chosen={eye,base,turn,dir,delta,toward,path,score}
    }
  }
 }
 return chosen
}

function plume(b,x,y,z,h,a,w,r,c){
 const dx=cos(a)*.092,dz=sin(a)*.092;
 // Both the reed and the three tuft segments share the same wind.
 const reed=tint(c,.887),hair=r()<.37?0xe5c685:0xc89c56;
 b.blade(x,y,z,w,h,a,dx,dz,reed,.043,CROWN,.69);
 b.blade(x,y,z,w,h,a+PI*.5,dx,dz,c,.043,CROWN,.69);
 for(let i=0;i<4;i++){
    const f=[.558,1,.72,.395][i],k=i*.035;
    b.brick(x+dx*(1+i*.119),y+h-.011+k,z+dz*(1+i*.119),.049*f,.042,.046*f,tint(hair,.83+.084*i),CROWN,true,.043)
 }
}

function clump(root,b,p,r,dir,side){
 const shift=side*(.134+.144*r());
 const x=p.x+cos(dir)*shift,z=p.z+sin(dir)*shift;
 const y=bed(x,z);
 if(deck(x,z)||bank(x,z)<-2||blocked(x,z,.113))return;
 const node=group(root,'갈라지는 새풀',x,y-.037,z);
 const layer=new Blocks(node,b.material,'물가의 이삭',0);
 const height=(.778+.36*r())+(p.wet?.316:0);
 for(let i=0;i<14;i++){
    const a=2*PI*r(),radius=.205*r(),u=radius*cos(a),v=radius*sin(a);
    const rise=bed(x+u,z+v)-y;
    if(abs(rise)>.24)continue;
    const h=height*(.387+.613*r()),base=rise-.036;
    const dist=(.145+.245*r())*(1.48-h*.54),width=.045+.043*r();
    const colour=tint([0x879233,0x7f852b,0x9d9433,0xb9a13e,0x9caa44][i%5],.82+.26*r());
    const dx=dist*cos(a),dz=dist*sin(a);
    const tilt=a+1.425;
    layer.blade(u,base,v,width,.673*h,tilt,dx*.287,dz*.287,colour,.034,GRASS,.713);
    layer.blade(u+dx*.287,base+.673*h,v+dz*.287,width*.713,.327*h,tilt,dx*.713,dz*.713,tint(colour,1.17),.073,GRASS,.067,.034);
    if(i%5===0)plume(layer,u,base,v,height*(.756+.489*r()),a,.018,r,colour)
 }
 layer.flush();
 return {i:p.i,node,side,phase:r()*PI*2,k:.83+.18*r()}
}

function grassMotion(node,side,phase,k,dir,time,age,hint){
 const t=max(0,age);
 const wave=smooth(0,.231,t)*smooth(1.422,.457,t);
 const spring=t<.544?0:.478*sin((t-.544)*12.73)*Math.exp(-2.71*(t-.544));
 const n=side*k*(wave-spring+.451*hint);
 const lean=.36*wave-.093*spring;
 const wind=.033*sin(1.57*time+phase)+.019*sin(3.142*time+phase*.677);
 node.rotation.set(n*sin(dir)-lean*cos(dir)+wind,0,-n*cos(dir)-lean*sin(dir)+.72*wind)
}

export function westGrass(b,p,r){
 const site=layout(p),{toward,path,eye}=site;
 const root=group(b.node,'진흙길 서쪽 새풀밭');
 const stalks=[];
 for(const section of path){
    if(!section.ok)continue;
    for(const side of [-1,1]){
       const blade=clump(root,b,section,r,toward,side);
       if(blade)stalks.push(blade)
    }
 }
 // Don't reserve an extra obstacle, change any real animal, or place
 // a plant on a bridge. The trace can be followed on foot afterwards.
 const available=path.some(o=>o.open&&o.i<4)&&stalks.length>=9;
 const first=path.find(o=>o.open)||path[0];
 site.focus=first;
 site.count=stalks.length;
 if(__DEBUG__)root.userData.plan=site;
 const dust=[];
 const voice=path.map(p=>({x:p.x*8,y:p.z*8}));
 function scatter(){
   if(dust.length)return;
   for(let i=0;i<16;i++){
     const n=group(root,'떨어지는 풀씨');
     const seed=new Blocks(n,b.material,'씨앗',0);
     seed.brick(0,0,0,.024,.041,.016,i%3?0xefd08b:0x9d8d37,WOOD,true);
     seed.flush();dust.push({n,up:r(),angle:r()*6.283,i:(i*7)%10})
   }
 }
 const sound=(name,i,gain)=>MarshAudio.grove(name,path[i].x,path[i].z,gain,voice[i]);
 function frame(s,time){
    const m=s.tale.modal,look=m?.west;
    const near=(s.hero.x/8-eye.x)**2+(s.hero.y/8-eye.z)**2<32*32;
    root.visible=!!look||near;
    if(!root.visible)return;
    const t=look?m.time-look.since:0,age=t-(look?.passed??1e3);
    const pulse=look?.hint??-10;
    const u=t-pulse;
    for(const a of stalks){
       const at=age-a.i*.194-.076*(a.side+1)*.5;
       const hint=a.i<3&&u>=0&&u<1?sin(PI*u)**2*(1-a.i*.24):0;
       grassMotion(a.node,a.side,a.phase,a.k,toward,time,at,hint)
    }
    if(look&&age>0&&age<4)scatter();
    for(const a of dust){
       const {n,up,angle,i}=a;
       const d=age-i*.194-.29;
       const p=path[i],k=clamp(d/(.84+up*.59));
       n.visible=p.ok&&k>0&&k<1;
       if(!n.visible)continue;
       const drift=(.34+.66*up)*k;
       n.position.set(p.x+drift*cos(angle)+k*.329,p.y+(.91+.32*up)*(1-k*k)+.32*sin(k*PI),p.z+drift*sin(angle));
       n.rotation.set(4*angle+9*k,3*k+angle,4*angle-9*k);n.scale.setScalar(smooth(1,.772,k))
    }
    if(!look){
       if(available&&m?.node?.id==='first'&&m.at===1&&!m.unfolded&&!m.rustled&&m.time>.563){
          m.rustled=true;sound('bramble',first.i,1.068)
       }
       return
    }
    if(look.passed===undefined&&t>.804&&u>3.863){
       const i=first.i;
       sound('reedBrush',i,1.24);
       look.hint=t
    }
    if(age<0)return;
    const before=look.last??-.01;
    look.last=age;
    if(age-before>.56)return;
    const struck=at=>before<at&&age>=at;
    if(struck(.074))sound(first.wet?'squelch':'wetPad',first.i,1.227);
    if(struck(.454))sound('bramble',2,.893);
    if(struck(.712))sound(path[3].wet?'squelch':'pad',3,.747);
    if(struck(1.094))sound('reedBrush',4,1.151);
    if(struck(1.361))sound(path[6].wet?'squelch':'pad',6,.615);
    if(struck(1.968))sound(path[9].wet?'shallows':'pad',9,.523)
 }
 return {site,available,frame}
}
