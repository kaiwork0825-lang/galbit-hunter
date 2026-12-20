// Offline references for Suncheon Bay (34.88 N, 127.51 E, sea level).
// JPL Horizons DE441, observer 4 (airless), and USNO rstt/oneday, KST.
module.exports=async function checkSky(ev){
 const report=await ev(()=>{
  const at=(day,h,m=0)=>review.skyAt(Date.UTC(2025,9,day,h-9,m));
  const deg=180/Math.PI;
  function check(ok,name){if(!ok)throw Error('Suncheon sky: '+name)}
  function position(s,body,az,alt){
   const d=s[body+'Yaw']-az/deg;
   check(Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))*deg<.15,body+' azimuth at '+az);
   check(Math.abs(s[body+'Altitude']*deg-alt)<.1,body+' altitude at '+alt);
  }
  const rise=at(7,18),set=at(7,18,6),evening=at(7,19);
  position(rise,'moon',78.907,-.841);
  position(set,'sun',263.679,-.837);
  position(set,'moon',79.708,.343);
  position(evening,'moon',86.820,11.116);
  position(at(8,0),'moon',158.111,64.071);
  check(rise.moonHeight>rise.moonAltitude&&set.sunHeight>set.sunAltitude,'horizon refraction');

  // Bracket the upper limb crossing around each rounded minute. Include
  // a moonrise before sunset and one after it on subsequent evenings.
  for(const [day,h,m,sunset] of [[6,17,30,7],[7,18,0,6],[8,18,33,5]]){
   check(at(day,h,m-1).moonAltitude*deg<-.84&&at(day,h,m+1).moonAltitude*deg>-.84,'moonrise Oct '+day);
   check(at(day,18,sunset-1).sunAltitude*deg>-.833&&at(day,18,sunset+1).sunAltitude*deg<-.833,'sunset Oct '+day);
  }
  const dusk=at(7,18,12),night=at(7,20),dark=at(21,21,25);
  check(at(7,17,30).night===0&&dusk.night>0&&dusk.night<evening.night&&
   evening.night<night.night&&night.night===1,'continuous twilight');
  check(dusk.beam===0&&night.beam>0&&dark.beam===0,'light handoff');
  check(at(7,12,47).phase>.995&&Math.abs(at(14,3,13).phase-.5)<.01&&dark.phase<.005,'lunar phases');
  const gameTime=(days,hour)=>review.skyState({frontier:{days},sun:Daylight.path(hour)});
  for(const day of [0,1,14,75,257]){
   const next=gameTime(day+1,0),end=gameTime(day,Outposts.cycle);
   check(Math.abs(end.ms-next.ms)<1,'smooth dawn at day '+day);
   let prev=gameTime(day,0);
   for(let i=1;i<=48;i++){
    const now=gameTime(day,i*Outposts.cycle/48);
    check(now.ms>prev.ms,'clock runs forward');
    prev=now;
   }
  }
  const first=gameTime(0,1.015),second=gameTime(1,1.015);
  check(first.moonHeight*deg>16&&second.moonHeight<first.moonHeight-.07,'later moonrise on the second night');
  check(gameTime(0,.82).sunHeight*deg>9&&gameTime(14,1.015).beam===0,'camp choices');
  check(night.moonlight>.98&&night.milkyWay===0&&dark.moonlight===0&&dark.milkyWay>.99,'moon glare');
  check(at(7,12).starlight===0&&dark.starlight===1,'stars only after twilight');
  const moonDown=at(11,19,45);
  check(moonDown.phase>.6&&moonDown.moonHeight<0&&moonDown.milkyWay>.97,'bright Moon below horizon');

  // Independent ERFA reference bearings at 21:00 and 00:00 KST. Verify
  // the actual GPU rotation, including the east/up/south convention.
  const {v,c}=review,saved=c.sun;
  function bearing(dir,az,alt){
   const pos=v.uniforms.sun.value.clone().fromArray(dir)
    .applyMatrix3(v.uniforms.toGalaxy.value.clone().transpose());
   const d=Math.atan2(pos.x,-pos.z)-az/deg;
   return Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))*deg<.05&&Math.abs(Math.asin(pos.y)*deg-alt)<.05
  }
  try{
   for(const i of [0,1]){
    const ms=Date.UTC(2025,9,7,12+i*3);
    let lo=1.015,hi=Outposts.cycle;
    for(let j=0;j<24;j++){
     const mid=(lo+hi)/2;
     if(gameTime(0,mid).ms<ms)lo=mid;else hi=mid
    }
    c.sun={...Daylight.path(hi),skyDay:0};v.paint(0,true);
    check(bearing([-.491215,.748432,.445597],i?.472:.762,i?35.378:34.957),'Polaris near the pole');
    check(bearing([.362143,.871951,.329475],i?303.248:289.763,i?21.298:54.564),'Vega moves west');
    check(bearing([-.951138,.298323,.079622],i?55.003:39.345,i?36.901:9.439),'Capella rises')
   }
  }finally{c.sun=saved;v.paint(0,true)}
  return {moonrise:rise.moonYaw*deg,sunset:(set.sunYaw*deg+360)%360}
 });
 console.log('순천만 월출과 일몰 · 황혼과 달빛 · 은하수 · 북극성, 직녀성, 카펠라 이동',report)
};
