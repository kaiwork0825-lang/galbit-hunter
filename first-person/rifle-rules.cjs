// The scope already tested the moving animal's actual mesh, trees and
// terrain. Distance changes the sight picture, not a second roll to hit.
module.exports=(file,s,patch)=>{
 if(file==='equipment.js'){
   s=patch(s,'const field=s=>s.home||s.journey.camps.some(o=>o.built&&o.level>=3&&Ecology.dist(s.hero,o)<50);',
     'const field=s=>Armory.counter(s);');
   s=patch(s,'본부나 3단계 이상 쉼터에서 개량하세요.','남쪽 본부의 상인 태수에게 개량을 맡기세요.');
   s=patch(s,`    if(!apply(s,item))return '';
    if(!price)s.frontier.vouchers--;else s.wallet.gold-=price;
    s.meals.persist();MarshAudio.play('identify');`,`    const failed=Armory.commit(s,()=>{
      if(!apply(s,item))return;
      if(!price)s.frontier.vouchers--;else s.wallet.gold-=price;
    });
    if(failed)return failed;
    MarshAudio.play('identify');`);
   s=patch(s,'  const all=specs.map',`  specs.push(['optic','가변 조준경','먼 표적을 더 크게 보고 미세한 조준 흔들림을 줄입니다. 모든 사냥총에 함께 적용됩니다.',
    n=>'최대 배율 +'+(1.5*n)+'배 · 흔들림 −'+(8*n)+'%']);
  const all=specs.map`);
   s=patch(s,'1+n*.4','3+n');
   s=patch(s,"'유효 사거리와 숨을 참았을 때의 확실한 명중 거리가 함께 늘어납니다.',n=>'사거리 '+(15+n*1.5)",
     "'모든 사냥총의 탄착 반경이 줄고 유효 사거리가 늘어납니다. 사거리 밖에서도 쏠 수 있습니다.',n=>'탄착 반경 −'+(n*10)+'% · 거리 +'+(n*4)");
   s=patch(s,"150+15*rank(s,'rifle')+(!s.tutorial&&s.frontier?.story?.rifle?45:0)","8*Armory.metres(s)");
   s+='\n;('+require('./armory.cjs').toString()+')();';
 }
 if(file==='storyui.js')s=s.replaceAll('(s.range/10)','(Math.round(s.range*10/8)/10)');
 if(file==='fieldnotes.js')s=s.replaceAll('초록은 명중, 노랑은 반반, 빨강은 사거리 밖입니다.',
   '초록은 유효 사거리 안입니다. 노랑은 원거리지만 쏠 수 있습니다.');
 // Keep moving silhouettes on the normal simulation step for the whole
 // visible range. Coarse updates made them jump every half second.
 if(file==='roaming.js')s=patch(s,'if(d>460&&!onStage(a)','if(d>(s.lens?968:608)&&!onStage(a)');
 if(file==='game.js'){
   s=patch(s,'const range=150;','const range=Gear.range({});');
   s=patch(s,"{chance:0,label:'사정거리 밖',color:'#ff5549'}","{chance:0,label:'통행 허가 필요',color:'#ff5549'}");
   s=patch(s,"{chance:.5,label:'50%',color:'#ffdc36'}","{chance:1,label:'원거리',color:'#ffcf67',far:true}");
   s=patch(s,'const bandFor=a=>{','const bandFor=(a,metres)=>{');
   s=patch(s,`    const d=dist(hero,a);
    return bands[d>scene.range?0:d<=103+30*smooth(scene.focus)+.72*(scene.range-range)?2:1];`,
     `    const d=metres==null?dist(hero,a):metres*8;
    return bands[d>scene.range?1:2];`);
   s=patch(s,'duration:.065+min(span,scene.range)/1140','duration:.065+span/3200');
 }
 return s
};
