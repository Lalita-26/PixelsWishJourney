// Original pixel-art room renderer. World coordinates match chapters.js collision and interaction points.
const THEMES = [
 {wall:'#244b43',dark:'#172d35',trim:'#729669',floor:['#b17d53','#c08e60','#b98759','#d09d6e'],line:'#80573e',rug:'#94464c',rugLight:'#d0a363'},
 {wall:'#3c625a',dark:'#20363b',trim:'#93a774',floor:['#b7996a','#c9aa7b','#ba9d70','#d2b583'],line:'#81644e',rug:'#88556d',rugLight:'#e1bf94'},
 {wall:'#38584b',dark:'#23343a',trim:'#9a9f68',floor:['#8e6345','#b07c50','#9d6e4b','#ba8958'],line:'#694835',rug:'#527970',rugLight:'#d7b46d'},
 {wall:'#34496b',dark:'#1b2945',trim:'#8ca4b2',floor:['#476582','#536e88','#5c7894','#455d7a'],line:'#31455f',rug:'#4a5281',rugLight:'#d9bb78'},
 {wall:'#24584f',dark:'#182f38',trim:'#89ae80',floor:['#3a6960','#48796a','#3b625c','#508272'],line:'#294c4c',rug:'#356852',rugLight:'#d6bb72'},
];
const px=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
const poly=(c,pts,color)=>{c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);c.closePath();c.fillStyle=color;c.fill();};
const rand=(x,y)=>((x*73+y*151+x*y*7)%997)/997;
const box=(c,x,y,w,h,base,edge='#4c3c35',hi='#d3ae80')=>{
 px(c,x,y,w,h,'#28303b');px(c,x+1,y+1,w-2,h-2,edge);px(c,x+2,y+2,w-4,h-4,base);
 px(c,x+3,y+3,w-6,2,hi);px(c,x+3,y+5,2,h-8,hi);
 px(c,x+3,y+h-5,w-6,2,'#4f3c37');px(c,x+w-4,y+5,1,h-8,'#483b3b');
};
function glow(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
}
function floor(c,t,stone=false){
 px(c,0,0,640,480,t.dark);px(c,24,36,592,423,t.line);px(c,31,45,578,405,t.floor[0]);
 if(stone){
  for(let row=0;row<13;row++)for(let col=-1;col<12;col++){
    const x=32+col*55+(row%2)*26,y=46+row*31;
    const left=Math.max(32,x),right=Math.min(607,x+54);if(right<=left||y>=448)continue;
    const h=Math.min(30,448-y);
    px(c,left,y,right-left,h,t.line);px(c,left+1,y+1,right-left-2,h-2,t.floor[(row+col+12)%4]);
    px(c,left+2,y+2,right-left-4,1,'#ffffff18');
    for(let i=0;i<5;i++){const gx=left+2+Math.floor(rand(col+15,i+row)*Math.max(1,right-left-6));px(c,gx,y+4+i*4,2+i%3,1,'#ffffff16');}
  }
 }else{
  for(let row=0;row<13;row++)for(let col=-1;col<8;col++){
    const x=32+col*88+(row%2)*44,y=46+row*31,left=Math.max(32,x),right=Math.min(608,x+87);
    if(right<=left||y>=449)continue;
    const h=Math.min(30,449-y);
    px(c,left,y,right-left,h,t.line);px(c,left+1,y+1,right-left-2,h-2,t.floor[(row+col+8)%4]);
    px(c,left+2,y+2,right-left-4,2,'#f7d9b028');
    for(let i=0;i<10;i++){
      const gx=left+3+Math.floor(rand(col+11,row*11+i)*Math.max(1,right-left-11)),gy=y+4+(i*7)%Math.max(1,h-6);
      px(c,gx,gy,Math.min(5+i%12,right-gx-1),1,i%3?'#68493524':'#fff0c936');
    }
    if(right-left>35){
      px(c,left+4,y+5,2,2,'#6b4c3c77');px(c,right-7,y+h-7,2,2,'#6b4c3c77');
      const kx=left+12+Math.floor(rand(col+13,row)*Math.max(1,right-left-26)),ky=y+12+(row%2)*3;
      px(c,kx-3,ky,6,1,'#68433240');px(c,kx,ky+1,4,1,'#68433255');px(c,kx+1,ky+2,2,1,'#68433266');
      px(c,kx-5,ky-2,12,1,'#f6d49b44');
    }
  }
 }
 // Deep green wall panels with trim, bevels and repeating carved motifs.
 px(c,0,0,640,45,t.dark);px(c,22,3,596,34,t.wall);
 for(let x=28;x+44<616;x+=56){
  px(c,x,4,2,34,t.dark);px(c,x+3,5,2,29,t.trim);px(c,x+11,9,34,1,t.trim);
  px(c,x+11,10,1,20,t.trim);px(c,x+44,10,1,20,t.trim);px(c,x+11,30,34,1,t.dark);
  px(c,x+25,15,4,8,t.trim);px(c,x+22,18,10,2,t.trim);
 }
 px(c,20,36,600,3,t.trim);px(c,20,39,600,6,t.dark);px(c,24,44,592,2,'#d5b883');
 px(c,0,44,23,414,t.dark);px(c,617,44,23,414,t.dark);px(c,24,47,4,402,t.trim);px(c,612,47,4,402,t.trim);
 px(c,24,449,592,8,t.line);px(c,0,458,640,22,t.dark);
}
function entrance(c,t,open=true){
 if(!open)return;
 px(c,273,449,94,31,'#3c3c34');px(c,278,452,84,28,'#b48b60');px(c,283,455,74,25,t.dark);
 px(c,275,452,5,28,'#e1c18b');px(c,360,452,5,28,'#e1c18b');
 px(c,285,455,70,3,t.trim);
}
function rug(c,x,y,w,h,t){
 px(c,x-3,y+4,w+6,h+4,'#422e3244');box(c,x,y,w,h,t.rug,'#583d39',t.rugLight);
 px(c,x+7,y+7,w-14,h-14,t.rugLight);px(c,x+10,y+10,w-20,h-20,t.rug);
 px(c,x+14,y+14,w-28,h-28,'#e9c9a131');
 for(let iy=y+28;iy<y+h-18;iy+=28)for(let ix=x+28;ix<x+w-18;ix+=28){
   const gold=t.rugLight;
   for(let q=0;q<5;q++){
     px(c,ix-q,iy-5+q,2,2,'#f4d49667');px(c,ix+q,iy-5+q,2,2,'#f4d49667');
     px(c,ix-q,iy+5-q,2,2,'#573c4666');px(c,ix+q,iy+5-q,2,2,'#573c4666');
   }
   px(c,ix-1,iy-1,3,3,gold);px(c,ix,iy,1,1,'#fff0b5');
 }
 for(let ix=x+14;ix<x+w-13;ix+=10){px(c,ix,y+10,5,2,t.rugLight);px(c,ix,y+h-12,5,2,t.rugLight);}
 for(let iy=y+14;iy<y+h-13;iy+=10){px(c,x+10,iy,2,5,t.rugLight);px(c,x+w-12,iy,2,5,t.rugLight);}

 for(let ix=x+10;ix<x+w-10;ix+=6){px(c,ix,y-2,2,4,t.rugLight);px(c,ix,y+h-1,2,4,t.rugLight);}
}
function bookcase(c,x,y,w=143,h=78){
 px(c,x+2,y+h-3,w,h/10,'#49363052');
 box(c,x,y,w,h,'#926b4d','#513d35','#deb583');
 for(let row=0;row<2;row++){
  const top=y+7+row*31;
  px(c,x+6,top,w-12,25,'#4b3a33');px(c,x+8,top+1,w-16,1,'#9e7756');
  let bx=x+10,i=0;
  while(bx<x+w-12){
   const bw=6+(i*7)%5,bh=14+(i*11+row*3)%10,by=top+24-bh;
   const colors=['#a96362','#597d69','#bc995f','#7894a1','#d7c4a0','#956b86'];
   px(c,bx,by,bw,bh,'#322f34');px(c,bx+1,by+1,bw-2,bh-2,colors[(i+row*2)%colors.length]);
   px(c,bx+2,by+3,1,bh-4,'#f3dbb550');px(c,bx+1,by+5,bw-2,1,'#e5c79265');
   px(c,bx+1,by+bh-4,bw-2,1,'#e5c79280');if(bw>7)px(c,bx+3,by+8,2,4,'#f6d69399');
   bx+=bw+2;i++;
  }
  px(c,x+4,top+25,w-8,4,'#c39a6b');px(c,x+6,top+28,w-12,1,'#603f36');
 }
 px(c,x+5,y+h-2,7,7,'#573f38');px(c,x+w-12,y+h-2,7,7,'#573f38');
}
function windowArt(c,x,y){
 box(c,x,y,107,80,'#c3a67c','#483f3c','#e9d2a2');
 px(c,x+7,y+7,93,59,'#335b68');px(c,x+9,y+9,89,55,'#688f9e');
 for(let i=0;i<26;i++){const sx=x+10+(i*17)%87,sy=y+10+(i*11)%48;px(c,sx,sy,i%3?1:2,i%3?1:2,'#e8f4e0');}
 for(let i=0;i<5;i++){const sx=x+11+i*20,sy=y+38+(i*7)%10;poly(c,[[sx,sy+13],[sx+9,sy],[sx+18,sy+13]],'#34525c');px(c,sx+5,sy+8,8,3,'#c2ded5');}
 px(c,x+50,y+7,4,60,'#d6cdac');px(c,x+7,y+34,93,4,'#d6cdac');
 px(c,x-5,y+69,117,7,'#b68c64');px(c,x-3,y+70,113,2,'#e4bf8a');
 for(const cx of [x-7,x+102]){
  poly(c,[[cx,y-3],[cx+13,y-3],[cx+12,y+47],[cx+8,y+60],[cx,y+57]],'#824c54');
  for(let i=2;i<10;i+=3)px(c,cx+i,y+2,2,48,i%2?'#b96b72':'#d08a87');
 }
}
// A single blocky flame, drawn at a 2-pixel grid with three warm color bands.
function drawPixelFlame(c,x,y,time){
 const outer=[
  [[17,18]],[[9,10],[16,18]],[[8,10],[16,19]],[[8,11],[15,20]],
  [[7,11],[15,21]],[[4,5],[7,12],[14,21],[24,24]],
  [[3,5],[7,13],[14,22],[23,24]],[[3,6],[7,22],[23,25]],
  [[2,25]],[[1,25]],[[1,26]],[[1,26]],[[2,26]],
  [[2,25]],[[3,24]],[[5,23]],[[7,21]],[[10,18]],
 ];
 const orange=[
  [],[],[[17,17]],[[9,9],[17,18]],[[9,10],[16,19]],
  [[8,10],[16,20]],[[4,4],[8,11],[15,20]],
  [[4,5],[8,12],[14,21],[24,24]],[[4,6],[8,21],[23,24]],
  [[3,24]],[[3,24]],[[4,24]],[[4,24]],[[5,23]],[[6,22]],
  [[8,20]],[[10,18]],[],
 ];
 const yellow=[
  [],[],[],[],[],[],[],[],[[16,16]],[[10,10],[15,17]],
  [[9,11],[14,17]],[[9,12],[13,18]],[[8,18]],[[9,19]],
  [[10,18]],[[11,18]],[[12,16]],[],
 ];
 const phase=Math.floor(time*9)%4;
 const shift=[0,1,0,-1][phase];
 for(const [rows,color] of [[outer,'#f44b13'],[orange,'#ff9612'],[yellow,'#ffe54e']]){
  rows.forEach((spans,row)=>{
   const sway=row<7?shift:0;
   for(const [left,right] of spans){
    px(c,x+(left+sway)*2,y+row*2,(right-left+1)*2,2,color);
   }
  });
 }
}
function drawHearthFire(c,x,y,elapsed){
 const time=Math.floor(elapsed*12)/12;
 // Ash bed, coals and irregular charred logs.
 px(c,x+1,y+35,59,7,'#32272b');px(c,x+4,y+34,54,4,'#71372e');
 for(let i=0;i<19;i++){
   const xx=x+3+(i*17)%54,yy=y+35+(i*3)%5;
   const hot=Math.sin(time*3+i)>-.3;
   px(c,xx,yy,2+i%3,1,hot?'#e87941':'#8a4939');
   if(hot&&i%3===0)px(c,xx+1,yy,1,1,'#ffd379');
 }
 // Ember light is strongest behind the fire and tapers toward the arch.
 glow(c,x+30,y+29,27,'rgba(244,102,35,.15)');
 drawPixelFlame(c,x+3,y+1,time);
 // Foreground logs, bark marks and tiny glowing edges.
 poly(c,[[x+5,y+36],[x+13,y+33],[x+34,y+38],[x+36,y+41],[x+12,y+41]],'#43292c');
 poly(c,[[x+8,y+36],[x+13,y+35],[x+29,y+38],[x+29,y+39],[x+13,y+39]],'#a05a3c');
 px(c,x+12,y+35,12,1,'#df864b');px(c,x+8,y+38,3,2,'#f0a15d');
 poly(c,[[x+28,y+40],[x+48,y+33],[x+55,y+35],[x+52,y+40],[x+34,y+42]],'#40292d');
 poly(c,[[x+32,y+39],[x+48,y+35],[x+52,y+36],[x+49,y+38],[x+34,y+40]],'#9f5038');
 px(c,x+45,y+35,5,1,'#f39650');px(c,x+50,y+36,3,2,'#d57542');
 for(let i=0;i<7;i++){
   const life=(time*.7+i*.149)%1;
   const sx=Math.round(x+30+(i-3)*4+Math.sin(life*5+i)*3);
   const sy=Math.round(y+31-life*31);
   if(life>.12&&life<.88){
     px(c,sx,sy,life<.38?2:1,life<.38?2:1,life<.45?'#ffe39a':'#df9251');
   }
 }
}
function fireplace(c,x,y,elapsed){
 px(c,x-6,y+91,145,10,'#49352d70');
 box(c,x,y,128,96,'#96765c','#503c36','#cfa77e');
 for(let row=0;row<6;row++)for(let col=0;col<5;col++){
  const bx=x+3+col*25+(row%2?12:0),by=y+4+row*14;
  if(bx+22>x+125)continue;
  px(c,bx,by,22,12,['#9d795e','#b18a68','#8a6955'][(row+col)%3]);
  px(c,bx+2,by+2,18,1,'#d9b18766');px(c,bx+2,by+11,18,1,'#654c3e');
 }
 poly(c,[[x+26,y+78],[x+26,y+48],[x+33,y+36],[x+43,y+28],[x+84,y+28],[x+94,y+36],[x+102,y+48],[x+102,y+78]],'#4a3a32');
 poly(c,[[x+33,y+77],[x+33,y+50],[x+41,y+39],[x+49,y+34],[x+78,y+34],[x+88,y+42],[x+95,y+51],[x+95,y+77]],'#211f26');
 drawHearthFire(c,x+34,y+35,elapsed);
 px(c,x-4,y+22,136,6,'#cfa477');px(c,x-2,y+22,132,2,'#e5c08b');
 for(let i=0;i<13;i++){px(c,x+4+i*10,y+20,7,3,'#416b4e');px(c,x+7+i*10,y+18,2,2,i%2?'#da886d':'#f3ce7a');}
 glow(c,x+64,y+69,82,'rgba(247,154,66,.13)');
}
function tree(c,x,y,scale=1,lit=3,image){
 if(image?.complete&&image.naturalWidth){
  const w=Math.round(94*scale),h=Math.round(112*scale);
  c.imageSmoothingEnabled=false;
  px(c,x-25*scale,y+91*scale,50*scale,7*scale,'#172b3544');
  c.drawImage(image,Math.round(x-w/2),Math.round(y-16*scale),w,h);
  return;
 }
 c.save();c.translate(x,y);c.scale(scale,scale);
 px(c,-26,91,52,8,'#2d3e3566');px(c,-5,77,10,18,'#684d3b');px(c,-3,79,3,14,'#9b7650');
 // Layered jagged branches with individually shaded needles and snow.
 for(const [top,width] of [[0,28],[15,43],[32,57],[49,71],[65,82]]){
  const h=25,l=-width/2,r=width/2;
  poly(c,[[0,top-3],[l*0.55,top+7],[l,top+h-3],[l+4,top+h],[l+13,top+h-4],[l+21,top+h],[r-16,top+h],[r-9,top+h-4],[r,top+h-3],[r*0.55,top+7]],'#21463c');
  poly(c,[[0,top],[l*0.48,top+9],[l+5,top+h-4],[l+14,top+h-7],[r-10,top+h-4],[r*0.4,top+9]],'#3b7857');
  for(let i=0;i<12;i++){const bx=l+8+Math.floor(rand(top,i)*(width-16)),by=top+13+(i*7)%8;px(c,bx,by,3+i%4,2,i%3?'#59936a':'#91ae81');}
 }
 for(let i=0;i<16;i++){const yy=20+(i*17)%65,span=12+yy*.29,xx=Math.round((rand(i,5)-.5)*span*2);px(c,xx-2,yy-2,5,5,'#213d36');px(c,xx-1,yy-1,3,3,['#e4ba66','#c96b72','#a1c9a2','#c5a4cb'][i%4]);px(c,xx-1,yy-1,1,1,'#fff1c8');}
 for(let i=0;i<lit;i++){const yy=29+i*22;px(c,i%2?12:-9,yy,4,4,'#fff0a1');}
 px(c,-2,-13,5,17,'#e9bd62');px(c,-8,-7,17,5,'#e9bd62');px(c,0,-6,3,3,'#fff6d6');
 c.restore();
}
function gift(c,x,y,w,h,body,ribbon){
 box(c,x,y,w,h,body,'#573e3d','#efc6a0');px(c,x+Math.floor(w/2)-2,y+2,4,h-4,ribbon);px(c,x+2,y+5,w-4,3,ribbon);
 px(c,x+w/2-6,y-3,5,4,ribbon);px(c,x+w/2+1,y-3,5,4,ribbon);
}
function sofa(c,x,y,w=150,h=85){
 px(c,x+3,y+h-3,w-2,8,'#674b3b66');box(c,x+6,y,w-12,42,'#a85c60','#633d42','#d69a89');
 px(c,x+12,y+9,w-24,29,'#c27a76');px(c,x+13,y+30,w-26,5,'#8d4d55');
 for(let ix=x+20;ix<x+w-18;ix+=16){
  px(c,ix,y+15,1,13,'#a76564');px(c,ix-2,y+21,5,4,'#98555d');px(c,ix-1,y+21,2,1,'#e4a08e');
 }
 for(let i=0;i<2;i++){
  const cx=x+14+i*(w-28)/2;box(c,cx,y+38,(w-30)/2,33,i?'#b86e6c':'#d28b80','#743f46','#e6a999');
  for(let n=0;n<8;n++)px(c,cx+5+(n*7)%45,y+43+(n*5)%20,2,1,'#f8c59c44');
 }
 box(c,x,y+31,15,43,'#9e555d','#69404a','#d78e81');box(c,x+w-15,y+31,15,43,'#9e555d','#69404a','#d78e81');
 px(c,x+11,y+72,w-22,5,'#b57464');px(c,x+12,y+77,8,7,'#553b34');px(c,x+w-20,y+77,8,7,'#553b34');
 box(c,x+22,y+42,23,18,'#e5d1a2','#866b53','#fff0cb');px(c,x+29,y+46,8,8,'#597f63');px(c,x+32,y+49,2,2,'#d9dfad');
}
function desk(c,x,y,w=116,h=73,kind='tea'){
 px(c,x+4,y+h-1,w-8,6,'#47382e44');
 for(const leg of [x+8,x+w-16]){px(c,leg,y+14,10,h-15,'#674a38');px(c,leg+2,y+14,3,h-18,'#a87951');}
 box(c,x,y,w,22,'#b8895f','#614636','#e4c095');
 for(let i=0;i<6;i++)px(c,x+9+i*13,y+4,12,1,'#e5c49a66');
 if(kind==='tea'){
  px(c,x+18,y+5,25,9,'#eee5c8');px(c,x+22,y+5,7,6,'#bd8454');px(c,x+32,y+7,6,5,'#b57c4f');px(c,x+24,y+6,2,1,'#5e4034');
  box(c,x+72,y+3,13,12,'#f1e4c6','#8b765c','#fff4dc');px(c,x+85,y+6,5,5,'#b5a68b');px(c,x+74,y+4,9,3,'#b5865f');
  envelope(c,x+49,y+5,18,11);
 }else if(kind==='letter'){
  envelope(c,x+12,y+4,22,13);envelope(c,x+48,y+6,25,13);
  px(c,x+83,y+6,9,10,'#475d65');px(c,x+84,y+4,7,3,'#9aa3a0');px(c,x+88,y-5,2,12,'#c5b999');
 }else{
  book(c,x+36,y+2,38,16);px(c,x+18,y+5,13,10,'#dfc99c');
 }
}
function envelope(c,x,y,w=28,h=16){
 box(c,x,y,w,h,'#ead5ab','#916d51','#fdf0d0');poly(c,[[x+2,y+2],[x+w/2,y+h-4],[x+w-2,y+2]],'#fff0ce');
 px(c,x+w/2-2,y+h/2,5,4,'#a85659');px(c,x+w/2-1,y+h/2,2,1,'#e78c83');
}
function book(c,x,y,w=25,h=15){
 box(c,x,y,w,h,'#5d876f','#3d534a','#94b48b');px(c,x+3,y+3,w-6,h-6,'#e8d9af');px(c,x+w/2,y+3,1,h-6,'#998167');
 for(let i=0;i<3;i++){px(c,x+5,y+5+i*2,w/2-6,1,'#baa27c');px(c,x+w/2+3,y+5+i*2,w/2-6,1,'#baa27c');}
}
function cabinet(c,x,y,w=125,h=65){
 px(c,x+2,y+h,w,5,'#52372e66');box(c,x,y+6,w,h-6,'#a57a52','#674732','#d6af7d');
 for(let i=0;i<2;i++){
  const cx=x+7+i*(w-14)/2;box(c,cx,y+15,(w-18)/2,h-24,'#b98c60','#765035','#d9ac78');
  px(c,cx+6,y+25,3,h-40,'#91623f');
  px(c,cx+9,y+20,(w-18)/2-18,2,'#dcb27b');
  px(c,cx+9,y+h-16,(w-18)/2-18,2,'#815b41');
  for(let j=0;j<5;j++)px(c,cx+12+j*5,y+23+(j%2)*2,2,2,'#dcb27b');px(c,cx+(w-18)/4-2,y+31,5,4,'#d9bd73');px(c,cx+(w-18)/4-1,y+31,3,1,'#fff0b0');
 }
 box(c,x-3,y,w+6,8,'#bd9469','#624634','#e1bc87');
 for(let i=0;i<2;i++){px(c,x+8+i*(w-21),y+h-1,6,6,'#654632');}
}
function lamp(c,x,y,color='#e4b36d'){
 px(c,x-4,y+19,9,5,'#745843');px(c,x-1,y+8,3,13,'#b28c54');
 poly(c,[[x-7,y+2],[x-4,y-8],[x+5,y-8],[x+8,y+2]],'#8d754f');
 poly(c,[[x-5,y+1],[x-3,y-6],[x+4,y-6],[x+6,y+1]],color);px(c,x-2,y-5,2,5,'#fff0b7');
 glow(c,x,y,39,'rgba(244,195,99,.16)');
}
export function picture(c,x,y,w=44,h=34,variant=0){
 box(c,x,y,w,h,'#b68b5e','#553e37','#e2c28a');
 px(c,x+5,y+5,w-10,h-10,'#e9dcb3');px(c,x+7,y+7,w-14,h-14,['#7da9ab','#8d9f78','#bda0ac'][variant%3]);
 poly(c,[[x+7,y+h-8],[x+15,y+12],[x+24,y+h-8]],'#557d67');
 poly(c,[[x+20,y+h-8],[x+29,y+14],[x+w-7,y+h-8]],'#657a5a');px(c,x+w-14,y+9,4,4,'#f4d68f');
}
function chest(c,x,y,w=94,h=54){
 px(c,x+2,y+h-2,w,9,'#21383088');box(c,x,y+16,w,h-16,'#477d58','#2b443c','#88b47c');
 poly(c,[[x,y+17],[x+3,y+6],[x+12,y],[x+w-12,y],[x+w-3,y+6],[x+w,y+17]],'#233f37');
 poly(c,[[x+4,y+15],[x+7,y+7],[x+14,y+3],[x+w-14,y+3],[x+w-7,y+7],[x+w-4,y+15]],'#629766');
 for(let i=0;i<8;i++)px(c,x+10+i*10,y+6,6,1,'#b6cf8b');
 for(let i=0;i<3;i++){
  const bx=x+17+i*(w-34)/3;
  px(c,bx,y+24,Math.max(8,(w-38)/3),h-32,'#3b6b50');
  px(c,bx+2,y+26,Math.max(5,(w-45)/3),h-37,'#568961');
  px(c,bx+4,y+28,3,3,'#a6bf83');
 }
 for(const bx of [x+8,x+w-13]){px(c,bx,y+3,5,h-6,'#bc9c5d');px(c,bx+1,y+4,1,h-8,'#f0d58c');}
 px(c,x+2,y+17,w-4,4,'#d4b56a');px(c,x+6,y+h-7,w-12,3,'#2d5143');
 box(c,x+w/2-9,y+16,18,19,'#bfa163','#513f34','#f2d58c');px(c,x+w/2-2,y+22,4,7,'#263b3b');
 for(const sx of [x+23,x+w-36]){
   px(c,sx,y+30,10,2,'#84b37a');px(c,sx+4,y+26,2,10,'#84b37a');
   px(c,sx+2,y+28,6,6,'#588962');px(c,sx+4,y+30,2,2,'#c1d794');
 }
 for(let k=0;k<5;k++){px(c,x+10+k*(w-20)/5,y+18,2,2,'#fff1a3');}

}
function crystal(c,x,y){
 px(c,x-32,y-2,64,6,'#263f3b');glow(c,x,y-25,55,'rgba(82,221,147,.22)');
 for(const [dx,h,w] of [[-23,30,18],[0,53,24],[23,38,17]]){
  const xx=x+dx;poly(c,[[xx-w/2,y],[xx-w/2,y-h+11],[xx,y-h],[xx+w/2,y-h+12],[xx+w/2,y]],'#244c46');
  poly(c,[[xx-w/2+3,y-2],[xx-w/2+3,y-h+13],[xx,y-h+4],[xx+w/2-3,y-h+13],[xx+w/2-3,y-2]],'#579c77');
  poly(c,[[xx,y-h+4],[xx+w/2-3,y-h+13],[xx+w/2-3,y-2],[xx,y-2]],'#337c66');px(c,xx-2,y-h+13,3,h-17,'#95d9a8');
 }
}
function starStand(c,x,y,lit){
 box(c,x-24,y+13,48,15,'#90795c','#443f40','#cdb482');px(c,x-16,y+8,32,6,'#b3a27e');
 const col=lit?'#f0c66c':'#718597',sh=lit?'#fff2b2':'#a3b0b1';
 if(lit)glow(c,x,y,48,'rgba(251,216,110,.27)');
 poly(c,[[x,y-21],[x+5,y-5],[x+21,y-4],[x+9,y+5],[x+12,y+19],[x,y+10],[x-12,y+19],[x-9,y+5],[x-21,y-4],[x-5,y-5]],'#3b4a55');
 poly(c,[[x,y-17],[x+4,y-2],[x+16,y-2],[x+6,y+5],[x+8,y+13],[x,y+7],[x-8,y+13],[x-6,y+5],[x-16,y-2],[x-4,y-2]],col);px(c,x-1,y-5,3,7,sh);
 if(lit){px(c,x-3,y-2,7,2,'#fff7c9');px(c,x-1,y-12,1,6,'#fce39e');px(c,x+7,y+3,2,3,'#c89641');}

}
function roomStatic(c,chapter,t,treeImage){
 floor(c,t,chapter>=3);
 if(chapter===0){
  windowArt(c,60,55);picture(c,190,66,43,39,0);
  bookcase(c,449,72);tree(c,108,145,.97,3,treeImage);gift(c,70,230,24,18,'#a65b5d','#e5c67c');gift(c,116,231,23,17,'#56896b','#eee1b7');
  sofa(c,43,273,156,88);rug(c,198,199,252,182,t);
  desk(c,263,259,116,76,'tea');cabinet(c,469,246,125,65);lamp(c,489,230);gift(c,545,232,19,13,'#ad6863','#d6b477');
  chest(c,488,355,94,61);
 }else if(chapter===1){
  rug(c,218,187,204,160,t);
  // Mail sorting station: sealed envelopes, pigeonholes and stationery.
  cabinet(c,100,80,120,65);for(let i=0;i<3;i++)envelope(c,109+i*34,96+(i%2)*8,29,17);
  bookcase(c,420,80,145,78);for(let i=0;i<3;i++)envelope(c,437+i*29,112,23,13);
  desk(c,255,235,125,65,'letter');cabinet(c,460,275,125,70);lamp(c,477,261);
  picture(c,281,69,57,40,2);picture(c,347,69,37,30,1);
 }else if(chapter===2){
  rug(c,215,195,210,155,t);
  for(const [x,i] of [[65,0],[250,1],[435,2]]){bookcase(c,x,70,145,78);picture(c,x+48,81,48,43,i);}
  desk(c,255,235,125,65,'book');lamp(c,281,224);
 }else if(chapter===3){
  rug(c,225,221,190,159,t);
  tree(c,320,76,1.55,0,treeImage);
  for(const [x,y] of [[245,216],[320,216],[395,216]]){px(c,x-35,y+28,70,4,'#283d4e88');}
  for(let i=0;i<8;i++){const x=52+i*76;lamp(c,x,63,'#afc9d0');}
  // Woven constellation in the rug, stars in the stonework.
  for(let i=0;i<35;i++){const x=34+(i*89)%570,y=68+(i*61)%369;px(c,x,y,2,2,i%3?'#a9c2c04f':'#f1cc7970');}
 }else{
  rug(c,240,249,160,131,t);crystal(c,120,160);crystal(c,525,160);
  box(c,250,151,140,93,'#536b5e','#283d39','#a0a67b');px(c,255,232,130,6,'#7a9a78');
  chest(c,267,164,106,70);
  // Engraved decorative stone seal on wall, outside walkable geometry.
  box(c,290,55,60,40,'#486e60','#2d433d','#a1ba8b');px(c,318,62,4,22,'#8ecfa0');px(c,307,72,26,4,'#8ecfa0');
 }
 // Decorative wall ornaments and seasonal gold flecks.
 for(const x of [41,599]){
   px(c,x-6,46,12,16,'#273039');px(c,x-4,48,8,12,'#c6a263');px(c,x-2,50,4,7,'#ffe1a0');
 }
 if(chapter===0||chapter===1||chapter===2){
   for(let x=42;x<600;x+=14){
     const y=40+(x%56<24?2:0);
     px(c,x,y,8,3,'#36694a');px(c,x+2,y-1,2,2,'#84ac70');
     if(x%28===14)px(c,x+5,y,3,3,'#d56e5b');else px(c,x+5,y,2,2,'#efc86d');
   }
 }
 entrance(c,t,true);
}

// Clustered, deterministic pixel shading. Render once on the static layer rather than every frame.
function finishPixelArt(c,chapter){
 const img=c.getImageData(0,0,640,480),data=img.data,copy=new Uint8ClampedArray(data);
 const lightX=[320,270,320,320,320][chapter],lightY=[110,160,140,100,180][chapter];
 const clamp=v=>Math.max(0,Math.min(255,v));
 for(let y=2;y<478;y++)for(let x=2;x<638;x++){
  const i=(y*640+x)*4;
  const r=copy[i],g=copy[i+1],b=copy[i+2],v=(r+g+b)/3;
  const n=i-4,s=i+4,up=i-2560,down=i+2560;
  const same=j=>Math.abs(copy[j]-r)+Math.abs(copy[j+1]-g)+Math.abs(copy[j+2]-b)<12;
  const count=Number(same(n))+Number(same(s))+Number(same(up))+Number(same(down));
  const dist=Math.hypot((x-lightX)*.8,(y-lightY)*1.05);
  const illumination= Math.max(0,1-dist/300);
  const shadow = Math.max(0,(Math.hypot(x-320,(y-240)*1.08)-190)/235);
  const wave = ((Math.floor(x/2)*13+Math.floor(y/2)*31+Math.floor(x/7)*17)%19);
  const stipple = count===4 && v>50 ? wave===0?7:wave<4?-4:wave===14?3:0 : 0;
  const strength=illumination*7-shadow*13+stipple;
  data[i]=clamp(r+(r-v)*.09+strength+(chapter<3?illumination*3:0));
  data[i+1]=clamp(g+(g-v)*.09+strength);
  data[i+2]=clamp(b+(b-v)*.09+strength-(chapter<3?illumination*3:0));
 }
 c.putImageData(img,0,0);
}

export function drawDetailedRoom(c,game){
 const chapter=game.chapter||0,t=THEMES[chapter],elapsed=game.elapsed||0;
 // Cache immutable room art in the browser, redraw only interactive/animated layers.
 const treeImage=game.characterArt?.christmasTree;
 const treeReady=!!(treeImage?.complete&&treeImage.naturalWidth);
 const needsTree=chapter===0||chapter===3;
 if((!game.roomCanvas||(needsTree&&game.roomTreeReady!==treeReady))&&typeof document!=='undefined'){
   const layer=document.createElement('canvas');layer.width=640;layer.height=480;
   const context=layer.getContext('2d');
   roomStatic(context,chapter,t,treeImage);
   finishPixelArt(context,chapter);
   game.roomCanvas=layer;game.roomTreeReady=treeReady;
 }
 if(game.roomCanvas)c.drawImage(game.roomCanvas,0,0);
 else {roomStatic(c,chapter,t,treeImage);finishPixelArt(c,chapter);}
 if(chapter===0)fireplace(c,256,50,elapsed);
 if(chapter===3){
  for(const [id,x,y] of [['star1',245,216],['star2',320,216],['star3',395,216]])starStand(c,x,y,game.stars?.includes(id));
 }
 if(chapter===4)glow(c,320,197,109,'rgba(100,230,149,.12)');
}

// Matching pixel-art close-up for the final room's treasure interaction.
export function drawDetailedTreasure(ctx){
 const t=THEMES[4];floor(ctx,t,true);
 crystal(ctx,125,283);crystal(ctx,515,287);
 glow(ctx,320,246,190,'rgba(95,232,147,.23)');
 ctx.save();ctx.translate(320,266);ctx.scale(3.2,3.2);chest(ctx,-47,-32,94,64);ctx.restore();
 for(let i=0;i<30;i++){const x=102+(i*97)%440,y=68+(i*71)%328;px(ctx,x,y,i%3?1:2,i%3?1:2,'#b2e0ab');}
 finishPixelArt(ctx,4);
}
