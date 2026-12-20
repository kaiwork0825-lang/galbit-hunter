import {atan2,height,hypot,max,mix,smooth} from './land.mjs';

// Shots use site-local metres. Each pair of marks is a move from
// the first point of contact to a view of the finished work.
const shots={
 2:{
   anchor:[2.25,-.49],
   start:[1.14,1.42,2.88, 2.25,.69,-.49,39],
   end:[2.37,1.65,3.22, 2.25,.77,-.49,37],
   steps:[[0,'지주 세우기'],[1.28,'가로대 얹기'],[1.94,'밧줄 묶기'],[2.39,'솥 걸기']],
   cues:[[.79,'tentPole',-.19],[1.22,'tentPole',.19,1],[1.9,'timber'],[2.08,'tentTie',-.14],[2.24,'tentTie',.13],[2.87,'kettle']]
 },
 3:{
   anchor:[-4.3,.49],
   start:[-2.44,1.6,3.94, -4,.63,.31,40],
   end:[-4.83,1.83,4.64, -4.22,1.01,.49,40],
   steps:[[0,'상자 옮기기'],[.62,'다리 세우기'],[1.58,'널빤지 대기'],[2.62,'물품 쌓기'],[3.45,'도끼 꽂기']],
   cues:[[.1,'woodSlide'],[.96,'timber',-.19],[1.29,'timber',.21,1],[1.56,'timber',.18],
     [1.83,'plank',-.04],[2.01,'plank',.02,1],[2.19,'plank'],[2.37,'plank',-.03,1],[2.55,'plank'],
     [2.85,'tentTie',-.14],[3.24,'tentTie',.18],[3.8,'axeBite',.16]]
 },
 4:{
   anchor:[4.95,.8],
   start:[3.74,2.43,3.61, 4.95,.73,.8,39],
   end:[2.56,2.78,6.36, 4.28,1.89,-.12,47],
   steps:[[0,'물통 짜기'],[1.21,'쇠테 두르기'],[1.68,'물 받기'],[2.35,'깃대 세우기'],[3.22,'깃발 올리기']],
   cues:[[.28,'plank',-.1],[.57,'plank',.11,1],[.89,'plank',.1],[1.12,'plank',.06,1],
     [1.25,'kettle',.1,1],[1.63,'kettle',.08,1],[1.66,'waterPour',.2],[2.55,'woodSlide',-.11],
     [3.13,'timber',-.12],[3.28,'tentTie',-.12],[3.54,'tentCloth',.06]]
 },
 5:{
   anchor:[-.75,-5.12],
   start:[2.22,2.15,4.73, -1.15,.97,-1.85,43],
   end:[1.22,3.54,6.54, -.75,2.12,-2.74,51],
   steps:[[0,'텐트 접기'],[.94,'기초 다지기'],[1.56,'통나무 쌓기'],[2.92,'창틀 맞추기'],
     [3.51,'지붕 잇기'],[4.79,'굴뚝 쌓기'],[5.4,'등불 밝히기']],
   cues:[[.08,'tentCloth',-.18],[.97,'woodSlide'],[1.16,'plank',-.26],[1.42,'timber',-.16],
     [1.61,'plank',.19,1],[1.83,'timber',.16],[2.15,'timber',-.15,1],[2.48,'timber',.23],[2.81,'timber',-.17,1],
     [3.06,'plank',-.23],[3.46,'timber',.24],[3.67,'plank',.15,1],[4.04,'plank',-.17],[4.43,'plank',.15,1],
     [4.78,'timber'],[5.23,'masonry',.17],[5.55,'tentLamp',-.09],[5.77,'tentLamp',.12]]
 }
};

export function upgradePhase(b){
 return shots[b.level].steps.findLast(([at])=>b.time>=at)[1]
}

export function construction(eye,b){
 const {site,level,time:t}=b;
 const {anchor,start,end,cues}=shots[level];
 // Timed from Journey, not a wall timer. Redraws during a pause are silent.
 for(const [at,name,pan=0,soft] of cues){
   if((b.heard||0)<at&&at<=t)MarshAudio.play(name,pan,!!soft)
 }
 b.heard=t;
 const x=site.x/8,z=site.y/8,y=max(.018,height(x+anchor[0],z+anchor[1]));
 const u=level===4?smooth(1.64,3.63,t):level===5?smooth(.21,4.46,t):smooth(0,b.duration-.39,t);
 const [ex,ey,ez,tx,ty,tz,fov]=start.map((a,i)=>mix(a,end[i],u));
 eye.position.set(x+ex,y+ey,z+ez);
 eye.rotation.set(atan2(ty-ey,hypot(tx-ex,tz-ez)),-atan2(tx-ex,ez-tz),0,'YXZ');
 eye.fov=fov;
 eye.updateProjectionMatrix();eye.updateMatrixWorld()
}
