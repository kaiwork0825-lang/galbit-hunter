// Body measurements and colours are shared by field sprites, portraits,
// the lens and the hide ledger. Habitat membership is independent of art.
(() => {
  'use strict';
  // name, build, bounds, centre, hearing, flight speed, price, mass (kg),
  // dusk activity, permitted districts and five values from shade to light.
  const defs={
    deer:['사슴','buck',30,34,14,17,57,120,96,0,'0236','472d29 773d2d b75b30 e89955 ffe4a2'],
    fox:['여우','dog',32,18,8,18,68,140,8,1,'0236','562930 87342c c45629 f38e38 ffe3ac'],
    rabbit:['토끼','hare',12,13,6,13,66,60,2.6,0,'01246','45383a 7e5345 ae8262 ddac7e fdead3'],
    boar:['멧돼지','hog',24,16,9,15,44,100,102,1,'012367','251e25 4c3531 7d4d39 a36f48 d39c69'],
    crane:['두루미','wing',20,29,14,19,55,80,6.4,0,'0147','333139 686672 a39c98 d4cdb8 f7eece'],
    waterdeer:['고라니','hoof',25,23,11,19,64,110,12,0,'017','4a3026 77513a a97742 d59651 f8d995'],
    duck:['청둥오리','wing',21,13,6,15,52,60,1.3,0,'0147','2a3030 493333 955030 b4a588 fff4db'],
    otter:['수달','low',32,12,6,18,50,135,9,1,'134','32252a 553930 885437 b78152 f1cf9d'],
    croc:['악어','reptile',56,14,6,16,72,215,390,0,'17','182822 344833 596637 818648 b4ad64'],
    beaver:['비버','low',29,15,7,14,41,90,19,1,'14','321e21 5a3229 89492b b46f35 eab677'],
    wolf:['늑대','dog',39,24,12,21,62,180,43,1,'235','25242c 494349 746961 968674 d8cbad'],
    bear:['불곰','heavy',44,29,14,17,51,240,297,1,'256','28202a 452b2b 663c2a 995832 c58c55'],
    badger:['오소리','low',24,13,7,15,44,110,13,1,'026','242029 46404a 71655b 998b77 e2dbb7'],
    squirrel:['청설모','low',20,16,5,13,67,60,.4,0,'236','422326 743526 aa5029 e68b37 ffd6a0'],
    ibex:['산양','hoof',29,33,13,20,55,160,73,0,'35','34272a 5f4535 87613c bc9051 ead49b'],
    mouflon:['무플론','hoof',30,26,11,18,53,135,49,0,'3','4e2e29 7d412d a96336 ce8e4b f5dfab'],
    lynx:['스라소니','cat',32,22,10,22,68,170,20,1,'236','442e28 714128 a86333 d68e42 ffd37a'],
    moose:['말코손바닥사슴','hoof',42,44,18,21,54,200,475,0,'4','33232a 53302b 72432d 985e38 cb9759'],
    swan:['고니','wing',29,28,9,19,56,105,11,0,'4','555361 797881 a6adb2 d7d7ce fff8df'],
    raccoon:['너구리','low',26,15,7,15,54,115,8,1,'1467','2f2229 513835 86694a b28f65 e1c798'],
    reindeer:['순록','hoof',34,40,16,19,55,175,157,0,'5','383039 60453b 866148 b79368 f0dfbc'],
    snowhare:['눈토끼','hare',16,18,6,16,63,90,3.2,0,'5','493e47 918583 b6b9b1 dddad0 fff9e9'],
    leopard:['눈표범','cat',44,23,11,24,74,250,48,1,'5','2b2732 514957 898691 c0bfb4 f3eee0'],
    pheasant:['꿩','wing',31,19,8,17,55,80,1.4,0,'26','37242a 6d322b aa5b2d e29d45 f4dfae'],
    tiger:['호랑이','cat',48,26,12,24,75,270,215,1,'67','291c23 683027 bc542b ec872d ffc45e'],
    buffalo:['물소','heavy',46,31,14,16,49,225,619,0,'7','242128 41353b 64504a 81634f a89476']
  };
  const legends=[
    ['deer','금관','호박빛 뿔과 흰 등','fawn'],
    ['croc','진흙왕','비취색 비늘과 노란 눈','jade'],
    ['wolf','잿바람','밤하늘 같은 털과 흰 갈기','blue'],
    ['ibex','구름뿔','상아빛 뿔과 구름색 털','pearl'],
    ['moose','초승뿔','적갈색 갈기와 넓은 뿔','red'],
    ['leopard','서리눈','푸른 회색 반점과 은빛 꼬리','ice'],
    ['bear','노을등','등 한가운데 황금빛 띠','honey'],
    ['tiger','백야','흰 털과 검은 줄무늬','white']
  ].map(([kind,name,feature,tint],i)=>({kind,name,feature,tint,coat:'legend'+i}));
  const special={
    pale:'81707c a39992 c5bfb0 e5dec9 fffff1',onyx:'151522 242332 373947 505061 8e8990',
    fawn:'755044 b78659 e1ac60 f3dd9d fff7dd',jade:'102e34 1c4444 3b6d5d 6c9c65 c6d586',
    blue:'181827 28283c 434960 778395 d2dedb',pearl:'463f47 757380 a4afa7 d5d8bc fffbd3',
    red:'481e29 742c27 9d4026 b9612d eeb053',ice:'313b51 577087 8ab0bb c9dbd8 fff9e5',
    honey:'4a2926 773634 af5625 d49332 fbd568',white:'736b70 93959c b9c5bf e9e5d6 fff9eb'
  };
  const species={},sizes={},habits={},prices={},skins={},archive=[],tints={};
  for(const [kind,d] of Object.entries(defs)){
    const [name,form,w,h,center,notice,speed,price,mass,nocturnal,areas,colors]=d;
    const bird=form==='wing',water=bird&&kind!=='pheasant'||['otter','beaver','croc'].includes(kind);
    species[kind]={name,center,notice,speed,points:price+40,space:mass>65?4:3.1,mass,nocturnal,form,bird,water,areas,
      predator:['wolf','tiger','bear','croc','leopard','boar'].includes(kind)};
    sizes[kind]=[w,h];prices[kind]=price;
    habits[kind]={walk:bird?6.5:mass>80?9:11.5,range:water?147:mass>40?211:141,stride:mass<2?9:16,linger:bird?12:15};
    tints[kind]=colors.split(' ').map(c=>'#'+c);
    for(const type of ['pale','onyx']){
      const key=type+'_'+kind,fair=type==='pale';
      skins[key]=(fair?'백색 ':'흑색 ')+name;
      archive.push([key,kind,fair?'햇빛에 비치는 밝은 빛깔':'달빛 아래 짙고 어두운 빛깔',Districts.areas[+areas[0]].name]);
    }
  }
  for(const [i,a] of legends.entries()){
    skins[a.coat]=a.name;archive.push([a.coat,a.kind,a.feature,Districts.areas[i].name]);
  }
  const ramps=Object.fromEntries(Object.entries(special).map(([k,v])=>[k,v.split(' ').map(c=>'#'+c)]));
  const ramp=(kind,coat)=>ramps[coat?.startsWith('legend')?legends[+coat.slice(6)]?.tint:coat?.split('_')[0]]||tints[kind];
  const night=s=>s.phase>=s.dayLength*.962;
  function period(s){
    const t=s.phase/s.dayLength;
    return t<.16?'dawn':t<.78?'day':t<.962?'dusk':'night';
  }
  function task(s,a){
    const p=period(s),nocturnal=species[a.kind].nocturnal;
    if(p==='night'&&!nocturnal||p==='day'&&nocturnal)return 'rest';
    if(p==='dawn'||p==='dusk')return a.leg%3?'drink':'forage';
    return a.leg%4===2?'drink':'forage';
  }
  window.Fauna={species,sizes,habits,prices,skins,archive,ramp,night,period,task,legends};
})();
