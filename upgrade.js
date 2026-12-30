/* Study HQ 3.1 — complete replacement add-on
   Keeps Study HQ 2.0 and existing Study HQ 3.0 local data separate. */
(() => {
  "use strict";
  if (window.__studyHQ30Loaded) return;
  window.__studyHQ30Loaded = true;

  const STORE = "studyhq30";
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));
  const today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  };
  const addDays = (date, days) => {
    const d = new Date(date + "T12:00:00");
    d.setDate(d.getDate() + days);
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  };
  const defaults = {sessions:[], revisions:[], practice:[]};
  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) || "null");
      if (!saved || typeof saved !== "object") return {...defaults};
      return {
        sessions:Array.isArray(saved.sessions) ? saved.sessions : [],
        revisions:Array.isArray(saved.revisions) ? saved.revisions : [],
        practice:Array.isArray(saved.practice) ? saved.practice : []
      };
    } catch (_) { return {...defaults}; }
  }
  let data = load();
  const save = () => localStorage.setItem(STORE, JSON.stringify(data));

  const chapterBank = {
    Physics: [
      "Physics and Measurement","Kinematics","Laws of Motion","Work, Energy and Power",
      "Rotational Motion","Gravitation","Properties of Solids and Liquids","Thermodynamics",
      "Kinetic Theory of Gases","Oscillations","Waves","Electrostatics","Capacitance",
      "Current Electricity","Magnetic Effects of Current and Magnetism","Electromagnetic Induction",
      "Alternating Current","Electromagnetic Waves","Ray Optics","Wave Optics",
      "Dual Nature of Matter and Radiation","Atoms","Nuclei","Electronic Devices","Experimental Skills"
    ],
    Chemistry: [
      "Some Basic Concepts of Chemistry","Atomic Structure","Chemical Bonding and Molecular Structure",
      "Chemical Thermodynamics","Solutions","Equilibrium","Redox Reactions","Electrochemistry",
      "Chemical Kinetics","Classification of Elements and Periodicity","p-Block Elements",
      "d- and f-Block Elements","Coordination Compounds",
      "Purification and Characterisation of Organic Compounds",
      "Some Basic Principles of Organic Chemistry","Hydrocarbons",
      "Organic Compounds Containing Halogens","Organic Compounds Containing Oxygen",
      "Organic Compounds Containing Nitrogen","Biomolecules","Principles Related to Practical Chemistry"
    ],
    Mathematics: [
      "Sets","Relations and Functions","Complex Numbers and Quadratic Equations",
      "Matrices and Determinants","Permutations and Combinations","Binomial Theorem",
      "Sequences and Series","Limits and Continuity","Differentiability and Differentiation",
      "Applications of Derivatives","Integral Calculus","Differential Equations",
      "Coordinate Geometry","Straight Lines","Circles","Conic Sections",
      "Three Dimensional Geometry","Vector Algebra","Statistics","Probability","Trigonometry"
    ]
  };
  const mainLinks = {
    Physics:"https://jeeneetpyqs.com/jee-main/chapters/physics",
    Chemistry:"https://jeeneetpyqs.com/jee-main/chapters/chemistry",
    Mathematics:"https://jeeneetpyqs.com/jee-main/chapters/mathematics"
  };
  const advLinks = {
    Physics:"https://jeeneetpyqs.com/jee-advanced/chapters/physics",
    Chemistry:"https://jeeneetpyqs.com/jee-advanced/chapters/chemistry",
    Mathematics:"https://jeeneetpyqs.com/jee-advanced/chapters/mathematics"
  };
  const highFrequency = {
    Main:{
      Physics:["Current Electricity","Properties of Solids and Liquids","Kinematics"],
      Chemistry:["Coordination Compounds","Some Basic Principles of Organic Chemistry","Organic Compounds Containing Oxygen"],
      Mathematics:["Coordinate Geometry","Three Dimensional Geometry","Integral Calculus"]
    },
    Advanced:{
      Physics:["Thermodynamics","Ray Optics","Rotational Motion"],
      Chemistry:["Organic Compounds Containing Oxygen","p-Block Elements","Coordination Compounds"],
      Mathematics:["Probability","Matrices and Determinants","Limits and Continuity"]
    }
  };

  const style = document.createElement("style");
  style.textContent = `
  .hq30-card{background:linear-gradient(155deg,#17263d,#111b2d);border:1px solid #2b3d59;border-radius:17px;padding:15px;margin:12px 0}
  .hq30-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
  .hq30-stat{background:#0d1728;border:1px solid #2b3d59;border-radius:12px;padding:11px}
  .hq30-stat b{display:block;font-size:23px}
  .hq30-muted{color:#9aabc3;font-size:12px}
  .hq30-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
  .hq30-row>*{flex:1;min-width:115px}
  .hq30-field{box-sizing:border-box;width:100%;padding:10px;margin:5px 0;border-radius:10px;border:1px solid #2b3d59;background:#0b1526;color:#eff5ff}
  .hq30-btn{padding:9px 12px;margin:4px 3px 4px 0;border-radius:10px;border:1px solid #3b5273;background:#203552;color:#eff5ff;font-weight:650}
  .hq30-btn.primary{background:#315f9e}
  .hq30-link{display:block;padding:9px 0;color:#80b3ff;text-decoration:none;border-bottom:1px solid #2b3d59}
  .hq30-entry{padding:10px 0;border-bottom:1px solid #2b3d59}
  .hq30-entry:last-child{border:0}
  .hq30-pill{display:inline-block;background:#293e5c;border-radius:20px;padding:3px 8px;font-size:11px}
  .hq30-note{padding:10px;border-radius:10px;background:#0d1728;color:#b9c9df;font-size:12px;margin:8px 0}
  @media(max-width:600px){.hq30-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
  `;
  document.head.appendChild(style);

  const nav = $("nav");
  const main = document.querySelector("main");
  if (!nav || !main) return;
  document.title = "Study HQ 3.1";
  const versionTag = document.querySelector("header h1 span");
  if (versionTag) versionTag.textContent = "3.1";
  if (!nav.querySelector('[data-page="hq30"]')) {
    nav.insertAdjacentHTML("beforeend", '<button data-page="hq30">⚡ Study Lab</button>');
  }
  if (!$("hq30")) main.insertAdjacentHTML("beforeend", `
  <section class="page" id="hq30">
    <div class="hq30-card">
      <div class="eyebrow">Study HQ 3.1 tools</div><h2>Study Lab</h2>
      <p class="hq30-muted">PYQ books, focus sessions, revision queue and practice analytics. Your Study HQ 2.0 data remains separate.</p>
      <div class="hq30-grid">
        <div class="hq30-stat"><span class="hq30-muted">Focus time</span><b id="h30Focus">0m</b></div>
        <div class="hq30-stat"><span class="hq30-muted">Questions logged</span><b id="h30Questions">0</b></div>
        <div class="hq30-stat"><span class="hq30-muted">Accuracy</span><b id="h30Accuracy">—</b></div>
      </div>
    </div>

    <div class="hq30-card">
      <h2>1. My JEE Main PYQ Books · 2019–2025</h2>
      <div class="hq30-note">Choose the matching PDF from your device. The book opens locally; it is not uploaded to GitHub or stored permanently by Study HQ. Select it again after reopening the app.</div>
      <div id="h30BookPanels"></div>      <div class="hq30-note">The chapter selector is a study label only. Page references are not mapped or verified yet, so enter the page number shown in your own book. These three books are your JEE Main collection; they are not JEE Advanced books.</div>
    </div>

    <div class="hq30-card">
      <h2>2. JEE PYQ Library and official resources</h2>
      <div class="hq30-note">Use the uploaded books above for your 2019–2025 JEE Main collection. The links below are separate online chapter-wise resources and official archives. Highlighted chapters are broad revision hints, not guaranteed weightage.</div>
      <div class="hq30-row">
        <select class="hq30-field" id="h30Exam"><option value="Main">JEE Main</option><option value="Advanced">JEE Advanced</option></select>
        <select class="hq30-field" id="h30Subject"><option>Physics</option><option>Chemistry</option><option>Mathematics</option></select>
        <select class="hq30-field" id="h30Year"><option value="all">All years</option><option>2026</option><option>2025</option><option>2024</option><option>2023</option><option>2022</option><option>2021</option></select>
      </div>
      <input class="hq30-field" id="h30Chapter" placeholder="Search a chapter">
      <div id="h30Trend"></div><div id="h30PyqLinks"></div>
    </div>

    <div class="hq30-card">
      <h2>3. Focus timer</h2>
      <div class="hq30-stat" style="text-align:center;margin-bottom:10px"><b id="h30Clock" style="font-size:42px">25:00</b><span class="hq30-muted" id="h30TimerState">Ready for a focus session</span></div>
      <div class="hq30-row">
        <select class="hq30-field" id="h30Duration"><option value="25">25 minutes</option><option value="40">40 minutes</option><option value="50">50 minutes</option><option value="60">60 minutes</option><option value="90">90 minutes</option></select>
        <select class="hq30-field" id="h30FocusSubject"><option>Physics</option><option>Chemistry</option><option>Mathematics</option><option>Revision</option></select>
      </div>
      <button class="hq30-btn primary" id="h30Start">Start</button><button class="hq30-btn" id="h30Pause">Pause</button><button class="hq30-btn" id="h30Reset">Reset</button>
      <div class="hq30-muted" id="h30TimerHistory"></div>
    </div>

    <div class="hq30-card">
      <h2>4. Spaced revision scheduler</h2>
      <p class="hq30-muted">Review intervals: 1, 3, 7 and 14 days.</p>
      <div class="hq30-row">
        <select class="hq30-field" id="h30RevSubject"><option>Physics</option><option>Chemistry</option><option>Mathematics</option></select>
        <input class="hq30-field" id="h30RevChapter" placeholder="Chapter name">
        <input class="hq30-field" id="h30RevDate" type="date">
      </div>
      <button class="hq30-btn primary" id="h30AddRevision">Add revision</button>
      <div id="h30RevisionList"></div>
    </div>

    <div class="hq30-card">
      <h2>5. Question practice log</h2>
      <div class="hq30-row">
        <select class="hq30-field" id="h30LogExam"><option>JEE Main</option><option>JEE Advanced</option><option>Module / DPP</option><option>Mock test</option></select>
        <select class="hq30-field" id="h30LogSubject"><option>Physics</option><option>Chemistry</option><option>Mathematics</option></select>
      </div>
      <div class="hq30-row">
        <input class="hq30-field" id="h30Attempted" type="number" min="1" max="500" placeholder="Attempted">
        <input class="hq30-field" id="h30Correct" type="number" min="0" max="500" placeholder="Correct">
      </div>
      <button class="hq30-btn primary" id="h30SavePractice">Save practice result</button>
      <div id="h30PracticeHistory"></div>
    </div>

    <div class="hq30-card">
      <h2>6. Weekly review and backup</h2>
      <div id="h30Weekly"></div>
      <button class="hq30-btn" id="h30Export">Export Study Lab backup</button>
    </div>
  </section>`);

  // Local PDF selection and page opening. The browser keeps file access temporary.
  const bookFiles = {};
  const bookSubjects = ["Physics","Mathematics","Chemistry"];
  $("h30BookPanels").innerHTML = bookSubjects.map(subject => `
    <div class="hq30-entry">
      <b>${subject}</b>
      <input class="hq30-field" type="file" id="book${subject}" accept="application/pdf,.pdf">
      <select class="hq30-field" id="chapter${subject}">
        ${chapterBank[subject].map(ch => `<option value="${esc(ch)}">${esc(ch)}</option>`).join("")}
      </select>
      <div class="hq30-row">
        <input class="hq30-field" id="page${subject}" type="number" min="1" value="1" placeholder="Page number">
        <button class="hq30-btn primary" data-book-open="${subject}">Open page</button>
      </div>
      <div class="hq30-muted" id="status${subject}">No PDF selected</div>
    </div>`).join("");

  bookSubjects.forEach(subject => {
    $("book"+subject).addEventListener("change", e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
        alert("Please select a PDF file.");
        e.target.value = "";
        return;
      }
      if (bookFiles[subject]) URL.revokeObjectURL(bookFiles[subject].url);
      bookFiles[subject] = {url:URL.createObjectURL(file),name:file.name};
      $("status"+subject).textContent = `Selected: ${file.name}`;
    });
  });
  $("h30BookPanels").addEventListener("click", e => {
    const button = e.target.closest("[data-book-open]");
    if (!button) return;
    const subject = button.dataset.bookOpen;
    const book = bookFiles[subject];
    if (!book) { alert(`Select your ${subject} PDF first.`); return; }
    const page = Math.max(1, Math.floor(Number($("page"+subject).value) || 1));
    const opened = window.open(book.url + "#page=" + page, "_blank");
    if (!opened) {
      alert("The browser blocked the PDF tab. Allow pop-ups for Study HQ and try again.");
      return;
    }
    $("status"+subject).textContent =
      `${book.name} · ${$("chapter"+subject).value} · Page ${page}`;
  });

  function renderPYQ() {
    const exam = $("h30Exam").value;
    const subject = $("h30Subject").value;
    const year = $("h30Year").value;
    const query = $("h30Chapter").value.trim().toLowerCase();
    const important = highFrequency[exam][subject];
    const chapters = chapterBank[subject].filter(ch => ch.toLowerCase().includes(query));
    $("h30Trend").innerHTML = `
      <div class="hq30-entry"><b>${exam === "Main" ? "JEE Main" : "JEE Advanced"} · ${subject}</b>
      <div class="hq30-muted">${chapters.length} matching chapters · ${important.length} highlighted revision themes</div></div>
      ${chapters.map((ch,i) => `<div class="hq30-entry"><b>${i+1}. ${esc(ch)}</b>
      <div class="hq30-muted">${important.includes(ch) ? "★ Highlighted revision theme" : "Syllabus chapter"}</div></div>`).join("")}
      ${chapters.length ? "" : '<div class="hq30-muted">No matching chapter found.</div>'}`;
    const base = (exam === "Main" ? mainLinks : advLinks)[subject];
    const official = exam === "Main" ? "https://jeemain.nta.nic.in/" : "https://jeeadv.ac.in/syllabus.html";
    const archive = exam === "Main" ? "https://jeemain.nta.nic.in/" : "https://jeeadv.ac.in/archive.html";
    const links = [      ["Chapter-wise PYQs and solutions",base],
      ["Official syllabus and notices",official],
      [year === "all" ? "Official question paper archive" : `${year} paper archive`,archive]
    ];
    $("h30PyqLinks").innerHTML = links.map(([label,url]) =>
      `<a class="hq30-link" href="${url}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`
    ).join("");
  }
  ["h30Exam","h30Subject","h30Year"].forEach(id => $(id).addEventListener("change",renderPYQ));
  $("h30Chapter").addEventListener("input",renderPYQ);
  renderPYQ();

  // Focus timer
  let timer = null, remaining = 25*60, running = false;
  function stopTimer() {
    if (timer !== null) clearInterval(timer);
    timer = null; running = false;
  }
  function showClock() {
    const m = Math.floor(remaining/60), s = remaining%60;
    $("h30Clock").textContent = `${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
  }
  function resetTimer() {
    stopTimer();
    remaining = Number($("h30Duration").value)*60;
    showClock();
    $("h30TimerState").textContent = "Ready for a focus session";
  }
  $("h30Duration").addEventListener("change",resetTimer);
  $("h30Start").onclick = () => {
    if (running) return;
    if (remaining <= 0) resetTimer();
    running = true;
    $("h30TimerState").textContent = "Focus session running";
    timer = setInterval(() => {
      remaining--; showClock();
      if (remaining <= 0) {
        stopTimer();
        const minutes = Number($("h30Duration").value);
        const subject = $("h30FocusSubject").value;
        data.sessions.push({date:today(),minutes,subject,completed:true});
        save(); renderStats();
        $("h30TimerState").textContent = "Session complete — take a short break.";
        alert("Focus session completed. Take a short break.");
      }
    },1000);
  };
  $("h30Pause").onclick = () => { stopTimer(); $("h30TimerState").textContent = "Paused"; };
  $("h30Reset").onclick = resetTimer;
  resetTimer();

  // Revision scheduler
  function renderRevisions() {
    const list = [...data.revisions].sort((a,b) => a.due.localeCompare(b.due));
    $("h30RevisionList").innerHTML = list.length ? list.map(r => `
      <div class="hq30-entry"><div class="hq30-row"><div><b>${esc(r.chapter)}</b>
      <div class="hq30-muted">${esc(r.subject)} · Review ${r.step+1}/4 · Due ${esc(r.due)}</div></div>
      <span class="hq30-pill">${r.due <= today() ? "Due" : "Upcoming"}</span>
      <button class="hq30-btn" data-rev-done="${r.id}">Reviewed</button>
      <button class="hq30-btn" data-rev-del="${r.id}">×</button></div></div>`).join("")
      : '<div class="hq30-muted">No revisions scheduled yet.</div>';
  }
  $("h30RevDate").value = today();
  $("h30AddRevision").onclick = () => {
    const chapter = $("h30RevChapter").value.trim();
    if (!chapter) { alert("Enter a chapter name first."); return; }
    data.revisions.push({id:Date.now(),chapter,subject:$("h30RevSubject").value,due:$("h30RevDate").value || today(),step:0});
    $("h30RevChapter").value = ""; save(); renderRevisions();
  };
  $("h30RevisionList").addEventListener("click", e => {
    const done = e.target.closest("[data-rev-done]");
    const del = e.target.closest("[data-rev-del]");
    if (done) {
      const r = data.revisions.find(x => x.id == done.dataset.revDone);
      if (r) {
        if (r.step >= 3) data.revisions = data.revisions.filter(x => x.id !== r.id);
        else { r.step++; r.due = addDays(today(),[1,3,7,14][r.step]); }
      }
      save(); renderRevisions();
    }
    if (del) {
      data.revisions = data.revisions.filter(x => x.id != del.dataset.revDel);
      save(); renderRevisions();
    }
  });
  renderRevisions();

  // Practice log and analytics
  function renderPractice() {
    const total = data.practice.reduce((n,x) => n+x.attempted,0);
    const correct = data.practice.reduce((n,x) => n+x.correct,0);
    $("h30PracticeHistory").innerHTML = data.practice.length
      ? [...data.practice].slice(-8).reverse().map(x => `
        <div class="hq30-entry"><b>${esc(x.exam)} · ${esc(x.subject)}</b>
        <div class="hq30-muted">${x.correct}/${x.attempted} correct · ${esc(x.date)}</div></div>`).join("")
      : '<div class="hq30-muted">No practice results logged yet.</div>';
    return {total,correct};
  }
  $("h30SavePractice").onclick = () => {
    const attempted = Number($("h30Attempted").value);
    const correct = Number($("h30Correct").value);
    if (!Number.isInteger(attempted) || attempted < 1 || !Number.isInteger(correct) || correct < 0 || correct > attempted) {
      alert("Enter valid numbers. Correct must be between 0 and attempted."); return;
    }
    data.practice.push({date:today(),exam:$("h30LogExam").value,subject:$("h30LogSubject").value,attempted,correct});
    $("h30Attempted").value = ""; $("h30Correct").value = "";
    save(); renderStats();
  };
  function renderStats() {
    const p = renderPractice();
    const minutes = data.sessions.reduce((n,x) => n+x.minutes,0);
    $("h30Focus").textContent = minutes >= 60 ? `${(minutes/60).toFixed(1)}h` : `${minutes}m`;
    $("h30Questions").textContent = p.total;
    $("h30Accuracy").textContent = p.total ? `${Math.round(p.correct/p.total*100)}%` : "—";
    const week = new Date(); week.setDate(week.getDate()-6);
    const start = `${week.getFullYear()}-${String(week.getMonth()+1).padStart(2,"0")}-${String(week.getDate()).padStart(2,"0")}`;
    const wk = data.sessions.filter(x => x.date >= start).reduce((n,x) => n+x.minutes,0);
    const wp = data.practice.filter(x => x.date >= start).reduce((a,x) => ({
      attempted:a.attempted+x.attempted,correct:a.correct+x.correct
    }),{attempted:0,correct:0});
    $("h30Weekly").innerHTML = `<div class="hq30-grid">
      <div class="hq30-stat"><span class="hq30-muted">Focus this week</span><b>${(wk/60).toFixed(1)}h</b></div>
      <div class="hq30-stat"><span class="hq30-muted">Questions this week</span><b>${wp.attempted}</b></div>
      <div class="hq30-stat"><span class="hq30-muted">Weekly accuracy</span><b>${wp.attempted ? Math.round(wp.correct/wp.attempted*100)+"%" : "—"}</b></div>
      </div>`;
    $("h30TimerHistory").textContent = `Completed focus sessions: ${data.sessions.length}`;
  }
  $("h30Export").onclick = () => {
    const payload = {version:"3.1",studyHQ30:data,studyHQ20:JSON.parse(localStorage.getItem("studyhq20") || "null")};
    const blob = new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "study-hq-backup.json"; a.click();
    setTimeout(() => URL.revokeObjectURL(url),1000);
  };
  renderStats();

  // Navigation
  nav.addEventListener("click", e => {
    const button = e.target.closest('[data-page="hq30"]');
    if (!button) return;
    document.querySelectorAll(".page").forEach(page => page.classList.toggle("active",page.id === "hq30"));
    document.querySelectorAll("[data-page]").forEach(item => item.classList.toggle("active",item === button));
    window.scrollTo({top:0,behavior:"smooth"});
  });

  // Release temporary PDF object URLs when this page is closed.
  window.addEventListener("beforeunload", () => {
    Object.values(bookFiles).forEach(book => URL.revokeObjectURL(book.url));
  });
})();
