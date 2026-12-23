import {vox} from '../../art/hunter/voxel.mjs';
import {hide,seam,oak,gold,light,linen,paper,ink,iron,steel,rust} from './clothes.mjs';

// The planted pivot passes through (8,0,12) and the centre of the palm.
// Keep both points on every shaft, even on the hooked and forked ones.
function pole(rig,i){
 const b=vox(rig,'Walking staff',0,0,0,.5);
 const metal=[9,12,15].includes(i);
 b.b(14,0,22,18,70,26,metal?steel:seam,1)
  .b(14,0,22,18,5,26,iron,1).b(14,38,22,18,53,26,hide,1);
 switch(i){
   case 0: // Carved reed handle
    b.b(13,60,21,19,69,27,oak,1).b(13,57,21,19,61,27,gold,1)
     .b(14,69,22,19,72,26,oak,1).b(17,71,23,24,74,26,seam)
     .b(19,58,23,22,60,26,'9fa54b').b(20,50,24,22,58,26,'567341');break;
   case 3: // Sounding rod
    b.b(14,2,22,18,75,26,linen,1);
    for(let y=5;y<72;y+=6)b.b(14,y,22,18,y+3,26,y%4===1?rust:hide,1).at(15,y+3,25,ink);
    b.b(13,73,21,19,77,27,rust,1);break;
   case 6:
    b.b(14,50,22,18,71,26,hide).b(16,61,23,21,65,26,oak)
     .b(19,63,23,23,71,26,seam).b(13,51,21,19,55,27,'aeb665',1);break;
   case 9: // Leave the guide's cloth pennant clear of the handle.
    b.b(13,54,21,19,69,27,'7d3146',1).b(12,68,21,20,71,27,iron,1)
     .b(14,57,26,18,60,27,gold).b(11,6,20,21,8,28,iron,2);break;
   case 12:
    b.b(14,6,22,18,62,26,'855333',1).b(14,57,22,18,62,26,light,1)
     .b(14,63,22,18,78,26,iron,1).b(16,74,22,25,78,26,steel,1)
     .b(23,69,22,26,76,26,steel,1);break;
   case 15:
    b.b(14,8,22,18,35,26,'dd532e',1).b(11,7,19,21,9,29,iron,3)
     .b(13,55,21,19,68,27,iron,2).b(9,66,22,25,70,26,steel,1)
     .b(22,64,22,28,68,26,iron).b(11,68,22,18,71,26,rust);break;
   case 18:
    b.b(13,62,21,19,72,27,oak,1).b(13,58,21,19,63,27,'a9351e',1)
     .b(17,56,23,23,60,27,rust,1).b(21,51,24,24,57,26,gold);break;
   case 21:
    b.b(14,12,22,18,69,26,'453528',1).b(13,53,21,19,59,27,hide,2)
     .b(13,66,21,23,70,27,hide,2).b(20,62,21,24,68,27,oak,1)
     .b(13,60,21,19,62,27,gold,1);break
 }
 b.build()
}

// The chart animations fold away the whole handheld object as a single
// unit before putting a story document in the same hand.
function fieldKit(palm,i){
 const b=vox(palm,'Notes',0,0,0,.5);
 switch(i){
   case 1: // Small blue bird list with a bookmark and a tucked feather
    b.b(-8,-7,-8,2,9,-4,'303952').b(-6,-6,-8,1,8,-3,'416886')
     .b(-7,9,-8,1,10,-4,linen).b(-4,-10,-5,-2,-5,-2,rust)
     .ink(-7,6,-3,['...g..','..ggg.','.ggg..','gg.g..'],{g:light});
    for(let k=0;k<5;k++)b.b(-8-k,7+k,-7,-5-k,10+k,-5,k<4?paper:ink);break;
   case 4: // Corked water samples
    b.b(-13,-6,-9,1,0,-3,hide,1).b(-12,-2,-4,1,0,-2,oak);
    for(const [x,c] of [[-11,'538b8b'],[-6,'308998']]){
      b.b(x,-3,-8,x+4,6,-4,c,1).b(x+1,5,-7,x+3,8,-5,linen)
       .b(x,7,-8,x+4,9,-4,oak,1).b(x+1,2,-5,x+2,6,-4,'c9eee3')
    }
    break;
   case 7:
    b.b(-10,-5,-8,2,9,-4,'285253').b(-9,-4,-7,1,8,-3,'457d71')
     .b(-8,8,-7,1,10,-4,paper).b(-7,0,-4,-2,5,-2,paper)
     .b(-5,1,-3,-4,4,-1,rust).b(-6,2,-3,-3,3,-1,rust);break;
   case 10: // Split rock with a vein of quartz
    b.b(-9,-3,-8,3,5,-3,'695052',3).b(-7,4,-8,2,8,-2,steel,2)
     .b(-5,6,-7,-1,10,-4,'c7b3a4',1).b(-6,1,-4,-4,6,-2,linen)
     .b(-5,4,-4,-2,7,-1,paper);break;
   case 13:
    b.b(-10,-7,-9,3,11,-5,hide).b(-9,-6,-8,1,10,-4,'ba722f')
     .b(-8,11,-8,2,12,-5,linen)
     .ink(-9,7,-4,['......ww.','.....w..w','ww..ww...','.ww.ww...','..wwwww..','..wwww...','.ww......'],{w:paper});break;
   case 16: // Survey compass
    b.b(-9,-5,-9,3,7,-3,iron,3).b(-8,-4,-4,2,6,-2,gold,3)
     .b(-7,-3,-3,1,5,-1,linen,2).b(-5,1,-2,-3,4,0,rust)
     .b(-3,-2,-2,-1,1,0,ink).b(-4,0,-1,-2,2,1,iron);break;
   case 19:
    b.b(-15,-5,-9,2,9,-5,hide).b(-14,-4,-7,1,8,-4,linen)
     .b(-11,8,-6,-4,10,-3,gold).ink(-12,6,-4,['.a..a..','.aa.aa.','..aaa..','...a.aa','aa.a.a.','.aaa...','...a...','...a...'],{a:'767534'});break;
   case 22:
    b.b(-7,-7,-8,2,8,-3,iron,1).b(-6,6,-7,-4,17,-5,ink)
     .b(-6,2,-4,0,6,-2,'6d937b').b(-5,3,-2,-1,4,-1,'e7e49c')
     .b(-6,-4,-4,-4,0,-2,ink).at(-3,7,-3,rust);break
 }
 b.build()
}
export function equipment(rig,palm,i){
 if(i%3===0)pole(rig,i);
 if(i%3===1)fieldKit(palm,i)
}
