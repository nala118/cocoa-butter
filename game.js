/* ================= Cocoa Butter — Bluebell Community Hub v1 ================= */
const $ = id => document.getElementById(id);
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));

/* ---------- Palettes ---------- */
const SKINS = ["#ffe0c4","#f7c9a0","#eeb884","#e0a06a","#cc8a55","#b57245","#9a5c36","#7d4628","#5e321a","#3f200f","#2a1408"];
const HAIRCOLORS = ["#0a0a0a","#1a100c","#2b1710","#3f2114","#5a2e1a","#7a3f22","#9c5a30","#c07a44","#e0a86a","#f0d0a0","#7a1a1a","#a6262b","#e0457b","#7a3fa0","#c77dff","#ff7ac6","#ffd166","#e8e8e8"];
const TOPCOLORS = ["#6a0dad","#c77dff","#ff7ac6","#ffd166","#7bd88f","#ff6b6b","#f3e8ff","#2a1b3d","#ff9e5e","#5ec8e8"];
const BOTTOMCOLORS = ["#3a3a50","#1a1a1a","#2a1250","#6a0dad","#c77dff","#ff7ac6","#ffd166","#7bd88f","#5ec8e8","#8b5a2b"];
const EYECOLORS = ["#3b2417","#5a3a1a","#7a5230","#2a4a2a","#1a3a5a","#4a2a5a","#1a1a1a","#3a6a8a"];

const HAIRS = [
  {id:"bald",name:"Bald"},{id:"fade",name:"Low Fade"},{id:"minifro",name:"Mini Fro"},
  {id:"curlytop",name:"Curly Top"},{id:"shortlocs",name:"Short Locs"},{id:"twistout",name:"Twist Out"},
  {id:"puff",name:"High Puff"},{id:"slickpony",name:"Slick Ponytail"},{id:"bob",name:"Bob Wig"},
  {id:"lob",name:"Long Bob"},{id:"sewin",name:"Sew-In w/ Waves"},{id:"middlepart",name:"27-Piece Middle Part"},
  {id:"knotless",name:"Knotless Boho Braids"},{id:"jayda",name:"Jayda Wayda Braids"},
  {id:"fulani",name:"Fulani Braids"},{id:"boxbraids",name:"Box Braids"},{id:"goddess",name:"Goddess Locs"},
  {id:"butterfly",name:"Butterfly Locs"},{id:"passion",name:"Passion Twists"},{id:"cornrows",name:"Cornrows"},
  {id:"straight",name:"Straight Silk Press"},{id:"bangs",name:"Wig w/ Bangs"},{id:"headwrap",name:"Headwrap"},
  {id:"afro",name:"Big Afro"}
];
const TOPS = ["crop","tank","tee","oversized","hoodie","puffer","slip","blazer","jersey","offshoulder"];
const BOTTOMS = ["cargo","joggers","jeans","skirt","shorts","leggings"];
const SHOES = ["sneakers","boots","heels","sandals"];
const ACCS = ["none","hoops","studs","glasses","shades","chain","bag"];

/* ---------- Player ---------- */
const CHAR = {
  name:"Jordan", pronouns:"she/her", hometown:"South Side, Chicago", major:"Anthropology",
  skin:SKINS[5], eyeColor:EYECOLORS[0],
  hair:"knotless", hairColor:HAIRCOLORS[0],
  top:"crop", topColor:TOPCOLORS[0],
  bottom:"cargo", bottomColor:BOTTOMCOLORS[0],
  shoes:"sneakers", shoesColor:"#f3e8ff",
  acc:"hoops", lipColor:"#b0304a"
};

/* ---------- Height constants (taller proportions) ---------- */
const HEAD_R = 26;
const HEAD_Y = -196;
const TORSO_TOP = -172;
const TORSO_BOT = -100;
const HIP_Y = -100;
const LEG_BOT = 4;

/* ============ CHARACTER RENDERING ============ */
const preview = $("preview"), pctx = preview.getContext("2d");
const miniAvatar = $("mini-avatar"), mctx = miniAvatar.getContext("2d");

function drawCharacter(c, ctx, cx, cy, s, t){
  ctx.save(); ctx.translate(cx, cy);
  drawHairBack(c, ctx, s, t);
  ctx.fillStyle = "rgba(20,10,40,.35)";
  ctx.beginPath(); ctx.ellipse(0, 0, 26*s, 10*s, 0, 0, 7); ctx.fill();
  drawBody(c, ctx, s);
  const bob = Math.sin(t*0.002)*1.2*s;
  ctx.save(); ctx.translate(0, bob);
  ctx.fillStyle = shade(c.skin, -12);
  ctx.fillRect(-5*s, HEAD_Y + HEAD_R*0.85, 10*s, 16*s);
  ctx.fillStyle = c.skin;
  ctx.beginPath(); ctx.ellipse(0, HEAD_Y, HEAD_R, HEAD_R*1.12, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, HEAD_Y+14*s, HEAD_R*0.72, HEAD_R*0.55, 0, 0, 7); ctx.fill();
  drawFace(c, ctx, HEAD_Y, s, t);
  drawHairFront(c, ctx, HEAD_Y, s, t);
  drawHeadAcc(c, ctx, HEAD_Y, s);
  ctx.restore(); ctx.restore();
}

function drawBody(c, ctx, s){
  const legW=12*s, legTop=HIP_Y, legBot=LEG_BOT;
  const legC = c.bottom==="skirt" ? c.skin : c.bottomColor;
  ctx.fillStyle = legC;
  roundRect(ctx, -legW-2*s, legTop, legW, legBot-legTop, 5*s); ctx.fill();
  roundRect(ctx, 2*s, legTop, legW, legBot-legTop, 5*s); ctx.fill();
  ctx.fillStyle = c.shoesColor;
  if(c.shoes==="boots"){
    roundRect(ctx, -legW-3*s, -70*s, legW+2*s, 74*s, 5*s); ctx.fill();
    roundRect(ctx, 1*s, -70*s, legW+2*s, 74*s, 5*s); ctx.fill();
    ctx.fillStyle = shade(c.shoesColor,-30);
    ctx.fillRect(-legW-3*s, -8*s, legW+2*s, 8*s);
    ctx.fillRect(1*s, -8*s, legW+2*s, 8*s);
  } else if(c.shoes==="heels"){
    ctx.beginPath(); ctx.moveTo(-legW-2*s,-6*s); ctx.lineTo(-2*s,-6*s);
    ctx.lineTo(-5*s,10*s); ctx.lineTo(-legW-2*s,8*s); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(2*s,-6*s); ctx.lineTo(legW+2*s,-6*s);
    ctx.lineTo(legW+2*s,8*s); ctx.lineTo(5*s,10*s); ctx.closePath(); ctx.fill();
  } else {
    roundRect(ctx, -legW-3*s, -12*s, legW+4*s, 14*s, 4*s); ctx.fill();
    roundRect(ctx, 0, -12*s, legW+4*s, 14*s, 4*s); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.55)";
    ctx.fillRect(-legW-2*s, -9*s, legW+2*s, 2*s);
    ctx.fillRect(1*s, -9*s, legW+2*s, 2*s);
  }
  if(c.bottom==="skirt"){
    ctx.fillStyle = c.bottomColor;
    ctx.beginPath(); ctx.moveTo(-20*s,HIP_Y+2*s); ctx.lineTo(20*s,HIP_Y+2*s);
    ctx.lineTo(28*s,HIP_Y+42*s); ctx.lineTo(-28*s,HIP_Y+42*s); ctx.closePath(); ctx.fill();
  }
  const torsoW=40*s; ctx.fillStyle=c.topColor;
  if(c.top==="slip"){
    ctx.beginPath(); ctx.moveTo(-14*s,TORSO_TOP); ctx.lineTo(14*s,TORSO_TOP);
    ctx.lineTo(20*s,HIP_Y+10*s); ctx.lineTo(-20*s,HIP_Y+10*s); ctx.closePath(); ctx.fill();
    ctx.fillStyle=shade(c.topColor,10);
    ctx.fillRect(-14*s,TORSO_TOP,6*s,12*s); ctx.fillRect(8*s,TORSO_TOP,6*s,12*s);
  } else if(c.top==="offshoulder"){
    roundRect(ctx,-22*s,TORSO_TOP+12*s,44*s,48*s,8*s); ctx.fill();
    ctx.fillStyle=c.skin;
    ctx.beginPath(); ctx.ellipse(-20*s,TORSO_TOP+10*s,6*s,5*s,0,0,7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(20*s,TORSO_TOP+10*s,6*s,5*s,0,0,7); ctx.fill();
  } else if(c.top==="crop"||c.top==="tank"){
    roundRect(ctx,-18*s,TORSO_TOP,36*s,40*s,8*s); ctx.fill();
    ctx.fillStyle=c.topColor;
    ctx.fillRect(-14*s,TORSO_TOP-10*s,6*s,14*s); ctx.fillRect(8*s,TORSO_TOP-10*s,6*s,14*s);
    ctx.fillStyle=c.skin; roundRect(ctx,-16*s,TORSO_TOP+40*s,32*s,24*s,4*s); ctx.fill();
  } else {
    const w = c.top==="oversized"?50*s:c.top==="puffer"?48*s:torsoW;
    const extra = c.top==="oversized"?16*s:0;
    roundRect(ctx,-w/2,TORSO_TOP,w,(TORSO_BOT-TORSO_TOP)+extra,10*s); ctx.fill();
    if(c.top==="hoodie"){
      ctx.fillStyle=shade(c.topColor,-25);
      ctx.beginPath(); ctx.ellipse(0,TORSO_TOP,15*s,8*s,0,0,7); ctx.fill();
      ctx.fillStyle=shade(c.topColor,-15);
      ctx.fillRect(-18*s,TORSO_BOT-14*s,36*s,10*s);
    }
    if(c.top==="puffer"){
      ctx.strokeStyle=shade(c.topColor,-30); ctx.lineWidth=2*s;
      for(let i=1;i<5;i++){ ctx.beginPath(); ctx.moveTo(-22*s,TORSO_TOP+i*14*s); ctx.lineTo(22*s,TORSO_TOP+i*14*s); ctx.stroke(); }
    }
    if(c.top==="blazer"){
      ctx.fillStyle=shade(c.topColor,-35);
      ctx.beginPath(); ctx.moveTo(-6*s,TORSO_TOP); ctx.lineTo(0,TORSO_BOT-6*s); ctx.lineTo(6*s,TORSO_TOP); ctx.closePath(); ctx.fill();
      ctx.fillStyle="#fff"; ctx.fillRect(-2*s,TORSO_TOP+26*s,4*s,4*s);
    }
    if(c.top==="jersey"){
      ctx.fillStyle=shade(c.topColor,40); ctx.font=`bold ${14*s}px Arial`; ctx.textAlign="center";
      ctx.fillText("00",0,TORSO_TOP+34*s);
    }
  }
  ctx.fillStyle=c.skin; const armY=TORSO_TOP+4*s; const armLen=(TORSO_BOT-TORSO_TOP)+26*s;
  if(c.top==="puffer"||c.top==="blazer"||c.top==="hoodie"){
    ctx.fillStyle=c.topColor;
    roundRect(ctx,-32*s,armY,14*s,armLen,7*s); ctx.fill();
    roundRect(ctx,18*s,armY,14*s,armLen,7*s); ctx.fill();
    ctx.fillStyle=c.skin;
    ctx.beginPath(); ctx.arc(-25*s,armY+armLen+4*s,7*s,0,7); ctx.fill();
    ctx.beginPath(); ctx.arc(25*s,armY+armLen+4*s,7*s,0,7); ctx.fill();
  } else {
    roundRect(ctx,-26*s,armY,10*s,armLen,5*s); ctx.fill();
    roundRect(ctx,16*s,armY,10*s,armLen,5*s); ctx.fill();
    ctx.beginPath(); ctx.arc(-21*s,armY+armLen+4*s,6*s,0,7); ctx.fill();
    ctx.beginPath(); ctx.arc(21*s,armY+armLen+4*s,6*s,0,7); ctx.fill();
  }
  if(c.acc==="bag"){
    ctx.strokeStyle="#3a2410"; ctx.lineWidth=3*s;
    ctx.beginPath(); ctx.moveTo(-18*s,TORSO_TOP); ctx.lineTo(20*s,TORSO_BOT); ctx.stroke();
    ctx.fillStyle="#7a4a20"; roundRect(ctx,14*s,TORSO_BOT,20*s,18*s,4*s); ctx.fill();
  }
}

function drawFace(c, ctx, headY, s, t){
  const eyeY=headY-1*s, eyeDX=10*s;
  const blink=(Math.sin(t*0.001+1.3)>0.985)?0.15:1;
  ctx.strokeStyle=shade(c.hairColor,10); ctx.lineWidth=2.2*s; ctx.lineCap="round";
  ctx.beginPath(); ctx.moveTo(-eyeDX-5.5*s,eyeY-10*s); ctx.quadraticCurveTo(-eyeDX,eyeY-13*s,-eyeDX+5.5*s,eyeY-10*s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(eyeDX-5.5*s,eyeY-10*s); ctx.quadraticCurveTo(eyeDX,eyeY-13*s,eyeDX+5.5*s,eyeY-10*s); ctx.stroke();
  for(const side of [-1,1]){
    const ex=side*eyeDX;
    ctx.fillStyle="#ffffff"; ctx.beginPath(); ctx.ellipse(ex,eyeY,7.2*s,8*s*blink,0,0,7); ctx.fill();
    ctx.fillStyle=c.eyeColor; ctx.beginPath(); ctx.arc(ex,eyeY+0.8*s,4.8*s*blink,0,7); ctx.fill();
    ctx.fillStyle="#0a0505"; ctx.beginPath(); ctx.arc(ex,eyeY+0.8*s,2.4*s*blink,0,7); ctx.fill();
    ctx.fillStyle="rgba(255,255,255,.95)";
    ctx.beginPath(); ctx.arc(ex-2*s,eyeY-2.4*s,1.9*s*blink,0,7); ctx.fill();
    ctx.beginPath(); ctx.arc(ex+2.4*s,eyeY+2.4*s,0.95*s*blink,0,7); ctx.fill();
    ctx.strokeStyle="#1a0d08"; ctx.lineWidth=2.1*s;
    ctx.beginPath(); ctx.arc(ex,eyeY,7.6*s,Math.PI*1.08,Math.PI*1.92); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ex+side*7.2*s,eyeY-3.2*s); ctx.lineTo(ex+side*10.4*s,eyeY-6.4*s); ctx.stroke();
  }
  ctx.strokeStyle=shade(c.skin,-28); ctx.lineWidth=1.8*s;
  ctx.beginPath(); ctx.moveTo(-1.6*s,headY+7*s); ctx.quadraticCurveTo(0,headY+10.4*s,1.6*s,headY+7*s); ctx.stroke();
  ctx.fillStyle=c.lipColor;
  ctx.beginPath(); ctx.moveTo(-7.4*s,headY+17*s); ctx.quadraticCurveTo(0,headY+13.6*s,7.4*s,headY+17*s);
  ctx.quadraticCurveTo(0,headY+24.6*s,-7.4*s,headY+17*s); ctx.closePath(); ctx.fill();
  ctx.fillStyle="rgba(255,255,255,.5)";
  ctx.beginPath(); ctx.ellipse(-2.4*s,headY+18.6*s,2.4*s,1.1*s,-0.3,0,7); ctx.fill();
  ctx.strokeStyle=shade(c.lipColor,-30); ctx.lineWidth=0.8*s;
  ctx.beginPath(); ctx.moveTo(-6.4*s,headY+17*s); ctx.quadraticCurveTo(0,headY+17.8*s,6.4*s,headY+17*s); ctx.stroke();
  ctx.fillStyle="rgba(255,120,150,.25)";
  ctx.beginPath(); ctx.ellipse(-17*s,headY+8.6*s,5.6*s,3.2*s,0,0,7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(17*s,headY+8.6*s,5.6*s,3.2*s,0,0,7); ctx.fill();
}

function drawHairBack(c, ctx, s, t){
  const hc=c.hairColor, headY=HEAD_Y;
  ctx.fillStyle=hc; ctx.strokeStyle=hc; ctx.lineCap="round";
  switch(c.hair){
    case "slickpony":
      ctx.beginPath(); ctx.moveTo(0,headY-16*s); ctx.quadraticCurveTo(0,headY+30*s,0,headY+96*s);
      ctx.lineWidth=14*s; ctx.stroke(); break;
    case "bob": ctx.beginPath(); ctx.ellipse(0,headY+6*s,32*s,34*s,0,0,7); ctx.fill(); break;
    case "lob": ctx.beginPath(); ctx.ellipse(0,headY+18*s,34*s,48*s,0,0,7); ctx.fill(); break;
    case "sewin": case "straight":
      ctx.beginPath(); ctx.ellipse(0,headY+24*s,36*s,62*s,0,0,7); ctx.fill(); break;
    case "middlepart": case "bangs":
      ctx.beginPath(); ctx.ellipse(0,headY+26*s,38*s,68*s,0,0,7); ctx.fill(); break;
    case "knotless": case "boxbraids": case "fulani": case "goddess":
    case "butterfly": case "passion": case "jayda": {
      const count=9, spread=34*s;
      for(let i=0;i<count;i++){
        const x=-spread+(i/(count-1))*spread*2;
        const len=(c.hair==="goddess"||c.hair==="butterfly")?58*s:c.hair==="jayda"?74*s:c.hair==="passion"?62*s:68*s;
        const wob=(i%2?3.4*s:-3.4*s);
        ctx.beginPath(); ctx.moveTo(x*0.7,headY+8*s);
        ctx.quadraticCurveTo(x+wob,headY+len*0.55,x*0.85+wob,headY+len);
        ctx.lineWidth=(c.hair==="jayda"?7*s:5.4*s); ctx.stroke();
      } break;
    }
  }
}

function drawHairFront(c, ctx, headY, s, t){
  const hc=c.hairColor; ctx.fillStyle=hc; ctx.strokeStyle=hc; ctx.lineCap="round";
  switch(c.hair){
    case "bald": break;
    case "fade":
      ctx.beginPath(); ctx.ellipse(0,headY-16*s,23*s,12*s,0,Math.PI,0); ctx.fill();
      ctx.beginPath(); ctx.rect(-23*s,headY-18*s,46*s,6*s); ctx.fill(); break;
    case "minifro":
      ctx.beginPath(); ctx.arc(0,headY-14*s,26*s,Math.PI,0); ctx.fill();
      ctx.fillStyle=shade(hc,20);
      for(let i=-3;i<=3;i++){ ctx.beginPath(); ctx.arc(i*6*s,headY-23*s,2*s,0,7); ctx.fill(); } break;
    case "afro":
      ctx.beginPath(); ctx.arc(0,headY-8*s,40*s,Math.PI,0); ctx.fill();
      ctx.beginPath(); ctx.arc(0,headY-8*s,40*s,0,Math.PI); ctx.fill();
      ctx.save(); ctx.globalCompositeOperation="destination-out";
      ctx.beginPath(); ctx.ellipse(0,headY+3*s,23*s,28*s,0,0,7); ctx.fill(); ctx.restore(); break;
    case "curlytop":
      ctx.beginPath(); ctx.arc(0,headY-12*s,25*s,Math.PI,0); ctx.fill();
      for(let i=-4;i<=4;i++){ ctx.beginPath(); ctx.arc(i*5.4*s,headY-26*s-Math.abs(i)*1.6*s,6.2*s,0,7); ctx.fill(); } break;
    case "puff":
      ctx.beginPath(); ctx.arc(0,headY-31*s,20*s,0,7); ctx.fill();
      ctx.fillStyle=shade(hc,18); ctx.beginPath(); ctx.arc(-4.6*s,headY-34*s,7.7*s,0,7); ctx.fill();
      ctx.fillStyle=hc; ctx.beginPath(); ctx.ellipse(0,headY-15*s,23*s,9*s,0,Math.PI,0); ctx.fill(); break;
    case "slickpony":
      ctx.beginPath(); ctx.ellipse(0,headY-15*s,25*s,11*s,0,Math.PI,0); ctx.fill();
      ctx.strokeStyle=hc; ctx.lineWidth=1.5*s;
      for(let i=-2;i<=2;i++){ ctx.beginPath(); ctx.moveTo(i*4*s,headY-9*s); ctx.quadraticCurveTo(i*4*s+2.4*s,headY-4.5*s,i*4*s+0.8*s,headY-1.5*s); ctx.stroke(); } break;
    case "headwrap":
      ctx.fillStyle="#7b2ff7"; ctx.beginPath(); ctx.ellipse(0,headY-14*s,29*s,23*s,0,Math.PI,0); ctx.fill();
      ctx.fillStyle="#c77dff"; ctx.beginPath(); ctx.moveTo(-29*s,headY-14*s);
      ctx.quadraticCurveTo(0,headY-46*s,29*s,headY-14*s); ctx.quadraticCurveTo(0,headY-26*s,-29*s,headY-14*s); ctx.fill();
      ctx.fillStyle="#ff7ac6"; ctx.beginPath(); ctx.arc(20*s,headY-34*s,7.7*s,0,7); ctx.fill(); break;
    case "cornrows":
      ctx.strokeStyle=hc; ctx.lineWidth=3.2*s;
      for(let i=-3;i<=3;i++){ ctx.beginPath(); ctx.moveTo(i*6.2*s,headY-26*s);
        ctx.quadraticCurveTo(i*7.7*s,headY-15*s,i*5.4*s,headY-4.5*s); ctx.stroke(); }
      ctx.lineWidth=4*s;
      ctx.beginPath(); ctx.moveTo(23*s,headY-8*s); ctx.quadraticCurveTo(31*s,headY+24*s,26*s,headY+48*s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-23*s,headY-8*s); ctx.quadraticCurveTo(-31*s,headY+24*s,-26*s,headY+48*s); ctx.stroke(); break;
    case "bob": case "lob": case "sewin": case "straight": case "middlepart": {
      ctx.beginPath(); ctx.ellipse(0,headY-14*s,26*s,14*s,0,Math.PI,0); ctx.fill();
      const drop=(c.hair==="bob"?18:c.hair==="lob"?48:52)*s;
      ctx.beginPath(); ctx.moveTo(-28*s,headY-12*s); ctx.quadraticCurveTo(-34*s,headY+24*s,-28*s,headY+drop);
      ctx.lineTo(-20*s,headY+drop-3*s); ctx.quadraticCurveTo(-23*s,headY+16*s,-20*s,headY-9*s); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(28*s,headY-12*s); ctx.quadraticCurveTo(34*s,headY+24*s,28*s,headY+drop);
      ctx.lineTo(20*s,headY+drop-3*s); ctx.quadraticCurveTo(23*s,headY+16*s,20*s,headY-9*s); ctx.closePath(); ctx.fill();
      if(c.hair==="middlepart"){ ctx.strokeStyle=shade(hc,-30); ctx.lineWidth=1.3*s;
        ctx.beginPath(); ctx.moveTo(0,headY-26*s); ctx.lineTo(0,headY-15*s); ctx.stroke(); } break;
    }
    case "bangs": {
      ctx.beginPath(); ctx.ellipse(0,headY-14*s,26*s,14*s,0,Math.PI,0); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-26*s,headY-14*s); ctx.quadraticCurveTo(0,headY-5*s,26*s,headY-14*s);
      ctx.lineTo(26*s,headY-20*s); ctx.quadraticCurveTo(0,headY-31*s,-26*s,headY-20*s); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-26*s,headY-14*s); ctx.lineTo(-31*s,headY+40*s); ctx.lineTo(-20*s,headY+40*s); ctx.lineTo(-20*s,headY-9*s); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(26*s,headY-14*s); ctx.lineTo(31*s,headY+40*s); ctx.lineTo(20*s,headY+40*s); ctx.lineTo(20*s,headY-9*s); ctx.closePath(); ctx.fill(); break;
    }
    case "twistout":
      ctx.beginPath(); ctx.arc(0,headY-11*s,26*s,Math.PI,0); ctx.fill();
      ctx.strokeStyle=shade(hc,25); ctx.lineWidth=1.6*s;
      for(let i=-4;i<=4;i++){ ctx.beginPath(); ctx.arc(i*5.4*s,headY-18*s,3.9*s,0,7); ctx.stroke(); } break;
    case "shortlocs":
      for(let i=-3;i<=3;i++){ ctx.beginPath(); ctx.moveTo(i*6.2*s,headY-23*s); ctx.lineTo(i*7*s,headY-11*s); ctx.lineWidth=3.9*s; ctx.stroke(); }
      ctx.beginPath(); ctx.ellipse(0,headY-15*s,23*s,11*s,0,Math.PI,0); ctx.fill(); break;
    case "knotless": case "boxbraids": case "fulani": case "goddess":
    case "butterfly": case "passion": case "jayda": {
      ctx.beginPath(); ctx.ellipse(0,headY-15*s,25*s,12*s,0,Math.PI,0); ctx.fill();
      const front=5;
      for(let i=0;i<front;i++){
        const side=i<Math.ceil(front/2)?-1:1;
        const idx=i<Math.ceil(front/2)?i:i-Math.ceil(front/2);
        const x=side*(23-idx*4.6)*s;
        const len=(c.hair==="jayda"?52:c.hair==="goddess"?46:54)*s;
        ctx.beginPath(); ctx.moveTo(x,headY-4.5*s);
        ctx.quadraticCurveTo(x+side*4.6*s,headY+len*0.5,x+side*1.6*s,headY+len);
        ctx.lineWidth=(c.hair==="jayda"?5.6*s:4.4*s); ctx.stroke();
      }
      if(c.hair==="fulani"){ ctx.fillStyle="#ffd166";
        for(const side of [-1,1]){ for(let j=0;j<3;j++){ ctx.beginPath(); ctx.arc(side*(22-j*3.2)*s,headY+(8+j*6.2)*s,2.4*s,0,7); ctx.fill(); } } }
      if(c.hair==="jayda"){ ctx.strokeStyle=hc; ctx.lineWidth=4*s;
        ctx.beginPath(); ctx.moveTo(-23*s,headY-3*s); ctx.quadraticCurveTo(-32*s,headY+16*s,-26*s,headY+36*s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(23*s,headY-3*s); ctx.quadraticCurveTo(32*s,headY+16*s,26*s,headY+36*s); ctx.stroke(); }
      ctx.strokeStyle=shade(hc,-30); ctx.lineWidth=1.3*s;
      ctx.beginPath(); ctx.moveTo(0,headY-26*s); ctx.lineTo(0,headY-14*s); ctx.stroke(); break;
    }
  }
}

function drawHeadAcc(c, ctx, headY, s){
  switch(c.acc){
    case "hoops":
      ctx.strokeStyle="#ffd166"; ctx.lineWidth=2.4*s;
      ctx.beginPath(); ctx.arc(-26*s,headY+11*s,7*s,0,Math.PI*2); ctx.stroke();
      ctx.beginPath(); ctx.arc(26*s,headY+11*s,7*s,0,Math.PI*2); ctx.stroke(); break;
    case "studs":
      ctx.fillStyle="#e0f0ff";
      ctx.beginPath(); ctx.arc(-25*s,headY+9*s,2.4*s,0,7); ctx.fill();
      ctx.beginPath(); ctx.arc(25*s,headY+9*s,2.4*s,0,7); ctx.fill(); break;
    case "glasses":
      ctx.strokeStyle="#222"; ctx.lineWidth=2.4*s;
      ctx.beginPath(); ctx.arc(-10*s,headY-1*s,11*s,0,7); ctx.stroke();
      ctx.beginPath(); ctx.arc(10*s,headY-1*s,11*s,0,7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-1*s,headY-1*s); ctx.lineTo(1*s,headY-1*s); ctx.stroke();
      ctx.fillStyle="rgba(200,220,255,.18)";
      ctx.beginPath(); ctx.arc(-10*s,headY-1*s,10*s,0,7); ctx.fill();
      ctx.beginPath(); ctx.arc(10*s,headY-1*s,10*s,0,7); ctx.fill(); break;
    case "shades":
      ctx.fillStyle="#111";
      roundRect(ctx,-23*s,headY-11*s,20*s,16*s,6*s); ctx.fill();
      roundRect(ctx,3*s,headY-11*s,20*s,16*s,6*s); ctx.fill();
      ctx.fillRect(-3*s,headY-6*s,6*s,3*s);
      ctx.fillStyle="rgba(255,255,255,.35)";
      ctx.beginPath(); ctx.moveTo(-20*s,headY-9*s); ctx.lineTo(-12*s,headY-9*s); ctx.lineTo(-17*s,headY+2*s); ctx.lineTo(-22*s,headY-1*s); ctx.closePath(); ctx.fill(); break;
    case "chain":
      ctx.strokeStyle="#ffd166"; ctx.lineWidth=2.4*s;
      ctx.beginPath(); ctx.arc(0,TORSO_TOP-2*s,14*s,0.15,Math.PI-0.15); ctx.stroke();
      ctx.fillStyle="#ffd166"; ctx.beginPath(); ctx.arc(0,TORSO_TOP+12*s,4*s,0,7); ctx.fill(); break;
  }
}

function roundRect(ctx,x,y,w,h,r){
  ctx.beginPath(); ctx.moveTo(x+r,y);
  ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath();
}
function shade(hex, amt){
  hex=hex.replace("#",""); if(hex.length===3) hex=hex.split("").map(c=>c+c).join("");
  let r=parseInt(hex.slice(0,2),16), g=parseInt(hex.slice(2,4),16), b=parseInt(hex.slice(4,6),16);
  const f=amt/100;
  r=clamp(Math.round(r+(f>0?(255-r)*f:r*f)),0,255);
  g=clamp(Math.round(g+(f>0?(255-g)*f:g*f)),0,255);
  b=clamp(Math.round(b+(f>0?(255-b)*f:b*f)),0,255);
  return `rgb(${r},${g},${b})`;
}

/* ---------- ID preview ---------- */
function drawPreview(){
  pctx.clearRect(0,0,preview.width,preview.height);
  pctx.fillStyle="rgba(199,125,255,.10)";
  pctx.beginPath(); pctx.ellipse(preview.width/2,preview.height-36,100,26,0,0,7); pctx.fill();
  drawCharacter(CHAR,pctx,preview.width/2,preview.height-24,0.95,performance.now());
}
function loopPreview(){
  if($("idmaker").classList.contains("active")) drawPreview();
  requestAnimationFrame(loopPreview);
}
requestAnimationFrame(loopPreview);

/* ---------- Screens ---------- */
function show(id){
  document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));
  $(id).classList.add("active");
}

/* ---------- Save/load player ---------- */
const SAVE_KEY="cocoa_butter_player_v1";
function savePlayer(){
  try{ localStorage.setItem(SAVE_KEY, JSON.stringify(CHAR)); }catch(e){}
}
function loadPlayer(){
  try{
    const raw=localStorage.getItem(SAVE_KEY);
    if(raw){ Object.assign(CHAR, JSON.parse(raw)); }
  }catch(e){}
}
loadPlayer();
$("f-name").value=CHAR.name;
$("f-pronouns").value=CHAR.pronouns;
$("f-hometown").value=CHAR.hometown;
$("f-major").value=CHAR.major;

$("f-go").onclick=()=>{
  CHAR.name=($("f-name").value||"Jordan").trim();
  CHAR.pronouns=$("f-pronouns").value;
  CHAR.hometown=$("f-hometown").value;
  CHAR.major=$("f-major").value;
  savePlayer();
  enterHub();
};

function enterHub(){
  show("hub");
  $("hub-hello").textContent="Welcome, "+CHAR.name;
  $("hub-meta").textContent=CHAR.major+" · "+CHAR.hometown;
  // mini avatar
  mctx.clearRect(0,0,44,44);
  mctx.save(); mctx.translate(22,42); mctx.scale(0.16,0.16);
  mctx.fillStyle=CHAR.skin;
  mctx.beginPath(); mctx.ellipse(0,HEAD_Y,HEAD_R,HEAD_R*1.12,0,0,7); mctx.fill();
  drawHairBack(CHAR,mctx,1,0);
  drawFace(CHAR,mctx,HEAD_Y,1,0);
  drawHairFront(CHAR,mctx,HEAD_Y,1,0);
  drawHeadAcc(CHAR,mctx,HEAD_Y,1);
  mctx.restore();
  buildHubGrid();
}

/* ============ HUB CARDS ============ */
const HUBS = [
  {id:"notes",   icon:"📓", title:"Field Notes",   desc:"Soleil's research log. Start here."},
  {id:"deals",   icon:"💸", title:"Deals",         desc:"Jon-Jon's not-to-be-missed offers."},
  {id:"luminous",icon:"✨", title:"Luminous",      desc:"@LighskinnedYaz — beauty & wellness."},
  {id:"mixer",   icon:"🎉", title:"The Mixer",     desc:"Lina's party calendar. Zero responsibility."},
  {id:"southside",icon:"👟", title:"South Side Fit Check", desc:"Marcus. Trust the fit."},
  {id:"hairdiary",icon:"💇🏾", title:"Hair Diary", desc:"Jasira's leave-out survival guide."}
];

function buildHubGrid(){
  const g=$("hub-grid"); g.innerHTML="";
  HUBS.forEach(h=>{
    const d=document.createElement("div"); d.className="hub-card";
    d.innerHTML=`<div class="ic">${h.icon}</div><div class="ttl">${h.title}</div><div class="dsc">${h.desc}</div>`;
    d.onclick=()=>openPage(h.id);
    g.appendChild(d);
  });
}

/* ============ PAGE CONTENT (in-world text) ============ */
const PAGES = {
  notes: {
    title:"Field Notes — Soleil",
    crumb:"bluebell.edu / fieldnotes",
    html:`
      <div class="post">
        <h3>Field Note 001 — Arrival</h3>
        <p><em>(recording)</em> Field note: Day one. New environment. Predominantly white institution located somewhere outside of Chicago. Population: approximately 6,000 students.</p>
        <p>Primary research objective: observe social dynamics in an unfamiliar ecosystem.</p>
        <p>Secondary objective: survive freshman year.</p>
        <p>Migration period. New students entering habitat. I have been stationed at dorm base for long-term use. Now conducting subculture observation.</p>
        <p>Note: This is not an excuse for me to stalk a bunch of cute guys.</p>
        <div class="meta">— S. · posted from dorm base · edited 8:14 AM</div>
      </div>
      <div class="post">
        <h4>Observation: the quad</h4>
        <p>Subculture located. Lively bunch of Black students on the grass. Skin glistening, laughing loudly, passing balls. Interesting.</p>
        <p>Also observed: a Naperville subject claiming South Side origins. Evidence: $1300 bag, fresh manicure, smells like a brand-new car. Probability of successful performance: 27%. Likelihood of social embarrassment: 98%.</p>
        <div class="meta">— S.</div>
      </div>
      <div class="post">
        <h4>Dad's ultimatum</h4>
        <p>Two friends before fall break, or the AV gear gets donated. I have notes. I have a plan. I have... no friends.</p>
        <div class="meta">— S.</div>
      </div>
      <div class="locked-inline">
        <div>🔒 <b>Attached file is locked.</b><br><small>Passcode required. Hint: check the guestbook.</small></div>
        <button class="ms-btn" onclick="openLocked('notes')">Open locked file</button>
      </div>
    `
  },
  deals: {
    title:"Deals — Jon-Jon",
    crumb:"bluebell.edu / jonjon-deals",
    html:`
      <div class="post">
        <h3>🔥 JON-JON'S REAL DEALS 🔥</h3>
        <p>Freshman mixer tonight. Wristbands are "sold out." <em>But</em> your boy has a few left for the low. Hit me up.</p>
        <p>Also: Beyoncé tickets. A couple left. Come grab 'em before somebody else does.</p>
        <p>PROMO CODE for friends of the program: <code>LOUD-AND-WRONG</code> — mention it at the door, act like you know me.</p>
        <div class="meta">— J.J. · <em>"It's Beyoncé though!"</em></div>
      </div>
      <div class="post">
        <h4>Terms &amp; conditions</h4>
        <p>All sales final. No refunds. No cap. You didn't get this from me. If anyone asks, I was at the library.</p>
        <div class="meta">— J.J.</div>
      </div>
    `
  },
  luminous: {
    title:"Luminous — @LighskinnedYaz",
    crumb:"bluebell.edu / luminous",
    html:`
      <div class="post">
        <h3>Good morning my luminous angels! ✨</h3>
        <p>It's your girl @LighskinnedYaz and today is MOVE IN DAY! You already know, we will not be looking crusty and crunchy when we arrive, so let's get started!</p>
        <p>My room's smaller than I expected, so I hope my roommate doesn't mind me taking up a bit of extra space. I'm sure it'll be fine.</p>
        <div class="meta">— Yaz · posted from ring light &amp; camera setup</div>
      </div>
      <div class="post">
        <h4>My morning routine (linked)</h4>
        <p>Skincare, serums, and a little discipline. (If a certain roommate is reading this: yes, that is my entire desk. Please don't move my things.)</p>
        <p>PROMO: use code <code>GLOW-UP-10</code> for 10% off — <em>my</em> link only.</p>
        <div class="meta">— Yaz</div>
      </div>
      <div class="post">
        <h4>Tomorrow's campus tour</h4>
        <p>Taking the camera around campus. If you see me filming, smile! 📸</p>
        <div class="meta">— Yaz</div>
      </div>
    `
  },
  mixer: {
    title:"The Mixer — Lina",
    crumb:"bluebell.edu / the-mixer",
    html:`
      <div class="post">
        <h3>Freshman Mixer — Tonight</h3>
        <p>You already know where to be. Wristbands at the door. If you know, you know.</p>
        <p>(S/o to E-man for carrying my boxes up. You're a real one, shorty.)</p>
        <div class="meta">— Lina · "TOP TEN PARTY SCHOOLS IN ILLINOIS" note in her phone, Bluebell at #1</div>
      </div>
      <div class="post">
        <h4>My notes app, verbatim</h4>
        <p>1. Bluebell University — address below. 2. Don't text him back. 3. It's college. I just don't want us to tie each other down.</p>
        <div class="meta">— Lina</div>
      </div>
      <div class="post">
        <h4>Guest list (partial)</h4>
        <p>Freshmen. Sophomores. A guy named Emmanuel who owes me a favor. That girl from the hallway with the camera (she seems nice). <em>Not</em> my roommate situation. Long story.</p>
        <div class="meta">— Lina</div>
      </div>
    `
  },
  southside: {
    title:"South Side Fit Check — Marcus",
    crumb:"bluebell.edu / south-side-fit-check",
    html:`
      <div class="post">
        <h3>Fit Check: Move-In Day</h3>
        <p>Fresh off the South Side. Had to treat myself for making it this far, you know what I'm saying? Bape backpack, fresh cut, $1300 fit. You already know.</p>
        <p>CJ and Darnell said what's up. Real ones. Englewood stand up.</p>
        <div class="meta">— Marcus · "Nay Nay's house, in Englewood"</div>
      </div>
      <div class="post">
        <h4>About me</h4>
        <p>Used to trap a little. Had to get out the mud. Came to school to get out that life. Totally didn't look up "how to talk street" on the way over here.</p>
        <div class="meta">— Marcus</div>
      </div>
      <div class="post">
        <h4>Current status</h4>
        <p>Mom, did you pack my anxiety meds????</p>
        <div class="meta">— Marcus, via text</div>
      </div>
    `
  },
  hairdiary: {
    title:"Hair Diary — Jasira",
    crumb:"bluebell.edu / hair-diary",
    html:`
      <div class="post">
        <h3>Move-In Day Hair Log</h3>
        <p>Left the flat iron in the car. This is the third time today I'm gonna have to fry my leave-out. Pray for me.</p>
        <p>Packed every piece of hair I own into one mini suitcase. It's fine. Everything is fine.</p>
        <div class="meta">— Jasira</div>
      </div>
      <div class="post">
        <h4>Leave-out watch</h4>
        <p>The GPS said "your leave-out looks left out." I have never been more disrespected by a machine in my life.</p>
        <div class="meta">— Jasira</div>
      </div>
    `
  }
};

let currentPage="notes";
function openPage(id){
  currentPage=id;
  const p=PAGES[id]; if(!p) return;
  $("page-title").textContent=p.title+".exe";
  $("page-crumb").textContent=p.crumb;
  $("page-content").innerHTML=p.html;
  show("page");
}
$("page-back").onclick=()=>{ show("hub"); };
$("link-guestbook").onclick=(e)=>{ e.preventDefault(); openGuestbook(); };
$("link-wellness").onclick=(e)=>{ e.preventDefault(); openLocked("wellness"); };

/* ============ GUESTBOOK ============ */
function openGuestbook(){
  currentPage="guestbook";
  $("page-title").textContent="Guestbook.exe";
  $("page-crumb").textContent="bluebell.edu / guestbook";
  $("page-content").innerHTML=`
    <div class="post">
      <h3>Bluebell University Guestbook</h3>
      <p class="meta">Welcome, new students! Leave a message for the class of 2030.</p>
    </div>
    <div class="post">
      <div class="gb-entry"><span class="who">Jon-Jon</span> <span class="when">· move-in day</span>
        <div class="msg">Aye who got wristbands? I got wristbands. Don't tell the front desk. Also if the guestbook is reading this — <code>the door code is the code</code>. You know the one. It's not that deep.</div></div>
      <div class="gb-entry"><span class="who">Yaz ✨</span> <span class="when">· move-in day</span>
        <div class="msg">Luminous angels!! Use my code <code>GLOW-UP-10</code> for 10% off. Also who took my entire desk. I'm not mad, I'm asking.</div></div>
      <div class="gb-entry"><span class="who">Lina</span> <span class="when">· move-in day</span>
        <div class="msg">Mixer tonight. Wristbands at the door. If you don't have one, that's between you and the door. 🤷🏾‍♀️</div></div>
      <div class="gb-entry"><span class="who">Marcus</span> <span class="when">· move-in day</span>
        <div class="msg">South Side stand up. CJ and Darnell know what's up. (mom pls confirm you packed the meds)</div></div>
      <div class="gb-entry"><span class="who">Jasira</span> <span class="when">· move-in day</span>
        <div class="msg">if anyone sees a flat iron in a car pls lmk. i can't do this again.</div></div>
      <div class="gb-entry"><span class="who">Soleil</span> <span class="when">· move-in day</span>
        <div class="msg">Field note 001. Arrival. Observation ongoing. (Please stop asking me to "come outside." I am observing. From in here.)</div></div>
      <div class="gb-entry"><span class="who">Bluebell Student Wellness &amp; Success</span> <span class="when">· pinned</span>
        <div class="msg">Welcome, new students! All first-year students must complete a Wellness Profile. It's quick, confidential, and <em>mandatory</em>. Visit <code>wellness.bluebell.edu</code>. Your profile is how we take care of you. 💜</div></div>
    </div>
  `;
  show("page");
}

/* ============ LOCKED PAGES ============ */
const LOCKS = {
  // The first lock: code found by cross-referencing the guestbook + Jon-Jon's promo
  notes: {
    title:"Field Notes — Attachment",
    desc:"Soleil attached a file. The passcode is hidden somewhere in the community.",
    code:"LOUD-AND-WRONG",
    hint:"Jon-Jon mentioned it at the door. Check his Deals page.",
    body:`
      <div class="post">
        <h3>Field Note 002 — First Anomaly</h3>
        <p>Something is off about the wellness office. They sent a "first-year profile" form to my student email before I even got a student email.</p>
        <p>The form asks for things that aren't wellness. "Family origin." "Genetic history." "Physical traits." It says the profile is <em>mandatory</em>.</p>
        <p>I have decided not to fill it out. I have also decided to keep observing.</p>
        <div class="meta">— S.</div>
      </div>
    `
  },
  wellness: {
    title:"Student Wellness & Success Office",
    desc:"Enter your wellness profile passcode to continue.",
    code:"NUTMEG",
    hint:"Yaz's code is on the guestbook. Now look a little closer at how it's written.",
    body:`
      <div class="post">
        <h3>Wellness Profile — Welcome</h3>
        <p>Please confirm your identity to view your profile.</p>
        <p><b>Status:</b> profile pending.</p>
        <p><b>Note:</b> Your profile is used to keep you safe. Profiles help us understand our students. Profiles help us take care of you.</p>
        <p>If you have questions, do not contact the office. Do not tell anyone. The office will find you.</p>
        <div class="meta">— Bluebell Student Wellness &amp; Success</div>
      </div>
      <div class="post">
        <h4>Hidden comment (in the page source)</h4>
        <p><code>&lt;!-- we are sorry. keep reading. --&gt;</code></p>
        <div class="meta">— unknown</div>
      </div>
    `
  }
};

let currentLock=null;
function openLocked(id){
  currentLock=id;
  const L=LOCKS[id]; if(!L) return;
  $("lock-title").textContent=L.title;
  $("lock-desc").textContent=L.desc;
  $("lock-input").value="";
  $("lock-msg").textContent="";
  $("lock-msg").style.color="";
  show("locked");
}
$("lock-back").onclick=()=>{ show("hub"); };
$("lock-go").onclick=tryUnlock;
$("lock-input").addEventListener("keydown",e=>{ if(e.key==="Enter") tryUnlock(); });
function tryUnlock(){
  const L=LOCKS[currentLock]; if(!L) return;
  const val=($("lock-input").value||"").trim().toUpperCase();
  if(val===L.code){
    // unlock
    currentPage=currentLock;
    $("page-title").textContent=L.title+".exe";
    $("page-crumb").textContent="bluebell.edu / secure / "+currentLock;
    $("page-content").innerHTML=L.body;
    show("page");
  } else {
    $("lock-msg").style.color="var(--bad)";
    $("lock-msg").textContent="Incorrect passcode.";
  }
}

/* ---------- boot ---------- */
if(localStorage.getItem(SAVE_KEY)){
  // skip ID maker if returning player
  enterHub();
}