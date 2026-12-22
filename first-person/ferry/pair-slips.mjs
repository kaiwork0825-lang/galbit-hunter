import {group} from '../../art/hunter/voxel.mjs';
import {glove} from '../wool-glove.mjs';
import {smooth,sin,rng} from '../land.mjs';

// The reddish thread from Doyun's tent holds his older, slightly curled
// packet together. Both slips use the same physical tufts as the river.
export function oldSpecimen(ctx,root,material,tuft,side){
 const old=group(root,'도윤이 접어 둔 털 표본');
 const board=ctx.brush(old,'붉은 실로 기운 종이');
 const q=board.box;
 q(0,-.397,-.028,.292,.461,.022,0x874f27);
 q(.008,-.39,-.012,.279,.451,.017,0xbf8646);
 q(.004,-.379,-.004,.277,.439,.017,0xedc47a);
 q(.001,-.373,.005,.263,.418,.012,0xffdf9d);
 for(let j=0;j<6;j++){
   q(-.133,-.298+j*.057,.002,.033,.013,.019,0x98431f)
 }
 for(let i=0;i<2;i++){
   // Paired birds, chisel marks on the glove and the rifle.
   const x=.036+.055*i,y=-.349+.024*i;
   for(let j=-2;j<=2;j++)q(x+.011*j,y+.009*Math.abs(j),.025,.013,.013,.011,0x744124)
 }
 q(-.047,-.384,.02,.115,.07,.011,0xd7a65c);
 for(let j=0;j<7;j++)q(-.087+j*.013,-.364,.031,.007,.012+j%3*.006,.008,0x814422);
 q(-.004,-.07,.063,.213,.026,.012,0x8b3525);
 q(-.004,-.071,.077,.205,.011,.007,0xcd5532);
 q(-.086,-.073,.082,.038,.048,.018,0x97301c);
 q(-.086,-.068,.102,.021,.023,.014,0xffc064);
 board.finish();
 const fur=group(old,'수첩 속 오래된 털',-.044,.004,.042);
 tuft(fur,material,rng(421740));
 fur.rotation.z=.074;
 fur.scale.set(.777,.918,.164);
 old.visible=false;
 return {old,hold:glove(ctx,old,side)}
}

export function packet(ctx,root,material,tuft){
 const {old,hold:right}=oldSpecimen(ctx,root,material,tuft,1);
 return (m,u,v,z)=>{
    old.visible=!!m?.at;
    if(!old.visible)return;
    const lift=smooth(.05,.96,m.time);
    const together=smooth(.61,1.36,m.time);
    const lag=1-lift;
    old.position.set(u+.437+.189*lag-.109*together,v-.624*lag-.023+.017*together+.003*sin(m.time*3.5),z-.055+.042*lag);
    old.rotation.set(-.42*lag,-.24+.12*together,-.171*lag-.071+.042*together);
    right(.144,-.278,.01,1,.199,.879);
    if(!m.tied&&m.time>.286){m.tied=true;MarshAudio.play('mapFold',.27)}
    if(!m.both&&m.time>1.065){m.both=true;MarshAudio.play('glovePick',.15)}
 }
}
