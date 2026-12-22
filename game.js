/* ================= Cocoa Butter — Bluebell Community Hub v3 =================
   v3:
   - Chapter 2 rewritten: THE MIXER INCIDENT (Yaz jumped, cast detained)
   - Campusgram (Instagram-style feed, auto-loads /photos/*.jpg if present)
   - The Incident (campus news + redacted security report)
   - Pat, CJ & Darnell folders
   - Subtle creepy tweets from Lina & Jasira
   ========================================================================== */
const $ = id => document.getElementById(id);

/* ---------- Player ---------- */
const CHAR = { name:"Jordan", pronouns:"she/her", hometown:"South Side, Chicago", major:"Anthropology", photo:null };

function show(id){
  document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));
  $(id).classList.add("active");
}
const SAVE_KEY="cocoa_butter_player_v3";
function savePlayer(){ try{ localStorage.setItem(SAVE_KEY, JSON.stringify(CHAR)); }catch(e){} }
function loadPlayer(){ try{ const raw=localStorage.getItem(SAVE_KEY); if(raw) Object.assign(CHAR, JSON.parse(raw)); }catch(e){} }
loadPlayer();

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
  const file=e.target.files && e.target.files[0];
  if(!file) return;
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
}

const HUBS = [
  {id:"notes",     icon:"📓", title:"Field Notes",         desc:"Soleil's research log. Start here.", corner:"📎"},
  {id:"deals",     icon:"💸", title:"Deals",               desc:"Jon-Jon's not-to-be-missed offers.", corner:"🔥"},
  {id:"luminous",  icon:"✨", title:"Luminous",            desc:"@LighskinnedYaz — beauty & wellness.", corner:"📸"},
  {id:"mixer",     icon:"🎉", title:"The Mixer",           desc:"Lina's party calendar. Zero responsibility.", corner:"🥂"},
  {id:"campusgram",icon:"📷", title:"Campusgram",          desc:"What everyone's posting right now.", corner:"💜"},
  {id:"incident",  icon:"🚨", title:"The Incident",        desc:"Campus news & security report.", corner:"⚠️"},
  {id:"southside", icon:"👟", title:"South Side Fit Check", desc:"Marcus. Trust the fit.", corner:"🧢"},
  {id:"hairdiary", icon:"💇🏾", title:"Hair Diary",         desc:"Jasira's leave-out survival guide.", corner:"🔥"},
  {id:"cj",        icon:"🧢", title:"CJ & Darnell",         desc:"The ones who 'know something.'", corner:"👀"},
  {id:"pat",       icon:"🌱", title:"Pat",                  desc:"Holds space. For everything.", corner:"🕯️"}
];

function buildDesk(){
  const d=$("hub-desk"); d.innerHTML="";
  HUBS.forEach(h=>{
    const el=document.createElement("div"); el.className="folder";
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

/* ============ FEED POST HELPER ============ */
function postCard(p){
  const initial=(p.who||"?")[0].toUpperCase();
  const avaStyle=p.photo?`background-image:url(${p.photo})`:"";
  const avaInner=p.photo?"":initial;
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
    </article>
  `;
}

/* ============ PHOTO LOADER ============
   If you add images to /photos (e.g. photos/yaz1.jpg), they auto-load.
   Otherwise the emoji/gradient placeholder shows. */
const PHOTO_CACHE={};
function photoTag(src, emoji, bg){
  return `<div class="cg-photo" style="background:${bg}" data-src="${src}">
    <span class="cg-emoji">${emoji}</span>
  </div>`;
}
function loadCampusgramPhotos(){
  document.querySelectorAll(".cg-photo[data-src]").forEach(el=>{
    const src=el.getAttribute("data-src");
    if(!src) return;
    const img=new Image();
    img.onload=()=>{
      const i=document.createElement("img");
      i.src=src; i.alt="";
      el.appendChild(i);
    };
    img.onerror=()=>{ /* keep placeholder */ };
    img.src=src;
  });
}

/* ============ CAMPUSGRAM POSTS ============ */
const CGRAM = [
  { who:"Yaz ✨", handle:"@LighskinnedYaz", loc:"Bluebell University", when:"Move-In Day",
    photo:"photos/yaz1.jpg", emoji:"✨", bg:"linear-gradient(160deg,#ff7ac6,#7b2ff7)",
    cap:`<b>@LighskinnedYaz</b> Good morning my luminous angels! Move in day. We will NOT be looking crusty and crunchy. 💜`, likes:"1,204", comments:"86" },
  { who:"Lina", handle:"@the_mixer", loc:"Bluebell University", when:"Move-In Day",
    photo:"photos/lina1.jpg", emoji:"🥂", bg:"linear-gradient(160deg,#c77dff,#4a1d8a)",
    cap:`<b>@the_mixer</b> freshman mixer tonight. if you know you know. 💅`, likes:"342", comments:"28" },
  { who:"Jon-Jon", handle:"@jonjon_deals", loc:"The Library (allegedly)", when:"Move-In Day",
    photo:"photos/jonjon1.jpg", emoji:"💸", bg:"linear-gradient(160deg,#ffd166,#7b2ff7)",
    cap:`<b>@jonjon_deals</b> wristbands. beyonce tickets. all legit. all final. no refunds. 🎟️`, likes:"77", comments:"14" },
  { who:"Jasira", handle:"@hairdiary", loc:"Dorm", when:"Move-In Day",
    photo:"photos/jasira1.jpg", emoji:"💇🏾", bg:"linear-gradient(160deg,#ff7ac6,#ffd166)",
    cap:`<b>@hairdiary</b> day one and the leave-out is already fighting for its life. also WHERE is my flat iron.`, likes:"58", comments:"9" },
  { who:"Soleil", handle:"@fieldnotes", loc:"Dorm base", when:"Move-In Day",
    photo:"photos/soleil1.jpg", emoji:"📓", bg:"linear-gradient(160deg,#4a1d8a,#1a0b2e)",
    cap:`<b>@fieldnotes</b> field note 001. arrival. observation ongoing. (do not perceive me.)`, likes:"23", comments:"4" },
  { who:"Marcus", handle:"@southsidefitcheck", loc:"South Side (allegedly)", when:"Move-In Day",
    photo:"photos/marcus1.jpg", emoji:"🧢", bg:"linear-gradient(160deg,#5ec8e8,#2a1250)",
    cap:`<b>@southsidefitcheck</b> fit check. had to treat myself for making it this far. 💯`, likes:"190", comments:"31" },
  { who:"Pat", handle:"@pat_holds_space", loc:"The Quad", when:"Move-In Day",
    photo:"photos/pat1.jpg", emoji:"🌱", bg:"linear-gradient(160deg,#7bd88f,#2a1250)",
    cap:`<b>@pat_holds_space</b> holding space for everyone starting their journey today. as a white ally i stand with you. DM me for my syllabus. 🌱`, likes:"12", comments:"87" },
  /* ---- AFTER THE MIXER ---- */
  { who:"Yaz ✨", handle:"@LighskinnedYaz", loc:"Student Health Center", when:"11:47 PM · THE MIXER",
    photo:"photos/yaz2.jpg", emoji:"🩹", bg:"linear-gradient(160deg,#2a0e1a,#7b2ff7)",
    cap:`<b>@LighskinnedYaz</b> to the girls who jumped me at the mixer: i'm praying for you. 💜 my ring light is cracked. my camera is fine. my face is fine. everyone is FINE.`, likes:"2,891", comments:"410" },
  { who:"Lina", handle:"@the_mixer", loc:"somewhere safe", when:"11:52 PM · THE MIXER",
    photo:"photos/lina2.jpg", emoji:"🤫", bg:"linear-gradient(160deg,#4a1d8a,#2a0e1a)",
    cap:`<b>@the_mixer</b> mixer was lit. nobody got caught. everything's fine. (why did security take my phone. why did they take everyone's phone.)`, likes:"88", comments:"22" },
  { who:"Jasira", handle:"@hairdiary", loc:"Dorm", when:"11:58 PM · THE MIXER",
    photo:"photos/jasira2.jpg", emoji:"😐", bg:"linear-gradient(160deg,#2a1250,#7b2ff7)",
    cap:`<b>@hairdiary</b> my flat iron showed up in my room tonight. i didn't put it there. i told no one. anyway. hair's fine. 😐`, likes:"41", comments:"13" },
  { who:"Marcus", handle:"@southsidefitcheck", loc:"Dorm", when:"12:04 AM · after the mixer",
    photo:"photos/marcus2.jpg", emoji:"😳", bg:"linear-gradient(160deg,#2a1250,#1a0b2e)",
    cap:`<b>@southsidefitcheck</b> security detained like 6 of us after the fight. they took our phones. they asked us the same questions over and over. CJ said don't answer. so i didn't answer. now i'm home and i don't remember how i got home.`, likes:"63", comments:"17" },
  { who:"Soleil", handle:"@fieldnotes", loc:"Dorm base", when:"12:11 AM · after the mixer",
    photo:"photos/soleil3.jpg", emoji:"📓", bg:"linear-gradient(160deg,#1a0b2e,#4a1d8a)",
    cap:`<b>@fieldnotes</b> field note 003. the mixer. i was recording. i have the recording. the recording has something on it that i did not film.`, likes:"9", comments:"2" },
  { who:"Pat", handle:"@pat_holds_space", loc:"The Quad", when:"12:20 AM · after the mixer",
    photo:"photos/pat2.jpg", emoji:"🕯️", bg:"linear-gradient(160deg,#7bd88f,#1a0b2e)",
    cap:`<b>@pat_holds_space</b> in light of tonight's events i'm hosting a healing circle tomorrow at 4. this is a safe space for ALL voices. (attendance is mandatory.) 🕯️`, likes:"5", comments:"203" }
];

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
        <div class="post-body"><p>Photos auto-load from <code>/photos/</code> if present. Otherwise placeholders show — that's fine for now.</p></div>
      </article>
      <div class="cg-wrap">
        ${CGRAM.map(p=>`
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
            <div class="cg-meta"><span>❤️ ${p.likes}</span><span>💬 ${p.comments}</span></div>
          </div>
        `).join("")}
      </div>
    </div>
  `;
  show("page");
  loadCampusgramPhotos();
}

/* ============ THE INCIDENT ============ */
function openIncident(){
  currentPage="incident";
  $("page-title").textContent="The Incident.exe";
  $("page-crumb").textContent="bluebell.edu / news / incident";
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
        <b>Reported by:</b> <span class="redact">███████████████</span><br>
        <b>Complainant:</b> <span class="redact">███████████████</span> (Y. — "influencer")<br>
        <b>Subjects detained:</b> 6<br>
        <b>Subjects released:</b> 6<br>
        <b>Subjects photographed:</b> 6<br>
        <b>Subjects swabbed:</b> 6<br>
        <b>Subjects' phones taken:</b> 6<br>
        <b>Subjects who remember signing a form:</b> 0</p>
        <hr style="margin:12px 0;border-color:#1a0b2e">
        <p><b>Summary:</b> Complainant reported being "jumped" by a group of dark-skinned girls. Complainant did not press charges. Complainant did not name anyone. Complainant was asked to name anyone. Complainant said "i don't know, they all looked the same." This statement was struck from the record.</p>
        <p><b>Additional notes:</b> A student matching the description of <span class="redact">██████████</span> was observed recording the altercation. The recording was not recovered. We are looking for the recording.</p>
        <p><b>Recommendation:</b> Follow up with all students on the guest list. Especially the ones who were not at the party. <span class="redact">███████████████████</span>.</p>
        <div class="stamp">CONFIDENTIAL · DO NOT DISTRIBUTE</div>
      </div>
    </div>
  `;
  show("page");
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
          tag:"#fieldnote #001 #arrival"})}
        ${postCard({who:"Soleil", handle:"@fieldnotes", when:"11:02 AM · Move-In Day",
          title:"Observation: the quad",
          body:`<p>Subculture located. Lively bunch of Black students on the grass. Skin glistening, laughing loudly, passing balls. Interesting.</p>
          <p>Also observed: a Naperville subject claiming South Side origins. Evidence: $1300 bag, fresh manicure, smells like a brand-new car. Probability of successful performance: 27%. Likelihood of social embarrassment: 98%.</p>`,
          tag:"#observation #subculture"})}
        ${postCard({who:"Soleil", handle:"@fieldnotes", when:"12:40 PM · Move-In Day",
          title:"Dad's ultimatum",
          body:`<p>Two friends before fall break, or the AV gear gets donated. I have notes. I have a plan. I have... no friends.</p>`,
          tag:"#stakes #avgear"})}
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
          tag:"#beyonce #wristbands #notascam"})}
        ${postCard({who:"Jon-Jon", handle:"@jonjon_deals", when:"9:34 AM · Move-In Day",
          title:"Terms & conditions",
          body:`<p>All sales final. No refunds. No cap. You didn't get this from me. If anyone asks, I was at the library.</p>`,
          tag:"#fineprint"})}
        ${postCard({who:"Jon-Jon", handle:"@jonjon_deals", when:"11:50 PM · after the mixer",
          title:"yo.",
          body:`<p>security took my phone. i got it back. it's not my phone. like. it's the same phone. but it's not.</p>
          <p>they asked me my mom's maiden name. i don't know my mom's maiden name. i told them i don't know. they said "we know."</p>`,
          tag:"#what"})}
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
          tag:"#luminous #moveinday #grwm"})}
        ${postCard({who:"Yaz ✨", handle:"@LighskinnedYaz", when:"8:20 AM · Move-In Day",
          title:"My morning routine (linked)",
          body:`<p>Skincare, serums, and a little discipline. (If a certain roommate is reading this: yes, that is my entire desk. Please don't move my things.)</p>
          <p>PROMO: use code <code>GLOW-UP-10</code> for 10% off — <em>my</em> link only.</p>`,
          tag:"#skincare #promo"})}
        ${postCard({who:"Yaz ✨", handle:"@LighskinnedYaz", when:"1:15 PM · Move-In Day",
          title:"Tomorrow's campus tour",
          body:`<p>Taking the camera around campus. If you see me filming, smile! 📸</p>`,
          tag:"#campustour"})}
        ${postCard({who:"Yaz ✨", handle:"@LighskinnedYaz", when:"11:47 PM · Student Health Center",
          title:"to everyone asking: i'm fine.",
          body:`<p>i'm fine. i'm fine. my face is fine. they jumped me at the mixer and i'm fine. the security guards were actually very nice. they asked me a lot of questions about my family. i answered. i don't know why i answered.</p>
          <p>anyway. tomorrow's skincare post is cancelled. we're not glowing. we're surviving. 💜</p>`,
          tag:"#surviving #notokay"})}
      </div>
    `
  },
  mixer: {
    title:"The Mixer — Lina", crumb:"bluebell.edu / the-mixer",
    html:`
      <div class="feed">
        ${postCard({who:"Lina", handle:"@the_mixer · party calendar", when:"7:50 AM · Move-In Day",
          title:"Freshman Mixer — Tonight",
          body:`<p>You already know where to be. Wristbands at the door. If you know, you know.</p>
          <p>(S/o to E-man for carrying my boxes up. You're a real one, shorty.)</p>`,
          tag:"#themixer #freshman"})}
        ${postCard({who:"Lina", handle:"@the_mixer", when:"2:30 PM · Move-In Day",
          title:"Guest list (partial)",
          body:`<p>Freshmen. Sophomores. A guy named Emmanuel who owes me a favor. That girl from the hallway with the camera (she seems nice). <em>Not</em> my roommate situation. Long story.</p>`,
          tag:"#guestlist"})}
        ${postCard({who:"Lina", handle:"@the_mixer", when:"11:52 PM · THE MIXER",
          title:"so. tonight happened.",
          body:`<p>somebody brought a speaker. somebody brought a whole DJ. somebody brought a girl named Pat who wanted to "hold space" for the DJ.</p>
          <p>then the fight. then security. then the paperwork. six of us. they took our phones. they took our pictures. they swabbed us. <em>swabbed</em>. like a doctor. like a lab.</p>
          <p>everyone's saying it was nothing. it was not nothing.</p>`,
          tag:"#themixer #somethinghappened"})}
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
          tag:"#fitcheck #southside"})}
        ${postCard({who:"Marcus", handle:"@southsidefitcheck", when:"10:12 AM · Move-In Day",
          title:"About me",
          body:`<p>Used to trap a little. Had to get out the mud. Came to school to get out that life. Totally didn't look up "how to talk street" on the way over here.</p>`,
          tag:"#aboutme"})}
        ${postCard({who:"Marcus", handle:"@southsidefitcheck", when:"11:58 AM · Move-In Day",
          title:"Current status",
          body:`<p>Mom, did you pack my anxiety meds????</p>`,
          tag:"#urgent #mom"})}
        ${postCard({who:"Marcus", handle:"@southsidefitcheck", when:"12:04 AM · after the mixer",
          title:"they took our phones",
          body:`<p>security detained like 6 of us after the fight. they took our phones. they asked us the same questions over and over. CJ said don't answer. so i didn't answer.</p>
          <p>they asked me where i was "really" from. not naperville. "where are you <em>really</em> from." i said naperville. they said "that's not what we're asking."</p>
          <p>i told them englewood. i don't know why i told them englewood.</p>`,
          tag:"#theyaskedme"})}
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
          tag:"#leavout #survival"})}
        ${postCard({who:"Jasira", handle:"@hairdiary", when:"9:05 AM · Move-In Day",
          title:"Leave-out watch",
          body:`<p>The GPS said "your leave-out looks left out." I have never been more disrespected by a machine in my life.</p>`,
          tag:"#gpsroast #rude"})}
        ${postCard({who:"Jasira", handle:"@hairdiary", when:"11:58 PM · late night",
          title:"weirdest thing",
          body:`<p>My flat iron showed up in my room. I didn't put it there. I told NO ONE.</p>
          <p>I asked security if anyone came in. They said "no one came in." Then they asked me if I was "feeling okay at home." I said I live on campus. They wrote something down.</p>
          <p>Anyway my hair is fine. Everything is fine.</p>`,
          tag:"#??? #whoputthishere"})}
      </div>
    `
  },
  cj: {
    title:"CJ & Darnell", crumb:"bluebell.edu / cj-darnell",
    html:`
      <div class="feed">
        ${postCard({who:"CJ", handle:"@cj_nike_tech · South Side", when:"Move-In Day",
          title:"to the freshmen",
          body:`<p>type shit. welcome to bluebell. if you from the city, you already know. if you not, stay close.</p>
          <p>and listen — the security guards here are not security. the wellness office is not wellness. watch what you put in those "profiles."</p>`,
          tag:"#knowyourblock"})}
        ${postCard({who:"Darnell", handle:"@darnell_af1", when:"Move-In Day",
          title:"what he said",
          body:`<p>real ones know. freshman year they give you a form. it says it's optional. it's not optional. the questions are not about your health.</p>
          <p>don't sign. don't answer. tell them you're from naperville. 💯</p>`,
          tag:"#theyknow"})}
        ${postCard({who:"CJ", handle:"@cj_nike_tech", when:"12:30 AM · after the mixer",
          title:"to the 6 they detained",
          body:`<p>y'all good? like. actually good?</p>
          <p>check your pockets. check your phone. if anything is different in the morning, don't tell them. tell me. tell <em>us</em>.</p>`,
          tag:"#6ofus #stayclose"})}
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
          tag:"#ally #holdingspace #syllabus"})}
        ${postCard({who:"Pat", handle:"@pat_holds_space", when:"12:20 AM · after the mixer",
          title:"healing circle (mandatory)",
          body:`<p>in light of tonight's events, i'm hosting a healing circle tomorrow at 4 in the Student Wellness office. this is a safe space for ALL voices. (attendance is mandatory.)</p>
          <p>we will be processing together. we will be sharing our stories. i'll be taking notes. 💜</p>`,
          tag:"#healingcircle #mandatory"})}
      </div>
    `
  }
};

let currentPage="notes";
function openPage(id){
  if(id==="campusgram"){ openCampusgram(); return; }
  if(id==="incident"){ openIncident(); return; }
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
  const entries=[
    {who:"Jon-Jon", handle:"@jonjon_deals", when:"Move-In Day", body:`Aye who got wristbands? I got wristbands. Don't tell the front desk. Also if the guestbook is reading this — <code>the door code is the code</code>. You know the one. It's not that deep.`},
    {who:"Yaz ✨", handle:"@LighskinnedYaz", when:"Move-In Day", body:`Luminous angels!! Use my code <code>GLOW-UP-10</code> for 10% off. Also who took my entire desk. I'm not mad, I'm asking.`},
    {who:"Lina", handle:"@the_mixer", when:"Move-In Day", body:`Mixer tonight. Wristbands at the door. If you don't have one, that's between you and the door. 🤷🏾‍♀️`},
    {who:"Marcus", handle:"@southsidefitcheck", when:"Move-In Day", body:`South Side stand up. CJ and Darnell know what's up. (mom pls confirm you packed the meds)`},
    {who:"Jasira", handle:"@hairdiary", when:"Move-In Day", body:`if anyone sees a flat iron in a car pls lmk. i can't do this again.`},
    {who:"Soleil", handle:"@fieldnotes", when:"Move-In Day", body:`Field note 001. Arrival. Observation ongoing. (Please stop asking me to "come outside." I am observing. From in here.)`},
    {who:"CJ", handle:"@cj_nike_tech", when:"Move-In Day", body:`to the freshmen: don't sign the form. you know which one.`},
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
    body:`
      <div class="feed">
        ${postCard({who:"Soleil", handle:"@fieldnotes", when:"4:22 PM · Move-In Day",
          title:"Field Note 002 — First Anomaly",
          body:`<p>Something is off about the wellness office. They sent a "first-year profile" form to my student email before I even got a student email.</p>
          <p>The form asks for things that aren't wellness. "Family origin." "Genetic history." "Physical traits." It says the profile is <em>mandatory</em>.</p>
          <p>I have decided not to fill it out. I have also decided to keep observing.</p>`,
          tag:"#anomaly #002"})}
      </div>
    `
  },
  wellness: {
    title:"Student Wellness & Success Office",
    desc:"Enter your wellness profile passcode to continue.",
    code:"GLOW-UP-10",
    body:`
      <div class="feed">
        ${postCard({who:"Bluebell Wellness", handle:"@bluebellwellness · official", when:"Now",
          title:"Wellness Profile — Welcome",
          body:`<p>Please confirm your identity to view your profile.</p>
          <p><b>Status:</b> profile pending.</p>
          <p><b>Note:</b> Your profile is used to keep you safe. Profiles help us understand our students. Profiles help us take care of you.</p>
          <p>If you have questions, do not contact the office. Do not tell anyone. The office will find you.</p>`,
          tag:"#confidential #mandatory"})}
        ${postCard({who:"unknown", handle:"@—", when:"hidden · page source",
          title:"Hidden comment",
          body:`<p><code>&lt;!-- we are sorry. keep reading. --&gt;</code></p>`,
          tag:"#donttrusttheoffice"})}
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
updateIdCard();
if(localStorage.getItem(SAVE_KEY)){ enterHub(); }