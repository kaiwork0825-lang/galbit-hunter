// Compile a standalone game without writing to any source of the overhead edition.
const fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const search=[path.join(__dirname,'../art/hunter/node_modules'),...(process.env.NODE_PATH||'').split(path.delimiter).filter(Boolean)];
const resolve=name=>require.resolve(name,{paths:[__dirname,path.resolve(__dirname,'../art/hunter')]});
const esbuild=require(resolve('esbuild'));
const debug=process.argv.indexOf('--test-page');
const read=(name,encoding='utf8')=>fs.readFileSync(path.resolve(__dirname,name),encoding);
const source=read('../index.source.html');
const title=read('page.html').match(/<title>([^<]+)<\/title>/)[1];
const thirdParty=fs.readFileSync(path.resolve(path.dirname(resolve('three')),'../LICENSE'),'utf8');
const assets=s=>s.replace(/(?:art\/(?:hunter|portraits|residents|doyun)\.webp|fonts\/[\w-]+\.woff2)/g,name=>
 name==='art/portraits.webp'?'data:image/png;base64,'+read('residents/portraits.png','base64'):
 'data:'+(name.endsWith('webp')?'image/webp':'font/woff2')+';base64,'+read('../'+name,'base64'));
const tags=s=>'<script>\n'+s.replaceAll(/<\/script/gi,'<\\/script')+'\n</script>';
const panels='<canvas id="game" width="1920" height="1080"></canvas>\n'+source.slice(source.indexOf('<textarea'),source.indexOf('</div>',source.indexOf('<textarea')));
const sheets=source.slice(source.indexOf('<div id="notice"'),source.indexOf('<script src=')).replace('</main>','');
const fonts=assets(source.match(/@font-face[^\n]*/g).join('\n'));
const models={name:'figure-rigs',setup(b){
 b.onLoad({filter:/[\\/]residents[\\/]wardrobe\.mjs$/},async()=>{
  const art=await residentArt();
  return {contents:"import {wardrobe} from './unpack.mjs';export const costume=wardrobe("+JSON.stringify(art.pack())+");",loader:'js'}
 });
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
 // The field notes and closing credits are shared with the overhead game.
 const shared=adapt('simulation',require('./expedition.cjs')(source,read).replaceAll('갈빛 사냥꾼',title));
 const template=adapt('page.html',read('page.html'))
 .replace('<!-- FONT -->',()=>'<style>'+fonts+'\n'+fonts.split('\n').slice(0,2).join('\n').replaceAll('Galmuri11','Galmuri')+'</style>')
 .replace('<!-- LICENSE -->',()=>'<script type="text/plain" id="licenses">\n'+[thirdParty,read('CHALLENGE.md').replaceAll('\r\n','\n'),read('FOOTSTEPS.md').replaceAll('\r\n','\n'),...['OFL-Galmuri.txt','OFL-GowunBatang.txt','LICENSE.txt'].map(n=>read('../fonts/'+n))].join('\n')+'\n</script>')
 .replace('<!-- PANELS -->',()=>panels)
 .replace('<!-- ASSETS -->',()=>assets(sheets))
 .replace('<!-- GAME -->',()=>tags('Promise.resolve(marshReady).then(start=>{\nif(!start)return;\n'+shared+'\n'+code+'\n});')).replace(/[ \t]+$/gm,'');
 const version=createHash('sha256').update(template).digest('hex').slice(0,16);
 const html=template.replace('__GAME_VERSION__',version);
 const manifest=JSON.stringify({version})+'\n';
 return {html,manifest,version}
}
module.exports={assemble};
// The unmodified art modules are the source of both mesh and portrait.
// Only the optional atlas refresh needs an image encoder.
let studio;
function residentArt(){
 return studio??=esbuild.build({stdin:{resolveDir:__dirname,contents:
   "export {sheet} from './residents/cards.mjs';export {pack} from './residents/pack.mjs';"},
   bundle:true,platform:'node',format:'esm',nodePaths:search,write:false})
   .then(b=>import('data:text/javascript;base64,'+Buffer.from(b.outputFiles[0].contents).toString('base64')))
}
async function portraits(){
 const art=await residentArt();
 const {width,height,levels}=art.sheet();
 const file=path.join(__dirname,'residents/portraits.png'),sharp=require(resolve('sharp'));
 if(process.argv.includes('--check')){
   const {data,info}=await sharp(file).raw().toBuffer({resolveWithObject:true});
   if(info.width!==width||info.height!==height||!data.equals(levels))throw Error('Rebuild with node first-person/build.cjs --portraits');
 }else await sharp(levels,{raw:{width,height,channels:3}}).png().toFile(file)
}
async function build(){
 if(process.argv.includes('--portraits'))await portraits();
 const {html,manifest}=await assemble({test:debug>0});
 if(debug>0)fs.writeFileSync(process.argv[debug+1],html);
 else if(process.argv.includes('--check')){
  if(read('index.html')!==html||read('version.json')!==manifest)throw Error('Rebuild with node first-person/build.cjs');
 }else{
  fs.writeFileSync(path.resolve(__dirname,'index.html'),html);
  fs.writeFileSync(path.resolve(__dirname,'version.json'),manifest);
 }
 console.log(title+' · 1인칭',Buffer.byteLength(html),'bytes');
}
if(require.main===module)build().catch(e=>{console.error(e);process.exitCode=1});
