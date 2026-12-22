import {V} from '../art/hunter/voxel.mjs';
import {inSight} from './field-sight.mjs';
import {printLength} from './print-size.mjs';
import {gold,paper} from './paint.mjs';

// A paper impression is drawn with the same species cut and metre
// scale as a snow track. Only the photograph owns the measurements.
function record(a,c){
 const length=printLength(a.kind,a.scale);
 if(!length||!Number.isFinite(a.mass)||a.mass<=0)return;
 const metres=Math.hypot(a.x-c.hero.x,a.y-c.hero.y)/8;
 return {
   tag:c.runSeed+'/'+(a.uid??a.id),kg:a.mass,foot:Math.round(length*1000),
   distance:Math.round(metres*10)/10,sex:a.sex,young:!!a.young
 }
}

export function animalPlate(v,c,animals,picture){
 // Keep a centred animal ahead of any other caller. When a bear is
 // upright, the viewfinder cross can fall into the gap below its chest.
 const actor=(picture.kind&&c.hover?.alive)?c.hover:null;
 let subject=actor,closest=.69;
 const point=V();
 for(const d of animals.risks){
   const a=d.a;
   if(actor&&actor!==a||a.pursuit?.stage!=='challenge'||!a.alive||!d.rig.visible||
     a.kind!=='bear'&&a.kind!=='wolf')continue;
   const muzzle=d.mouth.getWorldPosition(V());
   if(!inSight(c,v,muzzle,point,.916,31))continue;
   const offset=Math.hypot(point.x,.73*point.y);
   if(!actor&&(offset>=closest||picture.kind))continue;
   closest=offset;subject=a;
   const echo=MarshAudio.heardChallenge(a);
   picture={kind:a.kind,label:Quests.title(c,a),echo,
     action:echo?(a.kind==='bear'?'bearRoar':'wolfThreat'):undefined}
 }
 if(!subject)return picture;
 return {...picture,study:record(subject,c)}
}

function valid(p){
 const s=p.study;
 return !!p.animal&&printLength(p.animal,1)>0&&s&&typeof s.tag==='string'&&
   Number.isFinite(s.kg)&&s.kg>0&&Number.isInteger(s.foot)&&s.foot>0&&s.foot<380&&
   Number.isFinite(s.distance)&&s.distance>=0
}

function weight(p){
 const kg=p.study.kg;
 return (kg>=10?Math.round(kg):kg>=1?kg.toFixed(1):kg.toFixed(2))+' kg'
}
export function details(p){
 if(!valid(p))return;
 const q=p.study;
 return {distance:q.distance.toFixed(1)+' m',mass:'약 '+weight(p)}
}

export function alternatives(frames,at){
 const p=frames[at]?.photo;
 if(!p||!valid(p))return [];
 const other=[],again=[];
 for(let i=0;i<frames.length;i++){
   const f=frames[i].photo;
   if(i===at||f.animal!==p.animal||!valid(f))continue;
   (f.study.tag===p.study.tag?again:other).push(i)
 }
 return other.concat(again)
}

const coffee='#442f23',umber='#805933',sand='#f2e0bc',ochre='#cd9850';
const print=[coffee,'#6d4d32','#674325','#332119'];
export function plates(p,frames,index,choices,at,voice,notice,touch,tools){
 const {g,text,rect,diamond}=p,{button,picture}=tools;
 const other=choices[at],left=frames[index].photo,right=frames[other].photo;
 function show(x,i,side){
   const a=frames[i].photo,q=a.study,f=details(a),w=391;
   rect(x+4,100,w,324,'#201311');rect(x,96,w,324,sand);
   picture(i,x+8,104,375,211);
   for(const px of [x,x+w])for(let j=0;j<17;j++)
     rect(px,96+j,(px===x?1:-1)*(17-j),1,ochre);
   const kind=a.animal;
   // Ten centimetres on paper use exactly nineteen display pixels
   // regardless of lens magnification or the actual shooting distance.
   const center=x+47,n=Math.round(q.foot*.19);
   for(let j=0;j<4;j++)rect(x+11,331+j*19,74,1,'#dac197');
   Footprints.draw(g,{kind,x:center,y:357,dx:0,dy:-1},n,print);
   rect(center-9,395,19,2,umber);
   for(const u of [-9,9])rect(center+u,392,1,5,umber);
   text('10 cm',center,407,11,umber,'center');
   rect(x+91,327,1,80,'#bd9b6c');
   text(a.title,x+106,342,18,coffee,'left',true,0,a.echo?147:269);
   if(a.echo)button(side?'play2':'play1',x+260,323,121,
      (touch?'':side?'T  ':'R  ')+(voice===a?'멈추기':'소리 듣기'),voice===a);
   const who=[q.young?'어린 개체':'',q.sex==='암컷'||q.sex==='수컷'?q.sex:'',f.mass].filter(Boolean).join(' · ');
   text(who,x+106,374,14,coffee,'left',true,0,176);
   text(f.distance+'  ×'+a.zoom,x+w-13,374,13,umber,'right');
   text(a.place+'   '+a.day+'일차  '+a.clock,x+106,398,13,umber,'left',false,0,274)
 }
 show(72,index,0);show(496,other,1);
 rect(478,114,2,287,'#372318');diamond(479,260,4,ochre);
 rect(72,440,814,1,'#846044');
 if(choices.length>1){
   button('prev',71,460,49,'‹');button('next',834,460,49,'›')
 }
 const cue=left.study.tag===right.study.tag?'같은 개체':'다른 개체';
 const step=choices.length>1?'    '+(at+1)+' / '+choices.length:'';
 const help=choices.length>1?(touch?'화살표로 오른쪽 사진 바꾸기':'← →  오른쪽 사진 바꾸기'):'두 발자국은 같은 축척입니다';
 text(notice||cue+step+'     ·     '+help,480,478,15,notice?gold:paper,'center',false,0,680)
}
