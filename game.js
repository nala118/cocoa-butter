/* ================= Cocoa Butter v2.1 — taller proportions ================= */
const $ = id => document.getElementById(id);
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));

/* ---------- Palettes ---------- */
const SKINS = ["#ffe0c4","#f7c9a0","#eeb884","#e0a06a","#cc8a55","#b57245","#9a5c36","#7d4628","#5e321a","#3f200f","#2a1408"];
const HAIRCOLORS = ["#0a0a0a","#1a100c","#2b1710","#3f2114","#5a2e1a","#7a3f22","#9c5a30","#c07a44","#e0a86a","#f0d0a0","#7a1a1a","#a6262b","#e0457b","#7a3fa0","#c77dff","#ff7ac6","#ffd166","#e8e8e8"];
const TOPCOLORS = ["#6a0dad","#c77dff","#ff7ac6","#ffd166","#7bd88f","#ff6b6b","#f3e8ff","#2a1b3d","#ff9e5e","#5ec8e8","#ffffff","#1a1a1a","#8b0000","#006400"];
const BOTTOMCOLORS = ["#3a3a50","#1a1a1a","#2a1250","#6a0dad","#c77dff","#ff7ac6","#ffd166","#7bd88f","#5ec8e8","#8b5a2b","#f3e8ff"];
const EYECOLORS = ["#3b2417","#5a3a1a","#7a5230","#2a4a2a","#1a3a5a","#4a2a5a","#1a1a1a","#3a6a8a"];

const HAIRS = [
  {id:"bald",      name:"Bald",            len:"none"},
  {id:"fade",      name:"Low Fade",        len:"short"},
  {id:"minifro",   name:"Mini Fro",        len:"short"},
  {id:"curlytop",  name:"Curly Top",       len:"short"},
  {id:"shortlocs", name:"Short Locs",      len:"short"},
  {id:"twistout",  name:"Twist Out",       len:"short"},
  {id:"puff",      name:"High Puff",       len:"up"},
  {id:"slickpony", name:"Slick Ponytail",  len:"long"},
  {id:"bob",       name:"Bob Wig",         len:"short"},
  {id:"lob",       name:"Long Bob",        len:"long"},
  {id:"sewin",     name:"Sew-In w/ Waves", len:"long"},
  {id:"middlepart",name:"27-Piece Middle Part", len:"long"},
  {id:"knotless",  name:"Knotless Boho Braids", len:"long"},
  {id:"jayda",     name:"Jayda Wayda Braids",   len:"long"},
  {id:"fulani",    name:"Fulani Braids",        len:"long"},
  {id:"boxbraids", name:"Box Braids",           len:"long"},
  {id:"goddess",   name:"Goddess Locs",         len:"long"},
  {id:"butterfly", name:"Butterfly Locs",       len:"long"},
  {id:"passion",   name:"Passion Twists",       len:"long"},
  {id:"cornrows",  name:"Cornrows",             len:"up"},
  {id:"straight",  name:"Straight Silk Press",  len:"long"},
  {id:"bangs",     name:"Wig w/ Bangs",         len:"long"},
  {id:"headwrap",  name:"Headwrap",             len:"up"},
  {id:"afro",      name:"Big Afro",             len:"short"}
];

const TOPS = [
  {id:"crop",     name:"Crop Top"},
  {id:"tank",     name:"Tank Top"},
  {id:"tee",      name:"T-Shirt"},
  {id:"oversized",name:"Oversized Tee"},
  {id:"hoodie",   name:"Hoodie"},
  {id:"puffer",   name:"Puffer Jacket"},
  {id:"slip",     name:"Slip Dress"},
  {id:"blazer",   name:"Blazer"},
  {id:"jersey",   name:"Jersey"},
  {id:"offshoulder",name:"Off-Shoulder"}
];
const BOTTOMS = [
  {id:"cargo",  name:"Cargo Pants"},
  {id:"joggers",name:"Joggers"},
  {id:"jeans",  name:"Jeans"},
  {id:"skirt",  name:"Mini Skirt"},
  {id:"shorts", name:"Shorts"},
  {id:"leggings",name:"Leggings"}
];
const SHOES = [
  {id:"sneakers",name:"Sneakers"},
  {id:"boots",   name:"Boots"},
  {id:"heels",   name:"Heels"},
  {id:"sandals", name:"Sandals"}
];
const ACCESSORIES = [
  {id:"none",    name:"None"},
  {id:"hoops",   name:"Gold Hoops"},
  {id:"studs",   name:"Diamond Studs"},
  {id:"glasses", name:"Glasses"},
  {id:"shades",  name:"Sunglasses"},
  {id:"chain",   name:"Gold Chain"},
  {id:"bag",     name:"Crossbody Bag"}
];

const CHAR = {
  name:"Nova", gender:"fem", pronouns:"she/her",
  skin:SKINS[5], eyeColor:EYECOLORS[0],
  hair:"knotless", hairColor:HAIRCOLORS[0],
  top:"crop", topColor:TOPCOLORS[0],
  bottom:"cargo", bottomColor:BOTTOMCOLORS[0],
  shoes:"sneakers", shoesColor:"#f3e8ff",
  acc:"hoops", lipColor:"#b0304a"
};

/* ---------- Screens ---------- */
function show(id){
  document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));
  $(id).classList.add("active");
}
$("btn-new").onclick = ()=>{ show("creator"); renderPanel("skin"); drawPreview(); };
$("btn-start").onclick = ()=>{ show("creator"); renderPanel("skin"); drawPreview(); };
$("c-done").onclick = ()=>{
  CHAR.name = $("c-name").value || "Nova";
  CHAR.gender = $("c-gender").value;
  CHAR.pronouns = $("c-pronouns").value;
  $("game-greeting").textContent =
    `Meet ${CHAR.name} (${CHAR.pronouns}). The Blocks are waiting — gameplay comes next.`;
  show("game");
};
$("back-title").onclick = ()=> show("title");
setInterval(()=>{ $("tb-clock").textContent = new Date().toTimeString().slice(0,5); }, 1000);

/* ============ CHARACTER RENDERING — TALLER PROPORTIONS ============
   Old: head r=34, headY=-132, torsoH=50, legH=60  (chibi)
   New: head r=26, headY=-196, torsoH=72, legH=104  (taller, still cute)
   All hair/acc anchors now use headY, so they follow automatically. */
const HEAD_R = 26;
const HEAD_Y = -196;      // center of head
const TORSO_TOP = -172;   // shoulders
const TORSO_BOT = -100;   // waist
const HIP_Y = -100;
const LEG_BOT = 4;        // ground-ish

const preview = $("preview"), pctx = preview.getContext("2d");

function drawCharacter(c, ctx, cx, cy, s, t){
  ctx.save();
  ctx.translate(cx, cy);

  drawHairBack(c, ctx, s, t);

  ctx.fillStyle = "rgba(20,10,40,.35)";
  ctx.beginPath(); ctx.ellipse(0, 0, 26*s, 10*s, 0, 0, 7); ctx.fill();

  drawBody(c, ctx, s);

  const bob = Math.sin(t*0.002)*1.2*s;
  ctx.save();
  ctx.translate(0, bob);

  // neck
  ctx.fillStyle = shade(c.skin, -12);
  ctx.fillRect(-5*s, HEAD_Y + HEAD_R*0.85, 10*s, 16*s);

  // head
  ctx.fillStyle = c.skin;
  ctx.beginPath(); ctx.ellipse(0, HEAD_Y, HEAD_R, HEAD_R*1.12, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, HEAD_Y+14*s, HEAD_R*0.72, HEAD_R*0.55, 0, 0, 7); ctx.fill();

  drawFace(c, ctx, HEAD_Y, s, t);
  drawHairFront(c, ctx, HEAD_Y, s, t);
  drawHeadAcc(c, ctx, HEAD_Y, s);

  ctx.restore();
  ctx.restore();
}

function drawBody(c, ctx, s){
  const legW = 12*s;
  const legTop = HIP_Y;
  const legBot = LEG_BOT;

  // legs
  const legC = c.bottom==="skirt" ? c.skin : c.bottomColor;
  ctx.fillStyle = legC;
  roundRect(ctx, -legW-2*s, legTop, legW, legBot-legTop, 5*s); ctx.fill();
  roundRect(ctx, 2*s, legTop, legW, legBot-legTop, 5*s); ctx.fill();

  // shoes
  ctx.fillStyle = c.shoesColor;
  if(c.shoes==="boots"){
    roundRect(ctx, -legW-3*s, -70*s, legW+2*s, 74*s, 5*s); ctx.fill();
    roundRect(ctx, 1*s, -70*s, legW+2*s, 74*s, 5*s); ctx.fill();
    ctx.fillStyle = shade(c.shoesColor,-30);
    ctx.fillRect(-legW-3*s, -8*s, legW+2*s, 8*s);
    ctx.fillRect(1*s, -8*s, legW+2*s, 8*s);
  } else if(c.shoes==="heels"){
    ctx.beginPath();
    ctx.moveTo(-legW-2*s,-6*s); ctx.lineTo(-2*s,-6*s);
    ctx.lineTo(-5*s,10*s); ctx.lineTo(-legW-2*s,8*s); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(2*s,-6*s); ctx.lineTo(legW+2*s,-6*s);
    ctx.lineTo(legW+2*s,8*s); ctx.lineTo(5*s,10*s); ctx.closePath(); ctx.fill();
  } else {
    roundRect(ctx, -legW-3*s, -12*s, legW+4*s, 14*s, 4*s); ctx.fill();
    roundRect(ctx, 0, -12*s, legW+4*s, 14*s, 4*s); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.55)";
    ctx.fillRect(-legW-2*s, -9*s, legW+2*s, 2*s);
    ctx.fillRect(1*s, -9*s, legW+2*s, 2*s);
  }

  // skirt
  if(c.bottom==="skirt"){
    ctx.fillStyle = c.bottomColor;
    ctx.beginPath();
    ctx.moveTo(-20*s, HIP_Y+2*s); ctx.lineTo(20*s, HIP_Y+2*s);
    ctx.lineTo(28*s, HIP_Y+42*s); ctx.lineTo(-28*s, HIP_Y+42*s); ctx.closePath(); ctx.fill();
  }

  // torso
  const torsoW = 40*s;
  ctx.fillStyle = c.topColor;
  if(c.top==="slip"){
    ctx.beginPath();
    ctx.moveTo(-14*s, TORSO_TOP); ctx.lineTo(14*s, TORSO_TOP);
    ctx.lineTo(20*s, HIP_Y+10*s); ctx.lineTo(-20*s, HIP_Y+10*s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(c.topColor,10);
    ctx.fillRect(-14*s, TORSO_TOP, 6*s, 12*s);
    ctx.fillRect(8*s, TORSO_TOP, 6*s, 12*s);
  } else if(c.top==="offshoulder"){
    roundRect(ctx, -22*s, TORSO_TOP+12*s, 44*s, 48*s, 8*s); ctx.fill();
    ctx.fillStyle = c.skin;
    ctx.beginPath(); ctx.ellipse(-20*s, TORSO_TOP+10*s, 6*s, 5*s, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(20*s, TORSO_TOP+10*s, 6*s, 5*s, 0, 0, 7); ctx.fill();
  } else if(c.top==="crop" || c.top==="tank"){
    roundRect(ctx, -18*s, TORSO_TOP, 36*s, 40*s, 8*s); ctx.fill();
    ctx.fillStyle = c.topColor;
    ctx.fillRect(-14*s, TORSO_TOP-10*s, 6*s, 14*s);
    ctx.fillRect(8*s, TORSO_TOP-10*s, 6*s, 14*s);
    ctx.fillStyle = c.skin;
    roundRect(ctx, -16*s, TORSO_TOP+40*s, 32*s, 24*s, 4*s); ctx.fill();
  } else {
    const w = c.top==="oversized" ? 50*s : c.top==="puffer" ? 48*s : torsoW;
    const extra = c.top==="oversized" ? 16*s : 0;
    roundRect(ctx, -w/2, TORSO_TOP, w, (TORSO_BOT-TORSO_TOP)+extra, 10*s); ctx.fill();
    if(c.top==="hoodie"){
      ctx.fillStyle = shade(c.topColor,-25);
      ctx.beginPath(); ctx.ellipse(0, TORSO_TOP, 15*s, 8*s, 0, 0, 7); ctx.fill();
      ctx.fillStyle = shade(c.topColor,-15);
      ctx.fillRect(-18*s, TORSO_BOT-14*s, 36*s, 10*s);
    }
    if(c.top==="puffer"){
      ctx.strokeStyle = shade(c.topColor,-30); ctx.lineWidth = 2*s;
      for(let i=1;i<5;i++){
        ctx.beginPath(); ctx.moveTo(-22*s, TORSO_TOP+i*14*s);
        ctx.lineTo(22*s, TORSO_TOP+i*14*s); ctx.stroke();
      }
    }
    if(c.top==="blazer"){
      ctx.fillStyle = shade(c.topColor,-35);
      ctx.beginPath(); ctx.moveTo(-6*s,TORSO_TOP); ctx.lineTo(0,TORSO_BOT-6*s); ctx.lineTo(6*s,TORSO_TOP); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.fillRect(-2*s, TORSO_TOP+26*s, 4*s, 4*s);
    }
    if(c.top==="jersey"){
      ctx.fillStyle = shade(c.topColor,40);
      ctx.font = `bold ${14*s}px Arial`;
      ctx.textAlign="center"; ctx.fillText("00", 0, TORSO_TOP+34*s);
    }
  }

  // arms (longer now)
  ctx.fillStyle = c.skin;
  const armY = TORSO_TOP + 4*s;
  const armLen = (TORSO_BOT - TORSO_TOP) + 26*s;
  if(c.top==="puffer" || c.top==="blazer" || c.top==="hoodie"){
    ctx.fillStyle = c.topColor;
    roundRect(ctx, -32*s, armY, 14*s, armLen, 7*s); ctx.fill();
    roundRect(ctx, 18*s, armY, 14*s, armLen, 7*s); ctx.fill();
    ctx.fillStyle = c.skin;
    ctx.beginPath(); ctx.arc(-25*s, armY+armLen+4*s, 7*s, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(25*s, armY+armLen+4*s, 7*s, 0, 7); ctx.fill();
  } else {
    roundRect(ctx, -26*s, armY, 10*s, armLen, 5*s); ctx.fill();
    roundRect(ctx, 16*s, armY, 10*s, armLen, 5*s); ctx.fill();
    ctx.beginPath(); ctx.arc(-21*s, armY+armLen+4*s, 6*s, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(21*s, armY+armLen+4*s, 6*s, 0, 7); ctx.fill();
  }

  // bag
  if(c.acc==="bag"){
    ctx.strokeStyle = "#3a2410"; ctx.lineWidth = 3*s;
    ctx.beginPath(); ctx.moveTo(-18*s, TORSO_TOP); ctx.lineTo(20*s, TORSO_BOT); ctx.stroke();
    ctx.fillStyle = "#7a4a20";
    roundRect(ctx, 14*s, TORSO_BOT, 20*s, 18*s, 4*s); ctx.fill();
  }
}

function drawFace(c, ctx, headY, s, t){
  const eyeY = headY - 1*s;
  const eyeDX = 10*s;                 // scaled for smaller head
  const blink = (Math.sin(t*0.001 + 1.3) > 0.985) ? 0.15 : 1;

  // brows
  ctx.strokeStyle = shade(c.hairColor, 10); ctx.lineWidth = 2.2*s; ctx.lineCap="round";
  ctx.beginPath(); ctx.moveTo(-eyeDX-5.5*s, eyeY-10*s); ctx.quadraticCurveTo(-eyeDX, eyeY-13*s, -eyeDX+5.5*s, eyeY-10*s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(eyeDX-5.5*s, eyeY-10*s); ctx.quadraticCurveTo(eyeDX, eyeY-13*s, eyeDX+5.5*s, eyeY-10*s); ctx.stroke();

  for(const side of [-1, 1]){
    const ex = side*eyeDX;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.ellipse(ex, eyeY, 7.2*s, 8*s*blink, 0, 0, 7); ctx.fill();
    ctx.fillStyle = c.eyeColor;
    ctx.beginPath(); ctx.arc(ex, eyeY+0.8*s, 4.8*s*blink, 0, 7); ctx.fill();
    ctx.fillStyle = "#0a0505";
    ctx.beginPath(); ctx.arc(ex, eyeY+0.8*s, 2.4*s*blink, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.95)";
    ctx.beginPath(); ctx.arc(ex-2*s, eyeY-2.4*s, 1.9*s*blink, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(ex+2.4*s, eyeY+2.4*s, 0.95*s*blink, 0, 7); ctx.fill();
    ctx.strokeStyle = "#1a0d08"; ctx.lineWidth = 2.1*s;
    ctx.beginPath(); ctx.arc(ex, eyeY, 7.6*s, Math.PI*1.08, Math.PI*1.92); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ex+side*7.2*s, eyeY-3.2*s); ctx.lineTo(ex+side*10.4*s, eyeY-6.4*s); ctx.stroke();
  }

  // nose
  ctx.strokeStyle = shade(c.skin, -28); ctx.lineWidth = 1.8*s; ctx.lineCap="round";
  ctx.beginPath(); ctx.moveTo(-1.6*s, headY+7*s); ctx.quadraticCurveTo(0, headY+10.4*s, 1.6*s, headY+7*s); ctx.stroke();

  // lips
  ctx.fillStyle = c.lipColor;
  ctx.beginPath();
  ctx.moveTo(-7.4*s, headY+17*s);
  ctx.quadraticCurveTo(0, headY+13.6*s, 7.4*s, headY+17*s);
  ctx.quadraticCurveTo(0, headY+24.6*s, -7.4*s, headY+17*s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.5)";
  ctx.beginPath(); ctx.ellipse(-2.4*s, headY+18.6*s, 2.4*s, 1.1*s, -0.3, 0, 7); ctx.fill();
  ctx.strokeStyle = shade(c.lipColor,-30); ctx.lineWidth=0.8*s;
  ctx.beginPath(); ctx.moveTo(-6.4*s, headY+17*s); ctx.quadraticCurveTo(0, headY+17.8*s, 6.4*s, headY+17*s); ctx.stroke();

  // blush
  ctx.fillStyle = "rgba(255,120,150,.25)";
  ctx.beginPath(); ctx.ellipse(-17*s, headY+8.6*s, 5.6*s, 3.2*s, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(17*s, headY+8.6*s, 5.6*s, 3.2*s, 0, 0, 7); ctx.fill();
}

/* ---------- HAIR back — rescaled to HEAD_R=26 ---------- */
function drawHairBack(c, ctx, s, t){
  const hc = c.hairColor;
  const headY = HEAD_Y;
  ctx.fillStyle = hc; ctx.strokeStyle = hc; ctx.lineCap = "round";

  switch(c.hair){
    case "bald": case "fade": case "minifro": case "curlytop":
    case "shortlocs": case "twistout": case "puff": case "cornrows":
    case "headwrap": case "afro":
      break;
    case "slickpony":
      ctx.beginPath(); ctx.moveTo(0, headY-16*s);
      ctx.quadraticCurveTo(0, headY+30*s, 0, headY+96*s);
      ctx.lineWidth = 14*s; ctx.stroke();
      break;
    case "bob":
      ctx.beginPath(); ctx.ellipse(0, headY+6*s, 32*s, 34*s, 0, 0, 7); ctx.fill();
      break;
    case "lob":
      ctx.beginPath(); ctx.ellipse(0, headY+18*s, 34*s, 48*s, 0, 0, 7); ctx.fill();
      break;
    case "sewin": case "straight":
      ctx.beginPath(); ctx.ellipse(0, headY+24*s, 36*s, 62*s, 0, 0, 7); ctx.fill();
      break;
    case "middlepart": case "bangs":
      ctx.beginPath(); ctx.ellipse(0, headY+26*s, 38*s, 68*s, 0, 0, 7); ctx.fill();
      break;
    case "knotless": case "boxbraids": case "fulani":
    case "goddess": case "butterfly": case "passion": case "jayda": {
      const count = 9, spread = 34*s;
      for(let i=0;i<count;i++){
        const x = -spread + (i/(count-1))*spread*2;
        const len = (c.hair==="goddess"||c.hair==="butterfly") ? 58*s
                  : c.hair==="jayda" ? 74*s
                  : c.hair==="passion" ? 62*s : 68*s;
        const wob = (i%2? 3.4*s : -3.4*s);
        ctx.beginPath();
        ctx.moveTo(x*0.7, headY+8*s);
        ctx.quadraticCurveTo(x + wob, headY+len*0.55, x*0.85 + wob, headY+len);
        ctx.lineWidth = (c.hair==="jayda"? 7*s : 5.4*s);
        ctx.stroke();
      }
      break;
    }
  }
}

/* ---------- HAIR front — rescaled ---------- */
function drawHairFront(c, ctx, headY, s, t){
  const hc = c.hairColor;
  ctx.fillStyle = hc; ctx.strokeStyle = hc; ctx.lineCap = "round";

  switch(c.hair){
    case "bald": break;
    case "fade":
      ctx.beginPath(); ctx.ellipse(0, headY-16*s, 23*s, 12*s, 0, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.rect(-23*s, headY-18*s, 46*s, 6*s); ctx.fill();
      break;
    case "minifro":
      ctx.beginPath(); ctx.arc(0, headY-14*s, 26*s, Math.PI, 0); ctx.fill();
      ctx.fillStyle = shade(hc,20);
      for(let i=-3;i<=3;i++){ ctx.beginPath(); ctx.arc(i*6*s, headY-23*s, 2*s, 0, 7); ctx.fill(); }
      break;
    case "afro":
      ctx.beginPath(); ctx.arc(0, headY-8*s, 40*s, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.arc(0, headY-8*s, 40*s, 0, Math.PI); ctx.fill();
      ctx.save(); ctx.globalCompositeOperation="destination-out";
      ctx.beginPath(); ctx.ellipse(0, headY+3*s, 23*s, 28*s, 0, 0, 7); ctx.fill();
      ctx.restore();
      break;
    case "curlytop":
      ctx.beginPath(); ctx.arc(0, headY-12*s, 25*s, Math.PI, 0); ctx.fill();
      for(let i=-4;i<=4;i++){ ctx.beginPath(); ctx.arc(i*5.4*s, headY-26*s - Math.abs(i)*1.6*s, 6.2*s, 0, 7); ctx.fill(); }
      break;
    case "puff":
      ctx.beginPath(); ctx.arc(0, headY-31*s, 20*s, 0, 7); ctx.fill();
      ctx.fillStyle = shade(hc,18);
      ctx.beginPath(); ctx.arc(-4.6*s, headY-34*s, 7.7*s, 0, 7); ctx.fill();
      ctx.fillStyle = hc;
      ctx.beginPath(); ctx.ellipse(0, headY-15*s, 23*s, 9*s, 0, Math.PI, 0); ctx.fill();
      break;
    case "slickpony":
      ctx.beginPath(); ctx.ellipse(0, headY-15*s, 25*s, 11*s, 0, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = hc; ctx.lineWidth = 1.5*s;
      for(let i=-2;i<=2;i++){
        ctx.beginPath(); ctx.moveTo(i*4*s, headY-9*s);
        ctx.quadraticCurveTo(i*4*s+2.4*s, headY-4.5*s, i*4*s+0.8*s, headY-1.5*s); ctx.stroke();
      }
      break;
    case "headwrap":
      ctx.fillStyle = "#7b2ff7";
      ctx.beginPath(); ctx.ellipse(0, headY-14*s, 29*s, 23*s, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#c77dff";
      ctx.beginPath(); ctx.moveTo(-29*s, headY-14*s);
      ctx.quadraticCurveTo(0, headY-46*s, 29*s, headY-14*s);
      ctx.quadraticCurveTo(0, headY-26*s, -29*s, headY-14*s); ctx.fill();
      ctx.fillStyle = "#ff7ac6";
      ctx.beginPath(); ctx.arc(20*s, headY-34*s, 7.7*s, 0, 7); ctx.fill();
      break;
    case "cornrows":
      ctx.strokeStyle = hc; ctx.lineWidth = 3.2*s;
      for(let i=-3;i<=3;i++){
        ctx.beginPath();
        ctx.moveTo(i*6.2*s, headY-26*s);
        ctx.quadraticCurveTo(i*7.7*s, headY-15*s, i*5.4*s, headY-4.5*s);
        ctx.stroke();
      }
      ctx.lineWidth = 4*s;
      ctx.beginPath(); ctx.moveTo(23*s, headY-8*s); ctx.quadraticCurveTo(31*s, headY+24*s, 26*s, headY+48*s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-23*s, headY-8*s); ctx.quadraticCurveTo(-31*s, headY+24*s, -26*s, headY+48*s); ctx.stroke();
      break;
    case "bob": case "lob": case "sewin": case "straight": case "middlepart": {
      ctx.beginPath(); ctx.ellipse(0, headY-14*s, 26*s, 14*s, 0, Math.PI, 0); ctx.fill();
      const drop = (c.hair==="bob"?18:c.hair==="lob"?48:52)*s;
      ctx.beginPath();
      ctx.moveTo(-28*s, headY-12*s);
      ctx.quadraticCurveTo(-34*s, headY+24*s, -28*s, headY+drop);
      ctx.lineTo(-20*s, headY+drop-3*s);
      ctx.quadraticCurveTo(-23*s, headY+16*s, -20*s, headY-9*s);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(28*s, headY-12*s);
      ctx.quadraticCurveTo(34*s, headY+24*s, 28*s, headY+drop);
      ctx.lineTo(20*s, headY+drop-3*s);
      ctx.quadraticCurveTo(23*s, headY+16*s, 20*s, headY-9*s);
      ctx.closePath(); ctx.fill();
      if(c.hair==="middlepart"){
        ctx.strokeStyle = shade(hc,-30); ctx.lineWidth=1.3*s;
        ctx.beginPath(); ctx.moveTo(0, headY-26*s); ctx.lineTo(0, headY-15*s); ctx.stroke();
      }
      break;
    }
    case "bangs": {
      ctx.beginPath(); ctx.ellipse(0, headY-14*s, 26*s, 14*s, 0, Math.PI, 0); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-26*s, headY-14*s);
      ctx.quadraticCurveTo(0, headY-5*s, 26*s, headY-14*s);
      ctx.lineTo(26*s, headY-20*s);
      ctx.quadraticCurveTo(0, headY-31*s, -26*s, headY-20*s);
      ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-26*s, headY-14*s); ctx.lineTo(-31*s, headY+40*s); ctx.lineTo(-20*s, headY+40*s); ctx.lineTo(-20*s, headY-9*s); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(26*s, headY-14*s); ctx.lineTo(31*s, headY+40*s); ctx.lineTo(20*s, headY+40*s); ctx.lineTo(20*s, headY-9*s); ctx.closePath(); ctx.fill();
      break;
    }
    case "twistout":
      ctx.beginPath(); ctx.arc(0, headY-11*s, 26*s, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = shade(hc,25); ctx.lineWidth=1.6*s;
      for(let i=-4;i<=4;i++){ ctx.beginPath(); ctx.arc(i*5.4*s, headY-18*s, 3.9*s, 0, 7); ctx.stroke(); }
      break;
    case "shortlocs":
      for(let i=-3;i<=3;i++){
        ctx.beginPath(); ctx.moveTo(i*6.2*s, headY-23*s); ctx.lineTo(i*7*s, headY-11*s);
        ctx.lineWidth=3.9*s; ctx.stroke();
      }
      ctx.beginPath(); ctx.ellipse(0, headY-15*s, 23*s, 11*s, 0, Math.PI, 0); ctx.fill();
      break;
    case "knotless": case "boxbraids": case "fulani":
    case "goddess": case "butterfly": case "passion": case "jayda": {
      ctx.beginPath(); ctx.ellipse(0, headY-15*s, 25*s, 12*s, 0, Math.PI, 0); ctx.fill();
      const front = 5;
      for(let i=0;i<front;i++){
        const side = i<Math.ceil(front/2) ? -1 : 1;
        const idx = i<Math.ceil(front/2) ? i : i-Math.ceil(front/2);
        const x = side*(23 - idx*4.6)*s;
        const len = (c.hair==="jayda"? 52 : c.hair==="goddess"? 46 : 54)*s;
        ctx.beginPath();
        ctx.moveTo(x, headY-4.5*s);
        ctx.quadraticCurveTo(x + side*4.6*s, headY+len*0.5, x + side*1.6*s, headY+len);
        ctx.lineWidth = (c.hair==="jayda"? 5.6*s : 4.4*s);
        ctx.stroke();
      }
      if(c.hair==="fulani"){
        ctx.fillStyle = "#ffd166";
        for(const side of [-1,1]){
          for(let j=0;j<3;j++){ ctx.beginPath(); ctx.arc(side*(22-j*3.2)*s, headY+(8+j*6.2)*s, 2.4*s, 0, 7); ctx.fill(); }
        }
      }
      if(c.hair==="jayda"){
        ctx.strokeStyle = hc; ctx.lineWidth=4*s;
        ctx.beginPath(); ctx.moveTo(-23*s, headY-3*s); ctx.quadraticCurveTo(-32*s, headY+16*s, -26*s, headY+36*s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(23*s, headY-3*s); ctx.quadraticCurveTo(32*s, headY+16*s, 26*s, headY+36*s); ctx.stroke();
      }
      ctx.strokeStyle = shade(hc,-30); ctx.lineWidth=1.3*s;
      ctx.beginPath(); ctx.moveTo(0, headY-26*s); ctx.lineTo(0, headY-14*s); ctx.stroke();
      break;
    }
  }
}

function drawHeadAcc(c, ctx, headY, s){
  switch(c.acc){
    case "hoops":
      ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2.4*s;
      ctx.beginPath(); ctx.arc(-26*s, headY+11*s, 7*s, 0, Math.PI*2); ctx.stroke();
      ctx.beginPath(); ctx.arc(26*s, headY+11*s, 7*s, 0, Math.PI*2); ctx.stroke();
      break;
    case "studs":
      ctx.fillStyle = "#e0f0ff";
      ctx.beginPath(); ctx.arc(-25*s, headY+9*s, 2.4*s, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(25*s, headY+9*s, 2.4*s, 0, 7); ctx.fill();
      break;
    case "glasses":
      ctx.strokeStyle = "#222"; ctx.lineWidth = 2.4*s;
      ctx.beginPath(); ctx.arc(-10*s, headY-1*s, 11*s, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.arc(10*s, headY-1*s, 11*s, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-1*s, headY-1*s); ctx.lineTo(1*s, headY-1*s); ctx.stroke();
      ctx.fillStyle = "rgba(200,220,255,.18)";
      ctx.beginPath(); ctx.arc(-10*s, headY-1*s, 10*s, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(10*s, headY-1*s, 10*s, 0, 7); ctx.fill();
      break;
    case "shades":
      ctx.fillStyle = "#111";
      roundRect(ctx, -23*s, headY-11*s, 20*s, 16*s, 6*s); ctx.fill();
      roundRect(ctx, 3*s, headY-11*s, 20*s, 16*s, 6*s); ctx.fill();
      ctx.fillRect(-3*s, headY-6*s, 6*s, 3*s);
      ctx.fillStyle = "rgba(255,255,255,.35)";
      ctx.beginPath(); ctx.moveTo(-20*s, headY-9*s); ctx.lineTo(-12*s, headY-9*s); ctx.lineTo(-17*s, headY+2*s); ctx.lineTo(-22*s, headY-1*s); ctx.closePath(); ctx.fill();
      break;
    case "chain":
      ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2.4*s;
      ctx.beginPath(); ctx.arc(0, TORSO_TOP-2*s, 14*s, 0.15, Math.PI-0.15); ctx.stroke();
      ctx.fillStyle = "#ffd166";
      ctx.beginPath(); ctx.arc(0, TORSO_TOP+12*s, 4*s, 0, 7); ctx.fill();
      break;
  }
}

/* ---------- helpers ---------- */
function roundRect(ctx,x,y,w,h,r){
  ctx.beginPath();
  ctx.moveTo(x+r,y);
  ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);
  ctx.arcTo(x,y,x+w,y,r);
  ctx.closePath();
}
function shade(hex, amt){
  hex = hex.replace("#","");
  if(hex.length===3) hex = hex.split("").map(c=>c+c).join("");
  let r=parseInt(hex.slice(0,2),16), g=parseInt(hex.slice(2,4),16), b=parseInt(hex.slice(4,6),16);
  const f = amt/100;
  r = clamp(Math.round(r + (f>0 ? (255-r)*f : r*f)),0,255);
  g = clamp(Math.round(g + (f>0 ? (255-g)*f : g*f)),0,255);
  b = clamp(Math.round(b + (f>0 ? (255-b)*f : b*f)),0,255);
  return `rgb(${r},${g},${b})`;
}

/* ---------- preview loop ---------- */
function drawPreview(){
  pctx.clearRect(0,0,preview.width,preview.height);
  pctx.fillStyle = "rgba(199,125,255,.10)";
  pctx.beginPath(); pctx.ellipse(preview.width/2, preview.height-36, 100, 26, 0, 0, 7); pctx.fill();
  drawCharacter(CHAR, pctx, preview.width/2, preview.height-24, 0.95, performance.now());
}
function loopPreview(){
  if($("creator").classList.contains("active")) drawPreview();
  requestAnimationFrame(loopPreview);
}
requestAnimationFrame(loopPreview);

/* ============ CREATOR PANELS ============ */
function renderPanel(tab){
  document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("active", t.dataset.tab===tab));
  const panel = $("panel");
  panel.innerHTML = "";

  const addTitle = txt => { const d=document.createElement("div"); d.className="section-title"; d.textContent=txt; panel.appendChild(d); };
  const addSwatches = (list, current, onPick) => {
    const wrap=document.createElement("div"); wrap.className="swatches";
    list.forEach(col=>{
      const s=document.createElement("div"); s.className="swatch"+(col===current?" sel":"");
      s.style.background=col;
      s.onclick=()=>{ onPick(col); renderPanel(tab); drawPreview(); };
      wrap.appendChild(s);
    });
    panel.appendChild(wrap);
  };
  const addGallery = (items, current, onPick, drawThumb) => {
    const wrap=document.createElement("div"); wrap.className="gallery";
    items.forEach(it=>{
      const d=document.createElement("div"); d.className="gal-item"+(it.id===current?" sel":"");
      const cv=document.createElement("canvas"); cv.width=58; cv.height=58;
      if(drawThumb) drawThumb(cv.getContext("2d"), it);
      d.appendChild(cv); d.title=it.name;
      d.onclick=()=>{ onPick(it.id); renderPanel(tab); drawPreview(); };
      wrap.appendChild(d);
    });
    panel.appendChild(wrap);
  };

  if(tab==="skin"){
    addTitle("Skin Tone"); addSwatches(SKINS, CHAR.skin, v=>CHAR.skin=v);
    addTitle("Eye Color"); addSwatches(EYECOLORS, CHAR.eyeColor, v=>CHAR.eyeColor=v);
    addTitle("Lip Color");
    addSwatches(["#b0304a","#7a1a2a","#d84a6a","#ff7a9a","#8a2a4a","#4a1a2a","#c05070","#e06080","#5a2a3a","#a04060"], CHAR.lipColor, v=>CHAR.lipColor=v);
  }

  if(tab==="hair"){
    addTitle("Hairstyle");
    addGallery(HAIRS, CHAR.hair, id=>CHAR.hair=id, (ctx,it)=>{
      const mini = {...CHAR, hair:it.id};
      ctx.save(); ctx.translate(29, 54); ctx.scale(0.26, 0.26);
      ctx.fillStyle = mini.skin;
      ctx.beginPath(); ctx.ellipse(0, HEAD_Y, HEAD_R, HEAD_R*1.12, 0, 0, 7); ctx.fill();
      drawHairBack(mini, ctx, 1, 0);
      drawFace(mini, ctx, HEAD_Y, 1, 0);
      drawHairFront(mini, ctx, HEAD_Y, 1, 0);
      ctx.restore();
    });
    addTitle("Hair Color"); addSwatches(HAIRCOLORS, CHAR.hairColor, v=>CHAR.hairColor=v);
  }

  if(tab==="face"){
    addTitle("Eye Color"); addSwatches(EYECOLORS, CHAR.eyeColor, v=>CHAR.eyeColor=v);
    addTitle("Lip Color");
    addSwatches(["#b0304a","#7a1a2a","#d84a6a","#ff7a9a","#8a2a4a","#4a1a2a","#c05070","#e06080","#5a2a3a","#a04060"], CHAR.lipColor, v=>CHAR.lipColor=v);
    addTitle("Tip");
    const p=document.createElement("p"); p.style.fontSize=".78rem"; p.style.color="#c9b6e6";
    p.textContent="Face shape & expressions coming in a later build — for now eyes, lips, and brows are styled.";
    panel.appendChild(p);
  }

  if(tab==="outfit"){
    addTitle("Top");
    addGallery(TOPS, CHAR.top, id=>CHAR.top=id, (ctx,it)=>{
      const mini={...CHAR, top:it.id};
      ctx.save(); ctx.translate(29, 52); ctx.scale(0.20, 0.20);
      drawBody(mini, ctx, 1);
      ctx.restore();
    });
    addTitle("Top Color"); addSwatches(TOPCOLORS, CHAR.topColor, v=>CHAR.topColor=v);

    addTitle("Bottom");
    addGallery(BOTTOMS, CHAR.bottom, id=>CHAR.bottom=id, (ctx,it)=>{
      const mini={...CHAR, bottom:it.id};
      ctx.save(); ctx.translate(29, 30); ctx.scale(0.24, 0.24);
      drawBody(mini, ctx, 1);
      ctx.restore();
    });
    addTitle("Bottom Color"); addSwatches(BOTTOMCOLORS, CHAR.bottomColor, v=>CHAR.bottomColor=v);

    addTitle("Shoes");
    addGallery(SHOES, CHAR.shoes, id=>CHAR.shoes=id, (ctx,it)=>{
      const mini={...CHAR, shoes:it.id};
      ctx.save(); ctx.translate(29, 34); ctx.scale(0.34, 0.34);
      drawBody(mini, ctx, 1);
      ctx.restore();
    });
    addTitle("Shoe Color");
    addSwatches(["#f3e8ff","#ffffff","#1a1a1a","#ff7ac6","#c77dff","#6a0dad","#ffd166","#7bd88f","#5ec8e8","#8b5a2b"], CHAR.shoesColor, v=>CHAR.shoesColor=v);
  }

  if(tab==="acc"){
    addTitle("Accessory");
    addGallery(ACCESSORIES, CHAR.acc, id=>CHAR.acc=id, (ctx,it)=>{
      const mini={...CHAR, acc:it.id};
      ctx.save(); ctx.translate(29, 54); ctx.scale(0.26, 0.26);
      ctx.fillStyle = mini.skin;
      ctx.beginPath(); ctx.ellipse(0, HEAD_Y, HEAD_R, HEAD_R*1.12, 0, 0, 7); ctx.fill();
      drawHairBack(mini, ctx, 1, 0);
      drawFace(mini, ctx, HEAD_Y, 1, 0);
      drawHairFront(mini, ctx, HEAD_Y, 1, 0);
      drawHeadAcc(mini, ctx, HEAD_Y, 1);
      ctx.restore();
    });
  }
}
document.querySelectorAll(".tab").forEach(t=>{
  t.onclick = ()=>{ renderPanel(t.dataset.tab); drawPreview(); };
});

renderPanel("skin");
drawPreview();