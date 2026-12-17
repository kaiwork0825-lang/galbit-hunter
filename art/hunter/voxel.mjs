import * as T from 'three';
export {T};
export const {sin, cos, PI, max, min, abs, sqrt}=Math;
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const TAU=PI*2;
export function group(parent,name,x=0,y=0,z=0){
 const g=new T.Group();g.name=name;g.position.set(x,y,z);if(parent)parent.add(g);return g;
}
export const mix=(a,b,u)=>a+(b-a)*u;
const hue=new Map();
export function color(k){
 if(!hue.has(k))hue.set(k,new T.Color(k.length===6?'#'+k:k));
 return hue.get(k);
}
export const material=new T.MeshStandardMaterial({roughness:.84,metalness:0,vertexColors:true,flatShading:true});
material.name='Autumn pigment';
const table=[65536,256,1],base=128*(65536+257);
const key=(x,y,z)=>x*65536+y*256+z+base;
const xyz=a=>[(a>>16)-128,((a>>8)&255)-128,(a&255)-128];
export class Vox {
 constructor(node,name,x=0,y=0,z=0,scale=1){this.node=node;this.name=name;this.origin=[x,y,z];this.scale=scale;this.cells=new Map();}
 // All boxes have inclusive lower and exclusive upper bounds.
 box(x,y,z,X,Y,Z,c,r=0){
  const fn=typeof c==='function';
  for(let u=x;u<X;u++)for(let v=z;v<Z;v++){
   if(min(u-x,X-1-u)+min(v-z,Z-1-v)<r)continue;
   for(let j=y;j<Y;j++){
    const k=key(u,j,v),h=fn?c(u,j,v,this.cells.get(k)):c;
    if(h)this.cells.set(k,h);else this.cells.delete(k);
   }
  }
  return this;
 }
 b(...p){return this.box(...p)}
 at(x,y,z,c){const k=key(x,y,z);if(c)this.cells.set(k,c);else this.cells.delete(k);return this}
 // A small pattern stamps visible details into an existing face.
 ink(x,y,z,lines,colors,axis='X',sign=1){
  lines.forEach((line,j)=>[...line].forEach((l,i)=>{
   if(l==='.'||l===' ')return;
   const c=colors[l];if(!c)throw Error('ink '+l+' '+this.name);
   this.at(x+(axis==='X'?i*sign:0),y-j,z+(axis==='Z'?i*sign:0),c);
  }));return this
 }
 build(mat=material,occlusion=true){
  const cells=this.cells,pos=[],nrm=[],cols=[],inds=[],scale=this.scale;
  // One oriented grid of quads for each normal. Neighboring cells only
  // emit their outside shell. Merge adjacent pixels with matching AO.
  for(let d=0;d<3;d++)for(const sign of [1,-1]){
   const u=(d+1)%3,v=(d+2)%3,off=table[d]*sign,du=table[u],dv=table[v],sides=new Map();
   const n=[0,0,0];n[d]=sign;
   for(const [k,c] of cells){
    const a=k+off;if(cells.has(a))continue;
    let ao=0;
    if(occlusion)ao=(+cells.has(a+du))+(+cells.has(a-du))+(+cells.has(a+dv))+(+cells.has(a-dv));
    const val=c+'|'+ao;sides.set(k,val);
   }
   const keys=Array.from(sides.keys()).sort((a,b)=>a-b);
   for(const k of keys){
    const val=sides.get(k);if(!val)continue;
    let w=1,h=1;
    while(sides.get(k+w*du)===val)w++;
    outer:while(true){for(let i=0;i<w;i++)if(sides.get(k+h*dv+i*du)!==val)break outer;h++}
    for(let i=0;i<w;i++)for(let j=0;j<h;j++)sides.delete(k+i*du+j*dv);
    const [c,o]=val.split('|');const p=xyz(k),f=(1-.124*Number(o))*(d===1?(sign===1?1.035:.83):.992);
    const rgb=color(c),l=pos.length/3;
    if(sign>0)p[d]++;
    const corners=[[0,0],[w,0],[w,h],[0,h]];
    for(const [a,b] of corners){
     const a3=p.slice();a3[u]+=a;a3[v]+=b;
     pos.push(...a3.map(t=>t*scale));nrm.push(...n);
     cols.push(min(1,rgb.r*f),min(1,rgb.g*f),min(1,rgb.b*f));
    }
    if(sign>0)inds.push(l,l+1,l+2,l,l+2,l+3);
    else inds.push(l,l+2,l+1,l,l+3,l+2);
   }
  }
  const m=new T.BufferGeometry();
  m.setAttribute('position',new T.Float32BufferAttribute(pos,3));m.setAttribute('normal',new T.Float32BufferAttribute(nrm,3));m.setAttribute('color',new T.Float32BufferAttribute(cols,3));
  m.setIndex(inds);m.computeBoundingSphere();
  const mesh=new T.Mesh(m,mat);mesh.name=this.name;mesh.position.set(...this.origin);
  mesh.castShadow=mesh.receiveShadow=true;
  this.node.add(mesh);return mesh;
 }
}
export const vox=(...args)=>new Vox(...args);
