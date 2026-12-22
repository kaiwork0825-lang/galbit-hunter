const fs=require('node:fs'),path=require('node:path');
// CC0 field recordings. See FOOTSTEPS.md. Each player's gesture calls play()
// on the game's own audio bus, so mute, pausing and stereo still apply.
function waveData(file){
 const wave=fs.readFileSync(path.join(__dirname,file+'.wav'));
 const data=wave.indexOf('data');
 if(data<0||wave.readUInt16LE(20)!==7||wave.readUInt32LE(24)!==24000||wave.readUInt16LE(22)!==1)throw Error('invalid '+file);
 return wave.subarray(data+8,data+8+wave.readUInt32LE(data+4)).toString('base64')
}
module.exports=function voices(s,swap){
 const bank=Object.fromEntries(['friend','self','pour'].map(file=>[file,waveData(file)]));
 s=swap(s,"function play(name, pan = 0, soft = false) {",`const tinSounds=${JSON.stringify(bank)};
  const tinBuffers={},playingTin=new Map();
  function releaseTin(){
    if(!ctx)return;
    const now=ctx.currentTime;
    for(const {source,amp}of playingTin.values()){
       amp.gain.setTargetAtTime(0,now,.014);
       source.stop(now+.081)
    }
    playingTin.clear()
  }
  function tinSound(out,at,key,gain,skip=0){
     if(playingTin.has(key))return;
     if(!tinBuffers[key]){
        const mu=atob(tinSounds[key]);
        const clip=tinBuffers[key]=ctx.createBuffer(1,mu.length,24000);
        const linear=clip.getChannelData(0);
        for(let i=0;i<mu.length;i++){
           const u=255-mu.charCodeAt(i);
           const level=(((u&15)*8+132)<<((u>>4)&7))-132;
           linear[i]=(u&128?-level:level)/32768
        }
     }
     const source=ctx.createBufferSource(),amp=ctx.createGain();
     source.buffer=tinBuffers[key];source.connect(amp);amp.connect(out);
     amp.gain.value=gain;
     source.onended=()=>{if(playingTin.get(key)?.source===source)playingTin.delete(key)};
     playingTin.set(key,{source,amp});
     source.start(at,Math.min(source.buffer.duration-.01,Math.max(0,skip||0)))
  }
  function play(name, pan = 0, soft = false, sheet) {
    if(name==='finishPour'){releaseTin();return}`);
 return swap(s,"      case 'glovePick':{",`      case 'writeGlyph':{
        const grain=random(2140,2730),weight=random(.025,.034);
        rustle(out,t,.068,grain,grain*.54,weight,.014);
        rustle(out,t+.038,.059,grain*1.28,grain*.92,weight*.76,.011);
        if(soft)rustle(out,t+.089,.051,grain*.97,grain*.78,weight*.65,.008);
        break
      }
      case 'bookCoat':{
        rustle(out,t,.392,927,284,.031,.083);
        rustle(out,t+.114,.419,2114,1694,.013,.066);
        tone(out,t+.263,.129,132,112,.006,'sine',.049);
        break
      }
      case 'emptySleeve':{
        rustle(out,t,.257,1204,681,.022,.034);
        rustle(out,t+.191,.527,520,327,.019,.103);
        break
      }
      case 'bookCrease':{
        for(const [d,a]of [[0,.038],[.038,.018],[.112,.011]]){
           rustle(out,t+d,.071,2590,2114,a,.008);
           rustle(out,t+d+.034,.248,648,446,a*.676,.054)
        }
        break
      }
      case 'lastLeaf':{
        rustle(out,t,.071,2451,1028,.012,.007);
        tone(out,t+.003,.076,598,786,.007,'sine',.004);
        rustle(out,t+.019,.164,684,322,.006,.021);
        break
      }
      case 'farWings':{
        for(const d of [0,.283,.646]){
          rustle(out,t+d,.256,1400,520,.008,.092);
          rustle(out,t+d+.03,.181,2893,2040,.004,.056)
        }
        break
      }
      case 'campPour':tinSound(out,t,'pour',.427,soft);break;
      case 'friendLaugh':tinSound(out,t,'friend',.353);break;
      case 'ownLaugh':tinSound(out,t,'self',.218);break;
      case 'glovePick':{`)
}
