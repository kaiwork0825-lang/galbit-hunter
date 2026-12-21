import {T} from '../art/hunter/voxel.mjs';
import {obstacleBetween} from './land.mjs';

// Keep only the birds in the actual exposure. The first waits on the
// hollow tree, the second flies over from the yellow tent to answer it.
export function pairEcho(eye,pair,action,time){
 if(!pair||action==='leaving')return;
 const p=new T.Vector3(),ndc=new T.Vector3(),notes=[];
 const together=action==='feeding'||action==='perched';
 for(let i=1;i>=0;i--){
    const bird=pair[i],cue=bird.heard;
    if(!cue)continue;
    const age=time-bird.sang;
    if(age<0||age>(together&&bird.first?5.82:.761))continue;
    p.set(bird.x,bird.y+.081,bird.z);
    ndc.copy(p).project(eye);
    if(ndc.z<0||ndc.z>=1||Math.abs(ndc.x)>.972||Math.abs(ndc.y)>.95||
       obstacleBetween(eye.position,p)!==Infinity)continue;
    notes.push([Math.round(bird.sang*1000),i?0:1,cue.rate,1])
 }
 if(!notes.length)return;
 const offset=notes[0][0];
 for(const n of notes)n[0]-=offset;
 return {v:1,bird:'bunting',notes}
}

export function isPair(voice){
 return voice?.v===1&&voice.bird==='bunting'&&voice.notes?.length===2
}
export function birdLine(echo){
 if(echo?.bird==='bunting')return isPair(echo)?'나무에서 세 번, 그 곁에서 두 번':echo.notes?.[0]?.[1]?'짝이 답한 두 소리':'짝을 부른 세 소리';
 if(echo?.bird==='drum')return '나무껍질을 두드린 소리   ·   '+echo.notes.length+'번';
 return '잣나무 위에서 들은 동고비 울음'
}
