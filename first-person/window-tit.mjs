import {group,V,T} from '../art/hunter/voxel.mjs';
import {sin,cos,min,max,PI,smooth,mix,abs} from './land.mjs';

export const coat=15;
const crown=0x192232,chin=0x1e242c,flank=0xffda6a,ochre=0xeeae38;
const cream=0xfff3ca,quill=0x3b5066,back=0x758247,slate=0x556e7d;
const bend=.69,neck=.589,drop=.0026;
const reach=.009*sin(bend)+.019*cos(bend)+.014*sin(bend+neck)+.0336*cos(bend+neck);
const contact=drop-.009*cos(bend)+.019*sin(bend)-.014*cos(bend+neck)+.0336*sin(bend+neck);
export function grainAt(x,z,a){
 return [x+reach*sin(a),z+reach*cos(a)]
}

// All parts pivot in metres, with the local origin on the board between
// the toes. The bill and the grain use the same two-link reach.
export function winterTit(ctx,holder,late){
 const root=group(holder,late?'늦게 온 박새':'먼저 온 박새');
 const stem=group(root,'가슴과 어깨');
 const blue=late?0x485f66:quill,yellow=late?0xffe37d:flank,cap=late?0x242e37:crown;
 const make=(host,name,paint,x=0,y=0,z=0)=>{
   const f=ctx.brush(host,name,x,y,z);
   paint((x,y,z,w,h,d,c)=>f.box(x,y-h*.5,z,w,h,d,c,coat));
   return f.finish()
 };
 make(stem,'노란 가슴과 검은 줄',b=>{
    // Interlocking volumes leave small stepped shoulders and a tapered rump.
    b(0,.001,-.001,.042,.028,.061,yellow);
    b(0,-.001,.008,.037,.041,.035,yellow);
    b(0,-.003,.019,.031,.03,.025,yellow);
    b(0,.004,-.025,.036,.02,.023,0xc79a4c);
    b(0,.004,-.034,.025,.013,.019,0xc7bc82);
    b(0,-.012,-.008,.031,.014,.04,ochre);
    b(0,-.018,.004,.023,.012,.028,yellow);
    b(0,-.016,.019,.024,.01,.015,0xffcd48);
    b(0,.014,-.005,.039,.015,.04,back);
    b(0,.02,-.004,.029,.01,.03,0x8b974d);
    b(0,.011,-.026,.031,.012,.021,0x677445);
    b(0,.002,.031,.013,.021,.004,chin);
    b(0,-.008,.028,.011,.014,.008,cap);
    b(0,-.015,.025,.009,.012,.007,chin);
    b(0,-.021,.015,late?.005:.008,.007,.018,0x393831);
    b(0,-.023,-.001,.005,.004,.021,0x50452d);
    for(const i of [-1,1]){
       b(.016*i,.003,.022,.006,.014,.012,0xffe280);
       b(.014*i,-.008,.022,.007,.009,.008,0xf8ce4c);
       b(.014*i,.013,-.019,.01,.007,.013,0x84904a);
       b(.013*i,-.013,-.018,.008,.008,.018,0xffdf8b)
    }
 });
 const head=group(stem,'고개',0,.009,.019);
 make(head,'박새의 흰 뺨',b=>{
    b(0,.013,.009,.034,.029,.029,cap);
    b(0,.022,.009,.031,.019,.024,cap);
    b(0,.03,.009,.024,.008,.018,0x283342);
    b(0,.002,.015,.026,.021,.021,cap);
    b(0,.012,.017,.028,.022,.018,chin);
    b(0,.007,.024,.021,.011,.009,cap);
    b(0,.028,.017,.022,.005,.011,0x243240);
    for(const s of [-1,1]){
      b(s*.015,.01,.01,.008,.015,.021,0xf3e7c2);
      b(s*.016,.008,.012,.007,.011,.02,cream);
      b(s*.013,.01,.02,.008,.009,.009,0xffedbc);
      b(s*.017,.014,.006,.006,.009,.012,0xfffbdd);
      b(s*.016,.021,.014,.006,.006,.011,0x1d2332);
      b(s*.017,.003,.002,.005,.009,.009,cap);
      b(s*.015,.001,.013,.006,.004,.017,0x2b3233);
      b(s*.017,.023,.003,.004,.006,.013,0x283a46)
    }
    b(0,.016,.028,.012,.006,.009,0x262329);
    b(0,.014,.032,.008,.004,.006,0x36281e);
    b(0,.018,.028,.007,.002,.008,0x67503b)
 });
 const eyes=make(head,'눈에 비친 눈밭',b=>{
    for(const s of [-1,1]){
       b(.0186*s,0,.001,.0043,.0063,.0063,0x120f14);
       b(.0186*s,.001,.002,.0045,.004,.006,0x080810);
       b(.02034*s,.0014,.0022,.0018,.00192,.00181,0xfffbef)
    }
 },0,.018,.016);
 const bill=make(head,'아래 부리',b=>b(0,0,.004,.008,.0028,.009,0x30251e),0,.0112,.0254);
 const tip=group(head,'부리 끝의 씨앗',0,.014,.0336);
 make(tip,'씨앗 한 알',b=>{
   b(.0003,-.001,.001,.0043,.003,.0067,0xc88b3d);
   b(-.0005,.0006,.002,.0031,.0015,.0041,0xffda8d)
 });
 const tail=make(stem,'균형 잡는 꽁지',b=>{
   b(0,0,-.021,.019,.005,.049,cap);
   for(const s of [-1,1]){
      b(s*.008,.001,-.022,.008,.004,.041,blue);
      b(s*.011,.0002,-.034,.004,.0038,.025,0xb0b1a1)
   }
   b(0,.001,-.026,.008,.006,.05,0x3b4751)
 },0,.009,-.032);
 const wings=[],feet=[];
 for(const s of [-1,1]){
    wings.push(make(stem,'날개와 흰 날개띠',b=>{
       b(s*.003,-.001,-.014,.009,.019,.032,blue);
       b(s*.003,.008,-.011,.008,.008,.025,0x809064);
       b(s*.003,-.003,-.027,.008,.013,.023,cap);
       for(let j=0;j<5;j++){
          const end=.064-.0044*j;
          b(s*(.002+j*.00075),.003-j*.0029,-.027-(end-.027)/2,.006,.0036,end-.027,j%2?blue:slate);
          b(s*(.003+j*.00075),.0032-j*.0029,-end,.005,.0031,.007,blue)
       }
       for(let j=0;j<4;j++)b(s*.0084,.006-j*.0039,-.012-j*.0025,.0026,.0044,.0064,j===3?0xc7d7bf:cream);
       b(s*.0077,.008,-.025,.003,.0028,.02,0xb9cabe);
       b(s*.006,-.006,-.007,.005,.004,.012,0x41565f)
    },s*.0167,.003,.009));
    const foot=make(root,'발가락',b=>{
       b(0,.001,-.003,.0025,.0021,.012,0x382927);
       for(let i=-1;i<=1;i++){
          b(i*.002,.001,.004,.0023,.002,.009,0x674737);
          b(i*.004,.001,.009,.0025,.002,.006,0x39282a)
       }
    },.009*s,0,.003*s);
    const shin=make(foot,'정강이',b=>{
       b(0,.009,-.003,.003,.018,.0032,0x6f4c3e);
       b(0,.019,-.002,.004,.009,.006,0x64513c)
    });
    feet.push({foot,shin,s})
 }
 const shadowInk=new T.ShaderMaterial({transparent:true,depthWrite:false,
    uniforms:{alpha:{value:.5}},vertexShader:'varying vec2 f; void main(){f=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float alpha; varying vec2 f; void main(){vec2 t=floor(f*15.)/15.;float m=length(t);gl_FragColor=vec4(.122,.069,.055,alpha*(1.-smoothstep(.22,1.,m)));}'});
 const shadow=new T.Mesh(new T.PlaneGeometry(.079,.138),shadowInk);shadow.name='박새 아랫그늘';
 holder.add(shadow);shadow.rotation.order='YXZ';shadow.rotation.x=-PI/2;
 const side=late?-1:1,x=late?-1.558:-1.766,z=late?-2.393:-2.431,y=1.169;
 const facing=side*(late?1.579:1.147);
 const [u,v]=grainAt(x,z,facing);
 const target=V(u,y+drop,v),scoop=late?2.456:2.913;
 const leave=late?6.426:9.327;
 const spring=late?.741:1.28;
 function pose(t,ate,calling,retreat=0){
    root.visible=t>=-1.094&&t<=leave+1.29&&retreat<1.063;
    // Take off from the exact pose at which the sash was touched.
    // Scrubbing through the rest of the visit would trigger a false hop
    // or a peck even after the player had pulled away from the tray.
    shadow.visible=false;
    if(!root.visible)return;
    const a=max(0,min(1,-t/1.094)),away=max(0,min(1,(t-leave)/1.29));
    const before=smooth(0,.239,-t),after=smooth(-.089,.159,t-leave);
    const flee=smooth(0,.153,retreat),lt=max(0,retreat-.048);
    const wild=max(flee,before+after),fly=max(flee,smooth(-.07,.33,-t)+smooth(-.019,.26,t-leave));
    const flight=smooth(-.286,-.111,t)*(1-smooth(.011,.262,t))+smooth(-.155,.016,t-leave)*(1-smooth(.169,.453,t-leave));
    // A short hop after the first look. The feet and the body leave
    // together, then the toes stop while the breast takes the landing.
    const springAt=(late?.223:.277),hop=min(1,max(0,(t-spring)/springAt));
    const answer=late||!ate?0:min(1,max(0,(t-6.328)/.247));
    const lift=4*(hop*(1-hop)+answer*(1-answer)),second=t-spring-springAt;
    const curb=(1-hop)*.085-.039*answer;
    const pathX=side*(a*(.496+1.082*a)+.056*sin(PI*a));
    const climb=a*(.452+a*.151)+sin(a*PI)*.037;
    const slide=away*away*(3-2*away);
    root.position.set(x-side*curb-pathX+side*away*(1.906+away),y+lift*.035+climb+away*.991+slide*.487,
       z+.021*answer-.027*(1-hop)-a*(.876+2.11*a)-away*(.48+away*2.96));
    root.position.x+=side*lt*(.34+lt*1.473);
    root.position.y+=lt*(.704+.436*lt);
    root.position.z-=lt*(.723+lt*1.864);
    const yaw=side*.811*smooth(0,.443,retreat)+facing*(1-.45*(1-hop))+.293*side*before+side*.84*smooth(-.295,.53,t-leave);
    root.rotation.y=yaw;
    const air=21.66*(t+retreat)+1.28*sin(6.3*t);
    const phase=2*air-(late?1.3:0);
    const catchWing=(1-smooth(.003,.239,t))*smooth(-.496,-.131,t);
    const spread=max(wild,flight,catchWing);
    const squeeze=smooth(-.201,0,t-leave)*(1-smooth(0,.18,t-leave));
    const bump=d=>smooth(-.048,.052,d)*(1-smooth(.052,.262,d));
    const legs=bump(t)+bump(second)+answer*bump(t-6.575)+.683*squeeze;
    const peck=t-scoop,down=(1-flee)*smooth(-.258,-.012,peck)*(1-smooth(.058,.321,peck));
    const nip=peck>0&&peck<1.672&&ate;
    const breathe=.0012*sin(6.168*t+.355)+.00047*cos(10.91*t);
    const pitch=-.216-.04*sin(5.82*t)+.282*wild-.19*catchWing+.103*legs+.221*lift-.342*after;
    stem.rotation.x=mix(pitch,bend,down);
    stem.position.y=mix(.0423+breathe-.00712*legs+.0025*wild*sin(phase),contact,down);
    const turn=(a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
    const glance=turn(.295,.401,.916,1.024)+.536*turn(3.723,3.844,4.003,4.203)+.898*turn(5.23,5.426,5.668,5.796)+.82*turn(7.32,7.471,7.911,8.056);
    const twig=turn(1.932,2.01,2.209,2.336)+turn(4.216,4.381,4.889,5.041);
    const cock=turn(1.147,1.23,1.46,1.535)+.916*turn(2.583,2.675,2.928,3.08)+.73*turn(5.896,6.036,6.18,6.32)+.82*turn(8.857,8.967,9.012,9.193);
    const roll=side*(.441*glance-.152*twig);
    head.rotation.set(mix(.158+.388*cock-.221*glance+.073*twig+.186*catchWing,neck,down),
      side*(-.766*glance+.497*twig+.055*sin(t*7.659))*(1-down),roll*(1-down),'YXZ');
    eyes.scale.y=1-.938*max(turn(.733,.764,.807,.858),turn(3.343,3.374,3.398,3.431),turn(5.577,5.605,5.631,5.69),turn(8.419,8.472,8.49,8.576));
    tip.visible=nip;
    bill.rotation.x=calling>.025?.03+.422*calling:nip?.194+.133*sin(24*t):.087*down;
    tail.rotation.x=.107+.083*sin(6.974*t)+.226*down-.14*twig+.29*wild;
    tail.rotation.y=side*(.073*cos(5.13*t)+.11*glance);
    let j=0;
    for(const {foot,shin,s}of feet){
       foot.position.y=.029*fly+.008*lift;
       foot.position.z=.003*s-.021*fly;
       shin.scale.y=max(.33,(stem.position.y-.015-foot.position.y)/.027);
       shin.rotation.x=-.191+.59*down-.373*legs;
       const beat=sin(phase)+.082*cos(phase*2);
       wings[j++].rotation.set(-.06+.29*spread*cos(phase),
        -s*(.023+spread*(1.056+.32*catchWing+.158*beat)),
        s*(.045+.947*beat*spread+.121*flight),'ZYX')
    }
    shadow.visible=root.position.y<y+.127&&abs(root.position.x+1.651)<.277&&root.position.z>-2.555;
    shadowInk.uniforms.alpha.value=.58*(1-smooth(0,.123,root.position.y-y));
    shadow.position.set(root.position.x,y+.00047,root.position.z-.008);
    shadow.rotation.y=yaw;
 }
 root.visible=shadow.visible=false;
 return {root,tip,pose,target,scoop,leave,shadow}
}
