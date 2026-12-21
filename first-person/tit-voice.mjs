import {sin,smooth} from './land.mjs';
// Syllable onsets of the two tit recordings are intentionally uneven.
// The partial opening before each whistle keeps the bill off the beat.
const song1=[[.009,.201],[.241,.331],[.394,.613],[.663,.785],[.821,1.056],[1.083,1.172],[1.241,1.475]];
const song2=[[.071,.345],[.454,.732],[.812,1.161],[1.233,1.518],[1.644,1.978]];
function chirp(now,rhythm){
 for(const [start,end]of rhythm)if(now>=start-.068&&now<end+.04){
    return smooth(start-.068,start+.023,now)*(1-smooth(end-.026,end+.04,now))*(.932+.068*sin(66*now))
 }
 return 0
}
export function titVoice(time,late){return chirp(time,late?song2:song1)}
