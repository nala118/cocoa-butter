/* ================= Cocoa Butter v2 — character system ================= */
const $ = id => document.getElementById(id);
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));

/* ---------- Palettes ---------- */
const SKINS = ["#ffe0c4","#f7c9a0","#eeb884","#e0a06a","#cc8a55","#b57245","#9a5c36","#7d4628","#5e321a","#3f200f","#2a1408"];
const HAIRCOLORS = ["#0a0a0a","#1a100c","#2b1710","#3f2114","#5a2e1a","#7a3f22","#9c5a30","#c07a44","#e0a86a","#f0d0a0","#7a1a1a","#a6262b","#e0457b","#7a3fa0","#c77dff","#ff7ac6","#ffd166","#e8e8e8"];
const TOPCOLORS = ["#6a0dad","#c77dff","#ff7ac6","#ffd166","#7bd88f","#ff6b6b","#f3e8ff","#2a1b3d","#ff9e5e","#5ec8e8","#ffffff","#1a1a1a","#8b0000","#006400"];
const BOTTOMCOLORS = ["#3a3a50","#1a1a1a","#2a1250","#6a0dad","#c77dff","#ff7ac6","#ffd166","#7bd88f","#5ec8e8","#8b5a2b","#f3e8ff"];
const EYECOLORS = ["#3b2417","#5a3a1a","#7a5230","#2a4a2a","#1a3a5a","#4a2a5a","#1a1a1a","#3a6a8a"];

/* ---------- Hair library (24 styles) ----------
   Each style has a `back` (drawn behind head) and optional `front`
   (drawn over forehead/edges only — never over the eyes/face center).
   The two-pass draw is what stops long hair from covering the face. */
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

/* ---------- Character model ---------- */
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

/* taskbar clock */
setInterval(()=>{
  const d=new Date();
  $("tb-clock").textContent = d.toTimeString().slice(0,5);
}, 1000);

/* ============ CHARACTER RENDERING (Episode-inspired) ============ */
const preview = $("preview"), pctx = preview.getContext("2d");

function drawCharacter(c, ctx, cx, cy, s, t){
  // cy = feet/ground line. Head sits above.
  ctx.save();
  ctx.translate(cx, cy);

  /* --- back hair (behind everything) --- */
  drawHairBack(c, ctx, s, t);

  /* --- shadow --- */
  ctx.fillStyle = "rgba(20,10,40,.35)";
  ctx.beginPath(); ctx.ellipse(0, 0, 30*s, 12*s, 0, 0, 7); ctx.fill();

  /* --- body --- */
  drawBody(c, ctx, s);

  /* --- head group (bob with idle) --- */
  const bob = Math.sin(t*0.002)*1.2*s;
  ctx.save();
  ctx.translate(0, bob);

  /* neck */
  ctx.fillStyle = shade(c.skin, -12);
  ctx.fillRect(-6*s, -96*s, 12*s, 14*s);

  /* head shape */
  const headY = -132*s, headR = 34*s;
  ctx.fillStyle = c.skin;
  ctx.beginPath(); ctx.ellipse(0, headY, headR, headR*1.12, 0, 0, 7); ctx.fill();
  // jaw softening
  ctx.beginPath(); ctx.ellipse(0, headY+18*s, headR*0.72, headR*0.55, 0, 0, 7); ctx.fill();

  /* face */
  drawFace(c, ctx, headY, s, t);

  /* front hair (over forehead/edges, never eyes) */
  drawHairFront(c, ctx, headY, s, t);

  /* accessories on head/face */
  drawHeadAcc(c, ctx, headY, s);

  ctx.restore();
  ctx.restore();
}

function drawBody(c, ctx, s){
  /* legs */
  const legC = c.bottom==="skirt" ? c.skin : c.bottomColor;
  const legW = 14*s, legH = 60*s;
  ctx.fillStyle = legC;
  roundRect(ctx, -legW-2*s, -legH, legW, legH, 6*s); ctx.fill();
  roundRect(ctx, 2*s, -legH, legW, legH, 6*s); ctx.fill();

  /* shoes */
  ctx.fillStyle = c.shoesColor;
  if(c.shoes==="boots"){
    roundRect(ctx, -legW-3*s, -legH-2*s, legW+2*s, legH*0.55, 5*s); ctx.fill();
    roundRect(ctx, 1*s, -legH-2*s, legW+2*s, legH*0.55, 5*s); ctx.fill();
    ctx.fillStyle = shade(c.shoesColor,-30);
    ctx.fillRect(-legW-3*s, -8*s, legW+2*s, 8*s);
    ctx.fillRect(1*s, -8*s, legW+2*s, 8*s);
  } else if(c.shoes==="heels"){
    ctx.beginPath();
    ctx.moveTo(-legW-2*s,-4*s); ctx.lineTo(-2*s,-4*s);
    ctx.lineTo(-4*s,10*s); ctx.lineTo(-legW-2*s,8*s); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(2*s,-4*s); ctx.lineTo(legW+2*s,-4*s);
    ctx.lineTo(legW+2*s,8*s); ctx.lineTo(4*s,10*s); ctx.closePath(); ctx.fill();
  } else {
    roundRect(ctx, -legW-3*s, -10*s, legW+4*s, 12*s, 4*s); ctx.fill();
    roundRect(ctx, 0, -10*s, legW+4*s, 12*s, 4*s); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.55)";
    ctx.fillRect(-legW-2*s, -7*s, legW+2*s, 2*s);
    ctx.fillRect(1*s, -7*s, legW+2*s, 2*s);
  }

  /* skirt over legs */
  if(c.bottom==="skirt"){
    ctx.fillStyle = c.bottomColor;
    ctx.beginPath();
    ctx.moveTo(-22*s, -76*s); ctx.lineTo(22*s, -76*s);
    ctx.lineTo(28*s, -40*s); ctx.lineTo(-28*s, -40*s); ctx.closePath(); ctx.fill();
  }

  /* torso / top */
  const torsoY = -118*s, torsoH = 50*s, torsoW = 44*s;
  ctx.fillStyle = c.topColor;
  if(c.top==="slip"){
    // slip dress: narrow straps + dress
    ctx.beginPath();
    ctx.moveTo(-16*s,-118*s); ctx.lineTo(16*s,-118*s);
    ctx.lineTo(22*s,-70*s); ctx.lineTo(-22*s,-70*s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(c.topColor,10);
    ctx.fillRect(-16*s,-118*s,6*s,10*s);
    ctx.fillRect(10*s,-118*s,6*s,10*s);
  } else if(c.top==="offshoulder"){
    roundRect(ctx, -24*s, -108*s, 48*s, 38*s, 8*s); ctx.fill();
    // skin shoulders
    ctx.fillStyle = c.skin;
    ctx.beginPath(); ctx.ellipse(-22*s,-108*s,7*s,5*s,0,0,7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(22*s,-108*s,7*s,5*s,0,0,7); ctx.fill();
  } else if(c.top==="crop" || c.top==="tank"){
    roundRect(ctx, -20*s, -118*s, 40*s, 30*s, 8*s); ctx.fill();
    // straps
    ctx.fillStyle = c.topColor;
    ctx.fillRect(-16*s,-128*s,6*s,12*s);
    ctx.fillRect(10*s,-128*s,6*s,12*s);
    // midriff skin
    ctx.fillStyle = c.skin;
    roundRect(ctx, -18*s, -90*s, 36*s, 14*s, 4*s); ctx.fill();
  } else {
    // tee / hoodie / puffer / blazer / jersey / oversized
    const w = c.top==="oversized" ? 54*s : c.top==="puffer" ? 52*s : torsoW;
    roundRect(ctx, -w/2, torsoY, w, torsoH+ (c.top==="oversized"?14*s:0), 10*s); ctx.fill();
    if(c.top==="hoodie"){
      ctx.fillStyle = shade(c.topColor,-25);
      ctx.beginPath(); ctx.ellipse(0,-118*s,16*s,8*s,0,0,7); ctx.fill();
      ctx.fillStyle = shade(c.topColor,-15);
      ctx.fillRect(-20*s,-84*s,40*s,10*s);
    }
    if(c.top==="puffer"){
      ctx.strokeStyle = shade(c.topColor,-30); ctx.lineWidth=2*s;
      for(let i=1;i<4;i++){
        ctx.beginPath(); ctx.moveTo(-24*s, torsoY+i*12*s);
        ctx.lineTo(24*s, torsoY+i*12*s); ctx.stroke();
      }
    }
    if(c.top==="blazer"){
      ctx.fillStyle = shade(c.topColor,-35);
      ctx.beginPath(); ctx.moveTo(-6*s,-118*s); ctx.lineTo(0,-86*s); ctx.lineTo(6*s,-118*s); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.fillRect(-2*s,-100*s,4*s,4*s);
    }
    if(c.top==="jersey"){
      ctx.fillStyle = shade(c.topColor,40);
      ctx.font = `bold ${14*s}px Arial`;
      ctx.textAlign="center"; ctx.fillText("00", 0, -92*s);
    }
  }

  /* arms */
  ctx.fillStyle = c.skin;
  const armY = -118*s;
  if(c.top==="puffer" || c.top==="blazer" || c.top==="hoodie"){
    ctx.fillStyle = c.topColor;
    roundRect(ctx, -36*s, armY, 16*s, 54*s, 7*s); ctx.fill();
    roundRect(ctx, 20*s, armY, 16*s, 54*s, 7*s); ctx.fill();
    ctx.fillStyle = c.skin;
    ctx.beginPath(); ctx.arc(-28*s, armY+58*s, 8*s, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(28*s, armY+58*s, 8*s, 0, 7); ctx.fill();
  } else {
    roundRect(ctx, -28*s, armY, 11*s, 48*s, 5*s); ctx.fill();
    roundRect(ctx, 17*s, armY, 11*s, 48*s, 5*s); ctx.fill();
    ctx.beginPath(); ctx.arc(-22.5*s, armY+52*s, 7*s, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(22.5*s, armY+52*s, 7*s, 0, 7); ctx.fill();
  }

  /* bag accessory */
  if(c.acc==="bag"){
    ctx.strokeStyle = "#3a2410"; ctx.lineWidth = 3*s;
    ctx.beginPath(); ctx.moveTo(-20*s,-118*s); ctx.lineTo(20*s,-70*s); ctx.stroke();
    ctx.fillStyle = "#7a4a20";
    roundRect(ctx, 14*s, -74*s, 20*s, 18*s, 4*s); ctx.fill();
  }
}

function drawFace(c, ctx, headY, s, t){
  const eyeY = headY - 2*s;
  const eyeDX = 13*s;
  const blink = (Math.sin(t*0.001 + 1.3) > 0.985) ? 0.15 : 1;

  /* brows */
  ctx.strokeStyle = shade(c.hairColor, 10); ctx.lineWidth = 2.4*s; ctx.lineCap="round";
  ctx.beginPath(); ctx.moveTo(-eyeDX-7*s, eyeY-13*s); ctx.quadraticCurveTo(-eyeDX, eyeY-17*s, -eyeDX+7*s, eyeY-13*s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(eyeDX-7*s, eyeY-13*s); ctx.quadraticCurveTo(eyeDX, eyeY-17*s, eyeDX+7*s, eyeY-13*s); ctx.stroke();

  /* eyes — big Episode-style */
  for(const side of [-1, 1]){
    const ex = side*eyeDX;
    // eye white
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.ellipse(ex, eyeY, 9*s, 10*s*blink, 0, 0, 7); ctx.fill();
    // iris
    ctx.fillStyle = c.eyeColor;
    ctx.beginPath(); ctx.arc(ex, eyeY+1*s, 6*s*blink, 0, 7); ctx.fill();
    // pupil
    ctx.fillStyle = "#0a0505";
    ctx.beginPath(); ctx.arc(ex, eyeY+1*s, 3*s*blink, 0, 7); ctx.fill();
    // big highlight
    ctx.fillStyle = "rgba(255,255,255,.95)";
    ctx.beginPath(); ctx.arc(ex-2.5*s, eyeY-3*s, 2.4*s*blink, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(ex+3*s, eyeY+3*s, 1.2*s*blink, 0, 7); ctx.fill();
    // lash line
    ctx.strokeStyle = "#1a0d08"; ctx.lineWidth = 2.6*s; ctx.lineCap="round";
    ctx.beginPath(); ctx.arc(ex, eyeY, 9.5*s, Math.PI*1.08, Math.PI*1.92); ctx.stroke();
    // lash flick
    ctx.beginPath(); ctx.moveTo(ex+side*9*s, eyeY-4*s); ctx.lineTo(ex+side*13*s, eyeY-8*s); ctx.stroke();
  }

  /* nose */
  ctx.strokeStyle = shade(c.skin, -28); ctx.lineWidth = 2*s; ctx.lineCap="round";
  ctx.beginPath(); ctx.moveTo(-2*s, headY+8*s); ctx.quadraticCurveTo(0, headY+12*s, 2*s, headY+8*s); ctx.stroke();

  /* lips */
  ctx.fillStyle = c.lipColor;
  ctx.beginPath();
  ctx.moveTo(-9*s, headY+20*s);
  ctx.quadraticCurveTo(0, headY+16*s, 9*s, headY+20*s);
  ctx.quadraticCurveTo(0, headY+29*s, -9*s, headY+20*s);
  ctx.closePath(); ctx.fill();
  // gloss
  ctx.fillStyle = "rgba(255,255,255,.5)";
  ctx.beginPath(); ctx.ellipse(-3*s, headY+22*s, 3*s, 1.4*s, -0.3, 0, 7); ctx.fill();
  // lip line
  ctx.strokeStyle = shade(c.lipColor,-30); ctx.lineWidth=1*s;
  ctx.beginPath(); ctx.moveTo(-8*s, headY+20*s); ctx.quadraticCurveTo(0, headY+21*s, 8*s, headY+20*s); ctx.stroke();

  /* blush */
  ctx.fillStyle = "rgba(255,120,150,.25)";
  ctx.beginPath(); ctx.ellipse(-22*s, headY+10*s, 7*s, 4*s, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(22*s, headY+10*s, 7*s, 4*s, 0, 0, 7); ctx.fill();
}

/* ---------- HAIR: back layer ---------- */
function drawHairBack(c, ctx, s, t){
  const hc = c.hairColor;
  const headY = -132*s;
  ctx.fillStyle = hc;
  ctx.strokeStyle = hc; ctx.lineCap = "round";

  switch(c.hair){
    case "bald": case "fade": case "minifro": case "curlytop":
    case "shortlocs": case "twistout": case "puff": case "cornrows":
    case "headwrap": case "afro":
      // short/up styles have no back mass
      break;

    case "slickpony":
      // ponytail behind head
      ctx.beginPath();
      ctx.moveTo(0, headY-20*s);
      ctx.quadraticCurveTo(0, headY+30*s, 0, headY+80*s);
      ctx.lineWidth = 16*s; ctx.stroke();
      break;

    case "bob":
      ctx.beginPath(); ctx.ellipse(0, headY+8*s, 42*s, 44*s, 0, 0, 7); ctx.fill();
      break;

    case "lob":
      ctx.beginPath(); ctx.ellipse(0, headY+24*s, 44*s, 60*s, 0, 0, 7); ctx.fill();
      break;

    case "sewin": case "straight":
      ctx.beginPath(); ctx.ellipse(0, headY+30*s, 46*s, 74*s, 0, 0, 7); ctx.fill();
      break;

    case "middlepart":
      ctx.beginPath(); ctx.ellipse(0, headY+34*s, 48*s, 82*s, 0, 0, 7); ctx.fill();
      break;

    case "bangs":
      ctx.beginPath(); ctx.ellipse(0, headY+34*s, 48*s, 82*s, 0, 0, 7); ctx.fill();
      break;

    case "knotless": case "boxbraids": case "fulani":
    case "goddess": case "butterfly": case "passion": case "jayda":
      // braid/loc curtain behind shoulders
      const count = 9;
      const spread = 44*s;
      for(let i=0;i<count;i++){
        const x = -spread + (i/(count-1))*spread*2;
        const len = (c.hair==="goddess"||c.hair==="butterfly") ? 70*s
                  : c.hair==="jayda" ? 86*s
                  : c.hair==="passion" ? 74*s : 80*s;
        const wob = (i%2? 4*s : -4*s);
        ctx.beginPath();
        ctx.moveTo(x*0.7, headY+10*s);
        ctx.quadraticCurveTo(x + wob, headY+len*0.55, x*0.85 + wob, headY+len);
        ctx.lineWidth = (c.hair==="jayda"? 8*s : 6*s);
        ctx.stroke();
      }
      break;
  }
}

/* ---------- HAIR: front layer (forehead/edges only) ---------- */
function drawHairFront(c, ctx, headY, s, t){
  const hc = c.hairColor;
  ctx.fillStyle = hc;
  ctx.strokeStyle = hc; ctx.lineCap = "round";

  switch(c.hair){
    case "bald": break;

    case "fade":
      ctx.beginPath(); ctx.ellipse(0, headY-22*s, 30*s, 16*s, 0, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.rect(-30*s, headY-24*s, 60*s, 8*s); ctx.fill();
      break;

    case "minifro":
      ctx.beginPath(); ctx.arc(0, headY-18*s, 34*s, Math.PI, 0); ctx.fill();
      // texture dots
      ctx.fillStyle = shade(hc,20);
      for(let i=-3;i<=3;i++){ ctx.beginPath(); ctx.arc(i*8*s, headY-30*s, 2.5*s, 0, 7); ctx.fill(); }
      break;

    case "afro":
      ctx.beginPath(); ctx.arc(0, headY-10*s, 52*s, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.arc(0, headY-10*s, 52*s, 0, Math.PI); ctx.fill();
      // carve face opening
      ctx.save(); ctx.globalCompositeOperation="destination-out";
      ctx.beginPath(); ctx.ellipse(0, headY+4*s, 30*s, 36*s, 0, 0, 7); ctx.fill();
      ctx.restore();
      break;

    case "curlytop":
      ctx.beginPath(); ctx.arc(0, headY-16*s, 32*s, Math.PI, 0); ctx.fill();
      for(let i=-4;i<=4;i++){
        ctx.beginPath(); ctx.arc(i*7*s, headY-34*s - Math.abs(i)*2*s, 8*s, 0, 7); ctx.fill();
      }
      break;

    case "puff":
      ctx.beginPath(); ctx.arc(0, headY-40*s, 26*s, 0, 7); ctx.fill();
      ctx.fillStyle = shade(hc,18);
      ctx.beginPath(); ctx.arc(-6*s, headY-44*s, 10*s, 0, 7); ctx.fill();
      // slicked front edge
      ctx.fillStyle = hc;
      ctx.beginPath(); ctx.ellipse(0, headY-20*s, 30*s, 12*s, 0, Math.PI, 0); ctx.fill();
      break;

    case "slickpony":
      // slicked-back top
      ctx.beginPath(); ctx.ellipse(0, headY-20*s, 32*s, 14*s, 0, Math.PI, 0); ctx.fill();
      // baby hairs
      ctx.strokeStyle = hc; ctx.lineWidth = 1.8*s;
      for(let i=-2;i<=2;i++){
        ctx.beginPath(); ctx.moveTo(i*5*s, headY-12*s);
        ctx.quadraticCurveTo(i*5*s+3*s, headY-6*s, i*5*s+1*s, headY-2*s); ctx.stroke();
      }
      break;

    case "headwrap":
      ctx.fillStyle = "#7b2ff7";
      ctx.beginPath(); ctx.ellipse(0, headY-18*s, 38*s, 30*s, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#c77dff";
      ctx.beginPath(); ctx.moveTo(-38*s, headY-18*s);
      ctx.quadraticCurveTo(0, headY-60*s, 38*s, headY-18*s);
      ctx.quadraticCurveTo(0, headY-34*s, -38*s, headY-18*s); ctx.fill();
      // knot
      ctx.fillStyle = "#ff7ac6";
      ctx.beginPath(); ctx.arc(26*s, headY-44*s, 10*s, 0, 7); ctx.fill();
      break;

    case "cornrows":
      ctx.strokeStyle = hc; ctx.lineWidth = 4*s;
      for(let i=-3;i<=3;i++){
        ctx.beginPath();
        ctx.moveTo(i*8*s, headY-34*s);
        ctx.quadraticCurveTo(i*10*s, headY-20*s, i*7*s, headY-6*s);
        ctx.stroke();
      }
      // side braids
      ctx.lineWidth = 5*s;
      ctx.beginPath(); ctx.moveTo(30*s, headY-10*s); ctx.quadraticCurveTo(40*s, headY+30*s, 34*s, headY+60*s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-30*s, headY-10*s); ctx.quadraticCurveTo(-40*s, headY+30*s, -34*s, headY+60*s); ctx.stroke();
      break;

    case "bob": case "lob": case "sewin": case "straight": case "middlepart":
      // top + side curtains, center left open for face
      ctx.beginPath(); ctx.ellipse(0, headY-18*s, 34*s, 18*s, 0, Math.PI, 0); ctx.fill();
      // side curtains (do not cross center)
      ctx.beginPath();
      ctx.moveTo(-36*s, headY-16*s);
      ctx.quadraticCurveTo(-44*s, headY+30*s, -36*s, headY+ (c.hair==="bob"?22: 60)*s);
      ctx.lineTo(-26*s, headY+ (c.hair==="bob"?18: 56)*s);
      ctx.quadraticCurveTo(-30*s, headY+20*s, -26*s, headY-12*s);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(36*s, headY-16*s);
      ctx.quadraticCurveTo(44*s, headY+30*s, 36*s, headY+ (c.hair==="bob"?22: 60)*s);
      ctx.lineTo(26*s, headY+ (c.hair==="bob"?18: 56)*s);
      ctx.quadraticCurveTo(30*s, headY+20*s, 26*s, headY-12*s);
      ctx.closePath(); ctx.fill();
      if(c.hair==="middlepart"){
        // center part line
        ctx.strokeStyle = shade(hc,-30); ctx.lineWidth=1.6*s;
        ctx.beginPath(); ctx.moveTo(0, headY-34*s); ctx.lineTo(0, headY-20*s); ctx.stroke();
      }
      break;

    case "bangs":
      ctx.beginPath(); ctx.ellipse(0, headY-18*s, 34*s, 18*s, 0, Math.PI, 0); ctx.fill();
      // full bangs across forehead (stops above eyes)
      ctx.beginPath();
      ctx.moveTo(-34*s, headY-18*s);
      ctx.quadraticCurveTo(0, headY-6*s, 34*s, headY-18*s);
      ctx.lineTo(34*s, headY-26*s);
      ctx.quadraticCurveTo(0, headY-40*s, -34*s, headY-26*s);
      ctx.closePath(); ctx.fill();
      // side length
      ctx.beginPath(); ctx.moveTo(-34*s, headY-18*s); ctx.lineTo(-40*s, headY+50*s); ctx.lineTo(-26*s, headY+50*s); ctx.lineTo(-26*s, headY-12*s); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(34*s, headY-18*s); ctx.lineTo(40*s, headY+50*s); ctx.lineTo(26*s, headY+50*s); ctx.lineTo(26*s, headY-12*s); ctx.closePath(); ctx.fill();
      break;

    case "twistout":
      ctx.beginPath(); ctx.arc(0, headY-14*s, 34*s, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = shade(hc,25); ctx.lineWidth=2*s;
      for(let i=-4;i<=4;i++){
        ctx.beginPath(); ctx.arc(i*7*s, headY-24*s, 5*s, 0, 7); ctx.stroke();
      }
      break;

    case "shortlocs":
      // locs on top, short
      for(let i=-3;i<=3;i++){
        ctx.beginPath();
        ctx.moveTo(i*8*s, headY-30*s);
        ctx.lineTo(i*9*s, headY-14*s);
        ctx.lineWidth=5*s; ctx.stroke();
      }
      // outline cap
      ctx.beginPath(); ctx.ellipse(0, headY-20*s, 30*s, 14*s, 0, Math.PI, 0); ctx.fill();
      break;

    case "knotless": case "boxbraids": case "fulani":
    case "goddess": case "butterfly": case "passion": case "jayda":
      // top cap (parted) — leaves forehead open
      ctx.beginPath(); ctx.ellipse(0, headY-20*s, 32*s, 16*s, 0, Math.PI, 0); ctx.fill();
      // front braids falling at the sides only
      const front = 5;
      for(let i=0;i<front;i++){
        const side = i<Math.ceil(front/2) ? -1 : 1;
        const idx = i<Math.ceil(front/2) ? i : i-Math.ceil(front/2);
        const x = side*(30 - idx*6)*s;
        const len = (c.hair==="jayda"? 60 : c.hair==="goddess"? 54 : 62)*s;
        ctx.beginPath();
        ctx.moveTo(x, headY-6*s);
        ctx.quadraticCurveTo(x + side*6*s, headY+len*0.5, x + side*2*s, headY+len);
        ctx.lineWidth = (c.hair==="jayda"? 7*s : 5.5*s);
        ctx.stroke();
      }
      if(c.hair==="fulani"){
        // beads
        ctx.fillStyle = "#ffd166";
        for(const side of [-1,1]){
          for(let j=0;j<3;j++){
            ctx.beginPath(); ctx.arc(side*(28-j*4)*s, headY+ (10+j*8)*s, 3*s, 0, 7); ctx.fill();
          }
        }
      }
      if(c.hair==="jayda"){
        // face-framing wavy tendrils
        ctx.strokeStyle = hc; ctx.lineWidth=5*s;
        ctx.beginPath(); ctx.moveTo(-30*s, headY-4*s); ctx.quadraticCurveTo(-42*s, headY+20*s, -34*s, headY+44*s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(30*s, headY-4*s); ctx.quadraticCurveTo(42*s, headY+20*s, 34*s, headY+44*s); ctx.stroke();
      }
      // center part line
      ctx.strokeStyle = shade(hc,-30); ctx.lineWidth=1.6*s;
      ctx.beginPath(); ctx.moveTo(0, headY-34*s); ctx.lineTo(0, headY-18*s); ctx.stroke();
      break;
  }
}

function drawHeadAcc(c, ctx, headY, s){
  switch(c.acc){
    case "hoops":
      ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 3*s;
      ctx.beginPath(); ctx.arc(-34*s, headY+14*s, 9*s, 0, Math.PI*2); ctx.stroke();
      ctx.beginPath(); ctx.arc(34*s, headY+14*s, 9*s, 0, Math.PI*2); ctx.stroke();
      break;
    case "studs":
      ctx.fillStyle = "#e0f0ff";
      ctx.beginPath(); ctx.arc(-33*s, headY+12*s, 3*s, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(33*s, headY+12*s, 3*s, 0, 7); ctx.fill();
      break;
    case "glasses":
      ctx.strokeStyle = "#222"; ctx.lineWidth = 3*s;
      ctx.beginPath(); ctx.arc(-13*s, headY-2*s, 14*s, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.arc(13*s, headY-2*s, 14*s, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-1*s, headY-2*s); ctx.lineTo(1*s, headY-2*s); ctx.stroke();
      ctx.fillStyle = "rgba(200,220,255,.18)";
      ctx.beginPath(); ctx.arc(-13*s, headY-2*s, 13*s, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(13*s, headY-2*s, 13*s, 0, 7); ctx.fill();
      break;
    case "shades":
      ctx.fillStyle = "#111";
      roundRect(ctx, -30*s, headY-14*s, 26*s, 20*s, 7*s); ctx.fill();
      roundRect(ctx, 4*s, headY-14*s, 26*s, 20*s, 7*s); ctx.fill();
      ctx.fillRect(-4*s, headY-8*s, 8*s, 4*s);
      ctx.fillStyle = "rgba(255,255,255,.35)";
      ctx.beginPath(); ctx.moveTo(-26*s, headY-12*s); ctx.lineTo(-16*s, headY-12*s); ctx.lineTo(-22*s, headY+2*s); ctx.lineTo(-28*s, headY-2*s); ctx.closePath(); ctx.fill();
      break;
    case "chain":
      ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 3*s;
      ctx.beginPath(); ctx.arc(0, -108*s, 18*s, 0.15, Math.PI-0.15); ctx.stroke();
      ctx.fillStyle = "#ffd166";
      ctx.beginPath(); ctx.arc(0, -90*s, 5*s, 0, 7); ctx.fill();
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
  // amt -100..100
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
  // soft floor
  pctx.fillStyle = "rgba(199,125,255,.10)";
  pctx.beginPath(); pctx.ellipse(preview.width/2, preview.height-40, 110, 30, 0, 0, 7); pctx.fill();
  drawCharacter(CHAR, pctx, preview.width/2, preview.height-28, 1.15, performance.now());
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

  const addTitle = txt => {
    const d=document.createElement("div"); d.className="section-title"; d.textContent=txt; panel.appendChild(d);
  };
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
      d.appendChild(cv);
      d.title=it.name;
      d.onclick=()=>{ onPick(it.id); renderPanel(tab); drawPreview(); };
      wrap.appendChild(d);
    });
    panel.appendChild(wrap);
  };

  if(tab==="skin"){
    addTitle("Skin Tone");
    addSwatches(SKINS, CHAR.skin, v=>CHAR.skin=v);
    addTitle("Eye Color");
    addSwatches(EYECOLORS, CHAR.eyeColor, v=>CHAR.eyeColor=v);
    addTitle("Lip Color");
    addSwatches(["#b0304a","#7a1a2a","#d84a6a","#ff7a9a","#8a2a4a","#4a1a2a","#c05070","#e06080","#5a2a3a","#a04060"],
      CHAR.lipColor, v=>CHAR.lipColor=v);
  }

  if(tab==="hair"){
    addTitle("Hairstyle");
    addGallery(HAIRS, CHAR.hair, id=>CHAR.hair=id, (ctx,it)=>{
      // mini head with this hair
      const mini = {...CHAR, hair:it.id};
      ctx.save(); ctx.translate(29, 54); ctx.scale(0.30, 0.30);
      // head only
      ctx.fillStyle = mini.skin;
      ctx.beginPath(); ctx.ellipse(0, -132, 34, 38, 0, 0, 7); ctx.fill();
      drawHairBack(mini, ctx, 1, 0);
      drawFace(mini, ctx, -132, 1, 0);
      drawHairFront(mini, ctx, -132, 1, 0);
      ctx.restore();
    });
    addTitle("Hair Color");
    addSwatches(HAIRCOLORS, CHAR.hairColor, v=>CHAR.hairColor=v);
  }

  if(tab==="face"){
    addTitle("Eye Color");
    addSwatches(EYECOLORS, CHAR.eyeColor, v=>CHAR.eyeColor=v);
    addTitle("Lip Color");
    addSwatches(["#b0304a","#7a1a2a","#d84a6a","#ff7a9a","#8a2a4a","#4a1a2a","#c05070","#e06080","#5a2a3a","#a04060"],
      CHAR.lipColor, v=>CHAR.lipColor=v);
    addTitle("Tip");
    const p=document.createElement("p"); p.style.fontSize=".78rem"; p.style.color="#c9b6e6";
    p.textContent="Face shape & expressions coming in a later build — for now eyes, lips, and brows are styled.";
    panel.appendChild(p);
  }

  if(tab==="outfit"){
    addTitle("Top");
    addGallery(TOPS, CHAR.top, id=>CHAR.top=id, (ctx,it)=>{
      const mini={...CHAR, top:it.id};
      ctx.save(); ctx.translate(29, 96); ctx.scale(0.26, 0.26);
      drawBody(mini, ctx, 1);
      ctx.restore();
    });
    addTitle("Top Color");
    addSwatches(TOPCOLORS, CHAR.topColor, v=>CHAR.topColor=v);

    addTitle("Bottom");
    addGallery(BOTTOMS, CHAR.bottom, id=>CHAR.bottom=id, (ctx,it)=>{
      const mini={...CHAR, bottom:it.id};
      ctx.save(); ctx.translate(29, 56); ctx.scale(0.30, 0.30);
      drawBody(mini, ctx, 1);
      ctx.restore();
    });
    addTitle("Bottom Color");
    addSwatches(BOTTOMCOLORS, CHAR.bottomColor, v=>CHAR.bottomColor=v);

    addTitle("Shoes");
    addGallery(SHOES, CHAR.shoes, id=>CHAR.shoes=id, (ctx,it)=>{
      const mini={...CHAR, shoes:it.id};
      ctx.save(); ctx.translate(29, 40); ctx.scale(0.40, 0.40);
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
      ctx.save(); ctx.translate(29, 54); ctx.scale(0.30, 0.30);
      ctx.fillStyle = mini.skin;
      ctx.beginPath(); ctx.ellipse(0, -132, 34, 38, 0, 0, 7); ctx.fill();
      drawHairBack(mini, ctx, 1, 0);
      drawFace(mini, ctx, -132, 1, 0);
      drawHairFront(mini, ctx, -132, 1, 0);
      drawHeadAcc(mini, ctx, -132, 1);
      ctx.restore();
    });
  }
}
document.querySelectorAll(".tab").forEach(t=>{
  t.onclick = ()=>{ renderPanel(t.dataset.tab); drawPreview(); };
});

/* boot */
renderPanel("skin");
drawPreview();