// The lens experiment shares the original art tools. Only the generated page is needed to play.
const fs=require('node:fs'),path=require('node:path');
const search=[path.join(__dirname,'../art/hunter/node_modules'),...(process.env.NODE_PATH||'').split(path.delimiter).filter(Boolean)];
const resolve=name=>require.resolve(name,{paths:[__dirname,path.resolve(__dirname,'../art/hunter')]});
const esbuild=require(resolve('esbuild'));
const debug=process.argv.indexOf('--test-page');
const read=name=>fs.readFileSync(path.resolve(__dirname,name),'utf8');
const fonts=['Galmuri11','Galmuri11-Bold'];
const thirdParty=fs.readFileSync(path.resolve(path.dirname(resolve('three')),'../LICENSE'),'utf8');
const code=esbuild.buildSync({entryPoints:[path.join(__dirname,'play.mjs')],bundle:true,format:'iife',
  write:false,nodePaths:search,define:{__DEBUG__:String(debug>0)},legalComments:'inline',target:'es2021',minify:true,charset:'utf8'}).outputFiles[0].text
  .replace(/[ \t]+$/gm,''); // Trailing spaces in the bundled GLSL templates.
const html=read('page.html')
 .replace('<!-- FONT -->',()=>'<style>'+fonts.map((f,i)=>'@font-face{font-family:Galmuri;font-weight:'+(i?700:400)+';src:url(data:font/woff2;base64,'+fs.readFileSync(path.join(__dirname,'../fonts/'+f+'.woff2')).toString('base64')+') format("woff2")}').join('')+'</style>')
 .replace('<!-- LICENSE -->',()=>'<script type="text/plain" id="licenses">\n'+thirdParty+'\n'+read('../fonts/OFL-Galmuri.txt')+'\n</script>')
 .replace('<!-- GAME -->',()=>'<script>\n'+read('../audio.js')+'\n</script>\n<script>\n'+code.replaceAll(/<\/script/gi,'<\\/script')+'\n</script>');
if(debug>0){
 fs.writeFileSync(process.argv[debug+1],html);
}else if(process.argv.includes('--check')){
 if(read('index.html')!==html)throw Error('Rebuild with node first-person/build.cjs');
}else fs.writeFileSync(path.resolve(__dirname,'index.html'),html);
console.log('황금 습지 · 1인칭',Buffer.byteLength(html),'bytes');
