import {T,group} from '../../art/hunter/voxel.mjs';
import {sin,cos,PI,smooth} from '../land.mjs';

// Keep both halves on the same graphite texture. Closing the field
// book rotates the pages and the scuffed cover about their shared hinge.
export function foldOver(ctx,node){
 const paper=node.getObjectByName('도윤의 그림 옆에');
 for(const o of node.children)if(o.isMesh)o.visible=false;
 const left=group(node,'도윤 쪽 · 뒤표지',0,0,.012);
 const right=group(node,'내 쪽 · 앞표지',0,0,.012);
 const tassel=node.getObjectByName('말려 둔 갈대 한 줄기');
 // Fold the narrow leather keeper first, then close the cover over it.
 // The leather bends at the outer seam.
 const edge=node.getObjectByName('마지막 장의 깃');
 const hinge=edge?group(right,'안으로 접히는 깃 덮개',.319,0,-.01):null;
 if(edge){
    hinge.add(edge);
    edge.position.sub(hinge.position).sub(right.position)
 }
 const thumb=node.getObjectByName('왼손 장갑');
 const size=.3135;
 for(const s of [-1,1]){
    const owner=s<0?left:right;
    const art=new T.PlaneGeometry(size,.282),uv=art.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*.5+(s>0?.5:0));
    const page=new T.Mesh(art,paper.material);page.position.set(s*size*.5,0,-.006);
    page.name=s>0?'내가 그린 반달귀':'도윤이 그린 앞발';
    owner.add(page);
    const {box,finish}=ctx.brush(owner,'닳은 모서리와 실밥');
    box(.167*s,-.156,-.031,.334,.31,.013,0x5c3024);
    box(.164*s,-.151,-.026,.328,.302,.009,0x985534);
    box(.161*s,-.145,-.018,.319,.29,.021,0xe9cf9a);
    for(let i=0;i<3;i++)box(.319*s,-.143,-.026+i*.006,.003,.286,.002,i===1?0xca914b:0xb57e45);
    if(s>0){
       box(.171,-.152,-.038,.329,.301,.009,0x9c4726);
       box(.174,-.146,-.042,.315,.29,.008,0x994a2e);
       box(.154,-.143,-.044,.249,.284,.006,0x8e4229);
       box(.02,-.15,-.048,.026,.3,.012,0x5b2924);
       box(.045,-.132,-.049,.006,.253,.007,0xb35f26);
       for(const sign of [-1,1]){
          box(.291,sign*.131-.017,-.049,.06,.037,.011,0x663222);
          box(.285,sign*.131-.003,-.052,.009,.01,.009,0xe1a045);
          for(let i=0;i<19;i++)box(.067+.0132*i,sign*.123,-.047,.009,.003,.006,0xf0b65b)
       }
       for(let i=0;i<18;i++)box(.303,-.106+i*.012,-.049,.003,.007,.007,0xefa052);
       box(.25,-.175,-.024,.021,.038,.006,0xa23827);
       // The owner's name, hand-stitched into a square of canvas.
       box(.166,.012,-.05,.159,.078,.01,0x5b3123);
       box(.166,.019,-.053,.152,.071,.006,0xd3a765);
       const stamp=[
          '1111110 0011100',
          '1000000 0100010',
          '1000000 0100010',
          '1000000 0011100',
          '1111110 0000000',
          '0000000 1111111',
          '0000000 0010100',
          '0001000 0010100',
          '0001000 0100000',
          '1111111 0100000',
          '0000000 0111110'
       ];
       for(const [row,line]of stamp.entries())for(let i=0;i<line.length;i++){
           if(line[i]==='1')box(.166+.00739*(7-i),.079-.00576*row,-.058,.00768,.00599,.005,0x6e3c26)
       }
       box(.165,-.089,-.049,.324,.013,.009,0x632623);
       box(.17,-.085,-.052,.31,.005,.007,0xc24a28)
    }
    finish()
 }
 const hand=group(node,'표지 위에 얹은 오른손');
 const palm=ctx.brush(hand,'손목을 돌려 왼손에 건네기');
 const b=palm.box;
 b(.005,-.064,0,.103,.093,.05,0x8d4b28);
 b(.01,-.051,.024,.083,.064,.015,0xb36332);
 b(.01,-.043,.033,.062,.038,.007,0xa75429);
 for(let i=0;i<4;i++){
    const len=[.062,.081,.073,.058][i],x=-.033+.025*i;
    b(x,.009,.006,.024,len,.038,i%2?0xb96130:0xb06138);
    b(x,len-.015,-.005,.023,.036,.042,0x914629);
    b(x,len+.009,-.022,.023,.02,.027,0x753820);
    b(x,.036,.027,.021,.004,.005,0x8d462b)
 }
 b(-.054,-.039,-.006,.043,.063,.043,0x804126);
 b(-.074,-.023,-.016,.027,.049,.032,0xaa5430);
 b(.005,-.088,.002,.119,.041,.081,0x4d3128);
 b(.005,-.083,.006,.127,.019,.084,0x976539);
 b(.031,-.089,.051,.022,.024,.014,0xe5ad55);
 const sleeve=ctx.brush(hand,'품 쪽으로 감긴 소매');
 for(let i=0;i<12;i++){
   const x=.011+i*.019,y=-.144-.045*i,z=.007+.027*i;
   sleeve.box(x,y,z,.144+i*.004,.087,.115, i<2?0xe4912c:i%4?0xc56124:0xaa5324);
   sleeve.box(x+.038,y+.019,z+.061,.029,.049,.016,0xe6892b)
 }
 const forearm=sleeve.finish();palm.finish();
 return t=>{
    const reach=smooth(.083,.633,t),turn=smooth(.599,1.653,t);
    const finish=smooth(1.302,1.983,t);
    const angle=turn*(PI-.024);
    right.rotation.y=-angle;
    if(edge){
       const flap=smooth(.268,.984,t);
       hinge.rotation.y=-(PI-.193)*flap;
       hinge.position.z=-.01+.015*flap;
       hinge.position.y=.036*flap;
       edge.scale.z=edge.scale.x*(1-.69*flap);
       right.position.z=.012+.019*turn
    }
    if(tassel)tassel.position.x=-.023*smooth(.565,.981,t);
    if(thumb)thumb.position.x=-.312-.027*smooth(.535,1.276,t);
    hand.visible=reach>.006;
    if(!hand.visible)return;
    const s=1-reach;
    hand.position.set(.358*cos(angle)+.164*s+.175*finish,
       -.081-.242*s+.041*sin(angle)-.016*finish,.369*sin(angle)+.034+.11*s+.051*finish);
    hand.rotation.set(.169*s+.091*sin(angle),.134*sin(angle),.68+.34*sin(angle)-.169*finish,'ZYX');
    forearm.rotation.z=-.35*sin(angle)-.121*finish;
    const grip=1-.07*turn;hand.scale.setScalar(grip)
 }
}
