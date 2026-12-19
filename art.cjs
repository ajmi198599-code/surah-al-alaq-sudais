// The illumination is drawn once at export resolution. Only the verses move.
const { createCanvas, loadImage } = require('@napi-rs/canvas');
const W=1080, H=1920, C=W/2, TAU=Math.PI*2;
const brass='#c69d61', gold='#f9d79a', jade='#18535b', dark='#062129';

function poly(g, points, fill, stroke, width=1, close=true) {
  g.beginPath();
  points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
  if(close)g.closePath();
  if(fill){g.fillStyle=fill;g.fill();}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}
}
function disk(g,x,y,r,fill,stroke,width=1) {
  g.beginPath();g.arc(x,y,r,0,TAU);
  if(fill){g.fillStyle=fill;g.fill();}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}
}
function star(g,x,y,r,n,ratio,fill,stroke,width=1,angle=0) {
  poly(g,Array.from({length:n*2},(_,i)=>{
    const theta=angle+Math.PI*i/n,rad=r*(i%2?ratio:1);
    return [x+rad*Math.cos(theta),y+rad*Math.sin(theta)];
  }),fill,stroke,width);
}
function gradient(g,y,length,colors) {
  const gr=g.createLinearGradient(0,y,0,y+length);
  colors.forEach(([a,b])=>gr.addColorStop(a,b));return gr;
}
function halo(g,x,y,rx,ry,col) {
  g.save();g.translate(x,y);g.scale(rx,ry);
  const grad=g.createRadialGradient(0,0,0,0,0,1);
  grad.addColorStop(0,col);grad.addColorStop(1,col.slice(0,7)+'00');
  g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore();
}
function text(g,str,x,y,size,ink) {
  g.save();g.font=size+'px AmiriQuran';g.direction='rtl';g.textAlign='center';
  g.textBaseline='alphabetic';g.fillStyle=ink;g.fillText(str,x,y);g.restore();
}
function leaf(g,x,y,angle,length,width,ink) {
  g.save();g.translate(x,y);g.rotate(angle);g.beginPath();
  g.moveTo(0,0);g.bezierCurveTo(width*.65,-length*.47,width*.34,-length*.65,0,-length);
  g.bezierCurveTo(-width*.34,-length*.65,-width*.65,-length*.47,0,0);
  g.fillStyle=ink;g.fill();g.restore();
}
function rosette(g,x,y,r) {
  g.save();g.translate(x,y);g.scale(r/30,r/30);
  star(g,0,0,30,8,.77,'#0d3940',brass,1.4);
  for(let i=0;i<8;i++){
    g.rotate(Math.PI/4);leaf(g,0,-7,0,17,9,i%2?'#d5aa6d':'#8f693c');
    disk(g,0,-26,1.4,gold);
  }
  star(g,0,0,11,8,.62,brass,gold,1);disk(g,0,0,4,dark);
  g.restore();
}
function divider(g,y,half) {
  const brush=g.createLinearGradient(C-half,0,C+half,0);
  for(const [t,c] of [[0,'#b79b5a00'],[.28,brass],[.5,gold],[.72,brass],[1,'#b79b5a00']])brush.addColorStop(t,c);
  g.fillStyle=brush;g.fillRect(C-half,y,half*2,1.7);
  for(const side of [-1,1]){
    g.save();g.translate(C,y+1);g.scale(side,1);
    for(let i=0;i<3;i++) {
      let len=30-5*i,offset=35+i*22;
      for(let k of [-1,1]) leaf(g,offset,0,Math.PI/2+k*.39,len,6-i,brass);
    }
    disk(g,109,0,3,gold);star(g,131,0,6,4,.42,brass);
    g.restore();
  }
  rosette(g,C,y+1,23);
}
function canopy(g) {
  // A pointed arch with two fine bands and stars in the spandrels.
  function archPad(z) {
    g.beginPath();g.moveTo(-60,598+z);
    g.bezierCurveTo(21,443+z,87,266+z,289,199+z);
    g.bezierCurveTo(422,155+z,488,148+z,C,79+z);
    g.bezierCurveTo(592,148+z,658,155+z,791,199+z);
    g.bezierCurveTo(993,266+z,1059,443+z,1140,598+z);
  }
  g.save();archPad(0);g.lineTo(1140,-30);g.lineTo(-60,-30);g.closePath();g.clip();
  g.fillStyle=gradient(g,0,512,[[0,'#0e353b'],[1,'#061f25']]);g.fillRect(0,0,W,670);
  const d=104;
  for(let y=-40;y<590;y+=d) for(let x=20;x<W+d;x+=d) {
    star(g,x,y,52,8,.54,null,'#44746b89',1.65);
    star(g,x,y,41,8,.64,null,'#c1a66655',1);
    star(g,x,y,25,8,.72,'#174449','#4a756d',1.1,Math.PI/8);
    disk(g,x,y,6,'#9b8054');
    star(g,x+52,y+52,22,4,.51,'#173f42','#c6a46a5e',1.35);
    star(g,x+52,y+52,12,4,.40,'#b19361a8');
    for(const v of [-1,1])for(const u of [-1,1]){
      poly(g,[[x+u*25,y+v*11],[x+u*38,y+v*17],[x+u*52,y+v*31]],null,'#5b847777',1,false);
    }
  }
  g.restore();
  for(const [z,w,ink] of [[-18,2,'#a38150'],[-6,12,'#061e24'],[-10,2,brass],[-4,3.5,gold],[4,1,'#a77f44'],[17,1.4,'#927344']]) {
    archPad(z);g.lineWidth=w;g.strokeStyle=ink;g.stroke();
  }
  for(const side of [-1,1]){
    g.save();g.translate(C,0);g.scale(side,1);
    const ay=322;
    g.lineWidth=1.8;g.strokeStyle='#bea06b';g.beginPath();
    g.moveTo(260,ay+5);g.bezierCurveTo(300,ay-29,376,ay+21,355,ay-36);
    g.bezierCurveTo(344,ay-66,312,ay-36,334,ay-26);g.stroke();
    disk(g,335,ay-26,3.2,brass);
    leaf(g,260,ay+5,-1.9,30,10,brass);leaf(g,300,ay-6,1.1,31,11,brass);
    leaf(g,300,ay-6,-.91,25,9,'#e8c78e');
    star(g,237,ay-17,5,4,.34,gold);
    star(g,281,ay+22,4,4,.30,brass);
    g.restore();
  }
  rosette(g,C,83,32);
}
function night(g) {
  let v=80746;
  const rnd=()=>{v=v*16807%2147483647;return v/2147483647};
  g.fillStyle=gradient(g,0,H,[[0,'#08242c'],[.2,'#06242b'],[.6,'#041820'],[.8,'#0b2932'],[1,'#264147']]);g.fillRect(0,0,W,H);
  halo(g,540,303,495,325,'#25696155');
  halo(g,516,844,730,486,'#19737348');
  halo(g,540,1810,720,304,'#c8854663');
  for(let i=0;i<680;i++){
    const x=rnd()*W,y=rnd()*H;
    if(Math.abs(x-540)<460 && y<1590)continue;
    const mag=rnd();
    disk(g,x,y,.44+mag*1.55,'#edd3a246');
    if(mag>.975){halo(g,x,y,18,18,'#efd99f36');star(g,x,y,5,4,.28,'#f8e2b1b5');}
  }
  // The far ridgelines and buildings remain below the reciter credit.
  for(const [y,offset,col] of [[1638,0,'#16373c'],[1703,95,'#102b33'],[1746,255,'#0e242b']]){
    const pts=[[-10,1950]];
    let noise=0;
    for(let x=-7;x<1100;x+=6){
      noise=noise*.82+(rnd()-.5)*10;
      pts.push([x,y+noise+90*Math.sin(x*Math.PI/W)+14*Math.sin((x+offset)/53)+9*Math.sin((x-offset)/24)]);
    }
    pts.push([1100,1950]);poly(g,pts,col);
  }
  halo(g,528,1855,615,218,'#dfaf6839');
  for(let x=0;x<1080;){
    const w=10+rnd()*23,y=1780+rnd()*57+28*Math.sin(x*.009);
    g.fillStyle='#112a30';g.fillRect(x,y,w,200);
    for(let xx=x+4;xx<x+w-2;xx+=6)for(let yy=y+5;yy<1890;yy+=10)
      if(rnd()>.74){g.fillStyle=rnd()>.45?'#edbf7e78':'#ffeca44f';g.fillRect(xx,yy,2.6,3.5);}
    x+=w;
  }
  function minaret(x,y,scale) {
    g.save();g.translate(x,y);g.scale(scale,scale);
    g.fillStyle='#071d24';g.fillRect(-17,148,34,390);g.fillRect(-11,72,22,79);
    g.fillRect(-7,44,14,37);g.fillRect(-1,8,2,44);
    poly(g,[[-9,45],[0,18],[9,45]],'#071d24');
    disk(g,0,8,3,gold);disk(g,0,17,4,brass);
    for(const [h,wide] of [[50,12],[83,18],[154,25]]) {
      poly(g,[[-wide,h],[wide,h],[wide*.55,h+14],[-wide*.55,h+14]],'#071d24');
      g.fillStyle='#bc9562';g.fillRect(-wide,h,wide*2,2.1);
      g.fillStyle='#f4d293';for(let j=-1;j<=1;j++)g.fillRect(j*(wide*.41)-1.6,h-12,3.2,9);
      halo(g,0,h-6,wide*1.65,19,'#fbd26f44');
    }g.restore();
  }
  minaret(352,1661,.69);minaret(736,1661,.69);minaret(153,1534,1.21);minaret(930,1534,1.21);
  for(let i=0;i<18;i++){
    const x=i*66-15;disk(g,x,1858,34,'#081e25');g.fillStyle='#081e25';g.fillRect(x-34,1856,69,66);
    g.fillStyle='#9b794f';g.fillRect(x-1,1818,2,8);
  }
  g.fillStyle='#081c23';g.fillRect(0,1873,W,47);
  for(let i=0;i<31;i++){
    const x=i*36;g.beginPath();g.moveTo(x-11,1920);g.lineTo(x-11,1898);
    g.quadraticCurveTo(x-11,1887,x,1883);g.quadraticCurveTo(x+11,1887,x+11,1898);g.lineTo(x+11,1920);
    g.fillStyle=gradient(g,1884,36,[[0,'#94774b'],[1,'#453c2b']]);g.fill();
  }
}
async function backdrop(data) {
  const c=createCanvas(W,H),g=c.getContext('2d');
  night(g);canopy(g);
  const ink=gradient(g,195,180,[[0,'#ebbc70'],[.46,'#fff2bd'],[1,'#d3a363']]);
  text(g,'سُورَةُ الْعَلَقِ',C,323,110,ink);
  divider(g,420,365);
  const portrait=await loadImage('assets/sudais.png'),cy=1354,rad=91;
  halo(g,C,cy,205,205,'#9379442b');
  for(const side of [-1,1]) {
    g.save();g.translate(C,cy);g.scale(side,1);
    const rule=g.createLinearGradient(115,0,354,0);
    rule.addColorStop(0,brass);rule.addColorStop(1,'#cfa95d00');
    g.fillStyle=rule;g.fillRect(115,-.65,239,1.3);
    star(g,126,0,7,4,.43,gold);disk(g,143,0,2.5,brass);
    g.restore();
  }
  disk(g,C,cy,rad+10,'#082229','#846e47',1.7);
  disk(g,C,cy,rad+4,gold);
  g.save();g.beginPath();g.arc(C,cy,rad,0,TAU);g.clip();
  g.drawImage(portrait,52,4,184,184,C-rad,cy-rad,rad*2,rad*2);g.restore();
  text(g,data.reciter,C,1531,62,'#f8e5be');
  return c;
}
function verseNumber(g,x,y,i,ink) {
  g.save();g.translate(x,y);
  star(g,0,0,36,12,.83,'#08282d',ink,1.55);
  disk(g,0,0,27.2,null,ink,1.25);
  for(let j=0;j<12;j++){g.rotate(Math.PI/6);disk(g,31.5,0,1.2,ink)}
  text(g,String(i).replace(/[0-9]/g,n=>'٠١٢٣٤٥٦٧٨٩'[Number(n)]),0,12,37,ink);
  g.restore();
}
module.exports={W,H,backdrop,text,verseNumber};
