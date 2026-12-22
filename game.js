/* ================= COCOA BUTTER — v1 prototype =================
   Isometric neighborhood "The Blocks", click-to-move, needs system,
   character creator with Black hair/outfit library, day/night lighting.
   All original procedural art. No external assets. */

const $ = id => document.getElementById(id);
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));

/* ---------------- Data: palettes & styles ---------------- */
const SKINS = ["#f7e0c8","#f0c9a0","#e0b083","#c98f63","#b0764a","#8d5a36","#6e4226","#4f2d1a","#38200f","#241408"];
const HAIRCOLORS = ["#0d0d0d","#1f1410","#2e1a12","#4a2c1a","#6b3a1f","#8a4b2a","#b06a3a","#d4a06a","#e8c9a0","#7a1f1f","#a0262b","#5a3a8a","#c77dff","#ff7ac6"];
const TOPCOLORS = ["#6a0dad","#c77dff","#ff7ac6","#ffd166","#7bd88f","#ff6b6b","#f3e8ff","#2a1b3d","#ff9e5e","#5ec8e8"];

const HAIR_STYLES = [
  {id:"knotless", name:"Knotless Boho Braids"},
  {id:"jayda",    name:"Jayda Wayda Braids"},
  {id:"fulani",   name:"Fulani Braids"},
  {id:"boxbraids",name:"Box Braids"},
  {id:"goddess",  name:"Goddess Locs"},
  {id:"butterfly",name:"Butterfly Locs"},
  {id:"shortlocs",name:"Short Locs"},
  {id:"slickpony",name:"Slick Back Ponytail"},
  {id:"puff",     name:"High Puff"},
  {id:"middlepart",name:"27-Piece Middle Part"},
  {id:"sewin",    name:"Sew-In w/ Waves"},
  {id:"bobwig",   name:"Bob Wig"},
  {id:"fade",     name:"Low Fade"},
  {id:"minifro",  name:"Mini Fro"},
  {id:"bald",     name:"Bald"}
];
const TOPS = ["crop","oversized","hoodie","puffer","slipdress","tank","blazer","jersey"];
const BOTTOMS = ["cargo","joggers","skirt","shorts","jeans"];
const SHOES = ["sneakers","boots","heels"];

/* ---------------- Character state ---------------- */
const CHAR = {
  name:"Nova", gender:"fem", pronouns:"she/her", trait:"hustler",
  skin:SKINS[4], hair:"knotless", hairColor:HAIRCOLORS[0],
  top:"crop", topColor:TOPCOLORS[0], bottom:"cargo", shoes:"sneakers"
};

/* ---------------- Game state ---------------- */
const STATE = {
  money:120, heat:0, rep:0, day:1, hour:8, minute:0,
  needs:{hunger:80,energy:85,social:70,fun:75,hygiene:80},
  pos:{x:6.5,y:6.5}, target:null, animT:0,
  dialogOpen:false, player:CHAR
};

/* ---------------- World map (The Blocks) ----------------
   Tile types: 0 grass,1 road,2 sidewalk,3 concrete(apt),4 wood(store),
   5 water,6 dirt,7 wall. 12x12 grid. */
const MAP = [
  [0,0,0,1,1,1,1,0,0,0,0,0],
  [0,2,2,1,1,1,1,2,2,0,0,0],
  [0,2,3,1,1,1,1,4,2,0,0,0],
  [0,2,3,1,1,1,1,4,2,0,0,0],
  [0,2,3,1,1,1,1,4,2,0,0,0],
  [0,2,2,2,2,2,2,2,2,2,0,0],
  [0,0,6,6,6,6,6,6,6,6,0,0],
  [0,2,2,2,2,2,2,2,2,2,0,0],
  [0,2,4,4,4,1,1,5,5,2,0,0],
  [0,2,4,4,4,1,1,5,5,2,0,0],
  [0,2,2,2,2,1,1,2,2,2,0,0],
  [0,0,0,0,0,1,1,0,0,0,0,0]
];
const TILE_W = 64, TILE_H = 32;
const LOCATIONS = [
  {id:"apt",  name:"Your Apartment", tx:2,ty:3, action:"home"},
  {id:"corner",name:"The Corner",    tx:7,ty:3, action:"hustle"},
  {id:"store", name:"Corner Store",  tx:3,ty:9, action:"shop"},
  {id:"park",  name:"The Park",      tx:8,ty:9, action:"social"}
];

/* ---------------- Canvas setup ---------------- */
const view = $("view"), ctx = view.getContext("2d");
const preview = $("preview"), pctx = preview.getContext("2d");
let W=0,H=0;
function resize(){
  W = view.width = window.innerWidth;
  H = view.height = window.innerHeight;
}
window.addEventListener("resize", resize); resize();

/* ---------------- Isometric helpers ---------------- */
function iso(tx,ty){
  return {
    x: (tx - ty) * (TILE_W/2) + W/2,
    y: (tx + ty) * (TILE_H/2) + H/2 - 80
  };
}
function screenToTile(sx,sy){
  const ox = W/2, oy = H/2 - 80;
  const a = (sx-ox)/(TILE_W/2), b = (sy-oy)/(TILE_H/2);
  return { tx:Math.floor((a+b)/2), ty:Math.floor((b-a)/2) };
}

/* ---------------- Procedural textures ---------------- */
// deterministic hash for stable noise
function hash(x,y){ let h=(x*374761393+y*668265263)^0x5bd1e995; h=(h^(h>>13))*1274126177; return ((h^(h>>16))>>>0)/4294967295; }

function drawGrassTile(cx,cy,tx,ty){
  const g = ctx.createLinearGradient(cx,cy-TILE_H/2,cx,cy+TILE_H/2);
  g.addColorStop(0,"#3f6b3a"); g.addColorStop(1,"#2f5230");
  ctx.fillStyle=g; diamond(cx,cy); ctx.fill();
  // blades
  ctx.strokeStyle="rgba(90,150,80,.35)"; ctx.lineWidth=1;
  for(let i=0;i<7;i++){
    const n = hash(tx*13+i,ty*7+i);
    const bx = cx + (n-0.5)*TILE_W*0.7;
    const by = cy + (hash(tx+i,ty*3+i)-0.5)*TILE_H*0.7;
    ctx.beginPath(); ctx.moveTo(bx,by); ctx.lineTo(bx+(n-0.5)*3, by-4-n*3); ctx.stroke();
  }
}
function drawRoadTile(cx,cy,tx,ty){
  ctx.fillStyle="#3a3a40"; diamond(cx,cy); ctx.fill();
  // speckle
  for(let i=0;i<10;i++){
    const n=hash(tx*31+i,ty*17+i);
    ctx.fillStyle=`rgba(${n>0.5?90:20},${n>0.5?90:20},${n>0.5?95:22},.35)`;
    const px=cx+(hash(tx+i,ty+i)-0.5)*TILE_W*0.8;
    const py=cy+(hash(tx*2+i,ty*2+i)-0.5)*TILE_H*0.8;
    ctx.fillRect(px,py,2,2);
  }
  // dashed center line
  if((tx+ty)%2===0){ ctx.strokeStyle="rgba(255,209,102,.55)"; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(cx-8,cy); ctx.lineTo(cx+8,cy); ctx.stroke(); }
}
function drawSidewalkTile(cx,cy,tx,ty){
  ctx.fillStyle="#8a8790"; diamond(cx,cy); ctx.fill();
  ctx.strokeStyle="rgba(40,40,50,.4)"; ctx.lineWidth=1;
  ctx.beginPath(); ctx.moveTo(cx-TILE_W/2,cy); ctx.lineTo(cx,cy+TILE_H/2);
  ctx.moveTo(cx,cy-TILE_H/2); ctx.lineTo(cx+TILE_W/2,cy); ctx.stroke();
  // grime
  const n=hash(tx*5,ty*9);
  if(n>0.7){ ctx.fillStyle="rgba(30,25,30,.25)";
    ctx.beginPath(); ctx.ellipse(cx+(n-0.5)*20,cy,10,5,0,0,7); ctx.fill(); }
}
function drawConcreteTile(cx,cy,tx,ty){ // apartment floor/roof
  ctx.fillStyle="#6b6478"; diamond(cx,cy); ctx.fill();
  ctx.strokeStyle="rgba(20,15,25,.5)"; ctx.lineWidth=1; diamond(cx,cy); ctx.stroke();
  if(hash(tx*7,ty*11)>0.75){ ctx.fillStyle="rgba(20,15,25,.3)";
    ctx.fillRect(cx-12,cy-4,24,8); }
}
function drawWoodTile(cx,cy,tx,ty){
  ctx.fillStyle="#7a5230"; diamond(cx,cy); ctx.fill();
  ctx.strokeStyle="rgba(40,20,10,.45)"; ctx.lineWidth=1;
  for(let i=-2;i<=2;i++){
    const off=i*6;
    ctx.beginPath(); ctx.moveTo(cx-TILE_W/2,cy+off); ctx.lineTo(cx,cy+TILE_H/2+off);
    ctx.stroke();
  }
  const n=hash(tx*3,ty*13);
  if(n>0.8){ ctx.fillStyle="rgba(20,10,5,.3)"; ctx.beginPath();
    ctx.ellipse(cx,cy,14,6,0,0,7); ctx.fill(); }
}
function drawWaterTile(cx,cy,tx,ty,t){
  const g=ctx.createLinearGradient(cx,cy-10,cx,cy+10);
  g.addColorStop(0,"#2a6d9e"); g.addColorStop(1,"#17466b");
  ctx.fillStyle=g; diamond(cx,cy); ctx.fill();
  // ripples
  ctx.strokeStyle="rgba(180,230,255,.35)"; ctx.lineWidth=1.5;
  for(let i=0;i<2;i++){
    const ph=(t*0.002+tx*0.7+ty*0.5+i*1.6)%(Math.PI*2);
    const yy=cy+Math.sin(ph)*6;
    ctx.beginPath(); ctx.moveTo(cx-16,yy); ctx.quadraticCurveTo(cx,yy-3,cx+16,yy); ctx.stroke();
  }
}
function drawDirtTile(cx,cy,tx,ty){
  ctx.fillStyle="#5a4632"; diamond(cx,cy); ctx.fill();
  for(let i=0;i<6;i++){
    const n=hash(tx*23+i,ty*29+i);
    ctx.fillStyle=`rgba(${n>0.5?90:40},${n>0.5?70:30},${n>0.5?50:20},.5)`;
    ctx.beginPath(); ctx.arc(cx+(n-0.5)*40,cy+(hash(tx+i,ty+i)-0.5)*18,1.5+n*1.5,0,7); ctx.fill();
  }
}
function drawWallTile(cx,cy,tx,ty){
  ctx.fillStyle="#3d2f4f"; diamond(cx,cy); ctx.fill();
  ctx.strokeStyle="rgba(0,0,0,.4)"; ctx.lineWidth=1; diamond(cx,cy); ctx.stroke();
}
function diamond(cx,cy){
  ctx.beginPath();
  ctx.moveTo(cx,cy-TILE_H/2);
  ctx.lineTo(cx+TILE_W/2,cy);
  ctx.lineTo(cx,cy+TILE_H/2);
  ctx.lineTo(cx-TILE_W/2,cy);
  ctx.closePath();
}
function tileTypeAt(tx,ty){
  if(tx<0||ty<0||tx>=MAP[0].length||ty>=MAP.length) return -1;
  return MAP[ty][tx];
}
function isWalkable(tx,ty){
  const t=tileTypeAt(tx,ty);
  return t!==-1 && t!==5; // water not walkable
}

/* ---------------- Character rendering (paper-doll) ---------------- */
function drawCharacter(c, x, y, scale, ctx2, t){
  const s = scale;
  const skin = c.skin;
  ctx2.save(); ctx2.translate(x,y);
  // shadow
  ctx2.fillStyle="rgba(0,0,0,.35)";
  ctx2.beginPath(); ctx2.ellipse(0, 0, 16*s, 7*s, 0, 0, 7); ctx2.fill();

  // legs
  ctx2.fillStyle = c.bottom==="skirt"?"#c77dff":"#3a3a50";
  const legW=6*s;
  ctx2.fillRect(-legW-1*s,-18*s,legW,18*s);
  ctx2.fillRect(1*s,-18*s,legW,18*s);
  // shoes
  ctx2.fillStyle="#1a1a1a";
  ctx2.fillRect(-legW-2*s,-4*s,legW+2*s,4*s);
  ctx2.fillRect(1*s,-4*s,legW+2*s,4*s);
  // torso
  ctx2.fillStyle=c.topColor;
  ctx2.beginPath();
  ctx2.roundRect(-11*s,-42*s,22*s,26*s,4*s);
  ctx2.fill();
  // if crop, show skin midriff
  if(c.top==="crop" || c.top==="tank"){
    ctx2.fillStyle=skin;
    ctx2.fillRect(-9*s,-20*s,18*s,4*s);
  }
  // arms
  ctx2.fillStyle=skin;
  ctx2.fillRect(-14*s,-40*s,4*s,18*s);
  ctx2.fillRect(10*s,-40*s,4*s,18*s);
  // neck
  ctx2.fillStyle=skin;
  ctx2.fillRect(-3*s,-46*s,6*s,5*s);
  // head
  ctx2.beginPath(); ctx2.ellipse(0,-54*s,10*s,12*s,0,0,7);
  ctx2.fillStyle=skin; ctx2.fill();
  // hair
  drawHair(c, ctx2, s, t);
  // face
  ctx2.fillStyle="#1a0d08";
  ctx2.beginPath(); ctx2.arc(-3.5*s,-55*s,1.4*s,0,7); ctx2.fill();
  ctx2.beginPath(); ctx2.arc(3.5*s,-55*s,1.4*s,0,7); ctx2.fill();
  ctx2.fillStyle="rgba(180,60,90,.7)";
  ctx2.beginPath(); ctx2.ellipse(0,-49*s,2.2*s,1.2*s,0,0,7); ctx2.fill();
  ctx2.restore();
}
function drawHair(c, ctx2, s, t){
  const hc = c.hairColor;
  ctx2.fillStyle = hc;
  const H = -54*s;
  switch(c.hair){
    case "bald": break;
    case "fade":
      ctx2.beginPath(); ctx2.ellipse(0,H-4*s,10*s,6*s,0,Math.PI,0); ctx2.fill(); break;
    case "minifro":
      ctx2.beginPath(); ctx2.arc(0,H-6*s,12*s,Math.PI,0); ctx2.fill(); break;
    case "puff":
      ctx2.beginPath(); ctx2.arc(0,H-14*s,9*s,0,7); ctx2.fill(); break;
    case "bobwig":
      ctx2.beginPath(); ctx2.ellipse(0,H-2*s,13*s,14*s,0,0,7); ctx2.fill();
      ctx2.fillRect(-13*s,H-2*s,26*s,12*s); break;
    case "sewin":
      ctx2.beginPath(); ctx2.ellipse(0,H-2*s,12*s,15*s,0,0,7); ctx2.fill();
      // waves
      ctx2.strokeStyle="rgba(255,255,255,.25)"; ctx2.lineWidth=1.5*s;
      for(let i=-2;i<=2;i++){ ctx2.beginPath();
        ctx2.moveTo(i*4*s,H+8*s); ctx2.quadraticCurveTo(i*4*s+3*s,H+14*s,i*4*s,H+18*s); ctx2.stroke(); }
      break;
    case "middlepart":
      ctx2.beginPath(); ctx2.ellipse(0,H-3*s,12*s,12*s,0,0,7); ctx2.fill();
      ctx2.fillRect(-1*s,H-14*s,2*s,12*s); // part
      ctx2.fillRect(-12*s,H-2*s,4*s,22*s); ctx2.fillRect(8*s,H-2*s,4*s,22*s); break;
    case "slickpony":
      ctx2.beginPath(); ctx2.ellipse(0,H-4*s,10*s,7*s,0,Math.PI,0); ctx2.fill();
      ctx2.beginPath(); ctx2.ellipse(0,H+4*s,5*s,14*s,0,0,7); ctx2.fill(); break;
    case "shortlocs":
      for(let i=-2;i<=2;i++){ ctx2.beginPath();
        ctx2.moveTo(i*4*s,H-8*s); ctx2.lineTo(i*4*s+ (i%2?2:-2)*s, H+2*s);
        ctx2.lineWidth=3*s; ctx2.strokeStyle=hc; ctx2.stroke(); }
      break;
    case "goddess":
    case "butterfly":
      for(let i=-3;i<=3;i++){ ctx2.beginPath();
        const len=(c.hair==="goddess"?26:18)*s;
        ctx2.moveTo(i*3.5*s,H-6*s); ctx2.quadraticCurveTo(i*4*s,H+len*0.5,i*3.5*s,H+len);
        ctx2.lineWidth=3.5*s; ctx2.strokeStyle=hc; ctx2.lineCap="round"; ctx2.stroke(); }
      break;
    case "boxbraids":
      for(let i=-3;i<=3;i++){ ctx2.beginPath();
        ctx2.moveTo(i*3.5*s,H-6*s); ctx2.lineTo(i*3.5*s,H+22*s);
        ctx2.lineWidth=3*s; ctx2.strokeStyle=hc; ctx2.lineCap="round"; ctx2.stroke(); }
      break;
    case "fulani":
      ctx2.beginPath(); ctx2.ellipse(0,H-4*s,10*s,7*s,0,Math.PI,0); ctx2.fill();
      for(let i=-2;i<=2;i++){ ctx2.beginPath();
        ctx2.moveTo(i*3.5*s,H+6*s); ctx2.lineTo(i*3.5*s,H+20*s);
        ctx2.lineWidth=2.5*s; ctx2.strokeStyle=hc; ctx2.stroke(); }
      // beads
      ctx2.fillStyle="#ffd166";
      for(let i=-2;i<=2;i++) ctx2.beginPath(), ctx2.arc(i*3.5*s,H+8*s,1.8*s,0,7), ctx2.fill();
      break;
    case "jayda":
      for(let i=-3;i<=3;i++){ ctx2.beginPath();
        ctx2.moveTo(i*3.5*s,H-6*s);
        ctx2.quadraticCurveTo(i*4.5*s,H+16*s,i*3.5*s+(i%2?3:-3)*s,H+34*s);
        ctx2.lineWidth=4*s; ctx2.strokeStyle=hc; ctx2.lineCap="round"; ctx2.stroke(); }
      break;
    case "knotless":
    default:
      for(let i=-3;i<=3;i++){ ctx2.beginPath();
        ctx2.moveTo(i*3.2*s,H-6*s);
        ctx2.quadraticCurveTo(i*4.2*s,H+14*s,i*3.2*s+(i%2?2:-2)*s,H+30*s);
        ctx2.lineWidth=3*s; ctx2.strokeStyle=hc; ctx2.lineCap="round"; ctx2.stroke(); }
      break;
  }
}

/* ---------------- Lighting ---------------- */
function lightTint(){
  // returns {color,alpha} overlay based on hour
  const h = STATE.hour + STATE.minute/60;
  let tint="rgba(255,200,120,0)", alpha=0;
  if(h<6){ tint="rgba(20,20,60,"; alpha=0.55; }
  else if(h<8){ tint="rgba(255,150,90,"; alpha=0.18; }
  else if(h<17){ tint="rgba(255,255,255,"; alpha=0; }
  else if(h<19){ tint="rgba(255,140,80,"; alpha=0.22; }
  else if(h<21){ tint="rgba(80,60,160,"; alpha=0.35; }
  else { tint="rgba(20,20,60,"; alpha=0.55; }
  return {tint,alpha};
}

/* ---------------- Main render ---------------- */
let lastT=0;
function render(t){
  const dt = Math.min(40, t-lastT); lastT=t;
  ctx.clearRect(0,0,W,H);

  // draw tiles (sorted back-to-front)
  for(let ty=0; ty<MAP.length; ty++){
    for(let tx=0; tx<MAP[0].length; tx++){
      const type = MAP[ty][tx];
      const {x,y} = iso(tx,ty);
      if(type===0) drawGrassTile(x,y,tx,ty);
      else if(type===1) drawRoadTile(x,y,tx,ty);
      else if(type===2) drawSidewalkTile(x,y,tx,ty);
      else if(type===3) drawConcreteTile(x,y,tx,ty);
      else if(type===4) drawWoodTile(x,y,tx,ty);
      else if(type===5) drawWaterTile(x,y,tx,ty,t);
      else if(type===6) drawDirtTile(x,y,tx,ty);
      else if(type===7) drawWallTile(x,y,tx,ty);
    }
  }

  // location labels
  ctx.font="600 11px system-ui";
  for(const loc of LOCATIONS){
    const {x,y} = iso(loc.tx,loc.ty);
    ctx.fillStyle="rgba(42,27,61,.85)";
    const w=ctx.measureText(loc.name).width+12;
    ctx.beginPath(); ctx.roundRect(x-w/2,y-TILE_H/2-24,w,18,9); ctx.fill();
    ctx.fillStyle="#f3e8ff"; ctx.textAlign="center";
    ctx.fillText(loc.name,x,y-TILE_H/2-11);
  }

  // movement
  if(STATE.target){
    const cur = STATE.pos;
    const dx = STATE.target.x-cur.x, dy = STATE.target.y-cur.y;
    const dist = Math.hypot(dx,dy);
    if(dist>0.08){
      const speed = 0.06; // tiles per frame-ish
      const step = Math.min(dist, speed*dt/16);
      cur.x += dx/dist*step; cur.y += dy/dist*step;
      STATE.animT += dt*0.01;
    } else { STATE.pos.x=STATE.target.x; STATE.pos.y=STATE.target.y; STATE.target=null; }
  }

  // draw player
  const {x:px,y:py} = iso(STATE.pos.x,STATE.pos.y);
  const bob = STATE.target?Math.sin(STATE.animT*2)*2:0;
  drawCharacter(STATE.player, px, py+bob, 1.0, ctx, t);

  // lighting overlay
  const {tint,alpha} = lightTint();
  if(alpha>0){ ctx.fillStyle=tint+alpha+")"; ctx.fillRect(0,0,W,H); }

  // night lamp glow
  const h=STATE.hour+STATE.minute/60;
  if(h>=19||h<6){
    for(const loc of LOCATIONS){
      const {x,y}=iso(loc.tx,loc.ty);
      const g=ctx.createRadialGradient(x,y,0,x,y,90);
      g.addColorStop(0,"rgba(255,200,120,.35)"); g.addColorStop(1,"rgba(255,200,120,0)");
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,90,0,7); ctx.fill();
    }
  }

  requestAnimationFrame(render);
}

/* ---------------- Needs & time simulation ---------------- */
setInterval(()=>{
  if($("game").classList.contains("active") && !STATE.dialogOpen){
    STATE.minute += 5;
    if(STATE.minute>=60){ STATE.minute=0; STATE.hour++; }
    if(STATE.hour>=24){ STATE.hour=0; STATE.day++; }
    const rate=0.35;
    STATE.needs.hunger = clamp(STATE.needs.hunger - rate*0.9, 0, 100);
    STATE.needs.energy = clamp(STATE.needs.energy - rate*0.7, 0, 100);
    STATE.needs.social = clamp(STATE.needs.social - rate*0.6, 0, 100);
    STATE.needs.fun    = clamp(STATE.needs.fun - rate*0.8, 0, 100);
    STATE.needs.hygiene= clamp(STATE.needs.hygiene - rate*0.5, 0, 100);
    updateHUD();
  }
}, 1000);

/* ---------------- HUD ---------------- */
function updateHUD(){
  $("hud-money").textContent = "$"+STATE.money;
  $("hud-heat").textContent = "Heat "+STATE.heat;
  $("hud-rep").textContent = "Rep "+STATE.rep;
  const ampm = STATE.hour<12?"AM":"PM";
  let hh = STATE.hour%12; if(hh===0) hh=12;
  $("hud-time").textContent = `Day ${STATE.day} · ${hh}:${String(STATE.minute).padStart(2,"0")} ${ampm}`;
  const labels={hunger:"🍔 Hunger",energy:"⚡ Energy",social:"💬 Social",fun:"✨ Fun",hygiene:"🚿 Hygiene"};
  const colors={hunger:"#ff9e5e",energy:"#ffd166",social:"#5ec8e8",fun:"#c77dff",hygiene:"#7bd88f"};
  const box=$("hud-needs"); box.innerHTML="";
  for(const k in STATE.needs){
    const v=Math.round(STATE.needs[k]);
    const d=document.createElement("div"); d.className="need";
    d.innerHTML=`<span>${labels[k]}</span><div class="bar"><div class="fill" style="width:${v}%;background:${colors[k]}"></div></div>`;
    box.appendChild(d);
  }
}

/* ---------------- Click to move / interact ---------------- */
view.addEventListener("click", e=>{
  if(STATE.dialogOpen) return;
  const rect=view.getBoundingClientRect();
  const sx=e.clientX-rect.left, sy=e.clientY-rect.top;
  const {tx,ty}=screenToTile(sx,sy);
  if(isWalkable(tx,ty)){
    // check location proximity
    let hit=null;
    for(const loc of LOCATIONS){
      if(Math.abs(loc.tx-tx)<=1 && Math.abs(loc.ty-ty)<=1){ hit=loc; break; }
    }
    if(hit){
      // move toward then interact
      STATE.target={x:hit.tx+0.5,y:hit.ty+0.5};
      setTimeout(()=>{ if(Math.hypot(STATE.pos.x-(hit.tx+0.5),STATE.pos.y-(hit.ty+0.5))<0.6) doLocation(hit); }, 700);
    } else {
      STATE.target={x:tx+0.5,y:ty+0.5};
    }
  }
});

/* ---------------- Locations / actions ---------------- */
function doLocation(loc){
  if(loc.action==="home"){
    openDialog("Home Sweet Home","Your place. A little messy, a lot yours.",
      [ {label:"Sleep until morning", fn:()=>{ STATE.hour=8; STATE.minute=0; STATE.day++; STATE.needs.energy=100; STATE.needs.hygiene=clamp(STATE.needs.hygiene+30,0,100); toast("You slept well."); }},
        {label:"Shower", fn:()=>{ STATE.needs.hygiene=100; toast("Fresh and clean."); }},
        {label:"Eat something", fn:()=>{ if(STATE.money>=8){STATE.money-=8; STATE.needs.hunger=clamp(STATE.needs.hunger+45,0,100); toast("Got a plate. -$8");} else toast("No cash for food."); }},
        {label:"Leave", fn:()=>{}} ]);
  } else if(loc.action==="hustle"){
    openDialog("The Corner","A few ways to make some paper.",
      [ {label:"Run a corner shift", fn:()=>hustle()},
        {label:"Just hang out", fn:()=>{ STATE.needs.social=clamp(STATE.needs.social+15,0,100); toast("Caught up with the block."); }},
        {label:"Leave", fn:()=>{}} ]);
  } else if(loc.action==="shop"){
    openDialog("Corner Store","Snacks, drinks, and not much else.",
      [ {label:"Grab a snack ($5)", fn:()=>{ if(STATE.money>=5){STATE.money-=5;STATE.needs.hunger=clamp(STATE.needs.hunger+25,0,100);toast("Snack acquired.");} else toast("Can't afford it."); }},
        {label:"Buy a drink ($3)", fn:()=>{ if(STATE.money>=3){STATE.money-=3;STATE.needs.energy=clamp(STATE.needs.energy+15,0,100);toast("Refreshed.");} else toast("Can't afford it."); }},
        {label:"Leave", fn:()=>{}} ]);
  } else if(loc.action==="social"){
    openDialog("The Park","People out here living.",
      [ {label:"Link with a friend", fn:()=>{ STATE.needs.social=clamp(STATE.needs.social+25,0,100); STATE.needs.fun=clamp(STATE.needs.fun+20,0,100); toast("Good vibes."); }},
        {label:"Sit and reflect", fn:()=>{ STATE.needs.fun=clamp(STATE.needs.fun+10,0,100); toast("Cleared your head."); }},
        {label:"Leave", fn:()=>{}} ]);
  }
}
function hustle(){
  const success = Math.random() > 0.35;
  if(success){
    const pay = 15 + Math.floor(Math.random()*25);
    STATE.money += pay;
    STATE.rep += 1;
    STATE.heat += Math.random()>0.7?1:0;
    STATE.needs.energy=clamp(STATE.needs.energy-12,0,100);
    toast(`Shift done. +$${pay}`);
  } else {
    STATE.heat += 1;
    STATE.needs.energy=clamp(STATE.needs.energy-10,0,100);
    toast("Rough shift. The corner noticed.");
  }
  updateHUD();
}

/* ---------------- Dialog system ---------------- */
function openDialog(title, body, choices){
  STATE.dialogOpen=true;
  $("d-title").textContent=title;
  $("d-body").textContent=body;
  const box=$("d-choices"); box.innerHTML="";
  choices.forEach(ch=>{
    const b=document.createElement("button"); b.className="choice"; b.textContent=ch.label;
    b.onclick=()=>{ closeDialog(); ch.fn(); updateHUD(); };
    box.appendChild(b);
  });
  $("dialog").classList.remove("hidden");
}
function closeDialog(){ STATE.dialogOpen=false; $("dialog").classList.add("hidden"); }

/* ---------------- Toast ---------------- */
let toastTimer;
function toast(msg){
  const t=$("toast"); t.textContent=msg; t.classList.remove("hidden");
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.classList.add("hidden"), 2200);
}

/* ---------------- Creator UI ---------------- */
function buildSwatches(container, list, current, onPick){
  container.innerHTML="";
  list.forEach(col=>{
    const d=document.createElement("div"); d.className="swatch"+(col===current?" sel":"");
    d.style.background=col; d.onclick=()=>{ onPick(col); buildSwatches(container,list,col,onPick); drawPreview(); };
    container.appendChild(d);
  });
}
function fillSelect(sel, arr, cur, valKey){
  sel.innerHTML="";
  arr.forEach(item=>{
    const o=document.createElement("option");
    if(typeof item==="string"){ o.value=item; o.textContent=item; }
    else { o.value=item.id; o.textContent=item.name; }
    if(o.value===cur) o.selected=true;
    sel.appendChild(o);
  });
}
function drawPreview(){
  pctx.clearRect(0,0,preview.width,preview.height);
  // soft bg
  pctx.fillStyle="rgba(199,125,255,.08)"; pctx.fillRect(0,0,preview.width,preview.height);
  drawCharacter(CHAR, preview.width/2, preview.height-40, 1.6, pctx, performance.now());
}
function initCreator(){
  fillSelect($("c-hair"), HAIR_STYLES, CHAR.hair);
  fillSelect($("c-top"), TOPS.map(t=>({id:t,name:t[0].toUpperCase()+t.slice(1)})), CHAR.top);
  fillSelect($("c-bottom"), BOTTOMS.map(t=>({id:t,name:t[0].toUpperCase()+t.slice(1)})), CHAR.bottom);
  fillSelect($("c-shoes"), SHOES.map(t=>({id:t,name:t[0].toUpperCase()+t.slice(1)})), CHAR.shoes);
  buildSwatches($("skins"), SKINS, CHAR.skin, v=>CHAR.skin=v);
  buildSwatches($("haircolors"), HAIRCOLORS, CHAR.hairColor, v=>CHAR.hairColor=v);
  buildSwatches($("topcolors"), TOPCOLORS, CHAR.topColor, v=>CHAR.topColor=v);

  $("c-name").oninput=e=>{CHAR.name=e.target.value;};
  $("c-gender").onchange=e=>{CHAR.gender=e.target.value;};
  $("c-pronouns").onchange=e=>{CHAR.pronouns=e.target.value;};
  $("c-trait").onchange=e=>{CHAR.trait=e.target.value;};
  $("c-hair").onchange=e=>{CHAR.hair=e.target.value; drawPreview();};
  $("c-top").onchange=e=>{CHAR.top=e.target.value; drawPreview();};
  $("c-bottom").onchange=e=>{CHAR.bottom=e.target.value; drawPreview();};
  $("c-shoes").onchange=e=>{CHAR.shoes=e.target.value; drawPreview();};

  drawPreview();
  const anim=()=>{ drawPreview(); requestAnimationFrame(anim); };
  anim();
}
$("c-start").onclick=()=>{
  STATE.player=CHAR;
  $("creator").classList.remove("active");
  $("game").classList.add("active");
  resize(); updateHUD();
  requestAnimationFrame(render);
};

initCreator();

/* ---------------- Phone ---------------- */
$("open-phone").onclick=()=>{
  if(STATE.dialogOpen) return;
  openDialog("Phone","What's the move?",
    [ {label:"Check the block (rep + heat)", fn:()=>{ toast(`Rep ${STATE.rep} · Heat ${STATE.heat}`); }},
      {label:"Look for a lick (mission)", fn:()=>{
        openDialog("A Favor","Your cousin needs a hand. Quick money, some risk.",
          [ {label:"Take the job", fn:()=>{ const ok=Math.random()>0.4; if(ok){const p=40+Math.floor(Math.random()*40); STATE.money+=p; STATE.rep+=2; STATE.heat+=1; toast(`Job done. +$${p}`);} else { STATE.heat+=2; toast("It went sideways. Heat up."); } updateHUD(); }},
            {label:"Not tonight", fn:()=>{}} ]);
      }},
      {label:"Close", fn:()=>{}} ]);
};
