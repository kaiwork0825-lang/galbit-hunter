import {group} from '../art/hunter/voxel.mjs';
import {pressedReed} from './dry-reed.mjs';
import {sin,cos,smooth,PI} from './land.mjs';

// The drawing, the hole from the previous chapter and the botanical
// specimen all use the same 756 by 340 spread, including replay.
export function winterInk(g,q){
 const seen=q.winterWindow;
 if(!['single','pair','moon'].includes(seen))return;
 g.save();
 const b=(x,y,w,h,colour)=>{g.fillStyle=colour;g.fillRect(x,y,w,h)};
 const line='#6a4431';
 if(seen==='moon'){
    for(let j=0;j<2;j++)for(let i=0;i<4;i++){
       const x=149+i*16,y=257+j*17+(i%2)*4-j*i;
       b(x-3,y,9,2,line);b(x+4,y-3,2,8,line);
       b(x+5,y-4,2,2,line);b(x+5,y+4,2,2,line)
    }
 }else{
    // A hunter's thumb-sized colour sketch. Leave the second space
    // blank if only one visitor came while the window was open.
    const palette={k:'#3e3031',t:'#c78b30',g:'#777044',w:'#ffe7ad',a:'#846041',v:'#543b30'};
    function draw(x,side,bob){
       const samples=[
        '           kkkk   ',
        '          kkkkkk  ',
        '          kwkwkk  ',
        '         gkwwwkkvv',
        '       ggggkkktt  ',
        '    vvvvgavttttt  ',
        '  vvvvwawavtttt   ',
        'vvvvvaattttttt    ',
        'vv      attt      ',
        '         v v      ',
        '        vv vv     '];
       for(let j=0;j<samples.length;j++){
          for(let i=0;i<samples[j].length;i++){
             const hue=palette[samples[j][i]];if(!hue)continue;
             b(x+i*side*3,247+j*3+(j<4?bob:0),3,3,hue)
          }
       }
    }
    draw(125,1,0);
    if(seen==='pair')draw(235,-1,2);
    b(141,280,73,2,'#8e6438');
    b(152,283,38,1,'#aa7648')
 }
 g.restore()
}
export function bindingShade(g,q){
 if(!q.grassMark)return;
 g.save();
 g.translate(378,164);g.rotate(-.118);
 g.fillStyle='#75472862';g.fillRect(1,-88,7,233);
 g.fillStyle='#643f27a1';g.fillRect(-8,42,22,26);
 for(let i=0;i<7;i++){
   g.fillStyle='#97632f74';
   g.fillRect(-13+6*i,-69-i*16,41-4*i,19)
 }
 g.restore()
}
export function lastReed(ctx,book,q){
 if(!q.grassMark)return;
 const stem=pressedReed(ctx,book);
 stem.position.set(0,.008,.0112);
 stem.rotation.z=.118;
 const tufts=group(book,'갈대에서 풀린 마지막 씨앗');
 const f=ctx.brush(tufts,'바람에 흩어지는 솜털');
 f.box(0,-.002,0,.003,.007,.003,0xad692d);
 f.box(.002,.004,0,.002,.005,.002,0xf4ba48);
 for(let i=-2;i<=2;i++){
   f.box(.002+i*.0016,.008,.001,.002,.004,.002,0xffde95);
   f.box(.002+i*.003,.012,.001,.002,.005-Math.abs(i)*.001,.002,0xffedbd)
 }
 f.finish();
 let rustled=false;
 return t=>{
   const release=smooth(3.162,3.667,t);
   const wind=sin(4.029*t)*.0031+.016*sin(PI*release);
   stem.rotation.z=.118+wind;
   stem.rotation.x=.009+.04*sin(PI*release);
   const u=t-3.678;
   tufts.visible=u>0&&u<4.88;
   if(!tufts.visible)return;
   if(!rustled){
     rustled=true;
     if(u<.157)MarshAudio.play('pinchStem',.017)
   }
   const a=smooth(0,1.862,u),b=smooth(.494,3.363,u);
   tufts.position.set(.006+.087*a+.031*sin(4.63*u)*a-.641*b,
      .107+.063*sin(1.38*u)-.111*smooth(.74,2.614,u)+.26*smooth(2.56,3.735,u),
      .016+.064*a+.161*b+.024*sin(4.143*u)*a);
   tufts.rotation.set(.09+.421*sin(6.47*u),1.934*u,-.566+1.093*cos(5.08*u+.026)+.142*u)
 }
}
