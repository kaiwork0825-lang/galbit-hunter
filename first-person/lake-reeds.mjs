import {group} from '../art/hunter/voxel.mjs';
import {Blocks,WOOD} from './blocks.mjs';
import {sin,cos,smooth} from './land.mjs';

// The first look across the north bay passes a cluster of reeds. Bend
// from the shallow root, then let the lighter tip keep moving. The wind
// opens a clear view before the ear can accumulate focus. No dependency
// on which tiger was assigned to this shore.
export function windward(v,c,m,root){
 const stem=group(root,'북쪽 물가의 갈대',1.233,-.139,1.319);
 const crown=group(stem,'여문 갈대 끝',0,.893,0);
 const b=new Blocks(stem,v.material,'갈대 잎',0),tips=new Blocks(crown,v.material,'갈대 이삭',0);
 const bar=(part,x,y,z,w,h,d,color)=>part.brick(x,y,z,w,h,d,color,WOOD,true);
 bar(b,0,0,0,.023,.912,.025,0x8f8037);
 bar(tips,0,-.011,0,.019,.58,.023,0xae9347);
 function leaf(part,x,y,z,dx,dy,dz,color,thick){
   for(let i=0;i<10;i++){
     const f=i/10;
     const w=(1.09-.74*f)*thick;
     bar(part,x+dx*f,y+dy*f-.086*f*f,z+dz*f,w,.017+dy/10,.021,color)
   }
 }
 leaf(b,0,.285,.017,-.343,.592,.139,0x676d29,.076);
 leaf(b,0,.573,.012,.266,.664,.13,0x9e8f36,.071);
 leaf(tips,0,.095,.035,-.227,.316,.115,0xb2933c,.069);
 // Broken strips of seed and a few light outer awns, kept large enough
 // to retain their colour in the field's downsampled pixel grid.
 for(let j=0;j<12;j++){
   const a=j*2.4,w=j%4===1?.052:.036;
   const h=.173-j*.006,x=.019*sin(a),z=.016*cos(a);
   const col=[0xa97e41,0xd2a358,0xe5c175,0xc49c59][j%4];
   bar(tips,x,.39+j*.018,z,w,h,w,col);
   bar(tips,x*1.6,.399+j*.018+h*.85,z*1.8,.023,.052,.027,0xe8c988)
 }
 const under=group(root,'갈대 아래 새 잎',1.233,-.13,1.319);
 const grass=new Blocks(under,v.material,'물가의 새 잎',0);
 for(let j=0;j<3;j++){
   const x=.172+.116*j;
   bar(grass,x,0,.197,.029,.613+.139*j,.022,0x817332);
   leaf(grass,x,.35+j*.085,.208,.217-j*.137,.451,.08,j===2?0x918136:0x6e7629,.079)
 }
 b.flush();tips.flush();grass.flush();
 let brushed=false;
 return t=>{
   const gust=smooth(.86,1.973,t),tip=smooth(.984,2.097,t),flutter=.122*sin((t-1.72)*6.48)*smooth(1.83,2.22,t)*smooth(3.13,2.051,t);
   stem.rotation.z=.418-.674*gust-.34*flutter+.027*sin(2.36*t+.61);
   stem.rotation.x=.028+.094*sin(t*1.566);
   crown.rotation.z=.129-.274*tip-.94*flutter+.048*cos(t*2.552);
   under.rotation.z=.191-.325*smooth(1.052,2.34,t)+.06*sin(3.6*t);
   if(t>=.913&&!brushed){
     brushed=true;
     if(t<1.86){
       const station=c.tale.mark(Storyline.chapters[4].steps[1],4);
       const x=station.x/8-.86,z=station.y/8+.776;
       MarshAudio.grove('reedBrush',x,z,.473,{x:x*8,y:z*8,ambient:true})
     }
   }
 }
}
