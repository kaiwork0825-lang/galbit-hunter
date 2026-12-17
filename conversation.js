// The conversation has its own clock and staging. Never move the two game
// objects: saves, distances, the field camera and the next clue stay put.
(() => {
  'use strict';
  const {min,max,round:R,hypot,PI}=Math;
  const unit=u=>min(1,max(0,u));
  const ease=(u,a=0,b=1)=>{const v=unit((u-a)/(b-a));return v*v*(3-2*v)};
  const zoom=3.22,approach=1.55,release=1.16;
  const sheet=document.getElementById('residentSheet');
  function portrait(g,p,x,y,size){
    if(!sheet.naturalWidth)return;
    const d=sheet.naturalWidth/3;
    g.save();
    g.imageSmoothingEnabled=size*2<d;
    if(g.imageSmoothingEnabled)g.imageSmoothingQuality='high';
    g.drawImage(sheet,(p.look%3)*d,Math.floor(p.look/3)*d,d,d,x,y,size,size);
    g.restore();
  }
  function create(s){
    let amount=0,side=1,elapsed=0,stepLength=0,walkEnd=0,vignette,origin;
    let focus,previous,pan=1,fade=0,speech=0;
    const d={person:null,actor:null,weight:0,active:false,last:null,tick,view,actors,frame,finish,
      get hud(){return 1-ease(amount,0,.32)},
      get panel(){return ease(amount,.18,.48)}
    };
    function tick(dt){
      const resident=s.tale.modal?.person||s.book.contact;
      const p=s.hero;
      if(resident&&(!d.active||resident!==d.person)){
        previous=d.person?focus:null;
        d.person=resident;
        // Approach from the player's side, including a straight north/south
        // approach. Leave a short gap so neither silhouette hides the other.
        side=p.x===resident.x?(resident.person===1?1:-1):Math.sign(p.x-resident.x);
        origin={x:p.x,y:p.y};
        pan=previous?0:1;
        stepLength=hypot(resident.x+30*side-p.x,resident.y+3-p.y);
        walkEnd=min(.42,max(.12,stepLength/112));
        elapsed=0;
      }
      if(!d.person)return;
      if(!resident&&d.active)fade=d.panel;
      d.active=!!resident;
      elapsed+=dt;
      speech=resident?s.tale.modal?.time??elapsed:speech+dt;
      if(resident){
        fade=0;
        s.now+=dt; // wind, leaves, breath and firelight, independent of the sun
      }else fade=max(0,fade-dt/.21);
      // Reverse the same curve when dismissed halfway through the push-in.
      const leaving=!resident&&p.moving;
      amount=unit(amount+(resident?dt/approach:-dt/(leaving?.65:release)));
      if(s.lens||s.work||s.journey.busy||s.meals.modal||s.peril.revive||
         s.tale.modal?.film||hypot(p.x-d.person.x,p.y-d.person.y)>100)amount=0;
      d.weight=ease(amount);
      if(!amount){d.person=d.actor=d.last=focus=previous=null;fade=0;return}
      const a=d.person;
      const target={x:a.x+15*side,y:a.y};
      // Turning straight to a second speaker can interrupt the pull-back.
      pan=unit(pan+dt/.64);
      focus=pan===1?target:{x:previous.x+(target.x-previous.x)*ease(pan),
        y:previous.y+(target.y-previous.y)*ease(pan)};
      const progress=ease(amount,0,walkEnd);
      // If movement resumes early, carry it through the return shot. Freezing
      // the projected actor here would make him jump to his real position.
      const carry=resident?0:1-ease(amount,.17,1);
      const x=origin.x+(a.x+30*side-origin.x)*ease(progress,0,.86)+(p.x-origin.x)*carry;
      const y=origin.y+(a.y+3-origin.y)*progress+(p.y-origin.y)*carry;
      const walk=leaving&&carry>.16;
      d.actor={x,y,face:walk?p.face:-side,etched:s.tale.special,moving:walk||progress<1&&stepLength>3,
        up:walk&&p.up,down:walk&&p.down,diagonal:walk&&p.diagonal,stride:walk?p.stride:progress*stepLength*.27,
        sling:unit((amount-walkEnd)/.31),clock:max(0,elapsed-(walkEnd+.31)*approach)};
    }
    function view(){
      if(!d.person)return null;
      const foot=focus.y-s.cam.y;
      // A hunter walking north can put the speaker at the very bottom
      // of the field. Narrow the crop just enough to clear the text box.
      const limit=min(3.78,max(zoom,145/max(1,270-foot)));
      const z=1+(limit-1)*d.weight,w=480/z,h=270/z;
      // Interpolate in screen space. At full zoom, both sets of boots are
      // above the text and the midpoint of the two faces is on the centreline.
      const u=(1-1/z)/(1-1/limit);
      const x=(focus.x-s.cam.x-240/limit)*u;
      const y=(foot-125/limit)*u;
      return {x:min(480-w,max(0,x)),y:min(270-h,max(0,y)),w,h};
    }
    function actors(g,layer){
      const p=d.person,h=d.actor;
      if(!p)return;
      const cx=R((p.x+h.x)/2),cy=R((h.y+p.y)/2);
      const ctx=layer(cx,cy,72,68);
      function drawHunter(){
        if(h.moving)Hunter.draw(ctx,h,s.now);
        else Hunter.listen(ctx,h,h.sling,h.clock);
      }
      function drawSpeaker(){
        // Use the field miniature throughout the push-in and return shot.
        const f=speech<2.7?Math.floor(speech*24/2.7):24+Math.floor(elapsed*4)%12;
        ctx.save();ctx.translate(R(p.x),R(p.y));
        Villagers.draw(ctx,p,h.x-p.x,f,s.now);
        ctx.restore();
      }
      for(const a of [p,h]){
        ctx.fillStyle='#32202955';ctx.beginPath();ctx.ellipse(R(a.x),R(a.y),a===p?7:10,1.8,0,0,2*PI);ctx.fill();
      }
      if(p.y<=h.y){drawSpeaker();drawHunter()}else{drawHunter();drawSpeaker()}
    }
    function frame(g){
      if(!d.weight)return;
      g.save();g.globalAlpha=d.weight;
      if(!vignette){
        vignette=g.createRadialGradient(480,167,111,480,180,482);
        vignette.addColorStop(0,'#23171100');
        vignette.addColorStop(.56,'#1e120f48');
        vignette.addColorStop(1,'#170f0ec9');
      }
      g.fillStyle=vignette;g.fillRect(0,0,960,540);
      const h=R(25*ease(amount,0,.67));
      g.fillStyle='#160f0eef';g.fillRect(0,0,960,h);g.fillRect(0,540-h,960,h);
      g.restore();
    }
    function finish(g,brush){
      if(!fade||!d.last)return;
      g.save();g.translate(0,R(9*(1-fade)));
      panel(g,s,brush,d.last,ease(fade));
      g.restore();
    }
    return d;
  }
  // A full sentence on each line reads better than a verb left on its own.
  // An extra word boundary also keeps long lines away from the close button.
  function speechRows(g,line){
    const rows=MenuArt.wrap(g,line,559,17);
    if(rows.length!==2)return rows;
    let best=Infinity;
    for(let i=line.indexOf(' ');i>=0;i=line.indexOf(' ',i+1)){
      const a=line.slice(0,i),b=line.slice(i+1);
      const left=MenuArt.width(g,a,17),right=MenuArt.width(g,b,17);
      if(left>559)break;
      if(right>559)continue;
      const split=/[.!?…]$/.test(a)?0:a.endsWith(',')?80:155;
      const score=Math.abs(left-right)+split+max(0,left-530)*4;
      if(score<best){rows[0]=a;rows[1]=b;best=score}
    }
    return rows;
  }
  // Shared by a chapter conversation and an in-person request. Input stays
  // on the same 960 by 540 grid as the rest of the HUD, even during the zoom.
  function panel(g,s,{cut,rect,word},{person,line,choices,cursor,tag,page,hit,objective},alpha=s.conversation.panel){
    // Keep only the ink during the exit, never the previous buttons' actions.
    const previous=s.conversation.last;
    const rows=previous?.line===line?previous.rows:speechRows(g,line);
    if(hit)s.conversation.last={person,line,choices,cursor,tag,page,objective,rows};
    const gold='#ffd783',cream='#ffedca',dark='#271b16';
    function label(str,x,y,size,c,align='left',width=552){
      word(str,x,y,MenuArt.fit(g,str,width,size),c,align,0);
    }
    function button(x,y,w,h,text,i){
      const hot=hit?.(x,y,w,h,i)||cursor===i;
      cut(x,y+2,w,h,'#180f0c',4);
      cut(x,y,w,h,hot?'#ffda83':'#886044',4);
      cut(x+1,y+1,w-2,h-2,hot?'#e7ad58':'#503828',3);
      rect(x+5,y+1,w-10,1,hot?'#ffcf7b':'#956849');
      label(text,x+w/2,y+h/2,16,hot?dark:cream,'center',w-12);
    }
    g.save();
    g.globalAlpha=alpha;
    const extra=objective?.delivery?21:0,top=294-extra;
    cut(100,top,760,501-top,'#150e0dd9',9);
    cut(102,top,756,497-top,'#71492d',8);
    cut(103,top-1,754,495-top,'#d2a464',7);
    cut(104,top,752,494-top,'#2c201a',6);
    rect(114,top+4,732,1,'#6a4831');rect(114,489,732,1,'#513520');
    // A cut brass mount carries the same portrait used on the map and in N.
    g.save();g.translate(0,-Math.round(extra/2));
    cut(119,330,132,134,'#190f0d',6);
    cut(120,330,130,132,'#946038',5);
    cut(121,331,128,128,'#ffd68b',4);
    cut(122,332,126,126,'#593924',3);
    portrait(g,person,125,335,120);
    for(const x of [124,243])for(const y of [334,453]){
      rect(x,y,3,3,'#89562d');rect(x,y,2,2,'#ffe3a1');
    }
    g.restore();
    label(person.name,272,326-extra,23,gold);
    rect(334,321-extra,2,10,'#98663e');
    label(person.job,347,327-extra,16,'#d3bd94');
    if(tag)label(tag,790,327-extra,15,'#b9d7aa','right',297);
    button(807,314-extra,32,34,'×',-1);
    const cy=objective?368-extra:384;
    rows.forEach((r,i)=>label(r,272,cy+(i-(rows.length-1)/2)*22,17,cream,'left',561));
    if(objective){
      cut(271,399-extra,564,34+extra,'#1d1612',4);
      cut(272,400-extra,562,32+extra,'#382e21',3);
      rect(275,400-extra,556,1,'#655136');
      label(objective.title,284,416-extra,15,gold,'left',69);
      rect(360,409-extra,1,14+extra,'#966c41');
      label(objective.text,372,416-extra,16,'#c0e2b6','left',452);
      if(objective.delivery){
        label('납품 물품',284,416,15,gold,'left',69);
        label(objective.delivery,372,416,16,cream,'left',452);
      }
    }
    if(choices.length===2){
      for(let i=0;i<2;i++)button(271+i*287,445,277,36,choices[i],i);
    }else{
      if(page)label(page,273,462,15,'#e0bd8b');
      button(637,445,198,36,choices[0],0);
    }
    g.restore();
  }
  window.Conversation={create,portrait,panel};
})();
