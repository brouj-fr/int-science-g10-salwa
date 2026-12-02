/* تطبيق العلوم المتكاملة — توجيه الصفحات دون fetch */
(function(){
  const $ = s => document.querySelector(s);
  const app = () => $("#app");
  const NAV = [
    {hash:"#home", label:"الرئيسية"},
    {hash:"#lessons", label:"الدروس"},
    {hash:"#lab", label:"مختبر التجارب"},
    {hash:"#sim", label:"المحاكاة"},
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
  /* مسار الصور: thumbs/ و lab/ و fall/ و lessons/ تحت assets/، والباقي تحت assets/art/ */
  function imgPath(p){
    if(!p) return "";
    if(/^(assets\/|data:|https?:)/.test(p)) return p;
    return /^(thumbs|lab|fall|lessons|pages|img)\//.test(p) ? "assets/"+p : "assets/art/"+p;
  }
  /* تنظيف عند مغادرة الصفحة (مؤقتات، rAF، مستمعات) */
  let leaveFns = [];
  function onLeave(fn){ if(typeof fn==="function") leaveFns.push(fn); }
  function runLeave(){ const f=leaveFns; leaveFns=[]; f.forEach(fn=>{ try{ fn(); }catch(e){ console.warn(e); } }); }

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
        <a class="pin p-sim" href="#sim"><i></i>المحاكاة<em>الحركة والذرة والرابطة</em></a>
        <a class="pin p-les" href="#lessons"><i></i>الدروس<em>${SCI.lessons.length} بطاقة مصوّرة</em></a>
        <a class="pin p-gam" href="#games"><i></i>الألعاب<em>${SCI.games.length} تحدّيات</em></a>
        <a class="pin p-ws" href="#worksheets"><i></i>أوراق العمل<em>للطباعة والحل</em></a>
        <a class="pin p-map" href="#maps"><i></i>الخرائط الذهنية<em>لوحة الربط</em></a>
        <a class="pin p-lab" href="#lab"><i></i>مختبر التجارب<em>${labList().length} تجارب من أنشطة الكتاب</em></a>
      </section>`;
  }

  const ttl = L => L.title.indexOf(L.code)===0 ? L.title : L.code+" "+L.title;
  const byBook = () => SCI.lessons.slice().sort((a,b)=>a.pdf-b.pdf);
  function labList(){ return window.SCILabs ? SCILabs.list() : (SCI.labs||[]); }

  function renderLessons(id, q){
    renderNav("lessons");
    const params = new URLSearchParams((location.hash.split("?")[1]||q||""));
    const uid = params.get("u");
    if(!id){
      const units = uid ? SCI.units.filter(u=>u.id===uid) : SCI.units;
      app().innerHTML = `<div class="page-wrap wash"><div class="panel">
        <span class="kicker">${uid?"وحدة واحدة":"كل الوحدات"}</span>
        <h1>الدروس</h1>
        <p>${SCI.lessons.filter(l=>!l.assess && !/kw$/.test(l.id)).length} درساً مع «من وطني» و«بيئة بلادي» وتقويم كل وحدة، مرتّبة حسب الكتاب.</p>
        <div class="actions">${SCI.units.map(u=>`<a class="btn ${u.id==="chem1"?"violet":u.id==="chem2"?"orange":""} ${uid===u.id?"":"ghost"}" href="#lessons?u=${u.id}">${u.num} ${u.short}</a>`).join("")}
          <a class="btn ${uid?"ghost":""}" href="#lessons">الكل</a></div>
        ${units.map(u=>`<section class="unit-block ${u.cls}">
          <header class="unit-head"><span class="un">${u.num}</span><div><small>${u.subject}</small><h2>${u.title}</h2></div><a class="btn ghost sm" href="#book/${u.pdf}">افتتاحية الوحدة في الكتاب</a></header>
          <div class="grid-cards lessons-grid">
          ${byBook().filter(l=>l.unit===u.id).map(l=>`<a class="card lcard${l.assess?" assess":""}" href="#lessons/${l.id}">
            <img class="thumb" src="${imgPath(l.thumb)}" alt="" loading="lazy">
            <span class="lcode">${l.code}</span>
            <b>${l.title}</b>
            <p>صفحة الكتاب ${l.page}</p>
          </a>`).join("")}
          </div></section>`).join("")}
      </div></div>`;
      return;
    }
    const L = SCI.lessons.find(x=>x.id===id) || SCI.lessons[0];
    const order = byBook(), i = order.indexOf(L);
    const nb = x => x ? {id:x.id, title:x.title, href:"#lessons/"+x.id} : null;
    if(window.SCI_LESSONS && SCI_LESSONS.has(L.id)){
      const def = SCI_LESSONS.get(L.id);
      app().innerHTML = `<div class="sci-lesson" data-lesson="${L.id}" data-unit="${L.unit}"></div>`;
      const box = app().firstElementChild;
      const page = def.page || L.page;
      const ctx = {id:L.id, unit:def.unit||L.unit, page, pdf:page+1, title:def.title||L.title,
        openBook:n=>window.openBookPage(n), backHref:"#lessons?u="+L.unit,
        next:nb(order[i+1]), prev:nb(order[i-1]), asset:p=>"assets/"+p, shuffle, worksheetHref:"#worksheets/"+L.id};
      if(typeof def.destroy==="function") onLeave(()=>def.destroy());
      try{ def.render(box, ctx); }
      catch(e){ console.error("lesson render failed", L.id, e); box.innerHTML = `<div class="page-wrap wash"><div class="panel"><h1>${L.title}</h1><p>تعذّر عرض الدرس.</p><a class="btn" href="#book/${L.pdf}">افتح صفحة الكتاب</a></div></div>`; }
      window.dispatchEvent(new CustomEvent("sci:lesson-ready",{detail:{id:L.id}}));
      return;
    }
    if(L.id==="p32" && window.SCIFreefall){ SCIFreefall.mount(app()); return; }
    if(L.assess && window.SCIWorksheets){ SCIWorksheets.mountAssess(app(), L); return; }
    if(!L.steps || !L.steps.length){
      app().innerHTML = `<div class="page-wrap wash"><div class="panel soon">${unitKicker(L.unit)}<h1>${ttl(L)}</h1>
        <img class="soon-img" src="${imgPath(L.thumb)}" alt=""><p>هذا الدرس قيد الإعداد. يمكنك فتحه الآن في عارض الكتاب.</p>
        <div class="actions"><a class="btn-go" href="#book/${L.pdf}">صفحة الكتاب ${L.page}</a><a class="btn ghost" href="#lessons?u=${L.unit}">الدروس</a></div></div></div>`;
      return;
    }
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
              <a class="btn ghost" href="#worksheets/${L.id}">ورقة العمل</a>
              ${step>0?`<button type="button" class="btn ghost" id="prevBtn">السابق</button>`:""}
              <button type="button" class="btn-go" id="nextBtn">${last?"إنهاء الدرس":"التالي"}</button>
            </div>
          </div>
          <div class="lesson-body" style="position:relative">
            ${pointerSVG()}
            <div class="lesson-art"><img src="${imgPath(s.img)}" alt="${L.title}"></div>
            <aside class="lesson-side">
              ${unitKicker(L.unit)}
              <h1>${ttl(L)}</h1>
              <p class="caption">${s.caption}</p>
              ${s.eq?`<div class="eq ltr">${s.eq}</div>`:""}
              <div class="step-dots">${L.steps.map((_,k)=>`<button type="button" class="${k===step?"on":""}" data-s="${k}">${k+1}</button>`).join("")}</div>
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
    const items = kind==="sim"?SCI.sims : kind==="lab"?labList() : kind==="games"?SCI.games : kind==="maps"?SCI.maps : (window.SCIWorksheets?SCIWorksheets.cards():[]);
    const titles = {sim:"المحاكاة التفاعلية", lab:"مختبر التجارب", games:"الألعاب", maps:"الخرائط الذهنية", worksheets:"أوراق العمل"};
    const hints = {
      sim:"اختر محاكاة ثم اتبع شريط التعليمات في الأعلى. حرّك المنزلقات بإصبعك أو بالفأرة.",
      lab:"تجربة لكل نشاط عملي في الكتاب: أدوات، تنبيه أمان، خطوات بالضغط والسحب، نتيجة مرئية، جدول بيانات، وسؤال استنتاج.",
      games:"العب واحصل على الدرجة فوراً، ويمكنك إعادة المحاولة. الإجابات تُبعثر في كل مرة.",
      maps:"اضغط على أي عقدة في الخريطة للانتقال إلى الدرس.",
      worksheets:"ورقة لكل درس، بنسختين في صفحة A4 بينهما خط القص. الخيارات تُبعثر تلقائياً، ويمكن الحل والتصحيح على الشاشة أو الطباعة."
    };
    const grouped = kind!=="maps";
    const card = it => `<a class="card" href="#${kind}/${it.id}">
          <img class="thumb" src="${imgPath(it.img||it.thumb||("map-"+it.id+".jpg"))}" alt="" loading="lazy">
          <b>${it.title}</b>
          <p>${it.blurb||""}</p>
        </a>`;
    app().innerHTML = `<div class="page-wrap wash"><div class="panel">
      <span class="kicker">${titles[kind]}</span>
      <h1>${titles[kind]}</h1>
      <p>${hints[kind]}</p>
      ${grouped ? SCI.units.map(u=>{ const its=items.filter(it=>it.unit===u.id); return its.length?`<section class="unit-block ${u.cls}"><header class="unit-head slim"><span class="un">${u.num}</span><div><small>${u.subject}</small><h2>${u.short}</h2></div></header><div class="grid-cards">${its.map(card).join("")}</div></section>`:""; }).join("")
        : `<div class="grid-cards">${items.map(card).join("")}</div>`}
    </div></div>`;
  }

  function renderMaps(id){
    if(!id){ renderCards("maps"); return; }
    renderNav("maps");
    const m = SCI.maps.find(x=>x.id===id) || SCI.maps[0];
    app().innerHTML = `<div class="page-wrap wash"><div class="panel">
      <span class="kicker">خريطة ذهنية</span>
      <h1>${m.title}</h1>
      <p>اضغط العقدة للانتقال إلى الدرس المرتبط.</p>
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
    if(!id){ renderCards("worksheets"); return; }
    if(window.SCIWorksheets) SCIWorksheets.mount(id);
  }

  /* عارض الكتاب: قائمة القفز، رقم الصفحة، تكبير، سحب وأسهم، ملء الشاشة، تحميل كسول */
  function renderBook(page){
    renderNav("book");
    const N = SCI.bookPages;
    let p = Math.max(1, Math.min(N, parseInt(page||"1",10)||1)), zoom = 1;
    const src = n => `assets/pages/p${String(n).padStart(3,"0")}.jpg`;
    const label = n => n===1 ? "الغلاف" : "صفحة "+(n-1);
    const opts = [`<option value="1">الغلاف</option>`].concat(SCI.units.map(u=>`<optgroup label="${u.num} · ${u.short}">
        <option value="${u.pdf}">افتتاحية: ${u.title}</option>
        ${byBook().filter(l=>l.unit===u.id).map(l=>`<option value="${l.pdf}">${ttl(l)} — ${l.page}</option>`).join("")}</optgroup>`)).join("");
    app().innerHTML = `<div class="bk" id="bk">
      <div class="bk-bar no-print">
        <select id="bkJump" aria-label="انتقل إلى درس">${opts}</select>
        <span class="bk-nav">
          <button type="button" class="bk-btn" id="bkPrev" title="الصفحة السابقة (→)">‹ السابقة</button>
          <label class="bk-pg">صفحة <input id="bkNum" type="text" inputmode="numeric" class="ltr" aria-label="رقم الصفحة"> <small class="ltr" id="bkOf"></small></label>
          <button type="button" class="bk-btn" id="bkNext" title="الصفحة التالية (←)">التالية ›</button>
        </span>
        <span class="bk-zoom">
          <button type="button" class="bk-btn" id="bkOut" aria-label="تصغير">−</button>
          <b class="ltr" id="bkZ">100%</b>
          <button type="button" class="bk-btn" id="bkIn" aria-label="تكبير">+</button>
          <button type="button" class="bk-btn" id="bkFit">ملاءمة</button>
          <button type="button" class="bk-btn" id="bkFs">ملء الشاشة</button>
        </span>
      </div>
      <div class="bk-view" id="bkView"><div class="bk-page" id="bkPage"><img id="bkImg" alt="" decoding="async"><span class="bk-load">…</span></div></div>
      <p class="bk-hint no-print">اسحب يميناً أو يساراً للتنقّل، أو استخدم الأسهم في لوحة المفاتيح. الكتاب يُقرأ من اليمين إلى اليسار.</p>
    </div>`;
    const img=$("#bkImg"), view=$("#bkView"), pg=$("#bkPage"), bk=$("#bk");
    let pre = null;
    function show(){
      pg.classList.add("loading");
      img.onload = () => { pg.classList.remove("loading"); };
      img.onerror = () => { pg.classList.remove("loading"); };
      img.src = src(p); img.alt = label(p);
      $("#bkNum").value = p===1 ? "0" : String(p-1);
      $("#bkOf").textContent = `/ ${N-1}`;
      $("#bkPrev").disabled = p<=1; $("#bkNext").disabled = p>=N;
      const js=$("#bkJump"); let best="1"; [...js.options].forEach(o=>{ if(+o.value<=p && +o.value>=+best) best=o.value; }); js.value=best;
      if(p<N){ pre = new Image(); pre.src = src(p+1); }
      history.replaceState(null, "", "#book/"+p);
      view.scrollTop = 0;
    }
    function go(n){ n=Math.max(1,Math.min(N,n)); if(n!==p){ p=n; show(); } }
    function setZoom(z){ zoom=Math.max(1,Math.min(3,Math.round(z*4)/4)); pg.style.setProperty("--z",zoom); bk.classList.toggle("zoomed",zoom>1); $("#bkZ").textContent=Math.round(zoom*100)+"%"; }
    $("#bkPrev").onclick=()=>go(p-1); $("#bkNext").onclick=()=>go(p+1);
    $("#bkNum").onchange=e=>{ const n=parseInt(e.target.value,10); if(!isNaN(n)) go(n+1); };
    $("#bkJump").onchange=e=>go(+e.target.value);
    $("#bkIn").onclick=()=>setZoom(zoom+.25); $("#bkOut").onclick=()=>setZoom(zoom-.25); $("#bkFit").onclick=()=>setZoom(1);
    $("#bkFs").onclick=()=>{
      if(document.fullscreenElement){ document.exitFullscreen(); return; }
      if(bk.requestFullscreen) bk.requestFullscreen().catch(()=>bk.classList.toggle("fs"));
      else bk.classList.toggle("fs");
    };
    const onKey=e=>{ if(e.target.tagName==="INPUT"||e.target.tagName==="SELECT") return;
      if(e.key==="ArrowLeft"){ go(p+1); e.preventDefault(); } else if(e.key==="ArrowRight"){ go(p-1); e.preventDefault(); }
      else if(e.key==="+"||e.key==="="){ setZoom(zoom+.25); } else if(e.key==="-"){ setZoom(zoom-.25); } };
    document.addEventListener("keydown", onKey);
    let sx=null, sy=0;
    view.addEventListener("pointerdown", e=>{ if(zoom>1) return; sx=e.clientX; sy=e.clientY; });
    view.addEventListener("pointerup", e=>{ if(sx===null) return; const dx=e.clientX-sx, dy=e.clientY-sy; sx=null;
      if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.3) go(dx>0 ? p+1 : p-1); });
    view.addEventListener("dblclick", ()=>setZoom(zoom>1?1:2));
    onLeave(()=>{ document.removeEventListener("keydown", onKey); if(document.fullscreenElement) document.exitFullscreen().catch(()=>{}); });
    setZoom(1); show();
  }

  function route(){
    hidePointer(); runLeave();
    if(window.SCISims && SCISims.stop) try{ SCISims.stop(); }catch(e){}
    if(window.SCILabs && SCILabs.stop) try{ SCILabs.stop(); }catch(e){}
    const raw = (location.hash || "#home").replace(/^#/, "");
    const [head, ...rest] = raw.split("?");
    const parts = head.split("/");
    const page = parts[0] || "home";
    const id = parts[1];
    document.body.dataset.route = page;
    window.scrollTo(0,0);
    if(page==="home" || page===""){ renderHome(); return; }
    if(page==="lessons"){ renderLessons(id, rest[0]); return; }
    if(page==="sim"){ if(!id) renderCards("sim"); else if(window.SCISims) SCISims.mount(id); else renderCards("sim"); return; }
    if(page==="lab"){ if(!id) renderCards("lab"); else if(window.SCILabs) SCILabs.mount(id); else renderCards("lab"); return; }
    if(page==="games"){ if(!id) renderCards("games"); else if(window.SCIGames) SCIGames.mount(id); else renderCards("games"); return; }
    if(page==="worksheets"){ renderWorksheets(id); return; }
    if(page==="maps"){ renderMaps(id); return; }
    if(page==="book"){ renderBook(id); return; }
    renderHome();
  }

  window.SCIApp = { renderNav, pointerSVG, showPointer, hidePointer, shuffle, unitKicker, imgPath, onLeave, $ };
  window.addEventListener("hashchange", route);
  if(!location.hash) location.hash = "#home";
  else route();
})();
