// Overlay the 1st-person compiler's in-memory inputs only. Never write upstream.
const fs=require('node:fs'),path=require('node:path');
const source=require('../first-person/build.cjs');
const read=file=>fs.readFileSync(path.resolve(__dirname,file),'utf8').replaceAll('\r\n','\n');
const url='https://kaiwork0825-lang.github.io/galbit-hunter/demo/';
const title='사냥꾼 이야기 · 황금 습지 데모';
const description='도윤을 죽인 범이 돌아왔다. 1인칭으로 황금 습지를 누비며 발자국을 추적하세요. 프롤로그부터 1장까지, 주민 의뢰 10개와 시간제한 없는 자유 탐험을 PC와 모바일에서 즐길 수 있습니다.';

function change(s,from,to,count=1){
 const n=s.split(from).length-1;
 if(n!==count)throw Error('Expected '+count+' matches, found '+n+' for '+from);
 return s.replaceAll(from,()=>to)
}
function page(s){
 s=change(s,'<title>사냥꾼 이야기</title>',`<title>${title}</title>
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:locale" content="ko_KR">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${url}cover.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="석양이 비치는 황금 습지와 사냥꾼 이야기 로고">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${url}cover.jpg">`);
 s=change(s,'사냥꾼 이야기에서 황금 습지부터 범바위 늪까지 여덟 사냥터에 남은 발자국을 1인칭으로 따라가세요.',description);
 s=change(s,'fp-update','demo-update',3);
 s=change(s,'사냥꾼 이야기 1인칭 탐험.',title+' 1인칭 탐험.');
 s=change(s,'<b>사냥꾼 이야기</b>','<b>'+title+'</b>');
 s=change(s,'이 기기의 1인칭 저장','이 기기의 데모 저장',2);
 s=change(s,'<!-- LICENSE -->','<style>\n'+read('ending.css')+'\n'+read('analytics.css')+'</style>\n<!-- LICENSE -->');
 s=change(s,'<div id="panels"',read('analytics.html')+'\n<div id="panels"');
 return change(s,'<!-- ASSETS -->',read('ending.html')+'\n<!-- ASSETS -->')
}

const files={
 'controls.mjs':[
   ['fp.view.v1','demo.view.v1'],
   ["import {sliders}", "import {statistics} from '../demo/analytics.mjs';\nimport {sliders}"],
   ['game.photos.bind(ui);','game.photos.bind(ui);\n const metrics=c.demoStats=statistics(c,ui);'],
   ['ui.mode=mode;ui.playing=active();','ui.mode=mode;ui.playing=active();metrics.mode(mode);'],
   ['function start(reset=false){',`function start(reset=false){
  const departure=reset||c.awaitDeparture,resume=!reset&&c.resuming;`],
   ['sync();audio.unlock()','sync();if(departure)metrics.start(resume);audio.unlock()'],
   ["core.start();audio.unlock();c.tale.preview('prologue');sync()", "metrics.replay();core.start();audio.unlock();c.tale.preview('prologue');sync()"]
 ],
 'film-roll.mjs':[['fp.goldenMarsh.photos','demo.goldenMarsh.photos']],
 'hunt.mjs':[["'이야기를 마쳤습니다. L로 수첩을 다시 읽을 수 있습니다.'",
   "c.pointer.touch?'1장을 마쳤습니다. 도구에서 이야기 수첩을 다시 펼칠 수 있습니다.':'1장을 마쳤습니다. L로 수첩을 다시 읽을 수 있습니다.'"]],
 'pause-book.mjs':[['지금까지 진행한 1인칭 탐험의 저장 기록이','황금 습지 데모의 저장 기록이']],
 'title-screen.mjs':[
   ['if(ui.lastEvening){leaf.spread(dt);return}', 'c.demoStats.title(!ui.lastEvening);if(ui.lastEvening){leaf.spread(dt);return}'],
   ["lettering('1인칭 탐험',y,17","lettering('황금 습지 데모   ·   1인칭',y,17"],
   ['const x=center+59*d','const x=center+114*d']
 ],
 'last-evening.mjs':[
   ['오늘은 내가 커피를 끓였어, 도윤아.','도윤아, 그놈이 돌아왔어.'],
   ["q.closed?'마지막 발자국'","q.closed?'1장  ·  남겨진 흔적'"],
   ["q.closed?'마지막 장'","q.closed?'1장  ·  남겨진 흔적'"],
   ['i<z||q.closed?', 'i<z||q.closed&&i===z?'],
   ['반달귀를 잡았다. 제일 먼저 네게 알려 주고 싶었는데.','그날 밤과 오늘 새벽, 두 탁본의 홈이 맞아떨어졌다. 도윤을 죽인 범이 돌아왔다.'],
   ['친구와 함께 걸었던 길을 다시 걷는다.','황금 습지에서 자유롭게 탐험한다.']
 ],
 'play.mjs':[
   ["import {outdoors}", "import {demoEnding} from '../demo/ending.mjs';\nimport {outdoors}"],
   ['const music=fieldMusic(c,s,ui);','c.demoEnding=demoEnding(c,sync);\n const music=fieldMusic(c,s,ui);']
 ]
};
function overlay(cover){
 const seen=new Set();
 const plugin={name:'golden-marsh-demo',setup(b){
   b.onLoad({filter:/[\\/]first-person[\\/][\w-]+\.mjs$/},({path:file})=>{
     const id=path.basename(file);
     if(!files[id])return;
     let contents=read(file);
     for(const rule of files[id])contents=change(contents,...rule);
     // The share card is a separate render of the title, with controls hidden.
     if(cover&&id==='title-screen.mjs')contents=change(contents,'const listening=MarshAudio.state()', 'heading();return;const listening=MarshAudio.state()');
     seen.add(id);
     return {contents,loader:'js'}
   })
 }};
 function adapt(name,s){
   if(name==='page.html')return page(s);
   if(name==='simulation')return require('./rules.cjs')(s,change);
   throw Error('Unexpected source '+name)
 }
 return {plugin,adapt,seen}
}
async function assemble({test=false,cover=false}={}){
 const {plugin,adapt,seen}=overlay(cover);
 const result=await source.assemble({test,plugins:[plugin],adapt});
 for(const id of Object.keys(files))if(!seen.has(id))throw Error('Unused override '+id);
 if(/['"]fp\.(?:view|goldenMarsh|['"])|fp-update/.test(result.html))throw Error('Leaked first-person storage or version key');
 return result
}
module.exports={assemble,url};
if(require.main===module)(async()=>{
 const {html,manifest,version}=await assemble();
 for(const [file,data] of [['index.html',html],['version.json',manifest]]){
   const dst=path.join(__dirname,file);
   if(process.argv.includes('--check')){
     if(fs.readFileSync(dst,'utf8')!==data)throw Error('Stale demo/'+file);
   }else fs.writeFileSync(dst,data)
 }
 console.log(title,version,Buffer.byteLength(html),'bytes')
})().catch(e=>{console.error(e);process.exitCode=1});
