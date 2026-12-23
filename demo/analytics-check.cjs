// Test the public path without contacting GitHub, Google or the network.
// The fake tag is empty. All observations are of the game's gtag arguments.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {assemble,url}=require('./build.cjs');
const id='G-D8B89J4DY9';

function isolate(){
  window.manualFrames=true;
  let active=null;
  const changed=()=>setTimeout(()=>document.dispatchEvent(new Event('pointerlockchange')),0);
  Object.defineProperty(document,'pointerLockElement',{get:()=>active});
  Element.prototype.requestPointerLock=async function(){active=this;changed()};
  document.exitPointerLock=()=>{active=null;changed()};
  // Keep the browser's timers and renderer real, advancing only the clock
  // used to measure foreground play. Each delta is exact, even on slow GPUs.
  let elapsed=10000;
  Object.defineProperty(performance,'now',{value:()=>elapsed});
  window.advanceClock=ms=>{elapsed+=ms}
}

async function mockSite(context){
  const {html,manifest}=await assemble({test:true});
  const tags=[],errors=[];
  await context.route('**/*',route=>{
    const request=route.request(),u=new URL(request.url()),path=u.origin+u.pathname;
    if(request.method()==='GET'){
      if(path===url)return route.fulfill({contentType:'text/html; charset=utf-8',body:html});
      if(path===url+'version.json')return route.fulfill({contentType:'application/json',body:manifest});
      if(path==='https://www.googletagmanager.com/gtag/js'&&request.resourceType()==='script'){
        if(request.headers().referer)errors.push('Google 태그 요청에 포함된 주소');
        tags.push(u.searchParams.get('id'));
        return route.fulfill({contentType:'application/javascript',body:''})
      }
    }
    errors.push(request.method()+' '+path);
    return route.abort()
  });
  await context.addInitScript(isolate);
  const page=await context.newPage();
  page.setDefaultTimeout(90000);
  page.on('pageerror',e=>errors.push(e.message));
  return {page,tags,errors}
}

async function records(page){
  const commands=await page.evaluate(()=>(window.dataLayer||[]).map(args=>Array.from(args)));
  assert(!JSON.stringify(commands).includes('private-sentinel'),'주소의 개인 값이 통계에 포함됨');
  const initialized=commands.findIndex(a=>a[0]==='js');
  if(initialized>=0)assert(commands.slice(0,initialized).some(a=>a[0]==='set'&&
    a[1].send_page_view===false&&a[1].cookie_prefix==='marshdemo'&&a[1].page_location===url),
    'Google 태그를 초기화하기 전에 자동 조회를 끄고 주소와 쿠키 범위를 제한해야 합니다.');
  for(const [type,name,fields] of commands){
    if(type==='event'){
      assert.equal(fields.send_to,id,name);
      assert.match(fields.demo_version,/^[a-f0-9]{16}$/)
    }
  }
  return {
    settings:commands.find(([type])=>type==='set')?.[1],
    consent:commands.filter(([type])=>type==='consent').map(a=>a[2]),
    config:commands.filter(([type])=>type==='config'),
    events:commands.filter(([type])=>type==='event'),
    named:name=>commands.filter(([type,event])=>type==='event'&&event===name).map(a=>a[2])
  }
}

// Start the final conversation in its real location and let the game's
// own dialogue, reward and save callbacks complete the chapter.
function finishChapter(){
  const {c,core,step}=review,t=c.tale;
  t.q.index=t.chapter.steps.findIndex(n=>n.id==='crossingWord');
  t.q.read=t.chapter.steps.slice(0,t.q.index).map(n=>n.id);
  const p=t.mark();
  Object.assign(c.hero,{x:p.x+8,y:p.y+7});
  core.key('KeyE');
  if(t.modal?.node?.id!=='crossingWord')throw Error('수진과 대화 시작 실패');
  for(let i=0;i<10&&t.modal?.node;i++)core.key('KeyE');
  step(.04);
  if(!t.q.demoComplete||!document.getElementById('demo-ending').open)throw Error('1장 완료 실패')
}

async function main(){
  const browser=await chromium.launch({headless:true,channel:process.env.CHROME_CHANNEL||'chrome',
    args:['--enable-webgl','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-gpu-compositing',
      '--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']});
  try{
    const context=await browser.newContext({serviceWorkers:'block',viewport:{width:960,height:540},reducedMotion:'reduce'});
    const {page,tags,errors}=await mockSite(context);
    const load=async()=>{
      if(page.url()==='about:blank')await page.goto(url+'?test=private-sentinel#private-sentinel',
        {referer:'https://example.invalid/private-sentinel'});
      else await page.reload();
      await page.waitForFunction(()=>window.review?.c.awaitDeparture&&document.getElementById('boot').hidden);
      assert.deepEqual(errors,[])
    };
    const click=async key=>{
      await page.locator('#stats-'+key).click();
      if(key!=='toggle')assert.equal(await page.evaluate(()=>document.activeElement.id),'field','선택 직후 키보드 조작 복귀')
    };
    const choice=page.locator('#stats-choice');
    await load();
    assert(await choice.isVisible());
    assert.deepEqual(tags,[]);
    assert.deepEqual((await records(page)).events,[]);
    await click('deny');
    assert.deepEqual(tags,[]);
    assert(await choice.isHidden());
    await click('toggle');
    await Promise.all([page.waitForResponse('https://www.googletagmanager.com/gtag/js?id='+id),click('allow')]);
    await page.waitForFunction(()=>window.dataLayer?.some(a=>a[0]==='event'&&a[1]==='page_view'));
    assert(await choice.isHidden());
    assert.deepEqual(tags,[id]);
    const first=await records(page);
    assert.equal(first.config.length,1);
    assert.equal(first.config[0][1],id);
    assert.equal(first.config[0][2]?.send_page_view,false);
    assert.equal(first.settings.page_location,url);
    assert.equal(first.settings.cookie_path,new URL(url).pathname);
    assert.equal(first.settings.allow_google_signals,false);
    assert.equal(first.settings.allow_ad_personalization_signals,false);
    assert.deepEqual(first.consent,[{ad_storage:'denied',ad_user_data:'denied',
      ad_personalization:'denied',analytics_storage:'granted'}]);
    assert.equal(first.named('page_view').length,1);
    assert.equal(first.named('demo_return').length,0);
    assert.equal(first.named('demo_start').length,0);
    console.log('동의 전 태그 차단, 동의 후 페이지 조회 1회 확인');
    await page.keyboard.press('Enter');
    await page.evaluate(()=>{
      const {core,c,step}=review;
      if(c.tale.modal?.film!=='prologue')throw Error('프롤로그 시작 실패 '+JSON.stringify({
        focus:document.activeElement?.id,ready:c.awaitDeparture,mode:review.ui.mode,lesson:!!c.tutorial
      }));
      advanceClock(60000);
      core.key('Enter');
      if(c.tutorial)core.leaveLesson();
      step(.1);advanceClock(3250)
    });
    const fresh=await records(page);
    assert.equal(fresh.named('demo_start').length,1);
    assert.equal(fresh.named('demo_new').length,1);
    assert.equal(fresh.named('demo_resume').length,0);
    assert.equal(fresh.named('chapter_complete').length,0);
    await page.keyboard.press('p');
    assert.deepEqual((await records(page)).named('demo_time').map(a=>a.value),[3.25]);
    await page.evaluate(()=>{advanceClock(70000);review.start();advanceClock(2400)});
    await page.evaluate(finishChapter);
    await page.locator('#demo-continue').click();
    await page.evaluate(()=>{
      review.step(.1);advanceClock(1600);
      for(let i=0;i<2;i++)window.dispatchEvent(new Event('pagehide'))
    });
    const finished=await records(page);
    assert.equal(finished.named('chapter_complete').length,1);
    assert.equal(finished.named('chapter_complete')[0].chapter_number,1);
    assert.deepEqual(finished.named('demo_time').map(a=>a.value),[3.25,2.4,1.6]);
    assert(finished.named('demo_time').every(a=>a.value===a.play_seconds));
    assert.equal(finished.named('demo_start').length,1);
    assert.equal(finished.named('page_view').length,1);
    console.log('프롤로그·일시정지 제외, 7.25초 분할 기록과 중복 전송 방지 확인');
    await page.addInitScript(()=>{
      const now=Date.now;
      Date.now=()=>now()+31*60000
    });
    await load();
    assert(await choice.isHidden());
    assert.deepEqual(tags,[id,id]);
    assert(await page.evaluate(()=>!!review.c.resuming));
    await page.keyboard.press('Enter');
    await page.evaluate(()=>review.step(.1));
    const second=await records(page);
    assert.equal(second.named('page_view').length,1);
    assert.equal(second.named('demo_return').length,1);
    assert.equal(second.named('demo_start').length,1);
    assert.equal(second.named('demo_resume').length,1);
    assert.equal(second.named('demo_new').length,0);
    assert.equal(second.named('chapter_complete').length,0);
    console.log('새 탐험·1장 완료·재방문·이어하기, 중복 집계 없음 확인');
    await load();
    assert.equal((await records(page)).named('demo_return').length,0);
    await context.addCookies(['marshdemo_test','unrelated'].map(name=>({name,value:'1',url})));
    await click('toggle');
    await click('deny');
    assert(await choice.isHidden());
    const last=await records(page);
    assert.equal(last.consent.at(-1).analytics_storage,'denied');
    assert(await page.evaluate(id=>window['ga-disable-'+id]===true&&!localStorage.getItem('demo.stats.last'),id));
    assert.deepEqual((await context.cookies(url)).map(c=>c.name),['unrelated']);
    await page.keyboard.press('Enter');
    await page.evaluate(()=>{review.step(.1);advanceClock(45000);window.dispatchEvent(new Event('pagehide'))});
    assert.deepEqual((await records(page)).events,last.events);
    await load();
    assert(await choice.isHidden());
    await page.keyboard.press('Enter');
    await page.evaluate(()=>review.step(.1));
    assert.deepEqual(tags,[id,id,id]);
    assert.deepEqual((await records(page)).events,[]);
    assert.deepEqual(errors,[]);
    console.log('동의 철회 후 수집 중단과 거절 설정 유지 확인')
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
