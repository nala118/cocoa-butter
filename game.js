/* ================= Cocoa Butter — Bluebell Community Hub v2 =================
   v2 changes:
   - Photo upload / monogram instead of drawn avatar
   - Twitter/Slap-style feed with bold headers, handles, explicit timestamps
   - Desktop folder-style hub
   - Wellness lock code is now GLOW-UP-10 (Yaz's guestbook promo)
   - Chapter 2: The Mixer + Pat + CJ & Darnell + first "wrong" beat
   ========================================================================== */
const $ = id => document.getElementById(id);
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));

/* ---------- Player ---------- */
const CHAR = {
  name:"Jordan", pronouns:"she/her", hometown:"South Side, Chicago", major:"Anthropology",
  photo:null // data URL or null
};

/* ---------- Screens ---------- */
function show(id){
  document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));
  $(id).classList.add("active");
}

/* ---------- Save/load ---------- */
const SAVE_KEY="cocoa_butter_player_v2";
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

/* ---------- ID maker wiring ---------- */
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
    const img=$("id-img");
    img.src=CHAR.photo; img.style.display="block";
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
  if(CHAR.photo){
    av.textContent=""; av.style.backgroundImage=`url(${CHAR.photo})`;
  } else {
    av.style.backgroundImage="none";
    av.textContent=CHAR.name[0].toUpperCase();
  }
  buildDesk();
}

const HUBS = [
  {id:"notes",    icon:"📓", title:"Field Notes",        desc:"Soleil's research log. Start here.", corner:"📎"},
  {id:"deals",    icon:"💸", title:"Deals",              desc:"Jon-Jon's not-to-be-missed offers.", corner:"🔥"},
  {id:"luminous", icon:"✨", title:"Luminous",           desc:"@LighskinnedYaz — beauty & wellness.", corner:"📸"},
  {id:"mixer",    icon:"🎉", title:"The Mixer",          desc:"Lina's party calendar. Zero responsibility.", corner:"🥂"},
  {id:"southside",icon:"👟", title:"South Side Fit Check",desc:"Marcus. Trust the fit.", corner:"🧢"},
  {id:"hairdiary",icon:"💇🏾", title:"Hair Diary",        desc:"Jasira's leave-out survival guide.", corner:"🔥"}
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
// Each post: {who, handle, when, title, body, tag}
function postCard(p){
  const initial = (p.who||"?")[0].toUpperCase();
  const avaStyle = p.photo ? `background-image:url(${p.photo})` : "";
  const avaInner = p.photo ? "" : initial;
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
      ${p.title ? `<h3 class="post-title">${p.title}</h3>` : ""}
      <div class="post-body">${p.body}</div>
      ${p.tag ? `<span class="post-tag">${p.tag}</span>` : ""}
    </article>
  `;
}

/* ============ PAGES ============ */
const PAGES = {
  notes: {
    title:"Field Notes — Soleil",
    crumb:"bluebell.edu / fieldnotes",
    html:`
      <div class="feed">
        ${postCard({
          who:"Soleil", handle:"@fieldnotes · Anthropology, freshman", when:"8:14 AM · Move-In Day",
          title:"Field Note 001 — Arrival",
          body:`
            <p><em>(recording)</em> Field note: Day one. New environment. Predominantly white institution located somewhere outside of Chicago. Population: approximately 6,000 students.</p>
            <p>Primary research objective: observe social dynamics in an unfamiliar ecosystem.</p>
            <p>Secondary objective: survive freshman year.</p>
          `,
          tag:"#fieldnote #001 #arrival"
        })}
        ${postCard({
          who:"Soleil", handle:"@fieldnotes", when:"11:02 AM · Move-In Day",
          title:"Observation: the quad",
          body:`
            <p>Subculture located. Lively bunch of Black students on the grass. Skin glistening, laughing loudly, passing balls. Interesting.</p>
            <p>Also observed: a Naperville subject claiming South Side origins. Evidence: $1300 bag, fresh manicure, smells like a brand-new car. Probability of successful performance: 27%. Likelihood of social embarrassment: 98%.</p>
          `,
          tag:"#observation #subculture"
        })}
        ${postCard({
          who:"Soleil", handle:"@fieldnotes", when:"12:40 PM · Move-In Day",
          title:"Dad's ultimatum",
          body:`<p>Two friends before fall break, or the AV gear gets donated. I have notes. I have a plan. I have... no friends.</p>`,
          tag:"#stakes #avgear"
        })}
        <div class="locked-inline">
          <div>🔒 <b>Attached file is locked.</b><br><small>Passcode required. Hint: check the guestbook, and check Jon-Jon's deals.</small></div>
          <button class="ms-btn" onclick="openLocked('notes')">Open locked file</button>
        </div>
      </div>
    `
  },

  deals: {
    title:"Deals — Jon-Jon",
    crumb:"bluebell.edu / jonjon-deals",
    html:`
      <div class="feed">
        ${postCard({
          who:"Jon-Jon", handle:"@jonjon_deals · self-employed", when:"9:30 AM · Move-In Day",
          title:"🔥 JON-JON'S REAL DEALS 🔥",
          body:`
            <p>Freshman mixer tonight. Wristbands are "sold out." <em>But</em> your boy has a few left for the low. Hit me up.</p>
            <p>Also: Beyoncé tickets. A couple left. Come grab 'em before somebody else does.</p>
            <p>PROMO CODE for friends of the program: <code>LOUD-AND-WRONG</code> — mention it at the door, act like you know me.</p>
          `,
          tag:"#beyonce #wristbands #notascam"
        })}
        ${postCard({
          who:"Jon-Jon", handle:"@jonjon_deals", when:"9:34 AM · Move-In Day",
          title:"Terms & conditions",
          body:`<p>All sales final. No refunds. No cap. You didn't get this from me. If anyone asks, I was at the library.</p>`,
          tag:"#fineprint"
        })}
      </div>
    `
  },

  luminous: {
    title:"Luminous — @LighskinnedYaz",
    crumb:"bluebell.edu / luminous",
    html:`
      <div class="feed">
        ${postCard({
          who:"Yaz ✨", handle:"@LighskinnedYaz · beauty & wellness", when:"8:05 AM · Move-In Day",
          title:"Good morning my luminous angels! ✨",
          body:`
            <p>It's your girl @LighskinnedYaz and today is MOVE IN DAY! You already know, we will not be looking crusty and crunchy when we arrive, so let's get started!</p>
            <p>My room's smaller than I expected, so I hope my roommate doesn't mind me taking up a bit of extra space. I'm sure it'll be fine.</p>
          `,
          tag:"#luminous #moveinday #grwm"
        })}
        ${postCard({
          who:"Yaz ✨", handle:"@LighskinnedYaz", when:"8:20 AM · Move-In Day",
          title:"My morning routine (linked)",
          body:`
            <p>Skincare, serums, and a little discipline. (If a certain roommate is reading this: yes, that is my entire desk. Please don't move my things.)</p>
            <p>PROMO: use code <code>GLOW-UP-10</code> for 10% off — <em>my</em> link only.</p>
          `,
          tag:"#skincare #promo"
        })}
        ${postCard({
          who:"Yaz ✨", handle:"@LighskinnedYaz", when:"1:15 PM · Move-In Day",
          title:"Tomorrow's campus tour",
          body:`<p>Taking the camera around campus. If you see me filming, smile! 📸</p>`,
          tag:"#campustour"
        })}
      </div>
    `
  },

  mixer: {
    title:"The Mixer — Lina",
    crumb:"bluebell.edu / the-mixer",
    html:`
      <div class="feed">
        ${postCard({
          who:"Lina", handle:"@the_mixer · party calendar", when:"7:50 AM · Move-In Day",
          title:"Freshman Mixer — Tonight",
          body:`
            <p>You already know where to be. Wristbands at the door. If you know, you know.</p>
            <p>(S/o to E-man for carrying my boxes up. You're a real one, shorty.)</p>
          `,
          tag:"#themixer #freshman"
        })}
        ${postCard({
          who:"Lina", handle:"@the_mixer", when:"7:52 AM · Move-In Day",
          title:"My notes app, verbatim",
          body:`
            <p>1. Bluebell University — address below. 2. Don't text him back. 3. It's college. I just don't want us to tie each other down.</p>
          `,
          tag:"#notesapp #movingon"
        })}
        ${postCard({
          who:"Lina", handle:"@the_mixer", when:"2:30 PM · Move-In Day",
          title:"Guest list (partial)",
          body:`
            <p>Freshmen. Sophomores. A guy named Emmanuel who owes me a favor. That girl from the hallway with the camera (she seems nice). <em>Not</em> my roommate situation. Long story.</p>
          `,
          tag:"#guestlist"
        })}
        ${postCard({
          who:"Lina", handle:"@the_mixer", when:"9:48 PM · THE MIXER",
          title:"so. tonight happened.",
          body:`
            <p>Somebody brought a speaker. Somebody brought a whole DJ. Somebody brought a girl named Pat who wants to "hold space" for the DJ.</p>
            <p>Wristbands held up. Nobody got caught. I'm calling that a win.</p>
            <p>Also: I saw the girl with the camera leave early. She looked... not okay? Idk. Probably fine.</p>
          `,
          tag:"#themixer #later"
        })}
      </div>
    `
  },

  southside: {
    title:"South Side Fit Check — Marcus",
    crumb:"bluebell.edu / south-side-fit-check",
    html:`
      <div class="feed">
        ${postCard({
          who:"Marcus", handle:"@southsidefitcheck · Englewood (allegedly)", when:"10:10 AM · Move-In Day",
          title:"Fit Check: Move-In Day",
          body:`
            <p>Fresh off the South Side. Had to treat myself for making it this far, you know what I'm saying? Bape backpack, fresh cut, $1300 fit. You already know.</p>
            <p>CJ and Darnell said what's up. Real ones. Englewood stand up.</p>
          `,
          tag:"#fitcheck #southside"
        })}
        ${postCard({
          who:"Marcus", handle:"@southsidefitcheck", when:"10:12 AM · Move-In Day",
          title:"About me",
          body:`
            <p>Used to trap a little. Had to get out the mud. Came to school to get out that life. Totally didn't look up "how to talk street" on the way over here.</p>
          `,
          tag:"#aboutme"
        })}
        ${postCard({
          who:"Marcus", handle:"@southsidefitcheck", when:"11:58 AM · Move-In Day",
          title:"Current status",
          body:`<p>Mom, did you pack my anxiety meds????</p>`,
          tag:"#urgent #mom"
        })}
        ${postCard({
          who:"Marcus", handle:"@southsidefitcheck", when:"10:14 PM · after the mixer",
          title:"yo",
          body:`
            <p>CJ said something weird to me tonight. He was like "you good? like actually good?" and I said yeah and he said "no, like. are you <em>good</em>."</p>
            <p>I think he knows something. I think they all know something.</p>
          `,
          tag:"#whatdoesitmean"
        })}
      </div>
    `
  },

  hairdiary: {
    title:"Hair Diary — Jasira",
    crumb:"bluebell.edu / hair-diary",
    html:`
      <div class="feed">
        ${postCard({
          who:"Jasira", handle:"@hairdiary · leave-out enthusiast", when:"8:40 AM · Move-In Day",
          title:"Move-In Day Hair Log",
          body:`
            <p>Left the flat iron in the car. This is the third time today I'm gonna have to fry my leave-out. Pray for me.</p>
            <p>Packed every piece of hair I own into one mini suitcase. It's fine. Everything is fine.</p>
          `,
          tag:"#leavout #survival"
        })}
        ${postCard({
          who:"Jasira", handle:"@hairdiary", when:"9:05 AM · Move-In Day",
          title:"Leave-out watch",
          body:`<p>The GPS said "your leave-out looks left out." I have never been more disrespected by a machine in my life.</p>`,
          tag:"#gpsroast #rude"
        })}
        ${postCard({
          who:"Jasira", handle:"@hairdiary", when:"11:30 PM · late night",
          title:"weirdest thing",
          body:`
            <p>My flat iron showed up in my room. I didn't put it there. I told NO ONE.</p>
            <p>Somebody's been in here.</p>
          `,
          tag:"#??? #whoputthishere"
        })}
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
  const entries=[
    {who:"Jon-Jon", handle:"@jonjon_deals", when:"Move-In Day", body:`Aye who got wristbands? I got wristbands. Don't tell the front desk. Also if the guestbook is reading this — <code>the door code is the code</code>. You know the one. It's not that deep.`},
    {who:"Yaz ✨", handle:"@LighskinnedYaz", when:"Move-In Day", body:`Luminous angels!! Use my code <code>GLOW-UP-10</code> for 10% off. Also who took my entire desk. I'm not mad, I'm asking.`},
    {who:"Lina", handle:"@the_mixer", when:"Move-In Day", body:`Mixer tonight. Wristbands at the door. If you don't have one, that's between you and the door. 🤷🏾‍♀️`},
    {who:"Marcus", handle:"@southsidefitcheck", when:"Move-In Day", body:`South Side stand up. CJ and Darnell know what's up. (mom pls confirm you packed the meds)`},
    {who:"Jasira", handle:"@hairdiary", when:"Move-In Day", body:`if anyone sees a flat iron in a car pls lmk. i can't do this again.`},
    {who:"Soleil", handle:"@fieldnotes", when:"Move-In Day", body:`Field note 001. Arrival. Observation ongoing. (Please stop asking me to "come outside." I am observing. From in here.)`},
    {who:"Bluebell Student Wellness & Success", handle:"@bluebellwellness · pinned", when:"Pinned · Move-In Day", body:`Welcome, new students! All first-year students must complete a Wellness Profile. It's quick, confidential, and <em>mandatory</em>. Visit <code>wellness.bluebell.edu</code>. Your profile is how we take care of you. 💜`}
  ];
  $("page-content").innerHTML = `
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
        ${postCard({
          who:"Soleil", handle:"@fieldnotes", when:"4:22 PM · Move-In Day",
          title:"Field Note 002 — First Anomaly",
          body:`
            <p>Something is off about the wellness office. They sent a "first-year profile" form to my student email before I even got a student email.</p>
            <p>The form asks for things that aren't wellness. "Family origin." "Genetic history." "Physical traits." It says the profile is <em>mandatory</em>.</p>
            <p>I have decided not to fill it out. I have also decided to keep observing.</p>
          `,
          tag:"#anomaly #002"
        })}
      </div>
    `
  },
  wellness: {
    title:"Student Wellness & Success Office",
    desc:"Enter your wellness profile passcode to continue.",
    code:"GLOW-UP-10",
    body:`
      <div class="feed">
        ${postCard({
          who:"Bluebell Wellness", handle:"@bluebellwellness · official", when:"Now",
          title:"Wellness Profile — Welcome",
          body:`
            <p>Please confirm your identity to view your profile.</p>
            <p><b>Status:</b> profile pending.</p>
            <p><b>Note:</b> Your profile is used to keep you safe. Profiles help us understand our students. Profiles help us take care of you.</p>
            <p>If you have questions, do not contact the office. Do not tell anyone. The office will find you.</p>
          `,
          tag:"#confidential #mandatory"
        })}
        ${postCard({
          who:"unknown", handle:"@—", when:"hidden · page source",
          title:"Hidden comment",
          body:`<p><code>&lt;!-- we are sorry. keep reading. --&gt;</code></p>`,
          tag:"#donttrusttheoffice"
        })}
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
if(localStorage.getItem(SAVE_KEY)){
  enterHub();
}