import {group} from '../art/hunter/voxel.mjs';
import {sin,cos,PI,smooth} from './land.mjs';
import {glove} from './wool-glove.mjs';
import {riverPaper} from './river-ink.mjs';

// The crease is a hinge. The left hand braces the fold, the right
// glove follows the free edge and never crosses the binding.
export function keepsake(ctx,q,final){
 const [one,two,cover,paint]=riverPaper(q,final);
 const node=group(ctx.stage,'여울강에서 접은 쪽지');
 const left=group(node,'경주 그림'),right=group(node,'도윤의 농담');
 const width=.283,height=.284;
 let drawing,previous=0;
 for(const side of [-1,1]){
    const parent=side<0?left:right;
    const {box,finish}=ctx.brush(parent,'접힌 종이');
    box(side*width/2,-height/2,-.002,width,height,.004,0xd09b5c);
    box(side*width/2,-.145,-.002,width-.004,.003,.004,0x8c5533);
    finish();
    const face=ctx.paper(parent,side<0?one:two,side<0?'버들잎 세 장':'진 사람이 커피 사기',
      side*width/2,0,.002,width-.001,height-.001);
    if(side<0)drawing=face.material.map
 }
 ctx.paper(right,cover,'접힌 바깥면',width/2,0,-.005,width-.001,height-.001).rotation.y=PI;
 const steady=glove(ctx,left,-1),open=glove(ctx,node,1);
 steady(-width-.004,-.091,.002,1,-.102,.613);
 return {node,w:.554,h:.293,yaw:0,pitch:-.039,update(t,still){
    const frame=Math.max(0,Math.floor((t-1.18)*12));
    if(!still&&frame!==previous){previous=frame;paint(frame/12);drawing.needsUpdate=true}
    const q=smooth(.384,1.226,t),r=smooth(.964,1.341,t)*smooth(1.827,1.37,t);
    const tilt=(1-q)*(-PI+.124)-.093+.047*r+.012*sin(t*1.18);
    left.rotation.y=.049;
    right.rotation.y=tilt;
    node.position.x=.108*(1-q);
    const height=-.098-.051*sin(PI*q);
    open(width*cos(tilt)+.004,height,-.001-width*sin(tilt),smooth(.358,.796,t),.35*(1-q)-.077,.618)
 }}
}
