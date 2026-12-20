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
  return {moonrise:rise.moonYaw*deg,sunset:(set.sunYaw*deg+360)%360}
 });
 console.log('순천만 월출과 일몰 방위각 · 황혼 · 보름과 하현, 그믐',report)
};
