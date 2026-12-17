// Optional art build. The shipped game only reads the finished atlas.
'use strict';
const path=require('node:path'),fs=require('node:fs');
const {chromium}=require('playwright'),sharp=require('sharp'),esbuild=require('esbuild');

async function bake(){
  const cast=process.argv.includes('--residents')?'residents':process.argv.includes('--doyun')?'doyun':null;
  const js=esbuild.buildSync({
    entryPoints:[path.join(__dirname,(cast||'field')+'.mjs')],bundle:true,write:false,
    nodePaths:(process.env.NODE_PATH||'').split(path.delimiter).filter(Boolean),
    format:'iife',globalName:'Model',target:'es2021'
  }).outputFiles[0].text;
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader']});
  const takes=[],clips={};
  try{
    const page=await browser.newPage();
    await page.context().setOffline(true);
    page.on('pageerror',e=>console.error(e.stack));
    await page.addScriptTag({content:js});
    if(cast){
      const [n,rows,size]=await page.evaluate(()=>[Model.frames,Model.rows,Model.size]),tiles=[];
      for(let i=0;i<rows;i++){
        const data=await page.evaluate(i=>Model.strip(i),i);
        tiles.push({left:0,top:i*size,input:Buffer.from(data,'base64')});
        if(i%3===2||i+1===rows)console.log(cast,i+1);
      }
      const base=sharp({create:{width:n*size,height:size*rows,channels:4,background:'#00000000'}});
      const indexed=await base.composite(tiles).png({palette:true,colours:256,dither:0,effort:7}).toBuffer();
      await sharp(indexed).webp({lossless:true,effort:5}).toFile(path.resolve(__dirname,'../'+cast+'.webp'));
      return;
    }
    for(const [name,c] of Object.entries(await page.evaluate(()=>Model.clips))){
      clips[name]={start:takes.length,n:c.n,views:c.dirs||1,variants:c.gun?2:1};
      for(let dir=0;dir<(c.dirs||1);dir++){
        const {frames,png}=await page.evaluate(([k,d])=>Model.strip(k,d),[name,dir]);
        const {data,info}=await sharp(Buffer.from(png,'base64')).ensureAlpha().raw().toBuffer({resolveWithObject:true});
        for(const [left,top,w,h,...origin] of frames){
          takes.push({left,top,w,h,origin,data,pitch:info.width});
        }
      }
      console.log(name,takes.length);
    }
  }finally{await browser.close()}

  // Keep a transparent pixel between frames so scaling and rotation never
  // pick up the neighbouring pose. Offsets stay relative to the same boot pivot.
  const width=2048;
  let x=1,y=1,row=0;
  for(const a of [...takes].sort((a,b)=>b.h-a.h)){
    if(x+a.w+1>width){y+=row+2;x=1;row=0}
    a.x=x;a.y=y;x+=a.w+2;row=Math.max(row,a.h);
  }
  const height=y+row+1;
  const data=Buffer.alloc(width*height*4);
  for(const a of takes)for(let i=0;i<a.h;i++){
    const from=((a.top+i)*a.pitch+a.left)*4;
    a.data.copy(data,((a.y+i)*width+a.x)*4,from,from+a.w*4);
  }
  const rects=takes.map(a=>[a.x,a.y,a.w,a.h,...a.origin]);
  const indexed=await sharp(data,{raw:{width,height,channels:4}})
    .png({palette:true,colours:256,dither:0,effort:7}).toBuffer();
  const sheet=await sharp(indexed).webp({lossless:true,effort:5}).toBuffer();
  const file=path.resolve(__dirname,'../..');
  fs.writeFileSync(path.join(file,'art/hunter.webp'),sheet);
  fs.writeFileSync(path.join(file,'hunterframes.js'),
    '// Generated with node art/hunter/bake.cjs. Coordinates in half-field pixels.\n'+
    'window.HunterFrames={clips:'+JSON.stringify(clips)+',rects:[\n'+
    rects.map(a=>JSON.stringify(a)).join(',\n')+'\n]};\n');
  console.log(width,height,sheet.length+' bytes');
}
bake().catch(e=>{console.error(e);process.exitCode=1});
