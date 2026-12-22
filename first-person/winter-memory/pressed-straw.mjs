import {height,mix,smooth,abs} from '../land.mjs';

// Only stalks in this particular track yield to the boot. Work on the
// two tips of each blade in the streamed meadow and leave its root intact.
export function pressedStraw(scene,traces){
 const checked=new WeakSet(),tiles=[];
 function visit(tile){
    const indices=tile.userData.snowStalks;
    if(!indices||checked.has(tile))return;
    checked.add(tile);
    const {position,wind}=tile.geometry.attributes;
    const changes=[],bounds=tile.geometry.boundingSphere;
    const nearby=traces.marks.filter(({p})=>abs(p.x-bounds.center.x)<bounds.radius+.65&&
                                             abs(p.z-bounds.center.z)<bounds.radius+.65);
    if(!nearby.length)return;
    for(const i of indices){
       const x=(position.getX(i)+position.getX(i+1))/2,z=(position.getZ(i)+position.getZ(i+1))/2;
       const dx=(position.getX(i+2)+position.getX(i+3))/2-x,dz=(position.getZ(i+2)+position.getZ(i+3))/2-z;
       let at,score=1,side=0;
       for(const mark of nearby){
          const {p}=mark;
          if(abs(x-p.x)>.6||abs(z-p.z)>.6)continue;
          for(const u of [0,.5,1]){
             const a=x+u*dx-p.x,b=z+u*dz-p.z;
             const f=a*p.x0+b*p.z0-.054,w=b*p.x0-a*p.z0;
             const d=(f/.349)**2+(w/.271)**2;
             if(d<score){at=mark;score=d;side=w<0?-1:1}
          }
       }
       if(!at)continue;
       const {x0,z0}=at.p;
       for(const j of [i+2,i+3]){
          const px=position.getX(j),py=position.getY(j),pz=position.getZ(j);
          const tx=px+x0*.074-z0*side*.165,tz=pz+z0*.074+x0*side*.165;
          const ty=Math.min(py,height(tx,tz)+.003+.016*score);
          changes.push({at,j,px,py,pz,tx,ty,tz,sway:wind.getX(j),start:-1,pressed:0})
       }
    }
    if(changes.length)tiles.push({position,wind,changes})
 }
 function frame(t){
    for(const tile of scene.children)visit(tile);
    for(const {position,wind,changes} of tiles){
       let dirty=false;
       for(const h of changes){
          if(h.at.seen<0||h.pressed===1)continue;
          if(h.start<0)h.start=t;
          const u=h.pressed=smooth(0,.151,t-h.start);
          position.setXYZ(h.j,mix(h.px,h.tx,u),mix(h.py,h.ty,u),mix(h.pz,h.tz,u));
          wind.setX(h.j,h.sway*(1-u));dirty=true
       }
       if(dirty)position.needsUpdate=wind.needsUpdate=true
    }
 }
 function dispose(){
    for(const {position,wind,changes} of tiles){
       for(const h of changes){
          position.setXYZ(h.j,h.px,h.py,h.pz);
          wind.setX(h.j,h.sway)
       }
       position.needsUpdate=wind.needsUpdate=true
    }
    tiles.length=0
 }
 return {frame,dispose}
}
