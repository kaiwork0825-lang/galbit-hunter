// Offline Chrome with isolated storage. Manual frames keep the timing checks
// deterministic even on a machine using software WebGL.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.join(__dirname,'../art/hunter')]}));
const build=(...args)=>execFileSync(process.execPath,[path.join(__dirname,'build.cjs'),...args]);
async function main(){
 build('--check');
 const files=fs.mkdtempSync(path.join(os.tmpdir(),'galbit-first-'));
 const file=path.join(files,'check.html');
 const supper=process.argv.includes('--supper');
 const evening=process.argv.includes('--evening');
 const gift=process.argv.includes('--gift');
 const denReturn=process.argv.includes('--wolf');
 const bank=process.argv.includes('--bank');
 const west=process.argv.includes('--west');
 const perch=process.argv.includes('--perch');
 const trunks=process.argv.includes('--trunks');
 const optics=process.argv.includes('--optics');
 const river=process.argv.includes('--river');
 const signs=process.argv.includes('--signs');
 const watch=process.argv.includes('--watch');
 const lodge=process.argv.includes('--lodge');
 const fireside=process.argv.includes('--fireside');
 const maple=process.argv.includes('--maple');
 const fen=process.argv.includes('--fen');
 const crossing=process.argv.includes('--crossing');
 const ending=process.argv.includes('--ending');
 const ruin=process.argv.includes('--ruin');
 const talk=process.argv.includes('--talk');
 const ferry=process.argv.includes('--ferry');
 const lumber=process.argv.includes('--lumber');
 const keeps=process.argv.includes('--collection');
 const spoor=process.argv.includes('--spoor');
 const harvest=process.argv.includes('--harvest');
 const history=process.argv.includes('--reports')||process.argv.includes('--history');
 const homes=process.argv.includes('--dens');
 const quarry=process.argv.includes('--quarry');
 const hearing=process.argv.includes('--listen');
 const posting=process.argv.includes('--waypost');
 const wild=process.argv.includes('--expedition');
 const hiking=wild||process.argv.includes('--on-foot');
 const notebook=process.argv.includes('--casebook');
 const boots=process.argv.includes('--footsteps');
 const touchUI=process.argv.includes('--touch-ui');
 const winter=process.argv.includes('--winter-walk');
 const lastNight=process.argv.includes('--last-night');
 const lastSignal=process.argv.includes('--last-signal');
 const cup=process.argv.includes('--last-cup');
 const sujin=process.argv.includes('--sujin');
 const heel=process.argv.includes('--heel');
 const portrait=process.argv.includes('--portrait');
 const letters=process.argv.includes('--letters');
 const canyon=process.argv.includes('--canyon');
 const firstCup=process.argv.includes('--first-cup');
 const coffee=process.argv.includes('--coffee');
 const lastBook=process.argv.includes('--last-book');
 const lastLine=process.argv.includes('--last-line');
 const quill=process.argv.includes('--quills');
 const cuff=process.argv.includes('--green-cuff');
 const laces=process.argv.includes('--laces');
 const backtrack=process.argv.includes('--cub');
 const cairn=process.argv.includes('--cairn');
 const northBank=process.argv.includes('--oar');
 const timekeeper=process.argv.includes('--relay');
 const seine=process.argv.includes('--seine');
 const fenMap=process.argv.includes('--fen-map');
 const pictures=process.argv.includes('--drawings');
 const plot=process.argv.includes('--story');
 const reedCall=process.argv.includes('--reed-call');
 const mapleOtter=process.argv.includes('--otter-leaf');
 const pool=process.argv.includes('--waterfalls');
 const swallows=process.argv.includes('--swallows');
 const predators=process.argv.includes('--predators');
 const inquiry=process.argv.includes('--inquiry');
 const wayside=process.argv.includes('--wayside');
 const supplies=process.argv.includes('--supplies');
 const relief=process.argv.includes('--relief');
 const riverCrow=process.argv.includes('--river-crow');
 const paws=process.argv.includes('--paws');
 const bivouac=process.argv.includes('--bivouac');
 const grill=process.argv.includes('--grill');
 const scutes=process.argv.includes('--scutes');
 const ruff=process.argv.includes('--ruff');
 const rill=process.argv.includes('--rill');
 const calves=process.argv.includes('--calves');
 const coats=process.argv.includes('--coats');
 const hooves=process.argv.includes('--hooves');
 const contact=process.argv.includes('--contact');
 const boughs=process.argv.includes('--boughs');
 const plates=process.argv.includes('--plates');
 const voices=process.argv.includes('--voices');
 const quick=process.argv.includes('--quick');
 const music=process.argv.includes('--music');
 const chill=process.argv.includes('--chill');
 const jump=process.argv.includes('--jump');
 const residents=process.argv.includes('--residents');
 const reserves=residents||music||jump||chill||quick||quarry||bivouac||grill||scutes||ruff||rill||calves||coats||hooves||contact||boughs||plates||voices||paws||riverCrow||relief||supplies||wayside||inquiry||predators||swallows||pool||quill||cuff||laces||mapleOtter||reedCall||plot||pictures||fenMap||seine||timekeeper||northBank||cairn||backtrack||lastLine||lastBook||coffee||firstCup||canyon||letters||portrait||heel||sujin||cup||lastSignal||lastNight||winter||supper||evening||gift||denReturn||bank||west||perch||trunks||touchUI||boots||notebook||hiking||posting||hearing||homes||history||harvest||spoor||keeps||lumber||ferry||talk||ruin||ending||crossing||fen||maple||fireside||lodge||watch||signs||river||optics||process.argv.includes('--reserves');
 const nature=process.argv.includes('--nature'),field=process.argv.includes('--field'),lesson=process.argv.includes('--lesson');
 // Full input tests can run without ever capturing the desktop pointer.
 const virtualLock=process.argv.includes('--simulated-lock')||
  (!nature&&!field&&!reserves&&!lesson&&!process.argv.includes('--browser-lock'));
 const browser=await chromium.launch({headless:true,channel:process.env.CHROME_CHANNEL||'chrome',
    args:['--enable-webgl','--enable-unsafe-swiftshader',...(nature||field||reserves||lesson||virtualLock?
      ['--use-angle=swiftshader','--disable-gpu-compositing','--renderer-process-limit=1']:[])]});
 const errors=[];
 async function open(options={}){
  const page=await browser.newPage({viewport:{width:1280,height:720},...options});
  page.on('pageerror',e=>{errors.push(e.stack?.slice(0,650));console.error(errors.at(-1))});
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,330))});
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('offline request '+r.url())});
  await page.addInitScript(isolated=>{
    window.manualFrames=true;
    if(isolated){
      Element.prototype.requestPointerLock=undefined;
      // Read the actual output of the game limiter in an isolated tab.
      const connect=AudioNode.prototype.connect;
      AudioNode.prototype.connect=function(dest,...args){
        if(this instanceof DynamicsCompressorNode&&dest===this.context.destination){
          const meter=window.fieldMeter=this.context.createAnalyser();
          meter.fftSize=4096;connect.call(this,meter)
        }
        return connect.call(this,dest,...args)
      }
    }
    for(const k of ['expedition.v1','survey.v1','leather.1','tutorial.v1','mute','lastRun']){
     localStorage.setItem('goldmarsh.'+k,'2D preserved');
    }
  },nature||field||reserves||lesson);
  if(virtualLock)await page.addInitScript(()=>{
    let active=null;
    const changed=()=>setTimeout(()=>document.dispatchEvent(new Event('pointerlockchange')),0);
    Object.defineProperty(document,'pointerLockElement',{get:()=>active});
    Element.prototype.requestPointerLock=async function(){active=this;changed()};
    document.exitPointerLock=()=>{active=null;changed()}
  });
  if(plates)await page.addInitScript(require('./album-field-check.cjs').install);
  if(rill)await page.addInitScript(require('./rill-check.cjs').install);
  if(voices)await page.addInitScript(require('./voices-check.cjs').install);
  if(riverCrow)await page.addInitScript(require('./river-crow-check.cjs').install);
  if(scutes||ruff||calves||coats||hooves||contact||boughs||plates||riverCrow||wild||perch||lastSignal||reedCall||mapleOtter)await page.addInitScript(()=>{
    let n=714;
    Math.random=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)
  });
  await page.goto(pathToFileURL(file).href);
  const ev=(f,a)=>page.evaluate(f,a);
  assert(await ev(()=>!!window.review&&document.getElementById('boot').hidden),'renderer startup '+errors.join());
  if(reserves)await ev(require('./inquiry/stage.cjs'));
  if(reserves)await ev(()=>{
    // Both snapshots must contain a real value. Two undefined fields
    // otherwise compare equal even if health changed during a cut.
    review.readHealth=()=>{
      const value=review.c.frontier.health;
      if(!Number.isFinite(value))throw Error('missing expedition health');
      return value
    }
  });
  return {page,ev,step:n=>ev(n=>review.step(n),n),key:k=>page.keyboard.press(k)}
 }
 try{
  build('--test-page',file);
  const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
  assert(!html.includes('globalThis.review')&&!html.includes('src="art/')&&!html.includes('src="opening/'));
  assert(html.includes('<title>사냥꾼 이야기</title>')&&!html.includes('갈빛 사냥꾼'),'standalone title and credits');
  const {page,ev,key,step}=await open(plates||supplies||inquiry||quill||cuff||laces||mapleOtter||timekeeper||northBank||cairn||backtrack||lastLine||lastBook||coffee||firstCup||canyon||letters||heel||portrait?{hasTouch:true,viewport:{width:960,height:540}}:sujin||cup||reedCall?{hasTouch:true,viewport:{width:844,height:390}}:lastSignal||lastNight||winter||ruin||west||bank||gift||evening||supper?{hasTouch:true}:{});
  if(residents){
    await require('./residents/check.cjs')({ev,key});
    assert.deepEqual(errors,[]);return
  }
  if(music){
    await require('./music-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(jump){
    await require('./jump-check.cjs')({page,ev,key,step},open);
    assert.deepEqual(errors,[]);return
  }
  if(chill){
    await require('./chill-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(quick){
    await require('./trail-kit/quick-check.cjs')({page,ev,key,step},open);
    assert.deepEqual(errors,[]);return
  }
  if(quarry){
    await require('./quarry-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(bivouac){
    await require('./trail-kit/rest-check.cjs')({ev,key,step,page});
    assert.deepEqual(errors,[]);return
  }
  if(grill){
    await require('./grill-check.cjs')({ev,key,step,page});
    assert.deepEqual(errors,[]);return
  }
  if(scutes){
    await require('./scutes-check.cjs')({ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(ruff){
    await require('./wolf-coat-check.cjs')({ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(rill){
    await require('./rill-check.cjs')({ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(calves){
    await require('./first-coat-check.cjs')({ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(coats){
    await require('./bear-coat-check.cjs')({ev,key,step});
    await page.close();
    await require('./story-check.cjs')((await open()).page,true);
    assert.deepEqual(errors,[]);return
  }
  if(hooves){
    await require('./cloven-check.cjs')({ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(contact){
    await require('./contact-shade-check.cjs')({ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(boughs){
    await require('./boughs-check.cjs')({ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(plates){
    await require('./album-field-check.cjs')({ev,key,step,page});
    assert.deepEqual(errors,[]);return
  }
  if(voices){
    await require('./voices-check.cjs')({ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(paws){
    await require('./paws-check.cjs')({ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(riverCrow){
    await require('./river-crow-check.cjs')({ev,key,page,step});
    assert.deepEqual(errors,[]);return
  }
  if(relief){
    await require('./relief-check.cjs')({ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(supplies){
    await require('./trail-kit/check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(wayside){
    await require('./wayside-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(inquiry){
    await require('./inquiry/check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(predators){
    await require('./territory-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(swallows){
    await require('./bridge-wings-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(pool){
    await require('./veil-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(mapleOtter){
    await require('./otter-leaf-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(reedCall){
    await require('./first-night/reed-call-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(plot){
    await require('./story-check.cjs')(page);
    await page.close();
    await require('./update-check.cjs')(browser);
    assert.deepEqual(errors,[]);return
  }
  if(pictures){
    await page.close();
    await require('./first-night/picture-check.cjs')(await open({hasTouch:true,viewport:{width:960,height:540}}));
    assert.deepEqual(errors,[]);return
  }
  if(fenMap){
    await page.close();
    await require('./fen-map-check.cjs')(await open({hasTouch:true,viewport:{width:960,height:540}}));
    assert.deepEqual(errors,[]);return
  }
  if(seine){
    await require('./ferry/seine-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(timekeeper){
    await require('./silver-lake/timekeeper-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(northBank){
    await require('./silver-lake/still-water-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(cairn){
    await require('./solbaram/cairn-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(quill){
    await require('./two-quills-check.cjs')({page,ev,key,step});
    await page.close();
    await require('./ridge-return-check.cjs')(await open({hasTouch:true,viewport:{width:844,height:390}}));
    assert.deepEqual(errors,[]);return
  }
  if(cuff){
    await require('./solbaram/cuff-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(laces){
    await require('./solbaram/laces-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(backtrack){
    await require('./solbaram/turn-back-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(lastLine){
    await require('./last-cup/line-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(lastBook){
    await require('./last-cup/book-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(coffee){
    await require('./last-cup/coffee-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(firstCup){
    await require('./first-night/cup-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(canyon){
    await require('./canyon-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(letters){
    await require('./first-night/letters-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(portrait){
    await require('./first-night/portrait-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(heel){
    await require('./sujin/heel-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(sujin){
    await require('./sujin/check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(cup){
    await require('./last-cup-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(lastSignal){
    await require('./last-signal-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(lastNight){
    await require('./last-night-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(winter){
    await require('./winter-memory-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(supper){
    await require('./supper-check.cjs')({page,ev,key,step});
    await page.close();
    await require('./supper-album-check.cjs')(await open({hasTouch:true,viewport:{width:844,height:390}}));
    assert.deepEqual(errors,[]);return
  }
  if(evening){
    await require('./last-evening-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(gift){
    await require('./waterside-gift-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(denReturn){
    await require('./den-return-check.cjs')({page,ev,key,step});
    const timber=await open();
    await require('./pack-check.cjs')(timber);
    await timber.page.close();
    assert.deepEqual(errors,[]);return
  }
  if(bank){
    await require('./bank-eyes-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(west){
    await require('./west-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(perch){
    await require('./perch-check.cjs')({page,ev,key,step},open);
    assert.deepEqual(errors,[]);return
  }
  if(trunks){
    await require('./trunk-check.cjs')({page,ev,key,step});
    await page.close();
    await require('./tiger-path-check.cjs')(await open());
    assert.deepEqual(errors,[]);return
  }
  if(touchUI){
    await page.close();
    await require('./field-kit-check.cjs')(await open({viewport:{width:844,height:390},isMobile:true,hasTouch:true}));
    assert.deepEqual(errors,[]);return
  }
  if(boots){
    await require('./footsteps-check.cjs')({page,ev,key,step});
    await page.close();
    const snow=await open();
    await require('./snow-boots-check.cjs')(snow);
    await snow.page.close();
    const forest=await open();
    await require('./stems-check.cjs')(forest);
    await forest.page.close();
    await require('./soft-track-check.cjs')(await open());
    assert.deepEqual(errors,[]);return
  }
  if(notebook){
    await require('./casebook-check.cjs')({page,ev,key,step});
    await page.close();
    await require('./chapter-check.cjs')(await open({hasTouch:true,viewport:{width:844,height:390}}));
    assert.deepEqual(errors,[]);return
  }
  if(hiking){
    await require(wild?'./expedition-check.cjs':'./footpath-check.cjs')({page,ev,key,step},Number(process.argv[3])||917);
    assert.deepEqual(errors,[]);return
  }
  if(posting){
    await require('./waypost-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(hearing){
    require('./canopy-check.cjs')();
    const canopy=await open();
    await require('./pine-birds-check.cjs')(canopy);
    await canopy.page.close();
    const album=await open({hasTouch:true,viewport:{width:960,height:540}});
    await require('./album-check.cjs')(album);
    await album.page.close();
    await require('./listen-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(homes){
    await require('./den-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(history){
    await page.close();
    for(const test of ['report-check','watch-report-check','witness-check','ford-return-check','mallard-check','otter-report-check','spring-check','swan-check','ridge-check','honey-check','ford-check']){
      const pad=await open({hasTouch:true,viewport:{width:844,height:390}});
      await require('./'+test+'.cjs')(pad);
      await pad.page.close()
    }
    assert.deepEqual(errors,[]);return
  }
  if(harvest){
    await require('./harvest-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(spoor){
    await require('./spoor-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(keeps){
    await page.close();
    await require('./collection-check.cjs')(await open({hasTouch:true,viewport:{width:844,height:390}}));
    assert.deepEqual(errors,[]);return
  }
  if(lumber){
    await page.close();
    await require('./lumber-check.cjs')(await open({hasTouch:true,viewport:{width:844,height:390}}));
    assert.deepEqual(errors,[]);return
  }
  if(ferry){
    await page.close();
    await require('./ferry-check.cjs')(await open({hasTouch:true,viewport:{width:844,height:390}}));
    assert.deepEqual(errors,[]);return
  }
  if(talk){
    await require('./field-names-check.cjs')({page,ev,key,step});
    await page.close();
    await require('./talk-check.cjs')(await open({hasTouch:true,viewport:{width:844,height:390}}));
    assert.deepEqual(errors,[]);return
  }
  if(ruin){
    await require('./bunting-check.cjs')({ev,step,key,page});
    await require('./carving-check.cjs')({ev,step,key,page});
    await page.close();
    await require('./ruin-check.cjs')(await open({hasTouch:true,viewport:{width:844,height:390}}));
    assert.deepEqual(errors,[]);return
  }
  if(ending){
    await page.close();
    await require('./ending-check.cjs')(await open({hasTouch:true,viewport:{width:844,height:390}}));
    assert.deepEqual(errors,[]);return
  }
  if(crossing){
    await require('./crossing-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(fen){
    await page.close();
    await require('./seed-check.cjs')(await open({hasTouch:true,viewport:{width:844,height:390}}));
    await require('./fen-check.cjs')(await open({hasTouch:true,viewport:{width:844,height:390}}));
    assert.deepEqual(errors,[]);return
  }
  if(maple){
    await page.close();
    await require('./maple-check.cjs')(await open({hasTouch:true,viewport:{width:844,height:390}}));
    assert.deepEqual(errors,[]);return
  }
  if(fireside){
    await require('./fireside-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(lodge){
    await page.close();
    const shelter=await open({hasTouch:true,viewport:{width:844,height:390}});
    await require('./lodge-check.cjs')(shelter);
    await shelter.page.close();
    const sill=await open({hasTouch:true,viewport:{width:844,height:390}});
    await require('./sill-check.cjs')(sill);
    await sill.page.close();
    await require('./rear-check.cjs')(await open());
    assert.deepEqual(errors,[]);return
  }
  if(watch){
    await page.close();
    const lake=await open({hasTouch:true,viewport:{width:844,height:390}});
    await require('./watch-check.cjs')(lake);
    await lake.page.close();
    await require('./glass-check.cjs')(await open({hasTouch:true,viewport:{width:844,height:390}}));
    assert.deepEqual(errors,[]);return
  }
  if(signs){
    await page.close();
    const riverCase=await open({hasTouch:true,viewport:{width:844,height:390}});
    await require('./sign-check.cjs')(riverCase);
    await riverCase.page.close();
    const covey=await open();
    await require('./river-alarm-check.cjs')(covey);
    await covey.page.close();
    const leaves=await open({hasTouch:true,viewport:{width:844,height:390}});
    await require('./leaf-race-check.cjs')(leaves);await leaves.page.close();
    await require('./tree-study-check.cjs')(await open({hasTouch:true,viewport:{width:800,height:450}}));
    assert.deepEqual(errors,[]);return
  }
  if(river){
    for(const mode of ['avoid','aid']){
      const trial=mode==='avoid'?{page,ev,key,step}:await open();
      await require('./river-check.cjs')(trial,mode);
      await trial.page.close()
    }
    await require('./refill-check.cjs')(await open({hasTouch:true}));
    await require('./spring-water-check.cjs')(await open({hasTouch:true,viewport:{width:960,height:540}}));
    assert.deepEqual(errors,[]);return
  }
  if(optics){
    await require('./optics-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(reserves){
    await require('./reserve-check.cjs')({page,ev,key,step});
    assert.deepEqual(errors,[]);return
  }
  if(field){
    await require('./scope-check.cjs')({page,ev,key,step});
    await page.close();
    const camp=await open();
    await require('./pitch-check.cjs')(camp);
    await camp.page.close();
    const upgrades=await open();
    await require('./upgrade-check.cjs')(upgrades);
    await upgrades.page.close();
    const range=await open();
    await require('./range-check.cjs')(range);
    await range.page.close();
    const armory=await open();
    await require('./armory-check.cjs')(armory);
    assert.deepEqual(errors,[]);return
  }
  await require('./sky-check.cjs')(ev);
  assert(await ev(()=>{
   const {c}=review,d=Districts.areas[0];
   const local=p=>Districts.index(p.x,p.y)===0;
   return [d.l,d.t,d.r,d.b].join()==='-1440,-1620,2400,540'&&
    Crossings.spans.filter(local).length===27&&Terrain.falls.filter(local).length===3&&
    c.journey.camps.filter(local).length===10&&Villagers.folks.filter(local).length===3&&
    c.hero.x===230&&c.hero.y===455&&c.journey.car.x===178&&c.journey.car.y===478&&
    !c.wallet.gold&&!c.wallet.items.length&&review.ui.mode==='ready';
  }),'original boundaries and arrival');
  assert(await ev(()=>{
    const {v,draw}=review;
    for(const quality of [0,2,1]){
      v.qualityMode(quality);draw(true);
      if(!v.uniforms.sunDepth.value.isDepthTexture||
         v.uniforms.sunDepth.value.image.width!==[640,1024,1536][quality]||
         v.gpu.getRenderTarget()!==null||v.scene.overrideMaterial||
         v.gpu.getContext().getError())return false
    }
    return v.scene.children.some(o=>o.name==='grove'&&o.castShadow&&o.layers.isEnabled(1))
  }),'shadow map, world and postprocessing at all resolutions');
  if(nature){
    await require('./nature-check.cjs')({ev,key,step});
    await require('./fauna-check.cjs')(ev);
    await require('./beaver-check.cjs')({ev});
    await require('./bank-check.cjs')(ev);
    await require('./otter-check.cjs')(ev);
    await require('./root-check.cjs')(ev);
    await require('./rub-check.cjs')(ev);
    await require('./habitat-check.cjs')(ev);
    await page.close();
    const grove=await open();
    await require('./grove-check.cjs')(grove);
    await grove.page.close();
    const photos=await open();
    await require('./camera-check.cjs')(photos);
    assert.deepEqual(errors,[]);
    return
  }
  if(lesson){
    const replay=await open();
    await require('./mentor-check.cjs')(replay);
    await require('./alongside-check.cjs')(replay.ev);await replay.page.close();
    const touch=await open({hasTouch:true,viewport:{width:844,height:390}});
    await require('./mentor-check.cjs')(touch,true);await touch.page.close()
  }
  await page.mouse.click(640,614);await step(.2);
  assert(await ev(()=>review.c.tale.modal.film==='prologue'));
  await key('Enter');await step(.04);
  assert(await ev(()=>!!review.c.tutorial?.first&&review.c.marks.length===1),'first lesson');
  await page.keyboard.down('w');await step(.32);await page.keyboard.up('w');
  assert(await ev(()=>review.s.travel>.6&&review.c.hero.y<455),'W toward heading');
  await key('q');await step(.3);
  assert(await ev(()=>review.s.track));
  // Stage the two stops beside the bridge. All investigation timers,
  // collisions, the rifle ray and the knife use the actual play loop.
  await ev(()=>{
   const {s,c,step}=review;
   window.walkToTestPoint=(x,y)=>{Object.assign(c.hero,{x,y});step(.12)};
   for(const a of c.quest.sites){
    walkToTestPoint(a.x,a.y);step(.22);
    if(!c.reading||a.found)throw Error('premature clue');
    step(.42);
    if(!a.found)throw Error('clue not recorded');
   }
   const a=c.marks[0];
   window.faceTestAnimal=()=>{
    const {e,game}=review;
    const p=game.animals.center(a),dx=p.x-e.position.x,dz=p.z-e.position.z;
    s.pitch=Math.atan2(p.y-e.position.y,Math.hypot(dx,dz));s.yaw=Math.atan2(dx,-dz);
    game.camera(0);game.target()
   };
   for(let k=0;k<12;k++){
    const x=a.x+76*Math.sin(k*Math.PI/6),y=a.y+76*Math.cos(k*Math.PI/6);
    if(c.collider(x/8,y/8)||Marsh.wet(x,y))continue;
    walkToTestPoint(x,y);step(.28);faceTestAnimal();
    if(c.hover===a)break
   }
   if(c.hover!==a)throw Error('3D stag ray');
  });
  await page.mouse.click(640,360,{button:'right'});await step(.55);
  const fov=await ev(()=>review.e.fov);
  await page.mouse.wheel(0,-120);await page.keyboard.down('Shift');await step(1.3);
  assert(await ev(f=>review.e.fov<f&&review.s.breath<.9&&review.c.focus>.9,fov),'focus and zoom');
  await ev(()=>{faceTestAnimal();review.draw()});
  assert(await ev(()=>review.s.hit&&review.c.hover===review.c.marks[0]));
  await page.mouse.click(640,360);await page.keyboard.up('Shift');await step(2.35);
  assert(await ev(()=>review.c.bodies[0]?.fall===1&&review.s.ammo===4),'rifle shot');
  assert(await ev(()=>review.s.aiming&&review.s.aim===1),'keep scope after impact marker fades');
  // Approach from a different angle than the overhead edition's fixed
  // dressing spot. A held movement key must not walk us to that spot.
  const position=()=>ev(()=>[review.c.hero.x,review.c.hero.y,review.s.x,review.s.z,review.s.travel]);
  await ev(()=>{const b=review.c.bodies[0];walkToTestPoint(b.x-19.5,b.y+16.5)});
  const beside=await position();
  await page.keyboard.down('w');await key('e');
  assert(await ev(()=>{
    const {c}=review;
    return c.work?.t===0&&c.work.body===c.bodies[0]&&!c.approach&&!c.walk
  }),'dressing starts immediately at the interaction point');
  await step(3);await page.keyboard.up('w');
  assert.deepEqual(await position(),beside,'no travel during dressing with W held');
  assert(await ev(()=>review.c.work?.active?.waiting),'practice knife stop');
  const grip=()=>ev(()=>review.v.handScene.getObjectByName('Skinning knife').position.toArray());
  const knifeReady=await grip();
  await key('e');
  await step(.14);
  assert.notDeepEqual(await grip(),knifeReady,'knife reacts to a successful stroke');
  await ev(()=>{const w=review.c.work,b=w.checks[1];review.step(b.start+b.sweep*b.center-w.t)});
  await key('e');await ev(()=>review.step(10.66-review.c.work.t));
  assert(await ev(()=>review.v.handScene.getObjectByName('Leather tie').visible),'roll and tie');
  await step(1.25);
  assert(await ev(()=>review.c.tutorial.pelt?.damage===0&&review.c.meals.stock.raw===1),'perfect practice hide');
  assert.deepEqual(await position(),beside,'dressing leaves the hunter at the same position');
  await key('g');await step(1.15);await key('g');
  const grilling=()=>ev(()=>{
   const root=review.v.scene.getObjectByName('Portable grill');
   const site=review.c.meals.cook.site,feet=root.children.filter(o=>o.name==='Stove foot');
   if(feet.length!==4||feet.some((o,i)=>Math.abs(root.position.y+o.position.y-site.legs[i])>.001))
    throw Error('stove feet not on terrain');
   const axle=root.getObjectByName('Rotisserie'),joint=axle.getObjectByName('Roasting meat');
   let color;
   joint.userData.bites[0].traverse(o=>{if(o.isMesh&&!color)color=Array.from(o.geometry.attributes.color.array.slice(0,24))});
   return {visible:root.visible&&axle.visible,y:axle.position.y,angle:axle.rotation.x,color}
  });
  await step(.78);
  const raw=await grilling();
  await ev(()=>review.step(Supplies.ending+.2-review.c.meals.cook.time));
  const browned=await grilling();
  assert(raw.visible&&browned.visible&&raw.angle-browned.angle>11,'turn spit twice');
  assert.notDeepEqual(raw.color,browned.color,'meat browns over the coals');
  await key('g');await step(.67);
  assert((await grilling()).y>browned.y+.03,'lift cooked joint from the grate');
  await step(3.63);
  assert(await ev(()=>review.c.tutorial.roasted),'cook');
  const gesture=async(key,type)=>{
   const sample=async time=>ev(([k,t,type])=>{
     const {s,v,step}=review;
     step(t-(s.meal?.time||0));
     const group=v.handScene.getObjectByName('Provisions');
     const visible=group.children.filter(n=>n.isGroup&&n.visible);
     const empty=type==='drink'&&t>=2.57;
     if(s.meal?.type!==type||!group.visible||visible.length!==(empty?0:1)||(!empty&&visible[0].name!==k))
       throw Error('missing gesture '+k+' at '+t);
     const item=group.getObjectByName(k),{bites,bone}=item.userData;
     return {x:group.position.x,y:group.position.y,z:group.position.z,tilt:group.rotation.x,height:item.scale.y,
       pouring:v.handScene.getObjectByName('Drinking stream').visible,duration:s.meal.duration,
       parts:bites?.map(p=>Number(p.visible)).join(''),bone:bone?.position.toArray(),
       left:v.handScene.getObjectByName('Left hand').getObjectByName('Open palm').scale.x,
       right:v.handScene.getObjectByName('Right hand').getObjectByName('Open palm').scale.x}
   },[key,time,type]);
   const first=await sample(.34);
   let rest=first;
   if(type==='eat'){
    assert.equal(first.parts,'111');
    for(const [t,parts] of [[.74,'011'],[1.63,'001'],[2.52,'000']]){
      const bite=await sample(t);assert.equal(bite.parts,parts,key+' at '+t);
      rest=await sample(t+.17);
      for(const hand of [bite,rest]){
       assert(Math.abs(hand.z-first.z)<.003,'steady depth throughout '+key);
       assert(Math.hypot(hand.x-first.x,hand.y-first.y)<.012,'small hand motion '+key)
      }
      assert(Math.abs(bite.tilt-rest.tilt)>.004,'subtle movement at each bite')
    }
    if(['roast','char'].includes(key)){
     assert(rest.bone&&rest.parts==='000','only a bone remains');
     const thrown=await sample(3.46);
     assert(thrown.bone[0]>.2&&thrown.bone[2]<-.2,'throw the bone')
    }
   }else{
    if(type==='drink')assert.deepEqual([first.left,first.right],[1,-1],'thumbs outward');
    assert.equal(first.duration,3);
    assert(!first.pouring,'raise before pouring');
    for(const t of [.54,.7,1,1.26,1.58,1.83,2.12,2.36,2.55]){
      const next=await sample(t);
      assert(next.pouring&&next.tilt>=rest.tilt,'continuous drink '+key+' at '+t);
      if(type==='drink')assert(next.height<rest.height,'water drains steadily');
      rest=next
    }
    assert(!(await sample(2.8)).pouring,'stop pouring on the way down')
   }
   await step(.65);
   assert(await ev(()=>!review.c.meals.action&&!review.s.meal&&!review.v.handScene.getObjectByName('Field hands').visible),'lower hands '+key)
  };
  await key('i');await step(.1);await key('Enter');await gesture('roast','eat');
  assert(await ev(()=>review.c.tutorial.ate),'eat');
  await ev(()=>walkToTestPoint(Supplies.river.x,Supplies.river.y));
  await key('f');await gesture('drink','drink');await key('t');await step(2.1);
  assert(await ev(()=>review.c.tutorial.filled),'river');
  await page.keyboard.down('Alt');await step(.1);
  const pt=await ev(()=>{
    const w=review.c.meals.wheel,p=w.points.find(p=>p.key==='water');
    if(!w.relative)return p;
    // When the game owns the pointer there is no absolute cursor on the wheel.
    const k=document.getElementById('field').getBoundingClientRect().width/960;
    document.dispatchEvent(new MouseEvent('mousemove',{bubbles:true,
      movementX:Math.round((p.x-w.x-w.dx)*k),movementY:Math.round((p.y-w.y-w.dy)*k)}));
    return null
  });
  if(pt)await page.mouse.move(pt.x*4/3,pt.y*4/3);
  assert.equal(await ev(()=>review.c.meals.wheel.selected),'water');
  await page.keyboard.up('Alt');await gesture('water','sip');
  assert(await ev(()=>!!review.c.tutorial.result),'water wheel');
  await key('Enter');await step(.2);
  assert(await ev(()=>!review.c.tutorial&&review.c.hero.x===230&&review.c.tale.guided&&review.c.wallet.items.length===0),'practice isolated');
  await ev(()=>{review.c.meals.stock.raw=2;walkToTestPoint(240,411)});
  await key('g');await step(.15);
  assert(await ev(()=>!review.c.meals.cook&&review.c.meals.notice.includes('평평한')&&review.c.meals.stock.raw===2),
   'no stove or lost portion on water');
  // Reproduce the riverbank ledge where the right sleeve crossed a rock.
  await ev(()=>{review.s.yaw=-.48;walkToTestPoint(223.56,442.63)});await step(.5);
  const stance=await position();
  await key('g');await step(1.23);await key('g');await step(.9);
  assert(await ev(()=>{
   const {v,c,s}=review,site=c.meals.cook.site;
   const cover=v.coverNear(s.x,s.z),right=v.scene.getObjectByName('Portable grill').getObjectByName('Right hand');
   const p=right.getWorldPosition(right.position.clone());
   return new Set(site.legs).size===1&&cover.length>0&&cover.every(b=>
    b.top<p.y-.05||Math.abs(p.x-b.x)>b.w+.05||Math.abs(p.z-b.z)>b.d+.05)
  }),'flat stove placement with room for the hand by the river');
  const stoveLocation=()=>ev(()=>review.v.scene.getObjectByName('Portable grill').position.toArray());
  const onGround=await stoveLocation();
  await key('g');await step(1.1);
  assert(await ev(()=>review.c.meals.cook.outcome==='early'&&review.c.meals.stock.raw===2),'undercooked portion returned');
  await key('g');await step(6.35);
  assert(await ev(()=>review.c.meals.cook.outcome==='char'&&review.c.meals.stock.raw===1&&review.c.meals.stock.char===1),
   'overcooked portion consumed once');
  assert.deepEqual(await stoveLocation(),onGround,'turning the crank never moves the stove');
  await step(4.3);
  assert(await ev(()=>review.c.meals.cook?.stage==='result'),'leave the stove open for the next serving');
  await key('Escape');await step(.75);
  assert(await ev(()=>!review.c.meals.cook&&!review.v.scene.getObjectByName('Portable grill').visible),'put away stove');
  assert.deepEqual(await position(),stance,'stove placement leaves player position intact');
  await ev(()=>walkToTestPoint(230,455));await step(.5);
  for(const item of ['rice','berry','char']){
   await ev(k=>{
    const m=review.c.meals;
    m.stock[k]=2;m.fullness=50;m.act('pack');m.act('item-'+k)
   },item);
   await step(.08);await key('Enter');await gesture(item,'eat');
   assert.equal(await ev(k=>review.c.meals.stock[k],item),1,'consume only one '+item)
  }
  await ev(()=>{
   const {s,c}=review,m=c.meals;
   for(const k of ['roast','rice','berry','char','water']){
     m.stock[k]=k==='water'?600:2;
     m.fullness=k==='water'?50:99.8;m.hydration=k==='water'?100:50;
     const count=m.stock[k];
     m.act('pack');m.act('item-'+k);m.act('use');
     if(m.action||!m.pack?.message.includes(k==='water'?'수분':'배가')||count!==m.stock[k])throw Error('refused '+k);
     m.act('close')
   }
   m.fullness=m.hydration=46;s.yaw=0
  });
  for(const k of ['rice','water']){
   const start=await position();
   await page.keyboard.down('w');await key('i');
   await ev(k=>review.c.meals.act('item-'+k),k);await key('Enter');
   await page.keyboard.down('Shift');await step(.4);await key('x');await key('r');await key('z');
   assert(await ev(k=>review.c.meals.action?.key===k&&!review.c.returning&&!review.s.aiming&&
      !review.s.reload&&!review.c.hero.running,k),'no competing action while eating');
   await page.keyboard.up('Shift');await page.keyboard.up('w');
   assert(Math.abs((start[1]-(await position())[1])/8-.4*1.46)<.001,'walking with '+k);
   await step(3.1);
   await ev(()=>walkToTestPoint(230,455))
  }
  await ev(()=>{walkToTestPoint(230,423);review.c.meals.hydration=100});
  await key('f');
  assert(await ev(()=>!review.c.meals.action&&review.c.meals.notice.includes('수분')),'refuse stream');
  await ev(()=>{review.c.meals.hydration=60;review.s.yaw=-.86});
  const wakes=()=>ev(()=>review.v.uniforms.wakes.value.map(p=>p.z));
  const still=await wakes();
  await key('f');await step(.22);
  const scoop=await wakes();
  assert.equal(scoop.filter((time,i)=>time!==still[i]).length,1,'scooping makes a ripple');
  await step(1.2);
  assert.deepEqual(await wakes(),scoop,'one ripple per scoop');
  await step(1.7);
  await ev(()=>walkToTestPoint(230,455));
  console.log('제자리 세 입 · 3초 연속 음수 · 뼈 던지기 · 추적 속도 보행 · 포만과 수분 제한 · 칼질과 가죽 말기');
  await ev(()=>{review.s.yaw=0});
  await page.keyboard.down('w');await step(.4);await page.keyboard.up('w');
  assert(await ev(()=>review.c.mode==='play'&&review.c.hero.y<454),'walking out of lesson');
  await page.keyboard.down('s');await step(.4);await page.keyboard.up('s');
  assert(await ev(()=>!review.c.journey.near()),'no vehicle action at the trailhead');
  console.log('연습 9단계 · 걷기 · 3D 조준과 무두질 · 요리와 물');
  if(lesson){assert.deepEqual(errors,[]);return}
  await ev(()=>{
   walkToTestPoint(178,455);
   review.s.yaw=Math.PI;review.step(1.4,{x:0,z:1,shift:false})
  });
  await key('j');await step(.1);
  assert(await ev(()=>{
    const {c,v}=review,j=c.journey;
    return c.hero.y>455&&c.hero.y<468&&!j.near()&&!j.panel&&!j.mounted&&
     j.car.x===178&&j.car.y===478&&!!v.scene.getObjectByName('지프')&&!v.scene.getObjectByName('운전석')
  }),'parked jeep is scenery only');
  await ev(()=>{review.s.yaw=0;review.step(4.8,{x:0,z:1,shift:false})});
  assert(await ev(()=>review.c.hero.y<375&&!review.c.journey.mounted),'walk across south bridge');
  await ev(()=>walkToTestPoint(102,-57));await key('j');await step(.1);await key('1');await step(3.1);
  assert(await ev(()=>review.c.pitching&&review.c.journey.camps[0].fire===0),'unroll tent before lighting');
  await step(2.7);
  assert(await ev(()=>!review.c.journey.busy&&review.c.journey.camps[0].fire>0),'make fire');
  await ev(()=>{
    const {v,c,step,draw}=review,site=c.journey.camps[0];
    const sparks=v.scene.getObjectByName('불티'),flames=v.scene.getObjectByName('불길과 숯불');
    const first=sparks.instanceMatrix.array.slice(0,16);
    step(.15);
    if(!sparks.visible||sparks.count<10||flames.count<50||
       first.every((n,i)=>n===sparks.instanceMatrix.array[i]))throw Error('moving embers');
    // The batch also holds the permanent village fires. Count only the
    // particles above this particular stone ring when removing its fuel.
    const local=m=>{
      let n=0;
      const a=m.instanceMatrix.array;
      for(let i=0;i<m.count;i++){
        if(Math.hypot(a[i*16+12]-site.x/8-2.25,a[i*16+14]-site.y/8+.49)<2.7)n++
      }
      return n
    };
    const fuel=site.fire;
    if(local(sparks)<10||local(flames)<50)throw Error('unlit fire at the new camp');
    site.fire=0;draw(true);
    if(local(sparks)||local(flames))throw Error('campfire without fuel');
    site.fire=fuel;draw(true);
    if(local(sparks)<10||local(flames)<50)throw Error('campfire relight')
  });
  console.log('물을 뜰 때 한 번 퍼지는 파문 · 모닥불과 불티 움직임 · 소화와 재점화');
  const heading=await ev(()=>[review.s.yaw,review.s.pitch]);
  await key('j');await key('2');await key('4');await step(.04);await step(.81);
  const viewAtRest=()=>ev(()=>{
   const {s,e,c,game,ui}=review;
   game.look(1,.4);
   return {heading:[s.yaw,s.pitch],offset:Math.hypot(e.position.x-s.x,e.position.z-s.z),
    height:e.position.y-s.y,fov:e.fov,mode:ui.mode,waiting:!!c.journey.rest}
  });
  const rising=await viewAtRest();
  assert(rising.waiting&&rising.mode==='play'&&rising.offset>3&&rising.height>1.6,'leave first-person at camp');
  await step(1.85);
  const wide=await viewAtRest();
  assert(wide.height>rising.height+1&&wide.offset>rising.offset+1&&wide.fov>60,'moving wide shot');
  await step(1.53);
  assert.deepEqual((await viewAtRest()).heading,heading,'look input does not turn the hunter during sleep');
  const pose=()=>ev(()=>[...review.e.position.toArray(),...review.e.quaternion.toArray(),
   review.e.fov,review.skyState(review.c).ms,...review.v.uniforms.lunarDir.value.toArray()]);
  await step(1.2);
  const held=await pose(),live=await ev(()=>review.s.time);
  await step(2.89);
  assert.deepEqual(await pose(),held,'still horizon and camera for the last three seconds');
  assert(await ev(()=>review.s.time)>live+2.8,'landscape remains animated');
  await step(.09);
  const awake=await ev(()=>{
   const {e,s,c}=review;
   return !c.journey.rest&&Math.hypot(e.position.x-s.x,e.position.z-s.z)<.001&&
    Math.abs(e.position.y-s.y-1.61)<.05&&Math.abs(e.fov-57)<.01&&
    Math.abs(e.rotation.x-s.pitch)<.002&&Math.abs(e.rotation.y+s.yaw)<.002
  });
  assert(awake,'first-person eye and field of view restored');
  assert(await ev(()=>review.v.mode===2&&Fauna.period(review.c)==='night'),'sleep');
  const night=await ev(()=>review.skyState(review.c));
  await key('j');await key('2');await key('1');await step(3.05);
  const beforeDawn=await ev(()=>review.skyState(review.c).ms);
  await step(.1);
  const afterDawn=await ev(()=>review.skyState(review.c).ms);
  assert(beforeDawn>night.ms&&afterDawn>beforeDawn&&afterDawn-beforeDawn<40*60000,'no day jump at rest handoff');
  await step(5.36);
  const dawn=await ev(()=>review.skyState(review.c));
  assert.equal(dawn.day,night.day+1,'one calendar day after sleeping');
  assert(dawn.ms>afterDawn&&dawn.night===0,'dawn after the night');
  console.log('시간 보내기 · 야영지 원경 · 눈높이와 시선 복귀');
  const fronts=await ev(()=>{
    function count(x,y){
     const s={hero:{x,y},day:1,dayLength:1080,journey:{mornings:0},runSeed:57,focus:0,now:0,phase:0,sun:Daylight.path(0)};
     Weather.reset(s);
     let wet=false,showers=0,snow=false;
     for(let i=0;i<1128;i++){
      s.now=s.phase=i;s.sun=Daylight.path(i/s.dayLength);
      Weather.step(s,1);
      if(!wet&&s.weather.rain>.12)showers++;
      wet=s.weather.rain>.12;
      if(s.weather.snow>.21)snow=true
     }
     return {showers,snow}
    }
    return [count(230,455),count(-150,-1380)]
  });
  assert.equal(fronts[0].showers,2,'two rainy spells over four lowland fronts');
  assert(fronts[1].snow,'mountain snow preserved');
  await ev(()=>walkToTestPoint(431,238));await key('e');await step(1);
  assert(await ev(()=>review.c.book.contact?.name==='윤호'),'resident');
  await ev(()=>{
   const {c,v,step}=review,npc=c.book.contact;
   const rig=v.scene.children.find(o=>o.isGroup&&o.position.x===npc.x/8&&o.position.z===npc.y/8&&o.getObjectByName('Eyes'));
   if(!rig)throw Error('missing resident');
   const eyes=rig.getObjectByName('Eyes'),samples=new Set();
   for(let i=0;i<9;i++){
     step(1/60);
     const h=eyes.getWorldPosition(rig.position.clone()).y-rig.position.y;
     if(Math.abs(h-1.61)>.055)throw Error('resident eye level '+h);
     samples.add(h.toFixed(6))
   }
   if(samples.size<7)throw Error('stepped resident pose')
  });
  await key('e');await step(.1);
  assert(await ev(()=>Requests.job(review.c)?.name==='첫 물살'),'accept');
  await key('m');await step(.15);assert(await ev(()=>review.c.atlas.opened));
  await key('m');await key('n');await step(.15);assert(await ev(()=>review.c.book.opened));
  await key('n');await key('l');await step(.15);assert(await ev(()=>review.c.book.tab===4));
  await key('l');await step(.15);await key('p');await step(.15);
  assert(await ev(()=>review.c.paused&&review.ui.mode==='menu'),'pause');
  const seed=await ev(()=>review.c.runSeed);
  await page.reload();await key('Enter');await step(.2);
  assert(await ev(n=>{
   const {c}=review;
   return n===c.runSeed&&Requests.job(c)?.name==='첫 물살'&&!c.paused&&!c.tutorial&&c.journey.camps[0].built&&
    Object.keys(localStorage).filter(k=>k.startsWith('goldmarsh.')).every(k=>localStorage.getItem(k)==='2D preserved')&&
    localStorage.getItem('fp.goldmarsh.expedition.v1')&&!!localStorage.getItem('fp.goldmarsh.survey.v1')
  },seed),'save isolation and resume');
  await ev(()=>{
   const {s,c,step}=review;
   c.frontier.permit=0;c.hintTime=0;Object.assign(c.hero,{x:-1439.9,y:65});s.yaw=-Math.PI/2;
   step(.4,{x:0,z:1,shift:false});
   if(c.hero.x< -1440||!c.alert.includes('여울강'))throw Error('locked crossing');
   c.frontier.permit=1;
   step(.4,{x:0,z:1,shift:false});
   if(c.hero.x>=-1440)throw Error('unlocked crossing')
  });
  // A previous release could save a player mid-drive, with pelts in the
  // vehicle. Resume on foot without moving their quest back to the start.
  // Return to the title first, so pagehide does not overwrite the fixture.
  await page.reload();
  await ev(()=>{
   const key='fp.goldmarsh.expedition.v1',p=JSON.parse(localStorage.getItem(key));
   if(p.car)throw Error('new save retained vehicle state');
   Object.assign(p.hero,{x:430,y:238});
   p.car={x:430,y:238,driving:true,hx:1,hy:0,fuel:.2,reserve:0,spin:5};
   localStorage.setItem(key,JSON.stringify(p));
   localStorage.setItem('fp.goldmarsh.leather.1',JSON.stringify({gold:42,items:[],
     stores:{jeep:[{kind:'fox',damage:17}],brook:[{kind:'deer',damage:20}]}}))
  });
  for(let i=0;i<2;i++){
   await page.reload();await key('Enter');await step(.12);
   assert(await ev(n=>{
    const {c}=review,j=c.journey,b=c.wallet;
    Expedition.save(c);
    return c.runSeed===n&&Requests.job(c)?.name==='첫 물살'&&!j.mounted&&j.car.x===178&&
      Math.hypot(c.hero.x-430,c.hero.y-238)<2&&b.gold===42&&b.items.length===1&&
      b.items[0].kind==='fox'&&b.items[0].damage===17&&!b.stores.jeep?.length&&b.stores.brook.length===1
   },seed),'legacy expedition resumes on foot with cargo exactly once')
  }
  console.log('지프 소품과 이전 저장 · 도보 통행 · 쉼터 · 의뢰와 이야기 수첩 · 저장 격리 · 경계');
  await page.close();
  const pc=await open();
  const mouseLock=on=>pc.page.waitForFunction(expected=>
   (document.pointerLockElement===document.querySelector('#field'))===expected,on,{timeout:4000});
  const view=()=>pc.ev(()=>[review.s.yaw,review.s.pitch]);
  await pc.page.mouse.click(640,614);await mouseLock(true);
  // A first visit waits twice for the whistle and once for the glove.
  for(const [seconds,answer,prompt] of [[9,'o',1],[16,'o',2],[13,'e',3]]){
     await pc.step(seconds);
     assert.equal(await pc.ev(()=>review.c.tale.modal?.prompt),prompt);
     await mouseLock(true);
     await pc.key(answer)
  }
  await pc.step(10.5);
  assert(await pc.ev(()=>review.ui.playing&&!!review.c.tutorial));
  await mouseLock(true);
  const initial=await view();
  await pc.page.mouse.move(750,537,{steps:3});
  const turned=await view();
  assert(turned[0]>initial[0]&&turned[1]>initial[1],'button-free mouse look after prologue');
  await pc.key('k');await pc.key('m');await mouseLock(false);
  const reading=await view();
  await pc.page.mouse.move(455,530);
  assert.deepEqual(await view(),reading,'no camera movement on map');
  await pc.key('m');await mouseLock(true);
  await pc.page.mouse.move(550,530,{steps:3});
  assert.notEqual((await view())[0],reading[0],'button-free mouse look after map');
  // Chrome may release pointer lock on Escape. Check both edges of one
  // physical press, then verify the lock survives the following frame.
  const escapeToField=async label=>{
   const playing=()=>pc.ev(()=>review.ui.mode==='play'&&review.ui.playing&&!review.c.paused&&document.querySelector('#panels').hidden);
   await pc.page.keyboard.down('Escape');
   await pc.step(.05);
   assert(await playing(),label+' Escape closes without opening the pause menu');
   await pc.page.keyboard.up('Escape');await mouseLock(true);
   await pc.step(.1);
   assert(await playing(),label+' stays in play after keyup');
   assert(await pc.ev(()=>document.pointerLockElement===document.querySelector('#field')),label+' restores mouse capture')
  };
  for(const k of ['i','n','m','l','j']){
   if(k==='j')await pc.ev(()=>{Object.assign(review.c.hero,{x:268,y:250});review.step(.15)});
   await pc.key(k);await pc.step(.08);await mouseLock(false);
   assert(await pc.ev(k=>{
    const {c,ui}=review;
    return ui.mode==='panel'&&!!({i:c.meals.pack,n:c.book.opened&&c.book.tab===0,m:c.atlas.opened,
      l:c.book.opened&&c.book.tab===4,j:c.journey.panel===c.camp})[k]
   },k),k+' opens its own panel');
   await escapeToField(k)
  }
  await pc.key('Escape');await mouseLock(false);await pc.step(.08);
  assert(await pc.ev(()=>review.ui.mode==='menu'&&review.c.paused),'Escape in the field pauses');
  await escapeToField('pause menu');
  console.log('I · N · M · L · J 닫기와 마우스 고정 복구 · Esc 일시정지와 재개');
  await pc.key('p');await mouseLock(false);
  await pc.ev(()=>{document.querySelector('#field').requestPointerLock=undefined});
  await pc.key('Enter');await mouseLock(false);
  const unlocked=await view();
  await pc.page.mouse.move(690,467,{steps:3});
  assert.notDeepEqual(await view(),unlocked,'button-free mouse look without pointer lock support');
  const measured=await pc.ev(()=>{
    const {c,s,game}=review,p=c.hero;
    const sample=({run=false,hide=false,track=false,scope=false,focus=false,water=false,diagonal=false})=>{
      let x=230,y=455;
      if(water){
        for(y=410;y>370;y--)if(Marsh.wet(x,y)&&Marsh.wet(x,y-6)&&!c.collider(x/8,y/8)&&!c.collider(x/8,(y-6)/8))break;
        if(y===370)throw Error('missing shallow water')
      }
      Object.assign(p,{x,y,stamina:1,exhausted:false,stride:0});
      Object.assign(c,{tracking:track,lens:scope?{}:null,focus:focus?1:0});
      Object.assign(s,{x:x/8,z:y/8,yaw:0,crouch:hide,aim:scope?1:0,aiming:scope,focus:c.focus});
      for(let i=0;i<15;i++)game.update(1/60,{x:diagonal?1:0,z:1,shift:run||focus},true);
      const metres=Math.hypot(p.x-x,p.y-y)/8;
      if(!water&&!scope&&Math.abs(s.stride-metres*Math.PI/(run?1.18:hide||track?.72:.89))>.001)throw Error('stride');
      if(run&&Math.abs(p.stamina-(1-.106/4))>.0001)throw Error('sprint stamina');
      return +(metres*4).toFixed(4)
    };
    return [sample({}),sample({run:true}),sample({hide:true}),sample({track:true}),
      sample({hide:true,track:true}),sample({diagonal:true}),sample({water:true}),
      sample({scope:true}),sample({scope:true,focus:true})];
  });
  assert.deepEqual(measured,[2.92,5.43,1.46,1.46,1.46,2.92,1.9564,1.15,.368]);
  console.log('마우스 시점 · 휘파람과 장갑 · 지도 복귀 · 포인터 고정 미지원 · 속도(m/s)',measured,virtualLock?'포인터 고정 모의 검사':'브라우저 포인터 고정');
  const shaded=await pc.ev(()=>{
    const {v,c,s,step}=review;
    Object.assign(c.hero,{x:483,y:388});Object.assign(s,{yaw:-.103,pitch:.098,stowed:true});
    step(.6);v.light(0);Object.assign(c.weather,{cover:0,fog:0});
    const gl=v.gpu.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight/2;
    function ground(){
      v.paint(5,true);
      const a=new Uint8Array(4*w*h);
      gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a);return a
    }
    const on=ground();
    // Keep the same trees in view but omit them from the light camera.
    for(const m of v.scene.children)if(m.name==='grove'){
      m.layers.disable(1);m.castShadow=false
    }
    const off=ground();
    let count=0;
    for(let i=0;i<on.length;i+=4)if(off[i]-on[i]>12)count++;
    return count
  });
  assert(shaded>500,'real-time canopy shadow on the ground');
  console.log('주민 눈높이와 연속 동작 · 화질 3단계 · 자작나무 그림자 비교',shaded,'pixels');
  await pc.page.close();
  const mobile=await open({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const tap=async(x,y)=>{
   const [u,v]=await mobile.ev(([x,y])=>{
     const r=document.querySelector('#field').getBoundingClientRect();return [r.x+x*r.width/960,r.y+y*r.height/540]
   },[x,y]);
   await mobile.page.touchscreen.tap(u,v);await mobile.step(.16)
  };
  await tap(480,460);await mobile.key('Enter');await mobile.step(.16);await tap(889,117);
  await tap(225,392);
  assert(await mobile.ev(()=>review.ui.touch&&review.s.track&&!review.c.tutorial),'touch tracking');
  const lensTap=await mobile.ev(()=>{const b=review.ui.buttons.find(b=>b.id==='KeyK');return [b.x+b.w/2,b.y+b.h/2]});
  await tap(...lensTap);
  assert(await mobile.ev(()=>review.c.lens?.photo),'touch camera');
  await mobile.page.waitForFunction(()=>review.game.photos.load().ready);
  await tap(898,194);await tap(786,358);
  await mobile.page.waitForFunction(()=>!review.game.photos.load().saving);
  await tap(769,47);
  assert(await mobile.ev(()=>review.ui.mode==='album'&&review.s.ammo===5&&review.game.photos.load().frames.length===1),'touch photo album');
  await tap(865,61);await tap(877,442);await mobile.step(.28);
  assert(await mobile.ev(()=>review.ui.playing&&!review.c.lens),'return to field');
  await tap(841,47);assert(await mobile.ev(()=>review.c.atlas.opened),'touch map');
  await mobile.page.close();
  const marsh=await open();
  await require('./nature-check.cjs')(marsh);
  await marsh.page.close();
  const quests=await open();
  const report=await require('./quest-check.cjs')(quests.page);
  assert.equal(report.regionalClues,22);
  assert.equal(report.localGold,1176);
  assert.equal(report.contracts,80);
  assert.equal(report.totalClues,208);
  assert.equal(report.totalGold,13608);
  await quests.page.close();
  const story=await open();
  await require('./story-check.cjs')(story.page);
  await story.page.close();
  await require('./update-check.cjs')(browser);
  assert.deepEqual(errors,[]);
  console.log('1인칭 사냥터 8곳 통과');
 }finally{
  await browser.close();fs.rmSync(files,{recursive:true,force:true})
 }
}
main().catch(e=>{console.error(e);process.exitCode=1});
