import {barkStamp} from './tree-study.mjs';
import {V} from '../art/hunter/voxel.mjs';
import {atan2,height,hypot,max,min,obstacleBetween,round,smooth} from './land.mjs';
import {bearing} from './bearings.mjs';
import {gold,paper,mint} from './paint.mjs';

// All of these details can be checked against the print in front of you.
// No lookup of a living animal, its destination, or the current quarry.
const shapes={
 deer:'앞쪽이 뾰족하고 뒤는 둥근 굽 두 쪽이다.',
 waterdeer:'가느다란 굽 두 쪽이 바싹 붙어 있다.',
 reindeer:'둥근 굽 뒤에 작은 초승달이 둘 보인다.',
 ibex:'굽 앞이 좁고 뒤에 짧은 선이 두 개 남았다.',
 mouflon:'길쭉한 두 굽의 안쪽 선이 거의 나란하다.',
 moose:'굽이 크고 그 뒤에 네모난 자국이 남았다.',
 boar:'덧발굽 두 점이 양옆으로 벌어져 있다.',
 buffalo:'양옆이 둥글고 넓다. 큼직한 굽 자국이다.',
 fox:'가운데 두 발가락이 길고 끝에 발톱이 보인다.',
 wolf:'발바닥 앞에 빈틈을 두고 네 발톱이 찍혔다.',
 tiger:'볼록한 발바닥에 발가락 넷. 발톱은 없다.',
 moon:'오른쪽 앞발에 발가락이 셋만 찍혔다.',
 leopard:'가운데 발가락 둘의 길이가 조금 다르다.',
 lynx:'발바닥이 넓고 동그란 발가락이 넷이다.',
 badger:'다섯 발가락 앞에 긴 발톱이 찍혔다.',
 raccoon:'양옆의 발가락이 바깥으로 비껴 있다.',
 bear:'넓은 발바닥 위로 다섯 발가락이 줄지었다.',
 otter:'짧은 발가락 다섯이 부채처럼 벌어졌다.',
 beaver:'물갈퀴 끝에 길게 뻗은 발가락이 보인다.',
 croc:'발가락 사이가 넓고 끝이 뾰족하다.',
 rabbit:'긴 뒷발이 앞발을 지나 앞으로 나갔다.',
 snowhare:'커다란 뒷발 둘이 앞발보다 멀리 닿았다.',
 squirrel:'작은 발에 가느다란 발가락이 다섯이다.',
 crane:'길게 뻗은 세 발가락. 사이가 비어 있다.',
 pheasant:'세 갈래 끝에 짧은 뒷발가락이 찍혔다.',
 duck:'가운데 발가락이 물갈퀴 밖으로 나왔다.',
 swan:'넓은 물갈퀴 끝이 세 갈래로 갈라졌다.'
};

export function stepReader(v,game,marks,wear){
 const {c,s}=game,dir=V(),target=V();
 let held,since=0,last=-1;
 function nearest(){
   const eye=v.eye.position;
   v.eye.getWorldDirection(dir);
   let found,best=1;
   const digs=game.digs,rubs=game.rubs;
   // Bark may be at the height of a crouching observer's eyes. Read
   // only the exposed side, keeping the toe reader tilted downwards.
   // On an uphill step the toes can be just below a crouched eye.
   const floor=dir.y<-.065&&s.pitch<-.075,base=marks.length+digs.length;
   for(let i=base+rubs.length-1;i>=(floor?0:base);i--){
     const bark=i>=base;
     const m=bark?rubs[i-base]:i>=marks.length?digs[i-marks.length]:marks[i],x=m.x-eye.x,z=m.z-eye.z;
     if(bark&&(x*m.ux+z*m.uz<.057||m.tree.hidden))continue;
     if(x*x+z*z>3.18**2||(m.surface?m.wear:wear[m.snow?0:1]-m.born)>.739)continue;
     if(m.surface&&s.time-m.when<.68)continue;
     const y=(bark?m.y:height(m.x,m.z)+.018)-eye.y;
     const along=x*dir.x+y*dir.y+z*dir.z;
     if(along<=0||!bark&&y>-.05)continue;
     const radius=(bark?.131+.303*(m.hi-m.lo):.075+.58*m.len)+.057*along;
     const delta=hypot(x-dir.x*along,y-dir.y*along,z-dir.z*along)/radius;
     // A glance around the edge shouldn't flicker between neighbouring toes.
     const score=delta*(held===m ? .76 : 1)*(!bark&&dir.y>-.236?1.66:1);
     if(score>=best)continue;
     target.set(m.x,y+eye.y,m.z);
     if(obstacleBetween(eye,target)<hypot(x,z)-.012)continue;
     best=score;found=m
   }
   return found
 }
 return allowed=>{
   const m=allowed&&(game.rubs.length||(marks.length||game.digs.length)&&s.pitch<-.075)&&!c.hero.moving&&s.walk<.25&&nearest();
   if(!m||m!==held||last>s.time||s.time-last>.325){held=m;since=s.time}
   last=s.time;
   if(!m)return;
   const look=s.time-since,tracking=c.tracking;
   const fade=tracking?smooth(.28,.61,look):smooth(.73,1.09,look);
   if(!fade)return;
   if(!tracking)return {fade,dig:!!m.surface,bark:m.surface==='bark'};
   const age=s.time-m.when,old=(m.surface?m.wear:wear[m.snow?0:1]-m.born)>.42;
   const when=old?(m.snow?'눈에 덮이는 중':'흐려지는 중'):age<14?'방금 전':age<58?'조금 전':'한참 전';
   const key=m.kind==='moon'?'tiger':m.kind;
   const name=c.species[key].name;
   if(m.surface==='bark')return {fade,m,name,when,where:'뿔을 비빈 자리',line:'허리 높이에서 껍질이 넓게 벗겨졌다.'};
   const where=bearing(atan2(m.dx||0,-m.dz||0))+'쪽';
   if(m.surface)return {fade,m,name,when,where:'먹이 찾은 자리',line:m.boar?'코로 흙을 넓게 들춰 옆으로 밀었다.':'앞발로 긁은 골이 뒤로 길게 나 있다.'};
   return {fade,m,name,when,where,line:shapes[m.kind]}
 }
}

export function readStep(p,record,mobile,context){
 const {g,bevel,rect,text,key}=p;
 const {fade,m,name,when,where,line}=record;
 g.save();
 g.globalAlpha*=fade;
 if(!m){
   const y=context?372:mobile?391:471;
   bevel(400,y,160,31,'#1c1511ce',5);
   const label=record.bark?'나무 자국 읽기':record.dig?'파헤친 흙 읽기':'발자국 읽기';
   if(mobile)text('추적  ·  '+label,480,y+16,14,paper,'center',false,1);
   else{key('Q',425,y+16);text(label,450,y+16,14,paper,'left',false,1)}
 }else{
   g.font='14px Galmuri,monospace';
   const w=min(mobile?356:387,max(321,round(g.measureText(line).width)+83));
   const x=round(480-w*.5),y=context?mobile?345:369:mobile?370:451;
   bevel(x-1,y,w+2,66,'#1b1210d4',6);
   bevel(x,y,w,63,'#2e201be9',5);
   rect(x+7,y,w-14,1,'#b68555');
   bevel(x+8,y+7,49,49,'#a36636',3);bevel(x+9,y+8,47,46,'#e4bd82',3);
   rect(x+12,y+9,38,1,'#ffe5ac');
   if(m.surface==='bark'&&m.copied)barkStamp(g,m,x+32,y+30);
   else Trails.imprint(g,m.kind,x+32,y+31,40);
   text(name+'  ·  '+where,x+69,y+19,15,gold,'left',false,1,w-165);
   text(when,x+w-13,y+19,13,mint,'right',false,1,87);
   const bark=m.surface==='bark'&&m.copied;
   text(bark?'약 '+round(m.copied.high/5)*5+' cm 높이  ·  수첩에 옮겼다.':line,x+69,y+43,14,paper,'left',false,1,w-80)
 }
 g.restore()
}
