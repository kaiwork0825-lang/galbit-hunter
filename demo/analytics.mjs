// Only a public measurement ID belongs on this page. Reports stay in GA4.
const id='G-D8B89J4DY9',site='https://kaiwork0825-lang.github.io/galbit-hunter/demo/';
const choiceKey='demo.stats.v1',lastKey='demo.stats.last',prefix='marshdemo';
const inactive={mode(){},start(){},complete(){},title(){},replay(){}};
function read(key){try{return localStorage.getItem(key)}catch{return null}}
function write(key,value){
 try{if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,value)}catch{}
}

export function statistics(c,ui){
 const path=location.origin+location.pathname;
 if(path!==site&&path!==site+'index.html')return inactive;
 const root=document.getElementById('demo-stats'),toggle=document.getElementById('stats-toggle');
 const choice=document.getElementById('stats-choice'),yes=document.getElementById('stats-allow'),no=document.getElementById('stats-deny');
 const release=document.querySelector('meta[name="game-version"]').content;
 let preference=read(choiceKey),enabled=false,loaded=false,viewed=false;
 let playing=false,from=null,pending=0,preview=false;
 function tag(){window.dataLayer.push(arguments)}
 function event(name,props={}){
   if(!enabled)return;
   try{tag('event',name,{send_to:id,demo_version:release,...props})}catch{}
 }
 function enable(){
   if(enabled||document.hidden||document.prerendering)return;
   try{
     window['ga-disable-'+id]=false;
     if(!loaded){
       window.dataLayer=window.dataLayer||[];
       tag('consent','default',{ad_storage:'denied',ad_user_data:'denied',
         ad_personalization:'denied',analytics_storage:'granted'});
       // Do not forward URL parameters, note text, saved game state or player identifiers.
       let origin='';
       try{const ref=new URL(document.referrer);if(/^https?:$/.test(ref.protocol))origin=ref.origin+'/'}catch{}
       // gtag.js can initialize its destination as soon as it processes 'js'.
       // Apply all privacy settings before that command, including the page view override.
       tag('set',{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,
         page_location:site,page_referrer:origin,cookie_domain:'none',cookie_prefix:prefix,
         cookie_path:new URL(site).pathname,cookie_expires:15552000,cookie_flags:'SameSite=Lax;Secure'});
       tag('js',new Date());
       tag('config',id,{send_page_view:false});
       const script=document.createElement('script');
       script.async=true;script.referrerPolicy='no-referrer';
       script.src='https://www.googletagmanager.com/gtag/js?id='+id;
       document.head.append(script);loaded=true
     }else tag('consent','update',{analytics_storage:'granted'});
     enabled=true;
     if(!viewed){
       viewed=true;
       event('page_view',{page_location:site,page_title:document.title});
       const last=Number(read(lastKey)),now=Date.now();
       if(last>0&&now-last>=1800000)event('demo_return');
       write(lastKey,String(now))
     }
   }catch{enabled=false}
 }
 function disable(){
   enabled=false;playing=false;from=null;pending=0;
   window['ga-disable-'+id]=true;
   if(loaded)try{tag('consent','update',{analytics_storage:'denied'})}catch{}
   write(lastKey,null);
   try{
     for(const cookie of document.cookie.split(';')){
       const key=cookie.trim().split('=')[0];
       if(key.startsWith(prefix+'_'))document.cookie=key+'=;Max-Age=0;Path='+new URL(site).pathname+';Secure;SameSite=Lax'
     }
   }catch{}
 }
 function expand(open){
   toggle.setAttribute('aria-expanded',String(open));choice.hidden=!open;
   yes.setAttribute('aria-pressed',String(preference==='yes'));
   no.setAttribute('aria-pressed',String(preference==='no'))
 }
 function choose(value,persist=true){
   preference=value;
   if(persist)write(choiceKey,value);
   if(value==='yes')enable();else disable();
   expand(!value);
   if(persist)document.getElementById('field').focus({preventScroll:true})
 }
 // Seconds are deltas. Never submit cumulative minutes again at pagehide.
 function measure(active,flush=false){
   if(!enabled)return;
   const now=performance.now();
   if(from!==null&&now-from<1800000)pending+=Math.max(0,now-from);
   from=active?now:null;
   if(flush||pending>=30000){
     if(pending>=1){
       const seconds=Math.floor(pending)/1000;
       event('demo_time',{value:seconds,play_seconds:seconds});
       pending-=Math.floor(pending);
       write(lastKey,String(Date.now()))
     }
   }
 }
 function active(){return playing&&ui.playing&&!c.paused&&!document.hidden}
 function start(resume){
   if(playing)measure(false,true);
   preview=false;playing=enabled;
   event('demo_start',{play_count:1});
   event(resume?'demo_resume':'demo_new');
   measure(active())
 }
 function title(show){if(root.hidden===show)root.hidden=!show}
 function mode(next){
   title(next==='ready'&&!ui.lastEvening);
   if(preview&&next==='play')start(true);
   measure(active(),next==='menu')
 }
 function visibility(){
   if(!document.hidden&&preference==='yes')enable();
   measure(active(),document.hidden)
 }
 root.addEventListener('pointerdown',e=>e.stopPropagation());
 root.addEventListener('keydown',e=>{
   e.stopPropagation();
   if(e.key==='Escape'){expand(false);toggle.focus()}
 });
 toggle.onclick=()=>expand(choice.hidden);
 yes.onclick=()=>choose('yes');no.onclick=()=>choose('no');
 window.addEventListener('storage',e=>{
   if(e.key===choiceKey||e.key===null)choose(read(choiceKey),false)
 });
 window.addEventListener('pagehide',()=>measure(false,true));
 window.addEventListener('pageshow',e=>{
   if(e.persisted&&read(choiceKey)!==preference)choose(read(choiceKey),false);
   visibility()
 });
 document.addEventListener('visibilitychange',visibility);
 document.addEventListener('prerenderingchange',visibility);
 setInterval(()=>{if(enabled&&!document.hidden)measure(active())},5000);
 expand(!preference);title(true);
 if(preference==='yes')enable();
 return {mode,start,title,replay(){preview=true},
   complete(){if(playing){measure(false,true);event('chapter_complete',{chapter_number:1})}}}
}
