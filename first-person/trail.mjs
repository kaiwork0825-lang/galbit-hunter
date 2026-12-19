import {T} from '../art/hunter/voxel.mjs';
import {floorY,height,bridgeX,deck,atan2,PI,clamp,sin,cos,distance,clues} from './land.mjs';

// Hooves leave two tapered impressions with the dewclaws behind them.
// The colour changes on the ground, without painting over distant trees.
const hoof=[
 '      #  #      ',
 '     ##  ##     ',
 '    ##    ##    ',
 '   ###    ###   ',
 '  ####    ####  ',
 '  ####    ####  ',
 ' #####    ##### ',
 ' #####    ##### ',
 ' #####    ##### ',
 ' #####    ##### ',
 ' #####    ##### ',
 ' ####      #### ',
 '  ###      ###  ',
 '   #        #   ',
 '                ',
 '  ##        ##  ',
 '  ##        ##  '
];
const hair=[
 '        #     # ',
 '        #    ## ',
 '       ##   ##  ',
 '     # ##   ##  ',
 '    #  ##  ##   ',
 '   ## ##  ##    ',
 '   #  ## ##     ',
 '  ## ## ##      ',
 '  #  # ##      #',
 ' ## ## #     ## ',
 ' #  # ##    ##  ',
 ' # ## #    ##   ',
 ' # # #   ##     ',
 ' ##  # ##       ',
 ' ## ##          ',
 ' # #            ',
 '#               '
];
function stamp(pattern,on){
 const c=document.createElement('canvas');c.width=c.height=32;
 const p=c.getContext('2d');
 for(let pass=0;pass<3;pass++)for(let j=0;j<pattern.length;j++){
  for(let i=0;i<pattern[j].length;i++){
   if(pattern[j][i]!=='#')continue;
   const l=i+8,h=j+7;
   if(pass===0){
    if(!on)continue;
    p.fillStyle='#ff71380b';p.fillRect(l-3,h-3,7,7)
   }else if(pass===1){
    p.fillStyle=on?'#812823':pattern===hair?'#86633f':'#4e311e';
    p.fillRect(l-1,h-1,3,3)
   }else{
    p.fillStyle=on?(j<4?'#ffaa74':'#ff6646'):pattern===hair?'#ffe7b0':'#75472c';
    p.fillRect(l,h,1,1)
   }
  }
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.NearestFilter;
 map.anisotropy=4;
 return new T.MeshBasicMaterial({map,transparent:true,opacity:.93,depthWrite:false})
}
export function marks(view,game){
 const {s,d}=game;
 const ink=[stamp(hoof,false),stamp(hoof,true),stamp(hair,false),stamp(hair,true)];
 const geometry=new T.PlaneGeometry(1,1);
 const path=new T.Group(),flee=new T.Group();
 view.skipReflection.push(path,flee);
 view.scene.add(path,flee);
 function spot(parent,x,z,yaw,large=0,tuft=false){
  const i=tuft?2:0,model=new T.Mesh(geometry,ink[i]);
  const y=deck(x,z)?floorY(x,z):Math.max(.01,height(x,z));
  model.position.set(x,y+.024,z);model.rotation.set(-PI/2,-yaw,0,'YXZ');
  model.userData={i,large};model.renderOrder=4;parent.add(model)
 }
 function pair(p,yaw,tuft=false){
   if(tuft){spot(path,p.x,p.z,yaw,1,true);return}
   for(const sign of [-1,1]){
    const u=sign*.138,v=sign*.087;
    spot(path,p.x+cos(yaw)*u+sin(yaw)*v,p.z+sin(yaw)*u-cos(yaw)*v,yaw+sign*.12,1)
   }
 }
 pair(clues[0],.21);pair(clues[1],-.57);pair(clues[2],-.41,true);
 for(let i=0;i<12;i++){
  const z=-1.94-i*.851,side=i%2?.1:-.1;
  spot(path,bridgeX(z)+side-.11,z,.12+side)
 }
 for(let i=0;i<3;i++)spot(path,-.45-i*.76,-13.13-i*.403,-.98-i*.107);
 let cache=null;
 return function draw(){
  const glow=s.tracking>.31;
  path.visible=!d.dead&&!d.escaped;flee.visible=!d.dead&&d.escaped;
  if(cache!==d.trail){
    cache=d.trail;flee.clear()
  }
  for(let i=flee.children.length;i<d.trail.length-1;i++){
    const a=d.trail[i],b=d.trail[i+1];
    spot(flee,a.x,a.z,atan2(b.x-a.x,a.z-b.z),1)
  }
  ink[1].opacity=ink[3].opacity=.9+.089*sin(s.t*4);
  for(const row of [path,flee])if(row.visible)for(const mesh of row.children){
    const {i,large}=mesh.userData,dist=distance(s,mesh.position);
    mesh.visible=dist<(glow?14:6);
    if(!mesh.visible)continue;
    mesh.material=ink[i+(glow?1:0)];
    mesh.scale.setScalar((large?.344:.323)*(glow?1.46+clamp((dist-3)/7)*.77:1));
  }
 }
}
