// All the hair, hats and face belong to the same voxel skin. Edges merge
// where they meet, even at the thin line between a lens and the temple.
const honey='d68c32',gold='ffca52',bright='fff0ad',band='65362a',rope='edc18a';

function braid(f,p,sign,x,y,z,n,colour){
 const [dark,hair,light]=p.hair;
 for(let k=0;k<n;k++){
   const a=x+sign*(k%2?1:-1),w=k<3?5:4;
   f.b(a-w,y-3,z-w,a+w,y+5,z+w,dark,2)
    .b(a-w,y-1,z-1,a+w,y+4,z+w+1,hair,2)
    .b(a-2,y+1,z+w,a+1,y+3,z+w+1,light);
   y-=4;z=Math.min(18,z+4)
 }
 f.b(x-4,y+1,z-4,x+4,y+4,z+3,colour,2).b(x-3,y-5,z-3,x+3,y+1,z+3,hair,1)
  .b(x-2,y-7,z-2,x+2,y-3,z+3,light,1)
}
function wave(f,p,x,y,z,sign,n,dy,dz,w=7){
 const [dark,hair,light]=p.hair;
 for(let k=0;k<n;k++){
   f.b(x-w,y-3,z-4,x+w,y+3,z+3,dark,2)
    .b(x-w,y-1,z-4,x+w,y+5,z+4,hair,2)
    .b(x-w+2,y+2,z+3,x+w-1,y+4,z+4,light,1);
   x+=sign;y+=dy;z+=dz
 }
}
function bun(f,p,x,y,z,w){
 const [dark,hair,light]=p.hair;
 f.b(x-w,y-5,z-w,x+w,y+6,z+w,dark,4)
  .b(x-w+1,y+1,z-w,x+w,y+9,z+w,hair,4)
  .b(x-w+3,y+8,z-w+2,x+w-2,y+11,z+w-2,light,3)
}
export function haircut(f,i,p){
 const [dark,hair,light]=p.hair;
 // The back is visible on approach and while the villager turns.
 f.b(-15,0,-16,15,16,0,dark,5).b(-16,8,-15,16,21,11,hair,6)
  .b(-15,16,-14,15,24,15,hair,6).b(-12,22,-12,12,26,11,light,5);
 for(const s of [-1,1]){
   const x=s<0?-16:12;
   f.b(x,6,3,x+4,18,12,dark,1).b(x,11,6,x+4,20,14,hair,1)
 }
 switch(i){
   case 0:
    wave(f,p,1,19,14,-3,4,-2,0);
    f.b(12,0,9,15,16,15,dark,1).b(13,-2,12,15,4,14,hair);
    braid(f,p,-1,-14,5,5,6,'963521');break;
   case 1: // 윤호. Close temples and windblown tufts, with a bare forehead.
    f.b(-17,18,-16,17,23,17,hair,6).b(-13,18,15,13,20,17,dark);
    for(const [x,z,y,w,lean] of [[-13,6,23,4,-3],[-8,-6,28,4,-2],[-6,11,26,5,2],
      [0,4,31,4,2],[5,10,24,4,2],[9,-4,28,4,3],[14,5,23,3,2]]){
      f.b(x-w,20,z-4,x+w,y+1,z+5,hair,2)
       .b(x-w+lean,y-1,z-3,x+w+lean,y+3,z+4,light,2)
       .b(x+2*lean-1,y+2,z-2,x+2*lean+2,y+5,z+2,hair,1)
    }
    f.b(-17,14,10,-11,20,16,hair,2).b(10,15,10,16,20,16,hair,1)
     .b(2,16,15,5,21,18,hair,1).b(-9,12,16,-4,13,17,dark).b(4,13,16,10,14,17,dark);break;
   case 2:
    for(const x of [-17,12])f.b(x,2,-4,x+5,13,3,hair,1).b(x,-2,-8,x+4,6,-1,light);
    break;
   case 3:
    f.b(-16,3,7,-12,15,13,light).b(12,3,7,16,14,13,light)
     .b(-16,-3,-12,16,6,-3,hair,4);break;
   case 4:
    bun(f,p,-14,20,-9,11);
    f.b(-24,15,-8,-18,27,0,'e69928',2).b(-24,23,-4,-19,28,2,gold,1)
     .b(-20,20,-6,-11,26,5,'dda22e',2).b(-21,17,-4,-17,21,5,gold);
    wave(f,p,7,21,12,-5,4,-1,0);
    f.b(-14,9,12,-11,20,16,hair,1).b(-12,11,14,-8,18,17,dark)
     .b(-3,15,13,4,20,17,hair).b(0,12,14,3,19,17,dark);
    f.b(14,5,10,18,19,14,hair,1).b(16,0,10,19,7,15,dark,1)
     .b(14,-2,13,18,1,16,light);break;
   case 5:
    for(const x of [-17,11]){
      f.b(x,-3,-10,x+7,16,4,hair,3).b(x-1,-4,-5,x+8,2,3,dark,2)
       .b(x,5,9,x+5,16,14,light,1)
    }
    break;
   case 6:
    wave(f,p,7,18,13,-4,5,-2,0,5);
    f.b(-17,-1,-13,16,7,-4,dark,3).b(-19,-2,-6,-12,3,2,hair,1)
     .b(10,8,11,14,18,15,hair);break;
   case 7: // 재인. Straight fringe, blunt jaw-length bob and two brass clips.
    f.b(-19,0,-17,19,21,7,hair,6).b(-18,16,-16,18,25,15,hair,6)
     .b(-14,23,-12,14,27,12,hair,5).b(-17,14,9,17,23,17,hair,3)
     .b(-14,13,15,14,15,18,dark).b(-12,15,16,12,20,18,hair)
     .b(-11,18,17,3,20,18,light).b(6,18,17,10,20,18,light)
     .b(-5,13,16,-4,16,18,hair).b(8,13,16,9,15,18,hair);
    for(const x of [-19,13]){
      f.b(x,-4,-10,x+6,20,14,dark,2).b(x+1,0,-6,x+5,21,15,hair,1)
       .b(x,-5,-7,x+6,-2,13,dark,2).b(x+1,14,10,x+4,19,15,light,1)
    }
    f.b(-18,14,14,-11,15,19,gold).b(-17,16,15,-11,17,19,'ec985a');break;
   case 8:
    f.b(-18,-4,-14,18,13,2,hair,6);
    for(const x of [-20,13])f.b(x,-4,-9,x+7,10,1,dark,2)
     .b(x-1,1,-9,x+8,6,0,light,2).b(x,6,8,x+4,14,12,light);
    break;
   case 9:
    bun(f,p,-10,6,-16,7);f.b(-19,5,-20,-8,9,-10,'be552b',2);
    wave(f,p,-12,3,-16,-2,5,-4,3);
    f.b(-26,-20,-10,-17,-11,0,hair,3).b(-26,-23,-7,-21,-19,-3,light);
    wave(f,p,0,18,12,-3,4,-2,0);f.b(12,-2,9,15,16,14,dark,1);break;
   case 10:
    f.b(-15,19,-13,15,27,8,hair,6).b(-13,23,-9,13,28,7,light,4);
    for(const x of [-16,12])f.b(x,4,-1,x+4,20,13,light,1).b(x,15,10,x+4,19,14,hair);
    f.b(-14,20,-10,14,26,16,light,5).b(-11,19,12,11,22,17,hair,1)
     .b(-7,18,12,6,22,17,hair,1).b(-4,17,14,3,20,17,hair,1)
     .b(-10,21,15,10,23,17,light,1);
    for(const x of [-8,-4,2,7])f.b(x,21,-2,x+2,27,15,light,1);
    f.b(-11,13,16,-5,14,17,dark).b(5,13,16,11,14,17,dark);break;
   case 11:
    f.b(-17,-3,-15,17,13,4,light,5);
    for(const x of [-18,12])f.b(x,6,6,x+6,16,12,hair,2)
     .b(x,-2,-12,x+6,4,0,light,2);
    break;
   case 12:
    wave(f,p,5,18,13,-4,5,-2,0,5);braid(f,p,1,-15,7,2,7,'32333a');break;
   case 13: // 유림. A centre part and two long, loose waves below the shoulders.
    f.b(-17,-23,-17,17,19,1,dark,5).b(-13,-27,-16,13,0,-8,hair,3);
    for(const side of [-1,1]){
      for(const [x,y,z,w] of [[7,24,9,6],[12,21,12,6],[15,16,10,5],[17,10,8,4],
        [16,4,8,5],[15,-2,10,6],[15,-8,14,6],[18,-14,15,6],[19,-19,15,4],[16,-23,15,3]]){
        const a=x*side;
        f.b(a-w,y-4,z-7,a+w,y+4,z+5,dark,2)
         .b(a-w+1,y-2,z-3,a+w,y+4,z+6,hair,2)
         .b(a+1,y,z+5,a+3,y+4,z+6,light)
      }
      for(let k=0;k<5;k++){
        const x=side*(3+k*2);
        f.b(x-2,19-k,15,x+2,24-k,18,hair,1).b(x-1,23-k,17,x+2,24-k,18,light)
      }
    }
    break;
   case 14:
    for(const x of [-19,13])for(let k=0;k<4;k++){
      const a=x+(k%2?2:0),z=-10+5*k,y=k*3;
      f.b(a-1,y-4,z,a+7,y+6,z+8,dark,2).b(a-2,y,z+1,a+8,y+4,z+9,hair,2)
       .b(a,y+3,z+7,a+6,y+5,z+9,light)
    }
    wave(f,p,-1,17,14,-3,4,-2,0,5);
    f.b(10,13,13,19,18,17,hair,1).b(16,16,10,22,19,16,light,2);break;
   case 15:
    f.b(-11,3,-22,3,14,-12,'8d251d',3).b(-10,4,-23,2,7,-14,'ef8b33');
    wave(f,p,-5,4,-19,-3,6,-4,2,6);
    f.b(-18,-4,6,-13,16,13,hair,2).b(-16,-6,12,-13,9,15,light,1);break;
   case 16:
    for(let k=0;k<6;k++){
      const x=k*6-18,y=[12,15,13,15,17,12][k];
      f.b(x,y,3,x+7,y+10,17,hair,2).b(x-2,y+5,1,x+6,y+12,15,light,3)
       .b(x-4,y+8,-1,x+4,y+14,8,hair,2)
    }
    f.b(-19,2,-9,-12,20,2,hair,2).b(-21,5,-6,-14,10,2,light,2)
     .b(9,23,-7,16,30,4,hair,2);break;
   case 17:
    f.b(-18,-7,-13,18,8,1,hair,5).b(-16,-10,-10,17,0,-3,dark,3);
    for(const x of [-18,12])f.b(x,-2,5,x+6,14,12,dark,1).b(x,7,10,x+5,16,14,hair,1);
    break;
   case 18:
    wave(f,p,7,19,13,-4,5,-2,1,6);
    braid(f,p,1,14,7,4,6,'b53421');f.b(-14,0,10,-11,13,14,dark);break;
   case 19: // 혜진. Silver hair swept up from both temples into a pencil knot.
    f.b(-16,16,-15,16,23,16,hair,5).b(-14,20,-11,14,26,13,light,5);
    for(const side of [-1,1])for(let k=0;k<5;k++){
      const x=side*(14-k*2);
      f.b(x-2,10+2*k,11,x+2,17+2*k,16,light,1).b(x-2,15+2*k,15,x+2,18+2*k,17,hair)
    }
    f.b(1,23,-11,17,28,8,'91303b',3);
    bun(f,p,10,28,-3,10);
    f.b(3,26,5,17,30,9,hair,1).b(6,29,7,11,35,9,light,1);
    for(let k=0;k<8;k++)f.b(-5+4*k,24+k,7,-1+4*k,26+k,10,'f9b83d');
    f.b(25,31,7,29,33,10,'b1ae84').b(29,31,7,33,33,10,'ee7157')
     .b(-8,24,7,-5,26,10,rope).at(-9,24,9,dark);break;
   case 20:
    for(const x of [-18,11])f.b(x,-2,-10,x+7,13,6,light,3).b(x+1,4,6,x+5,13,11,hair);
    break;
   case 21:
    f.b(-16,0,-8,16,10,2,hair,3).b(-16,6,6,-13,17,12,light)
     .b(10,11,9,16,16,13,hair);break;
   case 22:
    f.b(-19,6,-17,-6,17,-7,dark,4).b(-21,5,-14,-15,15,-9,'ad3f34',2);
    wave(f,p,-20,7,-11,0,6,-5,2,5);
    f.b(-26,-14,-7,-19,5,2,dark,2).b(-23,-22,-3,-18,-16,4,hair,1);
    wave(f,p,-5,24,11,4,6,-2,1,6);
    f.b(11,-4,10,16,16,16,dark,1).b(12,-8,12,15,9,17,hair)
     .b(-16,8,5,-13,18,13,hair,1).b(-18,2,-1,-15,10,8,'4e4846',1)
     .b(-19,4,2,-16,9,7,'aea58c',1);break;
   case 23:
    bun(f,p,-10,3,-15,7);wave(f,p,6,18,13,-4,5,-2,0,5);
    f.b(10,10,8,15,18,15,hair,1).b(-17,-3,5,-13,11,13,dark,1)
     .b(13,-4,7,18,10,14,hair,1).b(15,-7,6,18,-2,11,dark);break
 }
}

function crown(f,p,top){
 f.b(-18,17,-17,18,top-4,18,p.cloth,7)
  .b(-16,top-5,-15,16,top-1,16,p.cloth,7)
  .b(-14,top-2,-12,14,top,13,p.edge,6)
}
function pin(f,x,y,z,symbol){
 f.b(x-4,y-4,z,x+4,y+4,z+2,honey,1).b(x-3,y-3,z+1,x+3,y+3,z+3,gold);
 f.ink(x-2,y+2,z+3,symbol,{x:band,o:bright})
}
function rolled(f,p,base,height,lean){
 crown(f,p,28);
 f.b(-15+lean,24,-14,15+lean,height-2,13,p.cloth,6)
  .b(-11+lean,height-2,-11,11+lean,height,10,p.cloth,5)
  .b(-18,base,-17,18,base+7,18,p.shade,6)
  .b(-18,base+1,-17,18,base+6,19,p.cloth,6);
 for(let x=-12;x<13;x+=4)f.b(x,base+1,17,x+2,base+6,20,p.edge);
 for(const x of [-18,17])for(let z=-10;z<12;z+=4)f.b(x,base+1,z,x+1,base+6,z+2,p.edge)
}
export function headwear(f,i,p){
 const {cloth,shade,edge}=p;
 switch(i){
   case 0:
    crown(f,p,31);f.b(-24,15,-21,24,17,24,'483325',11)
     .b(-24,17,-21,24,19,24,cloth,11).b(-18,19,-16,18,22,18,'97351f',7)
     .b(-14,21,16,13,22,19,honey);
    pin(f,5,23,18,['o.x..','..x..','xxxxx','..x..','..x..']);break;
   case 2:
    rolled(f,p,14,31,-2);f.b(-10,19,18,-4,23,20,'6c4836').at(-8,20,20,rope);break;
   case 3:
    crown(f,p,29);
    f.b(-18,17,-16,18,21,18,'954623',7).b(-21,16,-19,21,19,21,cloth,8)
     .b(-23,14,-23,23,17,24,edge,10).b(-24,12,-25,24,15,18,cloth,9)
     .b(-23,9,-26,23,13,-4,cloth,7).b(-21,5,-25,21,11,-9,edge,6)
     .b(-19,1,-25,19,6,-15,cloth,3).b(-12,22,17,-10,24,19,band)
     .b(-6,22,17,-4,24,19,band);break;
   case 5:
    rolled(f,{cloth:'b89c89',shade:'876957',edge:'e9cba9'},14,32,-4);
    f.b(-20,23,-10,-12,29,6,'d6b49a',4).b(-21,18,-8,-17,25,2,'b89c89',2);break;
   case 6:
    crown(f,p,29);
    f.b(-18,17,-16,18,20,18,band,7).b(-20,15,-18,24,17,23,shade,8)
     .b(-20,17,-18,24,19,23,cloth,8).b(-21,17,-13,-16,22,14,cloth,3)
     .b(-21,21,-8,-17,25,10,edge,2);
    for(let j=0;j<6;j++)f.b(-18-j,19+j*2,8,-14-j,23+j*2,12,j%2?'839a37':'547444');
    f.b(-25,27,4,-20,30,11,'b5ab35').b(-19,21,12,-14,24,16,honey,1);break;
   case 8:
    rolled(f,p,16,29,3);f.b(9,16,17,16,21,20,'7d4025').at(12,18,20,gold);break;
   case 9:
    f.b(-19,16,-16,17,26,18,cloth,6).b(-18,24,-14,13,29,17,cloth,7)
     .b(-16,28,-11,8,30,12,edge,6).b(-19,17,-16,17,20,19,shade,6)
     .b(-19,15,5,18,17,26,'582634',6).b(-19,16,6,18,18,25,edge,5);
    pin(f,-7,21,19,['..o..','.oxo.','oxxxo','.oxo.','..o..']);break;
   case 11:
    rolled(f,p,15,28,0);f.b(-12,20,16,12,24,19,cloth,1);break;
   case 12:
    f.b(-17,16,-16,17,23,17,shade,6).b(-20,22,-17,20,27,20,cloth,8)
     .b(-18,26,-16,18,29,18,edge,8).b(-14,18,16,14,20,18,band)
     .b(-20,15,5,20,17,23,'1d2b36',6).b(-17,14,14,17,16,27,shade,5)
     .b(-13,15,25,13,16,27,honey,1);
    pin(f,2,22,20,['..x..','.xxx.','..x..','xxxxx','..x..']);break;
   case 14:
    rolled(f,p,16,30,4);f.b(-14,22,-16,22,28,13,cloth,8)
     .b(-11,27,-12,21,30,12,edge,6).b(7,30,-6,14,33,1,shade,2);break;
   case 15:
    crown(f,p,31);f.b(-20,15,-17,20,18,21,'47404a',7)
     .b(-19,17,-17,19,23,18,shade,6).b(-18,20,-15,18,24,17,band,5);
    f.b(-17,20,14,17,24,19,'b44928',3).b(-7,17,17,7,28,22,'363441',2)
     .b(-5,18,21,5,27,23,'db712a',1).b(-4,19,22,4,26,24,gold,2)
     .b(-2,21,23,2,25,24,bright).b(-3,19,23,3,20,24,'e98c2e');
    for(const x of [-18,14])f.b(x,5,0,x+4,19,12,shade,2).b(x+1,0,5,x+3,11,10,band);
    break;
   case 17:
    rolled(f,p,15,32,1);
    f.b(-14,16,19,-3,22,21,band).ink(-13,20,21,['.....x...','..x.xxx..','.xxxxxxx.','xxxxxxxxx'],{x:gold});
    for(const x of [-19,15])f.b(x,4,-5,x+4,19,7,shade,2).b(x,5,-4,x+4,13,4,cloth);
    break;
   case 18:
    crown(f,p,28);f.b(-18,18,-16,18,21,18,'a83221',6)
     .b(-23,16,-20,23,19,21,honey,10).b(-26,14,-23,26,17,23,cloth,11)
     .b(-27,13,-24,27,15,24,edge,11).b(-17,19,10,-15,23,20,band);
    f.ink(-21,27,20,['.....r.....','....rrr....','r...rhr...r','rr.rrhrr.rr','rrrrrhrrrrr','.rrrrhrrrr.','..dddhddd..','.dd..h..dd.','.....d.....'],{r:'cc391d',h:'fa6821',d:'8c271d'});
    pin(f,6,21,18,['..o..','.o.o.','.oxo.','.ooo.','.....']);break;
   case 20:
    f.b(-17,17,-16,17,25,18,cloth,6).b(-14,25,-14,14,29,15,edge,6)
     .b(-20,16,-17,20,20,19,shade,6).b(-25,14,-24,25,16,24,cloth,10)
     .b(-24,16,-24,24,18,24,edge,10);
    for(const x of [-20,17])f.b(x,1,-13,x+3,16,4,cloth,1).b(x,-4,-11,x+3,2,8,edge,1);
    f.b(-17,-5,-20,17,15,-14,cloth,2);break;
   case 21:
    crown(f,p,32);
    f.b(-18,16,-16,18,21,18,band,6).b(-22,14,-22,23,16,23,shade,8)
     .b(-22,16,-21,23,17,23,edge,8).b(18,17,-13,23,22,15,shade,2)
     .b(19,22,-10,22,25,11,cloth,1).b(-15,18,17,-11,20,20,honey);
    pin(f,-2,22,18,['..x..','.x.x.','x.o.x','.x.x.','..x..']);break;
   case 23:
    f.b(-17,16,-18,17,24,14,cloth,5).b(-13,22,-15,14,27,12,edge,5)
     .b(-18,12,-15,-9,20,9,shade,3).b(-19,4,-13,-15,15,2,cloth,2)
     .b(-19,0,-12,-13,7,-4,shade,1);
    wave(f,{hair:[shade,cloth,edge]},-17,3,-10,-2,4,-4,1,4);
    f.b(-18,-13,-11,-13,2,-5,cloth,1).b(-15,16,8,-8,22,16,cloth,2);
    f.ink(-19,22,15,['..gg....w..','.gggg..www.','..gg....w..','...s...s...','...ss.s....','....ss.....','....s......'],{g:gold,w:bright,s:'aac35c'});break
 }
}
