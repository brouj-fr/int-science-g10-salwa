/* تطبيق العلوم المتكاملة — توجيه الصفحات دون fetch */
(function(){
  const $ = s => document.querySelector(s);
  const app = () => $("#app");
  const NAV = [
    {hash:"#home", label:"الرئيسية"},
    {hash:"#lessons", label:"الدروس المصوّرة"},
    {hash:"#sim", label:"المحاكاة"},
    {hash:"#lab", label:"المختبر"},
    {hash:"#games", label:"الألعاب"},
    {hash:"#worksheets", label:"أوراق العمل"},
    {hash:"#maps", label:"الخرائط الذهنية"},
    {hash:"#book", label:"الكتاب"}
  ];

  function pointerSVG(){
    return `<span class="next-pointer" id="pointer" aria-hidden="true">
      <svg viewBox="0 0 48 48"><path fill="#e8b434" stroke="#1a2e34" stroke-width="2"
        d="M24 4 L36 28 L24 22 L12 28 Z"/></svg>
    </span>`;
  }
  let ptrTarget = null, ptrPlace = null;
  function showPointer(target, place){
    const p = $("#pointer");
    if(!p || !target) return;
    ptrTarget = target; ptrPlace = place;
    const r = target.getBoundingClientRect();
    p.style.position = "fixed";
    let x,y;
    // The arrow SVG points up, so "down"/"below"/default sit under the target and point at it.
    if(place==="left"){ x = r.left - 44; y = r.top + r.height/2 - 19; }
    else if(place==="right"){ x = r.right + 8; y = r.top + r.height/2 - 19; }
    else if(place==="up" || place==="above"){ x = r.left + r.width/2 - 19; y = r.top - 46; }
    else { x = r.left + r.width/2 - 19; y = r.bottom + 8; }
    // Never flip to the right of a left-edge button (it would cover the next control).
    if(place==="left" && r.left < 56){ x = r.left + r.width/2 - 19; y = r.bottom + 8; }
    // Keep the arrow off other controls: if its spot lands on a different button/link, drop below the target instead.
    (function(){ const hit=document.elementFromPoint(Math.min(window.innerWidth-2,Math.max(2,x+19)), Math.min(window.innerHeight-2,Math.max(2,y+19)));
      if(hit && hit!==p && !p.contains(hit) && hit!==target && !target.contains(hit) && hit.closest("button,a,label,input,select,.btn,.pill-btn")){ x = r.left + r.width/2 - 19; y = r.bottom + 10; } })();
    x = Math.min(window.innerWidth-44, Math.max(8,x));
    y = Math.min(window.innerHeight-44, Math.max(8,y));
    p.style.left = x+"px"; p.style.top = y+"px";
    p.classList.add("show");
  }
  function hidePointer(){ const p=$("#pointer"); if(p) p.classList.remove("show"); ptrTarget=null; }
  function refreshPointer(){ if(ptrTarget && document.contains(ptrTarget)) showPointer(ptrTarget, ptrPlace); }
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(()=>requestAnimationFrame(refreshPointer));
  addEventListener("resize", refreshPointer, {passive:true});

  function renderNav(active){
    $("#brandTitle").textContent = "العلوم المتكاملة";
    const pills = NAV.map(n =>
      `<a href="${n.hash}" class="${active===n.hash.slice(1) || (active||"").startsWith(n.hash.slice(1)+"/") ? "active":""}">${n.label}</a>`
    ).join("");
    $("#nav").innerHTML =
      `<a class="ico-btn" href="#home" title="الرئيسية">⌂</a>` + pills +
      `<button type="button" class="pill-btn" id="boardBtn" title="وضع السبورة">وضع السبورة</button>`;
    const b = $("#boardBtn");
    if(document.body.classList.contains("board")) b.classList.add("active");
    b.onclick = () => {
      document.body.classList.toggle("board");
      b.classList.toggle("active", document.body.classList.contains("board"));
    };
  }

  function unitKicker(u){
    const U = SCI.units.find(x=>x.id===u);
    if(!U) return "";
    const cls = U.id==="phys"?"": U.id==="chem1"?" v":" o";
    return `<span class="kicker${cls}">${U.num} · ${U.subject} — ${U.short}</span>`;
  }

  function renderHome(){
    renderNav("home");
    $("#brandTitle").textContent = "العلوم المتكاملة";
    app().innerHTML = `
      <section class="home">
        <img class="home-bg" src="assets/art/home.jpg" alt="مختبر محطات التجارب">
        <nav class="home-units">
          ${SCI.units.map(u=>`
            <a class="${u.cls}" href="#lessons?u=${u.id}">
              <div class="k">${u.num} · ${u.subject}</div>
              <h2>${u.title}</h2>
            </a>`).join("")}
        </nav>
        <a class="pin p-sim" href="#sim"><i></i>المحاكاة<em>مسار الحركة</em></a>
        <a class="pin p-les" href="#lessons"><i></i>الدروس المصوّرة<em>الكتاب المصوَّر</em></a>
        <a class="pin p-gam" href="#games"><i></i>الألعاب<em>طاولة التحديات</em></a>
        <a class="pin p-ws" href="#worksheets"><i></i>أوراق العمل<em>للطباعة والحل</em></a>
        <a class="pin p-map" href="#maps"><i></i>الخرائط الذهنية<em>لوحة الربط</em></a>
        <a class="pin p-lab" href="#lab"><i></i>المختبر<em>تجارب الكيمياء والحركة</em></a>
      </section>`;
  }

  function lessonsOf(uid){
    return uid ? SCI.lessons.filter(l=>l.unit===uid) : SCI.lessons;
  }

  function renderLessons(id, q){
    renderNav("lessons");
    const params = new URLSearchParams((location.hash.split("?")[1]||q||""));
    const uid = params.get("u");
    if(!id){
      const list = lessonsOf(uid);
      const title = uid ? (SCI.units.find(u=>u.id===uid)||{}).title : "الدروس المصوّرة";
      app().innerHTML = `<div class="page-wrap wash"><div class="panel">
        ${uid?unitKicker(uid):'<span class="kicker">كل الوحدات</span>'}
        <h1>${title||"الدروس المصوّرة"}</h1>
        <p>كل درس خطوات مصوّرة من الكتاب، بضغطات قصيرة وليس جدران نص.</p>
        <div class="actions">${SCI.units.map(u=>`<a class="btn ${u.id==="chem1"?"violet":u.id==="chem2"?"orange":""} ${uid===u.id?"":"ghost"}" href="#lessons?u=${u.id}">${u.num} ${u.short}</a>`).join("")}
          <a class="btn ghost" href="#lessons">الكل</a></div>
        <div class="grid-cards">
          ${list.map(l=>`<a class="card" href="#lessons/${l.id}">
            <img class="thumb" src="assets/art/${l.thumb}" alt="">
            <b>${l.code} ${l.title}</b>
            <p>صفحة الكتاب ${l.page}</p>
          </a>`).join("")}
        </div>
      </div></div>`;
      return;
    }
    const L = SCI.lessons.find(x=>x.id===id) || SCI.lessons[0];
    let step = 0;
    function paint(){
      const s = L.steps[step];
      const last = step===L.steps.length-1;
      app().innerHTML = `
        <div class="lesson">
          <div class="instr">
            <p>${s.note}</p>
            <div class="actions" style="margin:0">
              <a class="btn ghost" href="#lessons?u=${L.unit}">الدروس</a>
              <a class="btn ghost" href="#book/${L.pdf}">صفحة الكتاب ${L.page}</a>
              ${step>0?`<button type="button" class="btn ghost" id="prevBtn">السابق</button>`:""}
              <button type="button" class="btn-go" id="nextBtn">${last?"إنهاء الدرس":"التالي"}</button>
            </div>
          </div>
          <div class="lesson-body" style="position:relative">
            ${pointerSVG()}
            <div class="lesson-art"><img src="assets/art/${s.img}" alt="${L.title}"></div>
            <aside class="lesson-side">
              ${unitKicker(L.unit)}
              <h1>${L.code} ${L.title}</h1>
              <p class="caption">${s.caption}</p>
              ${s.eq?`<div class="eq ltr">${s.eq}</div>`:""}
              <div class="step-dots">${L.steps.map((_,i)=>`<button type="button" class="${i===step?"on":""}" data-s="${i}">${i+1}</button>`).join("")}</div>
            </aside>
          </div>
        </div>`;
      $("#nextBtn").onclick = () => {
        if(last){ location.hash = "#lessons?u="+L.unit; return; }
        step++; paint();
      };
      const pb = $("#prevBtn"); if(pb) pb.onclick = () => { step--; paint(); };
      app().querySelectorAll(".step-dots button").forEach(b => b.onclick = () => { step=+b.dataset.s; paint(); });
      requestAnimationFrame(() => showPointer($("#nextBtn"), "down"));
    }
    paint();
  }

  function renderCards(kind){
    renderNav(kind);
    const items = kind==="sim"?SCI.sims : kind==="lab"?SCI.labs : kind==="games"?SCI.games : kind==="maps"?SCI.maps : SCI.worksheets;
    const titles = {sim:"المحاكاة التفاعلية", lab:"المختبر الافتراضي", games:"الألعاب المصوّرة", maps:"الخرائط الذهنية", worksheets:"أوراق العمل"};
    const hints = {
      sim:"اختاري محاكاة ثم اتبعي شريط التعليمات في الأعلى. حرّكي المنزلقات بإصبعك أو بالفأرة.",
      lab:"تجارب من الكتاب: قياس التسارع، الريشة والعملة، والتوصيل الكهربائي.",
      games:"العبي وتلقّي الدرجة فوراً، ويمكنك إعادة المحاولة.",
      maps:"اضغطي على أي عقدة في الخريطة للانتقال إلى الدرس.",
      worksheets:"كل ورقة بنسختين في صفحة A4 وبينهما خط القص. الخيارات تُبعثر تلقائياً، ويمكنك الحل على الشاشة أو الطباعة."
    };
    app().innerHTML = `<div class="page-wrap wash"><div class="panel">
      <span class="kicker">${titles[kind]}</span>
      <h1>${titles[kind]}</h1>
      <p>${hints[kind]}</p>
      <div class="grid-cards">${items.map(it=>`
        <a class="card" href="#${kind}/${it.id}">
          <img class="thumb" src="assets/art/${it.img||it.thumb||("map-"+it.id+".jpg")}" alt="">
          <b>${it.title}</b>
          <p>${it.blurb||""}</p>
        </a>`).join("")}</div>
    </div></div>`;
  }

  function renderMaps(id){
    if(!id){ renderCards("maps"); return; }
    renderNav("maps");
    const m = SCI.maps.find(x=>x.id===id) || SCI.maps[0];
    app().innerHTML = `<div class="page-wrap wash"><div class="panel">
      <span class="kicker">خريطة ذهنية</span>
      <h1>${m.title}</h1>
      <p>اضغطي العقدة للانتقال إلى الدرس المرتبط.</p>
      <div class="map-stage">
        <img src="assets/art/${m.img}" alt="${m.title}">
        ${m.nodes.map(n=>`<a class="map-dot" href="${n.href}" style="right:${n.x};top:${n.y}">${n.label}</a>`).join("")}
      </div>
      <div class="actions"><a class="btn ghost" href="#maps">كل الخرائط</a></div>
    </div></div>`;
  }

  function shuffle(a){
    const b=a.slice();
    for(let i=b.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [b[i],b[j]]=[b[j],b[i]]; }
    return b;
  }

  function renderWorksheets(id){
    renderNav("worksheets");
    if(!id){ renderCards("worksheets"); return; }
    const w = SCI.worksheets.find(x=>x.id===id) || SCI.worksheets[0];
    const copies = [0,1].map(copy => {
      const qs = w.qs.map((q,i) => {
        const order = shuffle(q.opts.map((t,k)=>({t,k})));
        return {i, q:q.q, order, a:q.a};
      });
      return qs;
    });
    function copyHTML(qs, suffix){
      const head = `<div class="ws-head">
        <img src="assets/img/logo.png" alt="شعار ثانوية سلوى">
        <div>
          <h2>${w.title}</h2>
          <div>العلوم المتكاملة SC101 — ثانوية سلوى نظام المسارات</div>
        </div>
      </div>
      <div class="ws-meta">
        <span>الاسم: ………………</span>
        <span>الصف: ………………</span>
        <span>التاريخ: ………………</span>
      </div>
      <div class="ws-vis"><img src="assets/art/${w.img}" alt=""></div>`;
      const body = qs.map((q,i)=>`<div class="ws-q" data-a="${q.a}">
        <b>${i+1}.</b> ${q.q}
        <div class="choices">${q.order.map(o=>`
          <label><input type="radio" name="q${suffix}_${i}" data-k="${o.k}"> <span class="ltr">${o.t}</span></label>`).join("")}</div>
      </div>`).join("");
      return `<section class="ws-copy" data-copy="${suffix}">${head}${body}
        <p style="font-size:13px;margin-top:8px">${SCI.credit}</p>
      </section>`;
    }
    app().innerHTML = `<div class="page-wrap plain"><div class="panel">
      <div class="ws-toolbar no-print">
        <button class="btn" type="button" onclick="window.print()">طباعة الورقة</button>
        <button class="btn gold" type="button" id="checkWs">تحقّقي من إجاباتي</button>
        <a class="btn ghost" href="#worksheets">كل الأوراق</a>
        <span class="score-banner" id="wsScore"></span>
      </div>
      <div class="ws-sheet">
        ${copyHTML(copies[0], "a")}
        <div class="cut-line">✂ خط القص</div>
        ${copyHTML(copies[1], "b")}
      </div>
    </div></div>`;
    $("#checkWs").onclick = () => {
      let ok=0, tot=0;
      app().querySelectorAll(".ws-copy").forEach(sec => {
        sec.querySelectorAll(".ws-q").forEach(row => {
          tot++;
          const ans = +row.dataset.a;
          const picked = row.querySelector("input:checked");
          row.style.background = "";
          if(picked && +picked.dataset.k===ans){ ok++; row.style.background="#eefaf2"; }
          else { row.style.background="#fff1f1"; }
        });
      });
      $("#wsScore").textContent = `الدرجة: ${ok} / ${tot}`;
    };
  }

  function renderBook(page){
    renderNav("book");
    let p = Math.max(1, Math.min(SCI.bookPages, parseInt(page||"1",10)||1));
    const go = n => { location.hash = "#book/"+n; };
    function paint(){
      app().innerHTML = `<div class="book-wrap">
        <div class="instr">
          <p>عارض الكتاب الرسمي — الصفحة ${p} من ${SCI.bookPages}. تنقّلي بالأسهم.</p>
        </div>
        <div class="book-tools no-print">
          <a class="ico-btn" href="#home">⌂</a>
          <button type="button" id="bp">السابق</button>
          <input id="bpn" type="text" value="${p}" inputmode="numeric">
          <button type="button" id="bn">التالي</button>
        </div>
        <div class="book-view"><img src="assets/pages/p${String(p).padStart(3,"0")}.jpg" alt="صفحة ${p}"></div>
      </div>`;
      $("#bp").onclick = () => { if(p>1){ p--; paint(); } };
      $("#bn").onclick = () => { if(p<SCI.bookPages){ p++; paint(); } };
      $("#bpn").onchange = ev => {
        const n = parseInt(ev.target.value,10);
        if(n>=1 && n<=SCI.bookPages){ p=n; paint(); }
      };
    }
    paint();
  }

  function route(){
    hidePointer();
    const raw = (location.hash || "#home").replace(/^#/, "");
    const [head, ...rest] = raw.split("?");
    const parts = head.split("/");
    const page = parts[0] || "home";
    const id = parts[1];
    if(page==="home" || page===""){ renderHome(); return; }
    if(page==="lessons"){ renderLessons(id, rest[0]); return; }
    if(page==="sim"){ if(!id) renderCards("sim"); else if(window.SCISims) SCISims.mount(id); else renderCards("sim"); return; }
    if(page==="lab"){ if(!id) renderCards("lab"); else if(window.SCISims) SCISims.mountLab(id, parts[2]); else renderCards("lab"); return; }
    if(page==="games"){ if(!id) renderCards("games"); else if(window.SCIGames) SCIGames.mount(id); else renderCards("games"); return; }
    if(page==="worksheets"){ renderWorksheets(id); return; }
    if(page==="maps"){ renderMaps(id); return; }
    if(page==="book"){ renderBook(id); return; }
    renderHome();
  }

  window.SCIApp = { renderNav, pointerSVG, showPointer, hidePointer, shuffle, unitKicker, $ };
  window.addEventListener("hashchange", route);
  if(!location.hash) location.hash = "#home";
  else route();
})();
