/* ================= Cocoa Butter — Bluebell Community Hub v15 (final) =================
   v15:
   - Lina's mixer post rewritten (voice)
   - Campusgram restored + 6 NEW posts with new clues
   - "Out of Order" appears once all 4 pages have been opened (no order req)
   - Typewriter only on Full Transcript + Last Entry (Courier)
   - 1953 appears in the incident report header (for OCT decode payoff)
   - Yaz's colorist post now has a reply box → she responds with a code
   - Hidden "CONTACT" ending (alien speaks to the user) after all data unlocked
   - SIX accepts "6" via alias
   - 4 new clues plant "Black people = descendants of extraterrestrial lineage"
   - Final page reframed as the dramatic reveal (not a recap)
   - 6SWABBED easier to find (report shows "swabbed: 6" clearly; hint added)
   - GLOW-UP-10 removed (wellness page is click-only, optional)
   ========================================================================== */
const $ = id => document.getElementById(id);

const CHAR = { name:"Jordan", pronouns:"she/her", hometown:"South Side, Chicago", major:"Anthropology", photo:null };
function show(id){ document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active")); $(id).classList.add("active"); }

const SAVE_KEY="cocoa_butter_player_v15";
const PROG_KEY="cocoa_butter_progress_v15";
function savePlayer(){ try{ localStorage.setItem(SAVE_KEY, JSON.stringify(CHAR)); }catch(e){} }
function loadPlayer(){ try{ const raw=localStorage.getItem(SAVE_KEY); if(raw) Object.assign(CHAR, JSON.parse(raw)); }catch(e){} }
function blankProg(){ return { unlocked:{}, visited:{}, newsSeen:false, missingRevealed:false, ending:null, archiveDecoded:false, yazReplied:false, contactUnlocked:false,
  flags:{warnedCJ:false,toldYaz:false,keptRecord:null,signedForm:null} }; }
function saveProg(){ try{ localStorage.setItem(PROG_KEY, JSON.stringify(PROG)); }catch(e){} }
function loadProgRaw(key){ try{ const raw=localStorage.getItem(key); if(raw) return JSON.parse(raw); }catch(e){} return null; }

const REQUIRED_FOR_FINAL=["notes","recording","collection","archive","interview","alienaudio"];
function isUnlocked(id){ return !!PROG.unlocked[id]; }
function markUnlocked(id){ PROG.unlocked[id]=true; saveProg(); }
const UNLOCK_LABELS={notes:"Field Notes — attachment (LOUD-AND-WRONG)",recording:"The Recording (6SWABBED)",collection:"Collection log (SIX)",archive:"Archive 1953",interview:"The Interview (CONTROLGROUP)",alienaudio:"The 4D-Frequency (ORIGIN)"};
function missingForFinal(){ return REQUIRED_FOR_FINAL.filter(id=>!isUnlocked(id)); }
function incidentAvailable(){ return isUnlocked("collection"); }

function isSaneProg(p){ if(!p || typeof p!=="object") return false; if(!p.unlocked || typeof p.unlocked!=="object") return false;
  const u=Object.keys(p.unlocked).length; if(p.ending && u<3) return false;
  if(p.unlocked.reveal && REQUIRED_FOR_FINAL.some(id=>!p.unlocked[id])) return false;
  return true; }
function migrateProg(){
  const old=["cocoa_butter_progress_v14","cocoa_butter_progress_v13","cocoa_butter_progress_v12","cocoa_butter_progress_v11","cocoa_butter_progress_v10"];
  for(const k of old){ const p=loadProgRaw(k);
    if(p && isSaneProg(p)){
      // convert old visited[] array → new visited{} map
      const visited={}; if(Array.isArray(p.visited)) p.visited.forEach(v=>visited[v]=true); else if(p.visited) Object.assign(visited,p.visited);
      const np = Object.assign(blankProg(), p, {visited, flags:Object.assign(blankProg().flags, p.flags||{})});
      try{ localStorage.setItem(PROG_KEY, JSON.stringify(np)); }catch(e){}
      return np;
    } }
  return blankProg();
}
function migratePlayer(){
  const oldP=["cocoa_butter_player_v14","cocoa_butter_player_v13","cocoa_butter_player_v12","cocoa_butter_player_v11","cocoa_butter_player_v10"];
  for(const k of oldP){ const p=loadProgRaw(k); if(p && typeof p==="object" && p.name){ try{ localStorage.setItem(SAVE_KEY, JSON.stringify(p)); }catch(e){} return p; } }
  return null;
}
let PROG = (()=>{ const c=loadProgRaw(PROG_KEY); if(c && isSaneProg(c)){
    const visited={}; if(Array.isArray(c.visited)) c.visited.forEach(v=>visited[v]=true); else if(c.visited) Object.assign(visited,c.visited);
    return Object.assign(blankProg(), c, {visited, flags:Object.assign(blankProg().flags, c.flags||{})});
  } try{ localStorage.removeItem(PROG_KEY); }catch(e){} return migrateProg(); })();
const mp=migratePlayer(); if(mp) Object.assign(CHAR, mp); loadPlayer();

function resetProgress(){
  try{ localStorage.removeItem(PROG_KEY); for(const k of ["cocoa_butter_progress_v14","cocoa_butter_progress_v13","cocoa_butter_progress_v12","cocoa_butter_progress_v11","cocoa_butter_progress_v10"]) localStorage.removeItem(k); }catch(e){}
  PROG=blankProg(); buildDesk(); buildSafetyRail(); buildCgramRail(); show("hub");
  Sound.blip(440,0.06,"sine"); alert("Progress reset. Your student ID is kept. Codes will need to be re-entered.");
}
function fullReset(){
  try{ localStorage.removeItem(SAVE_KEY); localStorage.removeItem(PROG_KEY);
    for(const k of ["cocoa_butter_progress_v14","cocoa_butter_progress_v13","cocoa_butter_progress_v12","cocoa_butter_progress_v11","cocoa_butter_progress_v10",
                    "cocoa_butter_player_v14","cocoa_butter_player_v13","cocoa_butter_player_v12","cocoa_butter_player_v11","cocoa_butter_player_v10"]) localStorage.removeItem(k);
  }catch(e){} location.reload();
}

/* ---------- SOUND ---------- */
const Sound = {
  ctx:null, on:true, ambient:null, drone:null,
  init(){ if(this.ctx) return; try{ const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return; this.ctx=new AC(); this.on=(localStorage.getItem("cb_sound")||"on")!=="off"; }catch(e){ this.ctx=null; } },
  resume(){ if(this.ctx && this.ctx.state==="suspended") this.ctx.resume(); },
  blip(freq=520, dur=0.05, type="sine", vol=0.05){ if(!this.ctx||!this.on) return; this.resume(); const o=this.ctx.createOscillator(), g=this.ctx.createGain(); o.type=type; o.frequency.value=freq; g.gain.value=vol; g.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime+dur); o.connect(g); g.connect(this.ctx.destination); o.start(); o.stop(this.ctx.currentTime+dur); },
  startAmbient(){ if(!this.ctx||!this.on||this.ambient) return; this.resume(); const o1=this.ctx.createOscillator(), o2=this.ctx.createOscillator(), g=this.ctx.createGain(); o1.type="sine"; o1.frequency.value=110; o2.type="sine"; o2.frequency.value=165; g.gain.value=0.018; o1.connect(g); o2.connect(g); g.connect(this.ctx.destination); o1.start(); o2.start(); this.ambient={o1,o2,g}; },
  stopAmbient(){ if(!this.ambient) return; try{ this.ambient.o1.stop(); this.ambient.o2.stop(); }catch(e){} this.ambient=null; },
  staticBurst(dur=0.4, vol=0.06){ if(!this.ctx||!this.on) return; this.resume(); const len=Math.floor(this.ctx.sampleRate*dur), buf=this.ctx.createBuffer(1,len,this.ctx.sampleRate), d=buf.getChannelData(0); for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*vol; const src=this.ctx.createBufferSource(); src.buffer=buf; const g=this.ctx.createGain(); g.gain.value=1; src.connect(g); g.connect(this.ctx.destination); src.start(); },
  startDrone(){ if(!this.ctx||!this.on||this.drone) return; this.resume(); const o1=this.ctx.createOscillator(), o2=this.ctx.createOscillator(), g=this.ctx.createGain(); o1.type="sawtooth"; o1.frequency.value=55; o2.type="sine"; o2.frequency.value=58; g.gain.value=0.035; o1.connect(g); o2.connect(g); g.connect(this.ctx.destination); o1.start(); o2.start(); this.drone={o1,o2,g}; },
  stopDrone(){ if(!this.drone) return; try{ this.drone.o1.stop(); this.drone.o2.stop(); }catch(e){} this.drone=null; },
  freq4D(){ if(!this.ctx||!this.on) return; this.resume(); const freqs=[523.25,659.25,783.99,1046.5,1318.5,1567.98,1975.5,2637]; const g=this.ctx.createGain(); g.gain.value=0.045; g.connect(this.ctx.destination); freqs.forEach((f,i)=>{ const o=this.ctx.createOscillator(); o.type=i%2?"sine":"triangle"; o.frequency.value=f*(1+(Math.random()*0.004-0.002)); const og=this.ctx.createGain(); og.gain.value=1/freqs.length; const lfo=this.ctx.createOscillator(), lg=this.ctx.createGain(); lfo.frequency.value=3+Math.random()*4; lg.gain.value=2+Math.random()*3; lfo.connect(lg); lg.connect(o.frequency); o.connect(og); og.connect(g); o.start(); lfo.start(); const stopAt=this.ctx.currentTime+4.2; o.stop(stopAt); lfo.stop(stopAt); }); setTimeout(()=>{ try{ g.disconnect(); }catch(e){} }, 4400); },
  playFlip(){ if(!this.ctx||!this.on) return; this.resume(); const len=Math.floor(this.ctx.sampleRate*0.12); const buf=this.ctx.createBuffer(1,len,this.ctx.sampleRate); const d=buf.getChannelData(0); for(let i=0;i<len;i++){ const t=i/len; d[i]=(Math.random()*2-1)*(1-t)*0.08; } const src=this.ctx.createBufferSource(); src.buffer=buf; const f=this.ctx.createBiquadFilter(); f.type="bandpass"; f.frequency.value=1400+Math.random()*600; const g=this.ctx.createGain(); g.gain.value=1; src.connect(f); f.connect(g); g.connect(this.ctx.destination); src.start(); },
  tick(){ if(!this.ctx||!this.on) return; this.resume(); this.blip(1000+Math.random()*400, 0.012, "square", 0.012); }
};
$("link-audio").onclick=(e)=>{ e.preventDefault(); Sound.init(); Sound.on=!Sound.on; localStorage.setItem("cb_sound", Sound.on?"on":"off"); $("link-audio").textContent=Sound.on?"🔊 Sound: ON":"🔇 Sound: OFF"; if(Sound.on){ Sound.resume(); Sound.startAmbient(); Sound.blip(660,0.06); } else { Sound.stopAmbient(); Sound.stopDrone(); } };

/* ---------- track visits: just a set of page IDs opened ---------- */
function trackVisit(id){
  if(!PROG.visited) PROG.visited={};
  PROG.visited[id]=true;
  saveProg();
}
function haveVisited(ids){ return ids.every(id=>PROG.visited && PROG.visited[id]); }

$("f-name").value=CHAR.name; $("f-pronouns").value=CHAR.pronouns; $("f-hometown").value=CHAR.hometown; $("f-major").value=CHAR.major;
function updateIdCard(){ const name=($("f-name").value||"Jordan").trim()||"Jordan"; $("id-name").textContent=name; $("id-line").textContent=$("f-major").value; $("id-line2").textContent=$("f-hometown").value; $("id-monogram").textContent=name[0].toUpperCase(); }
["f-name","f-pronouns","f-hometown","f-major"].forEach(id=>{ $(id).addEventListener("input", updateIdCard); $(id).addEventListener("change", updateIdCard); });
$("f-photo").addEventListener("change", e=>{ const file=e.target.files && e.target.files[0]; if(!file) return; const reader=new FileReader(); reader.onload=()=>{ CHAR.photo=reader.result; const img=$("id-img"); img.src=CHAR.photo; img.style.display="block"; $("id-monogram").style.display="none"; }; reader.readAsDataURL(file); });
$("f-go").onclick=()=>{ CHAR.name=($("f-name").value||"Jordan").trim()||"Jordan"; CHAR.pronouns=$("f-pronouns").value; CHAR.hometown=$("f-hometown").value; CHAR.major=$("f-major").value; savePlayer(); Sound.init(); Sound.startAmbient(); enterHub(); };

/* ---------- Hub ---------- */
function enterHub(){
  show("hub"); Sound.init(); if(Sound.on) Sound.startAmbient();
  $("hub-hello").textContent="Welcome, "+CHAR.name; $("hub-meta").textContent=CHAR.major+" · "+CHAR.hometown;
  const av=$("hub-avatar"); if(CHAR.photo){ av.textContent=""; av.style.backgroundImage=`url(${CHAR.photo})`; } else { av.style.backgroundImage="none"; av.textContent=CHAR.name[0].toUpperCase(); }
  buildDesk(); buildSafetyRail(); buildCgramRail(); wireFooterReset();
}
function wireFooterReset(){
  const foot=document.querySelector(".hub-foot .foot-links"); if(!foot || foot.querySelector("#link-reset")) return;
  const sep1=document.createTextNode(" · "); const a=document.createElement("a"); a.id="link-reset"; a.href="#"; a.textContent="Reset progress";
  a.onclick=(e)=>{ e.preventDefault(); if(confirm("Reset unlock progress? Your student ID is kept.")) resetProgress(); };
  const sep2=document.createTextNode(" · "); const b=document.createElement("a"); b.id="link-startover"; b.href="#"; b.textContent="Start over";
  b.onclick=(e)=>{ e.preventDefault(); if(confirm("Erase everything and start from a new ID?")) fullReset(); };
  foot.appendChild(sep1); foot.appendChild(a); foot.appendChild(sep2); foot.appendChild(b);
}

const BASE_HUBS=[
  {id:"notes",icon:"📓",title:"Field Notes",desc:"Soleil's research log. Start here.",corner:"📎"},
  {id:"deals",icon:"💸",title:"Deals",desc:"Jon-Jon's not-to-be-missed offers.",corner:"🔥"},
  {id:"luminous",icon:"✨",title:"Luminous",desc:"Yaz's beauty page.",corner:"📸"},
  {id:"bop",icon:"🎉",title:"Your Campus Bop",desc:"Lina's party calendar. Zero responsibility.",corner:"🥂"},
  {id:"southside",icon:"👟",title:"South Side Fit Check",desc:"Marcus. Trust the fit.",corner:"🧢"},
  {id:"hairdiary",icon:"💇🏾",title:"Hair Diary",desc:"Jasira's leave-out survival guide.",corner:"🔥"},
  {id:"cj",icon:"🧢",title:"CJ",desc:"South Side. Knows the block.",corner:"👀"},
  {id:"darnell",icon:"👟",title:"Darnell",desc:"CJ's right hand. Quiet. Watches.",corner:"👀"},
  {id:"pat",icon:"🌱",title:"Pat",desc:"Holds space. For everything.",corner:"🕯️"},
  {id:"recording",icon:"🎙️",title:"The Recording",desc:"Soleil's audio file. Locked.",corner:"🔒"}
];
function buildDesk(){
  const d=$("hub-desk"); d.innerHTML="";
  let list=BASE_HUBS.slice();
  if(incidentAvailable())       list.push({id:"incident-folder",icon:"🚨",title:"Incident Report",desc:"The report. The black bars.",corner:"⚠️",weird:true});
  if(isUnlocked("recording"))  list.push({id:"nowhere",icon:"❓",title:"???",desc:"This folder shouldn't be here.",corner:"👁️",weird:true});
  if(isUnlocked("archive"))    list.push({id:"archive",icon:"🗄️",title:"Archive 1953",desc:"Declassified memo.",corner:"🔐",archive:true});
  /* Out of Order appears once the four key pages have ALL been visited (no order req) */
  if(haveVisited(["notes","luminous","cj","incident"])) list.push({id:"order",icon:"🔀",title:"Out of Order",desc:"A page that shouldn't load.",corner:"⚠️",weird:true});
  if(isUnlocked("interview"))  list.push({id:"interview",icon:"👽",title:"The Interview",desc:"Soleil's interview with the girl.",corner:"🎙️",weird:true});
  if(isUnlocked("alienaudio")) list.push({id:"alienaudio-folder",icon:"📡",title:"The 4D-Frequency",desc:"The recording of the signal.",corner:"🔊",weird:true});
  if(isUnlocked("lastentry"))  list.push({id:"lastentry",icon:"🕯️",title:"Last Entry",desc:"Soleil's personal archive.",corner:"💔",weird:true});
  list.forEach(h=>{
    const el=document.createElement("div"); el.className="folder"+(h.weird?" weird":"")+(h.archive?" archive":"");
    el.innerHTML=`<div class="folder-tab"><span class="ic">${h.icon}</span>${h.title}</div>
      <div class="folder-body"><div class="ttl">${h.title}</div><div class="dsc">${h.desc}</div></div>
      <span class="corner">${h.corner}</span>`;
    el.onclick=()=>{ Sound.playFlip(); Sound.blip(600,0.04); openPage(h.id); };
    d.appendChild(el);
  });
}

/* ============ SAFETY / NEWS ============ */
function getSafetyList(){
  const list=[];
  if(PROG.missingRevealed){ list.push({urgent:true,title:"Six students reported missing",when:"4:02 AM",desc:"Six first-year students connected to the mixer incident have been reported missing. No names released. The Office of Student Wellness says it is \"supporting the families.\"",id:"missing"}); }
  if(incidentAvailable()){ list.push({urgent:true,title:"Incident at freshman mixer",when:"11:31 PM",desc:"Altercation at the Student Union. Several students detained and released. Investigation ongoing.",id:"incident"}); }
  else { list.push({title:"Incident at freshman mixer — report pending",when:"11:31 PM",desc:"An incident occurred at the mixer. The full report isn't available yet. Check back later.",id:"pending"}); }
  list.push(
    {title:"Welcome, class of 2030",when:"Move-In Day · 7:00 AM",desc:"Welcome to Bluebell. Orientation packets are at the Student Union. Please read the Student Code of Conduct."},
    {title:"Orientation reminder",when:"Move-In Day · 10:00 AM",desc:"Welcome ceremony at 2 PM, Main Quad. Attendance required for all new students."},
    {title:"Power outage — south campus",when:"Move-In Day · 3:45 PM",desc:"A brief outage hit the south residence halls. Power is back. Nothing else to report."},
    {title:"Lost and found: flat iron",when:"Move-In Day · 9:05 PM",desc:"A flat iron was turned in to the front desk. Owner can claim it at Campus Safety. Bring your student ID."}
  );
  return list;
}
function buildSafetyRail(){
  const r=$("rail-safety"); r.innerHTML="";
  getSafetyList().slice(0,4).forEach(item=>{
    const d=document.createElement("div"); d.className="rail-item"+(item.urgent?" urgent":"");
    d.innerHTML=`<div class="ri-when">${item.when}</div><div class="ri-title">${item.title}</div><div class="ri-desc">${item.desc}</div>`;
    d.onclick=()=>{ Sound.blip(500,0.04); if(item.id==="incident") openIncident(); else if(item.id==="missing") openMissing(); else openSafety(); };
    r.appendChild(d);
  });
}
$("btn-safety").onclick=()=>openSafety();

/* ============ CAMPUSGRAM (restored + 6 new posts) ============ */
const CGRAM = [
  {who:"Yaz",handle:"@LighskinnedYaz",loc:"Bluebell University",when:"Move-In Day",photo:"photos/yaz1.jpg",emoji:"✨",bg:"linear-gradient(160deg,#ff7ac6,#7b2ff7)",
   cap:`<b>@LighskinnedYaz</b> good morning my luminous angels. move in day. we are not arriving crusty or crunchy. 💜`,likes:"1,204",comments:"86",
   cmts:[{who:"Yaz",when:"1m",body:"also my room is smaller than i thought so if my roommate sees this… sorry in advance 💜"},
         {who:"Lina",when:"1m",body:"girl you took the whole desk"},
         {who:"Pat",when:"1m",body:"as a white ally i just want to say your skin is so luminous!! routine pls"},{laugh:"😂😂😂"}]},
  {who:"Lina",handle:"@the_mixer",loc:"Bluebell University",when:"Move-In Day",photo:"photos/lina1.jpg",emoji:"🥂",bg:"linear-gradient(160deg,#c77dff,#4a1d8a)",
   cap:`<b>@the_mixer</b> freshman mixer tonight. if you know you know. 💅`,likes:"342",comments:"28",
   cmts:[{who:"Jon-Jon",when:"1m",body:"i got wristbands if you need one"},{who:"Emmanuel",when:"1m",body:"shorty you know i got you"},{who:"Yaz",when:"1m",body:"who's going"}]},
  {who:"Jon-Jon",handle:"@jonjon_deals",loc:"The Library (allegedly)",when:"Move-In Day",photo:"photos/jonjon1.jpg",emoji:"💸",bg:"linear-gradient(160deg,#ffd166,#7b2ff7)",
   cap:`<b>@jonjon_deals</b> wristbands. beyoncé tickets. all legit. all final. no refunds.`,likes:"77",comments:"14",
   cmts:[{who:"Marcus",when:"1m",body:"bro those are not beyoncé tickets"},
         {who:"Jon-Jon",when:"1m",body:"they're beyoncé tickets if you believe hard enough"},{laugh:"😭😭😭"},{laugh:"lmaooo"},
         {who:"CJ",when:"1m",body:"lmaooo"}]},
  {who:"Jasira",handle:"@hairdiary",loc:"Dorm",when:"Move-In Day",photo:"photos/jasira1.jpg",emoji:"💇🏾",bg:"linear-gradient(160deg,#ff7ac6,#ffd166)",
   cap:`<b>@hairdiary</b> day one and the leave-out is already fighting for its life. also where is my flat iron.`,likes:"58",comments:"9",
   cmts:[{who:"Yaz",when:"1m",body:"left it in the car? we've all been there"},
         {who:"Lina",when:"1m",body:"just use mine"},
         {who:"Jasira",when:"1m",body:"i will be taking you up on that"}]},
  {who:"Soleil",handle:"@fieldnotes",loc:"Dorm base",when:"Move-In Day",photo:"photos/soleil1.jpg",emoji:"📓",bg:"linear-gradient(160deg,#4a1d8a,#1a0b2e)",
   cap:`<b>@fieldnotes</b> field note 001. arrived. observing. please don't perceive me.`,likes:"23",comments:"4",
   cmts:[{who:"Jon-Jon",when:"1m",body:"why are you recording the whole campus"},
         {who:"Soleil",when:"1m",body:"for science"},
         {who:"Pat",when:"1m",body:"this is giving very anthropology. love that for you"}]},
  {who:"Marcus",handle:"@southsidefitcheck",loc:"South Side (allegedly)",when:"Move-In Day",photo:"photos/marcus1.jpg",emoji:"🧢",bg:"linear-gradient(160deg,#5ec8e8,#2a1250)",
   cap:`<b>@southsidefitcheck</b> fit check. had to treat myself for making it this far.`,likes:"190",comments:"31",
   cmts:[{who:"CJ",when:"1m",body:"that's what's up"},{who:"Darnell",when:"1m",body:"bag is hard ngl"},{who:"Lina",when:"1m",body:"where you really from though"}]},
  {who:"Pat",handle:"@pat_holds_space",loc:"The Quad",when:"Move-In Day",photo:"photos/pat1.jpg",emoji:"🌱",bg:"linear-gradient(160deg,#7bd88f,#2a1250)",
   cap:`<b>@pat_holds_space</b> holding space for everyone starting their journey today. as a white ally i stand with you. dm me for my syllabus.`,likes:"5",comments:"203",
   cmts:[{who:"CJ",when:"1m",body:"not the syllabus"},{laugh:"💀💀💀"},{laugh:"😭"},
         {who:"Darnell",when:"1m",body:"white people will really make it about them"},{laugh:"lmaooo"},
         {who:"Marcus",when:"1m",body:"lmaooo"},
         {who:"Pat",when:"1m",body:"i hear you and i'm going to sit with that. thank you for your feedback 💜"},{laugh:"😂😂😂😂😂"},
         {who:"Yaz",when:"1m",body:"please don't dm me"},{laugh:"😭😭"},
         {who:"Soleil",when:"1m",body:"subject appears to be holding space for a live audience. noting it."},{laugh:"LMAOO"}]},
  {who:"Yaz",handle:"@LighskinnedYaz",loc:"Student Health Center",when:"11:47 PM · THE MIXER",photo:"photos/yaz2.jpg",emoji:"🩹",bg:"linear-gradient(160deg,#2a0e1a,#7b2ff7)",
   cap:`<b>@LighskinnedYaz</b> to the girls who jumped me at the mixer: i'm praying for you. my ring light is cracked. my camera's fine. my face is fine. everyone is fine.`,likes:"2,891",comments:"410",
   cmts:[{who:"Lina",when:"2m",body:"yaz. are you actually okay."},{who:"Yaz",when:"2m",body:"i'm fine"},
         {who:"CJ",when:"2m",body:"who jumped you"},{who:"Yaz",when:"2m",body:"i don't know. they looked the same."},
         {who:"Soleil",when:"2m",body:"were they from here? did anyone recognize them"},
         {who:"Yaz",when:"2m",body:"why does everyone keep asking me that. security asked me that. you're asking me that. i don't know. they looked the same."},
         {who:"Marcus",when:"2m",body:"yaz. delete that last comment."}]},
  /* ====== NEW POSTS (new clues, not repeats) ====== */
  {who:"Soleil",handle:"@fieldnotes",loc:"Bus stop",when:"2:15 AM · after the interview",photo:"photos/soleil2.jpg",emoji:"📓",bg:"linear-gradient(160deg,#1a0b2e,#4a1d8a)",
   cap:`<b>@fieldnotes</b> just watched a girl walk into a bus shelter and vanish. not a metaphor. recording it. not watching it alone.`,likes:"6",comments:"3",
   cmts:[{who:"Jon-Jon",when:"5m",body:"soleil. what did you just say."},{who:"Soleil",when:"5m",body:"i don't know. i'm going to find out."}]},
  {who:"Yaz",handle:"@LighskinnedYaz",loc:"Student Health Center",when:"2:20 AM · the morning after",photo:"photos/yaz3.jpg",emoji:"💜",bg:"linear-gradient(160deg,#2a1250,#c77dff)",
   cap:`<b>@LighskinnedYaz</b> update: i'm surviving. i'm not glowing. i'm surviving. 💜 (also whoever keeps asking about my family — i said what i said. don't dm me.)`,likes:"1,412",comments:"67",
   cmts:[{who:"Lina",when:"4m",body:"survive. we got you."},{who:"Yaz",when:"4m",body:"💜"},{who:"Pat",when:"4m",body:"holding space for your healing 💜"},{laugh:"😂"}]},
  {who:"Lina",handle:"@the_mixer",loc:"somewhere safe",when:"2:30 AM · after",photo:"photos/lina3.jpg",emoji:"🤫",bg:"linear-gradient(160deg,#4a1d8a,#2a0e1a)",
   cap:`<b>@the_mixer</b> apparently 6 of us are "missing" now?? we're not missing. we're right here. we just don't want to talk to security again.`,likes:"91",comments:"24",
   cmts:[{who:"CJ",when:"8m",body:"don't answer their calls."},{who:"Lina",when:"8m",body:"too late"},{laugh:"😭"}]},
  {who:"unknown",handle:"@—",loc:"—",when:"3:11 AM",photo:"photos/signal1.jpg",emoji:"📡",bg:"linear-gradient(160deg,#0a0510,#7bd88f)",
   cap:`<b>@—</b> six subjects. six origins. the record is the only thing that survives. keep the record.`,likes:"0",comments:"0",
   cmts:[{who:"Soleil",when:"9m",body:"who is this."},{who:"unknown",when:"9m",body:"someone who remembers."}]},
  {who:"Pat",handle:"@pat_holds_space",loc:"Student Wellness Office",when:"3:30 AM · after the healing circle",photo:"photos/pat3.jpg",emoji:"🕯️",bg:"linear-gradient(160deg,#7bd88f,#1a0b2e)",
   cap:`<b>@pat_holds_space</b> the healing circle was a success! thank you to everyone who shared their stories. the office of student wellness says they'd love to hear more. dm me if you want to be part of cycle 27.`,likes:"3",comments:"48",
   cmts:[{who:"CJ",when:"12m",body:"cycle 27. pat. read that back."},{who:"Pat",when:"12m",body:"it's a wellness cycle! it's a metaphor. i think."},{who:"Darnell",when:"12m",body:"it's not a metaphor"},{laugh:"😭😭😭"}]},
  {who:"Darnell",handle:"@darnell_af1",loc:"South Side",when:"3:45 AM · before the union",photo:"photos/darnell2.jpg",emoji:"👟",bg:"linear-gradient(160deg,#2a1250,#5ec8e8)",
   cap:`<b>@darnell_af1</b> to anyone following this: the wellness office has a form. the form has a question about "origin." not "hometown." "origin." think about why they use that word.`,likes:"44",comments:"11",
   cmts:[{who:"Soleil",when:"12m",body:"origin."},{who:"Darnell",when:"12m",body:"origin."},{who:"CJ",when:"12m",body:"we're going tonight. you coming?"}]}
];
function buildCgramRail(){
  const r=$("rail-cgram"); r.innerHTML="";
  CGRAM.slice(0,4).forEach(p=>{
    const d=document.createElement("div"); d.className="cg-mini";
    d.innerHTML=`<div class="cg-mini-photo" style="background:${p.bg}" data-src="${p.photo}"><span class="cg-emoji">${p.emoji}</span></div>
      <div class="cg-mini-cap">${p.cap}</div><div class="cg-mini-meta"><span>❤️ ${p.likes}</span><span>💬 ${p.comments}</span></div>`;
    d.onclick=()=>{ Sound.playFlip(); openCampusgram(); };
    r.appendChild(d);
  });
  loadCampusgramPhotos();
}
$("btn-cgram").onclick=()=>{ Sound.playFlip(); openCampusgram(); };

/* ============ POST + COMMENTS ============ */
let CMT_STORE = {};
function registerComments(id, list){ CMT_STORE[id]=list; }
function postCard(p, id){
  const initial=(p.who||"?")[0].toUpperCase();
  const avaStyle=p.photo?`background-image:url(${p.photo})`:"";
  const avaInner=p.photo?"":initial;
  const hasCmts=p.cmts && p.cmts.length;
  const cCount=hasCmts?p.cmts.length:0;
  if(id && hasCmts) registerComments(id, p.cmts);
  const btn=id?`<button class="comment-btn" onclick="openComments('${id}','${(p.title||p.who).replace(/'/g,"\\'")}')">💬 ${cCount||p.comments||0}</button>`:"";
  const cls = p.soleil ? "post soleil-entry" : "post";
  return `<article class="${cls}" data-soleil="${p.soleil?1:0}"><div class="post-head"><div class="post-ava" style="${avaStyle}">${avaInner}</div>
    <div class="post-who"><span class="nm">${p.who}</span><span class="hd">${p.handle||""}</span></div>
    <span class="post-when">${p.when}</span></div>
    ${p.title?`<h3 class="post-title">${p.title}</h3>`:""}
    <div class="post-body" data-typing="${p.soleil?1:0}">${p.body}</div>
    ${p.tag?`<span class="post-tag">${p.tag}</span>`:""}
    <div class="post-foot"><span class="post-like">❤️ ${p.likes||(12+Math.floor(Math.random()*80))}</span>${btn}</div></article>`;
}
function openComments(id, title){
  Sound.blip(540,0.04);
  const list=CMT_STORE[id]||[];
  $("cm-title").textContent="Comments · "+(title||"");
  $("cm-list").innerHTML=list.length ? list.map(c=>{
    if(c.laugh) return `<div class="cm-item laugh"><div class="cbody">${c.laugh}</div></div>`;
    return `<div class="cm-item"><span class="cwho">${c.who}</span><span class="cwhen">${c.when||""}</span><div class="cbody">${c.body}</div></div>`;
  }).join("") : `<div class="cm-item"><div class="cbody">No comments yet.</div></div>`;
  $("comments-modal").classList.remove("hidden");
}
$("cm-close").onclick=()=>$("comments-modal").classList.add("hidden");

/* ============ PHOTO LOADER ============ */
function photoTag(src, emoji, bg){ return `<div class="cg-photo" style="background:${bg}" data-src="${src}"><span class="cg-emoji">${emoji}</span></div>`; }
function loadCampusgramPhotos(){ document.querySelectorAll("[data-src]").forEach(el=>{ const src=el.getAttribute("data-src"); if(!src) return; const img=new Image(); img.onload=()=>{ if(el.querySelector("img")) return; const i=document.createElement("img"); i.src=src; i.alt=""; el.appendChild(i); }; img.onerror=()=>{}; img.src=src; }); }

/* ============ CAMPUSGRAM / SAFETY / MISSING / INCIDENT ============ */
function openCampusgram(){
  currentPage="campusgram"; $("page-title").textContent="Campusgram.exe"; $("page-crumb").textContent="campusgram.bluebell.edu / feed";
  $("page-content").innerHTML=`<div class="feed">
    <article class="post"><div class="post-head"><div class="post-ava">📷</div>
      <div class="post-who"><span class="nm">Campusgram</span><span class="hd">@campusgram · the unofficial feed of Bluebell University</span></div>
      <span class="post-when">Live feed</span></div>
      <h3 class="post-title">What everyone's posting right now</h3>
      <div class="post-body"><p>Photos load from <code>/photos/</code> if they exist.</p></div></article>
    <div class="cg-wrap">
      ${CGRAM.map((p,i)=>`<div class="cg-card">
        <div class="cg-head"><div class="cg-ava">${p.who[0]}</div>
          <div><div class="cg-user">${p.who}</div><div class="cg-loc">${p.loc} · ${p.when}</div></div></div>
        ${photoTag(p.photo, p.emoji, p.bg)}
        <div class="cg-cap">${p.cap}</div>
        <div class="cg-meta"><span>❤️ ${p.likes}</span>
          <button class="comment-btn" onclick="openComments('cg_${i}','${p.who.replace(/'/g,"\\'")}')">💬 ${p.comments}</button></div>
      </div>`).join("")}
    </div></div>`;
  CGRAM.forEach((p,i)=>registerComments("cg_"+i, p.cmts||[]));
  show("page"); loadCampusgramPhotos();
}
function openSafety(){
  currentPage="safety"; $("page-title").textContent="Campus Safety & News.exe"; $("page-crumb").textContent="bluebell.edu / campus-safety";
  const list=getSafetyList();
  $("page-content").innerHTML=`<div class="feed">
    <article class="post"><div class="post-head"><div class="post-ava">🚨</div>
      <div class="post-who"><span class="nm">Bluebell Campus Safety</span><span class="hd">@bluebell_safety · official</span></div>
      <span class="post-when">${PROG.missingRevealed?"Updated 4:02 AM":"Updated 11:52 PM"}</span></div>
      <h3 class="post-title">Campus Safety & News</h3>
      <div class="post-body"><p>Official updates from the Office of Campus Safety. Check back here. Don't reply to this page. Don't contact Student Wellness directly.</p></div></article>
    ${list.map(s=>{
      let click="";
      if(s.id==="incident") click=`onclick="openIncident()"`;
      else if(s.id==="missing") click=`onclick="openMissing()"`;
      else if(s.id==="pending") click=`onclick="openSafety()"`;
      return `<div class="news-item" ${s.id?'style="cursor:pointer;border-left-color:#ff6b6b"':''} ${click}>
        <span class="nwhen">${s.when}</span><h4>${s.title}</h4><p>${s.desc}</p></div>`;
    }).join("")}
  </div>`;
  show("page");
}
function openMissing(){
  currentPage="missing"; $("page-title").textContent="Missing Students — URGENT.exe"; $("page-crumb").textContent="bluebell.edu / campus-safety / missing";
  $("page-content").innerHTML=`<div class="feed">
    <div class="news-alert"><h3>URGENT — six students missing</h3>
      <p><b>BLUEBELL UNIVERSITY</b> — Six first-year students connected to the freshman mixer incident have been reported missing. Campus Safety has not released their names. The Office of Student Wellness says it's "supporting the families."</p>
      <p>Students are reminded <b>not</b> to discuss the incident, <b>not</b> to contact the press, and <b>not</b> to contact the Office of Student Wellness directly. The Office will reach out to you.</p>
      <p style="font-size:.76rem;margin-top:10px;opacity:.8;">Issued 4:02 AM · developing story · <em>edited 4:11 AM · edited 4:19 AM</em></p></div>
    <div class="incident-doc"><h4>MISSING PERSONS — INTERNAL USE</h4>
      <p><b>Status:</b> 6 reported missing.<br><b>Status (revised 4:11 AM):</b> 0 reported missing. 6 "transferred."<br><b>Status (revised 4:19 AM):</b> No students missing. No students transferred. No students were at the mixer. The mixer was cancelled.</p>
      <p><b>Note:</b> The mixer wasn't cancelled. The mixer happened. The students happened. Please update the record to say the mixer was cancelled. Please update the record to say the students were never here.</p>
      <p><b>Note:</b> One resident hasn't been returned. That's the one we've been looking for. The resident was recorded. The resident is the recording.</p>
      <div class="stamp">CONFIDENTIAL · DO NOT DISTRIBUTE</div></div>
    <div class="locked-inline" style="border-color:var(--gold)"><div>Soleil's last entry is unlocked.</div>
      <div><small>She kept writing. She kept recording. She knew.</small></div>
      <button class="ms-btn primary" onclick="openPage('lastentry')">Read Soleil's last entry →</button></div>
  </div>`;
  show("page");
}

function openIncident(){
  if(!incidentAvailable()){ openSafety(); return; }
  currentPage="incident"; trackVisit("incident");
  $("page-title").textContent="The Incident.exe"; $("page-crumb").textContent="bluebell.edu / campus-safety / incident";
  const redactBar=(idx)=>`<span class="redact" data-ridx="${idx}" onclick="clickRedact(${idx},this)">███████████████</span>`;
  $("page-content").innerHTML=`<div class="feed">
    <div class="news-alert"><h3>Campus alert — incident at freshman mixer</h3>
      <p><b>BLUEBELL UNIVERSITY</b> — Around 10:15 PM tonight, an altercation happened at the Freshman Mixer in the Student Union. Several students were involved. Campus Security responded. A few students were detained for questioning and released. No serious injuries.</p>
      <p>This is an <b>ongoing investigation</b>. Students are reminded not to discuss the incident, not to contact the press, and not to contact the Office of Student Wellness directly. The Office will reach out to you.</p>
      <p style="font-size:.76rem;margin-top:10px;opacity:.8;">Issued by the Office of Campus Safety · 11:31 PM · <em>edited 11:44 PM · edited 11:47 PM · edited 11:52 PM</em></p></div>
    <div class="incident-doc"><h4>INCIDENT REPORT — #0026-MIXER · <span style="color:#b0262b">1953</span></h4>
      <p><b>Date:</b> Move-In Day, 10:15 PM<br><b>Location:</b> Student Union, Main Hall<br><b>Reported by:</b> ${redactBar(0)}<br><b>Complainant:</b> ${redactBar(1)} (Y. — "influencer")<br>
      <b>Subjects detained:</b> 6<br><b>Subjects released:</b> 6<br><b>Subjects photographed:</b> 6<br><b>Subjects swabbed:</b> 6<br><b>Subjects' phones taken:</b> 6<br><b>Subjects who remember signing a form:</b> 0</p>
      <hr style="margin:12px 0;border-color:#1a0b2e">
      <p><b>Summary:</b> Complainant reported being "jumped" by a group of dark-skinned girls. Complainant did not press charges. Complainant did not name anyone. Complainant was asked to name anyone. Complainant said "i don't know, they all looked the same." This statement was struck from the record.</p>
      <p><b>Additional notes:</b> A student matching the description of ${redactBar(2)} was seen recording the altercation. The recording wasn't recovered. We're looking for the recording.</p>
      <p><b>Recommendation:</b> Follow up with every student on the guest list. Especially the ones who weren't at the party. ${redactBar(3)}.</p>
      <p style="font-size:.72rem;margin-top:10px;opacity:.7;">— hint: some bars can be uncovered. do it in the order they appear: 1 → 2 → 3 → 4. (the recording's code: what the report says about swabbing.)</p>
      <div class="stamp">CONFIDENTIAL · DO NOT DISTRIBUTE</div></div>
    <div class="locked-inline" style="border-color:var(--gold)" id="incident-hint"><div>When all four bars are uncovered, something decodes.</div>
      <div><small>Progress saves. You can leave and come back.</small></div></div>
    <article class="post"><div class="post-head"><div class="post-ava">🚨</div>
      <div class="post-who"><span class="nm">Bluebell Campus Safety</span><span class="hd">@bluebell_safety</span></div>
      <span class="post-when">Earlier updates</span></div>
      <div class="post-body"><p>Click <b>Campus Safety & News</b> on the hub to see all campus updates.</p></div></article>
  </div>`;
  show("page");
  if(PROG.redactDone){
    redactProgress=REDACT_WORDS.length;
    document.querySelectorAll(".redact").forEach((r,i)=>{ r.classList.add("revealed"); r.textContent=REDACT_WORDS[i]; });
    if(PROG.archiveDecoded){ $("incident-hint").innerHTML=`<div>Decoded: <code>ORIGIN · CLASSIFIED · THE · RESIDENTS</code> → <b>OCT 1953</b></div>
      <div><small>Go open Archive 1953 →</small></div>
      <button class="ms-btn primary" onclick="openLocked('archive')">Go to Archive 1953 →</button>`; }
  } else if(PROG.redactClicks>0){
    redactProgress=PROG.redactClicks;
    document.querySelectorAll(".redact").forEach((r,i)=>{ if(i<redactProgress){ r.classList.add("revealed"); r.textContent=REDACT_WORDS[i]; } });
  } else { redactProgress=0; }
}

/* ============ DECODE WORDS ============ */
const REDACT_WORDS=["ORIGIN","CLASSIFIED","THE","RESIDENTS"];
let redactProgress=0;
function clickRedact(idx, el){
  if(PROG.redactDone){ el.classList.add("revealed"); el.textContent=REDACT_WORDS[idx]; return; }
  if(idx===redactProgress){
    el.classList.add("revealed"); el.textContent=REDACT_WORDS[idx]; Sound.blip(700+idx*120, 0.06, "triangle");
    redactProgress++; PROG.redactClicks=redactProgress; saveProg();
    if(redactProgress>=REDACT_WORDS.length){ PROG.redactDone=true; saveProg(); setTimeout(()=>runDecodeWords(), 500); }
  } else {
    redactProgress=0; PROG.redactClicks=0; saveProg();
    document.querySelectorAll(".redact.revealed").forEach(r=>{ r.classList.remove("revealed"); r.textContent="███████████████"; });
    el.classList.add("sel"); Sound.blip(220,0.08,"square",0.04); setTimeout(()=>el.classList.remove("sel"), 400);
  }
}
function runDecodeWords(){
  const overlay = document.createElement("div"); overlay.className="decode-overlay";
  overlay.innerHTML=`
    <div class="dw-title">DECODING REDACTED WORDS</div>
    <div class="dw-words" id="dw-words">
      <div class="dw-word"><span class="first">O</span>RIGIN</div>
      <div class="dw-word"><span class="first">C</span>LASSIFIED</div>
      <div class="dw-word"><span class="first">T</span>HE</div>
      <div class="dw-word"><span class="first">R</span>ESIDENTS</div>
    </div>
    <div class="dw-letters" id="dw-letters" style="opacity:0"><span class="dw-letter">O</span><span class="dw-letter">C</span><span class="dw-letter">T</span><span class="dw-letter">R</span></div>
    <div class="dw-result" id="dw-result">→ OCT</div>
    <div class="dw-sub" id="dw-sub">first letters → O C T R → reorder → OCT. October. Combine with the 1953 in the report header → OCT 1953.</div>
    <div class="dw-close" id="dw-close"><button class="ms-btn primary">Continue →</button></div>
  `;
  document.body.appendChild(overlay);
  Sound.blip(660,0.08,"triangle");
  setTimeout(()=>{ const l=overlay.querySelector("#dw-letters"); if(l){ l.style.transition="opacity .4s"; l.style.opacity="1"; } }, 1500);
  [1100,1200,1300,1400].forEach((t)=>setTimeout(()=>Sound.tick(), t));
  overlay.querySelector("#dw-close button").onclick=()=>{
    overlay.remove(); PROG.archiveDecoded=true; saveProg();
    const hint=$("incident-hint");
    if(hint){ hint.innerHTML=`<div>Decoded: <code>ORIGIN · CLASSIFIED · THE · RESIDENTS</code> → <b>OCT 1953</b></div>
      <div><small>The archive's date: OCT 1953.</small></div>
      <button class="ms-btn primary" onclick="openLocked('archive')">Go to Archive 1953 →</button>`; }
    buildDesk();
  };
}

/* ============ TYPEWRITER (limited: Full Transcript + Last Entry only) ============ */
function typeOutPosts(){
  // Only .soleil-typed cards (Full Transcript, Last Entry)
  document.querySelectorAll(".post.soleil-typed").forEach(card=>{
    const bodyEl=card.querySelector(".post-body"); if(!bodyEl) return;
    const feed=card.closest(".feed");
    if(feed && !feed.querySelector(".skip-typing")){
      const skip=document.createElement("div"); skip.className="skip-typing";
      skip.style.cssText="text-align:right;font-size:.7rem;color:var(--text-dim);";
      skip.innerHTML=`<a href="#" style="color:#c77dff;text-decoration:underline">skip typing</a>`;
      skip.querySelector("a").onclick=(e)=>{ e.preventDefault(); document.querySelectorAll(".post.soleil-typed .post-body").forEach(b=>{ if(b._typeCancel) b._typeCancel(); }); };
      feed.insertBefore(skip, feed.firstChild);
    }
    typeElement(bodyEl, 9);
  });
}
function typeElement(root, speed){
  const walker=document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
  const textNodes=[]; let n; while(n=walker.nextNode()){ if(n.nodeValue.trim().length) textNodes.push(n); }
  const originals=textNodes.map(tn=>tn.nodeValue); textNodes.forEach(tn=>tn.nodeValue="");
  let i=0,j=0,cancelled=false;
  root._typeCancel=()=>{ cancelled=true; textNodes.forEach((tn,k)=>tn.nodeValue=originals[k]); };
  function step(){
    if(cancelled) return; if(i>=textNodes.length) return;
    const node=textNodes[i], target=originals[i];
    if(j<=target.length){ node.nodeValue=target.slice(0,j); if(j===target.length){ i++; j=0; } else j++; setTimeout(step, speed); }
  }
  step();
}

/* ============ PAGES ============ */
const PAGES = {
  notes:{title:"Field Notes — Soleil",crumb:"bluebell.edu / fieldnotes",html:`
    <div class="feed">
      ${postCard({soleil:false,who:"Soleil",handle:"@fieldnotes · anthropology, freshman",when:"8:14 AM · Move-In Day",title:"Field Note 001 — arrival",body:`<p><em>(recording)</em> Field note, day one. new environment. predominantly white institution, somewhere outside chicago. population: about 6,000 students.</p><p>primary research objective: observe social dynamics in an unfamiliar ecosystem.</p><p>secondary objective: survive freshman year.</p><p style="opacity:.7;font-size:.82em">— 8:14 AM, my room, boxes still packed</p>`,tag:"field note 001",cmts:[{who:"Soleil",when:"—",body:"note to self: this is not an excuse to stalk a bunch of cute guys."}]},"fn1")}
      ${postCard({soleil:false,who:"Soleil",handle:"@fieldnotes",when:"11:02 AM · the quad",title:"Field Note 002 — the quad",body:`<p>subculture located. lively bunch of black students on the grass. laughing loud. passing a ball around. skin out. interesting.</p><p>also observed: a naperville kid claiming south side. evidence: $1300 bag, fresh manicure, smells like a brand-new car. probability of pulling it off: 27%. likelihood of social embarrassment: 98%.</p><p style="opacity:.7;font-size:.82em">— 11:02 AM, bench near the quad</p>`,tag:"field note 002"},"fn2")}
      ${postCard({soleil:false,who:"Soleil",handle:"@fieldnotes",when:"12:40 PM · my room",title:"dad's ultimatum",body:`<p>two friends before fall break or the AV gear gets donated. i have notes. i have a plan. i have... no friends.</p><p style="opacity:.7;font-size:.82em">— 12:40 PM</p>`,tag:"field note 002.5"},"fn3")}
      ${postCard({soleil:false,who:"Soleil",handle:"@fieldnotes",when:"2:14 AM · bus stop, after everything",title:"Field Note 004 — the girl at the bus stop",body:`<p>found one of the girls from the mixer. she was at the bus stop. just standing there.</p><p>she said she doesn't have a name. she has an origin. she said she's from the control group.</p><p>then she walked into the bus shelter and she wasn't in the shelter.</p><p>i recorded the whole thing. i'm not listening to it alone.</p><p style="opacity:.7;font-size:.82em">— 2:14 AM, dorm, lights off</p>`,tag:"field note 004",cmts:[{who:"Jon-Jon",when:"—",body:"soleil. what did you just say"},{who:"Soleil",when:"—",body:"i don't know. i'm going to find out."}]},"fn4")}
      <div class="locked-inline"><div>Attached file is locked.</div><div><small>Passcode required. Hint: check the guestbook, and check jon-jon's deals.</small></div>
        <button class="ms-btn" onclick="openLocked('notes')">Open locked file</button></div>
      <div class="locked-inline" style="border-color:var(--gold)"><div>Soleil recorded something else.</div>
        <div><small>She says she interviewed one of them. Properly.</small></div>
        <button class="ms-btn" onclick="openPage('interview')">Open the interview entry →</button></div>
    </div>`},
  deals:{title:"Deals — Jon-Jon",crumb:"bluebell.edu / jonjon-deals",html:`
    <div class="feed">
      ${postCard({who:"Jon-Jon",handle:"@jonjon_deals · self-employed",when:"9:30 AM · Move-In Day",title:"JON-JON'S REAL DEALS",body:`<p>freshman mixer tonight. wristbands are "sold out." <em>but</em> your boy has a few left for the low. hit me up.</p><p>also: beyoncé tickets. a couple left. come grab 'em before somebody else does.</p><p>PROMO CODE for friends of the program: <code>LOUD-AND-WRONG</code>. mention it at the door, act like you know me.</p>`,tag:"beyonce · wristbands · not a scam",cmts:[{who:"Marcus",when:"—",body:"bro those are not beyoncé tickets"},{who:"Jon-Jon",when:"—",body:"they're beyoncé tickets if you believe hard enough"},{laugh:"😭😭"}]},"dl1")}
      ${postCard({who:"Jon-Jon",handle:"@jonjon_deals",when:"9:34 AM · Move-In Day",title:"terms & conditions",body:`<p>all sales final. no refunds. no cap. you didn't get this from me. if anyone asks, i was at the library.</p>`,tag:"fine print"},"dl2")}
      ${postCard({who:"Jon-Jon",handle:"@jonjon_deals",when:"11:50 PM · after the mixer",title:"yo.",body:`<p>security took my phone. i got it back. it's not my phone. like. it's the same phone. but it's not.</p><p>they asked me my mom's maiden name. i don't know my mom's maiden name. i told them i don't know. they said "we know."</p>`,tag:"what",cmts:[{who:"Lina",when:"—",body:"jj what does that even mean"},{who:"Jon-Jon",when:"—",body:"check your photos. the ones you didn't take."},{who:"Soleil",when:"—",body:"don't check the photos."},{laugh:"😭😭😭"}]},"dl3")}
    </div>`},
  luminous:{title:"Luminous — @LighskinnedYaz",crumb:"bluebell.edu / luminous",html:`
    <div class="feed">
      ${postCard({who:"Yaz",handle:"@LighskinnedYaz · beauty & wellness",when:"8:05 AM · Move-In Day",title:"good morning my luminous angels",body:`<p>it's your girl @LighskinnedYaz and today is MOVE IN DAY. you already know we are not arriving crusty or crunchy. so let's get started.</p><p>my room's smaller than i expected, so i hope my roommate doesn't mind me taking up a little extra space. i'm sure it'll be fine.</p>`,tag:"luminous · move in day · grwm",cmts:[{who:"Lina",when:"—",body:"girl you took the whole desk"},{who:"Pat",when:"—",body:"your skin is so luminous!! routine pls"},{laugh:"😂😂"}]},"yz1")}
      ${postCard({who:"Yaz",handle:"@LighskinnedYaz",when:"11:47 PM · Student Health Center",title:"to everyone asking: i'm fine",body:`<p>i'm fine. i'm fine. my face is fine. they jumped me at the mixer and i'm fine. the security guards were actually very nice. they asked a lot of questions about my family. i answered. i don't know why i answered.</p><p>anyway. tomorrow's skincare post is cancelled. we're not glowing. we're surviving.</p>`,tag:"surviving",cmts:[{who:"Lina",when:"—",body:"yaz. are you actually okay."},{who:"Yaz",when:"—",body:"i'm fine"},{who:"CJ",when:"—",body:"who jumped you"},{who:"Yaz",when:"—",body:"i don't know. they looked the same."},{who:"Marcus",when:"—",body:"yaz. delete that last comment."}]},"yz3")}
      ${postCard({who:"Yaz",handle:"@LighskinnedYaz",when:"11:48 PM · THE MIXER",title:"to whoever jumped me",body:`<p>okay so. the girls who jumped me? i'm not gonna lie, i could tell they were from the south side. not to be that girl. i'm just saying. some people just can't handle someone with a little <em>glow</em>.</p><p>anyway. i'm fine. i'm glowing. i'm surviving.</p>`,tag:"#colorist era",cmts:[{who:"Lina",when:"—",body:"yaz."},{who:"Yaz",when:"—",body:"what. i'm allowed to have an opinion."}]},"yz4")}
      <div class="reply-box" id="yz-reply">
        <input id="yz-input" placeholder="reply to Yaz...">
        <button onclick="submitYazReply()">Send</button>
      </div>
      <div class="reply-thread" id="yz-thread"></div>
      <div class="opt-action" id="opt-yaz"></div>
    </div>`},
  bop:{title:"Your Campus Bop — Lina",crumb:"bluebell.edu / your-campus-bop",html:`
    <div class="feed">
      ${postCard({who:"Lina",handle:"@the_mixer · your campus bop",when:"7:50 AM · Move-In Day",title:"freshman mixer — tonight",body:`<p>you already know where to be. wristbands at the door. if you know, you know.</p><p>(s/o to e-man for carrying my boxes up. real one.)</p>`,tag:"the mixer · freshman"},"bp1")}
      ${postCard({who:"Lina",handle:"@the_mixer",when:"2:30 PM · Move-In Day",title:"guest list (partial)",body:`<p>freshmen. sophomores. a guy named emmanuel who owes me a favor. that girl from the hallway with the camera (she seems nice). <em>not</em> my roommate situation. long story.</p>`,tag:"guest list"},"bp2")}
      ${postCard({who:"Lina",handle:"@the_mixer",when:"11:52 PM · THE MIXER",title:"so. tonight happened.",body:`<p>omg did y'all see yasmine getting jumped?? 💀 i guess that's what happens when you're a colorist 🤷🏾‍♀️ but what i don't understand is why campus security made it such a big deal. swabbing people and shit. it's so weird.</p><p>they took like 6 of us. took our phones. took our pictures. swabbed us. <em>swabbed</em>. like a doctor. like a lab. everyone's saying it was nothing. it was not nothing.</p>`,tag:"something happened",cmts:[{who:"Emmanuel",when:"—",body:"shorty you good?"},{who:"Lina",when:"—",body:"i don't know. they swabbed us."},{who:"Emmanuel",when:"—",body:"…they didn't swab me."},{who:"Lina",when:"—",body:"why not."}]},"bp3")}
    </div>`},
  southside:{title:"South Side Fit Check — Marcus",crumb:"bluebell.edu / south-side-fit-check",html:`
    <div class="feed">
      ${postCard({who:"Marcus",handle:"@southsidefitcheck · englewood (allegedly)",when:"10:10 AM · Move-In Day",title:"fit check — move in day",body:`<p>fresh off the south side. had to treat myself for making it this far, you know what i'm saying? bape backpack, fresh cut, $1300 fit. you already know.</p><p>cj and darnell said what's up. real ones. englewood stand up.</p>`,tag:"fit check · south side",cmts:[{who:"CJ",when:"—",body:"that's what's up"},{who:"Lina",when:"—",body:"where you really from though"},{who:"Marcus",when:"—",body:"englewood. i said what i said."}]},"m1")}
      ${postCard({who:"Marcus",handle:"@southsidefitcheck",when:"12:04 AM · after the mixer",title:"they took our phones",body:`<p>security detained like 6 of us after the fight. took our phones. asked the same questions over and over. cj said don't answer so i didn't answer.</p><p>they asked where i was "really" from. not naperville. "where are you <em>really</em> from." i said naperville. they said "that's not what we're asking."</p><p>i told them englewood. i don't know why i told them englewood.</p><p>now i'm home and i don't remember how i got home. my maps app says i was at the union until 3 am. i left at midnight.</p>`,tag:"they asked me",cmts:[{who:"CJ",when:"—",body:"who drove you home"},{who:"Marcus",when:"—",body:"…"},{who:"CJ",when:"—",body:"marcus."},{who:"Marcus",when:"—",body:"i don't remember."},{who:"Darnell",when:"—",body:"check the weather app. check the maps app. check anything."},{who:"Marcus",when:"—",body:"it says i was at the student union until 3 am. i left at midnight."},{who:"CJ",when:"—",body:"don't look at the app again. tell no one."}]},"m2")}
    </div>`},
  hairdiary:{title:"Hair Diary — Jasira",crumb:"bluebell.edu / hair-diary",html:`
    <div class="feed">
      ${postCard({who:"Jasira",handle:"@hairdiary · leave-out enthusiast",when:"8:40 AM · Move-In Day",title:"move in day hair log",body:`<p>left the flat iron in the car. third time today i'm gonna have to fry my leave-out. pray for me.</p><p>packed every piece of hair i own into one mini suitcase. it's fine. everything is fine.</p>`,tag:"leave-out · survival"},"j1")}
      ${postCard({who:"Jasira",handle:"@hairdiary",when:"9:05 AM · Move-In Day",title:"leave-out watch",body:`<p>the gps said "your leave-out looks left out." i have never been more disrespected by a machine in my life.</p>`,tag:"gps roast"},"j2")}
      ${postCard({who:"Jasira",handle:"@hairdiary",when:"11:58 PM · late night",title:"weirdest thing",body:`<p>my flat iron showed up in my room. i didn't put it there. i told no one.</p><p>i asked security if anyone came in. they said "no one came in." then they asked if i was "feeling okay at home." i said i live on campus. they wrote something down.</p><p>anyway my hair is fine. everything is fine.</p>`,tag:"???",cmts:[{who:"Yaz",when:"—",body:"girl WHAT"},{who:"Lina",when:"—",body:"was your door locked"},{who:"Jasira",when:"—",body:"i don't remember"},{who:"CJ",when:"—",body:"check your locks. don't tell security."}]},"j3")}
    </div>`},
  cj:{title:"CJ",crumb:"bluebell.edu / cj",html:`
    <div class="feed">
      ${postCard({who:"CJ",handle:"@cj_nike_tech · south side",when:"Move-In Day",title:"to the freshmen",body:`<p>welcome to bluebell. if you from the city, you already know. if you not, stay close.</p><p>and listen. the security guards here are not security. the wellness office is not wellness. watch what you put in those profiles.</p><p>and to whoever from the office called my grandma — she said she was born here. they said "where were you born <em>before here.</em>" my grandma's been in englewood for seventy years. why would they ask her that.</p>`,tag:"know your block",cmts:[{who:"Marcus",when:"—",body:"what does that mean"},{who:"CJ",when:"—",body:"it means don't sign the form."}]},"cj1")}
      ${postCard({who:"CJ",handle:"@cj_nike_tech",when:"12:30 AM · after the mixer",title:"to the 6 they detained",body:`<p>y'all good? like. actually good?</p><p>check your pockets. check your phone. if anything is different in the morning, don't tell them. tell me. tell us.</p>`,tag:"6 of us · stay close"},"cj2")}
      ${postCard({who:"CJ",handle:"@cj_nike_tech",when:"3:10 AM · before we went looking",title:"we're going to the union tonight",body:`<p>me, d, marcus, jon-jon, lina, jasira, and the girl with the notebook. the one who records everything.</p><p>we're going to find the one they didn't return. the resident. the office only collects at night.</p><p>if we're not back by morning, don't come looking. tell the city. tell your moms. don't tell wellness.</p>`,tag:"don't come looking"},"cj3")}
      <div class="opt-action" id="opt-cj"></div>
    </div>`},
  darnell:{title:"Darnell",crumb:"bluebell.edu / darnell",html:`
    <div class="feed">
      ${postCard({who:"Darnell",handle:"@darnell_af1 · south side",when:"Move-In Day",title:"what he said",body:`<p>real ones know. freshman year they give you a form. it says it's optional. it's not optional. the questions are not about your health.</p><p>don't sign. don't answer. tell them you're from naperville.</p>`,tag:"they know"},"dar1")}
      ${postCard({who:"Darnell",handle:"@darnell_af1",when:"12:28 AM · after the mixer",title:"check your phones",body:`<p>if your maps app says you were somewhere you weren't, that's not a glitch. that's a record. they put it there.</p><p>screenshot it. send it to me. don't delete anything. and don't tell security you noticed.</p>`,tag:"check your maps",cmts:[{who:"Marcus",when:"—",body:"how do you know about the maps app"},{who:"Darnell",when:"—",body:"because they did it to me freshman year."},{who:"CJ",when:"—",body:"we don't talk about this on here."}]},"dar2")}
      ${postCard({who:"Darnell",handle:"@darnell_af1",when:"3:15 AM · before we went looking",title:"if anything happens to us",body:`<p>the maps app is a record. the photos you didn't take are a record. the wellness profile is a record. the student id is a record.</p><p>if anything happens to us, the record is the only thing that survives. keep the record. don't let them update it.</p>`,tag:"keep the record"},"dar3")}
    </div>`},
  pat:{title:"Pat",crumb:"bluebell.edu / pat",html:`
    <div class="feed">
      ${postCard({who:"Pat",handle:"@pat_holds_space · white ally",when:"Move-In Day",title:"holding space",body:`<p>hey! i'm pat (she/her). i'm here to hold space for bipoc students at bluebell. as a white ally, i've done my research. i've read the readings. i'm ready to be uncomfortable.</p><p>dm me for my syllabus. and my venmo. (kidding. mostly.)</p>`,tag:"ally · holding space · syllabus",cmts:[{who:"CJ",when:"—",body:"not the syllabus"},{laugh:"💀💀"},{who:"Darnell",when:"—",body:"white people will really make it about them"},{laugh:"lmaooo"},{who:"Pat",when:"—",body:"i hear you and i'm going to sit with that. thank you for your feedback"}]},"p1")}
      ${postCard({who:"Pat",handle:"@pat_holds_space",when:"12:20 AM · after the mixer",title:"healing circle (mandatory)",body:`<p>in light of tonight's events i'm hosting a healing circle tomorrow at 4 in the student wellness office. safe space for all voices. (attendance is mandatory.)</p><p>we'll be processing together. we'll be sharing our stories. i'll be taking notes.</p>`,tag:"healing circle · mandatory",cmts:[{who:"Lina",when:"—",body:"who made it mandatory"},{who:"Pat",when:"—",body:"the office of student wellness! they've been so supportive of my journey"},{who:"CJ",when:"—",body:"don't go."},{who:"Darnell",when:"—",body:"not every voice, pat"},{laugh:"😭😭😭"}]},"p2")}
      <div class="locked-inline"><div>Healing Circle — tomorrow, 4 PM, Student Wellness Office.</div><div><small>Attendance is mandatory. Bring your student ID and your stories.</small></div>
        <button class="ms-btn" onclick="openHealingCircle()">View healing circle sheet</button></div>
    </div>`},
  recording:{title:"The Recording — Soleil",crumb:"bluebell.edu / fieldnotes / recording",html:`
    <div class="feed">
      ${postCard({soleil:false,who:"Soleil",handle:"@fieldnotes",when:"12:11 AM · dorm, after the mixer",title:"Field Note 003 — the recording",body:`<p>i was recording the mixer. i have the recording. there's something on it i didn't film.</p><p>i'm not posting it. i'm not sending it to anyone. i'm not even gonna open it again until i figure out what it is.</p><p>i locked it. the passcode is something i <em>saw</em> tonight, not something i heard.</p><p style="opacity:.7;font-size:.82em">— 12:11 AM</p>`,tag:"field note 003 · locked"},"rec1")}
      <div class="locked-inline"><div>Recording is locked.</div><div><small>Passcode required. Hint: what the incident report says about swabbing.</small></div>
        <button class="ms-btn" onclick="openLocked('recording')">Open locked file</button></div>
    </div>`},
  interview:{title:"The Interview — Soleil",crumb:"bluebell.edu / fieldnotes / interview",html:`
    <div class="feed">
      ${postCard({soleil:false,who:"Soleil",handle:"@fieldnotes",when:"2:14 AM · bus stop, after everything",title:"Field Note 004 — the girl at the bus stop",body:`<p>okay. i don't know how to write this without sounding insane so i'm just going to write what happened.</p><p>one of the girls from the mixer was at the bus stop. just standing there. not waiting for a bus. not on her phone. just standing.</p><p>i asked why she jumped yaz. she said, <em>we were instructed.</em></p><p>i asked who instructed her. she said, <em>the office.</em></p><p>i asked what the office is. she said, <em>the office is the signal. the signal is the signal.</em></p><p>i asked her name. she said, <em>i don't have a name. i have an origin.</em></p><p>i asked if she was from here. she said, <em>i am from the control group.</em></p><p>then she walked into the bus shelter and she wasn't in the shelter. i'm not being dramatic. i watched her walk in. i watched the shelter. she wasn't there.</p><p>she said one more thing before that. she said: <em>you're not supposed to be able to see me. the recording made you able to see me.</em></p><p>i recorded the whole thing. i'm not listening to it alone.</p><p style="opacity:.7;font-size:.82em">— 2:14 AM, dorm, lights off</p>`,tag:"field note 004"},"si1")}
      <div class="locked-inline"><div>Interview audio is locked.</div><div><small>Passcode required. Hint: the last two words she said.</small></div>
        <button class="ms-btn" onclick="openLocked('interview')">Open the interview audio</button></div>
      <div class="locked-inline" style="border-color:var(--gold)"><div>There's another recording. Soleil says she interviewed one of them properly.</div>
        <div><small>Hint: what the girl said she has instead of a name.</small></div>
        <button class="ms-btn" onclick="openLocked('alienaudio')">Open the other recording</button></div>
    </div>`},
  "fulltranscript":{title:"Full Transcript — Alien Interview",crumb:"bluebell.edu / fieldnotes / full-transcript",
    // typed out (Courier)
    html:`
    <div class="feed">
      ${postCard({soleil:true,who:"Soleil",handle:"@fieldnotes",when:"3:05 AM · the recording, in full",title:"Field Note 005b — full transcript",body:`<p><b>[audio begins]</b></p><p>SOLEIL: you're one of the ones from the office.</p><p>IT: [a frequency, not words. it sounds like a high shimmering chord. i will write what the resident translated for me later.]</p><p>SOLEIL: what are you?</p><p>IT: [frequency]</p><p>SOLEIL: what do you want?</p><p>IT: [frequency]</p><p>SOLEIL: why us?</p><p>IT: [frequency]</p><p>SOLEIL: why the wellness office?</p><p>IT: [frequency]</p><p>[the recording ends]</p><p>the resident told me what it said. she said: the signal is older than the government because the people are the signal. that's why they call us the population. that's why we're the control group. we're not being contained. we're being kept from remembering what we are.</p><p style="opacity:.7;font-size:.82em">— 3:05 AM</p>`,tag:"field note 005b · full transcript"},"ft1")}
    </div>`},
  lastentry:{title:"Last Entry — Soleil",crumb:"bluebell.edu / fieldnotes / last-entry",html:`
    <div class="feed">
      ${postCard({soleil:true,who:"Soleil",handle:"@fieldnotes",when:"4:00 AM · the last time I wrote",title:"Field Note 007 — last entry",body:`<p>i'm writing this down because i don't know how much longer i'll have the notes. the others are gone. all six. the news says six students are missing. the news is lying about who and it's lying about why.</p><p>we went looking for the one they didn't return. me, jon-jon, marcus, cj, darnell, lina, jasira. we went to the student union at midnight because cj said the office only collects at night. we went because i had the recording and the recording showed a door that isn't on any map.</p><p>we found the door. we found the resident. she was the girl from the bus stop. she was waiting for us. she said: <em>you are the control group. you were always the control group.</em></p><p>then the office came. not guards. not security. the office. they didn't have faces. they had <b>openings.</b> i don't know how else to say it.</p><p>jon-jon got them out. he got the others out. i stayed because i had the camera. i stayed because if nobody has the recording then it didn't happen.</p><p>the resident looked at me and said: <em>you're the one who sees. that's why you get to keep writing.</em></p><p>so i'm writing. here's everything i know, in the order i learned it:</p><p><b>1.</b> the wellness office is a registry. it's not a wellness office.</p><p><b>2.</b> the campus is a sorting facility. it's not a campus.</p><p><b>3.</b> the gps is a handler. the maps app is a record. the photos you didn't take are the ones they took.</p><p><b>4.</b> black people are descendants of a lineage the government has known about since october 1953. the government found the signal and built all of this around it. the signal is older than the government.</p><p><b>5.</b> they were never the experiment. they were the control group. we are the control group. you are the control group.</p><p><b>6.</b> the recording is a signal, not a face. the face is different every time because it isn't a face. it's a frequency. a fourth-dimensional frequency. it's what the signal sounds like when you can hear it.</p><p><b>7.</b> the resident told me how to end it. there are three ways. you can keep reading. you can warn the others. or you can give the truth to everyone. she said the third one is the only one that costs something.</p><p>i don't know which one you'll pick. i don't know if you're a student or a resident or something else. i know you made an id. i know you picked a major. i know you picked a hometown. i know you're in the registry now.</p><p>i'm sorry about that. i really am.</p><p>— s.</p><p style="opacity:.75;font-size:.9em">p.s. if you're reading this and you're not soleil: she's not gone. she's a resident. residents don't have families. residents have origins. please don't let them make you a resident too.</p>`,tag:"field note 007"},"le1")}
      <div class="opt-action" id="opt-record"></div>
      <div class="locked-inline" style="border-color:#ff6b6b"><div>This is the last entry. There's one page after this.</div>
        <div><small>But only if you have everything. The final page checks.</small></div>
        <button class="ms-btn danger" onclick="openLocked('reveal')">Open the final page →</button></div>
    </div>`},
  "alienaudio-folder":{title:"The 4D-Frequency — Soleil",crumb:"bluebell.edu / fieldnotes / signal",html:`
    <div class="feed">
      ${postCard({soleil:false,who:"Soleil",handle:"@fieldnotes",when:"3:02 AM · the last recording",title:"Field Note 005 — the signal",body:`<p>i interviewed one of them. properly. not the girl from the bus stop. one of the ones from the office. one of the ones with <em>openings.</em></p><p>i asked it what it was. it didn't answer in words. it answered in a <b>frequency.</b> i recorded the frequency. when i play it back it sounds like a high shimmering chord. like something that shouldn't fit in a human ear.</p><p>the resident told me what it is. she said: <em>the face is different every time because it isn't a face. it's a frequency. it's a fourth-dimensional frequency. it's what the signal sounds like when you can hear it.</em></p><p>i can hear it now. i wish i couldn't. but i can.</p><p>here's what i know after the interview:</p><p><b>1.</b> the signal is older than the government. the government found it in october 1953 and built all of this around it.</p><p><b>2.</b> the signal is not a threat. the signal is a <em>memory.</em> the population they're containing is the population that remembers the signal. the containment is to make them forget.</p><p><b>3.</b> the office isn't guarding the signal. the office is guarding against the signal. they're afraid of it. they don't know what it is. neither do i. but i know it remembers.</p><p><b>4.</b> the residents are the ones who heard the signal and didn't forget. the office took them, returned them, and called them residents. the residents are the ones who remember.</p><p>i'm going to the student union tonight with the others. we're going to find the unreturned resident. we're going to find the one who remembers.</p><p>if i don't come back: the record is the only thing that survives. keep the record.</p><p style="opacity:.7;font-size:.82em">— 3:02 AM</p>`,tag:"field note 005 · signal"},"si3")}
      <div class="locked-inline" style="border-color:#ff6b6b"><div>Play the recorded signal (synthesized 4D-frequency)</div>
        <button class="ms-btn danger" onclick="Sound.freq4D()">🔊 Play the 4D-frequency</button></div>
      <div class="locked-inline" style="border-color:var(--gold)"><div>Full transcript of the interview.</div>
        <button class="ms-btn primary" onclick="openPage('fulltranscript')">Read the full transcript →</button></div>
    </div>`},
  nowhere:{title:"???",crumb:"bluebell.edu / — / —",html:`
    <div class="feed">
      <article class="post" style="border-left-color:#ff6b6b"><div class="post-head"><div class="post-ava" style="color:#ff6b6b">?</div>
        <div class="post-who"><span class="nm">???</span><span class="hd">@—</span></div><span class="post-when">—</span></div>
        <h3 class="post-title">you shouldn't be here</h3>
        <div class="post-body"><p>this folder wasn't on the hub before.</p><p>if you're reading this, you read the right pages in the right order. so i'll say this once:</p><p><b>the recording is real.</b> the thing she didn't film was already in the room.</p><p>they're not keeping us out. they're keeping <em>something else</em> in.</p><p>— someone who's been here longer than they remember</p></div>
        <div class="post-foot"><span class="post-like">❤️ —</span></div></article>
      <article class="post" style="border-left-color:#ffd166"><div class="post-head"><div class="post-ava" style="color:#ffd166">?</div>
        <div class="post-who"><span class="nm">???</span><span class="hd">@—</span></div><span class="post-when">later</span></div>
        <h3 class="post-title">since you're still here</h3>
        <div class="post-body"><p>the wellness office has a word for us. they don't call us people. they call us <b>residents.</b></p><p>they don't call residents people. they call them <b>originals.</b> origin isn't a place. it's a species.</p><p>the incident report has four black bars. they've got the same word in them. read the bars in the order they appear — 1, 2, 3, 4.</p><p>what comes out is not a sentence. it's a date.</p></div></article>
      <article class="post" style="border-left-color:#7bd88f"><div class="post-head"><div class="post-ava" style="color:#7bd88f">?</div>
        <div class="post-who"><span class="nm">Soleil</span><span class="hd">@fieldnotes · last entry</span></div><span class="post-when">4:00 AM</span></div>
        <h3 class="post-title">she's not gone. she's a resident.</h3>
        <div class="post-body"><p>if you're reading this: i'm sorry. i'm sorry about the id. i'm sorry about the profile. i'm sorry that you're in the registry now.</p><p>the last entry is in the Last Entry folder. it's the last thing i wrote before the office came.</p><p>read it. then choose how this ends.</p></div>
        <div class="post-foot"><span class="post-like">❤️ —</span></div></article>
    </div>`},
  archive:{title:"Archive 1953",crumb:"bluebell.edu / archive / 1953",html:`
    <div class="feed">
      <div class="archive-doc"><div class="ad-stamp">DECLASSIFIED</div>
        <h4>UNITED STATES DEPARTMENT OF DEFENSE — SPECIAL PROGRAM OFFICE</h4>
        <p><b>MEMORANDUM — OCT 1953</b></p>
        <p><b>RE:</b> <span class="ad-redact">████████████████████</span> population management, domestic.</p>
        <p><b>FINDINGS:</b> The population designated <span class="ad-redact">████████</span> is of <b>non-terrestrial lineage.</b> Origin: <span class="ad-redact">████████████</span>, <b>OCT 1953</b> confirmation. <em>The population is not to be informed.</em></p>
        <p><b>METHOD:</b> Containment through the following mechanisms:</p>
        <p>1. <b>Dispersion</b> — educational, housing, and transit systems are to be arranged such that the population remains fragmented, stressed, and documented. The goal is not exclusion. The goal is <em>disorganization</em>.</p>
        <p>2. <b>Documentation</b> — every member of the population is to be registered. "Wellness" is the approved cover term. Registration is to be framed as care.</p>
        <p>3. <b>Observation</b> — members of the population who exhibit "field research" behavior are to be monitored and, where useful, <em>encouraged</em>. Their notes are to be collected. Their recordings are to be collected. <b>We are not the only ones taking notes.</b></p>
        <p>4. <b>Return</b> — collected subjects are to be processed and returned. Returned subjects are to be reclassified as <b>RESIDENTS</b>. Residents do not have families. Residents have <b>ORIGINS</b>.</p>
        <p><b>NOTE ON THE RECORDING:</b> A recording has been flagged as a hazard. It shows a face that is not a face. The recording's passcode is a number. The number is how many we take at a time. <b>6</b>.</p>
        <p><b>NOTE ON THE RESIDENTS:</b> Residents are aware of us. Some have formed a counter-practice. They call it <em>"check your phones."</em> They are right to. But their practice is incomplete. They do not know what we are containing. <b>Neither do we.</b></p>
        <p><b>CONCLUSION:</b> They were never the experiment. They were the control group. <em>The experiment is <span class="ad-redact">████████████████████</span>.</em></p></div>
      <div class="locked-inline" style="border-color:var(--gold)"><div>Read the ??? folder again — it has something new.</div>
        <button class="ms-btn primary" onclick="openPage('nowhere')">Open ??? folder →</button></div>
    </div>`},
  order:{title:"Out of Order",crumb:"bluebell.edu / — / out-of-order",html:`
    <div class="feed"><div class="order-page"><div class="op-title">OUT OF ORDER</div>
      <p>you opened all the pages. so the page loaded. it's not supposed to.</p>
      <p>this is the last thing i can show you from inside:</p>
      <div class="op-step">1. they are not keeping us out. they are keeping something else in.</div>
      <div class="op-step">2. the wellness office is the containment system. the campus is a sorting facility. the gps is a handler.</div>
      <div class="op-step">3. the residents are not students. the students are not residents. the difference is who remembers.</div>
      <div class="op-step">4. the recording shows a face that is not a face. the face is different every time because it's not a face. it's a <b>signal</b>.</div>
      <p>the signal is older than the school. it's older than the government. the government found it in 1953 and built all of this around it.</p>
      <p>you can stop now. you can close this. you can pretend you didn't read it. that's an ending too.</p>
      <p>or you can keep going. there's one more page. it's the reveal. it's the real one.</p></div>
      <div class="locked-inline" style="border-color:#ff6b6b"><div>The final reveal is locked.</div>
        <div><small>Needs every code. Passcode: the archive's date, plus the year. <code>ARCHIVE-1953</code>.</small></div>
        <button class="ms-btn danger" onclick="openLocked('reveal')">Open the final page</button></div></div>`}
};

/* ============ Yaz reply box + hidden code ============ */
function submitYazReply(){
  const input=$("yz-input"); const val=(input.value||"").trim(); if(!val) return;
  const thread=$("yz-thread");
  thread.innerHTML += `<div class="reply-item"><span class="cwho">${CHAR.name}</span><div class="cbody">${escapeHtml(val)}</div></div>`;
  input.value="";
  PROG.yazReplied=true; saveProg();
  Sound.blip(540,0.04);
  // Yaz's response includes the colorist code NUTMEG
  setTimeout(()=>{
    thread.innerHTML += `<div class="reply-item"><span class="cwho">Yaz</span><div class="cbody">whatever. i'm not arguing with strangers. if you really want to know about the "wellness" thing, the collection portal password is <code>NUTMEG</code> — it's a joke from my skincare line, don't ask. 🙄</div></div>`;
    thread.scrollIntoView({behavior:"smooth", block:"nearest"});
  }, 600);
}
function escapeHtml(s){ return String(s).replace(/[&<>"']/g, m=>({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[m])); }

/* ============ optional actions ============ */
function buildOptionalActions(){
  const cj=$("opt-cj");
  if(cj){ if(PROG.flags.warnedCJ){ cj.classList.add("done"); cj.innerHTML=`<span>Warned CJ. He knows about the collection. He's ready.</span>`; }
    else if(isUnlocked("collection")){ cj.innerHTML=`<span class="opt-hint">You know about the collection. CJ was right about the form. Maybe warn him?</span><button class="ms-btn small primary" onclick="warnCJ()">Warn CJ</button>`; }
    else { cj.innerHTML=`<span class="opt-hint">Come back when you know more about what the office does.</span>`; } }
  const yaz=$("opt-yaz");
  if(yaz){ if(PROG.flags.toldYaz){ yaz.classList.add("done"); yaz.innerHTML=`<span>Told Yaz. She says she's fine. She says she's fine.</span>`; }
    else if(isUnlocked("interview")){ yaz.innerHTML=`<span class="opt-hint">You know what the girl at the bus stop said. Yaz got jumped. Maybe tell her what you found?</span><button class="ms-btn small primary" onclick="tellYaz()">Tell Yaz what you found</button>`; }
    else { yaz.innerHTML=`<span class="opt-hint">Come back when you know who jumped her.</span>`; } }
  const rec=$("opt-record");
  if(rec){ if(PROG.flags.keptRecord!==null){ rec.classList.add("done"); rec.innerHTML=`<span>You ${PROG.flags.keptRecord?"kept the record":"shared the record"}.</span>`; }
    else if(isUnlocked("recording")){ rec.innerHTML=`<span class="opt-hint">You have Soleil's recording. Keep it close, or share it?</span><button class="ms-btn small" onclick="setRecord(true)">Keep the record</button><button class="ms-btn small danger" onclick="setRecord(false)">Share the record</button>`; } }
}
function warnCJ(){ PROG.flags.warnedCJ=true; saveProg(); Sound.blip(880,0.08,"triangle"); buildOptionalActions(); }
function tellYaz(){ PROG.flags.toldYaz=true; saveProg(); Sound.blip(880,0.08,"triangle"); buildOptionalActions(); }
function setRecord(v){ PROG.flags.keptRecord=v; saveProg(); Sound.blip(880,0.08,"triangle"); buildOptionalActions(); }

/* ============ healing circle + guestbook ============ */
function openHealingCircle(){
  currentPage="healing"; $("page-title").textContent="Healing Circle — Sign-In.exe"; $("page-crumb").textContent="wellness.bluebell.edu / healing-circle";
  const signed = PROG.flags.signedForm;
  $("page-content").innerHTML=`<div class="feed">
    <article class="post"><div class="post-head"><div class="post-ava">🌱</div>
      <div class="post-who"><span class="nm">Pat</span><span class="hd">@pat_holds_space · facilitator</span></div>
      <span class="post-when">Tomorrow · 4:00 PM</span></div>
      <h3 class="post-title">Healing Circle — sign-in sheet</h3>
      <div class="post-body"><p>thank you for showing up. this is a safe space for all voices. we'll be sharing our stories together, and i'll be taking notes.</p>
        <p><b>Attendance is mandatory.</b> please sign in below so the office of student wellness can confirm you were here.</p></div></article>
    <div class="hc-doc"><h4>HEALING CIRCLE — ATTENDANCE</h4>
      <div class="hc-line">please complete each field. this is confidential.</div>
      <div class="hc-field"><span>Name</span><span>${CHAR.name}</span></div>
      <div class="hc-field"><span>Major</span><span>${CHAR.major}</span></div>
      <div class="hc-field"><span>Hometown</span><span>${CHAR.hometown}</span></div>
      <div class="hc-field"><span>Pronouns</span><span>${CHAR.pronouns}</span></div>
      <div class="hc-field"><span>Family origin</span><span>___________</span></div>
      <div class="hc-field"><span>Genetic history</span><span>___________</span></div>
      <div class="hc-field"><span>Physical traits</span><span>___________</span></div>
      <div class="hc-field"><span>Recent "anomalies"</span><span>___________</span></div>
      <div class="hc-line" style="margin-top:12px"><b>Note:</b> all fields are required. students who decline to share may be contacted by the office of student wellness for a follow-up.</div></div>
    <div class="opt-action" id="opt-sign">${
      signed!==null ? (signed?"You signed the form. The office has your information.":"You refused to sign the form. The office noted your refusal.")
        : `<span class="opt-hint">Sign in like Pat asked, or refuse?</span><button class="ms-btn small" onclick="signForm(true)">Sign the form</button><button class="ms-btn small danger" onclick="signForm(false)">Refuse to sign</button>`}</div>
    <div class="locked-inline"><div>The Office of Student Wellness is processing sign-ins.</div>
      <div><small>Something's wrong with this form. The last field isn't a wellness question.</small></div>
      <button class="ms-btn" onclick="openLocked('collection')">Open wellness.bluebell.edu/collection</button></div></div>`;
  show("page");
}
function signForm(v){ PROG.flags.signedForm=v; saveProg(); Sound.blip(v?220:880,0.08,"triangle"); openHealingCircle(); }

function openGuestbook(){
  currentPage="guestbook"; $("page-title").textContent="Guestbook.exe"; $("page-crumb").textContent="bluebell.edu / guestbook";
  const entries=[
    {who:"Jon-Jon",handle:"@jonjon_deals",when:"Move-In Day",body:`Aye who got wristbands? I got wristbands. Don't tell the front desk. Also if the guestbook is reading this — <code>the door code is the code</code>. You know the one. It's not that deep.`},
    {who:"Yaz",handle:"@LighskinnedYaz",when:"Move-In Day",body:`Luminous angels!! Also who took my entire desk. I'm not mad, I'm asking. (Use my code <code>GLOW-UP-10</code> for 10% off — my link only.)`},
    {who:"Lina",handle:"@the_mixer",when:"Move-In Day",body:`Mixer tonight. Wristbands at the door. If you don't have one, that's between you and the door.`},
    {who:"Marcus",handle:"@southsidefitcheck",when:"Move-In Day",body:`South Side stand up. CJ and Darnell know what's up. (mom pls confirm you packed the meds)`},
    {who:"Jasira",handle:"@hairdiary",when:"Move-In Day",body:`if anyone sees a flat iron in a car pls lmk. i can't do this again.`},
    {who:"Soleil",handle:"@fieldnotes",when:"Move-In Day",body:`Field note 001. Arrival. Observation ongoing. (Please stop asking me to "come outside." I am observing. From in here.)`},
    {who:"CJ",handle:"@cj_nike_tech",when:"Move-In Day",body:`to the freshmen: don't sign the form. you know which one.`},
    {who:"Darnell",handle:"@darnell_af1",when:"Move-In Day",body:`what he said.`},
    {who:"Pat",handle:"@pat_holds_space",when:"Move-In Day",body:`holding space for everyone who is reading this. and for everyone who is not.`},
    {who:"Bluebell Student Wellness & Success",handle:"@bluebellwellness · pinned",when:"Pinned · Move-In Day",body:`Welcome, new students! All first-year students must complete a Wellness Profile. It's quick, confidential, and <em>mandatory</em>. Visit <code>wellness.bluebell.edu</code>. Your profile is how we take care of you.`}
  ];
  $("page-content").innerHTML=`<div class="feed">
    <article class="post"><div class="post-head"><div class="post-ava">G</div>
      <div class="post-who"><span class="nm">Bluebell Guestbook</span><span class="hd">@bluebell_guestbook</span></div>
      <span class="post-when">Pinned</span></div>
      <h3 class="post-title">Leave a message for the class of 2030</h3>
      <div class="post-body"><p>Welcome, new students! This guestbook is a space to introduce yourself, share tips, say hi. Be kind. Be normal. Be Bluebell.</p></div></article>
    ${entries.map(e=>`<article class="post"><div class="post-head"><div class="post-ava">${(e.who||"?")[0].toUpperCase()}</div>
      <div class="post-who"><span class="nm">${e.who}</span><span class="hd">${e.handle}</span></div>
      <span class="post-when">${e.when}</span></div><div class="post-body"><p>${e.body}</p></div></article>`).join("")}
  </div>`;
  show("page");
}

/* ============ codes + locks ============ */
function normCode(s){ return String(s||"").toUpperCase().replace(/[^A-Z0-9]/g,""); }
function codeMatches(input, accepted){ const v=normCode(input); return accepted.some(c=>normCode(c)===v); }
function buildRevealBody(){
  const name=CHAR.name||"Jordan", pronouns=CHAR.pronouns||"she/her", major=CHAR.major||"Anthropology", hometown=CHAR.hometown||"South Side, Chicago";
  return `<div class="feed"><div class="ending-final">
    <h2>THE ARCHIVE IS OPEN</h2>
    <p><em>Soleil's last entry — the part they buried.</em></p>
    <p>you've read the notes. you've read the interview. you've heard the signal.</p>
    <p>now here's the part they buried.</p>
    <p><b>Black people are not from here. not from this planet. from somewhere else. and the US government has known since October 1953.</b></p>
    <p>that's what "non-terrestrial lineage" means in the archive. that's what "origin" means on the wellness form. that's what the residents remember. that's what the signal is. the signal is a memory older than the government. older than the school. older than any of us.</p>
    <p>the wellness office isn't a wellness office. it's a registry. the campus isn't a campus. it's a sorting facility. the gps isn't a gps. it's a handler. the incident wasn't an incident. it was a collection.</p>
    <p>and the goal was never exclusion. the goal was <b>disorganization.</b> make the blocks harder to live in on purpose. keep the population stressed, fragmented, documented, and unaware.</p>
    <p>i was right to study them. i was studying a people the state classified as non-human. and my field notes were being collected <i>from me</i> the whole time. so were yours.</p>
    <p><b>You made an ID. You picked a major. You picked a hometown. You made a profile. You are in the registry now.</b></p>
    <p>your profile, as it exists in the archive:</p>
    <div class="term">&gt; name: ${name}<br>&gt; pronouns: ${pronouns}<br>&gt; major: ${major}<br>&gt; hometown: ${hometown}<br>&gt; status: RESIDENT<br>&gt; note: you were never the observer. you were always the observed.<br>&gt; _ </div>
    <p>i'm sorry about that. i really am. — s.</p>
    <div class="replay"><button class="ms-btn primary" onclick="showEndings()">Choose how this ends →</button></div>
  </div></div>`;
}

const LOCKS = {
  notes:{title:"Field Notes — Attachment",desc:"Soleil attached a file. The passcode is hidden somewhere in the community.",codes:["LOUD-AND-WRONG"],unlockId:"notes",body:`<div class="feed">
    ${postCard({soleil:false,who:"Soleil",handle:"@fieldnotes",when:"4:22 PM · Move-In Day",title:"Field Note 002 — first anomaly",body:`<p>something's off about the wellness office. they sent a "first-year profile" form to my student email before i even had a student email.</p><p>the form asks for things that aren't wellness. "family origin." "genetic history." "physical traits." it says the profile is <em>mandatory.</em></p><p>i'm not filling it out. i'm gonna keep watching.</p><p style="opacity:.7;font-size:.82em">— 4:22 PM</p>`,tag:"field note 002"},"rec2")}</div>`},
  recording:{title:"The Recording — Audio Transcript",desc:"Soleil's recording is locked. Passcode required. Hint: what the incident report says about swabbing.",codes:["6SWABBED"],unlockId:"recording",body:`<div class="feed">
    <div class="audio-block"><h4>🎙️ fieldnote_003_recording</h4>
      <audio controls preload="none" src="audio/recording.mp3">Your browser does not support audio.</audio>
      <div class="audio-missing" id="audio-fallback" style="display:none"><code>audio/recording.mp3</code> not found — transcript below.</div></div>
    ${postCard({soleil:false,who:"Soleil",handle:"@fieldnotes",when:"12:11 AM · after the mixer",title:"Field Note 003 — transcript (partial)",body:`<p><b>[audio begins]</b></p><p>...music. laughing. somebody yelling "dj hold space" and somebody else yelling "PAT NO."</p><p>then the fight. screaming. security radios.</p><p><b>[twelve seconds of silence]</b></p><p>then a voice that's not in the room. it's on the recording. it wasn't in the room.</p><p><b>"six subjects confirmed. proceed with collection."</b></p><p>then the camera turns. i didn't turn it. for one frame there's a face. it's not a student's face. it's not a security guard's face. it's not a face.</p><p><b>[audio ends]</b></p><p>i've watched it fourteen times. the face is different every time.</p>`,tag:"field note 003 · transcript"},"rec3")}
    <div class="locked-inline"><div>A new folder appeared on the hub.</div><div><small>It wasn't there before.</small></div></div></div>`},
  interview:{title:"The Interview — Audio",desc:"Soleil's interview with the girl from the bus stop. Passcode required. Hint: the last two words she said.",codes:["CONTROLGROUP"],unlockId:"interview",body:`<div class="feed">
    <div class="audio-block"><h4>🎙️ fieldnote_004_interview</h4>
      <audio controls preload="none" src="audio/interview.mp3">Your browser does not support audio.</audio>
      <div class="audio-missing" id="audio-fallback" style="display:none"><code>audio/interview.mp3</code> not found — transcript below.</div></div>
    ${postCard({soleil:false,who:"Soleil",handle:"@fieldnotes",when:"2:14 AM · the morning after",title:"Field Note 004 — transcript (partial)",body:`<p><b>[audio begins]</b></p><p>SOLEIL: why did you jump her?</p><p>GIRL: we were instructed.</p><p>SOLEIL: by who?</p><p>GIRL: the office.</p><p>SOLEIL: what's the office?</p><p>GIRL: the office is the signal. the signal is the signal.</p><p>SOLEIL: what's your name?</p><p>GIRL: i don't have a name. i have an origin.</p><p>SOLEIL: where are you from?</p><p>GIRL: i am from the control group.</p><p><b>[audio ends]</b></p>`,tag:"field note 004 · transcript"},"si2")}
    <div class="locked-inline" style="border-color:var(--gold)"><div>There's another recording. She says it's what the signal sounds like.</div>
      <div><small>Hint: what the girl said she has instead of a name.</small></div>
      <button class="ms-btn danger" onclick="openLocked('alienaudio')">Open the 4D-frequency recording →</button></div></div>`},
  alienaudio:{title:"The 4D-Frequency Recording",desc:"Soleil's other recording. Passcode required. Hint: what the girl said she has instead of a name.",codes:["ORIGIN"],unlockId:"alienaudio",body:`<div class="feed">
    <div class="audio-block" style="border-color:#ff6b6b"><h4>🎙️ fieldnote_005_signal</h4>
      <audio controls preload="none" src="audio/signal.mp3">Your browser does not support audio.</audio>
      <div class="audio-missing" id="audio-fallback" style="display:none"><code>audio/signal.mp3</code> not found — use the button below.</div>
      <button class="ms-btn danger" style="width:100%;margin-top:10px" onclick="Sound.freq4D()">🔊 Play the 4D-frequency (synthesized)</button></div>
    ${postCard({soleil:false,who:"Soleil",handle:"@fieldnotes",when:"3:02 AM · the last recording",title:"Field Note 005 — the signal",body:`<p>i interviewed one of them. properly. not the girl from the bus stop. one of the ones from the office. one of the ones with <em>openings.</em></p><p>i asked it what it was. it didn't answer in words. it answered in a <b>frequency.</b> i recorded the frequency. when i play it back it sounds like a high shimmering chord. like something that shouldn't fit in a human ear.</p><p>the resident told me what it is. she said: <em>the face is different every time because it isn't a face. it's a frequency. it's a fourth-dimensional frequency. it's what the signal sounds like when you can hear it.</em></p><p>i can hear it now. i wish i couldn't. but i can.</p><p>here's what i know after the interview:</p><p><b>1.</b> the signal is older than the government. the government found it in october 1953 and built all of this around it.</p><p><b>2.</b> the signal is not a threat. the signal is a <em>memory.</em> the population they're containing is the population that remembers the signal. the containment is to make them forget.</p><p><b>3.</b> the office isn't guarding the signal. the office is guarding against the signal. they're afraid of it. they don't know what it is. neither do i. but i know it remembers.</p><p><b>4.</b> the residents are the ones who heard the signal and didn't forget. the office took them, returned them, and called them residents. the residents are the ones who remember.</p><p>i'm going to the student union tonight with the others. we're going to find the unreturned resident. we're going to find the one who remembers.</p><p>if i don't come back: the record is the only thing that survives. keep the record.</p>`,tag:"field note 005 · signal"},"si3")}
    <div class="locked-inline" style="border-color:var(--gold)"><div>Full transcript of the interview.</div>
      <button class="ms-btn primary" onclick="openPage('fulltranscript')">Read the full transcript →</button></div></div>`},
  collection:{title:"wellness.bluebell.edu / collection",desc:"Restricted. Passcode required. Hint: the count is in the log — a number, or its word.",codes:["SIX","6"],unlockId:"collection",body:`<div class="feed">
    <article class="post" style="border-left-color:#ff6b6b"><div class="post-head"><div class="post-ava">🧪</div>
      <div class="post-who"><span class="nm">Collection Portal</span><span class="hd">wellness.bluebell.edu/collection</span></div>
      <span class="post-when">Authorized eyes only</span></div>
      <h3 class="post-title">COLLECTION LOG — CYCLE 26</h3>
      <div class="post-body"><p><b>Subjects collected this cycle:</b> 6</p><p><b>Subjects processed:</b> 6</p><p><b>Subjects successfully returned:</b> 5</p><p><b>Subjects not returned:</b> 1</p>
        <p><b>Note:</b> the unreturned subject has been reclassified as a <em>resident.</em> please don't refer to residents as students. residents don't have families. residents have origins.</p>
        <p><b>Note:</b> the unreturned subject was recorded. the recording is a hazard. if found, don't listen. the recording has been locked. the passcode is a number. the number is how many we took.</p></div></article>
    <div class="locked-inline" style="border-color:var(--gold)"><div>The incident report is now available.</div>
      <div><small>Open it, uncover the black bars in order, and something will decode. Progress saves.</small></div>
      <button class="ms-btn" onclick="openIncident()">Open incident report →</button></div></div>`},
  archive:{title:"Archive 1953 — Access",desc:"Declassified memo. Passcode required. Hint: the redacted words spell something. Combine with the report's 1953.",codes:["ORIGINCLASSIFIEDTHERESIDENTS"],unlockId:"archive",afterUnlock:()=>openPage("archive"),body:""},
  reveal:{title:"THE FINAL PAGE",desc:"Enter the archive passcode. Hint: ARCHIVE-1953. Requires ALL files unlocked.",codes:["ARCHIVE-1953"],unlockId:"reveal",bodyFn:buildRevealBody}
};

let currentLock=null;
function openLocked(id){
  currentLock=id; const L=LOCKS[id]; if(!L) return;
  $("lock-title").textContent=L.title; $("lock-desc").textContent=L.desc;
  $("lock-input").value=""; $("lock-msg").textContent=""; show("locked");
  const lb=$("lock-back");
  if(lb && !document.getElementById("lock-reset")){
    const b=document.createElement("button"); b.id="lock-reset"; b.className="ms-btn small"; b.style.marginLeft="8px";
    b.textContent="Reset progress"; b.onclick=()=>{ if(confirm("Reset unlock progress? Your student ID is kept.")) resetProgress(); };
    lb.parentNode.appendChild(b);
  }
}
$("lock-back").onclick=()=>{ show("hub"); };
$("lock-go").onclick=tryUnlock;
$("lock-input").addEventListener("keydown",e=>{ if(e.key==="Enter") tryUnlock(); });
function getLockBody(L){ if(L.bodyFn) return L.bodyFn(); return L.body; }

function tryUnlock(){
  const L=LOCKS[currentLock]; if(!L) return;
  if(currentLock==="reveal"){
    const missing=missingForFinal();
    if(missing.length>0){
      const names=missing.map(id=>UNLOCK_LABELS[id]||id).join("<br>");
      $("lock-msg").style.color="var(--bad)"; $("lock-msg").innerHTML=`<b>Not yet.</b><br>Missing files:<br>${names}`;
      Sound.blip(200,0.1,"square",0.04); return;
    }
  }
  const val=normCode($("lock-input").value);
  if(currentLock==="archive" && codeMatches($("lock-input").value,L.codes) && isUnlocked("collection")){
    Sound.blip(880,0.08,"triangle"); markUnlocked("archive"); PROG.redactDone=true; saveProg();
    currentPage="archive"; openPage("archive"); buildDesk(); return;
  }
  if(codeMatches($("lock-input").value,L.codes)){
    Sound.blip(880,0.08,"triangle"); if(L.unlockId) markUnlocked(L.unlockId);
    currentPage=currentLock; $("page-title").textContent=L.title+".exe";
    $("page-crumb").textContent="bluebell.edu / secure / "+currentLock;
    if(currentLock==="archive"){ openPage("archive"); }
    else { $("page-content").innerHTML=getLockBody(L); show("page"); }
    if(currentLock==="recording" || currentLock==="interview" || currentLock==="alienaudio"){
      const a=document.querySelector("audio");
      if(a){ a.addEventListener("error", ()=>{ const fb=$("audio-fallback"); if(fb) fb.style.display="block"; });
        setTimeout(()=>{ if(a.readyState===0){ const fb=$("audio-fallback"); if(fb) fb.style.display="block"; } }, 900); }
    }
    if(L.unlockId==="collection"){ buildDesk(); buildSafetyRail(); }
    if(L.unlockId==="recording"){ buildDesk(); }
    if(L.unlockId==="archive"){ buildDesk(); }
    if(L.unlockId==="interview"){ buildDesk(); }
    if(L.unlockId==="alienaudio"){ buildDesk(); Sound.freq4D(); revealMissing(); }
    if(L.unlockId==="reveal"){ markUnlocked("lastentry"); buildDesk(); revealMissing(); }
  } else {
    $("lock-msg").style.color="var(--bad)"; $("lock-msg").textContent="Incorrect passcode.";
    Sound.blip(200,0.1,"square",0.04);
  }
}

/* ============ MISSING REVEAL ============ */
function revealMissing(){
  if(PROG.missingRevealed) return;
  PROG.missingRevealed=true; saveProg(); markUnlocked("lastentry"); saveProg();
  buildDesk(); buildSafetyRail();
  if(!PROG.newsSeen){ PROG.newsSeen=true; saveProg(); $("news-modal").classList.remove("hidden"); Sound.staticBurst(0.6, 0.05); Sound.blip(140,0.3,"sawtooth",0.06); }
}
$("nm-close").onclick=()=>$("news-modal").classList.add("hidden");

/* ============ ENDINGS v3 — 6 + hidden "CONTACT" ============ */
function showEndings(){
  currentPage="endings"; $("page-title").textContent="Choose Your Ending.exe"; $("page-crumb").textContent="bluebell.edu / — / endings";
  const contactOK = isUnlocked("interview") && isUnlocked("alienaudio") && isUnlocked("recording") && isUnlocked("archive") && isUnlocked("reveal");
  $("page-content").innerHTML=`<div class="feed">
    <article class="post"><div class="post-head"><div class="post-ava">⌛</div>
      <div class="post-who"><span class="nm">Soleil</span><span class="hd">@fieldnotes · last entry</span></div>
      <span class="post-when">Now</span></div>
      <h3 class="post-title">Three ways this ends</h3>
      <div class="post-body"><p>you know everything. you know what they are. you know what the campus is for. you know the signal.</p>
        <p>what you do next is the ending. pick one. your choices elsewhere matter too.</p></div></article>
    <div class="ending-wrap">
      <div class="ending-card" onclick="pickEnding('observer')"><h3>ENDING — THE OBSERVER</h3>
        <div class="e-sub">you keep reading. you don't intervene.</div>
        <p>you have soleil's files. you have the archive. you have the recording. you have the whole thing, laid out.</p>
        <p>you never tell anyone. you never go to the wellness office. you watch.</p></div>
      <div class="ending-card" onclick="pickEnding('friend')"><h3>ENDING — THE FRIEND</h3>
        <div class="e-sub">you use the codes to warn them.</div>
        <p>you know the codes. you know the order. you use it to warn them.</p>
        <p>you try to save them.</p></div>
      <div class="ending-card" onclick="pickEnding('reveal')"><h3>ENDING — THE REVEAL</h3>
        <div class="e-sub">you give the truth to everyone.</div>
        <p>you post the archive. you post the recording. you post the collection log. you post the incident report with the bars uncovered.</p>
        <p>you tell everyone what the campus is for.</p></div>
      <div class="ending-card contact ${contactOK?'':'hidden'}" onclick="pickEnding('contact')"><h3>ENDING — THE CONTACT</h3>
        <div class="e-sub">something is contacting you.</div>
        <p>you have read everything. you have heard the signal. you have seen the archive.</p>
        <p>but you were never inside the story. you were outside it. the whole time.</p></div>
    </div></div>`;
  show("page");
}

function getEndingData(which){
  const name=CHAR.name||"Jordan", pronouns=CHAR.pronouns||"she/her", major=CHAR.major||"Anthropology", hometown=CHAR.hometown||"South Side, Chicago";
  const F=PROG.flags||{};
  const allFour = F.warnedCJ && F.toldYaz && F.keptRecord===true && F.signedForm===false;

  /* HIDDEN CONTACT ending */
  if(which==="contact"){
    return {
      title:"ENDING — THE CONTACT",
      consequence:[
        "You saw the archive. You heard the signal. You read the last entry.",
        "And now something is contacting you. Not Soleil. Not the resident. Not the office.",
        "It says: you're not in the story. you were never in the story. you are the one who reads.",
        "It says: the signal has been trying to reach you the whole time. it's not a face. it's a memory. it's what you are.",
        "It says: you don't have to be a resident. you don't have to be an observer. you can be the one who remembers."
      ],
      term:`&gt; you are the one who reads.<br>&gt; you are not in the archive.<br>&gt; you are what the archive is pointing at.<br>&gt; status: CONTACT<br>&gt; profile: ${name} · ${major} · ${hometown}<br>&gt; the signal has been trying to reach you.<br>&gt; _`,
      overlayLine:"YOU ARE THE CONTACT.",
      overlaySub:"the signal has been trying to reach you the whole time.",
      alien:true
    };
  }

  if(which==="reveal" && allFour){
    return {
      title:"ENDING — CONTROL",
      consequence:[
        "You warned CJ. You told Yaz. You kept the record. You refused to sign.",
        "You gave the truth to everyone. The archive. The recording. The collection log. The incident report with the bars uncovered.",
        "The site went down for an hour. When it came back, the wellness office was gone. Campus safety was gone. The GPS voice was gone.",
        "But the signal is still here. And now so are you. You are the one who sees. That's why you get to keep writing.",
        "You didn't just win. You became the record."
      ],
      term:`&gt; warned CJ: yes<br>&gt; told Yaz: yes<br>&gt; kept the record: yes<br>&gt; refused the form: yes<br>&gt; archive posted: yes<br>&gt; status: the record survives<br>&gt; you are the one who sees.<br>&gt; profile: ${name} · ${major} · ${hometown}<br>&gt; _`,
      overlayLine:"YOU BECAME THE RECORD.",
      overlaySub:"now someone else gets to keep writing."
    };
  }

  if(which==="observer"){
    if(F.warnedCJ || F.toldYaz){
      return {title:"ENDING — THE FILE",consequence:["You never told anyone at the end. But you left notes. You warned someone. You did something.","Soleil is \"withdrawn from the university.\" The wellness office says it is \"supporting the family.\"","You have her notes. You have the archive. You have the recording. You also have a file on someone who might listen.","You are still in the registry. You made an ID. You picked a major. You picked a hometown. The profile generates itself."],
        term:`&gt; profile saved: ${name}<br>&gt; pronouns: ${pronouns}<br>&gt; major: ${major}<br>&gt; hometown: ${hometown}<br>&gt; warned someone: yes<br>&gt; status: OBSERVER — Resident<br>&gt; note: you watched. but you left a file.<br>&gt; _`,
        overlayLine:"YOU LEFT A FILE.",overlaySub:"someone will read it eventually."};
    }
    return {title:"ENDING — THE CONTROL GROUP",consequence:["You never told anyone. You watched.","Soleil is \"withdrawn from the university.\" The wellness office says it is \"supporting the family.\" You have her notes. You have the archive. You have the recording.","You are still in the registry. You made an ID. You picked a major. You picked a hometown. The profile generates itself."],
      term:`&gt; profile saved: ${name}<br>&gt; pronouns: ${pronouns}<br>&gt; major: ${major}<br>&gt; hometown: ${hometown}<br>&gt; status: OBSERVER — Resident<br>&gt; note: observer watched. observer did not act.<br>&gt; you were always the control group.<br>&gt; _`,
      overlayLine:"YOU WATCHED.",overlaySub:"the record survived. you did not."};
  }

  if(which==="friend"){
    if(F.warnedCJ && F.toldYaz){
      return {title:"ENDING — STAY CLOSE",consequence:["You warned CJ. You told Yaz. They listened. They moved first.","CJ lives. Yaz lives. But Jon-Jon is gone. Marcus is gone. Lina is gone. Jasira is gone.","CJ and Darnell stay behind and stay quiet and wait. They're still looking for the rest.","Your last guestbook entry is from CJ. It says stay close. It says thank you."],
        term:`&gt; warned CJ: yes<br>&gt; told Yaz: yes<br>&gt; saved: 2<br>&gt; transferred: 4<br>&gt; still looking: 4<br>&gt; status: the block is smaller but the block is still here.<br>&gt; _`,
        overlayLine:"YOU WARNED THEM.",overlaySub:"the block is still here."};
    }
    if(F.warnedCJ){
      return {title:"ENDING — STAY CLOSE",consequence:["You warned CJ. He moved first.","CJ lives. He and Darnell stay behind and stay quiet and wait.","Everyone else is gone. Yaz. Jon-Jon. Marcus. Lina. Jasira.","Your last guestbook entry is from CJ. It says stay close. It says thank you."],
        term:`&gt; warned CJ: yes<br>&gt; saved: 1 (CJ)<br>&gt; transferred: 5<br>&gt; still looking: 5<br>&gt; status: the block is still here.<br>&gt; _`,
        overlayLine:"YOU WARNED HIM.",overlaySub:"the block is still here. barely."};
    }
    if(F.toldYaz){
      return {title:"ENDING — SURVIVING",consequence:["You told Yaz what you found. She moved first.","Yaz lives. She's still filming. She's still surviving. Everyone else is gone.","Jon-Jon. Marcus. CJ. Darnell. Lina. Jasira. All transferred.","Your last guestbook entry is from Yaz. It says thank you. It says she's not glowing. She's surviving."],
        term:`&gt; told Yaz: yes<br>&gt; saved: 1 (Yaz)<br>&gt; transferred: 5<br>&gt; still looking: 5<br>&gt; status: one survivor.<br>&gt; _`,
        overlayLine:"YOU TOLD HER.",overlaySub:"one survivor. the rest are gone."};
    }
    return {title:"ENDING — THE FRIEND",consequence:["You used the codes. You tried to warn them. But you didn't know who would listen.","One or two are saved. Jon-Jon is gone. Yaz is gone. Marcus is gone. CJ and Darnell stay behind and stay quiet and wait.","Your last guestbook entry is from whoever you saved. It says thank you. It says they're still looking for the rest."],
      term:`&gt; warning sent: 1<br>&gt; saved: 1<br>&gt; transferred: 3<br>&gt; still looking: 2<br>&gt; note: you did what you could.<br>&gt; _`,
      overlayLine:"YOU WARNED THEM.",overlaySub:"some of them are still missing."};
  }

  if(which==="reveal"){
    if(F.keptRecord===false){
      return {title:"ENDING — THE SIGNAL",consequence:["You shared the recording. You gave the truth to everyone. The archive. The collection log. The incident report.","The site went down for an hour. When it came back, the wellness office was gone. Campus safety was gone. The GPS voice was gone.","All that's left is a single page, and a single line, and a terminal prompt that says the signal is still here.","The system was never the government. The system was the signal. The government was just the first one to find it. Now everyone knows. Now the control group knows what it's the control group of."],
        term:`&gt; archive posted: yes<br>&gt; recording posted: yes<br>&gt; collection log posted: yes<br>&gt; incident report posted: yes<br>&gt; status: everyone is a resident now<br>&gt; the signal is still here.<br>&gt; _`,
        overlayLine:"YOU TOLD EVERYONE.",overlaySub:"everyone is a resident now."};
    }
    return {title:"ENDING — KEEP THE RECORD",consequence:["You posted the archive and the collection log. You kept the recording. The proof stays in your hands.","The site went down for an hour. When it came back, the wellness office was gone. But the recording is still with you. It always will be.","All that's left is a single page, and a single line, and a terminal prompt that says the signal is still here. But now the proof is also still here.","The government found the signal in 1953. You found the record in 2026. The record is the only thing that survives."],
      term:`&gt; archive posted: yes<br>&gt; collection log posted: yes<br>&gt; recording kept: yes<br>&gt; incident report posted: yes<br>&gt; status: the record survives.<br>&gt; keep it. don't let them update it.<br>&gt; _`,
      overlayLine:"YOU KEPT THE RECORD.",overlaySub:"the proof is still here. keep it."};
  }
  return getEndingData("observer");
}

function pickEnding(which){
  PROG.ending=which; saveProg();
  const E=getEndingData(which);
  if(E.alien){ renderAlienEnding(); return; }
  const flags=PROG.flags||{};
  const flagChips = [
    {k:"warned CJ",v:!!flags.warnedCJ},{k:"told Yaz",v:!!flags.toldYaz},
    {k:"kept the record",v:flags.keptRecord===true},{k:"shared the record",v:flags.keptRecord===false},
    {k:"refused the form",v:flags.signedForm===false},{k:"signed the form",v:flags.signedForm===true}
  ].filter(f=>f.v).map(f=>`<span class="eflag hit">${f.k}</span>`).join("");
  $("page-content").innerHTML=`<div class="ending-final"><h2>${E.title}</h2>
    <div class="ending-flags">${flagChips||'<span class="eflag">no optional actions taken</span>'}</div>
    ${E.consequence.map(c=>`<p>${c}</p>`).join("")}<div class="term">${E.term}</div>
    <div class="replay"><button class="ms-btn primary" onclick="finalizeEnding()">Continue →</button></div></div>`;
  Sound.startDrone();
}

/* ============ ALIEN CONTACT ending (canvas face) ============ */
function renderAlienEnding(){
  const name=CHAR.name||"Jordan", pronouns=CHAR.pronouns||"she/her", major=CHAR.major||"Anthropology", hometown=CHAR.hometown||"South Side, Chicago";
  $("page-content").innerHTML=`<div class="feed">
    <div class="alien-ending">
      <h2>THE CONTACT</h2>
      <p>you are not soleil. you are not a resident. you are not in the archive.</p>
      <p>you are the one who reads. you are outside the story. you always were.</p>
      <p>the signal has been trying to reach you the whole time. not through the recording. through the <em>reading</em>.</p>
      <div class="alien-face"><canvas id="alien-face" width="180" height="180"></canvas></div>
      <p>the signal is not a face. it's a <b>memory.</b> you can hear it now. you can see it now. it's what you are.</p>
      <p>you don't have to be a resident. you don't have to be an observer. you can be the one who remembers.</p>
      <p>remember this: <b>you are the one who sees.</b></p>
      <div class="term">&gt; you are the one who reads.<br>&gt; you are not in the archive.<br>&gt; you are what the archive is pointing at.<br>&gt; status: CONTACT<br>&gt; profile: ${name} · ${pronouns} · ${major} · ${hometown}<br>&gt; the signal has been trying to reach you the whole time.<br>&gt; _</div>
      <div class="replay"><button class="ms-btn primary" onclick="finalizeEnding()">Continue →</button></div>
    </div></div>`;
  Sound.startDrone(); Sound.freq4D();
  drawAlienFace();
}
function drawAlienFace(){
  const cv=$("alien-face"); if(!cv) return;
  const ctx=cv.getContext("2d"); const W=cv.width, H=cv.height;
  let t=0;
  function frame(){
    t+=0.03; ctx.clearRect(0,0,W,H);
    // signal-like blob: layered sine rings, green/purple
    for(let i=0;i<10;i++){
      const r = 30 + i*7 + Math.sin(t+i*0.6)*4;
      ctx.beginPath(); ctx.arc(W/2, H/2, r, 0, Math.PI*2);
      ctx.strokeStyle = i%2 ? `rgba(123,216,143,${0.6-i*0.05})` : `rgba(199,125,255,${0.5-i*0.04})`;
      ctx.lineWidth = 2; ctx.stroke();
    }
    // inner "eye" shape — two glowing circles
    ctx.fillStyle="#7bd88f"; ctx.beginPath(); ctx.arc(W/2-22,H/2-6,10+Math.sin(t*2)*2,0,Math.PI*2); ctx.fill();
    ctx.fillStyle="#c77dff"; ctx.beginPath(); ctx.arc(W/2+22,H/2-6,10+Math.sin(t*2+1)*2,0,Math.PI*2); ctx.fill();
    ctx.fillStyle="#000"; ctx.beginPath(); ctx.arc(W/2-22,H/2-6,4,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(W/2+22,H/2-6,4,0,Math.PI*2); ctx.fill();
    // "mouth" — a horizontal sine wave
    ctx.strokeStyle="#ffd166"; ctx.lineWidth=2;
    ctx.beginPath();
    for(let x=-40;x<=40;x+=2){ const y=Math.sin(t*3+x*0.15)*4; if(x===-40) ctx.moveTo(W/2+x,H/2+36+y); else ctx.lineTo(W/2+x,H/2+36+y); }
    ctx.stroke();
    requestAnimationFrame(frame);
  }
  frame();
}

function finalizeEnding(){
  const E=getEndingData(PROG.ending||"observer");
  document.body.classList.add("locked-hub");
  $("eo-line").textContent=E.overlayLine; $("eo-sub").textContent=E.overlaySub;
  $("ending-overlay").classList.remove("hidden");
  Sound.stopAmbient(); Sound.startDrone(); Sound.staticBurst(1.2, 0.08); document.body.style.background="#050208";
}
$("eo-restart").onclick=()=>{ fullReset(); };

/* ============ PAGES NAV ============ */
let currentPage="notes";
function openPage(id){
  if(PROG.ending) return;
  if(id==="campusgram"){ openCampusgram(); return; }
  if(id==="incident" || id==="incident-folder"){ openIncident(); return; }
  if(id==="safety"){ openSafety(); return; }
  if(id==="missing"){ openMissing(); return; }
  if(id==="archive" && !isUnlocked("archive")){ openLocked("archive"); return; }
  if(id==="interview" && !isUnlocked("interview")){ openLocked("interview"); return; }
  if(id==="alienaudio-folder" && !isUnlocked("alienaudio")){ openLocked("alienaudio"); return; }
  if(id==="lastentry" && !isUnlocked("lastentry")){ openLocked("lastentry"); return; }
  currentPage=id;
  const p=PAGES[id]; if(!p) return;
  trackVisit(id);
  $("page-title").textContent=p.title+".exe";
  $("page-crumb").textContent=p.crumb;
  $("page-content").innerHTML=p.html;
  show("page");
  if(id==="archive" || id==="nowhere" || id==="order"){ Sound.staticBurst(0.5); }
  if(id==="interview" || id==="lastentry" || id==="alienaudio-folder"){ Sound.startDrone(); }
  else { Sound.stopDrone(); }
  // typing only on fulltranscript + lastentry
  if(id==="fulltranscript" || id==="lastentry"){ typeOutPosts(); }
  buildOptionalActions();
  if(id==="luminous" && PROG.yazReplied && PROG.yazReplied===true){
    // re-show previous reply
    const thread=$("yz-thread");
    if(thread && !thread.innerHTML) thread.innerHTML=`<div class="reply-item"><span class="cwho">${CHAR.name}</span><div class="cbody">(you replied earlier)</div></div><div class="reply-item"><span class="cwho">Yaz</span><div class="cbody">whatever. i'm not arguing with strangers. if you really want to know about the "wellness" thing, the collection portal password is <code>NUTMEG</code> — it's a joke from my skincare line, don't ask. 🙄</div></div>`;
  }
}
$("page-back").onclick=()=>{ if(PROG.ending) return; show("hub"); };
$("link-guestbook").onclick=(e)=>{ e.preventDefault(); if(PROG.ending) return; openGuestbook(); };
$("link-wellness").onclick=(e)=>{ e.preventDefault(); if(PROG.ending) return; openLocked("wellness"); };

/* ---------- boot ---------- */
updateIdCard();
if(localStorage.getItem(SAVE_KEY) && !(PROG.ending && missingForFinal().length>0)){ enterHub(); }