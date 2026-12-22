/* ================= Cocoa Butter — Bluebell Community Hub v6 (complete) =================
   Full mystery, v6:
   - Click redacted bars in the incident report IN ORDER → reveals a word
   - Word unlocks the 1953 archive memo
   - ??? folder deepens after the archive
   - Order-dependent hidden page (visit 4 pages in sequence)
   - Final reveal + 3 endings (Observer / Friend / Reveal)
   ========================================================================== */
const $ = id => document.getElementById(id);

const CHAR = { name:"Jordan", pronouns:"she/her", hometown:"South Side, Chicago", major:"Anthropology", photo:null };

function show(id){
  document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));
  $(id).classList.add("active");
}
const SAVE_KEY="cocoa_butter_player_v6";
function savePlayer(){ try{ localStorage.setItem(SAVE_KEY, JSON.stringify(CHAR)); }catch(e){} }
function loadPlayer(){ try{ const raw=localStorage.getItem(SAVE_KEY); if(raw) Object.assign(CHAR, JSON.parse(raw)); }catch(e){} }
loadPlayer();

const PROG_KEY="cocoa_butter_progress_v6";
let PROG = { unlocked:{}, visited:[], order:{}, redactClicks:0, redactOrder:[] };
try{ const raw=localStorage.getItem(PROG_KEY); if(raw) PROG=Object.assign(PROG, JSON.parse(raw)); }catch(e){}
function saveProg(){ try{ localStorage.setItem(PROG_KEY, JSON.stringify(PROG)); }catch(e){} }
function isUnlocked(id){ return !!PROG.unlocked[id]; }
function markUnlocked(id){ PROG.unlocked[id]=true; saveProg(); }

/* track page visits for the order puzzle */
const ORDER_SEQ = ["notes","luminous","cj","incident"]; // must be visited in this order (after first opens)
function trackVisit(id){
  PROG.visited.push(id);
  // check if the last 4 visited match the order sequence exactly
  const n = PROG.visited.length;
  if(n >= 4){
    const last4 = PROG.visited.slice(n-4);
    if(last4.join(",")===ORDER_SEQ.join(",")){
      PROG.orderDone = true; saveProg();
    }
  }
  saveProg();
}

$("f-name").value=CHAR.name;
$("f-pronouns").value=CHAR.pronouns;
$("f-hometown").value=CHAR.hometown;
$("f-major").value=CHAR.major;

function updateIdCard(){
  const name=($("f-name").value||"Jordan").trim()||"Jordan";
  $("id-name").textContent=name;
  $("id-line").textContent=$("f-major").value;
  $("id-line2").textContent=$("f-hometown").value;
  $("id-monogram").textContent=name[0].toUpperCase();
}
["f-name","f-pronouns","f-hometown","f-major"].forEach(id=>{
  $(id).addEventListener("input", updateIdCard);
  $(id).addEventListener("change", updateIdCard);
});
$("f-photo").addEventListener("change", e=>{
  const file=e.target.files && e.target.files[0]; if(!file) return;
  const reader=new FileReader();
  reader.onload=()=>{
    CHAR.photo=reader.result;
    const img=$("id-img"); img.src=CHAR.photo; img.style.display="block";
    $("id-monogram").style.display="none";
  };
  reader.readAsDataURL(file);
});
$("f-go").onclick=()=>{
  CHAR.name=($("f-name").value||"Jordan").trim()||"Jordan";
  CHAR.pronouns=$("f-pronouns").value;
  CHAR.hometown=$("f-hometown").value;
  CHAR.major=$("f-major").value;
  savePlayer();
  enterHub();
};

/* ---------- Hub ---------- */
function enterHub(){
  show("hub");
  $("hub-hello").textContent="Welcome, "+CHAR.name;
  $("hub-meta").textContent=CHAR.major+" · "+CHAR.hometown;
  const av=$("hub-avatar");
  if(CHAR.photo){ av.textContent=""; av.style.backgroundImage=`url(${CHAR.photo})`; }
  else { av.style.backgroundImage="none"; av.textContent=CHAR.name[0].toUpperCase(); }
  buildDesk();
  buildSafetyRail();
  buildCgramRail();
}

const BASE_HUBS = [
  {id:"notes",     icon:"📓", title:"Field Notes",          desc:"Soleil's research log. Start here.", corner:"📎"},
  {id:"deals",     icon:"💸", title:"Deals",                desc:"Jon-Jon's not-to-be-missed offers.", corner:"🔥"},
  {id:"luminous",  icon:"✨", title:"Luminous",             desc:"@LighskinnedYaz — beauty & wellness.", corner:"📸"},
  {id:"bop",       icon:"🎉", title:"Your Campus Bop",      desc:"Lina's party calendar. Zero responsibility.", corner:"🥂"},
  {id:"southside", icon:"👟", title:"South Side Fit Check", desc:"Marcus. Trust the fit.", corner:"🧢"},
  {id:"hairdiary", icon:"💇🏾", title:"Hair Diary",          desc:"Jasira's leave-out survival guide.", corner:"🔥"},
  {id:"cj",        icon:"🧢", title:"CJ",                    desc:"South Side. Knows the block.", corner:"👀"},
  {id:"darnell",   icon:"👟", title:"Darnell",               desc:"CJ's right hand. Quiet. Watches.", corner:"👀"},
  {id:"pat",       icon:"🌱", title:"Pat",                   desc:"Holds space. For everything.", corner:"🕯️"},
  {id:"recording", icon:"🎙️", title:"The Recording",         desc:"Soleil's audio file. Locked.", corner:"🔒"}
];
const GATED_HUBS = [
  {id:"nowhere", icon:"❓", title:"???", desc:"This folder shouldn't be here.", corner:"👁️", weird:true},
  {id:"archive", icon:"🗄️", title:"Archive 1953", desc:"Declassified memo. Locked.", corner:"🔐", archive:true},
  {id:"order",   icon:"🔀", title:"Out of Order", desc:"A page that shouldn't load.", corner:"⚠️", weird:true}
];

function buildDesk(){
  const d=$("hub-desk"); d.innerHTML="";
  let list = BASE_HUBS.slice();
  if(isUnlocked("recording")) list = list.concat([GATED_HUBS[0]]);
  if(isUnlocked("archive"))   list = list.concat([GATED_HUBS[1]]);
  if(PROG.orderDone)          list = list.concat([GATED_HUBS[2]]);
  list.forEach(h=>{
    const el=document.createElement("div"); el.className="folder"+(h.weird?" weird":"")+(h.archive?" archive":"");
    el.innerHTML=`
      <div class="folder-tab"><span class="ic">${h.icon}</span>${h.title}</div>
      <div class="folder-body">
        <div class="ttl">${h.title}</div>
        <div class="dsc">${h.desc}</div>
      </div>
      <span class="corner">${h.corner}</span>
    `;
    el.onclick=()=>openPage(h.id);
    d.appendChild(el);
  });
}

/* ============ SAFETY / NEWS ============ */
const SAFETY = [
  {urgent:true, title:"Incident at Freshman Mixer", when:"11:31 PM · edited 11:44 · edited 11:47 · edited 11:52",
   desc:"Altercation at the Student Union. Multiple students detained and released. Ongoing investigation.", id:"incident"},
  {title:"Welcome, Class of 2030!", when:"Move-In Day · 7:00 AM",
   desc:"Welcome to Bluebell! Orientation packets are available at the Student Union. Please review the Student Code of Conduct."},
  {title:"Wellness Profile Deadline", when:"Move-In Day · 9:00 AM",
   desc:"All first-year students must complete a Wellness Profile by Friday. The profile is confidential and mandatory."},
  {title:"Orientation Reminder", when:"Move-In Day · 10:00 AM",
   desc:"Welcome ceremony at 2 PM in the Main Quad. Attendance is required for all new students."},
  {title:"Power Outage — South Campus", when:"Move-In Day · 3:45 PM",
   desc:"A brief power outage affected the south residence halls. Power has been restored. No further action is needed."},
  {title:"Lost & Found: Flat Iron", when:"Move-In Day · 9:05 PM",
   desc:"A flat iron was turned in to the front desk. Owner may claim it at the Office of Campus Safety. Please bring your student ID."}
];
function buildSafetyRail(){
  const r=$("rail-safety"); r.innerHTML="";
  SAFETY.slice(0,4).forEach(item=>{
    const d=document.createElement("div"); d.className="rail-item"+(item.urgent?" urgent":"");
    d.innerHTML=`<div class="ri-when">${item.when}</div>
      <div class="ri-title">${item.title}</div>
      <div class="ri-desc">${item.desc}</div>`;
    d.onclick=()=>{ item.id==="incident" ? openIncident() : openSafety(); };
    r.appendChild(d);
  });
}
$("btn-safety").onclick=()=>openSafety();

/* ============ CAMPUSGRAM ============ */
const CGRAM = [
  {who:"Yaz ✨", handle:"@LighskinnedYaz", loc:"Bluebell University", when:"Move-In Day",
   photo:"photos/yaz1.jpg", emoji:"✨", bg:"linear-gradient(160deg,#ff7ac6,#7b2ff7)",
   cap:`<b>@LighskinnedYaz</b> Good morning my luminous angels! Move in day. We will NOT be looking crusty and crunchy. 💜`, likes:"1,204", comments:"86",
   cmts:[{who:"Yaz ✨", when:"1m", body:"also my room's smaller than expected so if my roommate is reading this… i'm sorry in advance 💜"},
         {who:"Lina", when:"1m", body:"girl you took up the WHOLE desk"},
         {who:"Pat", when:"1m", body:"as a white ally i just want to say your skin is so luminous!! can i ask what your routine is"}]},
  {who:"Lina", handle:"@the_mixer", loc:"Bluebell University", when:"Move-In Day",
   photo:"photos/lina1.jpg", emoji:"🥂", bg:"linear-gradient(160deg,#c77dff,#4a1d8a)",
   cap:`<b>@the_mixer</b> freshman mixer tonight. if you know you know. 💅`, likes:"342", comments:"28",
   cmts:[{who:"Jon-Jon", when:"1m", body:"i got wristbands if you need one 👀"},
         {who:"Emmanuel", when:"1m", body:"shorty you know i got you"},
         {who:"Yaz ✨", when:"1m", body:"who's gonna be there 👀"}]},
  {who:"Jon-Jon", handle:"@jonjon_deals", loc:"The Library (allegedly)", when:"Move-In Day",
   photo:"photos/jonjon1.jpg", emoji:"💸", bg:"linear-gradient(160deg,#ffd166,#7b2ff7)",
   cap:`<b>@jonjon_deals</b> wristbands. beyonce tickets. all legit. all final. no refunds. 🎟️`, likes:"77", comments:"14",
   cmts:[{who:"Marcus", when:"1m", body:"bro those are NOT beyonce tickets"},
         {who:"Jon-Jon", when:"1m", body:"they're beyonce tickets if you believe hard enough"},
         {who:"CJ", when:"1m", body:"😂😂😂"}]},
  {who:"Jasira", handle:"@hairdiary", loc:"Dorm", when:"Move-In Day",
   photo:"photos/jasira1.jpg", emoji:"💇🏾", bg:"linear-gradient(160deg,#ff7ac6,#ffd166)",
   cap:`<b>@hairdiary</b> day one and the leave-out is already fighting for its life. also WHERE is my flat iron.`, likes:"58", comments:"9",
   cmts:[{who:"Yaz ✨", when:"1m", body:"flat iron left in the car? we've all been there"},
         {who:"Lina", when:"1m", body:"girl just use mine"},
         {who:"Jasira", when:"1m", body:"i WILL be taking you up on that"}]},
  {who:"Soleil", handle:"@fieldnotes", loc:"Dorm base", when:"Move-In Day",
   photo:"photos/soleil1.jpg", emoji:"📓", bg:"linear-gradient(160deg,#4a1d8a,#1a0b2e)",
   cap:`<b>@fieldnotes</b> field note 001. arrival. observation ongoing. (do not perceive me.)`, likes:"23", comments:"4",
   cmts:[{who:"Jon-Jon", when:"1m", body:"why are you recording a whole campus rn"},
         {who:"Soleil", when:"1m", body:"for science."},
         {who:"Pat", when:"1m", body:"this is giving very… anthropology. love that for you!"}]},
  {who:"Marcus", handle:"@southsidefitcheck", loc:"South Side (allegedly)", when:"Move-In Day",
   photo:"photos/marcus1.jpg", emoji:"🧢", bg:"linear-gradient(160deg,#5ec8e8,#2a1250)",
   cap:`<b>@southsidefitcheck</b> fit check. had to treat myself for making it this far. 💯`, likes:"190", comments:"31",
   cmts:[{who:"CJ", when:"1m", body:"that's what's up 💯"},
         {who:"Darnell", when:"1m", body:"that bag is hard ngl"},
         {who:"Lina", when:"1m", body:"where you REALLY from though 👀"}]},
  {who:"Pat", handle:"@pat_holds_space", loc:"The Quad", when:"Move-In Day",
   photo:"photos/pat1.jpg", emoji:"🌱", bg:"linear-gradient(160deg,#7bd88f,#2a1250)",
   cap:`<b>@pat_holds_space</b> holding space for everyone starting their journey today. as a white ally i stand with you. DM me for my syllabus. 🌱`, likes:"5", comments:"203",
   cmts:[{who:"CJ", when:"1m", body:"not the syllabus 💀"},
         {who:"Darnell", when:"1m", body:"white people will rlly make it about them"},
         {who:"Marcus", when:"1m", body:"LMAOO"},
         {who:"Pat", when:"1m", body:"i hear you and i'm going to sit with that. thank you for your feedback 💜"},
         {who:"Yaz ✨", when:"1m", body:"please don't dm me"},
         {who:"Soleil", when:"1m", body:"subject appears to be 'holding space' for a live audience. notes taken."}]},
  {who:"Yaz ✨", handle:"@LighskinnedYaz", loc:"Student Health Center", when:"11:47 PM · THE MIXER",
   photo:"photos/yaz2.jpg", emoji:"🩹", bg:"linear-gradient(160deg,#2a0e1a,#7b2ff7)",
   cap:`<b>@LighskinnedYaz</b> to the girls who jumped me at the mixer: i'm praying for you. 💜 my ring light is cracked. my camera is fine. my face is fine. everyone is FINE.`, likes:"2,891", comments:"410",
   cmts:[{who:"Lina", when:"2m", body:"yaz. are you actually okay."},
         {who:"Yaz ✨", when:"2m", body:"i'm fine 💜"},
         {who:"CJ", when:"2m", body:"who jumped you"},
         {who:"Yaz ✨", when:"2m", body:"i don't know. they looked the same."},
         {who:"Soleil", when:"2m", body:"…were they from here? did anyone recognize them?"},
         {who:"Yaz ✨", when:"2m", body:"why does everyone keep asking me that. security asked me that. you're asking me that. i don't know. they looked the same."},
         {who:"Marcus", when:"2m", body:"yaz. delete that last comment."}]},
  {who:"Lina", handle:"@the_mixer", loc:"somewhere safe", when:"11:52 PM · THE MIXER",
   photo:"photos/lina2.jpg", emoji:"🤫", bg:"linear-gradient(160deg,#4a1d8a,#2a0e1a)",
   cap:`<b>@the_mixer</b> mixer was lit. nobody got caught. everything's fine. (why did security take my phone. why did they take everyone's phone.)`, likes:"88", comments:"22",
   cmts:[{who:"Jon-Jon", when:"3m", body:"they took mine too. it's not my phone anymore. it's the SAME phone. but it's not."},
         {who:"Lina", when:"3m", body:"jj what does that even mean"},
         {who:"Jon-Jon", when:"3m", body:"idk. check your photos. the ones you didn't take."}]},
  {who:"Jasira", handle:"@hairdiary", loc:"Dorm", when:"11:58 PM · THE MIXER",
   photo:"photos/jasira2.jpg", emoji:"😐", bg:"linear-gradient(160deg,#2a1250,#7b2ff7)",
   cap:`<b>@hairdiary</b> my flat iron showed up in my room tonight. i didn't put it there. i told no one. anyway. hair's fine. 😐`, likes:"41", comments:"13",
   cmts:[{who:"Yaz ✨", when:"4m", body:"girl WHAT"},
         {who:"Lina", when:"4m", body:"was your door locked"},
         {who:"Jasira", when:"4m", body:"i don't remember"},
         {who:"CJ", when:"4m", body:"check your locks. don't tell security."}]},
  {who:"Marcus", handle:"@southsidefitcheck", loc:"Dorm", when:"12:04 AM · after the mixer",
   photo:"photos/marcus2.jpg", emoji:"😳", bg:"linear-gradient(160deg,#2a1250,#1a0b2e)",
   cap:`<b>@southsidefitcheck</b> security detained like 6 of us after the fight. they took our phones. they asked us the same questions over and over. CJ said don't answer. so i didn't answer. now i'm home and i don't remember how i got home.`, likes:"63", comments:"17",
   cmts:[{who:"CJ", when:"5m", body:"who drove you home"},
         {who:"Marcus", when:"5m", body:"…"},
         {who:"CJ", when:"5m", body:"marcus."},
         {who:"Marcus", when:"5m", body:"i don't remember."},
         {who:"Darnell", when:"5m", body:"check the weather app. check the maps app. check ANYTHING."},
         {who:"Marcus", when:"5m", body:"it says i was at the student union until 3 am. i left at midnight."}]},
  {who:"Soleil", handle:"@fieldnotes", loc:"Dorm base", when:"12:11 AM · after the mixer",
   photo:"photos/soleil3.jpg", emoji:"📓", bg:"linear-gradient(160deg,#1a0b2e,#4a1d8a)",
   cap:`<b>@fieldnotes</b> field note 003. the mixer. i was recording. i have the recording. the recording has something on it that i did not film.`, likes:"9", comments:"2",
   cmts:[{who:"Jon-Jon", when:"6m", body:"post it"},
         {who:"Soleil", when:"6m", body:"i can't. it's locked."}]},
  {who:"Pat", handle:"@pat_holds_space", loc:"The Quad", when:"12:20 AM · after the mixer",
   photo:"photos/pat2.jpg", emoji:"🕯️", bg:"linear-gradient(160deg,#7bd88f,#1a0b2e)",
   cap:`<b>@pat_holds_space</b> in light of tonight's events i'm hosting a healing circle tomorrow at 4. this is a safe space for ALL voices. (attendance is mandatory.) 🕯️`, likes:"5", comments:"203",
   cmts:[{who:"Lina", when:"7m", body:"who made it mandatory"},
         {who:"Pat", when:"7m", body:"the Office of Student Wellness! they've been SO supportive of my journey"},
         {who:"CJ", when:"7m", body:"don't go."},
         {who:"Pat", when:"7m", body:"every voice is welcome 💜"},
         {who:"Darnell", when:"7m", body:"not every voice, pat"},
         {who:"Pat", when:"7m", body:"that feels like an attack on my allyship"}]}
];

function buildCgramRail(){
  const r=$("rail-cgram"); r.innerHTML="";
  CGRAM.slice(0,4).forEach(p=>{
    const d=document.createElement("div"); d.className="cg-mini";
    d.innerHTML=`
      <div class="cg-mini-photo" style="background:${p.bg}" data-src="${p.photo}">
        <span class="cg-emoji">${p.emoji}</span>
      </div>
      <div class="cg-mini-cap">${p.cap}</div>
      <div class="cg-mini-meta"><span>❤️ ${p.likes}</span><span>💬 ${p.comments}</span></div>
    `;
    d.onclick=()=>openCampusgram();
    r.appendChild(d);
  });
  loadCampusgramPhotos();
}
$("btn-cgram").onclick=()=>openCampusgram();

/* ============ POST + COMMENTS ============ */
let CMT_STORE = {};
function registerComments(id, list){ CMT_STORE[id]=list; }
function postCard(p, id){
  const initial=(p.who||"?")[0].toUpperCase();
  const avaStyle=p.photo?`background-image:url(${p.photo})`:"";
  const avaInner=p.photo?"":initial;
  const hasCmts = p.cmts && p.cmts.length;
  const cCount = hasCmts ? p.cmts.length : 0;
  if(id && hasCmts) registerComments(id, p.cmts);
  const btn = id
    ? `<button class="comment-btn" onclick="openComments('${id}','${(p.title||p.who).replace(/'/g,"\\'")}')">💬 ${cCount || p.comments || 0}</button>`
    : "";
  return `
    <article class="post">
      <div class="post-head">
        <div class="post-ava" style="${avaStyle}">${avaInner}</div>
        <div class="post-who">
          <span class="nm">${p.who}</span>
          <span class="hd">${p.handle||""}</span>
        </div>
        <span class="post-when">${p.when}</span>
      </div>
      ${p.title?`<h3 class="post-title">${p.title}</h3>`:""}
      <div class="post-body">${p.body}</div>
      ${p.tag?`<span class="post-tag">${p.tag}</span>`:""}
      <div class="post-foot">
        <span class="post-like">❤️ ${p.likes || (12+Math.floor(Math.random()*80))}</span>
        ${btn}
      </div>
    </article>
  `;
}
function openComments(id, title){
  const list = CMT_STORE[id] || [];
  $("cm-title").textContent = "Comments · "+(title||"");
  $("cm-list").innerHTML = list.length ? list.map(c=>`
    <div class="cm-item">
      <span class="cwho">${c.who}</span><span class="cwhen">${c.when||""}</span>
      <div class="cbody">${c.body}</div>
    </div>
  `).join("") : `<div class="cm-item"><div class="cbody">No comments yet.</div></div>`;
  $("comments-modal").classList.remove("hidden");
}
$("cm-close").onclick=()=>$("comments-modal").classList.add("hidden");

/* ============ PHOTO LOADER ============ */
function photoTag(src, emoji, bg){
  return `<div class="cg-photo" style="background:${bg}" data-src="${src}">
    <span class="cg-emoji">${emoji}</span></div>`;
}
function loadCampusgramPhotos(){
  document.querySelectorAll("[data-src]").forEach(el=>{
    const src=el.getAttribute("data-src"); if(!src) return;
    const img=new Image();
    img.onload=()=>{ if(el.querySelector("img")) return;
      const i=document.createElement("img"); i.src=src; i.alt=""; el.appendChild(i); };
    img.onerror=()=>{};
    img.src=src;
  });
}

/* ============ CAMPUSGRAM PAGE ============ */
function openCampusgram(){
  currentPage="campusgram";
  $("page-title").textContent="Campusgram.exe";
  $("page-crumb").textContent="campusgram.bluebell.edu / feed";
  $("page-content").innerHTML=`
    <div class="feed">
      <article class="post">
        <div class="post-head">
          <div class="post-ava">📷</div>
          <div class="post-who"><span class="nm">Campusgram</span><span class="hd">@campusgram · the unofficial feed of Bluebell University</span></div>
          <span class="post-when">Live feed</span>
        </div>
        <h3 class="post-title">What everyone's posting right now</h3>
        <div class="post-body"><p>Photos auto-load from <code>/photos/</code> if present.</p></div>
      </article>
      <div class="cg-wrap">
        ${CGRAM.map((p,i)=>`
          <div class="cg-card">
            <div class="cg-head">
              <div class="cg-ava">${p.who[0]}</div>
              <div>
                <div class="cg-user">${p.who}</div>
                <div class="cg-loc">${p.loc} · ${p.when}</div>
              </div>
            </div>
            ${photoTag(p.photo, p.emoji, p.bg)}
            <div class="cg-cap">${p.cap}</div>
            <div class="cg-meta">
              <span>❤️ ${p.likes}</span>
              <button class="comment-btn" onclick="openComments('cg_${i}','${p.who.replace(/'/g,"\\'")}')">💬 ${p.comments}</button>
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `;
  CGRAM.forEach((p,i)=>registerComments("cg_"+i, p.cmts||[]));
  show("page");
  loadCampusgramPhotos();
}

/* ============ CAMPUS SAFETY PAGE ============ */
function openSafety(){
  currentPage="safety";
  $("page-title").textContent="Campus Safety & News.exe";
  $("page-crumb").textContent="bluebell.edu / campus-safety";
  $("page-content").innerHTML=`
    <div class="feed">
      <article class="post">
        <div class="post-head">
          <div class="post-ava">🚨</div>
          <div class="post-who"><span class="nm">Bluebell Campus Safety</span><span class="hd">@bluebell_safety · official</span></div>
          <span class="post-when">Updated 11:52 PM</span>
        </div>
        <h3 class="post-title">Campus Safety & News</h3>
        <div class="post-body"><p>Official updates from the Office of Campus Safety. Please check back regularly. Do not reply to this page. Do not contact the Office of Student Wellness directly.</p></div>
      </article>
      ${SAFETY.map(s=>`
        <div class="news-item" ${s.id?'style="cursor:pointer;border-left-color:#ff6b6b"':''} ${s.id?`onclick="openIncident()"`:''}>
          <span class="nwhen">${s.when}</span>
          <h4>${s.title}</h4>
          <p>${s.desc}</p>
        </div>
      `).join("")}
    </div>
  `;
  show("page");
}

/* ============ THE INCIDENT (with redaction puzzle) ============ */
function openIncident(){
  currentPage="incident";
  trackVisit("incident");
  $("page-title").textContent="The Incident.exe";
  $("page-crumb").textContent="bluebell.edu / campus-safety / incident";
  const redactBar = (idx)=>
    `<span class="redact" data-ridx="${idx}" onclick="clickRedact(${idx},this)">███████████████</span>`;
  $("page-content").innerHTML=`
    <div class="feed">
      <div class="news-alert">
        <h3>🚨 CAMPUS ALERT — INCIDENT AT FRESHMAN MIXER</h3>
        <p><b>BLUEBELL UNIVERSITY</b> — At approximately 10:15 PM tonight, an altercation occurred at the Freshman Mixer in the Student Union. Multiple students were involved. Campus Security responded. Several students were detained for questioning and released. No serious injuries were reported.</p>
        <p>This is an <b>ongoing investigation</b>. Students are reminded not to discuss the incident, not to contact the press, and not to contact the Office of Student Wellness directly. The Office will reach out to you.</p>
        <p style="font-size:.76rem;margin-top:10px;opacity:.8;">Issued by: Bluebell University Office of Campus Safety · 11:31 PM · <em>edited 11:44 PM · edited 11:47 PM · edited 11:52 PM</em></p>
      </div>
      <div class="incident-doc">
        <h4>INCIDENT REPORT — #0026-MIXER</h4>
        <p><b>Date:</b> Move-In Day, 10:15 PM<br>
        <b>Location:</b> Student Union, Main Hall<br>
        <b>Reported by:</b> ${redactBar(0)}<br>
        <b>Complainant:</b> ${redactBar(1)} (Y. — "influencer")<br>
        <b>Subjects detained:</b> 6<br>
        <b>Subjects released:</b> 6<br>
        <b>Subjects photographed:</b> 6<br>
        <b>Subjects swabbed:</b> 6<br>
        <b>Subjects' phones taken:</b> 6<br>
        <b>Subjects who remember signing a form:</b> 0</p>
        <hr style="margin:12px 0;border-color:#1a0b2e">
        <p><b>Summary:</b> Complainant reported being "jumped" by a group of dark-skinned girls. Complainant did not press charges. Complainant did not name anyone. Complainant was asked to name anyone. Complainant said "i don't know, they all looked the same." This statement was struck from the record.</p>
        <p><b>Additional notes:</b> A student matching the description of ${redactBar(2)} was observed recording the altercation. The recording was not recovered. We are looking for the recording.</p>
        <p><b>Recommendation:</b> Follow up with all students on the guest list. Especially the ones who were not at the party. ${redactBar(3)}.</p>
        <p style="font-size:.72rem;margin-top:10px;opacity:.7;">— hint: some bars can be uncovered. do it in the order they appear: 1 → 2 → 3 → 4.</p>
        <div class="stamp">CONFIDENTIAL · DO NOT DISTRIBUTE</div>
      </div>
      <article class="post">
        <div class="post-head">
          <div class="post-ava">🚨</div>
          <div class="post-who"><span class="nm">Bluebell Campus Safety</span><span class="hd">@bluebell_safety</span></div>
          <span class="post-when">Earlier updates</span>
        </div>
        <div class="post-body"><p>Click <b>Campus Safety & News</b> on the hub to see all campus updates. The incident alert above is the latest entry.</p></div>
      </article>
    </div>
  `;
  show("page");
}

/* Redaction puzzle: click bars 0→1→2→3 in order. Each reveals a syllable. */
const REDACT_WORDS = ["ORIGIN","CLASSIFIED","THE","RESIDENTS"];
let redactProgress = 0;
function clickRedact(idx, el){
  if(PROG.redactDone){ el.classList.add("revealed"); el.textContent="[uncovered]"; return; }
  if(idx === redactProgress){
    el.classList.add("revealed");
    el.textContent = REDACT_WORDS[idx];
    redactProgress++;
    PROG.redactClicks = redactProgress;
    saveProg();
    if(redactProgress >= REDACT_WORDS.length){
      PROG.redactDone = true;
      // reveal the word
      setTimeout(()=>{
        $("page-content").insertAdjacentHTML("beforeend", `
          <div class="locked-inline" style="border-color:var(--gold)">
            <div>✨ <b>Four words uncovered:</b> <code>ORIGIN · CLASSIFIED · THE · RESIDENTS</code></div>
            <div style="margin-top:8px">They don't read as a sentence. But the first letters spell <b>O C T R</b> — and the <em>last</em> letters spell <b>N D E S</b>.</div>
            <div style="margin-top:8px">Read them <b>backwards</b> from the last word: <b>REST? ...</b> — no. Read the <em>middle</em>: <b>IT · F · E · ID</b>. Hm.</div>
            <div style="margin-top:8px">Wait. Say them out loud: <b>ORIGIN, CLASSIFIED, THE, RESIDENTS</b>. First letters: <b>O C T R</b>. Rearrange → <b>OCT R</b>... <b>OCT</b>... October. The archive is dated <b>OCT 1953</b>.</div>
            <div style="margin-top:10px"><button class="ms-btn primary" onclick="openLocked('archive')">Go to Archive 1953 →</button></div>
          </div>
        `);
        buildDesk();
      }, 400);
      saveProg();
    }
  } else {
    // wrong order — reset
    redactProgress = 0;
    document.querySelectorAll(".redact.revealed").forEach(r=>{ r.classList.remove("revealed"); r.textContent="███████████████"; });
    el.classList.add("sel");
    setTimeout(()=>el.classList.remove("sel"), 400);
  }
}

/* ============ PAGES ============ */
const PAGES = {
  notes: {
    title:"Field Notes — Soleil", crumb:"bluebell.edu / fieldnotes",
    html:`
      <div class="feed">
        ${postCard({who:"Soleil", handle:"@fieldnotes · Anthropology, freshman", when:"8:14 AM · Move-In Day",
          title:"Field Note 001 — Arrival",
          body:`<p><em>(recording)</em> Field note: Day one. New environment. Predominantly white institution located somewhere outside of Chicago. Population: approximately 6,000 students.</p>
          <p>Primary research objective: observe social dynamics in an unfamiliar ecosystem.</p>
          <p>Secondary objective: survive freshman year.</p>`,
          tag:"#fieldnote #001 #arrival",
          cmts:[{who:"Soleil", when:"—", body:"Note: this is not an excuse for me to stalk a bunch of cute guys."}]}, "fn1")}
        ${postCard({who:"Soleil", handle:"@fieldnotes", when:"11:02 AM · Move-In Day",
          title:"Observation: the quad",
          body:`<p>Subculture located. Lively bunch of Black students on the grass. Skin glistening, laughing loudly, passing balls. Interesting.</p>
          <p>Also observed: a Naperville subject claiming South Side origins. Evidence: $1300 bag, fresh manicure, smells like a brand-new car. Probability of successful performance: 27%. Likelihood of social embarrassment: 98%.</p>`,
          tag:"#observation #subculture"}, "fn2")}
        ${postCard({who:"Soleil", handle:"@fieldnotes", when:"12:40 PM · Move-In Day",
          title:"Dad's ultimatum",
          body:`<p>Two friends before fall break, or the AV gear gets donated. I have notes. I have a plan. I have... no friends.</p>`,
          tag:"#stakes #avgear"}, "fn3")}
        <div class="locked-inline">
          <div>🔒 <b>Attached file is locked.</b><br><small>Passcode required. Hint: check the guestbook, and check Jon-Jon's deals.</small></div>
          <button class="ms-btn" onclick="openLocked('notes')">Open locked file</button>
        </div>
      </div>
    `
  },
  deals: {
    title:"Deals — Jon-Jon", crumb:"bluebell.edu / jonjon-deals",
    html:`
      <div class="feed">
        ${postCard({who:"Jon-Jon", handle:"@jonjon_deals · self-employed", when:"9:30 AM · Move-In Day",
          title:"🔥 JON-JON'S REAL DEALS 🔥",
          body:`<p>Freshman mixer tonight. Wristbands are "sold out." <em>But</em> your boy has a few left for the low. Hit me up.</p>
          <p>Also: Beyoncé tickets. A couple left. Come grab 'em before somebody else does.</p>
          <p>PROMO CODE for friends of the program: <code>LOUD-AND-WRONG</code> — mention it at the door, act like you know me.</p>`,
          tag:"#beyonce #wristbands #notascam",
          cmts:[{who:"Marcus", when:"—", body:"bro those are NOT beyonce tickets"},
                {who:"Jon-Jon", when:"—", body:"they're beyonce tickets if you believe hard enough"}]}, "dl1")}
        ${postCard({who:"Jon-Jon", handle:"@jonjon_deals", when:"9:34 AM · Move-In Day",
          title:"Terms & conditions",
          body:`<p>All sales final. No refunds. No cap. You didn't get this from me. If anyone asks, I was at the library.</p>`,
          tag:"#fineprint"}, "dl2")}
        ${postCard({who:"Jon-Jon", handle:"@jonjon_deals", when:"11:50 PM · after the mixer",
          title:"yo.",
          body:`<p>security took my phone. i got it back. it's not my phone. like. it's the same phone. but it's not.</p>
          <p>they asked me my mom's maiden name. i don't know my mom's maiden name. i told them i don't know. they said "we know."</p>`,
          tag:"#what",
          cmts:[{who:"Lina", when:"—", body:"jj what does that mean"},
                {who:"Jon-Jon", when:"—", body:"check your photos. the ones you didn't take."},
                {who:"Soleil", when:"—", body:"don't check the photos."}]}, "dl3")}
      </div>
    `
  },
  luminous: {
    title:"Luminous — @LighskinnedYaz", crumb:"bluebell.edu / luminous",
    html:`
      <div class="feed">
        ${postCard({who:"Yaz ✨", handle:"@LighskinnedYaz · beauty & wellness", when:"8:05 AM · Move-In Day",
          title:"Good morning my luminous angels! ✨",
          body:`<p>It's your girl @LighskinnedYaz and today is MOVE IN DAY! You already know, we will not be looking crusty and crunchy when we arrive, so let's get started!</p>
          <p>My room's smaller than I expected, so I hope my roommate doesn't mind me taking up a bit of extra space. I'm sure it'll be fine.</p>`,
          tag:"#luminous #moveinday #grwm",
          cmts:[{who:"Lina", when:"—", body:"girl you took up the WHOLE desk"},
                {who:"Pat", when:"—", body:"your skin is so luminous!! routine?"}]}, "yz1")}
        ${postCard({who:"Yaz ✨", handle:"@LighskinnedYaz", when:"8:20 AM · Move-In Day",
          title:"My morning routine (linked)",
          body:`<p>Skincare, serums, and a little discipline. (If a certain roommate is reading this: yes, that is my entire desk. Please don't move my things.)</p>
          <p>PROMO: use code <code>GLOW-UP-10</code> for 10% off — <em>my</em> link only.</p>`,
          tag:"#skincare #promo"}, "yz2")}
        ${postCard({who:"Yaz ✨", handle:"@LighskinnedYaz", when:"11:47 PM · Student Health Center",
          title:"to everyone asking: i'm fine.",
          body:`<p>i'm fine. i'm fine. my face is fine. they jumped me at the mixer and i'm fine. the security guards were actually very nice. they asked me a lot of questions about my family. i answered. i don't know why i answered.</p>
          <p>anyway. tomorrow's skincare post is cancelled. we're not glowing. we're surviving. 💜</p>`,
          tag:"#surviving #notokay",
          cmts:[{who:"Lina", when:"—", body:"yaz. are you actually okay."},
                {who:"Yaz ✨", when:"—", body:"i'm fine 💜"},
                {who:"CJ", when:"—", body:"who jumped you"},
                {who:"Yaz ✨", when:"—", body:"i don't know. they looked the same."},
                {who:"Marcus", when:"—", body:"yaz. delete that last comment."}]}, "yz3")}
      </div>
    `
  },
  bop: {
    title:"Your Campus Bop — Lina", crumb:"bluebell.edu / your-campus-bop",
    html:`
      <div class="feed">
        ${postCard({who:"Lina", handle:"@the_mixer · your campus bop", when:"7:50 AM · Move-In Day",
          title:"Freshman Mixer — Tonight",
          body:`<p>You already know where to be. Wristbands at the door. If you know, you know.</p>
          <p>(S/o to E-man for carrying my boxes up. You're a real one, shorty.)</p>`,
          tag:"#themixer #freshman"}, "bp1")}
        ${postCard({who:"Lina", handle:"@the_mixer", when:"2:30 PM · Move-In Day",
          title:"Guest list (partial)",
          body:`<p>Freshmen. Sophomores. A guy named Emmanuel who owes me a favor. That girl from the hallway with the camera (she seems nice). <em>Not</em> my roommate situation. Long story.</p>`,
          tag:"#guestlist"}, "bp2")}
        ${postCard({who:"Lina", handle:"@the_mixer", when:"11:52 PM · THE MIXER",
          title:"so. tonight happened.",
          body:`<p>somebody brought a speaker. somebody brought a whole DJ. somebody brought a girl named Pat who wanted to "hold space" for the DJ.</p>
          <p>then the fight. then security. then the paperwork. six of us. they took our phones. they took our pictures. they swabbed us. <em>swabbed</em>. like a doctor. like a lab.</p>
          <p>everyone's saying it was nothing. it was not nothing.</p>`,
          tag:"#themixer #somethinghappened",
          cmts:[{who:"Emmanuel", when:"—", body:"shorty you good?"},
                {who:"Lina", when:"—", body:"i don't know. they swabbed us."},
                {who:"Emmanuel", when:"—", body:"…they didn't swab me."},
                {who:"Lina", when:"—", body:"why not."}]}, "bp3")}
      </div>
    `
  },
  southside: {
    title:"South Side Fit Check — Marcus", crumb:"bluebell.edu / south-side-fit-check",
    html:`
      <div class="feed">
        ${postCard({who:"Marcus", handle:"@southsidefitcheck · Englewood (allegedly)", when:"10:10 AM · Move-In Day",
          title:"Fit Check: Move-In Day",
          body:`<p>Fresh off the South Side. Had to treat myself for making it this far, you know what I'm saying? Bape backpack, fresh cut, $1300 fit. You already know.</p>
          <p>CJ and Darnell said what's up. Real ones. Englewood stand up.</p>`,
          tag:"#fitcheck #southside",
          cmts:[{who:"CJ", when:"—", body:"that's what's up 💯"},
                {who:"Lina", when:"—", body:"where you REALLY from though 👀"},
                {who:"Marcus", when:"—", body:"englewood. i said what i said."}]}, "m1")}
        ${postCard({who:"Marcus", handle:"@southsidefitcheck", when:"12:04 AM · after the mixer",
          title:"they took our phones",
          body:`<p>security detained like 6 of us after the fight. they took our phones. they asked us the same questions over and over. CJ said don't answer. so i didn't answer.</p>
          <p>they asked me where i was "really" from. not naperville. "where are you <em>really</em> from." i said naperville. they said "that's not what we're asking."</p>
          <p>i told them englewood. i don't know why i told them englewood.</p>
          <p>now i'm home and i don't remember how i got home. my maps app says i was at the union until 3am. i left at midnight.</p>`,
          tag:"#theyaskedme",
          cmts:[{who:"CJ", when:"—", body:"who drove you home"},
                {who:"Marcus", when:"—", body:"…"},
                {who:"CJ", when:"—", body:"marcus."},
                {who:"Darnell", when:"—", body:"check the weather app. check the maps app. check ANYTHING."},
                {who:"Marcus", when:"—", body:"it says i was at the student union until 3 am. i left at midnight."},
                {who:"CJ", when:"—", body:"don't look at the app again. tell no one."}]}, "m2")}
      </div>
    `
  },
  hairdiary: {
    title:"Hair Diary — Jasira", crumb:"bluebell.edu / hair-diary",
    html:`
      <div class="feed">
        ${postCard({who:"Jasira", handle:"@hairdiary · leave-out enthusiast", when:"8:40 AM · Move-In Day",
          title:"Move-In Day Hair Log",
          body:`<p>Left the flat iron in the car. This is the third time today I'm gonna have to fry my leave-out. Pray for me.</p>
          <p>Packed every piece of hair I own into one mini suitcase. It's fine. Everything is fine.</p>`,
          tag:"#leavout #survival"}, "j1")}
        ${postCard({who:"Jasira", handle:"@hairdiary", when:"9:05 AM · Move-In Day",
          title:"Leave-out watch",
          body:`<p>The GPS said "your leave-out looks left out." I have never been more disrespected by a machine in my life.</p>`,
          tag:"#gpsroast #rude"}, "j2")}
        ${postCard({who:"Jasira", handle:"@hairdiary", when:"11:58 PM · late night",
          title:"weirdest thing",
          body:`<p>My flat iron showed up in my room. I didn't put it there. I told NO ONE.</p>
          <p>I asked security if anyone came in. They said "no one came in." Then they asked me if I was "feeling okay at home." I said I live on campus. They wrote something down.</p>
          <p>Anyway my hair is fine. Everything is fine.</p>`,
          tag:"#??? #whoputthishere",
          cmts:[{who:"Yaz ✨", when:"—", body:"girl WHAT"},
                {who:"Lina", when:"—", body:"was your door locked"},
                {who:"Jasira", when:"—", body:"i don't remember"},
                {who:"CJ", when:"—", body:"check your locks. don't tell security."}]}, "j3")}
      </div>
    `
  },
  cj: {
    title:"CJ", crumb:"bluebell.edu / cj",
    html:`
      <div class="feed">
        ${postCard({who:"CJ", handle:"@cj_nike_tech · South Side", when:"Move-In Day",
          title:"to the freshmen",
          body:`<p>welcome to bluebell. if you from the city, you already know. if you not, stay close.</p>
          <p>and listen — the security guards here are not security. the wellness office is not wellness. watch what you put in those "profiles."</p>`,
          tag:"#knowyourblock",
          cmts:[{who:"Marcus", when:"—", body:"what does that mean"},
                {who:"CJ", when:"—", body:"it means don't sign the form."}]}, "cj1")}
        ${postCard({who:"CJ", handle:"@cj_nike_tech", when:"12:30 AM · after the mixer",
          title:"to the 6 they detained",
          body:`<p>y'all good? like. actually good?</p>
          <p>check your pockets. check your phone. if anything is different in the morning, don't tell them. tell me. tell <em>us</em>.</p>`,
          tag:"#6ofus #stayclose"}, "cj2")}
      </div>
    `
  },
  darnell: {
    title:"Darnell", crumb:"bluebell.edu / darnell",
    html:`
      <div class="feed">
        ${postCard({who:"Darnell", handle:"@darnell_af1 · South Side", when:"Move-In Day",
          title:"what he said",
          body:`<p>real ones know. freshman year they give you a form. it says it's optional. it's not optional. the questions are not about your health.</p>
          <p>don't sign. don't answer. tell them you're from naperville. 💯</p>`,
          tag:"#theyknow"}, "dar1")}
        ${postCard({who:"Darnell", handle:"@darnell_af1", when:"12:28 AM · after the mixer",
          title:"check your phones",
          body:`<p>if your maps app says you were somewhere you weren't — that's not a glitch. that's a record. they put it there.</p>
          <p>screenshot it. send it to me. don't delete anything. and don't tell security you noticed.</p>`,
          tag:"#checkyourmaps",
          cmts:[{who:"Marcus", when:"—", body:"how do you know about the maps app"},
                {who:"Darnell", when:"—", body:"because they did it to me freshman year."},
                {who:"CJ", when:"—", body:"we don't talk about this on here."}]}, "dar2")}
      </div>
    `
  },
  pat: {
    title:"Pat", crumb:"bluebell.edu / pat",
    html:`
      <div class="feed">
        ${postCard({who:"Pat", handle:"@pat_holds_space · white ally", when:"Move-In Day",
          title:"holding space",
          body:`<p>hey! i'm Pat (she/her). i'm here to hold space for BIPOC students at bluebell. as a white ally, i've done my research. i've read the readings. i'm ready to be uncomfortable.</p>
          <p>DM me for my syllabus. and my venmo. (kidding. mostly.)</p>`,
          tag:"#ally #holdingspace #syllabus",
          cmts:[{who:"CJ", when:"—", body:"not the syllabus 💀"},
                {who:"Darnell", when:"—", body:"white people will rlly make it about them"},
                {who:"Pat", when:"—", body:"i hear you and i'm going to sit with that. thank you for your feedback 💜"}]}, "p1")}
        ${postCard({who:"Pat", handle:"@pat_holds_space", when:"12:20 AM · after the mixer",
          title:"healing circle (mandatory)",
          body:`<p>in light of tonight's events, i'm hosting a healing circle tomorrow at 4 in the Student Wellness office. this is a safe space for ALL voices. (attendance is mandatory.)</p>
          <p>we will be processing together. we will be sharing our stories. i'll be taking notes. 💜</p>`,
          tag:"#healingcircle #mandatory",
          cmts:[{who:"Lina", when:"—", body:"who made it mandatory"},
                {who:"Pat", when:"—", body:"the Office of Student Wellness! they've been SO supportive of my journey"},
                {who:"CJ", when:"—", body:"don't go."},
                {who:"Darnell", when:"—", body:"not every voice, pat"}]}, "p2")}
        <div class="locked-inline">
          <div>🌱 <b>Healing Circle — tomorrow, 4 PM, Student Wellness Office.</b><br><small>Attendance is mandatory. Bring your student ID and your stories.</small></div>
          <button class="ms-btn" onclick="openHealingCircle()">View healing circle sheet</button>
        </div>
      </div>
    `
  },
  recording: {
    title:"The Recording — Soleil", crumb:"bluebell.edu / fieldnotes / recording",
    html:`
      <div class="feed">
        ${postCard({who:"Soleil", handle:"@fieldnotes", when:"12:11 AM · after the mixer",
          title:"Field Note 003 — The Recording",
          body:`<p>I was recording the mixer. I have the recording. The recording has something on it that I did not film.</p>
          <p>I'm not posting it. I'm not sending it to anyone. I'm not even going to open it again until I can figure out what it is.</p>
          <p>I locked it. The passcode is something I <em>saw</em> tonight, not something I heard.</p>`,
          tag:"#003 #locked"}, "rec1")}
        <div class="locked-inline">
          <div>🔒 <b>Recording is locked.</b><br><small>Passcode required. Hint: something written, not spoken.</small></div>
          <button class="ms-btn" onclick="openLocked('recording')">Open locked file</button>
        </div>
      </div>
    `
  },
  nowhere: {
    title:"???", crumb:"bluebell.edu / — / —",
    html:`
      <div class="feed">
        <article class="post" style="border-left-color:#ff6b6b">
          <div class="post-head">
            <div class="post-ava" style="color:#ff6b6b">?</div>
            <div class="post-who"><span class="nm">???</span><span class="hd">@—</span></div>
            <span class="post-when">—</span>
          </div>
          <h3 class="post-title">you shouldn't be here</h3>
          <div class="post-body">
            <p>this folder wasn't on the hub before.</p>
            <p>if you're reading this, you read the right pages in the right order. so i'll say this once:</p>
            <p><b>the recording is real.</b> the thing she didn't film was already in the room.</p>
            <p>they're not keeping us out. they're keeping <em>something else</em> in.</p>
            <p>— someone who's been here longer than they remember</p>
          </div>
          <div class="post-foot"><span class="post-like">❤️ —</span></div>
        </article>
        <article class="post" style="border-left-color:#ffd166">
          <div class="post-head">
            <div class="post-ava" style="color:#ffd166">?</div>
            <div class="post-who"><span class="nm">???</span><span class="hd">@—</span></div>
            <span class="post-when">later</span>
          </div>
          <h3 class="post-title">since you're still here</h3>
          <div class="post-body">
            <p>the wellness office has a word for us. they don't call us people. they call us <b>residents</b>.</p>
            <p>the incident report has four black bars. they've got the same word in them. read the bars in the order they appear — 1, 2, 3, 4.</p>
            <p>what comes out is not a sentence. it's a date.</p>
          </div>
        </article>
      </div>
    `
  },
  archive: {
    title:"Archive 1953", crumb:"bluebell.edu / archive / 1953",
    html:`
      <div class="feed">
        <div class="archive-doc">
          <div class="ad-stamp">DECLASSIFIED</div>
          <h4>UNITED STATES DEPARTMENT OF DEFENSE — SPECIAL PROGRAM OFFICE</h4>
          <p><b>MEMORANDUM — OCT 1953</b></p>
          <p><b>RE:</b> <span class="ad-redact">████████████████████</span> population management, domestic.</p>
          <p><b>FINDINGS:</b> The population designated <span class="ad-redact">████████</span> is of non-terrestrial lineage. Origin: <span class="ad-redact">████████████</span>, <b>OCT 1953</b> confirmation. The population is not to be informed.</p>
          <p><b>METHOD:</b> Containment through the following mechanisms, deployed as follows:</p>
          <p>1. <b>Dispersion</b> — educational, housing, and transit systems are to be arranged such that the population remains fragmented, stressed, and documented. The goal is not exclusion. The goal is <em>disorganization</em>.</p>
          <p>2. <b>Documentation</b> — every member of the population is to be registered. "Wellness" is the approved cover term. Registration is to be framed as care.</p>
          <p>3. <b>Observation</b> — members of the population who exhibit "field research" behavior are to be monitored and, where useful, <em>encouraged</em>. Their notes are to be collected. Their recordings are to be collected. <b>We are not the only ones taking notes.</b></p>
          <p>4. <b>Return</b> — collected subjects are to be processed and returned. Returned subjects are to be reclassified as <b>RESIDENTS</b>. Residents do not have families. Residents have <b>ORIGINS</b>.</p>
          <p><b>NOTE ON THE RECORDING:</b> A recording has been flagged as a hazard. It shows a face that is not a face. The recording's passcode is a number. The number is how many we take at a time. <b>6</b>.</p>
          <p><b>NOTE ON THE RESIDENTS:</b> Residents are aware of us. Some of them have formed a counter-practice. They call it <em>"check your phones."</em> They are right to. But their practice is incomplete. They do not know what we are containing. <b>Neither do we.</b></p>
          <p><b>CONCLUSION:</b> They were never the experiment. They were the control group. The experiment is <span class="ad-redact">████████████████████</span>.</p>
        </div>
        <div class="locked-inline" style="border-color:var(--gold)">
          <div>🗄️ <b>The archive is only the beginning.</b><br><small>A folder appeared. It shouldn't have. Read the ??? folder again — it has something new.</small></div>
          <button class="ms-btn primary" onclick="openPage('nowhere')">Open ??? folder →</button>
        </div>
        <div class="locked-inline" style="border-color:#ff6b6b">
          <div>🔀 <b>An order puzzle:</b><br><small>Visit <code>Field Notes → Luminous → CJ → The Incident</code> in that exact order. Something will appear on the hub.</small></div>
        </div>
      </div>
    `
  },
  order: {
    title:"Out of Order", crumb:"bluebell.edu / — / out-of-order",
    html:`
      <div class="feed">
        <div class="order-page">
          <div class="op-title">OUT OF ORDER</div>
          <p>you visited the pages in the right order. so the page loaded. it's not supposed to.</p>
          <p>this is the last thing i can show you from inside:</p>
          <div class="op-step">1. they are not keeping us out. they are keeping something else in.</div>
          <div class="op-step">2. the wellness office is the containment system. the campus is a sorting facility. the gps is a handler.</div>
          <div class="op-step">3. the residents are not students. the students are not residents. the difference is who remembers.</div>
          <div class="op-step">4. the recording shows a face that is not a face. the face is different every time because it's not a face — it's a <b>signal</b>.</div>
          <p>the signal is older than the school. it's older than the government. the government found it in 1953 and built all of this around it.</p>
          <p>you can stop now. you can close this. you can pretend you didn't read it. that's an ending too.</p>
          <p>or you can keep going. there's one more page. it's the reveal. it's the real one.</p>
        </div>
        <div class="locked-inline" style="border-color:#ff6b6b">
          <div>🔒 <b>The final reveal is locked.</b><br><small>Passcode: the archive's date, plus the year. <code>ARCHIVE-1953</code>.</small></div>
          <button class="ms-btn danger" onclick="openLocked('reveal')">Open the final page</button>
        </div>
      </div>
    `
  }
};

let currentPage="notes";
function openPage(id){
  if(id==="campusgram"){ openCampusgram(); return; }
  if(id==="incident"){ openIncident(); return; }
  if(id==="safety"){ openSafety(); return; }
  if(id==="archive" && !isUnlocked("archive")){ openLocked("archive"); return; }
  currentPage=id;
  const p=PAGES[id]; if(!p) return;
  trackVisit(id);
  $("page-title").textContent=p.title+".exe";
  $("page-crumb").textContent=p.crumb;
  $("page-content").innerHTML=p.html;
  show("page");
}
$("page-back").onclick=()=>{ show("hub"); };
$("link-guestbook").onclick=(e)=>{ e.preventDefault(); openGuestbook(); };
$("link-wellness").onclick=(e)=>{ e.preventDefault(); openLocked("wellness"); };

/* ============ HEALING CIRCLE ============ */
function openHealingCircle(){
  currentPage="healing";
  $("page-title").textContent="Healing Circle — Sign-In.exe";
  $("page-crumb").textContent="wellness.bluebell.edu / healing-circle";
  $("page-content").innerHTML=`
    <div class="feed">
      <article class="post">
        <div class="post-head">
          <div class="post-ava">🌱</div>
          <div class="post-who"><span class="nm">Pat</span><span class="hd">@pat_holds_space · facilitator</span></div>
          <span class="post-when">Tomorrow · 4:00 PM</span>
        </div>
        <h3 class="post-title">Healing Circle — Sign-In Sheet</h3>
        <div class="post-body">
          <p>Thank you for showing up. This is a safe space for ALL voices. We will be sharing our stories together, and I'll be taking notes.</p>
          <p><b>Attendance is mandatory.</b> Please sign in below so the Office of Student Wellness can confirm you were here.</p>
        </div>
      </article>
      <div class="hc-doc">
        <h4>HEALING CIRCLE — ATTENDANCE</h4>
        <div class="hc-line">Please complete each field. This is confidential.</div>
        <div class="hc-field"><span>Name</span><span>${CHAR.name}</span></div>
        <div class="hc-field"><span>Major</span><span>${CHAR.major}</span></div>
        <div class="hc-field"><span>Hometown</span><span>${CHAR.hometown}</span></div>
        <div class="hc-field"><span>Pronouns</span><span>${CHAR.pronouns}</span></div>
        <div class="hc-field"><span>Family origin</span><span>___________</span></div>
        <div class="hc-field"><span>Genetic history</span><span>___________</span></div>
        <div class="hc-field"><span>Physical traits</span><span>___________</span></div>
        <div class="hc-field"><span>Recent "anomalies"</span><span>___________</span></div>
        <div class="hc-line" style="margin-top:12px"><b>Note:</b> All fields are required. Students who decline to share may be contacted by the Office of Student Wellness for a follow-up.</div>
      </div>
      <div class="locked-inline">
        <div>🔒 <b>The Office of Student Wellness is processing sign-ins.</b><br><small>Something is wrong with this form. The last field isn't a wellness question.</small></div>
        <button class="ms-btn" onclick="openLocked('collection')">Open wellness.bluebell.edu/collection</button>
      </div>
    </div>
  `;
  show("page");
}

/* ============ GUESTBOOK ============ */
function openGuestbook(){
  currentPage="guestbook";
  $("page-title").textContent="Guestbook.exe";
  $("page-crumb").textContent="bluebell.edu / guestbook";
  const entries=[
    {who:"Jon-Jon", handle:"@jonjon_deals", when:"Move-In Day", body:`Aye who got wristbands? I got wristbands. Don't tell the front desk. Also if the guestbook is reading this — <code>the door code is the code</code>. You know the one. It's not that deep.`},
    {who:"Yaz ✨", handle:"@LighskinnedYaz", when:"Move-In Day", body:`Luminous angels!! Use my code <code>GLOW-UP-10</code> for 10% off. Also who took my entire desk. I'm not mad, I'm asking.`},
    {who:"Lina", handle:"@the_mixer", when:"Move-In Day", body:`Mixer tonight. Wristbands at the door. If you don't have one, that's between you and the door. 🤷🏾‍♀️`},
    {who:"Marcus", handle:"@southsidefitcheck", when:"Move-In Day", body:`South Side stand up. CJ and Darnell know what's up. (mom pls confirm you packed the meds)`},
    {who:"Jasira", handle:"@hairdiary", when:"Move-In Day", body:`if anyone sees a flat iron in a car pls lmk. i can't do this again.`},
    {who:"Soleil", handle:"@fieldnotes", when:"Move-In Day", body:`Field note 001. Arrival. Observation ongoing. (Please stop asking me to "come outside." I am observing. From in here.)`},
    {who:"CJ", handle:"@cj_nike_tech", when:"Move-In Day", body:`to the freshmen: don't sign the form. you know which one.`},
    {who:"Darnell", handle:"@darnell_af1", when:"Move-In Day", body:`what he said.`},
    {who:"Pat", handle:"@pat_holds_space", when:"Move-In Day", body:`holding space for everyone who is reading this. and for everyone who is not. 💜`},
    {who:"Bluebell Student Wellness & Success", handle:"@bluebellwellness · pinned", when:"Pinned · Move-In Day", body:`Welcome, new students! All first-year students must complete a Wellness Profile. It's quick, confidential, and <em>mandatory</em>. Visit <code>wellness.bluebell.edu</code>. Your profile is how we take care of you. 💜`}
  ];
  $("page-content").innerHTML=`
    <div class="feed">
      <article class="post">
        <div class="post-head">
          <div class="post-ava">G</div>
          <div class="post-who"><span class="nm">Bluebell Guestbook</span><span class="hd">@bluebell_guestbook</span></div>
          <span class="post-when">Pinned</span>
        </div>
        <h3 class="post-title">Leave a message for the class of 2030</h3>
        <div class="post-body"><p>Welcome, new students! This guestbook is a space for you to introduce yourself, share tips, and say hi. Be kind. Be normal. Be Bluebell.</p></div>
      </article>
      ${entries.map(e=>`
        <article class="post">
          <div class="post-head">
            <div class="post-ava">${(e.who||"?")[0].toUpperCase()}</div>
            <div class="post-who"><span class="nm">${e.who}</span><span class="hd">${e.handle}</span></div>
            <span class="post-when">${e.when}</span>
          </div>
          <div class="post-body"><p>${e.body}</p></div>
        </article>
      `).join("")}
    </div>
  `;
  show("page");
}

/* ============ LOCKED PAGES ============ */
const LOCKS = {
  notes: {
    title:"Field Notes — Attachment",
    desc:"Soleil attached a file. The passcode is hidden somewhere in the community.",
    code:"LOUD-AND-WRONG",
    unlockId:"notes",
    body:`
      <div class="feed">
        ${postCard({who:"Soleil", handle:"@fieldnotes", when:"4:22 PM · Move-In Day",
          title:"Field Note 002 — First Anomaly",
          body:`<p>Something is off about the wellness office. They sent a "first-year profile" form to my student email before I even got a student email.</p>
          <p>The form asks for things that aren't wellness. "Family origin." "Genetic history." "Physical traits." It says the profile is <em>mandatory</em>.</p>
          <p>I have decided not to fill it out. I have also decided to keep observing.</p>`,
          tag:"#anomaly #002"}, "rec2")}
      </div>
    `
  },
  wellness: {
    title:"Student Wellness & Success Office",
    desc:"Enter your wellness profile passcode to continue.",
    code:"GLOW-UP-10",
    unlockId:"wellness",
    body:`
      <div class="feed">
        ${postCard({who:"Bluebell Wellness", handle:"@bluebellwellness · official", when:"Now",
          title:"Wellness Profile — Welcome",
          body:`<p>Please confirm your identity to view your profile.</p>
          <p><b>Status:</b> profile pending.</p>
          <p><b>Note:</b> Your profile is used to keep you safe. Profiles help us understand our students. Profiles help us take care of you.</p>
          <p>If you have questions, do not contact the office. Do not tell anyone. The office will find you.</p>`,
          tag:"#confidential #mandatory"}, "w1")}
        ${postCard({who:"unknown", handle:"@—", when:"hidden · page source",
          title:"Hidden comment",
          body:`<p><code>&lt;!-- we are sorry. keep reading. --&gt;</code></p>`,
          tag:"#donttrusttheoffice"}, "w2")}
      </div>
    `
  },
  recording: {
    title:"The Recording — Audio Transcript",
    desc:"Soleil's recording is locked. Passcode required. Hint: something she SAW tonight, not heard.",
    code:"6SWABBED",
    unlockId:"recording",
    body:`
      <div class="feed">
        <div class="audio-block">
          <h4>🎙️ fieldnote_003_recording</h4>
          <audio controls preload="none" src="audio/recording.mp3">
            Your browser does not support audio.
          </audio>
          <div class="audio-missing" id="audio-fallback" style="display:none">
            <code>audio/recording.mp3</code> not found — transcript below.
          </div>
        </div>
        ${postCard({who:"Soleil", handle:"@fieldnotes", when:"12:11 AM · after the mixer",
          title:"Field Note 003 — Transcript (partial)",
          body:`<p><b>[audio begins]</b></p>
          <p>...music. laughing. somebody yelling "DJ hold space" and somebody else yelling "PAT NO."</p>
          <p>then the fight. screaming. security radios.</p>
          <p><b>[12 seconds of silence]</b></p>
          <p>then a voice that is not in the room. it's on the recording. it wasn't in the room.</p>
          <p><b>"six subjects confirmed. proceed with collection."</b></p>
          <p>then the camera turns — i didn't turn it — and for one frame there is a face. it is not a student's face. it is not a security guard's face. it is not a face.</p>
          <p><b>[audio ends]</b></p>
          <p>i have watched this 14 times. the face is different every time.</p>`,
          tag:"#003 #transcript #donotwatchagain"}, "rec3")}
        <div class="locked-inline">
          <div>👁️ <b>A new folder appeared on the hub.</b><br><small>It wasn't there before.</small></div>
        </div>
      </div>
    `
  },
  collection: {
    title:"wellness.bluebell.edu / collection",
    desc:"Restricted. Passcode required. Hint: the incident report says how many were swabbed.",
    code:"SIX",
    unlockId:"collection",
    body:`
      <div class="feed">
        <article class="post" style="border-left-color:#ff6b6b">
          <div class="post-head">
            <div class="post-ava">🧪</div>
            <div class="post-who"><span class="nm">Collection Portal</span><span class="hd">wellness.bluebell.edu/collection</span></div>
            <span class="post-when">Authorized eyes only</span>
          </div>
          <h3 class="post-title">COLLECTION LOG — CYCLE 26</h3>
          <div class="post-body">
            <p><b>Subjects collected this cycle:</b> 6</p>
            <p><b>Subjects processed:</b> 6</p>
            <p><b>Subjects successfully returned:</b> 5</p>
            <p><b>Subjects not returned:</b> 1</p>
            <p><b>Note:</b> The unreturned subject has been reclassified as a <em>resident</em>. Please do not refer to residents as students. Residents do not have families. Residents have origins.</p>
            <p><b>Note:</b> The unreturned subject was recorded. The recording is a hazard. If found, do not listen. The recording has been locked. The passcode is a number. The number is how many we took.</p>
          </div>
        </article>
        <div class="locked-inline" style="border-color:var(--gold)">
          <div>🗄️ <b>The archive is now accessible.</b><br><small>Hint: the incident report has four black bars. Click them in order: 1 → 2 → 3 → 4.</small></div>
          <button class="ms-btn" onclick="openIncident()">Go to incident report →</button>
        </div>
      </div>
    `
  },
  archive: {
    title:"Archive 1953 — Access",
    desc:"Declassified memo. Passcode required. Hint: the redacted words spell something.",
    code:"ORIGINCLASSIFIEDTHERESIDENTS",
    unlockId:"archive",
    body:`
      <div class="feed">
        <div class="archive-doc">
          <div class="ad-stamp">DECLASSIFIED</div>
          <h4>UNITED STATES DEPARTMENT OF DEFENSE — SPECIAL PROGRAM OFFICE</h4>
          <p><b>MEMORANDUM — OCT 1953</b></p>
          <p><b>RE:</b> <span class="ad-redact">████████████████████</span> population management, domestic.</p>
          <p><b>FINDINGS:</b> The population designated <span class="ad-redact">████████</span> is of non-terrestrial lineage. Origin: <span class="ad-redact">████████████</span>, <b>OCT 1953</b> confirmation. The population is not to be informed.</p>
          <p><b>METHOD:</b> Containment through the following mechanisms:</p>
          <p>1. <b>Dispersion</b> — educational, housing, and transit systems are to be arranged such that the population remains fragmented, stressed, and documented. The goal is not exclusion. The goal is <em>disorganization</em>.</p>
          <p>2. <b>Documentation</b> — every member of the population is to be registered. "Wellness" is the approved cover term. Registration is to be framed as care.</p>
          <p>3. <b>Observation</b> — members of the population who exhibit "field research" behavior are to be monitored and, where useful, <em>encouraged</em>. Their notes are to be collected. Their recordings are to be collected. <b>We are not the only ones taking notes.</b></p>
          <p>4. <b>Return</b> — collected subjects are to be processed and returned. Returned subjects are to be reclassified as <b>RESIDENTS</b>. Residents do not have families. Residents have <b>ORIGINS</b>.</p>
          <p><b>NOTE ON THE RECORDING:</b> A recording has been flagged as a hazard. It shows a face that is not a face. The recording's passcode is a number. The number is how many we take at a time. <b>6</b>.</p>
          <p><b>NOTE ON THE RESIDENTS:</b> Residents are aware of us. Some have formed a counter-practice. They call it <em>"check your phones."</em> They are right to. But their practice is incomplete. They do not know what we are containing. <b>Neither do we.</b></p>
          <p><b>CONCLUSION:</b> They were never the experiment. They were the control group. The experiment is <span class="ad-redact">████████████████████</span>.</p>
        </div>
        <div class="locked-inline" style="border-color:var(--gold)">
          <div>🗄️ <b>Read the ??? folder again — it has something new.</b></div>
          <button class="ms-btn primary" onclick="openPage('nowhere')">Open ??? folder →</button>
        </div>
        <div class="locked-inline" style="border-color:#ff6b6b">
          <div>🔀 <b>An order puzzle:</b><br><small>Visit <code>Field Notes → Luminous → CJ → The Incident</code> in that exact order.</small></div>
        </div>
      </div>
    `
  },
  reveal: {
    title:"THE FINAL PAGE",
    desc:"Enter the archive passcode. Hint: ARCHIVE-1953.",
    code:"ARCHIVE-1953",
    unlockId:"reveal",
    body:`
      <div class="feed">
        <div class="ending-final">
          <h2>THE CONTROL GROUP</h2>
          <p>You read the archive. You visited the pages in order. You followed the recording. You followed the bars.</p>
          <p>So here is the truth, plainly:</p>
          <p><b>Black people are descendants of an extraterrestrial lineage the US government has known about since October 1953.</b> The wellness office is a registry. The campus is a sorting facility. The GPS is a handler. The incident was a collection. The "residents" are people who were taken and returned and told they were students. The recording is a signal, not a face. The signal is older than the school, older than the government.</p>
          <p>The government found it in 1953 and built all of this around it. The goal was never exclusion. The goal was <b>disorganization</b>. Make the blocks harder to live in on purpose. Keep the population stressed, fragmented, documented — and unaware.</p>
          <p>Soleil was right to study them. She was studying a people the state classified as non-human. And her field notes were being collected <i>from her</i> the whole time. So were yours.</p>
          <p>You made a student ID. You picked a major. You picked a hometown. You made a profile. You are in the registry now.</p>
          <p>You were never the observer. You were always the <b>observed</b>.</p>
          <div class="term">
&gt; connection closed.<br>
&gt; profile saved: ${CHAR.name} · ${CHAR.major} · ${CHAR.hometown}<br>
&gt; status: RESIDENT<br>
&gt; thank you for your participation.<br>
&gt; _ 
          </div>
          <div class="replay"><button class="ms-btn primary" onclick="showEndings()">Choose how this ends →</button></div>
        </div>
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
  show("locked");
}
$("lock-back").onclick=()=>{ show("hub"); };
$("lock-go").onclick=tryUnlock;
$("lock-input").addEventListener("keydown",e=>{ if(e.key==="Enter") tryUnlock(); });
function tryUnlock(){
  const L=LOCKS[currentLock]; if(!L) return;
  const val=($("lock-input").value||"").trim().toUpperCase();
  if(val===L.code){
    if(L.unlockId) markUnlocked(L.unlockId);
    currentPage=currentLock;
    $("page-title").textContent=L.title+".exe";
    $("page-crumb").textContent="bluebell.edu / secure / "+currentLock;
    $("page-content").innerHTML=L.body;
    show("page");
    if(currentLock==="recording"){
      const a=document.querySelector("audio");
      if(a){
        a.addEventListener("error", ()=>{ const fb=$("audio-fallback"); if(fb) fb.style.display="block"; });
        setTimeout(()=>{ if(a.readyState===0){ const fb=$("audio-fallback"); if(fb) fb.style.display="block"; } }, 900);
      }
    }
    if(L.unlockId==="recording"){ buildDesk(); }
    if(L.unlockId==="archive"){ buildDesk(); }
  } else {
    $("lock-msg").style.color="var(--bad)";
    $("lock-msg").textContent="Incorrect passcode.";
  }
}

/* ============ ENDINGS ============ */
function showEndings(){
  currentPage="endings";
  $("page-title").textContent="Choose Your Ending.exe";
  $("page-crumb").textContent="bluebell.edu / — / endings";
  $("page-content").innerHTML=`
    <div class="feed">
      <article class="post">
        <div class="post-head">
          <div class="post-ava">⌛</div>
          <div class="post-who"><span class="nm">The Block</span><span class="hd">@—</span></div>
          <span class="post-when">Now</span>
        </div>
        <h3 class="post-title">Three ways this ends</h3>
        <div class="post-body">
          <p>You have everything. You know what they are. You know what the campus is for. You know the signal.</p>
          <p>What you do next is the ending. Pick one.</p>
        </div>
      </article>
      <div class="ending-wrap">
        <div class="ending-card" onclick="endObserver()">
          <h3>ENDING A — THE OBSERVER</h3>
          <div class="e-sub">you keep reading. you don't intervene.</div>
          <p>You know everything. You have Soleil's files. You have the archive. You have the recording. You have the whole machinery, laid out.</p>
          <p>You never tell anyone. You never go to the wellness office. You watch.</p>
          <p>Soleil is "withdrawn from the university." You have her notes. The last page is your wellness profile being generated — because you made an ID, you picked a major, you picked a hometown. You were in the registry the whole time.</p>
        </div>
        <div class="ending-card" onclick="endFriend()">
          <h3>ENDING B — THE FRIEND</h3>
          <div class="e-sub">you use the codes to warn them.</div>
          <p>You know the codes. You know the order. You use it to warn the ensemble — one text, one comment, one "don't sign the form."</p>
          <p>You save one or two. The others are "transferred." Jon-Jon is gone. Yaz is gone. Marcus is gone. CJ and Darnell stay behind, and they stay quiet, and they wait.</p>
          <p>Your last guestbook entry is from whoever you saved. It says thank you. It says <em>they're still looking for the rest.</em></p>
        </div>
        <div class="ending-card" onclick="endReveal()">
          <h3>ENDING C — THE REVEAL</h3>
          <div class="e-sub">you give the truth to everyone.</div>
          <p>You post the archive. You post the recording. You post the collection log. You post the incident report with the bars uncovered.</p>
          <p>The site goes down for an hour. When it comes back, the wellness office is gone. The campus safety page is gone. The GPS voice is gone.</p>
          <p>All that's left is a single page, and a single line, and a terminal prompt that says the signal is still here.</p>
          <p>The system was never the government. The system was the <em>signal</em>. The government was just the first one to find it. Now everyone knows. Now the control group knows what it's the control group of.</p>
        </div>
      </div>
    </div>
  `;
  show("page");
}

function endObserver(){
  $("page-content").innerHTML=`
    <div class="ending-final">
      <h2>ENDING A — THE OBSERVER</h2>
      <p>You never tell anyone. You watch.</p>
      <p>Soleil is "withdrawn from the university." The wellness office says it is "supporting the family." You have her notes. You have the archive. You have the recording.</p>
      <p>You are still in the registry. You made an ID. You picked a major. You picked a hometown. The profile generates itself.</p>
      <div class="term">
&gt; profile saved: ${CHAR.name}<br>
&gt; major: ${CHAR.major}<br>
&gt; hometown: ${CHAR.hometown}<br>
&gt; status: OBSERVER — Resident<br>
&gt; note: observer watched. observer did not act.<br>
&gt; thank you for your participation.<br>
&gt; _ 
      </div>
      <div class="replay"><button class="ms-btn primary" onclick="showEndings()">Choose another ending →</button></div>
    </div>
  `;
}
function endFriend(){
  $("page-content").innerHTML=`
    <div class="ending-final">
      <h2>ENDING B — THE FRIEND</h2>
      <p>You used the codes. You warned them.</p>
      <p>One or two are saved. Jon-Jon is gone. Yaz is gone. Marcus is gone. CJ and Darnell stay behind and stay quiet and wait.</p>
      <p>Your last guestbook entry is from whoever you saved. It says thank you. It says they're still looking for the rest.</p>
      <div class="term">
&gt; warning sent: 1<br>
&gt; saved: 1<br>
&gt; transferred: 3<br>
&gt; still looking: 2<br>
&gt; note: you did what you could.<br>
&gt; thank you for your participation.<br>
&gt; _ 
      </div>
      <div class="replay"><button class="ms-btn primary" onclick="showEndings()">Choose another ending →</button></div>
    </div>
  `;
}
function endReveal(){
  $("page-content").innerHTML=`
    <div class="ending-final">
      <h2>ENDING C — THE REVEAL</h2>
      <p>You posted everything. The archive. The recording. The collection log. The incident report with the bars uncovered.</p>
      <p>The site went down for an hour. When it came back, the wellness office was gone. Campus safety was gone. The GPS voice was gone.</p>
      <p>All that's left is a single page, and a single line, and a terminal prompt that says the signal is still here.</p>
      <p>The system was never the government. The system was the signal. The government was just the first one to find it. Now everyone knows. Now the control group knows what it's the control group of.</p>
      <div class="term">
&gt; archive posted: yes<br>
&gt; recording posted: yes<br>
&gt; collection log posted: yes<br>
&gt; incident report posted: yes<br>
&gt; status: everyone is a resident now<br>
&gt; the signal is still here.<br>
&gt; _ 
      </div>
      <div class="replay"><button class="ms-btn primary" onclick="showEndings()">Choose another ending →</button></div>
    </div>
  `;
}

/* ---------- boot ---------- */
updateIdCard();
if(localStorage.getItem(SAVE_KEY)){ enterHub(); }