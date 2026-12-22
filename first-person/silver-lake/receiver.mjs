import {group} from '../../art/hunter/voxel.mjs';
import {Blocks,WOOD,LAMP} from '../blocks.mjs';
import {sin,smooth} from '../land.mjs';

// Pine shelter and a line printer. The mountain wire comes in from
// underground and winds around the two porcelain standoffs.
export function receiver(b,x,y,z,block){
 const ink=0x38291f,oak=0x935335,edge=0xc5884b,iron=0x334646,bronze=0xbe8a45,copper=0x9c522a;
 const box=(x,y,z,w,h,d,c,k=WOOD,wind=0)=>b.brick(x,y,z,w,h,d,c,k,true,wind);
 for(const a of [-1,1]){
   const u=a*.53;
   block({x:x+u,z:z-.048,r:.127,floor:y-.325,top:y+2.12});
   box(u,-.36,-.048,.156,2.54,.16,oak);
   box(u-.039,.26,.04,.034,1.794,.023,edge);
   box(u,-.195,-.048,.219,.412,.215,0x615747);
   for(let j=0;j<3;j++)box(u,.22+j*.786,-.048,.185,.089,.18,iron)
 }
 block({x,z,r:.372,floor:y-.312,top:y+1.943});
 for(let j=0;j<7;j++)box(0,.765+j*.153,-.194,1.02,.149,.112,[0x925334,0x84492e,0xa56442,0x995b3c][j%4]);
 for(let j=0;j<5;j++)for(const a of [-1,1]){
   box(a*(.672-j*.147),2.021+j*.071,-.038,.186,.072,1.015,0x44332b);
   box(a*(.676-j*.147),2.077+j*.071,-.038,.182,.048,1.03,[0x3c5145,0x415748,0x44554c,0x384c46][j%4]);
   box(a*(.672-j*.147),2.015+j*.071,.482,.193,.083,.066,0x995833)
 }
 box(0,2.415,-.038,.194,.058,1.072,0x4a604f);
 box(0,.83,.152,1.246,.098,.625,oak);box(0,.906,.152,1.24,.045,.625,edge);
 box(0,.798,.16,1.24,.047,.53,ink);
 // Enamel sign and twin mountain peaks in cream ink
 box(0,1.617,.026,1.064,.28,.178,ink);
 box(0,1.645,.122,.962,.22,.058,0x25575a);
 for(let j=-3;j<=3;j++){
   box(-.249+.045*j,1.693+(3-Math.abs(j))*.033,.162,.047,.034,.036,0xe6cc95)
 }
 for(let j=0;j<3;j++)box(.189,1.694+j*.046,.162,.374-j*.063,.019,.036,0xe6cc95);
 for(const a of [-1,1]){
   box(a*.45,1.916,.121,.066,.078,.066,bronze);
   box(a*.45,1.918,.17,.036,.042,.05,ink)
 }
 // Brass hood with a narrow mail slot, roller teeth and a winding handle
 box(-.067,.948,.121,.735,.525,.387,0x284340);
 box(-.067,1.466,.121,.785,.059,.418,0x4f695a);
 box(-.067,.966,.321,.69,.395,.051,0x42655a);
 box(-.067,1.209,.355,.574,.102,.047,ink);
 box(-.067,1.297,.372,.604,.035,.089,bronze);
 box(-.067,1.198,.372,.591,.021,.124,0xb89761);
 box(-.067,1.038,.388,.634,.058,.178,0x233631);
 for(let i=0;i<10;i++)box(-.339+i*.061,1.084,.451,.032,.045,.049,0xc1ad82);
 box(.372,1.215,.263,.139,.127,.207,bronze);
 const crank=group(b.node,'전보 급지 손잡이',x+.408,y+1.278,z+.411);
 const crankArm=new Blocks(crank,b.material,'손잡이의 놋쇠 못',0);
 crankArm.brick(0,-.184,0,.051,.21,.054,copper,WOOD,true);
 crankArm.brick(0,-.205,.086,.068,.071,.157,ink,WOOD,true);
 crankArm.brick(0,-.018,.026,.068,.043,.054,bronze,WOOD,true);
 crankArm.flush();
 box(.408,1.251,.357,.083,.059,.135,iron);
 box(-.501,1.27,.141,.114,.27,.156,0x302a20);
 box(-.501,1.318,.209,.093,.145,.084,0xffc35d,LAMP);
 for(const a of [-1,1]){
   box(.738,1.299+a*.238,-.091,.369,.041,.042,iron);
   for(let j=0;j<3;j++)box(.835,1.316+a*.238+j*.055,-.091,j===1?.075:.121,.052,.118,0xded1aa);
   box(.836,-.28,-.16,.023,1.723+a*.238,.031,iron)
 }
 box(.678,1.507,.047,.031,.672,.041,ink);
 for(let i=0;i<7;i++){
   box(.678+i*.064,2.097-i*.013,.048,.069,.183-i*.011,.025,i===1?0xe4b166:0xb93422,WOOD,.014+i*.021)
 }
 // Paper emerges from the slot line by line. The unprinted end stays
 // behind the brass guide. No scaling of the ink as the spool turns.
 b.node.userData.inspect=[{x:x-.014,y:y+1.294,z:z+.368,yaw:.156,h:.115,radius:1.13,fov:43,bias:.352}];
 const node=group(b.node,'달물 연구소의 전보',x-.067,y+1.265,z+.489);
 const sheet=[];
 for(let j=0;j<11;j++){
   const line=group(node,'전보의 '+(j+1)+'행');
   const type=new Blocks(line,b.material,'한 줄의 활자',0);
   type.brick(0,0,0,.386,.0243,.012,j%3?0xf4dfa9:0xf0d299,WOOD,true);
   for(const sign of [-1,1]){
     type.brick(.177*sign,.008,.007,.006,.006,.003,0x875135,WOOD,true);
     type.brick(.163*sign,.0003,.0068,.003,.0238,.002,0xba733c,WOOD,true)
   }
   if(j===4||j===9)type.brick(.003,.011,.007,.286,.003,.002,0xbc784c,WOOD,true);
   else if(j!==0&&j!==10)for(let i=0;i<15;i++){
     if((i*3+j*4)%11<2||j===8&&i>9)continue;
     const u=(i-7)*.019;
     type.brick(u,.008,.007,.012,.003+.002*(i*j%4),.003,0x60452d,WOOD,true);
     if(i%2)type.brick(u-.003,.005,.007,.003,.013,.003,0x493123,WOOD,true)
   }
   type.flush();sheet.push(line)
 }
 const drive=t=>{
   let n=0;
   for(const at of [.216,.363,.586,.717,.879,1.043,1.365,1.511,1.664,1.857])n+=smooth(at,at+.086,t);
   return n
 };
 return (s,time)=>{
   const m=s.tale.modal,read=s.tale.q.relayRead;
   const active=m?.node?.id==='relay',t=active?m.time:-1;
   const n=active?(m.at?10:drive(t)):0;
   const remove=active&&m.at?smooth(0,.39,t):0;
   const count=read?0:1+n;
   node.visible=count>0&&remove<1;
   node.rotation.x=-.091+.024*sin(time*1.68)-.31*remove;
   node.position.y=y+1.265-.087*remove;
   node.position.z=z+.489+.25*remove;
   crank.rotation.z=n*2*Math.PI/10+.013*sin(n*Math.PI*2);
   for(let j=0;j<sheet.length;j++){
     const row=sheet[j],length=(count-j)*.024;
     row.visible=length>.003;
     if(!row.visible)continue;
     row.position.set(0,-length-.003,.029*smooth(.044,.258,length)+.002*sin(j*.4+time*1.561)*length);
     row.scale.y=Math.min(1,length/.024);
     row.rotation.x=-.13*smooth(.011,.139,length)
   }
   if(!active||m.at)return;
   const step=Math.floor(n);
   if(step>(m.ratchet||0)){
     m.ratchet=step;MarshAudio.play(step===10?'relayBell':'relayTick',-.263)
   }
 }
}
