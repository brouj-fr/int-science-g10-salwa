/* الكيمياء — الوحدة الثانية: الروابط الكيميائية (الأيونية، التساهمية)
   دروس (1-1) (1-2) (1-3) (2-1) وتقويم الوحدة الثانية — بأسلوب السرد بالتمرير.
   JS/CSS خالص، يعمل دون اتصال عبر file://. مساحة الأسماء: SCIChem2 / c2-. */
(function(){
"use strict";
const A = "assets/lessons/chem2/";
const reduce = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
const clamp = (x,a,b)=>Math.min(b,Math.max(a,x));
const lerp = (a,b,t)=>a+(b-a)*t;
const ease = t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const seg = (p,a,b)=>clamp((p-a)/(b-a),0,1);
function shuffle(a){ const b=a.slice(); for(let i=b.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [b[i],b[j]]=[b[j],b[i]]; } return b; }
const $$ = (r,s)=>Array.from(r.querySelectorAll(s));

/* ---------- صيغ كيميائية: {{Na^+}} {{K2O}} {{=2,8,1}} ---------- */
function fm(s){
  return s.split(/(\^\d*[+\-−])/).map(tok=>{
    if(tok[0]==="^"){ const m=tok.match(/^\^(\d*)([+\-−])$/); return `<sup>${m[1]}${m[2]==="+"?"+":"−"}</sup>`; }
    return tok.replace(/([A-Za-z\)])(\d+)/g,"$1<sub>$2</sub>");
  }).join("");
}
function T(h){
  return h.replace(/\{\{=([^}]+)\}\}/g,(m,x)=>`<span class="ltr">${x}</span>`)
          .replace(/\{\{([^}]+)\}\}/g,(m,x)=>`<span class="ltr f">${fm(x)}</span>`);
}

/* ---------- رموز لويس (واجهة نظيفة: رمز + نقاط) ---------- */
function slotXY(side,k,wx){
  const P={t:[[-.09,-.47],[.09,-.47]], b:[[-.09,.47],[.09,.47]], r:[[wx,-.09],[wx,.09]], l:[[-wx,-.09],[-wx,.09]]};
  const S={t:[0,-.47], b:[0,.47], r:[wx,0], l:[-wx,0]};
  return k===1?[S[side]]:P[side];
}
function dotsOf(d,wx){ const o=[]; for(const s of "trbl"){ const n=d[s]||0; if(n) slotXY(s,n,wx).forEach(p=>o.push(p)); } return o; }
/* lw("Na",{r:1}) — عدد النقاط في كل جهة: t أعلى، r يمين، b أسفل، l يسار؛ ch شحنة بين أقواس */
function lw(sym,d,o){
  o=o||{}; const wx=sym.length>1?.6:.5;
  const dots=dotsOf(d||{},wx).map(p=>`<i class="d" style="--x:${p[0]};--y:${p[1]}"></i>`).join("");
  const ch=o.ch?`<sup class="chg">${o.ch}</sup>`:"";
  return `<span class="c2-atom${o.br?" br":""}${o.cls?" "+o.cls:""}" style="${o.fs?"font-size:"+o.fs+";":""}"><b class="sym">${sym}</b>${dots}${ch}</span>`;
}
const op = x=>`<b class="op">${x}</b>`;
const arrow = `<b class="op ar">→</b>`;
/* عمود: رمز + تسمية تحتها (مثل أرقام الترتيب في الكتاب) */
const cell = (h,lab,cls)=>`<span class="c2-cell${cls?" "+cls:""}">${h}${lab?`<small class="ltr">${lab}</small>`:""}</span>`;
const eqRow = (...p)=>`<div class="c2-eq">${p.join("")}</div>`;
const bond = n=>`<span class="c2-bond b${n}" aria-hidden="true">${"<i></i>".repeat(n)}</span>`;

/* ---------- لبنات الصفحة ---------- */
const co = (k,tag,h)=>`<div class="co co-${k} rv"><span class="tag">${tag}</span>${h}</div>`;
const fig = (src,alt,cap,cls)=>`<figure class="fig rv ${cls||""}"><img src="${A}${src}" alt="${alt}" loading="lazy" decoding="async">${cap?`<figcaption>${cap}</figcaption>`:""}</figure>`;
function hero(o){
  return `<section class="hero c2-hero" id="c2Hero"><img class="bg" src="${o.bg}" alt="" ${o.eager?"":'loading="lazy" '}decoding="async">
    <div class="in"><a class="back" href="#lessons?u=chem2">‹ الدروس</a>
    <div class="kick">${o.kick}</div>
    <h1>${o.h1}</h1>
    <p class="sub">${o.sub}</p>
    <div class="hero-row"><div class="glass learn"><h3>ماذا سأتعلم؟</h3><ul>${o.learn.map(x=>`<li>${x}</li>`).join("")}</ul></div>
      <div class="chips">${o.chips.map(c=>`<div class="glass chip"><span class="num"><b>${c[0]}</b><em>${c[1]||""}</em></span><span class="l">${c[2]}</span></div>`).join("")}</div></div>
    <button class="cta" type="button" data-go="c2Next">ابدأ الدرس ↓</button></div></section>`;
}
const band = (cls,inner,id)=>`<section class="band ${cls}"${id?` id="${id}"`:""}><div class="in">${inner}</div></section>`;
const hcards = (id,cards,hint)=>`<div class="hrow-wrap"><div class="hrow" id="${id}" tabindex="0" aria-label="بطاقات أفقية">${cards.join("")}</div>
  <div class="hnav"><button type="button" data-row="${id}" data-d="1" aria-label="السابق">›</button><span class="hint">${hint||""}</span><button type="button" data-row="${id}" data-d="-1" aria-label="التالي">‹</button></div></div>`;
const hcard = (h3,body,extra)=>`<article class="hcard c2-hcard">${extra||""}<div class="b"><h3>${h3}</h3>${body}</div></article>`;
const credit = (pg)=>`<p class="endnote">${pg} · <span class="c2-cred">إعداد: أ. بروج م. شعيب</span></p>`;

/* ---------- تعليقات توضيحية بخطوط إرشاد فوق صورة الكتاب ---------- */
/* items: {x,y: الهدف %، lx,ly: موضع التسمية/الرقم %، t: نص}. opts.chips: تسميات نصية على الشاشات العريضة، وإلا أرقام + مفتاح */
function annot(src,alt,cap,items,opts){
  opts=opts||{};
  const lines=items.map(i=>`<line x1="${i.lx}" y1="${i.ly}" x2="${i.x}" y2="${i.y}"/>`).join("");
  const dots=items.map(i=>`<span class="tgt" style="left:${i.x}%;top:${i.y}%"></span>`).join("");
  const labs=items.map((i,k)=>`<span class="lab" style="left:${i.lx}%;top:${i.ly}%"><b>${k+1}</b><em>${i.t}</em></span>`).join("");
  const leg=`<ol class="c2-leg">${items.map((i,k)=>`<li><b>${k+1}</b>${i.t}</li>`).join("")}</ol>`;
  return `<figure class="fig rv c2-annfig ${opts.chips?"chips ":""}${opts.cls||""}"><div class="c2-ann"><img src="${A}${src}" alt="${alt}" loading="lazy" decoding="async">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>${dots}${labs}</div>${leg}${cap?`<figcaption>${cap}</figcaption>`:""}</figure>`;
}

/* ---------- حالة التركيب ---------- */
let CUR = null;           // {off:[fn]} للتنظيف عند إعادة التحميل
const SCENES = [];        // مشاهد التمرير النشطة

/* ---------- المحرك: مسار ثابت (sticky) يقوده التمرير ---------- */
function trackScene(S, root, id, k, onP){
  const el = root.querySelector("#"+id); if(!el) return null;
  el.style.setProperty("--k", k);
  const sc = { el, k, p:-1, onP, top:0, len:1 };
  const bg = el.querySelector(".c2-sbg[data-bg]");
  if(bg){ const load=()=>{ bg.style.backgroundImage=`url("${bg.dataset.bg}")`; };
    if("IntersectionObserver" in window){ const io=new IntersectionObserver(es=>{ if(es.some(e=>e.isIntersecting)){ load(); io.disconnect(); } },{root:S.app,rootMargin:"120% 0px"}); io.observe(el); S.off.push(()=>io.disconnect()); } else load(); }
  sc.measure = ()=>{
    const ar = S.app.getBoundingClientRect(), r = el.getBoundingClientRect();
    sc.top = r.top - ar.top + S.app.scrollTop;
    sc.len = Math.max(1, el.offsetHeight - S.app.clientHeight);
  };
  sc.pAt = ()=>clamp((S.app.scrollTop - sc.top)/sc.len,0,1);
  sc.update = (force)=>{ const p=sc.pAt(); if(force || Math.abs(p-sc.p)>0.0004){ sc.p=p; onP(p); } };
  sc.scrollTo = (p)=>{ S.app.scrollTop = sc.top + p*sc.len; };
  /* أزرار التشغيل والمنزلق داخل الـHUD */
  const play = el.querySelector(".c2-play"), sl = el.querySelector(".c2-slider");
  let anim=0;
  const stop = ()=>{ if(anim){ cancelAnimationFrame(anim); anim=0; if(play) play.textContent="شغّل"; } };
  sc.stop = stop;
  if(sl) sl.addEventListener("input",()=>{ stop(); sc.scrollTo(+sl.value/1000); });
  if(play) play.addEventListener("click",()=>{
    if(anim){ stop(); return; }
    let p0 = sc.pAt(); if(p0>=.995 || p0<=0.001 || S.app.scrollTop<sc.top-S.app.clientHeight*.4 || S.app.scrollTop>sc.top+sc.len+S.app.clientHeight*.4){ p0=0; }
    // نجعل المشهد مرئياً أولاً
    if(S.app.scrollTop<sc.top-2 || S.app.scrollTop>sc.top+sc.len+2) sc.scrollTo(p0);
    if(reduce){ sc.scrollTo(1); return; }
    const D = 1100*sc.k*(1-p0)+600, t0=performance.now(); play.textContent="إيقاف";
    (function f(now){ const q=clamp((now-t0)/D,0,1); sc.scrollTo(lerp(p0,1,q)); if(q<1) anim=requestAnimationFrame(f); else stop(); })(t0);
  });
  ["wheel","touchstart","keydown"].forEach(ev=>S.app.addEventListener(ev,()=>{ if(anim) stop(); },{passive:true}));
  S.scenes.push(sc);
  return sc;
}


/* ================= بيانات العناصر (العدد الذري 1–20) ================= */
const EL = (()=>{
  const rows=[
   [1,"H","الهيدروجين",[1]],[2,"He","الهيليوم",[2]],[3,"Li","الليثيوم",[2,1]],[4,"Be","البريليوم",[2,2]],[5,"B","البورون",[2,3]],
   [6,"C","الكربون",[2,4]],[7,"N","النيتروجين",[2,5]],[8,"O","الأكسجين",[2,6]],[9,"F","الفلور",[2,7]],[10,"Ne","النيون",[2,8]],
   [11,"Na","الصوديوم",[2,8,1]],[12,"Mg","المغنيسيوم",[2,8,2]],[13,"Al","الألومنيوم",[2,8,3]],[14,"Si","السيليكون",[2,8,4]],[15,"P","الفوسفور",[2,8,5]],
   [16,"S","الكبريت",[2,8,6]],[17,"Cl","الكلور",[2,8,7]],[18,"Ar","الأرجون",[2,8,8]],[19,"K","البوتاسيوم",[2,8,8,1]],[20,"Ca","الكالسيوم",[2,8,8,2]]];
  const NOBLE={2:"He",10:"Ne",18:"Ar"};
  const METAL=new Set(["Li","Be","Na","Mg","Al","K","Ca"]);
  return rows.map(r=>{
    const [z,sym,ar,cfg]=r, v=cfg[cfg.length-1];
    const g = z===1?1: z===2?18: (cfg.length===2&&z<=4)||(cfg.length===3&&z<=12)||z>=19 ? v : v+10;
    const e={z,sym,ar,cfg,v,group:g,metal:METAL.has(sym)};
    // الميل إلى الاستقرار
    if(v===cfg[0]&&z===2 || z===10 || z===18){ e.t="none"; }
    else if(z===1){ e.t="duet"; }
    else if(e.metal || z===5){ e.t="lose"; e.n=(z===5?3:(g<=2?g:g-10)); }
    else if(z===6||z===14){ e.t="var"; }
    else { e.t="gain"; e.n=8-v; }
    if(e.t==="lose"){ const left=z-e.n; e.like=NOBLE[left]; e.after=cfg.slice(0,-1).join(",")||"2"; if(z===3||z===4||z===5) e.after="2"; e.ion=sym+"^"+(e.n>1?e.n:"")+"+"; }
    if(e.t==="gain"){ const to=z+e.n; e.like=NOBLE[to]; e.after=(cfg.slice(0,-1).concat([v+e.n])).join(","); e.ion=sym+"^"+(e.n>1?e.n:"")+"-"; }
    e.dots = lewisDots(e);
    return e;
  });
})();
function lewisDots(e){
  const v=e.v, z=e.z;
  if(z===2) return {r:2};
  const T={0:{},1:{r:1},2:{r:1,l:1},3:{t:1,r:1,l:1},4:{t:1,r:1,b:1,l:1},5:{t:2,r:1,b:1,l:1},6:{t:2,r:2,b:1,l:1},7:{t:2,r:2,b:2,l:1},8:{t:2,r:2,b:2,l:2}};
  return T[v]||{};
}
const elOf = s=>EL.find(e=>e.sym===s);
const cfgTxt = e=>e.cfg.join(",");
const CAT={tilt:"الكاتيون",an:"الأنيون"};

/* ================= مستكشف الذرات (لويس + التكافؤ + الميل) ================= */
function picker(host, opt){
  opt=opt||{};
  const list = opt.list ? opt.list.map(elOf) : EL;
  host.classList.add("c2-pick");
  host.innerHTML = `<div class="c2-ptbl" role="group" aria-label="اختر عنصراً">${list.map(e=>`<button type="button" data-z="${e.z}"><small>${e.z}</small><b>${e.sym}</b></button>`).join("")}</div>
    <div class="c2-pout glass">
      <div class="c2-pl"><div class="c2-pat" id=""></div><div class="c2-pname"></div></div>
      <ul class="c2-pf"></ul></div>`;
  const out=host.querySelector(".c2-pout"), at=host.querySelector(".c2-pat"), nm=host.querySelector(".c2-pname"), pf=host.querySelector(".c2-pf");
  function show(z, silent){
    const e=EL.find(x=>x.z===z); if(!e) return;
    $$(host,".c2-ptbl button").forEach(b=>b.classList.toggle("on",+b.dataset.z===z));
    at.innerHTML = lw(e.sym,e.dots,{fs:"clamp(96px,17vw,150px)"});
    if(!reduce && !silent){ at.classList.remove("pop"); void at.offsetWidth; at.classList.add("pop"); }
    nm.innerHTML = `<b>${e.ar}</b><span class="ltr">${e.sym}</span>`;
    let tend="", res="";
    if(e.t==="lose"){ tend=`يميل إلى <mark>فقد ${e.n===1?"إلكترون واحد":e.n===2?"إلكترونين":e.n+" إلكترونات"}</mark> ← أيون موجب (كاتيون) {{${e.ion}}}`; res=`ترتيبه بعد الفقد {{=${e.after}}} ${e.like?`يشبه الغاز النبيل {{${e.like}}}`:""}${e.z<=5?" (استثناء من قاعدة الثمانية: يستقر بإلكترونين كالهيليوم)":""}`; }
    else if(e.t==="gain"){ tend=`يميل إلى <mark>اكتساب ${e.n===1?"إلكترون واحد":e.n===2?"إلكترونين":e.n+" إلكترونات"}</mark> ← أيون سالب (أنيون) {{${e.ion}}}`; res=`ترتيبه بعد الاكتساب {{=${e.after}}} يشبه الغاز النبيل {{${e.like}}}`; }
    else if(e.t==="none"){ tend=`<mark>مستقر</mark>: مستوى التكافؤ ممتلئ، فلا يميل إلى فقد الإلكترونات أو اكتسابها أو مشاركتها.`; res=e.z===2?"يمتلئ مستواه بإلكترونين فقط.":"غاز نبيل في المجموعة 18."; }
    else if(e.t==="duet"){ tend=`يصل إلى الاستقرار بإلكترونين مثل {{He}} (قاعدة الثنائية)، فيشارك بإلكترونه.`; res="استثناء من قاعدة الثمانية."; }
    else { tend=`عناصر المجموعة 14 <mark>تكافؤها متغيّر</mark> وليس ثابتاً، لذا لا يُذكر لها تكافؤ واحد.`; res="تشارك بإلكتروناتها في الروابط التساهمية."; }
    pf.innerHTML = T(`<li><span>العدد الذري</span><b>{{=${e.z}}}</b></li>
      <li><span>الترتيب حسب مستويات الطاقة</span><b>{{=${cfgTxt(e)}}}</b></li>
      <li><span>المجموعة</span><b>{{=${e.group}}}</b></li>
      <li class="hl"><span>إلكترونات التكافؤ</span><b>{{=${e.v}}}</b></li>
      <li class="wide"><span>الميل إلى الاستقرار</span><div>${tend}</div></li>
      <li class="wide"><span>النتيجة</span><div>${res}</div></li>`);
    if(opt.onPick) opt.onPick(e);
  }
  host.addEventListener("click",ev=>{ const b=ev.target.closest(".c2-ptbl button"); if(b) show(+b.dataset.z); });
  show(opt.start||EL[opt.list?elOf(opt.list[0]).z-1:10].z, true);
  return {show};
}

/* ================= أدوات الأسئلة (عناوين الكتاب) ================= */
function btnsHTML(opts){ return opts.map((o,i)=>`<button type="button" data-i="${i}" class="ch">${o.h||T(o.t)}</button>`).join(""); }
/* اختيار من متعدد: opts [{t|h, ok}] تُبعثر تلقائياً */
function mcq(p, opts, why, onDone){
  const o=shuffle(opts);
  p.insertAdjacentHTML("beforeend",`<div class="choices c2-ch">${btnsHTML(o)}</div><div class="ans">${why?T(why):""}</div>`);
  const box=p.lastElementChild.previousElementSibling, ans=p.lastElementChild; let done=false;
  box.addEventListener("click",e=>{
    const b=e.target.closest("button"); if(!b||done) return; done=true;
    const ok=o[+b.dataset.i].ok; b.classList.add(ok?"ok":"bad");
    $$(box,"button").forEach(x=>{ if(o[+x.dataset.i].ok) x.classList.add("ok"); x.disabled=true; });
    if(why) ans.classList.add("show");
    if(onDone) onDone(ok);
  });
}
/* ✓ / ✗ */
function tfList(p, st){
  p.insertAdjacentHTML("beforeend",`<div class="tf">${st.map((x,i)=>`<div class="row" data-i="${i}"><span class="s">${i+1}. ${T(x.s)}</span><button type="button" data-v="1" aria-label="صحيحة">✓</button><button type="button" data-v="0" aria-label="غير صحيحة">✗</button></div><div class="ans" data-a="${i}"><strong>${x.ok?"صحيحة":"غير صحيحة"}:</strong> ${T(x.why)}</div>`).join("")}</div>`);
  $$(p,".tf .row").forEach(row=>{ const i=+row.dataset.i;
    row.addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b||row.dataset.done) return; row.dataset.done=1;
      const good=(b.dataset.v==="1")===st[i].ok; b.classList.add(good?"ok":"bad");
      if(!good) row.querySelector(`button[data-v="${st[i].ok?1:0}"]`).classList.add("ok");
      p.querySelector(`.ans[data-a="${i}"]`).classList.add("show"); }); });
}
/* اكتب المصطلح العلمي: كل عبارة ولها خيارات مبعثرة */
function termList(p, rows, bank){
  p.insertAdjacentHTML("beforeend",`<ol class="c2-terms">${rows.map((r,i)=>{
    let pool=r.opts? r.opts.slice() : shuffle(bank.filter(b=>b!==r.a)).slice(0,3).concat([r.a]); pool=shuffle(pool);
    return `<li data-i="${i}"><p>${T(r.s)}</p><div class="choices">${pool.map(x=>`<button type="button" data-t="${x}">${T(x)}</button>`).join("")}</div></li>`; }).join("")}</ol>`);
  $$(p,".c2-terms li").forEach(li=>{ const r=rows[+li.dataset.i]; li.addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b||li.dataset.done) return; li.dataset.done=1;
    const ok=b.dataset.t===r.a; b.classList.add(ok?"ok":"bad"); $$(li,"button").forEach(x=>{ if(x.dataset.t===r.a) x.classList.add("ok"); x.disabled=true; }); }); });
}
/* جدول يُكمَل: خلايا الإجابة تُكشف بالضغط */
function qtable(head,rows){
  return `<div class="c2-tbw"><table class="c2-tb"><thead><tr>${head.map(h=>`<th>${T(h)}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>{
    if(c&&typeof c==="object") return `<td class="q"><button type="button" class="c2-rvb" aria-label="اكشف الإجابة"><span class="m">؟</span><span class="a">${T(c.a)}</span></button></td>`;
    return `<td${i===0?' class="h"':""}>${T(c)}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>`;
}
/* إجابة تنكشف بزر */
const rvAns = (label,html)=>`<div class="c2-rv"><button type="button" class="c2-rvt">${label||"اكشف الإجابة"}</button><div class="c2-rvbody">${T(html)}</div></div>`;

function buildQA(host, items){
  items.forEach((it,k)=>{
    const d=document.createElement("div"); d.className="qa rv";
    d.innerHTML=`<button class="qa-h" type="button" aria-expanded="false"><span class="qa-tag">${it.tag}</span><span class="qa-q">${T(it.q)}</span><span class="qa-plus" aria-hidden="true">+</span></button><div class="qa-p"></div>`;
    const h=d.querySelector(".qa-h"), pnl=d.querySelector(".qa-p"); let built=false;
    h.addEventListener("click",()=>{ const open=!d.classList.contains("open"); d.classList.toggle("open",open); h.setAttribute("aria-expanded",open);
      if(open&&!built){ built=true; it.render(pnl); } });
    host.appendChild(d);
  });
}

/* ================= أحداث عامة داخل الصفحة ================= */
function wire(S, root){
  root.addEventListener("click",e=>{
    const go=e.target.closest("[data-go]"); if(go){ const t=root.querySelector("#"+go.dataset.go); if(t){ S.app.scrollTo({top:t.getBoundingClientRect().top-S.app.getBoundingClientRect().top+S.app.scrollTop, behavior:reduce?"auto":"smooth"}); } return; }
    const rv=e.target.closest(".c2-rvb"); if(rv){ rv.classList.toggle("open"); return; }
    const rt=e.target.closest(".c2-rvt"); if(rt){ rt.parentElement.classList.toggle("open"); rt.textContent=rt.parentElement.classList.contains("open")?"أخفِ الإجابة":"اكشف الإجابة"; return; }
    const rn=e.target.closest("[data-row]"); if(rn){ const row=root.querySelector("#"+rn.dataset.row); const w=row.firstElementChild.getBoundingClientRect().width+22; row.scrollBy({left:(+rn.dataset.d)*w,behavior:reduce?"auto":"smooth"}); }
  });
}
function observe(S, root){
  const rvs=$$(root,".rv");
  if("IntersectionObserver" in window){
    const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add("on"); io.unobserve(e.target); } }),{root:S.app,threshold:.1});
    rvs.forEach(n=>io.observe(n)); S.off.push(()=>io.disconnect());
  } else rvs.forEach(n=>n.classList.add("on"));
}

/* ================= HUD + أدوات المشاهد ================= */
const hudHTML = (id,h,steps)=>`<aside class="glass c2-hud" id="${id}H"><h3 class="c2-ht">${h}</h3><p class="c2-hp" aria-live="polite"></p>
  <div class="c2-steps">${(steps||[]).map(()=>"<i></i>").join("")}</div>
  <div class="c2-ctl"><button class="play c2-play" type="button">شغّل</button><input class="c2-slider" type="range" min="0" max="1000" value="0" aria-label="التقدّم"></div></aside>`;
function setHud(sc, title, txt, stepIdx){
  const h=sc.el.querySelector(".c2-ht"), p=sc.el.querySelector(".c2-hp");
  if(h.dataset.k!==title){ h.dataset.k=title; h.innerHTML=T(title); }
  if(p.dataset.k!==txt){ p.dataset.k=txt; p.innerHTML=T(txt); }
  $$(sc.el,".c2-steps i").forEach((i,k)=>i.classList.toggle("on",k<=stepIdx));
  const sl=sc.el.querySelector(".c2-slider"); if(sl && document.activeElement!==sl) sl.value=Math.round(sc.p*1000);
}

/* ====== نقاط لويس المتحركة: 8 مواضع تظهر تدريجياً (فردية ثم أزواج) ====== */
const ORD1=["r","l","t","b"], ORD2=["t","r","b","l"];
function lwAnimHTML(sym){ let h=`<b class="sym">${sym}</b>`; for(const s of "trbl") h+=`<i class="d" data-s="${s}" data-k="0"></i><i class="d" data-s="${s}" data-k="1"></i>`; return h; }
function setLwDots(el,n,sym,special){
  const wx=sym.length>1?.6:.5, cnt={t:0,r:0,b:0,l:0};
  if(special==="He"){ cnt.r=2; }
  else { ORD1.forEach((s,i)=>{ if(n>i) cnt[s]=1; }); ORD2.forEach((s,i)=>{ if(n>4+i) cnt[s]=2; }); }
  const last = special==="He" ? null : (n<=4? ORD1[n-1] : ORD2[n-5]);
  $$(el,".d").forEach(d=>{
    const s=d.dataset.s, k=+d.dataset.k, c=cnt[s];
    const vis = c>k; d.classList.toggle("off",!vis);
    let pos;
    if(c===1){ pos={t:[0,-.47],b:[0,.47],r:[wx,0],l:[-wx,0]}[s]; }
    else { const P={t:[[-.09,-.47],[.09,-.47]],b:[[-.09,.47],[.09,.47]],r:[[wx,-.09],[wx,.09]],l:[[-wx,-.09],[-wx,.09]]}[s]; pos=P[k]; }
    d.style.setProperty("--x",pos[0]); d.style.setProperty("--y",pos[1]);
    d.classList.toggle("new", vis && s===last && (c===1? k===0 : k===1));
  });
}

/* ======================================================================
   (1-1) الترتيب الإلكتروني — ص 144
   ====================================================================== */
function L11(){
  const strip = ["Li","Be","B","C","N","O","F","Ne"];
  const html = `
  ${hero({bg:"assets/art/bg-lab.jpg",eager:true,kick:"الدرس (1-1) · الكيمياء — الروابط الكيميائية",
    h1:`الترتيب <span class="acc">الإلكتروني</span>`,
    sub:"ما النقاط التي تحيط برموز العناصر؟ مرّر الصفحة لترى كيف تُرسم إلكترونات التكافؤ نقطةً نقطة.",
    learn:["مفهوم التكافؤ وإلكترونات التكافؤ","الترتيب النقطي (تمثيل لويس)","قاعدة الثمانية","الترتيب الإلكتروني للكاتيونات والأنيونات"],
    chips:[["8","e⁻","أقصى عدد إلكترونات في مستوى التكافؤ للغازات النبيلة (ما عدا He)"],["7","e⁻","إلكترونات تكافؤ الكلور {{Cl}} في المجموعة 17"]]})}

  <!-- 1) الصورة الافتتاحية -->
  <section class="band band-cream" id="c2Next"><div class="in cols">
    <div class="rv"><div class="kick">من الكتاب · ص 144</div>
      <h2 class="h2">ماذا تمثّل هذه <span class="acc">النقاط</span>؟</h2>
      <p class="lead">تأمّل الصورة الافتتاحية: تظهر <mark>نقاط حول رموز العناصر</mark> في الجدول الدوري.</p>
      <div class="co co-note"><span class="tag">فكّر</span><p>ماذا تمثّل هذه النقاط؟ وكيف نستطيع استنتاجها؟ ومن هو العالم الذي ابتكر هذه الطريقة؟ <strong>والسؤال الأهم: كيف ستفيدنا في دراستنا للروابط الكيميائية؟</strong></p></div>
      <div class="co co-act"><span class="tag">كيف سأتعلم؟</span><p>أتعرّف على مفهوم كلٍّ من التكافؤ وإلكترونات التكافؤ · أكتب الترتيب الإلكتروني النقطي (تمثيل لويس) · أطبّق قاعدة الثمانية.</p></div>
    </div>
    ${annot("dots_table.jpg","الجدول الدوري وحول رموز العناصر نقاط تمثّل إلكترونات التكافؤ","الصورة الافتتاحية (ص 144): الجدول الدوري ورموز العناصر محاطة بنقاط.",[
      {x:4,y:32.6,lx:27,ly:52,t:"المجموعة 1: نقطة واحدة"},
      {x:75,y:32.6,lx:50,ly:71,t:"المجموعة 14: أربع نقاط"},
      {x:96,y:32.6,lx:68,ly:88,t:"المجموعة 18: ثماني نقاط"},
      {x:96,y:23,lx:80,ly:48,t:"He: نقطتان فقط"}],{chips:true})}
  </div></section>

  <!-- 2) النشاط: الاستقرار -->
  <section class="band band-dark"><div class="in cols">
    <div class="rv"><div class="kick">نشاط</div>
      <h2 class="h2">أيّ البناءين أكثر <span class="acc">استقراراً</span>؟</h2>
      <p class="lead">الصورة الأولى تمثّل بناءً مكتملاً، والثانية بناءً غير مكتمل. <strong>اضغط على البناء الذي تظنّه أكثر استقراراً.</strong></p>
      <div class="c2-bld">
        <button type="button" class="c2-pickb" data-ok="1"><img src="${A}bld_done.jpg" alt="بناء مكتمل" loading="lazy" decoding="async"><span>الصورة الأولى — مكتمل</span></button>
        <button type="button" class="c2-pickb" data-ok="0"><img src="${A}bld_build.jpg" alt="بناء غير مكتمل" loading="lazy" decoding="async"><span>الصورة الثانية — غير مكتمل</span></button>
      </div>
      <div class="c2-bres" hidden>
        <div class="co co-ex"><span class="tag">الإجابة</span>
          <p><strong>البناء المكتمل</strong> أكثر استقراراً لأنه <mark>مكتمل ومتوازن</mark>. أما غير المكتمل فيحتاج إلى <mark>استكمال بنائه</mark> ليصبح أكثر استقراراً.</p></div></div>
    </div>
    <div class="rv">
      <p class="lead">من خلال النشاط نجد أن الأشياء تميل إلى الاستقرار حتى تكون <mark>مكتملة ومتوازنة</mark>. فهل ينطبق ذلك على ذرات العناصر أيضاً؟</p>
      <div class="c2-noble"><span>He</span><span>Ne</span><span>Ar</span><span>Kr</span><span>Xe</span><span>Rn</span><span>Og</span></div>
      <p>وجد العلماء أن عناصر <strong>المجموعة (18)</strong> تتمتع بتركيب إلكتروني يجعلها <mark>مستقرة</mark>، ولذلك لا تميل إلى التفاعل. أما معظم الذرات الأخرى فتسعى إلى هذا الاستقرار عن طريق <mark>فقد أو اكتساب أو مشاركة</mark> الإلكترونات.</p>
      <p>لكن هل جميع إلكترونات الذرة تشارك في هذا التغيير؟ <strong>في الحقيقة، لا.</strong></p>
    </div>
  </div></section>

  <!-- 3) التعريفات + الشكل 17 -->
  <section class="band band-imm"><img class="bg" src="${A}hero_salt.jpg" alt="" loading="lazy" decoding="async"><div class="in cols">
    <div>
      <div class="kick rv">المفاهيم الأساسية</div>
      <h2 class="h2 rv">إلكترونات <span class="acc">التكافؤ</span></h2>
      ${co("def","تعريف",`<p><strong>إلكترونات التكافؤ</strong> {{Valence Electrons}}: <mark>الإلكترونات الموجودة في أعلى مستوى طاقة</mark> ممتلئ جزئياً أو بشكل كامل بالإلكترونات في الذرة، وهي التي تُستخدم في التفاعل والارتباط مع الذرات الأخرى.</p>`)}
      ${co("def","تعريف",`<p><strong>مستوى التكافؤ</strong> {{Valence Shell}}: مستوى الطاقة الخارجي للذرة الذي <mark>تُفقد منه الإلكترونات أو تنتقل إليه</mark> في التفاعل الكيميائي.</p>`)}
      ${co("imp","مهم",`<p><strong>التكافؤ</strong> {{Valency}}: <mark>عدد الإلكترونات التي تفقدها أو تكتسبها أو تشارك بها</mark> الذرة للوصول إلى حالة الاستقرار الإلكتروني.</p>`)}
    </div>
    ${fig("valence_fig.jpg","الشكل 17: ذرة الكربون وإلكترونات التكافؤ ومستوى التكافؤ","الشكل (17): ذرة الكربون — الإلكترونات الأربعة في المدار الخارجي (مستوى التكافؤ) هي إلكترونات التكافؤ.")}
  </div></section>

  <!-- 4) مستكشف الذرات -->
  <section class="band band-cream"><div class="in">
    <div class="kick">جرّب بنفسك</div>
    <h2 class="h2 rv">اكتشف ترتيب <span class="acc">أي عنصر</span></h2>
    <p class="lead rv">اختر عنصراً من الأول إلى العشرين. سترى ترتيبه الإلكتروني، وإلكترونات تكافؤه، وصورته بتمثيل لويس، وما يميل إليه ليستقر.</p>
    <div class="rv" id="c2Pick"></div>
  </div></section>

  <!-- 5) تمرين 1 -->
  <section class="band band-dark"><div class="in">
    <div class="kick">تمرين (1)</div>
    <h2 class="h2 rv">الفرق بين التكافؤ و<span class="acc">إلكترونات التكافؤ</span></h2>
    <p class="lead rv">لمعرفة الاختلاف بينهما أكمل الجدول التالي. <strong>اضغط على الخلية «؟» لتكشف الإجابة.</strong></p>
    <div class="rv">${qtable(["العنصر","رقم المجموعة","الترتيب حسب مستويات الطاقة الرئيسية","إلكترونات التكافؤ","التكافؤ"],[
      ["{{<sub>3</sub>Li}}","1",{a:"{{=2,1}}"},{a:"1"},{a:"1"}],["{{<sub>4</sub>Be}}","2",{a:"{{=2,2}}"},{a:"2"},{a:"2"}],
      ["{{<sub>5</sub>B}}","13",{a:"{{=2,3}}"},{a:"3"},{a:"3"}],["{{<sub>7</sub>N}}","15",{a:"{{=2,5}}"},{a:"5"},{a:"3"}],
      ["{{<sub>8</sub>O}}","16",{a:"{{=2,6}}"},{a:"6"},{a:"2"}],["{{<sub>9</sub>F}}","17",{a:"{{=2,7}}"},{a:"7"},{a:"1"}]])}</div>
    <div class="cols c2-gap" style="align-items:start">
      ${co("note","لاحظ أن",`<p><strong>1 –</strong> عدم ذكر تكافؤ عناصر المجموعة (14) والتي تشمل (الكربون، السيليكون، الجرمانيوم، القصدير، والرصاص) لأنه <mark>متغير وليس ثابتاً</mark>.</p>
        <p><strong>2 –</strong> عدم ذكر تكافؤ عناصر المجموعة (18) والتي تشمل (الهيليوم، النيون، الأرجون، والكريبتون) لأن مستواها الرئيسي الخارجي <mark>مستقر وممتلئ بالإلكترونات</mark>، لذلك لا تميل إلى فقد أو اكتساب أو مشاركة الإلكترونات.</p>`)}
      <div class="c2-take rv"><b>إذاً:</b><span>التكافؤ = عدد الإلكترونات التي <mark>تفقدها أو تكتسبها أو تشارك بها</mark> الذرة، وقد يختلف عن عدد إلكترونات التكافؤ (مثل N: لديه 5 ويكتسب 3).</span></div>
    </div>
  </div></section>

  <!-- 6) لويس + مشهد التمرير -->
  <section class="band band-cream"><div class="in cols">
    <div class="rv"><div class="kick">تمثيل لويس</div>
      <h2 class="h2">الترتيب الإلكتروني <span class="acc">النقطي</span></h2>
      ${co("def","تعريف",`<p><strong>الترتيب الإلكتروني النقطي</strong> {{Electron Dot Structure}} أو <strong>تمثيل لويس</strong> {{Lewis Structure}}: <mark>الأشكال التي توضّح إلكترونات التكافؤ في صورة نقاط على رمز ذرة العنصر</mark>.</p>`)}
      <p class="lead">يمكن تمثيل إلكترونات التكافؤ بنقاط حول ذرة العنصر، وهي طريقة ابتكرها العالم <strong>جلبرت لويس</strong>.</p>
      <div class="co co-act"><span class="tag">طريقة الكتابة</span><p>(1) اكتب الترتيب الإلكتروني حسب مستويات الطاقة الرئيسية. (2) اكتب رمز العنصر ومثّل إلكترونات التكافؤ حوله بنقاط: <mark>نقطة في كل جهة أولاً</mark> ثم تُزاوَج النقاط.</p></div>
    </div>
    <div class="rv c2-lbadge"><img src="${A}badge_info.jpg" alt="شارة إضاءات" loading="lazy" decoding="async">
      <div class="c2-ltxt"><b>إضاءات</b><p>يُعدّ العالم الأمريكي <strong>جلبرت نيوتن لويس</strong> {{(Gilbert N. Lewis)}} من رواد علم الكيمياء الحديثة، وُلد عام {{=1875}}م.</p></div><img class="c2-lphoto" src="${A}lewis_photo.jpg" alt="العالم جلبرت لويس في المختبر" loading="lazy" decoding="async"></div>
  </div></section>

  <section class="c2-track" id="c2T1" aria-label="إضافة إلكترونات التكافؤ في الدورة الثانية">
    <div class="c2-stage"><div class="c2-sbg" data-bg="assets/art/bg-lab.jpg"></div>
      <div class="c2-wrap">
        <div class="c2-bigatom"><div class="c2-at c2-big" id="c2At1">${lwAnimHTML("Li")}</div><div class="c2-aname" id="c2An1"></div></div>
        <div class="c2-facts" id="c2F1"></div>
      </div>
      <div class="c2-strip" id="c2Strip1">${strip.map(s=>`<span data-s="${s}"><small>${elOf(s).z}</small><b>${s}</b></span>`).join("")}</div>
      ${hudHTML("c2T1","الدورة الثانية",strip)}
    </div></section>

  <!-- 7) مثال 1 + تمرين 2 -->
  <section class="band band-cream"><div class="in">
    <div class="kick">مثال (1)</div>
    <h2 class="h2 rv">وضّح الترتيب النقطي لذرة <span class="acc">البريليوم</span> {{<sub>4</sub>Be}}</h2>
    <div class="cols" style="align-items:start">
      ${co("ex","مثال محلول",`<span class="step">الحل — الخطوة 1</span><p>نكتب الترتيب الإلكتروني حسب مستويات الطاقة الرئيسية: {{=(2,2)}}</p>
        <span class="step">الخطوة 2</span><p>نكتب رمز العنصر ونمثّل إلكترونات التكافؤ حوله بنقاط:</p>
        ${eqRow(lw("Be",{r:1,l:1},{fs:"2.4em"}),`<small class="ltr">إلكترونان تكافؤ</small>`)}`)}
      ${fig("be_photo.jpg","عنصر البريليوم Be العدد الذري 4","البريليوم {{Be}} (العدد الذري 4).")}
    </div>
    <div class="kick" style="margin-top:1.5em">تمرين (2)</div>
    <h3 class="c2-h3 rv">أكمل الجدول التالي</h3>
    <div class="rv">${qtable(["الذرة","الترتيب حسب المستويات الرئيسية","الترتيب النقطي"],[
      ["{{<sub>1</sub>H}}",{a:"{{=1}}"},lw("H",{r:1})],
      ["{{<sub>6</sub>C}}","{{=2,4}}",lw("C",{t:1,r:1,b:1,l:1})],
      ["{{<sub>7</sub>N}}",{a:"{{=2,5}}"},{a:lw("N",{t:2,r:1,b:1,l:1})}],
      ["{{<sub>19</sub>K}}",{a:"{{=2,8,8,1}}"},{a:lw("K",{r:1})}]])}</div>
  </div></section>

  <!-- 8) قاعدة الثمانية -->
  <section class="band band-imm"><img class="bg" src="${A}hero_molecules.jpg" alt="" loading="lazy" decoding="async"><div class="in">
    <div class="kick rv">قاعدة الثمانية</div>
    <h2 class="h2 rv">ثمانية إلكترونات = <span class="acc">استقرار</span></h2>
    <div class="cols" style="align-items:start">
      <div>
        ${co("law","قاعدة",`<p><strong>قاعدة الثمانية:</strong> <mark>ميل ذرة العنصر إلى فقد أو اكتساب أو مشاركة</mark> إلكترونات مستوى التكافؤ للوصول إلى ثماني إلكترونات لتحقيق حالة الاستقرار المشابهة للغاز النبيل.</p>`)}
        ${co("def","الكاتيون",`<p>ذرة العنصر عندما <mark>تفقد إلكتروناً أو أكثر</mark> فتنتج أيونات <strong>موجبة</strong> (كاتيونات).</p>`)}
        ${co("def","الأنيون",`<p>ذرة العنصر عندما <mark>تكتسب إلكتروناً أو أكثر</mark> فتنتج أيونات <strong>سالبة</strong> (أنيونات).</p>`)}
      </div>
      <div><p class="lead rv" style="color:#fff">تساعد هذه القاعدة في تحديد نوع الأيون الذي تتجه إليه ذرة العنصر. فذرات العناصر التي تميل إلى فقد الإلكترونات تُنتج أيونات موجبة، بينما التي تميل إلى اكتساب الإلكترونات تُنتج أيونات سالبة، ليصبح ترتيبها الإلكتروني مشابهاً للغاز النبيل.</p>
        <div class="co co-note rv"><span class="tag">هل ينطبق على الصوديوم والكلور؟</span><p>انظر إلى البطاقات أدناه (الجدول 10): ترتيب كاتيون الصوديوم يشبه النيون، وترتيب أنيون الكلوريد يشبه الأرجون.</p></div></div>
    </div>
    ${hcards("c2Row1",[
      hcard(`ذرة <span class="acc">الصوديوم</span>`,`<div class="c2-hb">${cell(lw("Na",{r:1},{fs:"2.2em"}),"11 · 2,8,1")}</div><p>لديها <mark>إلكترون تكافؤ واحد</mark> فتميل إلى فقده.</p>`),
      hcard(`كاتيون <span class="acc">الصوديوم</span>`,`<div class="c2-hb">${cell(lw("Na",{},{fs:"2.2em",ch:"+"}),"Na⁺ : 2,8")}</div><p>ترتيبه {{=2,8}} <mark>يشبه النيون</mark> {{Ne}} (غاز نبيل).</p>`),
      hcard(`ذرة <span class="acc">الكلور</span>`,`<div class="c2-hb">${cell(lw("Cl",{t:2,r:2,b:2,l:1},{fs:"2.2em"}),"17 · 2,8,7")}</div><p>لديها <mark>7 إلكترونات تكافؤ</mark> فتميل إلى اكتساب إلكترون.</p>`),
      hcard(`أنيون <span class="acc">الكلوريد</span>`,`<div class="c2-hb">${cell(lw("Cl",{t:2,r:2,b:2,l:2},{fs:"2.2em",br:1,ch:"−"}),"Cl⁻ : 2,8,8")}</div><p>ترتيبه {{=2,8,8}} <mark>يشبه الأرجون</mark> {{Ar}} (غاز نبيل).</p>`)],"4 بطاقات · اسحب جانبياً")}
  </div></section>

  <!-- 9) تمرين 3 + استثناءات -->
  <section class="band band-cream"><div class="in">
    <div class="kick">تمرين (3)</div>
    <h2 class="h2 rv">أكمل <span class="acc">الجدول</span></h2>
    <div class="rv">${qtable(["العنصر","الترتيب الإلكتروني النقطي","للوصول للاستقرار (يفقد / يكتسب) إلكترونات","قاعدة الثمانية (يحقق / لا يحقق)"],[
      ["{{<sub>3</sub>Li}}",{a:lw("Li",{r:1})},{a:"يفقد 1"},{a:"لا يحقق (يستقر بإلكترونين)"}],
      ["{{<sub>9</sub>F}}",{a:lw("F",{t:2,r:2,b:2,l:1})},{a:"يكتسب 1"},{a:"يحقق"}],
      ["{{<sub>12</sub>Mg}}",{a:lw("Mg",{r:1,l:1})},{a:"يفقد 2"},{a:"يحقق"}]])}</div>
    <div class="cols c2-gap" style="align-items:start">
      ${co("imp","استثناءات قاعدة الثمانية",`<div class="c2-ex"><span>{{<sub>1</sub>H}}</span><b>{{=1}}</b><span>{{<sub>3</sub>Li}}</span><b>{{=2,1}}</b><span>{{<sub>4</sub>Be}}</span><b>{{=2,2}}</b><span>{{<sub>5</sub>B}}</span><b>{{=2,3}}</b></div>
        <p>هذه العناصر <mark>لا تحقق قاعدة الثمانية</mark> عندما تفقد إلكترونات التكافؤ، لأنها تستقر <strong>بإلكترونين فقط</strong> لتشابه أقرب غاز نبيل لها وهو الهيليوم {{<sub>2</sub>He}}.</p>`)}
      <div class="rv c2-lbadge"><img src="${A}badge_check.jpg" alt="شارة تحقق مما تعلمت" loading="lazy" decoding="async"><div class="c2-ltxt"><b>تحقّق مما تعلمت</b><p>أكمل الجدول التالي.</p></div></div>
    </div>
    <div class="rv">${qtable(["العنصر","الترتيب حسب مستويات الطاقة الرئيسية","عدد إلكترونات التكافؤ","التكافؤ","الترتيب الإلكتروني النقطي"],[
      ["{{<sub>7</sub>N}}",{a:"{{=2,5}}"},{a:"5"},{a:"3"},{a:lw("N",{t:2,r:1,b:1,l:1})}],
      ["{{<sub>16</sub>S}}",{a:"{{=2,8,6}}"},{a:"6"},{a:"2"},{a:lw("S",{t:2,r:2,b:1,l:1})}],
      ["{{<sub>20</sub>Ca}}",{a:"{{=2,8,8,2}}"},{a:"2"},{a:"2"},{a:lw("Ca",{r:1,l:1})}]])}</div>
  </div></section>

  <!-- 10) تأكد من فهمك -->
  <section class="band band-dark"><div class="in">
    <div class="c2-qhead"><img src="${A}badge_chem.jpg" alt="أنت الكيميائي" loading="lazy" decoding="async"><div>
      <div class="kick">أنت الكيميائي</div><h2 class="h2 rv" style="margin:0">تأكد من <span class="acc">فهمك</span></h2></div></div>
    <p class="lead rv">اضغط <b>+</b> لفتح السؤال. الخيارات تتبدّل في كل مرة، وتظهر النتيجة فور اختيارك.</p>
    <div id="c2QA"></div>
    ${credit("صفحات الدرس في الكتاب: ص 144 ← ص 150")}
  </div></section>`;

  function init(S, root){
    picker(root.querySelector("#c2Pick"),{start:11});
    /* نشاط البناءين */
    const bres=root.querySelector(".c2-bres");
    root.querySelectorAll(".c2-pickb").forEach(b=>b.addEventListener("click",()=>{
      root.querySelectorAll(".c2-pickb").forEach(x=>{ x.classList.toggle("ok",x.dataset.ok==="1"); x.classList.toggle("bad",x===b&&b.dataset.ok!=="1"); x.disabled=true; });
      bres.hidden=false; bres.classList.add("on"); }));
    /* مشهد التمرير: الدورة الثانية */
    const at=root.querySelector("#c2At1"), an=root.querySelector("#c2An1"), facts=root.querySelector("#c2F1"), strp=root.querySelector("#c2Strip1");
    const texts={
      Li:"الليثيوم: إلكترون تكافؤ واحد، فنضع <mark>نقطة واحدة</mark> حول الرمز.",
      Be:"البريليوم: إلكترونان في مستوى التكافؤ، فنضيف <mark>نقطة ثانية</mark> في جهة أخرى.",
      B:"البورون: ثلاثة إلكترونات، فنضيف نقطة ثالثة <mark>دون مزاوجة</mark>.",
      C:"الكربون: أربعة إلكترونات؛ نقطة في كل جهة من الجهات الأربع.",
      N:"النيتروجين: خمسة إلكترونات؛ تبدأ <mark>المزاوجة</mark> بعد أن تشغل النقاط الجهات الأربع.",
      O:"الأكسجين: ستة إلكترونات، أي زوجان ونقطتان منفردتان.",
      F:"الفلور: سبعة إلكترونات، ثلاثة أزواج ونقطة منفردة واحدة تنتظر إلكتروناً.",
      Ne:"النيون: ثمانية إلكترونات، أي <mark>أربعة أزواج</mark>؛ مستوى التكافؤ ممتلئ ومستقر."};
    const sc=trackScene(S,root,"c2T1",5,p=>{
      const i=Math.min(strip.length-1,Math.floor(p*strip.length*0.999));
      const e=elOf(strip[i]);
      if(at.dataset.sym!==e.sym){ at.dataset.sym=e.sym; at.querySelector(".sym").textContent=e.sym; }
      setLwDots(at,e.v,e.sym);
      an.innerHTML=T(`<b>${e.ar}</b> <span class="ltr">${e.sym}</span>`);
      facts.innerHTML=T(`<div><span>العدد الذري</span><b>{{=${e.z}}}</b></div><div><span>الترتيب</span><b>{{=${cfgTxt(e)}}}</b></div><div><span>المجموعة</span><b>{{=${e.group}}}</b></div><div class="hi"><span>إلكترونات التكافؤ</span><b>{{=${e.v}}}</b></div>`);
      $$(strp,"span").forEach(s=>s.classList.toggle("on",s.dataset.s===e.sym));
      setHud(sc,"الدورة الثانية: من Li إلى Ne",texts[e.sym],i);
    });
    buildQA(root.querySelector("#c2QA"),[
      {tag:"السؤال الأول",q:"اكتب المصطلح العلمي الذي تدل عليه كل عبارة من العبارات الآتية:",render(p){
        termList(p,[{s:"عدد الإلكترونات التي تفقدها أو تكتسبها أو تشارك بها الذرّة للوصول إلى حالة الاستقرار الإلكتروني.",a:"التكافؤ"},
          {s:"الأشكال التي توضّح إلكترونات التكافؤ في صورة نقاط على رمز ذرة العنصر.",a:"الترتيب الإلكتروني النقطي"}],
          ["التكافؤ","الترتيب الإلكتروني النقطي","مستوى التكافؤ","إلكترونات التكافؤ","قاعدة الثمانية"]); }},
      {tag:"السؤال الثاني",q:"اختر الإجابة الصحيحة لكل عبارة من العبارات الآتية وذلك بوضع علامة (✓) في المربع المقابل لها:",render(p){
        p.insertAdjacentHTML("beforeend",`<p><strong>1 –</strong> عدد إلكترونات التكافؤ لعنصر يقع في المجموعة (17):</p>`);
        mcq(p,[{t:"{{=7}}",ok:1},{t:"{{=3}}"},{t:"{{=1}}"},{t:"{{=0}}"}],"عناصر المجموعة 17 لها <mark>7 إلكترونات تكافؤ</mark>.");
        p.insertAdjacentHTML("beforeend",`<p style="margin-top:1em"><strong>2 –</strong> إحدى الذرات التالية تصل للاستقرار عن طريق فقد إلكترونين:</p>`);
        mcq(p,[{t:"{{<sub>9</sub>F}}"},{t:"{{<sub>12</sub>Mg}}",ok:1},{t:"{{<sub>19</sub>K}}"},{t:"{{<sub>16</sub>S}}"}],"المغنيسيوم {{=2,8,2}} يفقد إلكترونيه فيصبح {{Mg^2+}} وترتيبه {{=2,8}}."); }},
      {tag:"السؤال الثالث",q:"أجب عمّا يلي: إذا كان الترتيب الإلكتروني النقطي لعنصر ما يحتوي على ثلاث نقاط فقط حول الرمز، فكيف يمكن استخدام هذه المعلومة للتنبؤ بعدد الإلكترونات في مستوى التكافؤ ــ عدد الإلكترونات المفقودة أو المكتسبة؟",render(p){
        p.insertAdjacentHTML("beforeend",rvAns("اكشف الإجابة",`عدد النقاط يساوي عدد إلكترونات التكافؤ، فللعنصر <mark>3 إلكترونات تكافؤ</mark>. ويميل عادةً إلى <mark>فقد هذه الإلكترونات الثلاثة</mark> (مثل الألومنيوم {{Al}} ← {{Al^3+}}) ليصل إلى ترتيب الغاز النبيل السابق له.`)); }}
    ]);
  }
  return {html, init};
}

/* ================= مشاهد الذرات المتحركة (رمز لويس + نقاط) ================= */
function mkEl(host,cls,html){ const e=document.createElement("div"); e.className=cls; if(html!=null) e.innerHTML=html; host.appendChild(e); return e; }
function mkDot(host,cls){ const e=document.createElement("i"); e.className="c2-sd "+(cls||""); host.appendChild(e); return e; }
function put(el,x,y,extra){ el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)${extra||""}`; }
function bez(a,c,b,t){ const u=1-t; return [u*u*a[0]+2*u*t*c[0]+t*t*b[0], u*u*a[1]+2*u*t*c[1]+t*t*b[1]]; }

/* ---------- انتقال الإلكترون: Na → Cl ---------- */
function ionicScene(S, root){
  const sc0 = root.querySelector("#c2T2"); if(!sc0) return;
  const host = sc0.querySelector(".c2-mol");
  const A = mkEl(host,"c2-sa","<b>Na</b>"), B = mkEl(host,"c2-sa","<b>Cl</b>");
  const eNa = mkDot(host,"e hl"), slot = mkEl(host,"c2-slot"), trav = mkDot(host,"e");
  const clD = [[-.09,-.5],[.09,-.5],[-.09,.5],[.09,.5],[.62,-.09],[.62,.09]].map(()=>mkDot(host,""));
  const clS = mkDot(host,"");
  const bk = mkEl(host,"c2-bk"), chA = mkEl(host,"c2-chg","+"), chB = mkEl(host,"c2-chg neg","−");
  const cfgA = mkEl(host,"c2-cfg ltr"), cfgB = mkEl(host,"c2-cfg ltr");
  const tagA = mkEl(host,"c2-tag"), tagB = mkEl(host,"c2-tag");
  const att = mkEl(host,"c2-att"), frm = mkEl(host,"c2-frm ltr");
  att.innerHTML = `<span class="ar l">◂</span><i></i><span class="ar r">▸</span><em>قوة تجاذب كهروستاتيكية</em>`;
  frm.innerHTML = "NaCl";
  const cl0 = [[-.09,-.5],[.09,-.5],[-.09,.5],[.09,.5],[.62,-.09],[.62,.09]];
  let W=800,H=400,Sz=100,cy=200,cx=400;
  function layout(){
    W=host.clientWidth; H=host.clientHeight; Sz=clamp(Math.min(W*0.2,H*0.4),52,270); cy=H*0.5; cx=W/2;
    host.style.setProperty("--S",Sz+"px");
  }
  const D0=()=>Sz*3.35, D1=()=>Sz*1.5;
  function frame(p){
    const hl=seg(p,.12,.3), tr=ease(seg(p,.3,.58)), ion=ease(seg(p,.58,.74)), at=ease(seg(p,.74,1));
    const d=lerp(D0(),D1(),at), ax=cx-d/2, bx=cx+d/2;
    put(A,ax,cy); put(B,bx,cy);
    put(eNa, ax+.62*Sz, cy); eNa.style.opacity = tr>0?0:1; eNa.classList.toggle("hl",hl>0&&hl<1);
    cl0.forEach((c,i)=>put(clD[i],bx+c[0]*Sz,cy+c[1]*Sz));
    put(clS,bx-.62*Sz,cy-.09*Sz);
    put(slot,bx-.62*Sz,cy+.09*Sz); slot.style.opacity = (hl>0 && tr<=0.02)? hl : 0; slot.classList.toggle("pulse",hl>.9&&tr<.02);
    // مسار الإلكترون المنتقل
    const a=[ax+.62*Sz,cy], b=[bx-.62*Sz,cy+.09*Sz], c=[(a[0]+b[0])/2, cy-Sz*.95];
    const q=bez(a,c,b,tr); put(trav,q[0],q[1]); trav.style.opacity = tr>0?1:0; trav.classList.toggle("fly",tr>0&&tr<1);
    // أيونات
    A.classList.toggle("ion",ion>0.5); B.classList.toggle("ion",ion>0.5);
    bk.style.opacity=ion; bk.style.width=(Sz*1.55)+"px"; bk.style.height=(Sz*1.4)+"px"; put(bk,bx,cy);
    chA.style.opacity=ion; put(chA,ax+Sz*.5,cy-Sz*.5); chB.style.opacity=ion; put(chB,bx+Sz*.86,cy-Sz*.55);
    cfgA.textContent = ion>0.5 ? "2,8" : "2,8,1"; cfgB.textContent = ion>0.5 ? "2,8,8" : "2,8,7";
    put(cfgA,ax,cy+Sz*.95); put(cfgB,bx,cy+Sz*.95);
    tagA.innerHTML = ion>0.5 ? `Na<sup>+</sup> يشبه Ne` : (hl>0.3? "فلز · يفقد 1e⁻":"فلز");
    tagB.innerHTML = ion>0.5 ? `Cl<sup>−</sup> يشبه Ar` : (hl>0.3? "لافلز · يكتسب 1e⁻":"لافلز");
    put(tagA,ax,cy-Sz*1.0); put(tagB,bx,cy-Sz*1.0);
    // تجاذب
    const gap=bx-ax; att.style.opacity=at; att.style.width=Math.max(10,gap-Sz*1.5)+"px"; put(att,cx,cy+Sz*.05); att.lastChild.style.top=(Sz*.95)+"px";
    frm.style.opacity=seg(p,.9,1); put(frm,cx,cy-Sz*1.55);
    A.style.fontSize=B.style.fontSize=Sz+"px";
  }
  const stepsTxt=[
    ["ذرتان متعادلتان","ذرة <mark>صوديوم</mark> {{Na}} (فلز، ترتيبها {{=2,8,1}}) وذرة <mark>كلور</mark> {{Cl}} (لافلز، ترتيبها {{=2,8,7}}). عدد الإلكترونات يساوي عدد البروتونات، فكل ذرة <strong>متعادلة</strong>."],
    ["من يحتاج ماذا؟","الصوديوم لديه <mark>إلكترون تكافؤ واحد</mark> يسهل فقده ليصل إلى {{=2,8}}. والكلور ينقصه <mark>إلكترون واحد</mark> ليكمل ثمانية في مستوى التكافؤ."],
    ["الانتقال","ينتقل إلكترون التكافؤ <mark>من ذرة الصوديوم (الفلز) إلى ذرة الكلور (اللافلز)</mark>."],
    ["تكوّن الأيونات","فقد الصوديوم إلكتروناً فصار <mark>كاتيون {{Na^+}}</mark> (2,8)، واكتسب الكلور إلكتروناً فصار <mark>أنيون {{Cl^-}}</mark> (2,8,8). لكلٍّ ترتيب غاز نبيل."],
    ["الرابطة الأيونية","بسبب اختلاف الشحنة يحدث <mark>تجاذب</mark> بين {{Na^+}} و{{Cl^-}} فتتكوّن الرابطة الأيونية وينتج <strong>كلوريد الصوديوم</strong> {{NaCl}}."]];
  const brk=[0,.12,.3,.58,.74];
  return { layout, update(sc,p){
    layout(); frame(p);
    let k=0; brk.forEach((b,i)=>{ if(p>=b-1e-6) k=i; }); if(p<.001) k=0;
    setHud(sc,stepsTxt[k][0],stepsTxt[k][1],k);
  }};
}

/* ---------- المشاركة بالإلكترونات: H<sub>2</sub> ثم O<sub>2</sub> ثم N<sub>2</sub> ---------- */
const MOLS=[
  {id:"H2",A:"H",lone:[],bond:1,before:"1",after:"2",f:"H<sub>2</sub>",title:"جزيء الهيدروجين {{H2}}",type:"أحادية",shared:1,un:0,
   t:["كل ذرة هيدروجين لديها <mark>إلكترون واحد</mark> {{=1}}، وتحتاج إلكتروناً ثانياً لتشبه الهيليوم.","تقترب الذرتان وتتشاركان بإلكتروناتهما.","ذرتا الهيدروجين تتشاركان <mark>بزوج من الإلكترونات</mark> فيصبح لكل منهما {{=2}} مثل الهيليوم.","نرمز للزوج المشترك بخط واحد: {{H–H}} — <mark>رابطة تساهمية أحادية</mark>."]},
  {id:"O2",A:"O",lone:["t","b"],bond:2,before:"2,6",after:"2,8",f:"O<sub>2</sub>",title:"جزيء الأكسجين {{O2}}",type:"ثنائية",shared:2,un:2,
   t:["لكل ذرة أكسجين {{=2,6}}: ستة إلكترونات تكافؤ، تحتاج إلكترونين لتصل إلى ثمانية.","تقترب الذرتان وتتشاركان بإلكتروناتهما المنفردة.","تتشاركان <mark>بزوجين</mark> من الإلكترونات فتصبح كل ذرة {{=2,8}} مثل النيون.","نرمز للزوجين المشتركين بخطين: {{O=O}} — <mark>رابطة تساهمية ثنائية</mark>."]},
  {id:"N2",A:"N",lone:["t"],bond:3,before:"2,5",after:"2,8",f:"N<sub>2</sub>",title:"جزيء النيتروجين {{N2}}",type:"ثلاثية",shared:3,un:1,
   t:["لكل ذرة نيتروجين {{=2,5}}: خمسة إلكترونات تكافؤ، تحتاج ثلاثة لتصل إلى ثمانية.","تقترب الذرتان وتتشاركان بإلكتروناتها الثلاثة المنفردة.","تتشاركان <mark>بثلاثة أزواج</mark> فتصبح كل ذرة {{=2,8}} مثل النيون.","نرمز للأزواج الثلاثة بثلاثة خطوط: {{N≡N}} — <mark>رابطة تساهمية ثلاثية</mark>."]}];
function covalentScene(S, root){
  const sc0 = root.querySelector("#c2T4"); if(!sc0) return;
  const host = sc0.querySelector(".c2-mol");
  const groups = MOLS.map(m=>{
    const g=mkEl(host,"c2-mg"); const sy=m.A;
    const A=mkEl(g,"c2-sa",`<b>${sy}</b>`), B=mkEl(g,"c2-sa",`<b>${sy}</b>`);
    const wx=sy.length>1?.6:.5, ys = m.bond===1?[0]:m.bond===2?[-.2,.2]:[-.3,0,.3];
    const dA=[],dB=[],loneA=[],loneB=[],bars=[];
    ys.forEach(y=>{ dA.push({el:mkDot(g,"sh"),x:wx+.05,y}); dB.push({el:mkDot(g,"sh"),x:-(wx+.05),y}); bars.push(mkEl(g,"c2-bar")); });
    m.lone.forEach(s=>{ const pts={t:[[-.09,-.5],[.09,-.5]],b:[[-.09,.5],[.09,.5]]}[s]; pts.forEach(p=>{ loneA.push({el:mkDot(g,""),x:p[0],y:p[1]}); loneB.push({el:mkDot(g,""),x:p[0],y:p[1]}); }); });
    if(m.id==="N2"){ /* النيتروجين: زوج منفرد في الأعلى على كل ذرة، ونقطة منفردة تكتمل بالمشاركة */ }
    const cA=mkEl(g,"c2-cfg ltr"), cB=mkEl(g,"c2-cfg ltr"), ring=mkEl(g,"c2-ring");
    return {m,g,A,B,dA,dB,loneA,loneB,bars,cA,cB,ring};
  });
  const badges=sc0.querySelector(".c2-badges");
  let W=800,H=400,Sz=100,cy=200,cx=400;
  function layout(){ W=host.clientWidth; H=host.clientHeight; Sz=clamp(Math.min(W*0.2,H*0.4),52,270); cy=H*0.5; cx=W/2; }
  const D0=()=>Sz*3.3, D1=()=>Sz*1.26;
  const brk=[0,.12,.55,.74,.88];
  return { layout, update(sc,p){
    layout();
    const k=Math.min(2,Math.floor(p*3*0.9999)), q=clamp(p*3-k,0,1), gr=groups[k], m=gr.m;
    groups.forEach((x,i)=>x.g.classList.toggle("on",i===k));
    const u1=ease(seg(q,.12,.55)), sh=ease(seg(q,.55,.72)), ln=ease(seg(q,.78,.95));
    const d=lerp(D0(),D1(),u1), ax=cx-d/2, bx=cx+d/2;
    gr.A.style.fontSize=gr.B.style.fontSize=Sz+"px";
    put(gr.A,ax,cy); put(gr.B,bx,cy);
    gr.dA.forEach(o=>{ put(o.el,ax+o.x*Sz,cy+o.y*Sz); o.el.style.opacity=1-ln; o.el.classList.toggle("share",sh>.3); });
    gr.dB.forEach(o=>{ put(o.el,bx+o.x*Sz,cy+o.y*Sz); o.el.style.opacity=1-ln; o.el.classList.toggle("share",sh>.3); });
    gr.loneA.forEach(o=>put(o.el,ax+o.x*Sz,cy+o.y*Sz)); gr.loneB.forEach(o=>put(o.el,bx+o.x*Sz,cy+o.y*Sz));
    gr.bars.forEach((b,i)=>{ const y=gr.dA[i].y; b.style.opacity=ln; b.style.width=Math.max(4,(bx-ax)-Sz*.74)+"px"; put(b,cx,cy+y*Sz); });
    gr.cA.textContent=gr.cB.textContent = u1>.99&&sh>.2 ? m.after : m.before;
    put(gr.cA,ax,cy+Sz*.95); put(gr.cB,bx,cy+Sz*.95);
    gr.ring.style.opacity=sh*(1-ln*.6); gr.ring.style.width=(Sz*.62)+"px"; gr.ring.style.height=(Sz*(m.bond===1?.45:m.bond===2?.75:1.0))+"px"; put(gr.ring,cx,cy);
    // لوحة العدّادات
    badges.classList.toggle("on",sh>.2);
    badges.innerHTML=T(`<span><b>{{=${m.shared}}}</b> أزواج مشتركة</span><span><b>{{=${m.un}}}</b> زوج غير مشترك لكل ذرة</span><span><b>${m.type}</b> رابطة تساهمية</span>`);
    const phase = q<.12?0 : q<.55?1 : q<.78?2 : 3;
    setHud(sc,m.title,m.t[phase],k);
  }};
}

/* ======================================================================
   (1-2) الرابطة الأيونية — ص 151
   ====================================================================== */
const METALS=["Li","Na","K","Mg","Ca"], NONMET=["F","Cl","O","N"];
const AN={F:"فلوريد",Cl:"كلوريد",O:"أكسيد",N:"نيتريد"};
const gcd=(a,b)=>b?gcd(b,a%b):a;
const cNum = n=>n>1?n:"";
function ionicCalc(M,X){
  const m=elOf(M), x=elOf(X), n=m.n, g=x.n, k=gcd(n,g), a=g/k, b=n/k;
  const formula = M+(a>1?a:"")+X+(b>1?b:"");
  return {m,x,n,g,a,b,formula,name:AN[X]+" "+m.ar};
}
function ionicEq(M,X,big){
  const c=ionicCalc(M,X), fs=big||"1.9em";
  const metalD=c.m.dots, nonD=c.x.dots, anD={t:2,r:2,b:2,l:2};
  const co_=(n,cls)=>n>1?`<span class="co-n ${cls||""}">${n}</span>`:"";
  const left = eqRow(
    co_(c.a)+cell(lw(M,metalD,{fs}),cfgTxt(c.m)), op("+"), co_(c.b)+cell(lw(X,nonD,{fs}),cfgTxt(c.x)), arrow,
    co_(c.a)+cell(lw(M,{},{fs,ch:(c.n>1?c.n:"")+"+"}),c.m.cfg.slice(0,-1).join(",")||"2"),
    co_(c.b)+cell(lw(X,anD,{fs,br:1,ch:(c.g>1?c.g:"")+"−"}),c.x.cfg.slice(0,-1).concat([8]).join(",")),
    `<span class="c2-fm ltr">${fm(c.formula)}</span>`);
  return {html:left,c};
}
function L12(){
  const html=`
  ${hero({bg:A+"hero_salt.jpg",eager:true,kick:"الدرس (1-2) · الكيمياء — الروابط الكيميائية",
    h1:`الرابطة <span class="acc">الأيونية</span>`,
    sub:"فلز نشط وغاز سام يتّحدان فيصنعان ملح الطعام! تابع انتقال الإلكترون خطوة بخطوة.",
    learn:["مفهوم الرابطة الأيونية","تكوين المركبات الأيونية","كتابة التفاعل بالترتيب النقطي (لويس)"],
    chips:[["1","e⁻","ينتقل من ذرة الصوديوم إلى ذرة الكلور"],["NaCl","","كلوريد الصوديوم: ملح الطعام"]]})}

  <section class="band band-cream" id="c2Next"><div class="in cols">
    <div class="rv"><div class="kick">من الكتاب · ص 151</div>
      <h2 class="h2">من فلز خطير إلى <span class="acc">ملح الطعام</span></h2>
      <p class="lead">فلز <mark>الصوديوم</mark> من فلزات المجموعة الأولى (القلويات) فلز نشط جداً، تكفي قطعة صغيرة منه تُلقى في الماء لتسبّب <strong>انفجاراً حرارياً عنيفاً</strong>.</p>
      <p>أما <mark>الكلور</mark> فغاز من مجموعة الهالوجينات، شديد السمّية ويسبّب أضراراً بالغة للجهاز التنفسي. ومع ذلك، عند اتحاد الصوديوم مع الكلور برابطة كيميائية ينتج مركّب لا نستغني عنه في حياتنا اليومية: <mark>ملح الطعام</mark> (كلوريد الصوديوم).</p>
      <div class="co co-note"><span class="tag">فكّر</span><p>ما هي الرابطة التي جمعت بينهما؟ وكيف تتم هذه الرابطة؟</p></div>
    </div>
    ${fig("ionic_open.jpg","ذرتان مرسومتان تتبادلان إلكتروناً","الصورة الافتتاحية (ص 151): ذرتان يربط بينهما إلكترون.")}
  </div></section>

  <section class="band band-dark"><div class="in">
    <div class="kick">نشاط</div>
    <h2 class="h2 rv">بطاقات <span class="acc">العناصر</span></h2>
    <div class="cols" style="align-items:start">
      <div class="rv">
        ${co("act","نشاط",`<p><strong>الأدوات:</strong> بطاقتان ملوّنتان، أقلام ملوّنة، بطاقات وورقة مثنيّة.</p>
          <p><strong>المطلوب:</strong> (1) اختر بطاقة ملوّنة وزميلك يأخذ البطاقة الثانية. (2) خذ من المعلّم بطاقة مثنيّة واحدة. (3) سجّل اسم عنصر وزميلك عنصراً آخر في البطاقة الملوّنة. (4) أجب أنت وزميلك على أسئلة زملائكم في الفصل حسب الجدول.</p>`)}
        ${fig("act_cards.jpg","بطاقتان ملوّنتان وأقلام وبطاقات مثنية","مواد النشاط (ص 152).","c2-small")}
      </div>
      <div class="rv"><p class="lead" style="color:#fff">اضغط على عنصر لتملأ جدول النشاط: اسمه، فلز أم لافلز، ترتيبه، نقاطه، وما يفقده أو يكتسبه، وصيغة أيونه.</p>
        <div id="c2Pick2"></div></div>
    </div>
    <div class="cols c2-gap" style="align-items:start">
      <div class="rv"><div class="co co-law"><span class="tag">إذاً نستنتج</span><p>أكمل بالضغط على الاختيار الصحيح:</p><div id="c2Conc"></div></div></div>
      <div class="rv">${co("note","فكّر",`<p>ماذا يحدث عند تقريب الأيونات مختلفة الشحنة إلى بعضها؟</p>${rvAns("اكشف الإجابة","تنشأ بينها <mark>قوة تجاذب</mark>؛ الأيونات الموجبة تنجذب إلى السالبة، وهذا هو أساس <mark>الرابطة الأيونية</mark>.")}`)}</div>
    </div>
  </div></section>

  <section class="band band-cream" id="c2Ion"><div class="in">
    <div class="kick rv">انتقال الإلكترون</div>
    <h2 class="h2 rv">من الصوديوم إلى الكلور: <span class="acc">خطوة بخطوة</span></h2>
    <p class="lead rv">مرّر الصفحة للأسفل (أو اضغط «شغّل») لترى كيف ينتقل إلكترون التكافؤ، وكيف تتكوّن الأيونات ثم الرابطة.</p>
  </div></section>

  <section class="c2-track" id="c2T2" aria-label="انتقال إلكترون من الصوديوم إلى الكلور">
    <div class="c2-stage"><div class="c2-sbg" data-bg="assets/lessons/chem2/hero_salt.jpg"></div>
      <div class="c2-mol" role="img" aria-label="رسم لويس: ذرة صوديوم وذرة كلور وانتقال إلكترون"></div>
      ${hudHTML("c2T2","ذرتان متعادلتان",[1,2,3,4,5])}
    </div></section>

  <section class="band band-imm"><img class="bg" src="${A}hero_salt.jpg" alt="" loading="lazy" decoding="async"><div class="in">
    <div class="kick rv">التعريف والقانون</div>
    <h2 class="h2 rv">ما هي الرابطة <span class="acc">الأيونية</span>؟</h2>
    <div class="cols" style="align-items:start"><div>
      ${co("def","تعريف",`<p><strong>الرابطة الأيونية</strong>: <mark>قوة التجاذب الكهروستاتيكي</mark> التي تربط الأيونات مختلفة الشحنة في المركب الأيوني.</p>`)}
      ${co("law","قانون حفظ الشحنة",`<p>مجموع الشحنات الكهربائية الكلّية للمواد المتفاعلة <mark>يساوي</mark> مجموع الشحنات الكهربائية الكلّية للمواد الناتجة.</p>
        ${eqRow(`<span class="c2-fm ltr">Na· + ·Cl̈:</span>`,arrow,`<span class="c2-fm ltr">Na<sup>+</sup> [:Cl̈:]<sup>−</sup></span>`)}
        <div class="c2-chg-row ltr"><span>0</span><b>+</b><span>0</span><b>→</b><span>+1</span><b>+</b><span>(−1)</span></div>
        <div class="c2-chg-row ltr eq"><span>0</span><b>=</b><span>0</span></div>`)}
    </div><div>
      ${co("imp","دعنا نلخّص ما سبق",`<ol class="c2-sum">
        <li>تتكوّن الرابطة الأيونية غالباً نتيجة تفاعل ذرة <mark class="r">فلز</mark> مع ذرة <mark class="r">لافلز</mark>.</li>
        <li>ذرة الفلز <mark class="r">تفقد</mark> إلكترونات التكافؤ للوصول إلى الاستقرار ← أيون موجب (<mark class="g">كاتيون</mark>).</li>
        <li>ذرة اللافلز <mark class="r">تكتسب</mark> الإلكترونات المفقودة من ذرة الفلز ← أيون سالب (<mark class="g">أنيون</mark>).</li>
        <li>يجب أن <mark class="r">تتساوى</mark> الشحنات الكهربائية في طرفي المعادلة.</li>
        <li>عند كتابة صيغة المركب الأيوني نبدأ برمز الفلز (<mark class="r">على اليسار</mark>) يليه رمز اللافلز (<mark class="r">على اليمين</mark>). مثل: {{MgO}} أكسيد المغنيسيوم، {{LiCl}} كلوريد الليثيوم.</li></ol>`)}
    </div></div>
  </div></section>

  <section class="band band-cream"><div class="in">
    <div class="kick rv">أمثلة الكتاب</div>
    <h2 class="h2 rv">من الذرات إلى <span class="acc">المركب</span></h2>
    <p class="lead rv">اسحب البطاقات جانبياً: الأمثلة (1) إلى (4) كما في الكتاب.</p>
    ${hcards("c2Row2",[
      hcard(`مثال (1): <span class="acc">NaCl</span>`,`<p>وضّح بطريقة الترتيب النقطي كيفية ارتباط الصوديوم مع الكلور لتكوين كلوريد الصوديوم.</p><div class="c2-hs">${ionicEq("Na","Cl","1.5em").html}</div><p>انتقل الإلكترون من الفلز إلى اللافلز فصار {{Na^+}} و{{Cl^-}}، وحدث تجاذب بينهما.</p>`),
      hcard(`مثال (2): <span class="acc">MgO</span>`,`<p>ارتباط المغنيسيوم مع الأكسجين لتكوين أكسيد المغنيسيوم.</p><div class="c2-hs">${ionicEq("Mg","O","1.5em").html}</div><p>يفقد المغنيسيوم إلكترونين ويكتسبهما الأكسجين.</p>`),
      hcard(`مثال (3): <span class="acc">K<sub>2</sub>O</span>`,`<p>ارتباط البوتاسيوم مع الأكسجين لتكوين أكسيد البوتاسيوم.</p><div class="c2-hs">${ionicEq("K","O","1.5em").html}</div><p>الأكسجين {{=2,7}} بعد اكتساب إلكترون واحد لم يستقر بعد، فتتفاعل <mark>ذرتان من البوتاسيوم</mark> مع ذرة أكسجين واحدة.</p>`),
      hcard(`مثال (4): <span class="acc">Li<sub>3</sub>N</span>`,`<p>ارتباط الليثيوم مع النيتروجين لتكوين نيتريد الليثيوم.</p><div class="c2-hs">${ionicEq("Li","N","1.5em").html}</div><p>الليثيوم يفقد إلكتروناً واحداً والنيتروجين يحتاج 3، فنبدّل الأعداد: <mark>3Li و1N</mark>.</p>`)],"4 أمثلة · اسحب جانبياً")}
    ${co("act","ملاحظة: طريقة التقاطع",`<p>لجعل الأمر أسهل يمكن تطبيق <mark>طريقة التقاطع</mark>: إذا كان عدد إلكترونات التكافؤ التي تفقدها ذرة الفلز <strong>لا يساوي</strong> عدد الإلكترونات اللازمة لاستقرار ذرة اللافلز (أو العكس)، نبدّل عدد الإلكترونات لذرات العناصر المتفاعلة ونكتب العدد أمام الذرة المقابلة (مع الاختصار عند وجود عامل مشترك).</p>`)}
  </div></section>

  <section class="band band-dark"><div class="in">
    <div class="kick rv">جرّب بنفسك</div>
    <h2 class="h2 rv">ركّب <span class="acc">المركب الأيوني</span></h2>
    <p class="lead rv">اختر فلزاً ولافلزاً، ثم شاهد النقاط والأيونات والصيغة والاسم. وفي الأسفل أزرار لتمارين الكتاب.</p>
    <div class="rv c2-builder" id="c2Build">
      <div class="c2-bsel"><div><span>الفلز</span><div class="c2-chipset" data-t="m">${METALS.map(s=>`<button type="button" data-s="${s}">${s}</button>`).join("")}</div></div>
        <div><span>اللافلز</span><div class="c2-chipset" data-t="x">${NONMET.map(s=>`<button type="button" data-s="${s}">${s}</button>`).join("")}</div></div></div>
      <div class="c2-bout glass"></div>
      <div class="c2-bex"><span>تمارين الكتاب:</span><button type="button" data-m="K" data-x="Cl">تمرين (1): K + Cl</button><button type="button" data-m="Ca" data-x="O">تمرين (2): Ca + O</button><button type="button" data-m="Ca" data-x="F">تمرين (3): Ca + F</button></div>
    </div>
  </div></section>

  <section class="band band-cream"><div class="in">
    <div class="c2-qhead"><img src="${A}badge_chem.jpg" alt="أنت الكيميائي" loading="lazy" decoding="async"><div>
      <div class="kick">أنت الكيميائي</div><h2 class="h2 rv" style="margin:0">تأكد من <span class="acc">فهمك</span></h2></div></div>
    <p class="lead rv">اضغط <b>+</b> لفتح التمرين. الخيارات تتبدّل في كل مرة، وتظهر النتيجة فور اختيارك.</p>
    <div id="c2QA"></div>
    ${credit("صفحات الدرس في الكتاب: ص 151 ← ص 157")}
  </div></section>`;

  function init(S, root){
    /* بطاقات العناصر (جدول النشاط) */
    picker(root.querySelector("#c2Pick2"),{list:["Na","Cl","Mg","O","K","F","Ca","Li","N"],start:11});
    /* إذاً نستنتج */
    const conc=root.querySelector("#c2Conc");
    termList(conc,[
      {s:"1 – الفلزات تميل لـ ______ الإلكترونات،",a:"فقد",opts:["فقد","اكتساب"]},{s:"وتكوّن ______ يحمل شحنة موجبة.",a:"كاتيوناً",opts:["كاتيوناً","أنيوناً"]},
      {s:"2 – اللافلزات تميل لـ ______ الإلكترونات،",a:"اكتساب",opts:["فقد","اكتساب"]},{s:"وتكوّن ______ يحمل شحنة سالبة.",a:"أنيوناً",opts:["كاتيوناً","أنيوناً"]}],[]);
    /* مشهد الانتقال */
    const scn=ionicScene(S,root); const sc=trackScene(S,root,"c2T2",6.5,p=>scn.update(sc,p)); sc.scn=scn;
    /* مركّب المركب */
    const bd=root.querySelector("#c2Build"), out=bd.querySelector(".c2-bout"); let m="Na", x="Cl";
    function draw(){
      $$(bd,".c2-chipset button").forEach(b=>b.classList.toggle("on",b.dataset.s===(b.parentElement.dataset.t==="m"?m:x)));
      const r=ionicEq(m,x,"clamp(1.5em,5vw,2.2em)"), c=r.c;
      out.innerHTML=T(`${r.html}
        <ul class="c2-bl"><li>{{${m}}} يفقد <mark>${c.n}</mark> ${c.n===1?"إلكتروناً":c.n===2?"إلكترونين":"إلكترونات"} ← {{${m}^${cNum(c.n)}+}}</li>
        <li>{{${x}}} يكتسب <mark>${c.g}</mark> ${c.g===1?"إلكتروناً":c.g===2?"إلكترونين":"إلكترونات"} ← {{${x}^${cNum(c.g)}-}}</li>
        <li>نبدّل الأعداد (التقاطع): <mark>${c.a} ذرة ${m}</mark> و<mark>${c.b} ذرة ${x}</mark> ← الصيغة {{${c.formula}}}</li>
        <li>قانون حفظ الشحنة: {{=${c.a} × (+${c.n}) + ${c.b} × (−${c.g}) = 0}}</li>
        <li>نوع الرابطة: <strong>أيونية</strong> · اسم المركب: <mark>${AN[x]} ${c.m.ar}</mark></li></ul>`);
    }
    bd.addEventListener("click",e=>{ const b=e.target.closest(".c2-chipset button"); if(b){ if(b.parentElement.dataset.t==="m") m=b.dataset.s; else x=b.dataset.s; draw(); return; }
      const ex=e.target.closest(".c2-bex button"); if(ex){ m=ex.dataset.m; x=ex.dataset.x; draw(); } });
    draw();
    /* تأكد من فهمك: تمارين الكتاب 1–3 */
    const ex=(M,X,verb)=>function(p){
      const c=ionicCalc(M,X), nm=AN[X]+" "+c.m.ar;
      p.insertAdjacentHTML("beforeend",`<p><strong>نوع الرابطة:</strong></p>`);
      mcq(p,[{t:"أيونية",ok:1},{t:"تساهمية أحادية"},{t:"تساهمية ثنائية"}],"فلز + لافلز ← <mark>رابطة أيونية</mark>.");
      p.insertAdjacentHTML("beforeend",`<p style="margin-top:.8em"><strong>اسم المركب الناتج:</strong></p>`);
      const wrong=shuffle(["كلوريد","أكسيد","فلوريد","نيتريد"].filter(a=>a!==AN[X])).slice(0,2).map(a=>a+" "+c.m.ar).concat([c.m.ar+" "+AN[X]]);
      mcq(p,[{t:nm,ok:1}].concat(wrong.map(t=>({t}))),`${nm} — صيغته {{${c.formula}}}.`);
      p.insertAdjacentHTML("beforeend",rvAns("اعرض الحل بالترتيب النقطي","")+"");
      p.lastElementChild.querySelector(".c2-rvbody").innerHTML=T(ionicEq(M,X,"1.7em").html+`<p>${c.m.ar}: {{=${cfgTxt(c.m)}}} يفقد ${c.n} ← {{${M}^${cNum(c.n)}+}}. ${c.x.ar}: {{=${cfgTxt(c.x)}}} يكتسب ${c.g} ← {{${X}^${cNum(c.g)}-}}.</p>`);
    };
    buildQA(root.querySelector("#c2QA"),[
      {tag:"تمرين (1)",q:"وضّح بطريقة الترتيب النقطي كيفية ارتباط عنصر البوتاسيوم مع عنصر الكلور.",render:ex("K","Cl")},
      {tag:"تمرين (2)",q:"وضّح بطريقة الترتيب النقطي كيفية ارتباط عنصر الكالسيوم مع عنصر الأكسجين.",render:ex("Ca","O")},
      {tag:"تمرين (3)",q:"وضّح بطريقة الترتيب النقطي كيفية ارتباط الكالسيوم مع الفلور.",render:ex("Ca","F")}]);
  }
  return {html,init};
}

/* ======================================================================
   (1-3) خواص المركبات الأيونية — ص 158
   ====================================================================== */
const THERMO={NaCl:{mp:801,bp:1413,ar:"كلوريد الصوديوم"},MgO:{mp:2852,bp:3600,ar:"أكسيد المغنيسيوم"}};
const SAMPLES={
  A:{name:"العيّنة A",state:"بلّورات صلبة بيضاء",dis:"تذوب في الماء المقطّر وتكوّن محلولاً",con:"يضيء المصباح: المحلول <mark>يوصل</mark> التيار",on:true,sym:"A"},
  B:{name:"العيّنة B",state:"بلّورات صلبة بيضاء",dis:"تذوب في الماء المقطّر وتكوّن محلولاً",con:"لا يضيء المصباح: المحلول <mark>لا يوصل</mark> التيار",on:false,sym:"B"}};
function L13(){
  const html=`
  ${hero({bg:A+"hero_salt.jpg",eager:true,kick:"الدرس (1-3) · الكشف عن المركبات الأيونية",
    h1:`خواص <span class="acc">المركبات الأيونية</span>`,
    sub:"لماذا يبقى ملح الطعام صلباً في الغرفة؟ ولماذا يضيء المصباح بعد أن ينصهر أو يذوب؟ مرّر لتكتشف.",
    learn:["الحالة الفيزيائية والشبكة البلّورية","درجة الانصهار والغليان","التوصيل الكهربائي للمركبات الأيونية"],
    chips:[["801","°C","درجة انصهار كلوريد الصوديوم {{NaCl}}"],["2852","°C","درجة انصهار أكسيد المغنيسيوم {{MgO}}"]]})}

  <section class="band band-cream" id="c2Next"><div class="in">
    <div class="kick rv">النشاط العملي الأول · ص 158</div>
    <h2 class="h2 rv">الكشف عن <span class="acc">المركبات الأيونية</span></h2>
    <div class="cols" style="align-items:start">
      <div class="rv">
        ${co("act","نشاط",`<div class="c2-kv"><span>الهدف</span><div>الكشف عن المركبات الأيونية عن طريق التجربة العملية.</div>
          <span>المهارات</span><div>الملاحظة · تسجيل البيانات · المقارنة · التمييز · الاستنتاج · العمل الجماعي والتعاوني.</div>
          <span>الأدوات</span><div>عيّنتان (A, B) · كأس زجاجية {{150 mL}} · ميزان إلكتروني · دائرة كهربائية باستخدام أقطاب الكربون · عبوة ماء مقطّر · ساق زجاجية · ملعقة معدنية · ورق شفاف.</div>
          <span>الأمن والسلامة</span><div>نظارات واقية · قفازات · معطف المختبر.</div></div>`)}
        <div class="co co-note rv"><span class="tag">خطوات العمل</span><ol class="c2-steps-l">
          <li>انظر إلى العيّنتين وحدّد <mark>الحالة الفيزيائية</mark> لكل منهما.</li>
          <li>خذ كأسين زجاجيتين وسجّل عليهما الرمزين <span class="ltr">(A)</span> و<span class="ltr">(B)</span>.</li>
          <li>زِن كتلة <span class="ltr">(… g)</span> من كل عيّنة بالميزان الإلكتروني وانقلها إلى كأسها.</li>
          <li><mark>أذِب</mark> الكتلة الموزونة في الماء المقطّر. هل تذوب العيّنة وتكوّن محلولاً؟ سجّل مشاهدتك.</li>
          <li>ضع قطبَي الكربون في الكأس (A) ضمن الدائرة الكهربائية. هل يوصّل المحلول التيار؟ سجّل مشاهدتك.</li>
          <li>كرّر الخطوة 5 للكأس (B).</li></ol></div>
      </div>
      <div class="rv"><div class="c2-labbox glass" id="c2Lab">
        <h3>مختبر افتراضي <small>عيّنتان للتدريب</small></h3>
        <p class="c2-note">اضغط الخطوات بالترتيب لكل عيّنة، فتظهر مشاهداتك في جدول الملاحظات.</p>
        <div class="c2-labrow">
          ${["A","B"].map(k=>`<div class="c2-labcard" data-k="${k}"><div class="hd"><b>${SAMPLES[k].name}</b><img class="bulb" src="${A}bulb_off.jpg" alt="مصباح الدائرة" loading="lazy" decoding="async"></div>
            <button type="button" data-st="0">1 · لاحظ الحالة الفيزيائية</button><div class="r" data-r="0"></div>
            <button type="button" data-st="1" disabled>2 · أذِب في الماء المقطّر</button><div class="r" data-r="1"></div>
            <button type="button" data-st="2" disabled>3 · اختبر التوصيل الكهربائي</button><div class="r" data-r="2"></div></div>`).join("")}
        </div></div></div>
    </div>
    <div class="co co-law rv"><span class="tag">الاستنتاج</span><p>أكمل بالضغط على الاختيار الصحيح:</p><div id="c2Conc3"></div></div>
  </div></section>

  <section class="band band-imm"><img class="bg" src="${A}hero_salt.jpg" alt="" loading="lazy" decoding="async"><div class="in cols">
    <div class="rv"><div class="kick">خواص المركبات الأيونية</div>
      <h2 class="h2">1 – الحالة <span class="acc">الفيزيائية</span></h2>
      <p class="lead">ترجع معظم الخواص المميّزة للمركبات الأيونية إلى <mark>الشكل البلّوري</mark> الذي تصطف فيه الكاتيونات والأنيونات.</p>
      ${co("def","تعريف",`<p><strong>الشبكة البلّورية</strong>: مصفوفات ثلاثية الأبعاد ممتدّة من الكاتيونات والأنيونات في المركبات الأيونية، تصطف فيها الأيونات مختلفة الشحنة.</p>`)}
      <p>يؤدي هذا الشكل أو الترتيب إلى <mark>زيادة قوة التجاذب</mark> بين الأيونات مختلفة الشحنة، مما يجعل معظم المركبات الأيونية في <strong>الحالة الصلبة</strong> عند درجة حرارة الغرفة.</p>
      <div class="co co-note"><span class="tag">علّل</span><p>معظم المركبات الأيونية صلبة عند درجة حرارة الغرفة.</p>${rvAns("اكشف التعليل","لأن الأيونات مختلفة الشحنة تتجاذب بقوة كبيرة داخل <mark>الشبكة البلّورية</mark>، فتبقى في مواضعها ولا تتحرك بحرية.")}</div>
    </div>
    ${annot("lattice.jpg","الشكل 18: الشبكة البلّورية لكلوريد الصوديوم","الشكل (18): الشبكة البلّورية لكلوريد الصوديوم.",[
      {x:46,y:51,lx:7,ly:86,t:"أيون من أحد النوعين"},
      {x:46,y:34,lx:93,ly:86,t:"أيون من النوع الآخر (شحنة مخالفة)"},
      {x:46,y:43,lx:93,ly:8,t:"قوة تجاذب كهروستاتيكي تربط الأيونين"}])}
  </div></section>

  <section class="band band-cream"><div class="in">
    <div class="kick rv">2 – درجة الانصهار والغليان</div>
    <h2 class="h2 rv">كلما قوي التجاذب <span class="acc">ارتفعت</span> الدرجة</h2>
    <p class="lead rv">تعتمد درجة الانصهار والغليان على <mark>قوة التجاذب بين جسيمات المادة</mark>: كلما ارتفعت هذه القوة ارتفعت درجة الانصهار والغليان للمادة. وبالنظر للمركبات الأيونية وارتفاع قوة التجاذب بين الأيونات مختلفة الشحنة في مركّباتها، <strong>ترتفع درجة الانصهار والغليان لها</strong>.</p>
    <div class="rv c2-thermo" id="c2Thermo">
      <div class="c2-tr"><div class="c2-tt"><span>درجة الحرارة</span><b class="ltr" id="c2Tv">25 °C</b></div>
        <input type="range" id="c2Ts" min="0" max="3800" step="1" value="25" aria-label="درجة الحرارة بالسلسيوس">
        <div class="c2-tq">${[25,801,1413,2852,3600].map(v=>`<button type="button" data-v="${v}">${v} °C</button>`).join("")}</div></div>
      <div class="c2-tc">${Object.keys(THERMO).map(k=>`<div class="c2-tcard" data-k="${k}"><h4><span class="ltr">${fm(k)}</span> <small>${THERMO[k].ar}</small></h4>
        <div class="c2-tbar"><i class="s"></i><i class="l"></i><i class="g"></i><b class="mk"></b></div>
        <div class="c2-tl"><span>انصهار <b class="ltr">${THERMO[k].mp} °C</b></span><span>غليان <b class="ltr">${THERMO[k].bp} °C</b></span></div>
        <p class="st"></p></div>`).join("")}</div>
      <p class="c2-cap">الجدول (11): درجتا الانصهار والغليان. اللون الأزرق = صلب، البرتقالي = سائل، الأحمر = غاز.</p>
    </div>
  </div></section>

  <section class="band band-dark"><div class="in">
    <div class="kick rv">3 – التوصيل الكهربائي</div>
    <h2 class="h2 rv">متى <span class="acc">يضيء</span> المصباح؟</h2>
    <p class="lead rv">تفحّص التجربة في الشكل (19): دائرتان كهربائيتان مغلقتان. في الشكل (A) الكأس يحتوي على <strong>مركب أيوني صلب</strong>، وفي الشكل (B) الكأس يحتوي على <strong>مصهور</strong> لمركب أيوني. مرّر لترى ماذا يحدث.</p>
  </div></section>

  <section class="c2-track" id="c2T3" aria-label="التوصيل الكهربائي: صلب ثم مصهور">
    <div class="c2-stage"><div class="c2-sbg" data-bg="assets/lessons/chem2/hero_salt.jpg"></div>
      <div class="c2-f19w"><div class="c2-f19" id="c2F19"><img src="${A}conduct19.jpg" alt="الشكل 19: دائرتان كهربائيتان: A مركب أيوني صلب، B مصهور" loading="lazy" decoding="async">
        <i class="dim dl"></i><i class="dim dr"></i>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg>
        <span class="c2-tg ga" style="left:45.8%;top:10%"></span><span class="c2-tg ga" style="left:28%;top:45%"></span><span class="c2-tg ga" style="left:27.8%;top:82%"></span>
        <span class="c2-tg gb" style="left:90.6%;top:10%"></span><span class="c2-tg gb" style="left:72%;top:45%"></span><span class="c2-tg gb" style="left:72%;top:82%"></span>
        <span class="c2-fl ga" style="left:30%;top:22%">المصباح مطفأ</span><span class="c2-fl ga" style="left:9%;top:34%">مركب أيوني صلب</span><span class="c2-fl ga" style="left:40%;top:68%">أيونات مقيّدة</span>
        <span class="c2-fl gb" style="left:76%;top:22%">المصباح مضاء</span><span class="c2-fl gb" style="left:92%;top:33%">مصهور</span><span class="c2-fl gb" style="left:90%;top:68%">أيونات حرّة الحركة</span>
      </div></div>
      ${hudHTML("c2T3","الشكل (A): مركب أيوني صلب",[1,2,3])}
    </div></section>

  <section class="band band-cream"><div class="in">
    <div class="kick rv">لخّص ما تعلمت</div>
    <h2 class="h2 rv">ثلاث خواص <span class="acc">مميّزة</span></h2>
    ${hcards("c2Row3",[
      hcard(`الحالة <span class="acc">الفيزيائية</span>`,`<div class="c2-bn">صلبة</div><p>تصطف الأيونات في <mark>شبكة بلّورية</mark> فيزيد التجاذب بينها، فتكون معظمها صلبة عند درجة حرارة الغرفة.</p>`),
      hcard(`الانصهار <span class="acc">والغليان</span>`,`<div class="c2-bn">مرتفعة</div><p>قوة التجاذب كبيرة بين الأيونات؛ فمثلاً {{NaCl}} ينصهر عند 801 °C و{{MgO}} عند 2852 °C.</p>`),
      hcard(`التوصيل <span class="acc">الكهربائي</span>`,`<div class="c2-bn sm">مصهور أو محلول</div><p>لا يوصل وهو <mark>صلب</mark> لأن الأيونات مقيّدة، ويوصل <mark>مصهوره ومحلوله</mark> لأن الأيونات تصبح حرّة الحركة.</p>`)],"3 بطاقات · اسحب جانبياً")}
    <div class="co co-imp rv"><span class="tag">مهم</span><p>لكي يتم التوصيل الكهربائي في الدائرة لا بدّ من وجود <mark>أيونات (حاملات) حرّة الحركة</mark> توصّل (تحمل) التيار الكهربائي. في المركب الأيوني الصلب الروابط في الشبكة البلّورية تجعل الأيونات <strong>مقيّدة (غير حرّة) الحركة</strong>، أما في المصهور أو المحلول فتتفكّك الشبكة وتصبح الأيونات حرّة.</p></div>
  </div></section>

  <section class="band band-dark"><div class="in">
    <div class="c2-qhead"><img src="${A}badge_chem.jpg" alt="أنت الكيميائي" loading="lazy" decoding="async"><div>
      <div class="kick">أنت الكيميائي</div><h2 class="h2 rv" style="margin:0">تأكد من <span class="acc">فهمك</span></h2></div></div>
    <p class="lead rv">اضغط <b>+</b> لفتح السؤال. الخيارات تتبدّل في كل مرة، وتظهر النتيجة فور اختيارك.</p>
    <div id="c2QA"></div>
    ${credit("صفحات الدرس في الكتاب: ص 158 ← ص 162")}
  </div></section>`;

  function init(S, root){
    /* مختبر افتراضي */
    const lab=root.querySelector("#c2Lab"), done={A:0,B:0};
    lab.addEventListener("click",e=>{
      const b=e.target.closest("button[data-st]"); if(!b||b.disabled) return;
      const card=b.closest(".c2-labcard"), k=card.dataset.k, st=+b.dataset.st, s=SAMPLES[k];
      const txt=[s.state,s.dis,s.con][st], r=card.querySelector(`.r[data-r="${st}"]`);
      r.innerHTML=T(txt); r.classList.add("on"); b.disabled=true; b.classList.add("done");
      const nx=card.querySelector(`button[data-st="${st+1}"]`); if(nx) nx.disabled=false;
      if(st===2){ card.querySelector(".bulb").src=A+(s.on?"bulb_on.jpg":"bulb_off.jpg"); card.classList.toggle("lit",s.on); }
    });
    termList(root.querySelector("#c2Conc3"),[
      {s:"المركب الأيوني يوجد في الحالة ______،",a:"الصلبة",opts:["الصلبة","السائلة","الغازية"]},
      {s:"ويكوّن محلولاً عند ______ في الماء،",a:"ذوبانه",opts:["ذوبانه","تبخّره","تجمّده"]},
      {s:"ومحلوله ______ التيار الكهربائي.",a:"يوصل",opts:["يوصل","لا يوصل"]},
      {s:"المركب الأيوني من العيّنتين السابقتين (في المختبر الافتراضي) هو المركب الذي له الرمز ______.",a:"A",opts:["A","B"]}],[]);
    /* مقياس الحرارة */
    const th=root.querySelector("#c2Thermo"), sl=th.querySelector("#c2Ts"), tv=th.querySelector("#c2Tv"), MAX=3800;
    function thermo(){
      const t=+sl.value; tv.textContent=t+" °C";
      th.querySelectorAll(".c2-tcard").forEach(c=>{ const d=THERMO[c.dataset.k], bar=c.querySelector(".c2-tbar");
        const st=t<d.mp?"صلب":t<d.bp?"سائل":"غاز";
        c.dataset.state=st; c.querySelector(".st").innerHTML=`الحالة عند ${t} °C: <mark>${st}</mark>`;
        bar.querySelector(".s").style.width=(d.mp/MAX*100)+"%"; bar.querySelector(".l").style.width=((d.bp-d.mp)/MAX*100)+"%"; bar.querySelector(".g").style.width=((MAX-d.bp)/MAX*100)+"%";
        bar.querySelector(".mk").style.insetInlineStart="calc("+(t/MAX*100)+"% - 1.5px)"; });
    }
    sl.addEventListener("input",thermo); th.querySelector(".c2-tq").addEventListener("click",e=>{ const b=e.target.closest("button"); if(b){ sl.value=b.dataset.v; thermo(); } }); thermo();
    /* الشكل 19 */
    const f19=root.querySelector("#c2F19"), ga=$$(f19,".ga"), gb=$$(f19,".gb"), dl=f19.querySelector(".dl"), dr=f19.querySelector(".dr"), svg=f19.querySelector("svg");
    // خطوط إرشاد من التسمية إلى الهدف
    const tgA=$$(f19,".c2-tg.ga"), flA=$$(f19,".c2-fl.ga"), tgB=$$(f19,".c2-tg.gb"), flB=$$(f19,".c2-fl.gb");
    const L=[]; [[flA,tgA],[flB,tgB]].forEach(([fl,tg])=>fl.forEach((f,i)=>L.push([f,tg[i]])));
    svg.innerHTML=L.map(([f,t])=>`<line class="${f.classList.contains("ga")?"ga":"gb"}" x1="${parseFloat(f.style.left)}" y1="${parseFloat(f.style.top)}" x2="${parseFloat(t.style.left)}" y2="${parseFloat(t.style.top)}"/>`).join("");
    const sc=trackScene(S,root,"c2T3",4.5,p=>{
      const toB=ease(seg(p,.38,.66));
      dl.style.opacity=.72*toB; dr.style.opacity=.72*(1-ease(seg(p,.1,.34)));
      ga.forEach(n=>n.style.opacity=1-toB); gb.forEach(n=>n.style.opacity=ease(seg(p,.45,.7)));
      $$(svg,"line.ga").forEach(n=>n.style.opacity=1-toB); $$(svg,"line.gb").forEach(n=>n.style.opacity=ease(seg(p,.45,.7)));
      if(p<.34) setHud(sc,"الشكل (A): مركب أيوني صلب","الكأس يحتوي على مركب أيوني صلب: <mark>المصباح لا يضيء</mark>. الروابط في الشبكة البلّورية تجعل الأيونات <mark>مقيّدة (غير حرّة) الحركة</mark>.",0);
      else if(p<.66) setHud(sc,"التسخين: تفكّك الشبكة","عند التسخين حتى الانصهار (أو عند الذوبان في الماء) <mark>تتفكّك الشبكة البلّورية</mark> وتبدأ الأيونات بالحركة.",1);
      else setHud(sc,"الشكل (B): مصهور المركب الأيوني","في المصهور أو المحلول تصبح الأيونات <mark>حرّة الحركة</mark> فتوصّل التيار الكهربائي: <mark>المصباح يضيء</mark>.",2);
    });
    /* تأكد من فهمك */
    buildQA(root.querySelector("#c2QA"),[
      {tag:"السؤال الأول",q:"اكتب المصطلح العلمي الذي تدل عليه كل عبارة من العبارات الآتية:",render(p){
        termList(p,[{s:"قوة التجاذب الكهروستاتيكي التي تربط الأيونات مختلفة الشحنة في المركب الأيوني.",a:"الرابطة الأيونية"},
          {s:"مصفوفات ثلاثية الأبعاد ممتدة من الكاتيونات والأنيونات في المركبات الأيونية.",a:"الشبكة البلّورية"}],
          ["الرابطة الأيونية","الشبكة البلّورية","الرابطة التساهمية","قانون حفظ الشحنة"]); }},
      {tag:"السؤال الثاني",q:"وضّح بطريقة الترتيب النقطي كيفية ارتباط كلٍّ مما يلي: المغنيسيوم والنيتروجين.",render(p){
        const r=ionicEq("Mg","N","1.6em");
        p.insertAdjacentHTML("beforeend",`<p><strong>الرمز الكيميائي:</strong> المغنيسيوم {{Mg}} · النيتروجين {{N}}</p>`.replace(/\{\{([^}]+)\}\}/g,(m,x)=>`<span class="ltr">${x}</span>`));
        p.insertAdjacentHTML("beforeend",rvAns("وضّح بطريقة الترتيب النقطي",""));
        p.lastElementChild.querySelector(".c2-rvbody").innerHTML=T(r.html+`<p>المغنيسيوم {{=2,8,2}} يفقد إلكترونين ← {{Mg^2+}}، والنيتروجين {{=2,5}} يكتسب 3 إلكترونات ← {{N^3-}}. بالتقاطع: 3 ذرات مغنيسيوم و2 نيتروجين.</p>`);
        p.insertAdjacentHTML("beforeend",`<p style="margin-top:.8em"><strong>اسم المركب الناتج وصيغته:</strong></p>`);
        mcq(p,[{t:"نيتريد المغنيسيوم · {{Mg3N2}}",ok:1},{t:"أكسيد المغنيسيوم · {{MgO}}"},{t:"نيتريد المغنيسيوم · {{MgN}}"},{t:"كلوريد المغنيسيوم · {{MgCl2}}"}],"{{Mg3N2}}: <mark>نيتريد المغنيسيوم</mark>.");
        p.insertAdjacentHTML("beforeend",`<p style="margin-top:.8em"><strong>درجة انصهار أو غليان المركب الناتج؟</strong></p>`);
        mcq(p,[{t:"مرتفعة",ok:1},{t:"منخفضة"}],"مركب أيوني ← تجاذب قوي بين الأيونات ← <mark>درجة انصهار وغليان مرتفعة</mark>.");
        p.insertAdjacentHTML("beforeend",`<p style="margin-top:.8em"><strong>هل يوصّل مصهور المركب الناتج التيار الكهربائي؟</strong></p>`);
        mcq(p,[{t:"نعم",ok:1},{t:"لا"}],"في المصهور تصبح الأيونات <mark>حرّة الحركة</mark> فتحمل التيار. <strong>تفسير الإجابة:</strong> تفكّكت الشبكة البلّورية."); }}
    ]);
  }
  return {html,init};
}

/* ======================================================================
   (2-1) الرابطة التساهمية — ص 164
   ====================================================================== */
const covEq=(sym,react,prod,n,b,fs)=>{
  const f=fs||"1.6em";
  return eqRow(cell(lw(sym,react[0],{fs:f}),b[0]),op("+"),cell(lw(sym,react[1],{fs:f}),b[0]),arrow,
    cell(`<span class="c2-mf">${lw(sym,prod[0],{fs:f})}${bond(n)}${lw(sym,prod[1],{fs:f})}</span>`,b[1]),
    `<span class="c2-fm ltr">${fm(sym+(sym==="H"||true?"2":""))}</span>`);
};
function L21(){
  const html=`
  ${hero({bg:A+"hero_molecules.jpg",eager:true,kick:"الدرس (2-1) · الفصل الثاني: الرابطة التساهمية والمركبات التساهمية",
    h1:`الرابطة <span class="acc">التساهمية</span>`,
    sub:"ذرتان تحتاجان إلى إلكترونات ولا تستطيع أيٌّ منهما التخلّي عن إلكترون… فماذا تفعلان؟ تتشاركان!",
    learn:["مفهوم الرابطة التساهمية (الأحادية – الثنائية – الثلاثية)","تكوين المركبات التساهمية","كتابة الترتيب الإلكتروني النقطي للجزيئات"],
    chips:[["78%","","من الغلاف الجوي غاز النيتروجين {{N2}}"],["1 · 2 · 3","","أزواج مشتركة: رابطة أحادية وثنائية وثلاثية"]]})}

  <section class="band band-cream" id="c2Next"><div class="in cols">
    <div class="rv"><div class="kick">من الكتاب · ص 164</div>
      <h2 class="h2">هواء من <span class="acc">جزيئات</span></h2>
      <p class="lead">تجلّت قدرة الخالق عزّ وجلّ في خلق كل شيء بحساب وبقدر معلوم. فلو نظرنا إلى تكوين الغلاف الجوي للأرض سنجد أن النصيب الأكبر هو لغاز <mark>النيتروجين</mark> {{N2}} بنسبة 78%، يليه <mark>الأكسجين</mark> {{O2}} بنسبة 20.9%.</p>
      <p>وغازات أخرى تشكّل نسبة 1% منها: الهيدروجين {{H2}}، وثاني أكسيد الكربون {{CO2}}، والميثان {{CH4}}، وبخار الماء {{H2O}} وغيرها.</p>
      <div class="co co-note"><span class="tag">فكّر</span><p>جميع المركّبات والجزيئات المذكورة ترتبط فيما بينها برابطة كيميائية. فما هذه الرابطة؟ وكيف تتكوّن؟ وما خواص مركّباتها؟</p></div>
    </div>
    ${annot("air_pie.jpg","مكوّنات الغلاف الجوي من الغازات","مكوّنات الغلاف الجوي من الغازات (ص 164).",[
      {x:66,y:62,lx:80,ly:86,t:"النيتروجين {{N2}}: 78%"},{x:31,y:48,lx:10,ly:20,t:"الأكسجين {{O2}}: 20.9%"},{x:50,y:17,lx:84,ly:22,t:"غازات أخرى: 1%"}])}
  </div></section>

  <section class="band band-dark"><div class="in cols">
    <div class="rv"><div class="kick">نشاط</div>
      <h2 class="h2">كلمة واحدة، <span class="acc">قلم</span> واحد</h2>
      ${co("act","نشاط",`<p><strong>أمامك أنت وزميلك:</strong> ورقة بيضاء وقلم للكتابة.</p><p><strong>المطلوب:</strong> قم أنت وزميلك بكتابة كلمة «<mark>استقرار</mark>» على الورقة في نفس الوقت باستخدام القلم نفسه.</p>`)}
      <div class="co co-note"><span class="tag">كيف سيتم ذلك؟</span><p>ماذا تعلمت من النشاط؟ <em>تلميح: كلمة أساسية «مشاركة».</em> للوصول إلى كتابة كلمة «استقرار» يجب على المتعلّمين ______ القلم.</p>
        <div id="c2Pen"></div></div>
    </div>
    ${fig("pen_act.jpg","ورقة كُتبت عليها كلمة استقرار وبجانبها قلم","نشاط (ص 165): كتابة كلمة «استقرار» بقلم واحد.","c2-small")}
  </div></section>

  <section class="band band-cream"><div class="in cols">
    <div>
      <p class="lead rv">يقوم الأساس الذي تُبنى عليه الرابطة التساهمية على <mark>مشاركة الذرّات فيما بينها بالإلكترونات</mark> للوصول إلى حالة الاستقرار، فلا يحدث انتقال للإلكترونات بين الذرات كما هو الحال في الرابطة الأيونية.</p>
      ${co("def","تعريف",`<p><strong>الرابطة التساهمية</strong>: رابطة تتكوّن نتيجة <mark>تشارك زوج أو أكثر من الإلكترونات</mark> بين الذرّات.</p>`)}
    </div>
    <div>
      ${co("ex","مثال (1)",`<p>وضّح بالترتيب الإلكتروني النقطي كيفية ارتباط ذرتي الهيدروجين لتكوين جزيء الهيدروجين.</p>${eqRow(cell(lw("H",{r:1},{fs:"1.7em"}),"1"),op("+"),cell(lw("H",{l:1},{fs:"1.7em"}),"1"),arrow,`<b class="op">??</b>`)}`)}
      <p class="rv">تذكّر أن الذرات تسعى لتحقيق الاستقرار بتطبيق <mark>قاعدة الثمانية</mark> بأن يصبح ترتيبها الإلكتروني مشابهاً للغاز النبيل. وذرة الهيدروجين (استثناء لقاعدة الثمانية) تسعى ليصبح ترتيبها مشابهاً لـ <mark>الهيليوم</mark>. فكيف سيتم ذلك؟ ستقوم كل ذرة هيدروجين <mark>بمشاركة إلكترون التكافؤ</mark> للوصول إلى حالة الاستقرار.</p>
    </div>
  </div></section>

  <section class="band band-cream" id="c2Cov"><div class="in">
    <div class="kick rv">المشاركة بالإلكترونات</div>
    <h2 class="h2 rv">من ذرتين إلى <span class="acc">جزيء</span></h2>
    <p class="lead rv">مرّر الصفحة للأسفل (أو اضغط «شغّل») لترى جزيء الهيدروجين، ثم الأكسجين، ثم النيتروجين وهو يتكوّن بالمشاركة.</p>
  </div></section>

  <section class="c2-track" id="c2T4" aria-label="تكوّن الجزيئات التساهمية بالمشاركة">
    <div class="c2-stage"><div class="c2-sbg" data-bg="assets/lessons/chem2/hero_molecules.jpg"></div>
      <div class="c2-mol" role="img" aria-label="رسم لويس: ذرتان تتشاركان بالإلكترونات"></div>
      <div class="c2-badges"></div>
      ${hudHTML("c2T4","جزيء الهيدروجين",[1,2,3])}
    </div></section>

  <section class="band band-imm"><img class="bg" src="${A}hero_molecules.jpg" alt="" loading="lazy" decoding="async"><div class="in">
    <div class="kick rv">أنواع الرابطة التساهمية</div>
    <h2 class="h2 rv">أحادية · ثنائية · <span class="acc">ثلاثية</span></h2>
    <div class="cols" style="align-items:start"><div>
      ${co("def","الرابطة الأحادية",`<p>الرابطة بين ذرتي الهيدروجين تسمى <strong>الرابطة التساهمية الأحادية</strong>: «الرابطة التي تتكوّن عندما <mark>تشارك كل ذرة بإلكترون واحد</mark> للوصول إلى حالة الاستقرار».</p>`)}
      ${co("def","الرابطة الثنائية",`<p><strong>الرابطة التساهمية الثنائية</strong>: «الرابطة التي تتكوّن عندما <mark>تشارك كل ذرة بإلكترونين</mark> للوصول إلى حالة الاستقرار».</p>`)}
      ${co("def","الرابطة الثلاثية",`<p><strong>الرابطة التساهمية الثلاثية</strong>: «الرابطة التي تتكوّن عندما <mark>تشارك كل ذرة بثلاثة إلكترونات</mark> للوصول إلى حالة الاستقرار».</p>`)}
    </div><div>
      ${hcards("c2Row4",[
        hcard(`مثال (1): <span class="acc">H<sub>2</sub></span>`,`<div class="c2-hs">${covEq("H",[{r:1},{l:1}],[{},{}],1,["1","2"],"1.45em")}</div><p>تتشارك ذرتا الهيدروجين بزوج من الإلكترونات: رابطة <mark>أحادية</mark>.</p>`),
        hcard(`مثال (2): <span class="acc">O<sub>2</sub></span>`,`<div class="c2-hs">${covEq("O",[{t:2,b:2,r:1,l:1},{t:2,b:2,r:1,l:1}],[{t:2,b:2},{t:2,b:2}],2,["2,6","2,8"],"1.45em")}</div><p>لكل ذرة {{=2,6}}؛ تتشاركان بزوجين فتصبح كل ذرة {{=2,8}}: رابطة <mark>ثنائية</mark>.</p>`),
        hcard(`مثال (3): <span class="acc">N<sub>2</sub></span>`,`<div class="c2-hs">${covEq("N",[{t:2,r:1,b:1,l:1},{t:2,r:1,b:1,l:1}],[{t:2},{t:2}],3,["2,5","2,8"],"1.45em")}</div><p>لكل ذرة {{=2,5}}؛ تتشاركان بثلاثة أزواج: رابطة <mark>ثلاثية</mark>.</p>`)],"3 أمثلة · اسحب جانبياً")}
    </div></div>
  </div></section>

  <section class="band band-cream"><div class="in cols">
    <div class="rv"><div class="kick">الشكل (20)</div>
      <h2 class="h2">أزواج <span class="acc">مشتركة</span> وغير مشتركة</h2>
      <p>في جزيء الأكسجين يوجد نوعان من الإلكترونات على هيئة أزواج:</p>
      <ol class="c2-ol"><li>إلكترونان (زوج من الإلكترونات) <mark>مشاركان</mark> في تكوين الرابطة <strong>لكل ذرة</strong>.</li><li>أربعة إلكترونات (زوجان من الإلكترونات) <mark>غير مشاركة</mark> في الرابطة <strong>لكل ذرة</strong>.</li></ol>
      <div class="c2-o2 glass" id="c2O2"><div class="c2-o2f">${lw("O",{t:2,b:2},{fs:"clamp(80px,12vw,120px)"})}${bond(2)}${lw("O",{t:2,b:2},{fs:"clamp(80px,12vw,120px)"})}</div>
        <div class="c2-o2b"><button type="button" data-m="sh">أبرز الأزواج المشتركة</button><button type="button" data-m="un">أبرز الأزواج غير المشتركة</button><span class="c2-o2r"></span></div></div>
    </div>
    ${fig("o2_fig20.jpg","الشكل 20: الإلكترونات في جزيء الأكسجين","الشكل (20): الإلكترونات في جزيء الأكسجين (من الكتاب).")}
  </div></section>

  <section class="band band-dark"><div class="in">
    <div class="kick rv">سجّل إجابتك</div>
    <h2 class="h2 rv">وماذا عن <span class="acc">جزيء النيتروجين</span>؟</h2>
    <p class="lead rv">حسب ما سبق، ما نوع الرابطة بين ذرّتي النيتروجين؟ وهل تستطيع أن تضع تعريفاً لهذه الرابطة؟ وما عدد الأزواج المشاركة وغير المشاركة؟ اضغط «؟» لتكشف.</p>
    <div class="rv">${qtable(["نوع الرابطة","التعريف","عدد الأزواج المشاركة","عدد الأزواج غير المشاركة"],[
      [{a:"تساهمية ثلاثية"},{a:"رابطة تتكوّن عندما تشارك كل ذرة بثلاثة إلكترونات للوصول إلى حالة الاستقرار"},{a:"3 أزواج"},{a:"زوج واحد لكل ذرة"}]])}</div>
    <div class="kick" style="margin-top:1.4em">أيونية أم تساهمية؟</div>
    <h3 class="c2-h3 rv">قارن بين الرابطتين</h3>
    <div class="rv c2-sort" id="c2Sort"></div>
  </div></section>

  <section class="band band-cream"><div class="in cols">
    ${co("imp","دعنا نلخّص ما سبق",`<ol class="c2-sum">
      <li>تتكوّن الرابطة التساهمية نتيجة <mark class="r">مشاركة</mark> للإلكترونات بين ذرّات <mark class="r">اللافلزات</mark>.</li>
      <li>تتكوّن روابط تساهمية <mark class="r">أحادية</mark> أو <mark class="r">ثنائية</mark> أو <mark class="r">ثلاثية</mark> حسب أعداد الإلكترونات التي تشارك بها الذرّات.</li>
      <li>توجد إلكترونات <mark class="r">تشارك</mark> في تكوين الرابطة وأخرى <mark class="r">لا تشارك</mark> في الرابطة.</li>
      <li>في الأمثلة السابقة لاحظ أن الجزيئات متكوّنة من ذرّات من <strong>نفس نوع العنصر</strong> ولا يوجد بينها فرق في السالبية الكهربائية.</li></ol>`)}
    <div class="rv c2-lbadge"><img src="${A}badge_check.jpg" alt="شارة تحقق مما تعلمت" loading="lazy" decoding="async"><div class="c2-ltxt"><b>تمرين (1)</b><p>وضّح بالترتيب النقطي كيفية ارتباط ذرّتين من الفلور:</p>
      ${rvAns("اكشف الحل",covEq("F",[{t:2,b:2,l:2,r:1},{t:2,b:2,l:2,r:1}],[{t:2,b:2,l:2},{t:2,b:2,r:2}],1,["2,7","2,8"],"1.35em")+"<p>نوع الرابطة: <mark>تساهمية أحادية</mark> · المركّب الناتج: جزيء الفلور {{F2}}.</p>")}</div></div>
  </div></section>

  <section class="band band-dark"><div class="in">
    <div class="c2-qhead"><img src="${A}badge_chem.jpg" alt="أنت الكيميائي" loading="lazy" decoding="async"><div>
      <div class="kick">أنت الكيميائي</div><h2 class="h2 rv" style="margin:0">تأكد من <span class="acc">فهمك</span></h2></div></div>
    <p class="lead rv">اضغط <b>+</b> لفتح السؤال. الخيارات تتبدّل في كل مرة، وتظهر النتيجة فور اختيارك.</p>
    <div id="c2QA"></div>
    ${credit("صفحات الدرس في الكتاب: ص 164 ← ص 169")}
  </div></section>`;

  function init(S, root){
    termList(root.querySelector("#c2Pen"),[{s:"يجب على المتعلّمين ______ القلم.",a:"مشاركة",opts:["مشاركة","فقد","اكتساب"]}],[]);
    root.querySelector("#c2Pen").addEventListener("click",e=>{ if(e.target.closest("button") && !root.querySelector("#c2Pen .c2-after")){
      root.querySelector("#c2Pen").insertAdjacentHTML("beforeend",`<p class="c2-after">مثل الزميلين، <mark>الذرّتان تتشاركان بالإلكترونات</mark> لتصلا إلى الاستقرار.</p>`); } });
    const scn=covalentScene(S,root); const sc=trackScene(S,root,"c2T4",8,p=>scn.update(sc,p)); sc.scn=scn;
    /* الأزواج المشتركة وغير المشتركة في O2 */
    const o2=root.querySelector("#c2O2"), res=o2.querySelector(".c2-o2r");
    o2.addEventListener("click",e=>{ const b=e.target.closest("button[data-m]"); if(!b) return; const m=b.dataset.m;
      o2.classList.toggle("sh",m==="sh"); o2.classList.toggle("un",m==="un");
      $$(o2,"button").forEach(x=>x.classList.toggle("on",x===b));
      res.innerHTML=T(m==="sh"?"<b>2</b> زوجان مشتركان (4 إلكترونات)":"<b>2</b> زوجان غير مشتركين على كل ذرة (4 إلكترونات)"); });
    /* فرز: أيونية أم تساهمية */
    const items=[["تنتقل الإلكترونات من ذرة إلى أخرى","i"],["تتشارك الذرات بزوج أو أكثر من الإلكترونات","c"],["تتكوّن غالباً بين فلز ولافلز","i"],["تتكوّن بين ذرّات اللافلزات","c"],
      ["تنتج أيونات موجبة وسالبة","i"],["قوة التجاذب الكهروستاتيكي بين الأيونات تربط الذرات","i"],["قد تكون أحادية أو ثنائية أو ثلاثية","c"],["ينتج عنها شبكة بلّورية ثلاثية الأبعاد","i"],["مثالها جزيء الأكسجين {{O2}}","c"],["مثالها كلوريد الصوديوم {{NaCl}}","i"]];
    const sortH=root.querySelector("#c2Sort"); let ok=0,tot=0;
    sortH.innerHTML=T(`<div class="c2-sc"><b>النتيجة: <span id="c2SS">0</span> / ${items.length}</b></div>`+shuffle(items).map((it,i)=>`<div class="c2-si" data-a="${it[1]}"><span>${it[0]}</span><div><button type="button" data-v="i">أيونية</button><button type="button" data-v="c">تساهمية</button></div></div>`).join(""));
    sortH.addEventListener("click",e=>{ const b=e.target.closest("button"); const row=b&&b.closest(".c2-si"); if(!row||row.dataset.done) return; row.dataset.done=1;
      const good=b.dataset.v===row.dataset.a; b.classList.add(good?"ok":"bad"); if(!good) row.querySelector(`button[data-v="${row.dataset.a}"]`).classList.add("ok"); row.classList.add(good?"good":"miss");
      tot++; if(good) ok++; sortH.querySelector("#c2SS").textContent=ok; });
    buildQA(root.querySelector("#c2QA"),[
      {tag:"السؤال الأول",q:"اكتب المصطلح العلمي الذي تدل عليه كل عبارة من العبارات الآتية:",render(p){
        termList(p,[{s:"الروابط التي تتكوّن نتيجة تشارك زوج أو أكثر من الإلكترونات بين الذرّات.",a:"الرابطة التساهمية"},
          {s:"الرابطة التي تتكوّن عندما تشارك كل ذرة مكوّنة للرابطة بثلاثة إلكترونات للوصول إلى حالة الاستقرار.",a:"الرابطة التساهمية الثلاثية"}],
          ["الرابطة التساهمية","الرابطة التساهمية الثلاثية","الرابطة التساهمية الأحادية","الرابطة التساهمية الثنائية","الرابطة الأيونية"]); }},
      {tag:"السؤال الثاني",q:"وضّح بطريقة الترتيب النقطي كيفية ارتباط كلٍّ مما يلي: ذرّتان من الكلور لتكوين جزيء الكلور.",render(p){
        p.insertAdjacentHTML("beforeend",rvAns("اكشف الحل",covEq("Cl",[{t:2,b:2,l:2,r:1},{t:2,b:2,l:2,r:1}],[{t:2,b:2,l:2},{t:2,b:2,r:2}],1,["2,8,7","2,8,8"],"1.45em")+"<p>تتشارك الذرتان بزوج واحد ← رابطة <mark>أحادية</mark>.</p>"));
        p.insertAdjacentHTML("beforeend",`<p style="margin-top:.8em"><strong>نوع الرابطة:</strong></p>`);
        mcq(p,[{t:"تساهمية أحادية",ok:1},{t:"تساهمية ثنائية"},{t:"تساهمية ثلاثية"},{t:"أيونية"}],"كل ذرة كلور تحتاج إلكتروناً واحداً فتتشاركان <mark>بزوج واحد</mark>."); }},
      {tag:"السؤال الثالث",q:"أجب عمّا يلي: أنا جزيء لا أفقد إلكترونات ولا أكتسبها، أتكوّن عندما تتشارك ذرّتان منّي بثلاثة أزواج من الإلكترونات. فمن أكون؟",render(p){
        mcq(p,[{t:"جزيء النيتروجين {{N2}}",ok:1},{t:"جزيء الأكسجين {{O2}}"},{t:"جزيء الهيدروجين {{H2}}"},{t:"جزيء الفلور {{F2}}"}],"ثلاثة أزواج مشتركة ← رابطة <mark>ثلاثية</mark> ← {{N≡N}} جزيء النيتروجين."); }}
    ]);
  }
  return {html,init};
}

/* ======================================================================
   تقويم نهاية الوحدة الثانية — الروابط الكيميائية (الأيونية، التساهمية) — ص 170–173
   ====================================================================== */
const TERMS=[
 {t:"مستوى التكافؤ",g:1,s:"مستوى الطاقة الخارجي للذرة الذي تُفقد منه الإلكترونات أو تنتقل إليه في التفاعل الكيميائي."},
 {t:"إلكترونات التكافؤ",g:1,s:"الإلكترونات الموجودة في أعلى مستوى طاقة ممتلئ جزئياً أو بشكل كامل بالإلكترونات في الذرة وتُستخدم في التفاعل والارتباط مع الذرات الأخرى."},
 {t:"التكافؤ",g:1,s:"عدد الإلكترونات التي تفقدها أو تكتسبها أو تشارك بها الذرة للوصول إلى حالة الاستقرار الإلكتروني."},
 {t:"الترتيب الإلكتروني النقطي",g:1,s:"الأشكال التي توضّح إلكترونات التكافؤ في صورة نقاط على رمز ذرة العنصر."},
 {t:"قاعدة الثمانية",g:1,s:"ميل ذرة العنصر إلى فقد أو اكتساب أو مشاركة إلكترونات مستوى التكافؤ للوصول إلى ثماني إلكترونات لتحقيق حالة الاستقرار المشابهة للغازات النبيلة."},
 {t:"الكاتيون",g:2,s:"ذرة العنصر عندما تفقد إلكتروناً أو أكثر."},
 {t:"الأنيون",g:2,s:"ذرة العنصر عندما تكتسب إلكتروناً أو أكثر."},
 {t:"الرابطة الأيونية",g:2,s:"قوّة التجاذب الإلكتروستاتيكي التي تربط الأيونات مختلفة الشحنة في المركب الأيوني."},
 {t:"قانون حفظ الشحنة",g:2,s:"مجموع الشحنات الكهربائية الكلّية للمواد المتفاعلة يساوي مجموع الشحنات الكهربائية الكلّية للمواد الناتجة."},
 {t:"الرابطة التساهمية",g:3,s:"الرابطة التي تتكوّن نتيجة تشارك زوج أو أكثر من الإلكترونات بين الذرّات."},
 {t:"الرابطة التساهمية الأحادية",g:3,s:"الرابطة التي تتكوّن عندما تشارك كل ذرة مكوّنة للرابطة بإلكترون واحد للوصول إلى حالة الاستقرار."},
 {t:"الرابطة التساهمية الثنائية",g:3,s:"الرابطة التي تتكوّن عندما تشارك كل ذرة مكوّنة للرابطة بإلكترونين للوصول إلى حالة الاستقرار."},
 {t:"الرابطة التساهمية الثلاثية",g:3,s:"الرابطة التي تتكوّن عندما تشارك كل ذرة مكوّنة للرابطة بثلاثة إلكترونات للوصول إلى حالة الاستقرار."}];

function LA(){
  const html=`
  <section class="hero c2-hero c2-ahero" id="c2Hero"><img class="bg" src="${A}hero_molecules.jpg" alt="" decoding="async">
    <div class="in"><a class="back" href="#lessons?u=chem2">‹ الدروس</a>
      <div class="c2-qhead big"><img src="${A}badge_unit.jpg" alt="شارة تقويم الوحدة" decoding="async"><div>
        <div class="kick">الكيمياء · الوحدة الثانية · ص 170</div>
        <h1>تقويم <span class="acc">الوحدة الثانية</span></h1></div></div>
      <p class="sub">الروابط الكيميائية (الأيونية، التساهمية). ست أسئلة بنفس أنواع أسئلة الكتاب. اختر إجابتك وتظهر النتيجة فوراً، والخيارات تتبدّل في كل محاولة.</p>
      <div class="hero-row"><div class="glass learn"><h3>كيف تعمل الصفحة؟</h3><ul><li>اضغط الخيار الذي تراه صحيحاً؛ يظهر الصواب أو الخطأ فوراً مع الإجابة الصحيحة.</li><li>تُحتسب الدرجة من أول اختيار لكل بند.</li><li>في آخر الصفحة تجد درجتك الكاملة وزر «أعد المحاولة».</li></ul></div>
        <div class="chips"><div class="glass chip"><span class="num"><b id="c2Tot">0</b><em>بنداً</em></span><span class="l">إجمالي البنود في التقويم</span></div>
          <div class="glass chip"><span class="num"><b id="c2Got">0</b><em>صحيحة</em></span><span class="l">إجاباتك الصحيحة حتى الآن</span></div></div></div>
      <button class="cta" type="button" data-go="c2Q1">ابدأ التقويم ↓</button></div></section>
  <div class="c2-abar" id="c2Bar"><span id="c2BarT">النتيجة: 0 / 0</span><i><b id="c2BarF"></b></i></div>
  <div class="c2-aq" id="c2Qs"></div>
  <section class="band band-dark c2-final" id="c2Final"><div class="in"><div class="kick">النتيجة النهائية</div>
    <h2 class="h2">درجتك: <span class="acc" id="c2Res">— / —</span></h2>
    <p class="lead" id="c2Msg">أجب عن البنود لتظهر نتيجتك هنا.</p>
    <button class="cta" type="button" id="c2Retry">أعد المحاولة بترتيب جديد ↻</button>
    ${credit("تقويم الوحدة الثانية · ص 170 ← ص 173")}</div></section>`;

  function init(S, root){
    const qs=root.querySelector("#c2Qs"); let ok=0, done=0, total=0;
    const refresh=()=>{
      root.querySelector("#c2Got").textContent=ok; root.querySelector("#c2Tot").textContent=total;
      root.querySelector("#c2BarT").textContent=`النتيجة: ${ok} / ${total} · أجبت عن ${done}`;
      root.querySelector("#c2BarF").style.width=(total?done/total*100:0)+"%";
      root.querySelector("#c2Res").textContent=`${ok} / ${total}`;
      if(done>=total && total){ const r=ok/total; root.querySelector("#c2Msg").textContent= r>=.9?"ممتاز! أتقنت الروابط الكيميائية.": r>=.7?"جيد جداً! راجع البنود الخاطئة في الدروس.": r>=.5?"جيد. أعد قراءة الدروس ثم حاول مرة أخرى.":"حاول مرة أخرى بعد مراجعة الدروس (1-1) إلى (2-1)."; }
      else root.querySelector("#c2Msg").textContent=`أجبت عن ${done} من ${total} بنداً.`;
    };
    /* بند اختيار واحد: يقفل بعد أول اختيار */
    function item(host,stem,opts,note){
      const o=shuffle(opts); total++;
      const d=document.createElement("div"); d.className="c2-it";
      d.innerHTML=`<div class="st">${T(stem)}</div><div class="choices c2-ch">${btnsHTML(o)}</div><div class="ans">${note?T(note):""}</div>`;
      host.appendChild(d);
      d.querySelector(".choices").addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b||d.dataset.done) return; d.dataset.done=1; done++;
        const good=!!o[+b.dataset.i].ok; if(good) ok++; b.classList.add(good?"ok":"bad"); d.classList.add(good?"good":"miss");
        $$(d,"button").forEach(x=>{ if(o[+x.dataset.i].ok) x.classList.add("ok"); x.disabled=true; });
        if(note) d.querySelector(".ans").classList.add("show"); refresh(); });
      return d;
    }
    function section(num,head,cls){ const s=document.createElement("section"); s.className="c2-q "+(cls||""); s.id="c2Q"+num;
      s.innerHTML=`<div class="in"><div class="c2-qn"><b>${num}</b></div><h2 class="c2-qh">${T(head)}</h2><div class="c2-qb"></div></div>`; qs.appendChild(s); return s.querySelector(".c2-qb"); }

    /* السؤال الأول */
    let h=section(1,"السؤال الأول: اختر الإجابة الصحيحة لكل عبارة من العبارات الآتية وذلك بوضع علامة (✓) في المربع المقابل لها:");
    [["1 – أحد العناصر التالية يميل لفقد إلكترونين للوصول إلى حالة الاستقرار:",[["{{<sub>8</sub>O}}"],["{{<sub>6</sub>C}}"],["{{<sub>12</sub>Mg}}",1],["{{<sub>16</sub>S}}"]],"المغنيسيوم {{=2,8,2}} يفقد إلكترونين ← {{Mg^2+}}."],
     ["2 – العنصر الذي تميل ذرته لاكتساب ثلاثة إلكترونات للوصول إلى حالة الاستقرار:",[["{{<sub>10</sub>Ne}}"],["{{<sub>13</sub>Al}}"],["{{<sub>8</sub>O}}"],["{{<sub>7</sub>N}}",1]],"النيتروجين {{=2,5}} يكتسب 3 إلكترونات ← {{N^3-}}."],
     ["3 – عدد إلكترونات التكافؤ لعناصر مجموعة الهالوجينات:",[["{{=7}}",1],["{{=5}}"],["{{=3}}"],["{{=1}}"]],"الهالوجينات هي المجموعة 17: <mark>7 إلكترونات</mark> تكافؤ."],
     ["4 – الترتيب الإلكتروني لأنيون الكلوريد ({{Cl^-}}) يشبه الترتيب الإلكتروني لعنصر:",[["{{<sub>18</sub>Ar}}",1],["{{<sub>10</sub>Ne}}"],["{{<sub>9</sub>F}}"],["{{<sub>2</sub>He}}"]],"{{Cl^-}} ترتيبه {{=2,8,8}} مثل الأرجون."],
     ["5 – كاتيون الصوديوم ({{Na^+}}) يشبه في ترتيبه الإلكتروني العنصر:",[["{{<sub>18</sub>Ar}}"],["{{<sub>17</sub>Cl}}"],["{{<sub>10</sub>Ne}}",1],["{{<sub>9</sub>F}}"]],"{{Na^+}} ترتيبه {{=2,8}} مثل النيون."]
    ].forEach(q=>item(h,q[0],q[1].map(o=>({t:o[0],ok:o[1]})),q[2]));

    /* السؤال الثاني */
    h=section(2,"السؤال الثاني: ضع علامة (✓) أمام العبارة الصحيحة وعلامة (✗) أمام العبارة غير الصحيحة فيما يلي:");
    [["1 – عندما تفقد الذرة إلكتروناً أو أكثر تتحول إلى أنيون.",0,"الذرة التي تفقد إلكترونات تصبح أيوناً <mark>موجباً (كاتيوناً)</mark> وليس أنيوناً."],
     ["2 – لتطبيق قاعدة الثمانية على عنصر الفوسفور {{<sub>15</sub>P}} فإنه يفقد (3) إلكترونات أثناء التفاعل.",0,"الفوسفور {{=2,8,5}} <mark>يكتسب 3 إلكترونات</mark> ليصبح {{=2,8,8}}."],
     ["3 – كلوريد الصوديوم الصلب لا يوصّل التيار الكهربائي.",1,"في الحالة الصلبة تكون الأيونات <mark>مقيّدة</mark> في الشبكة البلّورية فلا توصّل التيار."]
    ].forEach(q=>item(h,q[0],[{h:"✓ صحيحة",ok:q[1]===1},{h:"✗ غير صحيحة",ok:q[1]===0}],q[2]));

    /* السؤال الثالث */
    h=section(3,"السؤال الثالث: اكتب المصطلح العلمي الذي تدل عليه كل عبارة من العبارات الآتية:");
    TERMS.forEach((tm,i)=>{
      const same=TERMS.filter(x=>x.g===tm.g&&x!==tm), rest=TERMS.filter(x=>x.g!==tm.g&&x!==tm);
      const pool=shuffle(same).slice(0,3); while(pool.length<3) pool.push(shuffle(rest)[0]);
      item(h,`${i+1} – ${tm.s}`,[{t:tm.t,ok:1}].concat(pool.map(x=>({t:x.t}))));
    });

    /* السؤال الرابع */
    h=section(4,"السؤال الرابع: أكمل العبارات التالية بما تراه مناسباً:");
    item(h,"1 – جزيء الأكسجين {{O2}} يحتوي رابطة تساهمية ______.",[{t:"ثنائية",ok:1},{t:"أحادية"},{t:"ثلاثية"},{t:"أيونية"}],"كل ذرة أكسجين تشارك بإلكترونين ← <mark>رابطة ثنائية</mark> {{O=O}}.");
    item(h,"2 – الرابطة في مركب كلوريد البوتاسيوم هي رابطة ______.",[{t:"أيونية",ok:1},{t:"تساهمية أحادية"},{t:"تساهمية ثنائية"},{t:"تساهمية ثلاثية"}],"البوتاسيوم فلز والكلور لافلز، وينتقل إلكترون من {{K}} إلى {{Cl}} ← <mark>رابطة أيونية</mark>.");

    /* السؤال الخامس */
    h=section(5,"السؤال الخامس: أجب عمّا يلي:");
    h.insertAdjacentHTML("beforeend",`<p class="c2-sub">1 – أمامك ذرتان A و B:</p>
      <div class="c2-ab rv on"><img src="${A}mg_n_atoms.jpg" alt="ذرتا المغنيسيوم والنيتروجين" loading="lazy" decoding="async"><b class="bb" style="left:28%">B</b><b class="bb" style="left:81%">A</b><small>الذرة A: النيتروجين {{N}} (يمين) · الذرة B: المغنيسيوم {{Mg}} (يسار)</small></div>`.replace(/\{\{([^}]+)\}\}/g,'<span class="ltr">$1</span>'));
    const tb=document.createElement("div"); tb.className="c2-tbw"; tb.innerHTML=`<table class="c2-tb c2-q5"><thead><tr><th>وجه المقارنة</th><th>A</th><th>B</th></tr></thead><tbody></tbody></table>`; h.appendChild(tb);
    const tbody=tb.querySelector("tbody");
    const rows=[
      ["عدد إلكترونات التكافؤ",[[{t:"{{=3}}"},{t:"{{=5}}",ok:1},{t:"{{=7}}"},{t:"{{=8}}"}],[{t:"{{=1}}"},{t:"{{=2}}",ok:1},{t:"{{=3}}"},{t:"{{=8}}"}]],"A: النيتروجين {{=2,5}} ← 5 · B: المغنيسيوم {{=2,8,2}} ← 2"],
      ["الترتيب الإلكتروني النقطي",[
         [{h:lw("N",{t:2,r:1,b:1,l:1},{fs:"1.5em"}),ok:1},{h:lw("N",{r:1},{fs:"1.5em"})},{h:lw("N",{t:2,r:2,b:2,l:2},{fs:"1.5em"})},{h:lw("N",{t:1,r:1,l:1},{fs:"1.5em"})}],
         [{h:lw("Mg",{r:1,l:1},{fs:"1.5em"}),ok:1},{h:lw("Mg",{r:1},{fs:"1.5em"})},{h:lw("Mg",{t:2,b:2},{fs:"1.5em"})},{h:lw("Mg",{t:2,r:2,b:2,l:2},{fs:"1.5em"})}]],""],
      ["نوع الأيون المتكوّن (كاتيون – أنيون)",[[{t:"أنيون",ok:1},{t:"كاتيون"}],[{t:"كاتيون",ok:1},{t:"أنيون"}]],"النيتروجين يكتسب 3 ← {{N^3-}} أنيون · المغنيسيوم يفقد 2 ← {{Mg^2+}} كاتيون"]];
    rows.forEach(r=>{ const tr=document.createElement("tr"); tr.innerHTML=`<td class="h">${T(r[0])}</td><td class="c"></td><td class="c"></td>`; tbody.appendChild(tr);
      [0,1].forEach(ci=>{ const o=shuffle(r[1][ci]); total++; const td=tr.children[ci+1]; td.innerHTML=`<div class="choices c2-ch sm">${btnsHTML(o)}</div>`;
        td.querySelector(".choices").addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b||td.dataset.done) return; td.dataset.done=1; done++; const good=!!o[+b.dataset.i].ok; if(good) ok++;
          b.classList.add(good?"ok":"bad"); $$(td,"button").forEach(x=>{ if(o[+x.dataset.i].ok) x.classList.add("ok"); x.disabled=true; }); refresh(); }); }); });
    h.insertAdjacentHTML("beforeend",`<p class="c2-sub" style="margin-top:1.2em">2 –</p>`);
    item(h,"نوع الرابطة المتكوّنة في {{NaCl}}:",[{t:"أيونية",ok:1},{t:"تساهمية"}],"فلز + لافلز ← <mark>أيونية</mark>.");
    item(h,"نوع الرابطة المتكوّنة في {{H2O}}:",[{t:"تساهمية",ok:1},{t:"أيونية"}],"الهيدروجين والأكسجين كلاهما لافلز ← <mark>تساهمية</mark>.");

    /* السؤال السادس */
    h=section(6,"السؤال السادس: أجب عمّا يلي: وضّح بطريقة الترتيب النقطي كيفية ارتباط:");
    function sol(host,title,eq,note){ host.insertAdjacentHTML("beforeend",`<div class="c2-rv"><button type="button" class="c2-rvt">${title}</button><div class="c2-rvbody">${T(eq+(note||""))}</div></div>`); }
    h.insertAdjacentHTML("beforeend",`<p class="c2-sub">1 – الليثيوم مع الفلور لتكوين فلوريد الليثيوم.</p>`);
    item(h,"ما نوع الرابطة؟",[{t:"أيونية",ok:1},{t:"تساهمية أحادية"},{t:"تساهمية ثنائية"}]);
    item(h,"ما الذي يحدث بين الذرتين؟",[{t:"ينتقل إلكترون واحد من {{Li}} إلى {{F}}",ok:1},{t:"ينتقل إلكترون واحد من {{F}} إلى {{Li}}"},{t:"تتشاركان بزوج من الإلكترونات"},{t:"ينتقل إلكترونان من {{Li}} إلى {{F}}"}],"{{Li}} {{=2,1}} يفقد إلكتروناً ← {{Li^+}}، و{{F}} {{=2,7}} يكتسبه ← {{F^-}}.");
    item(h,"ما صيغة المركب الناتج؟",[{t:"{{LiF}}",ok:1},{t:"{{Li2F}}"},{t:"{{LiF2}}"},{t:"{{Li2F2}}"}],"{{LiF}}: فلوريد الليثيوم.");
    sol(h,"اعرض الحل بالترتيب النقطي",ionicEq("Li","F","1.6em").html,"<p>نوع الرابطة: <mark>أيونية</mark> · المركب: فلوريد الليثيوم {{LiF}}.</p>");
    h.insertAdjacentHTML("beforeend",`<p class="c2-sub" style="margin-top:1.4em">2 – ذرّتي النيتروجين لتكوين جزيء النيتروجين.</p>`);
    item(h,"ما نوع الرابطة؟",[{t:"تساهمية ثلاثية",ok:1},{t:"تساهمية أحادية"},{t:"تساهمية ثنائية"},{t:"أيونية"}]);
    item(h,"كم زوجاً من الإلكترونات يشترك بين الذرتين؟",[{t:"3 أزواج",ok:1},{t:"زوج واحد"},{t:"زوجان"},{t:"4 أزواج"}],"كل ذرة {{=2,5}} تحتاج 3 إلكترونات ← 3 أزواج مشتركة.");
    sol(h,"اعرض الحل بالترتيب النقطي",covEq("N",[{t:2,r:1,b:1,l:1},{t:2,r:1,b:1,l:1}],[{t:2},{t:2}],3,["2,5","2,8"],"1.6em"),"<p>الرابطة <mark>تساهمية ثلاثية</mark> · الجزيء {{N2}}.</p>");

    refresh();
    root.querySelector("#c2Retry").onclick=()=>{ SCIChem2.mount("a-chem2",S.app,S.host); S.app.scrollTop=0; };
  }
  return {html,init};
}

/* ================= التركيب والتسجيل ================= */
const REG={b11:L11,b12:L12,b13:L13,b21:L21,"a-chem2":LA};
function mount(id, app, host){
  host=host||app;
  if(CUR){ CUR.off.forEach(f=>{ try{f();}catch(_){} }); CUR=null; }
  SCENES.length=0;
  const S={app,host,off:[],scenes:[]}; CUR=S;
  const lesson=REG[id](); 
  host.innerHTML=`<div class="ff c2" id="c2root"><div class="ff-progress"><i id="c2Prog"></i></div>${T(lesson.html)}</div>`;
  app.scrollTop=0;
  const root=host.querySelector("#c2root"), prog=root.querySelector("#c2Prog");
  const setH=()=>root.style.setProperty("--H",(app.clientHeight||760)+"px");
  setH();
  lesson.init(S,root); wire(S,root); observe(S,root);
  let raf=0;
  const tick=()=>{ raf=0; const max=app.scrollHeight-app.clientHeight; prog.style.width=(max>0?app.scrollTop/max*100:0).toFixed(1)+"%";
    S.scenes.forEach(sc=>{ sc.measure(); sc.update(false); }); };
  const onScroll=()=>{ if(!raf) raf=requestAnimationFrame(tick); };
  const refreshAll=()=>{ setH(); S.scenes.forEach(sc=>{ sc.measure(); sc.update(true); }); };
  const onResize=()=>{ refreshAll(); };
  app.addEventListener("scroll",onScroll,{passive:true}); window.addEventListener("resize",onResize);
  S.off.push(()=>{ app.removeEventListener("scroll",onScroll); window.removeEventListener("resize",onResize); S.scenes.forEach(sc=>sc.stop&&sc.stop()); cancelAnimationFrame(raf); });
  refreshAll();
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(refreshAll);
  root.querySelectorAll("img").forEach(im=>{ if(!im.complete) im.addEventListener("load",()=>{ S.scenes.forEach(sc=>sc.measure()); },{once:true}); });
  return S;
}
/* بطاقة التقويم في شبكة الدروس (دون تعديل data.js) */
(function(){
  try{
    if(typeof SCI!=="undefined" && SCI.lessons && !SCI.lessons.some(l=>l.id==="a-chem2")){
      SCI.lessons.push({id:"a-chem2",unit:"chem2",code:"تقويم",title:"الوحدة الثانية",page:170,pdf:171,thumb:"../lessons/chem2/thumb_eval.jpg",
        steps:[{img:"seq/ionic-lattice.jpg",caption:"تقويم نهاية الوحدة الثانية",note:"تقويم نهاية الوحدة الثانية"}]});
    }
  }catch(_){}
})();
/* تسجيل في سجل الدروس المشترك إن وُجد (SCI_LESSONS)، وإلا يعمل الربط المباشر في app.js */
(function(){
  const Q=(window.SCI_LESSONS_QUEUE=window.SCI_LESSONS_QUEUE||[]);
  Object.keys(REG).forEach(id=>Q.push([id,{unit:"chem2",
    render(container){ mount(id, document.getElementById("app")||container, container); },
    destroy(){ if(CUR){ CUR.off.forEach(f=>{ try{f();}catch(_){} }); CUR=null; } }}]));
})();
window.SCIChem2 = { mount, has:id=>Object.prototype.hasOwnProperty.call(REG,id), ids:Object.keys(REG) };
})();
