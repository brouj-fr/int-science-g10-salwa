/* مختبر التجارب الافتراضي — طاولة عمل بأدوات مصوّرة بمقياس حقيقي (بدون مكتبات، يعمل عبر file://) */
const SCILabs = (() => {
  const $ = s => document.querySelector(s);
  const SZ = window.SCI_SPRITES || {};
  const LAB = "assets/lab/";
  let alive = 0;                         // رمز الجلسة الحالية؛ يتغيّر عند المغادرة
  const rafs = new Set(), timers = new Set();
  function stopAll(){ alive++; rafs.forEach(cancelAnimationFrame); rafs.clear(); timers.forEach(clearTimeout); timers.clear(); }
  const rnd = (a,b) => a + Math.random()*(b-a);
  const fx = (n,d) => Number(n).toFixed(d);

  /* ===== محرّك الطاولة ===== */
  function Bench(def, stage){
    const S = def.span || 120, H = S*9/16;           // عرض المشهد وارتفاعه بالسنتيمتر
    const objs = {};
    const token = alive;
    const svg = stage.querySelector("svg.wires");
    const L = {
      def, stage, objs, S, H,
      ok(){ return token===alive; },
      cmx: c => c/S*100, cmy: c => c/H*100,
      add(o){
        const el = document.createElement("div");
        el.className = "lo" + (o.cls?" "+o.cls:"");
        el.id = "lo-"+o.id;
        el.innerHTML = `<img src="${o.src || (LAB+o.img+".png")}" alt="${o.alt||o.tag||""}" draggable="false">`;
        const rec = Object.assign({r:0, s:1, o:1, z:2}, o, {el});
        objs[o.id] = rec;
        (o.parent ? objs[o.parent].el : stage.querySelector(".lab-layer")).appendChild(el);
        L.place(o.id);
        if(o.tag) L.tag(o.id, o.tag);
        return rec;
      },
      size(id){
        const o = objs[id], nm = o.img || o.key;
        const wh = SZ[nm] || [100,100];
        if(o.parent){
          const p = objs[o.parent]; const pw = (SZ[p.img]||[100,100]);
          const hp = o.h / p.h * 100;
          const wp = hp * (wh[0]/wh[1]) / (pw[0]/pw[1]);
          return {wp, hp};
        }
        const hp = o.h / H * 100;
        const wp = hp * (wh[0]/wh[1]) * (9/16);
        return {wp, hp};
      },
      place(id){
        const o = objs[id], {wp,hp} = L.size(id), st = o.el.style;
        st.width = wp+"%"; st.height = hp+"%";
        st.left = (o.x - wp/2)+"%"; st.top = (o.y - hp)+"%";
        st.zIndex = o.z; st.opacity = o.o;
        st.transformOrigin = o.origin || "50% 100%";
        st.transform = `rotate(${o.r}deg) scale(${o.s})` + (o.flip?" scaleX(-1)":"");
        st.display = o.hidden ? "none" : "";
        const tg = o.el.querySelector(":scope > .ltag"); if(tg) tg.style.transform = `translateX(-50%) rotate(${-o.r}deg)`;
      },
      set(id, props){ Object.assign(objs[id], props); L.place(id); },
      to(id, props, ms, ease){
        const o = objs[id]; if(!o) return Promise.resolve();
        ms = ms==null ? 600 : ms;
        o.el.style.transition = ms ? `left ${ms}ms ${ease||"ease-in-out"}, top ${ms}ms ${ease||"ease-in-out"}, transform ${ms}ms ${ease||"ease-in-out"}, opacity ${ms}ms` : "none";
        Object.assign(o, props); L.place(id);
        return L.wait(ms+20).then(()=>{ if(o.el) o.el.style.transition="none"; });
      },
      wait(ms){ return new Promise(res => { const t=setTimeout(()=>{ timers.delete(t); res(); }, ms); timers.add(t); }); },
      tween(ms, fn){
        return new Promise(res => {
          const t0 = performance.now();
          const step = ts => {
            if(token!==alive) return;
            const p = Math.min(1, (ts-t0)/ms); fn(p);
            if(p<1){ const r=requestAnimationFrame(step); rafs.add(r); } else res();
          };
          const r=requestAnimationFrame(step); rafs.add(r);
        });
      },
      swap(id, img){ const o=objs[id]; o.img=img; o.el.querySelector("img").src = LAB+img+".png"; L.place(id); },
      tag(id, text, cls){
        const o = objs[id]; let t = o.el.querySelector(":scope > .ltag");
        if(!text){ if(t) t.remove(); return; }
        if(!t){ t=document.createElement("span"); t.className="ltag"; o.el.appendChild(t); }
        t.className = "ltag" + (cls?" "+cls:""); t.innerHTML = text;
      },
      lcd(id, rect, text, k){
        const o = objs[id]; let d = o.el.querySelector(":scope > .lcd");
        if(!d){ d=document.createElement("div"); d.className="lcd ltr"; o.el.appendChild(d); }
        d.style.left=rect[0]+"%"; d.style.top=rect[1]+"%"; d.style.width=(rect[2]-rect[0])+"%"; d.style.height=(rect[3]-rect[1])+"%";
        d.style.fontSize = `calc(var(--u) * ${k||1.2})`;
        d.innerHTML = text;
      },
      liquid(id, box, level, color, ms){
        const o = objs[id]; let d = o.el.querySelector(":scope > .liq");
        if(!d){ d=document.createElement("div"); d.className="liq"; d.innerHTML="<i></i>"; o.el.insertBefore(d, o.el.firstChild.nextSibling); }
        d.style.left=box[0]+"%"; d.style.width=(box[1]-box[0])+"%";
        d.style.bottom=(100-box[2])+"%";
        d.style.transition = `height ${ms==null?900:ms}ms ease-in-out, background-color 900ms`;
        d.style.height = (Math.max(0,Math.min(1,level))*(box[2]-box[3]))+"%";
        if(color) d.style.setProperty("--liq", color);
        return L.wait((ms==null?900:ms)+20);
      },
      wire(id, pts, color, w){
        let p = svg.querySelector("#w-"+id);
        if(!pts){ if(p) p.remove(); return; }
        if(!p){ p=document.createElementNS("http://www.w3.org/2000/svg","path"); p.id="w-"+id; svg.appendChild(p); }
        const X = v => v*16, Y = v => v*9;            // viewBox 1600×900
        let d = `M${X(pts[0][0])},${Y(pts[0][1])}`;
        for(let i=1;i<pts.length;i++){
          const a=pts[i-1], b=pts[i];
          const mx=(a[0]+b[0])/2, my=Math.max(a[1],b[1])+ (pts.length===2?4:1.5);
          d += pts.length===2 ? ` Q${X(mx)},${Y(my)} ${X(b[0])},${Y(b[1])}` : ` L${X(b[0])},${Y(b[1])}`;
        }
        p.setAttribute("d", d); p.setAttribute("class","wire"); p.style.stroke = color||"#222"; p.style.strokeWidth = w||4;
      },
      hot(ids, on){ [].concat(ids).forEach(id=>{ if(objs[id]) objs[id].el.classList.toggle("hot", on!==false); }); },
      rect(id){ return objs[id].el.getBoundingClientRect(); },
      /* أعلى منتصف الجسم بالنسبة المئوية للمسرح */
      topOf(id){ const o=objs[id], s=L.size(id); return {x:o.x, y:o.y - s.hp, w:s.wp, h:s.hp}; },
      cell(r,c,v){
        const td = document.querySelector(`#labTable tbody tr:nth-child(${r+1}) td:nth-child(${c+1})`);
        if(td){ td.innerHTML = v; td.classList.add("fresh"); setTimeout(()=>td.classList.remove("fresh"),1200); }
      },
      row(r, vals){ vals.forEach((v,c)=>{ if(v!=null) L.cell(r,c,v); }); },
      note(t){ const n=$("#labNote"); if(n) n.innerHTML=t; },
      result(t){ const n=$("#labResult"); if(n){ n.innerHTML=t; n.classList.add("show"); } }
    };
    return L;
  }

  /* ===== التفاعل: ضغط، سحب، اختيار ===== */
  function waitAction(L, st){
    return new Promise(resolve => {
      const ids = st.click ? [].concat(st.click) : st.drag ? [].concat(typeof st.drag.from==="function"? st.drag.from(L) : st.drag.from) : [];
      const done = new Set();
      L.hot(ids, true);
      const cleanup = [];
      function finish(v){ cleanup.forEach(f=>f()); L.hot(ids,false); if(st.drag) L.hot(st.drag.to,false); SCIApp.hidePointer(); resolve(v); }
      if(st.choices){
        const box = $("#labChoices"); box.innerHTML = "";
        (typeof st.choices==="function"?st.choices(L):st.choices).forEach(c=>{
          const b=document.createElement("button"); b.type="button"; b.className="btn-go sm"; b.innerHTML=c.label;
          b.onclick=()=>{ box.innerHTML=""; finish(c.value); };
          box.appendChild(b);
        });
        requestAnimationFrame(()=>SCIApp.showPointer(box.querySelector("button"),"down"));
        cleanup.push(()=>{ box.innerHTML=""; });
        if(st.click) {} else return;
      }
      const first = L.objs[ids[0]];
      if(first) requestAnimationFrame(()=>SCIApp.showPointer(first.el, "down"));
      if(st.click){
        ids.forEach(id=>{
          const el=L.objs[id].el;
          const h = ev => { ev.preventDefault(); if(done.has(id)) return;
            if(st.each && st.each(L,id)===false) return;
            done.add(id); el.classList.remove("hot");
            if(!st.all || done.size===ids.length) finish(id);
            else { const nx = ids.find(x=>!done.has(x)); if(nx) SCIApp.showPointer(L.objs[nx].el,"down"); } };
          el.addEventListener("click", h); cleanup.push(()=>el.removeEventListener("click",h));
        });
      }
      if(st.drag){
        const tos = [].concat(st.drag.to);
        let sel = null;
        ids.forEach(id=>{
          const o = L.objs[id], el = o.el;
          el.classList.add("drag");
          let sx=0, sy=0, ox=0, oy=0, moved=false, active=false;
          const down = ev => {
            if(ev.button>0) return; ev.preventDefault();
            active=true; moved=false; sx=ev.clientX; sy=ev.clientY; ox=o.x; oy=o.y;
            el.setPointerCapture && el.setPointerCapture(ev.pointerId);
            el.style.transition="none"; el.style.zIndex=40;
            L.hot(tos,true); SCIApp.showPointer(L.objs[tos[0]].el,"down");
          };
          const move = ev => {
            if(!active) return;
            const r = L.stage.getBoundingClientRect();
            const dx=(ev.clientX-sx)/r.width*100, dy=(ev.clientY-sy)/r.height*100;
            if(Math.abs(ev.clientX-sx)+Math.abs(ev.clientY-sy)>6) moved=true;
            if(moved){ o.x=ox+dx; o.y=oy+dy; L.place(id); el.style.zIndex=40; }
          };
          const hit = (cx,cy) => tos.find(t=>{ const rr=L.rect(t), pad=Math.max(18, rr.width*0.15);
            return cx>rr.left-pad && cx<rr.right+pad && cy>rr.top-pad && cy<rr.bottom+pad; });
          const up = ev => {
            if(!active) return; active=false;
            if(!moved){ sel = id; ids.forEach(x=>L.objs[x].el.classList.toggle("picked", x===id)); return; }
            const t = hit(ev.clientX, ev.clientY);
            if(t){ L.objs[id].el.style.zIndex=o.z; finish({from:id, to:t}); }
            else { o.x=ox; o.y=oy; L.to(id,{},350); el.style.zIndex=o.z; L.hot(tos,true); }
          };
          el.addEventListener("pointerdown",down); el.addEventListener("pointermove",move);
          el.addEventListener("pointerup",up); el.addEventListener("pointercancel",up);
          cleanup.push(()=>{ el.classList.remove("drag","picked"); el.removeEventListener("pointerdown",down); el.removeEventListener("pointermove",move); el.removeEventListener("pointerup",up); el.removeEventListener("pointercancel",up); });
        });
        tos.forEach(t=>{
          const el=L.objs[t].el;
          const h = () => { if(sel && sel!==t){ const f=sel; sel=null; finish({from:f, to:t}); } };
          el.addEventListener("click",h); cleanup.push(()=>el.removeEventListener("click",h));
        });
      }
    });
  }

  /* ===== الواجهة ===== */
  function mount(id){
    stopAll();
    const def = EXP.find(e=>e.id===id) || EXP.find(e=>(e.alias||[]).includes(id)) || EXP[0];
    SCIApp.renderNav("lab");
    const U = SCI.units.find(u=>u.id===def.unit);
    $("#app").innerHTML = `
      <div class="lab-wrap" data-exp="${def.id}">
        <div class="instr lab-instr">
          <p><b class="stepno" id="labStepNo">1</b> <span id="labNote"></span></p>
          <div class="lab-choices" id="labChoices"></div>
        </div>
        <section class="lab-main">
          <div class="lab-stage" id="labStage" style="background-image:url('${def.bg||"assets/lab/bench.jpg"}')">
            <div class="lab-layer"></div>
            <svg class="wires" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true"></svg>
            ${def.canvas?'<canvas class="lab-fx" id="labFx"></canvas>':""}
            <div class="lab-result" id="labResult"></div>
          </div>
          <div class="lab-under">
            <span class="kicker${def.unit==="phys"?"":def.unit==="chem1"?" v":" o"}">${U?U.subject+" — "+U.short:""}</span>
            <button type="button" class="btn ghost sm" id="labBook">افتح الصفحة في الكتاب (ص ${def.page})</button>
            ${def.lesson?`<a class="btn ghost sm" href="#lessons/${def.lesson}">الدرس</a>`:""}
            <button type="button" class="btn ghost sm" id="labRestart">إعادة التجربة</button>
            <a class="btn ghost sm" href="#lab">كل التجارب</a>
          </div>
        </section>
        <aside class="lab-side">
          <h1>${def.title}</h1>
          <p class="lab-aim"><b>الهدف:</b> ${def.aim}</p>
          <details open><summary>الأدوات</summary>
            <ul class="tools">${def.tools.map(t=>`<li><img src="${t.src||LAB+t.img+".png"}" alt="" loading="lazy"><span>${t.n}</span></li>`).join("")}</ul>
          </details>
          <div class="safety"><b>⚠ السلامة</b> ${def.safety}</div>
          <details open><summary>خطوات العمل</summary>
            <ol class="proc" id="labProc">${def.steps.filter(s=>!s.hidden).map(s=>`<li>${s.list||s.t}</li>`).join("")}</ol>
          </details>
          <details open><summary>جدول البيانات</summary>
            <div class="tbl-wrap"><table id="labTable" class="ltr-nums"><thead><tr>${def.table.cols.map(c=>`<th>${c}</th>`).join("")}</tr></thead>
            <tbody>${(def.table.rows||[]).map(r=>`<tr>${def.table.cols.map((_,i)=>`<td>${r[i]!=null?r[i]:""}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
            <div id="labExtra"></div>
          </details>
          <div class="concl" id="labConcl"></div>
        </aside>
      </div>`;
    $("#labBook").onclick = () => openBookPage(def.page);
    $("#labRestart").onclick = () => mount(def.id);
    const stage = $("#labStage");
    const setU = () => { stage.style.setProperty("--u", (stage.clientWidth/100)+"px"); };
    setU();
    if(window.ResizeObserver){ const ro=new ResizeObserver(()=>{ setU(); if(def.onResize) def.onResize(L); }); ro.observe(stage); SCIApp.onLeave(()=>ro.disconnect()); }
    const L = Bench(def, stage);
    def.objects.forEach(o => L.add(o));
    if(def.setup) def.setup(L);
    SCIApp.onLeave(stopAll);
    runFrom(L, 0);
  }

  const visIndex = (def, i) => def.steps.slice(0,i+1).filter(s=>!s.hidden).length - 1;
  function markProc(def, i){
    const vi = visIndex(def,i);
    document.querySelectorAll("#labProc li").forEach((li,k)=>{ li.classList.toggle("done", k<vi); li.classList.toggle("now", k===vi); });
    const no=$("#labStepNo"); if(no) no.textContent = String(vi+1);
  }
  async function runFrom(L, i){
    const def = L.def;
    while(i < def.steps.length){
      if(!L.ok()) return;
      const st = def.steps[i];
      markProc(def, i);
      L.note(typeof st.t==="function"? st.t(L) : st.t);
      const v = await waitAction(L, st);
      if(!L.ok()) return;
      const r = st.run ? await st.run(L, v) : null;
      if(!L.ok()) return;
      i = (typeof r==="number") ? r : i+1;
    }
    document.querySelectorAll("#labProc li").forEach(li=>{ li.classList.add("done"); li.classList.remove("now"); });
    L.note("أحسنت! اكتملت خطوات التجربة. أجب عن سؤال الاستنتاج.");
    conclusion(L);
  }
  function conclusion(L){
    const q = L.def.question, box = $("#labConcl");
    const order = SCIApp.shuffle(q.opts.map((t,k)=>({t,k})));
    box.innerHTML = `<h3>الاستنتاج</h3><p class="q">${q.q}</p>
      <div class="choices">${order.map(o=>`<label><input type="radio" name="lq" data-k="${o.k}"> <span>${o.t}</span></label>`).join("")}</div>
      <div class="actions" style="margin-top:8px"><button type="button" class="btn-go sm" id="lqCheck">تحقّق</button></div>
      <p class="fb" id="lqFb"></p>`;
    box.classList.add("show");
    box.scrollIntoView({behavior:"smooth", block:"nearest"});
    $("#lqCheck").onclick = () => {
      const p = box.querySelector("input:checked");
      const ok = p && +p.dataset.k===q.a;
      $("#lqFb").innerHTML = !p ? "اختر إجابة أولاً." : ok ? "✓ إجابة صحيحة. "+(q.why||"") : "✗ راجع جدول البيانات وحاول مرة أخرى.";
      $("#lqFb").className = "fb " + (ok?"ok":"bad");
    };
    requestAnimationFrame(()=>SCIApp.showPointer($("#lqCheck"),"down"));
  }

  /* ===== مساعدات مشتركة ===== */
  async function pour(L, bottle, target, opts){
    // يرفع الوعاء فوق فوهة الهدف ثم يميله حول فوهته ويعيده
    const b=L.objs[bottle], home={x:b.x,y:b.y,r:b.r,z:b.z};
    const T=L.topOf(target), s=L.size(bottle);
    const side = opts.side||-1;                       // -1: من اليسار
    const mx = T.x + side*(T.w*0.15), my = T.y - 1.2;
    b.origin = "50% 4%"; L.place(bottle);
    await L.to(bottle, {x: mx, y: my + s.hp*0.96, z: 30}, 650);
    await L.to(bottle, {r: -side*(opts.angle||105)}, 500);
    if(opts.during) await opts.during();
    await L.to(bottle, {r: 0}, 450);
    await L.to(bottle, {x: home.x, y: home.y}, 600); b.z=home.z;
    b.origin = "50% 100%"; L.place(bottle);
  }
  function stream(L, x, y1, y2, color){
    const d=document.createElement("div"); d.className="stream";
    d.style.left=x+"%"; d.style.top=y1+"%"; d.style.height=(y2-y1)+"%"; d.style.setProperty("--liq", color||"rgba(200,230,255,.7)");
    L.stage.querySelector(".lab-layer").appendChild(d);
    return () => d.remove();
  }

  /* ===== التجارب ===== */
  const EXP = [];

  /* 1) قياس تسارع عربة — الكميات العددية والمتجهة */
  EXP.push({
    id:"accel", alias:["cart"], unit:"phys", lesson:"p12", page:47, span:200,
    title:"قياس تسارع عربة بالبوابات الضوئية",
    aim:"قياس تسارع عربة تتحرّك على مضمار أفقي بقوة ثقل معلّق، والتحقّق من أن التسارع منتظم.",
    thumb:"assets/lab/thumb-accel.jpg",
    tools:[{n:"مضمار ديناميكي 1.8 m", img:"track"},{n:"عربة ديناميكية بعَلَم", img:"cart"},{n:"بوابتان ضوئيتان", img:"photogate"},
      {n:"مؤقت إلكتروني", img:"timer"},{n:"بكرة", img:"pulley"},{n:"ثقل معلّق 50 g", img:"masses"}],
    safety:"أوقف العربة بيدك في نهاية المضمار، ولا تقف تحت الثقل المعلّق. ثبّت البكرة جيداً على طرف الطاولة.",
    objects:[
      {id:"track", img:"track", x:50, y:84, h:13, z:3, r:-1.2, origin:"50% 50%", tag:"المضمار مائل قليلاً"},
      {id:"gate1", img:"photogate", x:30, y:80.5, h:20, z:2, tag:"البوابة 1"},
      {id:"gate2", img:"photogate", x:44, y:80.5, h:20, z:2, tag:"البوابة 2"},
      {id:"cart", img:"cart", x:11, y:72.9, h:13.4, z:5},
      {id:"pulley", img:"pulley", x:95.6, y:78.5, h:12, z:4},
      {id:"masses", img:"masses", x:84, y:94, h:10, z:6, tag:"50 g"},
      {id:"timer", img:"timer", x:17, y:98, h:13, z:7}
    ],
    table:{cols:["المحاولة","d (cm)","v₁ (m/s)","v₂ (m/s)","Δt (s)","a (m/s²)"], rows:[[1],[2],[3],["المتوسط"]]},
    setup(L){ L.lcd("timer",[16,12,86,42],"v₁ — · v₂ —<br>Δt —",1.05); L.trial=0; L.used=[]; L.a=[]; },
    steps:[
      {t:"المضمار مائل قليلاً. اضغط على المضمار لضبط قدميه حتى يصبح أفقياً.", click:"track",
        run: async L=>{ await L.to("track",{r:0},700); L.tag("track","أفقي ✓","ok"); }},
      {t:"اسحب الثقل (50 g) وعلّقه في طرف الخيط فوق البكرة.", list:"علّق الثقل في طرف الخيط فوق البكرة.", drag:{from:"masses", to:"pulley"},
        run: async L=>{ L.tag("masses",""); await L.to("masses",{x:97.4, y:99.5, z:6},500); strings(L); L.tag("track",""); }},
      {t:"اختر بُعد البوابة الثانية عن الأولى، فتتحرّك إلى العلامة على المضمار.", list:"ضع البوابة الثانية على بُعد d من الأولى.",
        choices: L=>[40,70,100].filter(d=>!L.used.includes(d)).map(d=>({label:`d = ${d} cm`, value:d})),
        run: async (L,d)=>{ L.d=d; L.used.push(d); await L.to("gate2",{x:30+d/2},700); L.tag("gate2",`البوابة 2 · d = ${d} cm`); }},
      {t:"اضغط زر الإطلاق على المؤقت ثم اترك العربة.", list:"اضغط زر المؤقت واترك العربة، وسجّل v₁ و v₂ و Δt.", click:"timer",
        run: async L=>{
          const a = 0.98*(1+rnd(-0.015,0.015));
          const flag0 = 11 - 8.5/2 + 0.35*8.5;             // موضع العلم (%)
          const s1 = (30-flag0)*2/100, s2 = (30+L.d/2-flag0)*2/100;   // m
          const v1=Math.sqrt(2*a*s1), v2=Math.sqrt(2*a*s2), dt=(v2-v1)/a;
          const sEnd = (88-flag0)*2/100, tEnd=Math.sqrt(2*sEnd/a);
          const x0=11, m0=L.objs.masses.y;
          let g1=false, g2=false;
          L.lcd("timer",[16,12,86,42],"…",1.05);
          await L.tween(tEnd*1000, p=>{
            const t=p*tEnd, s=0.5*a*t*t;                     // m
            L.set("cart",{x:x0+s*50}); L.set("masses",{y:m0+s*100/L.H*100});
            strings(L);
            const fxp = flag0 + s*50;
            if(!g1 && fxp>=30){ g1=true; L.objs.gate1.el.classList.add("beam"); setTimeout(()=>L.objs.gate1.el.classList.remove("beam"),260); }
            if(!g2 && fxp>=30+L.d/2){ g2=true; L.objs.gate2.el.classList.add("beam"); setTimeout(()=>L.objs.gate2.el.classList.remove("beam"),260); }
          });
          L.lcd("timer",[16,12,86,42],`v₁ ${fx(v1,2)} · v₂ ${fx(v2,2)}<br>Δt ${fx(dt,3)} s`,1.05);
          const aa=(v2-v1)/dt; L.a.push(aa);
          L.row(L.trial,[null, L.d, fx(v1,2), fx(v2,2), fx(dt,3), fx(aa,2)]);
          L.trial++;
          await L.wait(900);
          await L.tween(800, p=>{ const k=1-p; const s=sEnd*k; L.set("cart",{x:x0+s*50}); L.set("masses",{y:m0+s*100/L.H*100}); strings(L); });
          if(L.trial<3) return 2;
          const avg = L.a.reduce((x,y)=>x+y,0)/L.a.length;
          L.row(3,[null,"—","—","—","—", "<b>"+fx(avg,2)+"</b>"]);
          L.result(`a ≈ ${fx(avg,2)} m/s² في المحاولات الثلاث — تسارع منتظم`);
        }}
    ],
    question:{q:"قيم التسارع في المحاولات الثلاث متقاربة رغم اختلاف المسافة d. ماذا يعني ذلك؟",
      opts:["العربة تتحرّك بتسارع منتظم (ثابت)","العربة تتحرّك بسرعة ثابتة","التسارع يزداد كلما زادت المسافة","لا يمكن حساب التسارع من البوابات"], a:0,
      why:"a = (v₂ − v₁) / Δt ثابت تقريباً لأن القوة المؤثرة (وزن الثقل) ثابتة."}
  });
  function strings(L){
    const c=L.objs.cart, cs=L.size("cart");
    const front = c.x + cs.wp/2, cy = c.y - cs.hp*0.42;
    const pu=L.objs.pulley, ps=L.size("pulley");
    const wheelTop = pu.y - ps.hp*0.98, wx = pu.x - ps.wp*0.05;
    const m=L.objs.masses, ms=L.size("masses");
    if(m.x<96) { L.wire("str",null); L.wire("str2",null); return; }
    L.wire("str",[[front,cy],[wx,wheelTop+0.6]],"#f4f0e6",1.6);
    L.wire("str2",[[pu.x+ps.wp*0.3,wheelTop+2],[m.x, m.y-ms.hp+0.3],[m.x, m.y-ms.hp+0.3]],"#f4f0e6",1.6);
  }

  /* 2) قياس تسارع الجاذبية الأرضية — نشاط عملي (3) */
  const FF = {span:250, H:250*9/16, standX:42, standB:95, standCm:118.2, padTopCm:0, ballX:42.35};
  EXP.push({
    id:"gravity", unit:"phys", lesson:"p32", page:66, span:FF.span,
    title:"قياس تسارع الجاذبية الأرضية g",
    aim:"إسقاط كرة معدنية من ارتفاعات مختلفة وقياس زمن سقوطها، ثم حساب g من ميل الخط البياني 2Δx مقابل t².",
    thumb:"assets/lab/thumb-gravity.jpg",
    tools:[{n:"جهاز السقوط الحر (حامل + محرّر كرات + قاعدة سقوط)", img:"ff-stand"},{n:"ساعة إلكترونية", img:"timer"},
      {n:"كرة معدنية", img:"steel-ball"},{n:"مسطرة مترية", img:"ruler"}],
    safety:"ثبّت قاعدة الجهاز على سطح مستوٍ، وأبعد يدك ووجهك عن مسار الكرة، وافصل المحرّر الكهربائي بعد الانتهاء.",
    objects:[
      {id:"stand", img:"ff-tall", x:42, y:95, h:119.2, z:3},
      {id:"stick", img:"ruler-1m-v", x:35.2, y:89.85, h:103.3, z:2},
      {id:"clamp", img:"ff-clamp", x:41.1, y:30, h:11.4, z:5},
      {id:"ball", img:"steel-ball", x:60, y:96.5, h:2.6, z:6, tag:"الكرة"},
      {id:"timer", img:"timer", x:66, y:97, h:16, z:7}
    ],
    table:{cols:["Δx (m)","t (s)","t² (s²)","2Δx (m)","g = 2Δx/t²"], rows:[[],[],[],[]]},
    setup(L){
      L.padTop = 95 - 119.2/FF.H*100*(1-0.9256);
      L.used=[]; L.n=0; L.data=[];
      L.lcd("timer",[16,12,86,42],"t = 0.000 s",1.5);
      setHeight(L, 0.8, 0);
    },
    steps:[
      {t:"ركّب الجهاز: اضغط على الساعة الإلكترونية لتوصيل كابليها بالمحرّر وقاعدة السقوط.", list:"ركّب جهاز السقوط الحر ووصّل الساعة الإلكترونية.", click:"timer",
        run: async L=>{ await L.to("timer",{x:56},600); ffWires(L); L.lcd("timer",[16,12,86,42],"t = 0.000 s",1.5); }},
      {t:"اختر ارتفاع السقوط Δx بتحريك المحرّر على الساق.", list:"سجّل ارتفاع مكان سقوط الكرة Δx.",
        choices: L=>[0.2,0.4,0.6,0.8].filter(h=>!L.used.includes(h)).map(h=>({label:`Δx = ${fx(h,2)} m`, value:h})),
        run: async (L,h)=>{ L.h=h; L.used.push(h); await setHeight(L,h,700); ffWires(L); }},
      {t:"اسحب الكرة المعدنية وضعها تحت المحرّر المغناطيسي.", list:"ضع الكرة تحت المحرّر.", drag:{from:"ball", to:"clamp"},
        run: async L=>{ L.tag("ball",""); await L.to("ball",{x:FF.ballX, y:L.ballY, z:6},400); }},
      {t:"اضغط على الساعة لتحرير الكرة وقياس زمن سقوطها.", list:"أسقط الكرة من هذا الارتفاع وسجّل الزمن.", click:"timer",
        run: async L=>{
          const t = Math.sqrt(2*L.h/9.8)*(1+rnd(-0.006,0.006));
          const y0=L.ballY, yEnd=L.padTop;
          const slow = 3;
          await L.tween(t*1000*slow, p=>{ const tt=p*t; L.set("ball",{y: y0 + (0.5*9.8*tt*tt)*100/FF.H*100}); L.lcd("timer",[16,12,86,42],`t = ${fx(tt,3)} s`,1.5); });
          L.set("ball",{y:yEnd}); L.lcd("timer",[16,12,86,42],`t = ${fx(t,3)} s`,1.5);
          L.result(`عرض بالحركة البطيئة ×${slow} — الزمن الحقيقي ${fx(t,3)} s`);
          const t2=t*t, g=2*L.h/t2; L.data.push([t2,2*L.h]);
          L.row(L.n,[fx(L.h,2), fx(t,3), fx(t2,4), fx(2*L.h,2), fx(g,2)]); L.n++;
          await L.wait(700);
          await L.to("ball",{x:60,y:96.5},500); L.tag("ball","الكرة");
          if(L.n<4) return 1;
          drawGraph(L);
        }}
    ],
    question:{q:"رسمنا 2Δx مقابل t² فكان الخط مستقيماً. ماذا يمثّل ميل هذا الخط؟",
      opts:["تسارع الجاذبية الأرضية g","السرعة الابتدائية v₀","كتلة الكرة","زمن السقوط"], a:0,
      why:"من Δx = ½ g t² نجد 2Δx = g t²، فالميل = g ≈ 9.8 m/s²."}
  });
  function setHeight(L, h, ms){
    const pad=L.padTop, ballBottom = pad - h*100/FF.H*100, ballD=2.6/FF.H*100;
    L.ballY = ballBottom;
    const face = ballBottom - ballD, clampH = 11.4/FF.H*100;
    const top = face - 0.87*clampH;
    return L.to("clamp",{y: top+clampH}, ms);
  }
  function ffWires(L){
    const t=L.objs.timer, ts=L.size("timer"), c=L.objs.clamp, cs=L.size("clamp");
    L.wire("w1",[[t.x - ts.wp*0.38, t.y - ts.hp*0.12],[c.x+cs.wp*0.28, c.y - cs.hp*0.75]],"#1b1b1b",3);
    L.wire("w2",[[t.x + ts.wp*0.36, t.y - ts.hp*0.12],[46, L.padTop+0.6]],"#1b1b1b",3);
  }
  function drawGraph(L){
    const d=L.data, W=320, H=200, mx=0.18, my=1.7;
    const px=v=>34+v/mx*(W-48), py=v=>H-26-v/my*(H-40);
    const k = d.reduce((s,p)=>s+p[0]*p[1],0)/d.reduce((s,p)=>s+p[0]*p[0],0);
    $("#labExtra").innerHTML = `<div class="graph"><svg viewBox="0 0 ${W} ${H}" class="ltr">
      <line x1="34" y1="${H-26}" x2="${W-8}" y2="${H-26}" stroke="#16343c"/><line x1="34" y1="${H-26}" x2="34" y2="8" stroke="#16343c"/>
      ${[0.05,0.1,0.15].map(v=>`<text x="${px(v)}" y="${H-10}" font-size="11" text-anchor="middle">${v}</text>`).join("")}
      ${[0.4,0.8,1.2,1.6].map(v=>`<text x="28" y="${py(v)+4}" font-size="11" text-anchor="end">${v}</text>`).join("")}
      <line x1="${px(0)}" y1="${py(0)}" x2="${px(0.17)}" y2="${py(0.17*k)}" stroke="#0e8a8a" stroke-width="2.5"/>
      ${d.map(p=>`<circle cx="${px(p[0])}" cy="${py(p[1])}" r="4.5" fill="#c2410c"/>`).join("")}
      <text x="${W-10}" y="${H-30}" font-size="12" text-anchor="end">t² (s²)</text><text x="40" y="18" font-size="12">2Δx (m)</text>
    </svg><p><b>الميل = g ≈ ${fx(k,2)} m/s²</b></p></div>`;
    L.result(`ميل الخط = g ≈ ${fx(k,2)} m/s²`);
  }

  /* 3) الريشة والعملة — السقوط الحر */
  EXP.push({
    id:"fall", unit:"phys", lesson:"p32", page:65, span:150,
    title:"الريشة والعملة في أنبوب مُفرَّغ",
    aim:"مقارنة سقوط ريشة وعملة معدنية في الهواء ثم بعد تفريغ الأنبوبة من الهواء.",
    thumb:"assets/lab/thumb-fall.jpg",
    tools:[{n:"أنبوبة زجاجية بصمام", img:"vtube"},{n:"مضخة تفريغ هواء", img:"pump"},{n:"ريشة", img:"feather"},{n:"عملة معدنية", src:"assets/fall/coin.png"}],
    safety:"أمسك الأنبوبة الزجاجية بكلتا يديك عند قلبها، ولا تفتح الصمام فجأة بعد التفريغ.",
    objects:[
      {id:"tube", img:"vtube-long", x:40, y:91, h:60, z:3, origin:"50% 50%", tag:"أنبوبة مفتوحة"},
      {id:"coin", key:"coin", src:"assets/fall/coin.png", x:60, y:93, h:2.5, z:6, tag:"عملة"},
      {id:"feather", img:"feather", x:69, y:93.5, h:5.8, z:6, tag:"ريشة"},
      {id:"pump", img:"pump", x:83, y:94, h:15, z:4, tag:"المضخة"}
    ],
    table:{cols:["الحالة","يصل أولاً","زمن العملة (s)","زمن الريشة (s)"], rows:[["في الهواء"],["بعد التفريغ"]]},
    setup(L){ L.flips=0; L.vac=false; L.inside=0; },
    steps:[
      {t:"اسحب العملة المعدنية والريشة وضعهما داخل الأنبوبة.", list:"ضع الريشة والعملة في طرف الأنبوبة.", drag:{from: L=>["coin","feather"].filter(k=>!L.objs[k].parent), to:"tube"},
        run: async (L,v)=>{ await insert(L, v.from); L.inside++; if(L.inside<2) return 0; }},
      {t:"اضغط على صمام الأنبوبة لإغلاقها بإحكام.", list:"أغلق الأنبوبة بإحكام.", click:"tube",
        run: async L=>{ L.tag("tube","مغلقة · بها هواء","ok"); }},
      {t:"اضغط على الأنبوبة لقلبها رأسياً، وراقب أيهما يصل أولاً.", list:"اقلب الأنبوبة رأسياً وراقب الريشة والعملة.", click:"tube",
        run: async L=>{ const r = await flipFall(L); L.row(0,[null, r.first, fx(r.tc,2), fx(r.tf,2)]); }},
      {t:"اضغط على المضخة لتوصيلها بالصمام وتفريغ الأنبوبة من الهواء.", list:"فرّغ الأنبوبة من الهواء بالمضخة.", click:"pump",
        run: async L=>{
          await L.to("pump",{x:58},600);
          const tb=L.topOf("tube"), p=L.objs.pump, ps=L.size("pump");
          const top = L.objs.tube.r%360===0 ? tb.y+1.5 : L.objs.tube.y-1.5;
          L.wire("hose",[[p.x+ps.wp*0.42, p.y-ps.hp*0.38],[40.8, top]],"#1d1d1d",6);
          await L.tween(2200, k=>{ L.tag("tube",`الضغط: ${Math.round(101-100*k)} kPa`, "warn"); });
          L.vac=true; L.wire("hose",null); L.tag("tube","مُفرَّغة · الصمام مغلق","ok");
          await L.to("pump",{x:83},600);
        }},
      {t:"اقلب الأنبوبة مرة أخرى وراقب الريشة والعملة.", list:"اقلب الأنبوبة مرة أخرى وراقب ما يحدث.", click:"tube",
        run: async L=>{ const r = await flipFall(L); L.row(1,[null, r.first, fx(r.tc,2), fx(r.tf,2)]); }}
    ],
    question:{q:"ماذا تستنتج من وصول الريشة والعملة معاً بعد التفريغ؟",
      opts:["في غياب مقاومة الهواء تسقط الأجسام بالتسارع نفسه مهما اختلفت كتلها","الأجسام الثقيلة تسقط أسرع دائماً","الريشة أثقل من العملة في الفراغ","الجاذبية تنعدم داخل الأنبوب المفرّغ"], a:0,
      why:"مقاومة الهواء هي التي أبطأت الريشة؛ وفي الفراغ يتسارع الجسمان بـ g = 9.8 m/s²."}
  });
  async function insert(L, id){
    const o=L.objs[id]; L.tag(id,"");
    const tube=L.objs.tube;
    o.el.remove(); delete L.objs[id];
    const inner = id==="coin" ? {x:36, y:89.5, h:2.5, r:0} : {x:64, y:89.8, h:5.8, r:78, origin:"50% 50%"};
    const rec = L.add(Object.assign({id, img:o.img, key:o.key, src:o.src, parent:"tube", z:2}, inner));
    rec.el.style.opacity=0; await L.wait(30); await L.to(id,{o:1},300);
    if(L.inside===1) L.tag("tube","بها ريشة وعملة");
  }
  async function flipFall(L){
    const tube=L.objs.tube, from=tube.r, to=from+180;
    await L.to("tube",{r:to},900);
    L.flips++;
    const up = (L.flips%2===1);                        // بعد القلب الفردي يكون الطرف السفلي الداخلي في الأعلى
    const Lm=0.48, slow=4;
    const tc=Math.sqrt(2*Lm/9.8), vt=0.55;
    const tf = L.vac ? tc : (Lm/vt + vt/9.8*0.7);
    const T = Math.max(tc,tf);
    const yStart = up?89.5:12, yEnd = up?12:89.5;
    const coin=L.objs.coin, fe=L.objs.feather;
    const cS=coin.y, fS=fe.y;
    await L.tween(T*1000*slow, p=>{
      const t=p*T;
      const sc=Math.min(1, (0.5*9.8*t*t)/Lm);
      let sf;
      if(L.vac) sf=sc; else { const tt=Math.min(t,tf); sf=Math.min(1, tt/tf * (0.8+0.2*tt/tf)); }
      const cy = up ? 89.5 - sc*(89.5-12-4) : 12+4 + sc*(89.5-12-4);
      const fy = up ? 89.8 - sf*(89.8-12-9.5) : 12+9.5 + sf*(89.8-12-9.5);
      L.set("coin",{y: up? Math.max(cy,12+4.2): cy});
      L.set("feather",{y:fy, x: 64 + (L.vac||sf>=1?0:Math.sin(t*9)*10), r: 78 + (L.vac||sf>=1?0:Math.sin(t*7)*14)});
    });
    const first = L.vac ? "يصلان معاً" : "العملة";
    L.result(L.vac ? "بعد التفريغ: الريشة والعملة تصلان معاً (عرض بطيء ×4)" : "في الهواء: العملة تصل أولاً ثم الريشة (عرض بطيء ×4)");
    return {first, tc, tf};
  }

  /* 4) القياس بالأدوات — الكميات الفيزيائية الأساسية */
  EXP.push({
    id:"measure", unit:"phys", lesson:"p21", page:32, span:120,
    title:"قياس الطول والكتلة والزمن",
    aim:"استخدام المسطرة والميزان الرقمي وساعة الإيقاف لقياس ثلاث كميات أساسية، وتحويل القراءات إلى وحدات النظام الدولي SI.",
    thumb:"assets/lab/thumb-measure.jpg",
    tools:[{n:"مسطرة 30 cm", img:"ruler-30"},{n:"ميزان رقمي", img:"balance"},{n:"ساعة إيقاف", img:"stopwatch"},
      {n:"قلم رصاص", img:"pencil-long"},{n:"مكعب ألومنيوم 3 cm", img:"cube"},{n:"بندول بسيط", img:"pendulum"}],
    safety:"ضع الأجسام على كفة الميزان برفق ولا تتجاوز حمولته، وأبعد البندول عن حافة الطاولة.",
    objects:[
      {id:"ruler", img:"ruler-30", x:30, y:92, h:3.5, z:2},
      {id:"pencil", img:"pencil-long", x:26, y:80, h:1.04, z:5, tag:"قلم رصاص"},
      {id:"balance", img:"balance", x:58, y:95, h:15.9, z:3},
      {id:"cube", img:"cube", x:44, y:93.5, h:3.4, z:6, tag:"مكعب"},
      {id:"pend", img:"pend-stand", x:86, y:95, h:30, z:3},
      {id:"bob", img:"pend-bob", parent:"pend", x:16.5, y:81, h:17, z:2, origin:"50% 0%"},
      {id:"watch", img:"stopwatch", x:72.5, y:96, h:8.4, z:6}
    ],
    table:{cols:["الكمية","أداة القياس","القراءة","بوحدة SI","النوع"], rows:[["الطول"],["الكتلة"],["الزمن الدوري"]]},
    setup(L){ L.lcd("balance",[9,55,39,75],"0.0 g",1.25); },
    steps:[
      {t:"اسحب القلم وضعه على المسطرة بحيث يبدأ رأسه عند الصفر.", list:"قِس طول القلم بالمسطرة.", drag:{from:"pencil", to:"ruler"},
        run: async L=>{
          L.tag("pencil","");
          const zero = 30 - L.size("ruler").wp/2 + L.cmx(1);
          await L.to("pencil",{x: zero + L.cmx(17.4)/2, y: 92 - L.size("ruler").hp + 0.2, z:5},500);
          L.tag("pencil","الطول = 17.4 cm","ok");
          L.row(0,[null,"المسطرة","17.4 cm","0.174 m","أساسية"]);
        }},
      {t:"اسحب المكعب وضعه على كفة الميزان الرقمي.", list:"قِس كتلة المكعب بالميزان.", drag:{from:"cube", to:"balance"},
        run: async L=>{
          L.tag("cube","");
          const b=L.topOf("balance");
          await L.to("cube",{x: b.x + b.w*0.06, y: b.y + b.h*0.24, z:6},500);
          await L.tween(700,p=>L.lcd("balance",[9,55,39,75],fx(72.9*Math.min(1,p*1.08),1)+" g",1.25));
          L.lcd("balance",[9,55,39,75],"72.9 g",1.25);
          L.row(1,[null,"الميزان الرقمي","72.9 g","0.0729 kg","أساسية"]);
        }},
      {t:"اضغط على البندول لإزاحته وتركه، وتبدأ ساعة الإيقاف بعدّ 10 ذبذبات.", list:"قِس زمن 10 ذبذبات للبندول بساعة الإيقاف.", click:["pend","watch"],
        run: async L=>{
          const T=0.737, n=10, fast=3;
          await L.to("bob",{r:14},400);
          await L.tween(n*T*1000/fast, p=>{ const t=p*n*T; L.set("bob",{r:14*Math.cos(2*Math.PI*t/T)});
            L.tag("watch",`${fx(t,2)} s · ${Math.floor(t/T)} ذبذبات`); });
          L.set("bob",{r:14}); await L.to("bob",{r:0},500);
          L.tag("watch",`${fx(n*T,2)} s لـ 10 ذبذبات`,"ok");
          L.row(2,[null,"ساعة الإيقاف",`${fx(n*T,2)} s ÷ 10`,`T = ${fx(T,3)} s`,"أساسية"]);
          L.result("الطول m والكتلة kg والزمن s من الكميات الأساسية في النظام الدولي (عرض الزمن مُسرَّع ×3)");
        }}
    ],
    question:{q:"قسنا الطول والكتلة والزمن مباشرة بأدوات القياس. أيّ الكميات التالية كمية مشتقة؟",
      opts:["السرعة (m/s)","الطول (m)","الكتلة (kg)","الزمن (s)"], a:0,
      why:"السرعة تُشتق من الطول والزمن: v = Δx / Δt."}
  });

  /* 5) الرغوة — علم الكيمياء (نشاط) */
  const CYL=[22,78,88.5,13];      // داخل المخبار: يسار، يمين، قاع (0 mL)، 50 mL
  const BK=[12,88,92,20];         // داخل الكأس: 0 → 150 mL
  EXP.push({
    id:"foam", unit:"chem1", lesson:"c11", page:90, span:120,
    title:"تفكّك فوق أكسيد الهيدروجين بالخميرة",
    aim:"ملاحظة علامات التغيّر الكيميائي عند إضافة محلول الخميرة إلى فوق أكسيد الهيدروجين وسائل الغسيل.",
    thumb:"assets/lab/thumb-foam.jpg",
    tools:[{n:"قفازات", img:"gloves"},{n:"نظارات واقية", img:"goggles"},{n:"مخبار مدرّج 50 mL", img:"cylinder"},{n:"فوق أكسيد الهيدروجين H₂O₂ (3%)", img:"h2o2"},
      {n:"سائل غسيل الصحون", img:"soap"},{n:"ملوّن طعام", img:"colors"},{n:"خميرة 10 g", img:"yeast"},{n:"ماء مقطر", img:"washbottle"},{n:"كأس زجاجية", img:"beaker"}],
    safety:"ارتدِ القفازات والنظارات الواقية؛ فوق أكسيد الهيدروجين مادة مهيّجة للجلد والعين. ضع المخبار في حوض أو صينية لأن الرغوة تفيض، ولا تلمسها بيدك.",
    objects:[
      {id:"gloves", img:"gloves", x:7, y:97, h:12, z:7},
      {id:"goggles", img:"goggles", x:9, y:84, h:7, z:6},
      {id:"h2o2", img:"h2o2", x:22, y:92, h:15, z:4, tag:"H₂O₂"},
      {id:"soap", img:"soap", x:31, y:92, h:14, z:4, tag:"سائل غسيل"},
      {id:"cyl", img:"cylinder", x:46, y:93, h:25, z:3},
      {id:"foam", img:"foam-full", x:47.15, y:93, h:29.4, z:3, hidden:true},
      {id:"colors", img:"colors", x:60, y:93, h:7, z:4, tag:"ملوّن"},
      {id:"yeast", img:"yeast", x:70, y:95, h:8, z:5, tag:"خميرة"},
      {id:"beaker", img:"beaker", x:81, y:93, h:9.5, z:4},
      {id:"wash", img:"washbottle", x:92, y:92, h:16, z:4, tag:"ماء مقطر"}
    ],
    table:{cols:["المشاهدة","ما لاحظته"], rows:[["حجم المخلوط قبل الخميرة"],["لون المخلوط"],["بعد إضافة الخميرة"],["انطلاق غاز"],["حرارة المخبار"],["نوع التغيّر"]]},
    setup(L){},
    steps:[
      {t:"قبل البدء: اضغط على القفازات والنظارات لارتدائها.", list:"ارتدِ القفازات والنظارات الواقية.", click:["gloves","goggles"], all:true,
        each:(L,id)=>{ L.to(id,{y:L.objs[id].y-6, o:0},500); },
        run: async L=>{ L.result("✓ تم ارتداء أدوات الوقاية"); }},
      {t:"اضغط على عبوة فوق أكسيد الهيدروجين لسكب 10 mL منها في المخبار المدرّج.", list:"اسكب 10 mL من H₂O₂ في المخبار المدرّج 50 mL.", click:"h2o2",
        run: async L=>{ L.tag("h2o2",""); await pour(L,"h2o2","cyl",{side:-1, during: async()=>{ const T=L.topOf("cyl"); const s=stream(L,T.x-0.3,T.y-0.5,T.y+T.h*0.85,"rgba(225,240,255,.75)"); await L.liquid("cyl",CYL,10/50,"rgba(205,228,245,.55)",900); s(); }}); L.tag("h2o2","H₂O₂"); L.result("10 mL"); }},
      {t:"اضغط على سائل الغسيل لإضافة 10 mL منه إلى المخبار.", list:"أضف 10 mL من سائل غسيل الصحون.", click:"soap",
        run: async L=>{ L.tag("soap",""); await pour(L,"soap","cyl",{side:-1, angle:115, during: async()=>{ const T=L.topOf("cyl"); const s=stream(L,T.x-0.3,T.y-0.5,T.y+T.h*0.75,"rgba(255,220,60,.85)"); await L.liquid("cyl",CYL,20/50,"rgba(245,214,90,.6)",900); s(); }}); L.tag("soap","سائل غسيل"); L.row(0,[null,"20 mL"]); L.result("20 mL"); }},
      {t:"اضغط على عبوات الملوّن لإضافة 10 قطرات على جدار المخبار.", list:"ضع 10 قطرات من ملوّن الطعام على جدار المخبار.", click:"colors",
        run: async L=>{ L.tag("colors",""); const c=L.objs.colors, h={x:c.x,y:c.y};
          const T=L.topOf("cyl"); await L.to("colors",{x:T.x+4, y:T.y-1, z:30},600);
          for(let i=0;i<10;i++){ drop(L, T.x+0.9, T.y+0.5, T.y+T.h*0.55); await L.wait(140); }
          L.liquid("cyl",CYL,20/50,"rgba(236,96,150,.62)",900);
          await L.to("colors",h,600); L.tag("colors","ملوّن"); L.row(1,[null,"وردي"]); }},
      {t:"اضغط على المخبار لتحريكه بحركة دائرية لطيفة دون رجّ قوي.", list:"حرّك المخبار بحركة دائرية لامتزاج الخليط.", click:"cyl",
        run: async L=>{ L.objs.cyl.origin="50% 100%"; for(let i=0;i<3;i++){ await L.to("cyl",{r:4},180); await L.to("cyl",{r:-4},180); } await L.to("cyl",{r:0},160); }},
      {t:"حضّر محلول الخميرة: اسحب وعاء الخميرة إلى الكأس الزجاجية.", list:"حضّر محلولاً مركّزاً: 10 g خميرة + 10 mL ماء.", drag:{from:"yeast", to:"beaker"},
        run: async L=>{ L.tag("yeast","");
          await pour(L,"yeast","beaker",{side:-1, angle:70});
          await L.liquid("beaker",BK,8/150,"rgba(205,170,110,.9)",500);
          L.tag("yeast","");
          await pour(L,"wash","beaker",{side:1, angle:60, during: async()=>{ const T=L.topOf("beaker"); const s=stream(L,T.x+1,T.y-1,T.y+T.h*0.8,"rgba(225,240,255,.8)"); await L.liquid("beaker",BK,18/150,"rgba(190,150,90,.85)",900); s(); }});
          L.result("محلول خميرة مركّز"); }},
      {t:"أضف محلول الخميرة إلى المخبار دفعة واحدة: اضغط على الكأس وراقب ماذا يحدث.", list:"أضف 10 mL من محلول الخميرة دفعة واحدة وراقب ما يحدث.", click:"beaker",
        run: async L=>{
          await pour(L,"beaker","cyl",{side:1, angle:120, during: async()=>{ const T=L.topOf("cyl"); const s=stream(L,T.x+0.6,T.y-0.5,T.y+T.h*0.6,"rgba(200,160,100,.9)"); L.liquid("beaker",BK,0,null,800); await L.liquid("cyl",CYL,30/50,"rgba(236,96,150,.62)",800); s();
            const f=L.objs.foam; f.hidden=false; L.place("foam"); f.el.classList.add("grow");
            L.objs.cyl.el.style.opacity=0; L.liquid("cyl",CYL,0,null,0); }});
          await L.wait(2600);
          L.row(2,[null,"رغوة كثيفة ترتفع بسرعة وتفيض من المخبار"]);
          L.row(3,[null,"فقاعات غاز الأكسجين O₂"]);
          L.row(4,[null,"يصبح المخبار دافئاً"]);
          L.row(5,[null,"<b>تغيّر كيميائي</b>"]);
          L.result("2H₂O₂ → 2H₂O + O₂↑  (الخميرة عامل مساعد)");
        }}
    ],
    question:{q:"ما الدليل على حدوث تغيّر كيميائي في هذا النشاط؟",
      opts:["انطلاق غاز وتكوّن رغوة وارتفاع درجة الحرارة","تغيّر لون المخلوط بالملوّن فقط","زيادة حجم المخبار","ذوبان سائل الغسيل في الماء"], a:0,
      why:"تفكّك H₂O₂ إلى ماء وغاز أكسجين بمساعدة الخميرة؛ والغاز يحبس سائل الغسيل في فقاعات."}
  });
  function drop(L, x, y1, y2){
    const d=document.createElement("i"); d.className="droplet"; d.style.left=x+"%"; d.style.top=y1+"%";
    L.stage.querySelector(".lab-layer").appendChild(d);
    requestAnimationFrame(()=>{ d.style.transform=`translateY(${(y2-y1)/100*L.stage.clientHeight}px)`; d.style.opacity=".2"; });
    setTimeout(()=>d.remove(),650);
  }

  /* 6) تجربة رقاقة الذهب — تطور النماذج الذرية */
  const RU = {slit:[23.4,55.4], foil:[53.0,42.0], c:[54.4,47.2], rx:27.9, ry:34.6};
  EXP.push({
    id:"gold", unit:"chem1", lesson:"c12", page:94, span:120, bg:"assets/lab/rutherford-bench.jpg", canvas:true,
    title:"تجربة رقاقة الذهب (رذرفورد)",
    aim:"توجيه جسيمات ألفا نحو رقاقة ذهب رقيقة وعدّ الومضات على الشاشة عند زوايا مختلفة، لاستنتاج تركيب الذرة.",
    thumb:"assets/lab/thumb-gold.jpg",
    tools:[{n:"مصدر جسيمات ألفا داخل قالب رصاص", src:"assets/lab/tool-source.jpg"},{n:"رقاقة ذهب رقيقة جداً", src:"assets/lab/tool-foil.jpg"},
      {n:"شاشة مطلية بكبريتيد الخارصين ZnS", src:"assets/lab/tool-screen.jpg"},{n:"مجهر لعدّ الومضات", src:"assets/lab/tool-scope.jpg"}],
    safety:"تُجرى هذه التجربة التاريخية افتراضياً فقط؛ مصادر جسيمات ألفا مشعّة ولا تُستخدم في مختبر المدرسة.",
    objects:[],
    table:{cols:["زاوية الانحراف","عدد الومضات من 10000 جسيم","التفسير"], rows:[["0° – 10°"],["≈ 30°"],["≈ 90°"],["> 150°"]]},
    setup(L){
      L.counts={0:9952, 30:38, 90:8, 150:2};
      L.done=[];
      L.add({id:"src", key:"hit", src:"assets/lab/hit.png", x:20.5, y:68, h:20, z:2, tag:"مصدر ألفا"});
      L.add({id:"foilz", key:"hit", src:"assets/lab/hit.png", x:53, y:58, h:23, z:2, tag:"رقاقة الذهب"});
      L.objs.src.el.classList.add("ghost"); L.objs.foilz.el.classList.add("ghost");
      fxFit(L);
    },
    onResize(L){ fxFit(L); },
    steps:[
      {t:"اضغط على مصدر جسيمات ألفا لإطلاقها نحو رقاقة الذهب، وراقب الومضات على الشاشة.", list:"أطلق جسيمات ألفا نحو رقاقة الذهب وراقب الشاشة.", click:"src",
        run: async L=>{ await shoot(L, 6000); L.result("معظم الجسيمات نفذت مستقيمة، وقليل منها انحرف، ونادر جداً ارتدّ"); }},
      {t:"اختر زاوية لتوجيه المجهر إليها وعدّ الومضات.", list:"حرّك المجهر حول الشاشة وعدّ الومضات عند كل زاوية.",
        choices: L=>[0,30,90,150].filter(a=>!L.done.includes(a)).map(a=>({label:a===0?"0°":a===150?"> 150°":"≈ "+a+"°", value:a})),
        run: async (L,a)=>{
          L.done.push(a); await aim(L,a);
          const why = {0:"معظم الذرة فراغ",30:"اقتراب من شحنة موجبة",90:"اقتراب أكبر من النواة",150:"اصطدام بنواة صغيرة كثيفة موجبة"}[a];
          L.row([0,30,90,150].indexOf(a),[null, String(L.counts[a]), why]);
          if(L.done.length<4) return 1;
        }}
    ],
    question:{q:"ارتدّ عدد قليل جداً من جسيمات ألفا إلى الخلف. ماذا تستنتج؟",
      opts:["في مركز الذرة نواة صغيرة جداً كثيفة موجبة الشحنة","الذرة كرة مصمتة متجانسة الشحنة","الإلكترونات أثقل من جسيمات ألفا","رقاقة الذهب لا تحتوي على ذرات"], a:0,
      why:"لذلك اقترح رذرفورد النموذج النووي: نواة موجبة صغيرة تتركّز فيها الكتلة، والإلكترونات حولها في فراغ واسع."}
  });
  function fxFit(L){
    const cv=$("#labFx"); if(!cv) return; const r=L.stage.getBoundingClientRect(), d=Math.min(2,devicePixelRatio||1);
    cv.width=r.width*d; cv.height=r.height*d; L.fxd=d; L.fx=cv.getContext("2d"); L.fx.setTransform(d,0,0,d,0,0); L.fw=r.width; L.fh=r.height;
  }
  function ringPoint(L, theta){
    const W=L.fw, Hh=L.fh;
    const sx=RU.slit[0]/100*W, sy=RU.slit[1]/100*Hh, fxp=RU.foil[0]/100*W, fyp=RU.foil[1]/100*Hh;
    const base=Math.atan2(fyp-sy, fxp-sx), ph=base+theta;
    const cx=RU.c[0]/100*W, cy=RU.c[1]/100*Hh, rx=RU.rx/100*W, ry=RU.ry/100*Hh;
    const dx=Math.cos(ph), dy=Math.sin(ph), ox=fxp-cx, oy=fyp-cy;
    const A=dx*dx/(rx*rx)+dy*dy/(ry*ry), B=2*(ox*dx/(rx*rx)+oy*dy/(ry*ry)), C=ox*ox/(rx*rx)+oy*oy/(ry*ry)-1;
    const t=(-B+Math.sqrt(B*B-4*A*C))/(2*A);
    return [fxp+dx*t, fyp+dy*t];
  }
  function shoot(L, ms){
    const N=220, parts=[];
    for(let i=0;i<N;i++){
      const u=Math.random(); let th;
      if(i===N-7) th=Math.PI*0.88; else if(u<0.9) th=rnd(-0.06,0.06); else if(u<0.97) th=rnd(0.2,0.6)*(Math.random()<.5?-1:1); else th=rnd(0.9,1.6)*(Math.random()<.5?-1:1);
      parts.push({t0:Math.random()*(ms-1400), th, flash:0});
    }
    const flashes=[];
    return L.tween(ms, p=>{
      const now=p*ms, c=L.fx, W=L.fw, Hh=L.fh; if(!c) return;
      c.clearRect(0,0,W,Hh);
      const sx=RU.slit[0]/100*W, sy=RU.slit[1]/100*Hh, fxp=RU.foil[0]/100*W, fyp=RU.foil[1]/100*Hh;
      c.globalCompositeOperation="lighter";
      parts.forEach(q=>{
        const k=(now-q.t0)/1200; if(k<0||k>1) { if(k>1 && !q.flash){ q.flash=1; flashes.push({pt:ringPoint(L,q.th), t:now}); } return; }
        let x,y; if(k<0.45){ const m=k/0.45; x=sx+(fxp-sx)*m; y=sy+(fyp-sy)*m; }
        else { const m=(k-0.45)/0.55, e=ringPoint(L,q.th); x=fxp+(e[0]-fxp)*m; y=fyp+(e[1]-fyp)*m; }
        const g=c.createRadialGradient(x,y,0,x,y,5); g.addColorStop(0,"rgba(255,190,120,.95)"); g.addColorStop(1,"rgba(255,120,40,0)");
        c.fillStyle=g; c.beginPath(); c.arc(x,y,5,0,6.283); c.fill();
      });
      flashes.forEach(f=>{
        const age=(now-f.t)/700; if(age>1) return;
        const r=3+7*(1-age), g=c.createRadialGradient(f.pt[0],f.pt[1],0,f.pt[0],f.pt[1],r*2);
        g.addColorStop(0,`rgba(190,255,200,${1-age})`); g.addColorStop(1,"rgba(120,255,160,0)");
        c.fillStyle=g; c.beginPath(); c.arc(f.pt[0],f.pt[1],r*2,0,6.283); c.fill();
      });
      c.globalCompositeOperation="source-over";
    });
  }
  async function aim(L, a){
    const th = a===0?0 : a===150? Math.PI*0.86 : a*Math.PI/180;
    await L.tween(1600, p=>{
      const c=L.fx; if(!c) return; c.clearRect(0,0,L.fw,L.fh);
      const pt=ringPoint(L,th);
      c.strokeStyle="rgba(255,226,120,.95)"; c.lineWidth=2.5; c.setLineDash([6,5]);
      const fxp=RU.foil[0]/100*L.fw, fyp=RU.foil[1]/100*L.fh;
      c.beginPath(); c.moveTo(fxp,fyp); c.lineTo(pt[0],pt[1]); c.stroke(); c.setLineDash([]);
      c.beginPath(); c.arc(pt[0],pt[1],14,0,6.283); c.stroke();
      const n = a===0? 14 : a===30? 3 : 1;
      for(let i=0;i<n;i++){ const ph=(p*7+i/n)%1; if(ph<0.25){ const g=c.createRadialGradient(pt[0]+rnd(-6,6),pt[1]+rnd(-6,6),0,pt[0],pt[1],9); g.addColorStop(0,"rgba(190,255,200,.95)"); g.addColorStop(1,"rgba(120,255,160,0)"); c.fillStyle=g; c.beginPath(); c.arc(pt[0],pt[1],9,0,6.283); c.fill(); } }
    });
  }

  /* 7) ترتيب الكرات حسب الحجم — الميول الدورية (نصف القطر) */
  const BALLS=[{id:"basketball",n:"كرة السلة",d:24.0},{id:"football",n:"كرة القدم",d:22.0},{id:"tennis",n:"كرة التنس",d:6.7},{id:"golf",n:"كرة الجولف",d:4.3},{id:"pingpong",n:"كرة تنس الطاولة",d:4.0}];
  EXP.push({
    id:"radius", unit:"chem1", lesson:"c22", page:124, span:120,
    title:"قياس أقطار الكرات وترتيبها",
    aim:"قياس قطر كرات مختلفة بين قالبين خشبيين، وحساب نصف القطر، وترتيبها؛ تمهيداً لمفهوم نصف القطر الذري.",
    thumb:"assets/lab/thumb-radius.jpg",
    tools:[{n:"كرة السلة", img:"basketball"},{n:"كرة القدم", img:"football"},{n:"كرة التنس", img:"tennis"},{n:"كرة الجولف", img:"golf"},{n:"كرة تنس الطاولة", img:"pingpong"},{n:"قالبان خشبيان", img:"block"},{n:"مسطرة 30 cm", img:"ruler-30"}],
    safety:"ضع الكرات في منتصف الطاولة حتى لا تتدحرج وتسقط، وأمسك القالبين بثبات أثناء القراءة.",
    objects:[
      {id:"basketball", img:"basketball", x:12.5, y:80, h:24, z:3},
      {id:"football", img:"football", x:31, y:80, h:22, z:3},
      {id:"tennis", img:"tennis", x:44, y:80, h:6.7, z:3},
      {id:"golf", img:"golf", x:50.5, y:80, h:4.3, z:3},
      {id:"pingpong", img:"pingpong", x:56, y:80, h:4.0, z:3},
      {id:"ruler", img:"ruler-30", x:75, y:98, h:3.5, z:2, tag:""},
      {id:"blockL", img:"block", x:62.5-4.17, y:93, h:5.6, z:4},
      {id:"blockR", img:"block", x:90, y:93, h:5.6, z:4}
    ],
    table:{cols:["الكرة","القطر d (cm)","نصف القطر r (cm)"], rows:[[],[],[],[],[]]},
    setup(L){ L.measured=[]; L.order=[]; L.sorted=BALLS.slice().sort((a,b)=>b.d-a.d); },
    steps:[
      {t:"اسحب أي كرة إلى محطة القياس بين القالبين الخشبيين على المسطرة.", list:"قِس قطر كل كرة بين قالبين خشبيين على المسطرة.",
        drag:{from:L=>BALLS.map(b=>b.id).filter(id=>!L.measured.includes(id)), to:"ruler"},
        run: async (L,v)=>{
          const B=BALLS.find(b=>b.id===v.from), o=L.objs[B.id], home=o.home||(o.home={x:BALLS.indexOf(B)>=0?o.x:o.x,y:80});
          if(!o.home0) o.home0={x:[12.5,31,44,50.5,56][BALLS.indexOf(B)], y:80};
          const zero=62.5, top = 98 - L.size("ruler").hp + 0.25;
          await L.to(B.id,{x: zero + L.cmx(B.d)/2, y: top, z:5},500);
          await L.to("blockR",{x: zero + L.cmx(B.d) + L.cmx(5)},500);
          L.tag("ruler",`d = ${fx(B.d,1)} cm`,"ok");
          if(!L.measured.includes(B.id)){ L.row(L.measured.length,[B.n, fx(B.d,1), fx(B.d/2,2)]); L.measured.push(B.id); }
          await L.wait(900);
          await L.to("blockR",{x:90},400); L.tag("ruler","");
          await L.to(B.id,{x:o.home0.x, y:80, z:3},500);
          L.objs[B.id].el.classList.add("measured");
          if(L.measured.length<5) return 0;
        },
        t2:true},
      {t:"اضغط على الكرات بالترتيب من الأكبر نصف قطر إلى الأصغر.", list:"رتّب الكرات من الأكبر نصف قطر إلى الأصغر.",
        click:["basketball","football","tennis","golf","pingpong"], all:true,
        each:(L,id)=>{
          const want=L.sorted[L.order.length].id;
          if(id!==want){ const el=L.objs[id].el; el.classList.add("shake"); setTimeout(()=>el.classList.remove("shake"),500); L.note("ليست هذه. ابحث عن الكرة الأكبر بين الكرات المتبقية، ثم اضغط عليها."); return false; }
          const k=L.order.length; L.order.push(id);
          L.to(id,{x:[12.5,31,44,50.5,56][k], y:80},400); L.tag(id, String(k+1), "ok");
        },
        run: async L=>{ L.result("كرة السلة > كرة القدم > التنس > الجولف > تنس الطاولة"); }}
    ],
    question:{q:"كما تختلف الكرات في أحجامها تختلف الذرات في أنصاف أقطارها. في الدورة الواحدة من اليسار إلى اليمين، نصف القطر الذري:",
      opts:["يقل بزيادة العدد الذري","يزداد بزيادة العدد الذري","لا يتغيّر","يتضاعف في كل عنصر"], a:0,
      why:"تزداد شحنة النواة في الدورة نفسها فتجذب الإلكترونات أكثر نحو المركز، فيقل نصف القطر."}
  });

  /* 8) الكشف عن المركبات الأيونية — خواص المركبات الأيونية */
  EXP.push({
    id:"ionic", alias:["conduct"], unit:"chem2", lesson:"b13", page:158, span:130,
    title:"الكشف عن المركب الأيوني (التوصيل الكهربائي)",
    aim:"التمييز بين عينتين صلبتين A و B بالحالة الفيزيائية والذوبان في الماء والتوصيل الكهربائي لمحلوليهما.",
    thumb:"assets/lab/thumb-ionic.jpg",
    tools:[{n:"عينتان A و B", img:"salt"},{n:"كأسان زجاجيتان 150 mL", img:"beaker"},{n:"ميزان إلكتروني", img:"balance"},{n:"ماء مقطر", img:"washbottle"},
      {n:"ساق زجاجية", img:"rod-h"},{n:"دائرة: بطارية ومصباح", img:"battery"},{n:"قطبان من الكربون", img:"electrodes"},{n:"نظارات وقفازات", img:"goggles"}],
    safety:"ارتدِ النظارات الواقية والقفازات ومعطف المختبر، ولا تتذوّق أي مادة. افصل الدائرة قبل إخراج القطبين، واغسلهما بالماء المقطر بين العينتين.",
    objects:[
      {id:"wA", img:"salt", x:10, y:93, h:7.4, z:4, tag:"العينة A"},
      {id:"wB", img:"sugar", x:22, y:93, h:7.4, z:4, tag:"العينة B"},
      {id:"balance", img:"balance", x:38, y:96, h:15.9, z:3},
      {id:"bA", img:"beaker", x:56, y:94, h:9.5, z:5, tag:"كأس A"},
      {id:"bB", img:"beaker", x:68, y:94, h:9.5, z:5, tag:"كأس B"},
      {id:"wash", img:"washbottle", x:92, y:93, h:16, z:4, tag:"ماء مقطر"},
      {id:"rod", img:"rod-h", x:81, y:97, h:4.5, z:6, tag:"ساق زجاجية"},
      {id:"bat", img:"battery", x:60, y:78, h:8, z:2},
      {id:"bulb", img:"bulb-off", x:74, y:78.5, h:10, z:2},
      {id:"el", img:"electrodes", x:48, y:79, h:15, z:3, tag:"قطبا الكربون"}
    ],
    table:{cols:["العينة","الحالة الفيزيائية","الذوبان في الماء","التوصيل الكهربائي"], rows:[["ماء مقطر وحده","سائل","—"],["A"],["B"]]},
    setup(L){ L.lcd("balance",[9,55,39,75],"0.00 g",1.15); circuit(L); L.weighed=0; },
    steps:[
      {t:"افحص العينتين: اضغط على العينة A ثم العينة B لتسجيل حالتهما الفيزيائية.", list:"انظر إلى العينتين وحدّد الحالة الفيزيائية لكل منهما.", click:["wA","wB"], all:true,
        each:(L,id)=>{ if(id==="wA"){ L.tag("wA","A: صلبة · بلورات مكعبة","ok"); L.cell(1,1,"صلبة (بلورات)"); } else { L.tag("wB","B: صلبة · حبيبات","ok"); L.cell(2,1,"صلبة (حبيبات)"); } }},
      {t:"اسحب العينة A إلى الميزان لوزن 5 g منها.", list:"زن 5 g من كل عينة بالميزان الإلكتروني.", drag:{from:"wA", to:"balance"},
        run: async L=>weigh(L,"wA")},
      {t:"اسحب العينة B إلى الميزان لوزن 5 g منها.", hidden:true, drag:{from:"wB", to:"balance"},
        run: async L=>weigh(L,"wB")},
      {t:"اضغط على عبوة الماء المقطر لإضافة 100 mL إلى كل كأس.", list:"أضف 100 mL من الماء المقطر إلى كل كأس.", click:"wash",
        run: async L=>{ L.tag("wash","");
          for(const b of ["bA","bB"]){ await pour(L,"wash",b,{side:1, angle:65, during: async()=>{ const T=L.topOf(b); const s=stream(L,T.x+1.1,T.y-1,T.y+T.h*0.8,"rgba(225,240,255,.85)"); await L.liquid(b,BK,100/150,"rgba(200,225,245,.45)",900); s(); }}); }
          L.tag("wash","ماء مقطر"); }},
      {t:"اختبر الماء المقطر وحده أولاً: اسحب قطبي الكربون إلى الكأس A.", list:"اختبر توصيل الماء المقطر وحده (تجربة ضابطة).", drag:{from:"el", to:"bA"},
        run: async L=>{ await dip(L,"bA",false); L.cell(0,3,"لا يوصل — المصباح مطفأ"); L.result("الماء المقطر لا يوصل التيار تقريباً"); await L.wait(700); await lift(L); }},
      {t:"أضف العينتين: اضغط على العينة A ثم العينة B لإفراغ كل منهما في كأسها.", list:"ضع كل عينة في الكأس الخاصة بها.", click:["wA","wB"], all:true,
        each:(L,id)=>{ addSample(L,id); }},
      {t:"اضغط على الساق الزجاجية لتحريك المحلولين حتى تذوب العينتان.", list:"حرّك بالساق الزجاجية، وهل تذوب العينة في الماء؟", click:"rod",
        run: async L=>{ await L.wait(900); await stir(L,"bA"); await stir(L,"bB"); L.cell(1,2,"تذوب"); L.cell(2,2,"تذوب"); }},
      {t:"اغسل القطبين بالماء المقطر ثم اسحبهما إلى الكأس A.", list:"ضع قطبي الكربون في محلول A، هل يضيء المصباح؟", drag:{from:"el", to:"bA"},
        run: async L=>{ await dip(L,"bA",true); L.cell(1,3,"<b>يوصل — المصباح يضيء</b>"); L.result("محلول A يوصل التيار: يحتوي أيونات حرّة"); await L.wait(900); await lift(L); }},
      {t:"اغسل القطبين ثم اسحبهما إلى الكأس B.", list:"كرّر الخطوة مع محلول B.", drag:{from:"el", to:"bB"},
        run: async L=>{ await dip(L,"bB",false); L.cell(2,3,"لا يوصل — المصباح مطفأ"); L.result("محلول B لا يوصل: جزيئات بلا أيونات حرّة"); }}
    ],
    question:{q:"أيّ العينتين مركب أيوني؟",
      opts:["العينة A: صلبة، تذوب في الماء، ومحلولها يوصل التيار","العينة B: صلبة، تذوب، ومحلولها لا يوصل التيار","كلتا العينتين","الماء المقطر"], a:0,
      why:"المركب الأيوني صلب في الظروف العادية، ويذوب في الماء، ومحلوله يوصل التيار لوجود أيونات حرّة (مثل NaCl)."}
  });
  async function weigh(L,id){
    const o=L.objs[id], home={x:[10,22][id==="wA"?0:1], y:93};
    L.tag(id,"");
    const b=L.topOf("balance");
    await L.to(id,{x:b.x+b.w*0.06, y:b.y+b.h*0.27, z:6},500);
    await L.tween(800,p=>L.lcd("balance",[9,55,39,75],fx(5*Math.min(1,p*1.1),2)+" g",1.15));
    L.lcd("balance",[9,55,39,75],"5.00 g",1.15);
    await L.wait(600);
    await L.to(id,home,500); L.lcd("balance",[9,55,39,75],"0.00 g",1.15);
    L.tag(id, (id==="wA"?"A":"B")+" · 5.00 g","ok");
  }
  async function addSample(L,id){
    const b = id==="wA"?"bA":"bB";
    L.tag(id,"");
    await pour(L,id,b,{side:-1, angle:75});
    const heap = L.add({id:"heap"+b, img:"heap", parent:b, x:50, y:91, h:1.25, z:1});
    L.tag(id, id==="wA"?"A":"B");
  }
  async function stir(L,b){
    const r=L.objs.rod, home={x:r.x,y:r.y,r:r.r}; const T=L.topOf(b);
    L.tag("rod","");
    await L.to("rod",{x:T.x, y:T.y+T.h*0.75, r:-70, z:6, origin:"50% 50%"},500);
    for(let i=0;i<4;i++){ await L.to("rod",{x:T.x-1.2},160); await L.to("rod",{x:T.x+1.2},160); }
    await L.to("heap"+b,{o:0},700);
    await L.to("rod",{x:home.x,y:home.y,r:0},500); L.tag("rod","ساق زجاجية");
  }
  function circuit(L){
    const bt=L.objs.bat, bs=L.size("bat"), bu=L.objs.bulb, us=L.size("bulb"), e=L.objs.el, es=L.size("el");
    const eTopL=[e.x-es.wp*0.18, e.y-es.hp*0.96], eTopR=[e.x+es.wp*0.18, e.y-es.hp*0.98];
    L.wire("c1",[[bt.x+bs.wp*0.45, bt.y-bs.hp*0.55], [bu.x-us.wp*0.2, bu.y-us.hp*0.12]],"#b3261e",3);
    L.wire("c2",[[bu.x+us.wp*0.2, bu.y-us.hp*0.12], eTopR],"#1b1b1b",3);
    L.wire("c3",[[bt.x+bs.wp*0.45, bt.y-bs.hp*0.45], eTopL],"#1b1b1b",3);
  }
  async function dip(L,b,lit){
    const T=L.topOf(b);
    const es=L.size("el");
    L.tag("el","");
    const prog = L.to("el",{x:T.x, y:T.y+T.h*0.9, z:4},700);
    await L.tween(720,()=>circuit(L)); await prog; circuit(L);
    if(lit){ L.swap("bulb","bulb-on"); L.objs.bulb.el.classList.add("glow"); } else { L.swap("bulb","bulb-off"); L.objs.bulb.el.classList.remove("glow"); }
    L.tag("bulb", lit?"يضيء":"مطفأ", lit?"ok":"");
  }
  async function lift(L){
    const prog=L.to("el",{x:48, y:79, z:3},700); await L.tween(720,()=>circuit(L)); await prog; circuit(L);
    L.swap("bulb","bulb-off"); L.objs.bulb.el.classList.remove("glow"); L.tag("bulb","");
  }

  return { mount, list: () => EXP.map(e=>({id:e.id, title:e.title, unit:e.unit, img:e.thumb, blurb:e.aim, page:e.page})), stop: stopAll };
})();
window.SCILabs = SCILabs;
