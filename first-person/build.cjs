// Compile a standalone game without writing to any source of the overhead edition.
const fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const search=[path.join(__dirname,'../art/hunter/node_modules'),...(process.env.NODE_PATH||'').split(path.delimiter).filter(Boolean)];
const resolve=name=>require.resolve(name,{paths:[__dirname,path.resolve(__dirname,'../art/hunter')]});
const esbuild=require(resolve('esbuild'));
const debug=process.argv.indexOf('--test-page');
const read=(name,encoding='utf8')=>fs.readFileSync(path.resolve(__dirname,name),encoding);
const source=read('../index.source.html');
const thirdParty=fs.readFileSync(path.resolve(path.dirname(resolve('three')),'../LICENSE'),'utf8');
const assets=s=>s.replace(/(?:opening\/planes\.webp|art\/(?:hunter|portraits|residents|doyun)\.webp|fonts\/[\w-]+\.woff2)/g,name=>
 'data:'+(name.endsWith('webp')?'image/webp':'font/woff2')+';base64,'+read('../'+name,'base64'));
const tags=s=>'<script>\n'+s.replaceAll(/<\/script/gi,'<\\/script')+'\n</script>';
const panels='<canvas id="game" width="1920" height="1080"></canvas>\n'+source.slice(source.indexOf('<textarea'),source.indexOf('</div>',source.indexOf('<textarea')));
const sheets=source.slice(source.indexOf('<div id="notice"'),source.indexOf('<script src=')).replace('</main>','');
const fonts=assets(source.match(/@font-face[^\n]*/g).join('\n'));
const models={name:'figure-rigs',setup(b){
 b.onLoad({filter:/[\\/]art[\\/]hunter[\\/](residents|doyun)\.mjs$/},a=>{
  const villager=a.path.endsWith('residents.mjs');
  let rig=read(a.path).split(villager?'// Keep the field poses':'const model=companion();')[0]
   .replace("import {miniature} from './field.mjs';",'');
  // The original two legs are authored together for a sprite. Split at
  // the existing voxel loop so a planted shoe can stay in world space
  // while the other one steps around it. The source art stays untouched.
  if(villager){
    rig=rig.replace("const feet=vox(rig,'Leather boots');","const soles=group(rig,'Leather boots');")
     .replace('   feet.b(x,5,-3,', "   const feet=vox(soles,s<0?'Left sole':'Right sole');\n   feet.b(x,5,-3,")
     .replace(/\r?\n \}\r?\n feet\.build\(\);/,"\n   feet.build();\n }");
    if(!rig.includes("Left sole")||!rig.includes("feet.build();\n }"))throw Error('Resident footwear changed')
  }
  return {contents:rig+'\nexport {'+(villager?'resident':'companion,pose')+'};',loader:'js'};
 });
}};
// Separate assembly from publication. Private playtests can supply virtual
// scene modules without ever touching index.html, version.json or a save.
async function assemble({test=false,plugins=[],adapt=(name,s)=>s}={}){
 const code=(await esbuild.build({entryPoints:[path.join(__dirname,'play.mjs')],bundle:true,format:'iife',plugins:[...plugins,models],
  loader:{'.mp3':'base64'},
  write:false,nodePaths:search,define:{__DEBUG__:String(test)},legalComments:'inline',target:'es2021',minify:true,charset:'utf8'})).outputFiles[0].text;
 const shared=adapt('simulation',require('./expedition.cjs')(source,read));
 const template=adapt('page.html',read('page.html'))
 .replace('<!-- FONT -->',()=>'<style>'+fonts+'\n'+fonts.split('\n').slice(0,2).join('\n').replaceAll('Galmuri11','Galmuri')+'</style>')
 .replace('<!-- LICENSE -->',()=>'<script type="text/plain" id="licenses">\n'+[thirdParty,read('CHALLENGE.md').replaceAll('\r\n','\n'),read('FOOTSTEPS.md').replaceAll('\r\n','\n'),...['OFL-Galmuri.txt','OFL-GowunBatang.txt','LICENSE.txt'].map(n=>read('../fonts/'+n))].join('\n')+'\n</script>')
 .replace('<!-- PANELS -->',()=>panels)
 .replace('<!-- ASSETS -->',()=>assets('<img hidden id="fieldTitle" alt="" src="opening/planes.webp">'+sheets))
 .replace('<!-- GAME -->',()=>tags('Promise.resolve(marshReady).then(start=>{\nif(!start)return;\n'+shared+'\n'+code+'\n});')).replace(/[ \t]+$/gm,'');
 const version=createHash('sha256').update(template).digest('hex').slice(0,16);
 const html=template.replace('__GAME_VERSION__',version);
 const manifest=JSON.stringify({version})+'\n';
 return {html,manifest,version}
}
module.exports={assemble};
async function build(){
 const {html,manifest}=await assemble({test:debug>0});
 if(debug>0)fs.writeFileSync(process.argv[debug+1],html);
 else if(process.argv.includes('--check')){
  if(read('index.html')!==html||read('version.json')!==manifest)throw Error('Rebuild with node first-person/build.cjs');
 }else{
  fs.writeFileSync(path.resolve(__dirname,'index.html'),html);
  fs.writeFileSync(path.resolve(__dirname,'version.json'),manifest);
 }
 console.log('갈빛 사냥꾼 · 1인칭',Buffer.byteLength(html),'bytes');
}
if(require.main===module)build().catch(e=>{console.error(e);process.exitCode=1});
