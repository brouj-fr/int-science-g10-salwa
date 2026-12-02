/* دروس الفيزياء (SC101 — الوحدة الأولى: الحركة) — صفحات سردية بأسلوب «السقوط الحُر».
   ملف مستقل: يضيف window.SCIPhys ولا يغيّر ملفات الزملاء. JS خالص، يعمل دون اتصال عبر file://.
   المكونات المشتركة هنا بادئتها phys/lp حتى لا تتعارض مع غيرها. */
(function(){
  "use strict";
  const A = "assets/lessons/phys/";
  const reduce = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const clamp = (x,a,b)=>Math.min(b,Math.max(a,x));
  const lerp = (a,b,k)=>a+(b-a)*k;
  const fmt = (x,d)=>(Math.abs(x)<1e-9?0:x).toFixed(d);
  function shuffle(a){ const b=a.slice(); for(let i=b.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [b[i],b[j]]=[b[j],b[i]]; } return b; }
  const SVGNS = "http://www.w3.org/2000/svg";
  const LESSONS = {};
  let off = null;

  /* ---------- أدوات التأليف ---------- */
  const H = {
    A,
    fig(src,cap,alt,cls){ return `<figure class="fig rv ${cls||""}"><img src="${A}${src}" alt="${alt||""}" loading="lazy" decoding="async">${cap?`<figcaption>${cap}</figcaption>`:""}</figure>`; },
    co(type,tag,html,cls){ return `<div class="co co-${type} rv ${cls||""}"><span class="tag">${tag}</span>${html}</div>`; },
    rev(html,label){ return `<button class="lp-rev" type="button" aria-expanded="false">${label||"أظهر الحل"}</button><div class="lp-sol">${html}</div>`; },
    eq(s){ return `<div class="eq">${s}</div>`; },
    sol(s){ return `<div class="sol">${s}</div>`; },
    kick(s){ return `<div class="kick">${s}</div>`; },
    h2(s){ return `<h2 class="h2 rv">${s}</h2>`; },
    lead(s){ return `<p class="lead rv">${s}</p>`; },
    quote(img,q,who){ return `<div class="lp-quote rv"><img src="${A}${img}" alt="${who}" loading="lazy"><div><q>${q}</q><cite>${who}</cite></div></div>`; },
    table(head,rows,o){ o=o||{};
      const ltr=o.ltr||[];
      return `<div class="lp-scroll-x rv"><table class="lp-table">${o.cap?`<caption>${o.cap}</caption>`:""}<thead><tr>${head.map((h,i)=>`<th class="${ltr.includes(i)?"ltr":""}">${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td class="${ltr.includes(i)?"ltr":""}">${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`; },
    hrow(id,cards,hint){
      return `<div class="hrow-wrap"><div class="hrow" id="${id}" tabindex="0" aria-label="بطاقات">${cards.map(c=>
        `<article class="hcard"><img class="${c.contain?"contain":""}" src="${A}${c.img}" alt="${c.alt||""}" loading="lazy"><div class="b"><h3>${c.h}</h3>${c.num?`<div class="num">${c.num}</div>`:""}${c.p}</div></article>`).join("")}</div>
        <div class="hnav"><button type="button" data-row="${id}" data-dir="-1" aria-label="السابق">›</button><span class="hint">${hint||(cards.length+" بطاقات — اسحب جانبياً")}</span><button type="button" data-row="${id}" data-dir="1" aria-label="التالي">‹</button></div></div>`; },
    hero(o){
      return `<section class="hero"><img class="bg" src="${A}${o.bg}" alt="">
        <div class="in">
          <a class="back" href="#lessons?u=phys">‹ الدروس</a>
          <div class="kick">${o.kick}</div>
          <h1 class="${o.long?"long":""}">${o.title}</h1>
          <p class="sub">${o.sub}</p>
          <div class="hero-row">
            <div class="glass learn"><h3>${o.learnTitle||"ماذا ستتعلم؟"}</h3><ul>${o.learn.map(x=>`<li>${x}</li>`).join("")}</ul></div>
            <div class="chips">${o.chips.map(c=>`<div class="glass chip"><span class="num"><b data-count="${c.n}" data-dec="${c.dec||0}">${(+c.n).toFixed(c.dec||0)}</b><em>${c.u||""}</em></span><span class="l">${c.l}</span></div>`).join("")}</div>
          </div>
          <button class="cta" type="button" data-go="next">ابدأ الدرس ↓</button>
        </div></section>`; },
    qa(kick){ return `<section class="band band-cream"><div class="in">
        <div class="kick">${kick||"أنت الفيزيائي"}</div>
        <h2 class="h2 rv">تأكد من <span class="acc">فهمك</span></h2>
        <p class="lead rv">اضغط <b>+</b> لفتح السؤال، ثم اختر إجابتك أو اكشف الحل.</p>
        <div class="lp-qa"></div>
        <p class="endnote" data-endnote></p>
      </div></section>`; },
    /* مسرح يتحرّك بالتمرير */
    track(id,len,inner,label){ return `<section class="lp-track" id="${id}" style="--len:${len}" aria-label="${label||""}"><div class="lp-stage">${inner}</div></section>`; },
    ctl(id,lab){ return `<div class="lp-ctl"><button class="play" type="button" data-play>${"شغّل"}</button><input type="range" min="0" max="1000" value="0" data-slider aria-label="${lab||"التقدّم"}"></div>`; }
  };

  /* ---------- SVG helpers ---------- */
  function svgEl(tag,attrs,parent){ const e=document.createElementNS(SVGNS,tag); for(const k in attrs) e.setAttribute(k,attrs[k]); if(parent) parent.appendChild(e); return e; }
  function arrowHead(x1,y1,x2,y2,s){ const a=Math.atan2(y2-y1,x2-x1); s=s||14;
    return `M${x2},${y2} L${x2-s*Math.cos(a-0.45)},${y2-s*Math.sin(a-0.45)} M${x2},${y2} L${x2-s*Math.cos(a+0.45)},${y2-s*Math.sin(a+0.45)}`; }
  /* محاور رسم بياني: يرجع دوال التحويل */
  function axes(svg,o){
    const W=o.W||420,Hh=o.H||300,m=o.m||{l:52,r:18,t:20,b:44};
    svg.setAttribute("viewBox",`0 0 ${W} ${Hh}`);
    const X=v=>m.l+(v-o.x0)/(o.x1-o.x0)*(W-m.l-m.r), Y=v=>Hh-m.b-(v-o.y0)/(o.y1-o.y0)*(Hh-m.t-m.b);
    const g=svgEl("g",{},svg);
    (o.xt||[]).forEach(v=>{ svgEl("line",{x1:X(v),x2:X(v),y1:Y(o.y0),y2:Y(o.y1),class:"gr"},g); const t=svgEl("text",{x:X(v),y:Hh-m.b+20,"text-anchor":"middle",class:"tk"},g); t.textContent=v; });
    (o.yt||[]).forEach(v=>{ svgEl("line",{x1:X(o.x0),x2:X(o.x1),y1:Y(v),y2:Y(v),class:"gr"},g); const t=svgEl("text",{x:m.l-8,y:Y(v)+5,"text-anchor":"end",class:"tk"},g); t.textContent=v; });
    svgEl("path",{d:`M${X(o.x0)},${Y(o.y0)} H${X(o.x1)+10} ${arrowHead(X(o.x0),Y(o.y0),X(o.x1)+10,Y(o.y0),9)}`,class:"ax"},g);
    svgEl("path",{d:`M${X(o.x0)},${Y(o.y0)} V${Y(o.y1)-10} ${arrowHead(X(o.x0),Y(o.y0),X(o.x0),Y(o.y1)-10,9)}`,class:"ax"},g);
    const xl=svgEl("text",{x:W-m.r,y:Hh-6,"text-anchor":"end",class:"al"},g); xl.textContent=o.xl||"";
    const yl=svgEl("text",{x:m.l+6,y:m.t-4>12?m.t-4:14,"text-anchor":"start",class:"al"},g); yl.textContent=o.yl||"";
    return {X,Y,g,W,H:Hh,m};
  }

  /* ---------- count-up ---------- */
  function countUp(el){
    const to=parseFloat(el.dataset.count), dec=+el.dataset.dec||0;
    const out=v=>{ el.textContent = dec===0 && Math.abs(to)>=10000 ? Math.round(v).toLocaleString("en-US") : v.toFixed(dec); };
    if(reduce){ out(to); return; }
    const t0=performance.now(), D=1300;
    (function f(now){ const k=clamp((now-t0)/D,0,1), e=1-Math.pow(1-k,3); out(to*e); if(k<1) requestAnimationFrame(f); })(t0);
  }

  /* ---------- تأكد من فهمك ---------- */
  function buildQA(host,items){
    if(!host||!items) return;
    items.forEach((it,k)=>{
      const d=document.createElement("div"); d.className="qa rv";
      d.innerHTML=`<button class="qa-h" type="button" aria-expanded="false"><span class="qa-tag">${it.tag}</span><span class="qa-q">${it.q}</span><span class="qa-plus" aria-hidden="true">+</span></button><div class="qa-p"></div>`;
      host.appendChild(d);
      const p=d.querySelector(".qa-p");
      if(it.type==="mcq"){
        const opts=shuffle(it.opts.map((t,i)=>({t,ok:i===0})));
        p.innerHTML=`<div class="choices">${opts.map((o,i)=>`<button type="button" data-i="${i}" ${it.rtl?'style="direction:rtl"':""}>${o.t}</button>`).join("")}</div><div class="ans">${it.ans||""}</div>`;
        const ans=p.querySelector(".ans");
        p.querySelectorAll(".choices button").forEach(b=>b.onclick=()=>{
          const o=opts[+b.dataset.i]; b.classList.add(o.ok?"ok":"bad");
          p.querySelectorAll(".choices button").forEach(x=>{ if(opts[+x.dataset.i].ok) x.classList.add("ok"); });
          if(it.ans) ans.classList.add("show");
        });
      } else if(it.type==="tf"){
        p.innerHTML=`<div class="tf">${it.items.map((x,i)=>`<div class="row" data-i="${i}"><span class="s">${i+1}. ${x.s}</span><button type="button" data-v="1" aria-label="صحيحة">✓</button><button type="button" data-v="0" aria-label="غير صحيحة">✗</button></div><div class="ans" data-a="${i}"><strong>${x.ok?"صحيحة":"غير صحيحة"}:</strong> ${x.why}</div>`).join("")}</div>`;
        p.querySelectorAll(".tf .row").forEach(row=>{
          const i=+row.dataset.i;
          row.querySelectorAll("button").forEach(b=>b.onclick=()=>{
            const good=(b.dataset.v==="1")===it.items[i].ok; b.classList.add(good?"ok":"bad");
            if(!good) row.querySelector(`button[data-v="${it.items[i].ok?1:0}"]`).classList.add("ok");
            p.querySelector(`.ans[data-a="${i}"]`).classList.add("show");
          });
        });
      } else {
        p.innerHTML=(it.pre||"")+H.rev(it.ans, it.btn||"أظهر الإجابة");
      }
      d.querySelector(".qa-h").onclick=function(){ const o=d.classList.toggle("open"); this.setAttribute("aria-expanded",o); };
    });
  }

  /* ---------- التركيب ---------- */
  function mount(app,id){
    if(off) off();
    const def=LESSONS[id]; if(!def) return;
    app.innerHTML = `<div class="ff lp" id="lp-${id}"><div class="ff-progress"><i></i></div>${def.html(H)}</div>`;
    app.scrollTop = 0;
    const root = app.querySelector(".lp"), $=s=>root.querySelector(s), $$=s=>Array.from(root.querySelectorAll(s));
    buildQA($(".lp-qa"), def.qa);
    const en=$("[data-endnote]"); if(en&&def.pages){ en.innerHTML=`صفحات الدرس في الكتاب: <a href="#book/${def.pages[0]+1}">ص ${def.pages[0]}</a> ← <a href="#book/${def.pages[1]+1}">ص ${def.pages[1]}</a> · <a href="#lessons?u=phys">العودة إلى دروس الفيزياء</a>`; }
    const bar=$(".ff-progress i");

    let Hh=app.clientHeight||760;
    function setH(){ Hh=app.clientHeight||760; root.style.setProperty("--H",Hh+"px"); }
    setH();

    /* أزرار عامة */
    $$("[data-go='next']").forEach(b=>b.onclick=()=>{ const n=root.querySelector(".hero").nextElementSibling; if(n) app.scrollTo({top:n.offsetTop,behavior:reduce?"auto":"smooth"}); });
    root.addEventListener("click",e=>{
      const r=e.target.closest(".lp-rev"); if(r){ const s=r.nextElementSibling; const o=s.classList.toggle("show"); r.setAttribute("aria-expanded",o); r.dataset.l=r.dataset.l||r.textContent; r.textContent=o?"إخفاء":r.dataset.l; return; }
      const n=e.target.closest("[data-row]"); if(n){ const row=root.querySelector("#"+n.dataset.row); const w=(row.firstElementChild.getBoundingClientRect().width+22); row.scrollBy({left:(+n.dataset.dir)*w*(-1),behavior:reduce?"auto":"smooth"}); }
    });

    /* المسارح المتحرّكة بالتمرير */
    const scr=[];
    (def.scrubs||[]).forEach(sd=>{
      const track=$(sd.sel); if(!track) return;
      const stage=track.querySelector(".lp-stage");
      const s0=sd.s0==null?0.03:sd.s0, s1=sd.s1==null?0.9:sd.s1;
      const api=sd.init(stage,{H,A,svgEl,arrowHead,axes,clamp,lerp,fmt,reduce,root,app});
      const o={track,stage,api,s0,s1,key:"",slider:stage.querySelector("[data-slider]"),play:stage.querySelector("[data-play]"),dur:sd.dur||5200,anim:0};
      scr.push(o);
    });
    const tTop=o=>o.track.getBoundingClientRect().top-app.getBoundingClientRect().top+app.scrollTop;
    const span=o=>Math.max(1,o.track.offsetHeight-Hh);
    const pOf=o=>clamp((app.scrollTop-tTop(o))/span(o),0,1);
    const scrollFor=(o,tp)=>tTop(o)+(o.s0+tp*(o.s1-o.s0))*span(o);
    function renderAll(force){
      scr.forEach(o=>{
        const tr=o.track.getBoundingClientRect(), ar=app.getBoundingClientRect();
        if(!force && (tr.bottom<ar.top-50 || tr.top>ar.bottom+50)) return;
        const p=pOf(o), tp=clamp((p-o.s0)/(o.s1-o.s0),0,1);
        const key=Math.round(p*3000)+"|"+o.W+"|"+o.H;
        if(key===o.key && !force) return; o.key=key;
        o.api.render(tp,p);
        if(o.slider) o.slider.value=Math.round(tp*1000);
      });
      const maxS=app.scrollHeight-app.clientHeight;
      bar.style.width=(maxS>0?app.scrollTop/maxS*100:0).toFixed(1)+"%";
    }
    function layoutAll(){ setH(); scr.forEach(o=>{ o.W=o.stage.clientWidth; o.H=o.stage.clientHeight; if(o.api.layout) o.api.layout(o.W,o.H); o.key=""; }); renderAll(true); }
    function stopAnim(o){ if(o.anim){ cancelAnimationFrame(o.anim); o.anim=0; } if(o.play) o.play.textContent="شغّل"; }
    scr.forEach(o=>{
      if(o.slider) o.slider.addEventListener("input",()=>{ stopAnim(o); app.scrollTop=scrollFor(o,+o.slider.value/1000); });
      if(o.play) o.play.addEventListener("click",()=>{
        if(o.anim){ stopAnim(o); return; }
        if(reduce){ app.scrollTop=scrollFor(o,1); return; }
        let tp0=clamp((pOf(o)-o.s0)/(o.s1-o.s0),0,1); if(tp0>=0.995) tp0=0;
        app.scrollTop=scrollFor(o,tp0);
        const D=(1-tp0)*o.dur+1, t0=performance.now(); o.play.textContent="إيقاف";
        (function f(now){ const k=clamp((now-t0)/D,0,1); app.scrollTop=scrollFor(o,tp0+(1-tp0)*k); if(k<1) o.anim=requestAnimationFrame(f); else stopAnim(o); })(t0);
      });
    });
    const stopAll=()=>scr.forEach(o=>{ if(o.anim) stopAnim(o); });
    ["wheel","touchstart","keydown"].forEach(ev=>app.addEventListener(ev,stopAll,{passive:true}));

    let ticking=false;
    function onScroll(){ if(ticking) return; ticking=true; requestAnimationFrame(()=>{ ticking=false; if(!document.body.contains(root)){ off&&off(); return; } renderAll(false); }); }
    let rT=0; function onResize(){ clearTimeout(rT); rT=setTimeout(layoutAll,80); }
    app.addEventListener("scroll",onScroll,{passive:true});
    window.addEventListener("resize",onResize);

    /* ظهور تدريجي + count-up */
    if("IntersectionObserver" in window){
      const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add("on"); io.unobserve(e.target); } }),{root:app,threshold:0.08});
      $$(".rv").forEach(n=>io.observe(n));
      const io2=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ countUp(e.target); io2.unobserve(e.target); } }),{root:app,threshold:0.4});
      $$("[data-count]").forEach(n=>io2.observe(n));
    } else { $$(".rv").forEach(n=>n.classList.add("on")); }

    if(def.init) def.init(root,{H,A,svgEl,arrowHead,axes,clamp,lerp,fmt,shuffle,reduce,app});

    off=()=>{ app.removeEventListener("scroll",onScroll); window.removeEventListener("resize",onResize); ["wheel","touchstart","keydown"].forEach(ev=>app.removeEventListener(ev,stopAll)); stopAll(); off=null; };
    layoutAll();
    if(document.fonts&&document.fonts.ready) document.fonts.ready.then(()=>{ if(document.body.contains(root)) layoutAll(); });
    $$(".lp-stage img").forEach(im=>{ if(!im.complete) im.addEventListener("load",()=>{ if(document.body.contains(root)) layoutAll(); },{once:true}); });
  }

  function register(id,def){ LESSONS[id]=def; }

  /* ======================= من وطني — كويت سات-1 (ص 18–19) ======================= */
  register("home-kw",{
    pages:[18,19],
    html:(H)=>`
    ${H.hero({bg:"earth.jpg",kick:"من وطني · الوحدة الأولى: الحركة",long:true,
      title:`كويت سات-1<br><span class="acc">طموح يعانق السماء</span>`,
      sub:"نجحت الكويت في حجز مقعدٍ لها بين النجوم! مرّر الصفحة لتعرف كيف حصل ذلك.",
      learnTitle:"في هذه الصفحة",
      learn:["الفيزياء قوة داعمة لإنجازات الوطن","قصة القمر الاصطناعي «كويت سات-1»","المفاهيم الفيزيائية الحاضرة في هذا الإنجاز"],
      chips:[{n:2023,l:"مطلع عام الإطلاق"},{n:1,l:"أول قمر اصطناعي كويتي"}]})}

    <section class="band band-cream"><div class="in cols">
      <div class="rv">
        ${H.kick("من الكتاب · ص 18")}
        <h2 class="h2">مقعدٌ للكويت <span class="acc">بين النجوم</span></h2>
        <p class="lead">هل أخبرك كيف حصل ذلك؟ <strong>الفيزياء ليست مجرد معادلات وقوانين</strong> كما يظن البعض!</p>
        <p>فهي <mark>القوة الداعمة</mark> التي مكّنت سواعد شباب الكويت من إطلاق «كويت سات-1»، <strong>أول قمر اصطناعي كويتي</strong> في المدار الفضائي للأرض، وبكل فخر.</p>
        ${H.co("imp","مهم",`<p>فلا شيء مستحيل بالفيزياء <mark>(لغة الكون)</mark>؛ فبالعلم والإرادة وبسواعد أبناء الوطن الأوفياء تحقّق هذا الحلم.</p>`)}
      </div>
      ${H.fig("kw_sat_logo.jpg","شعار مهمة «كويت سات-1» (من الكتاب ص 18).","شعار كويت سات-1","small contain")}
    </div></section>

    <section class="band band-dark"><div class="in cols">
      <div class="rv">
        ${H.kick("منتج كويتي من العيار الثقيل")}
        <h2 class="h2">صُنع <span class="acc">بأيدٍ كويتية</span></h2>
        <p>بدعم من <strong>مؤسسة الكويت للتقدم العلمي</strong> وبسواعد شباب <strong>جامعة الكويت</strong>، انطلق القمر «كويت سات-1» في <mark>مطلع عام 2023</mark>، ليكون عيناً للكويت من الفضاء.</p>
        <p>فهو ثمرة إبداع فيزيائيين ومهندسين كويتيين ألهمتهم الفيزياء، واقتنعوا بإمكانية امتلاك المستقبل بتطبيق قوانين الفيزياء التي ستراها في هذا الكتاب، وربما تودّ تطبيقها مستقبلاً كما فعلوا هم!</p>
      </div>
      <figure class="fig rv small"><div style="background:#fff;padding:18px;display:grid;place-items:center"><img src="${H.A}kw_cubesat.png" alt="هيكل قمر اصطناعي صغير" loading="lazy" style="max-height:420px;width:auto"></div>
        <figcaption>هيكل قمر اصطناعي صغير من النوع الذي تُبنى عليه الأقمار الطلابية (من الكتاب ص 19).</figcaption></figure>
    </div></section>

    <section class="band band-cream" style="padding-bottom:24px"><div class="in">
      ${H.kick("مرّر الصفحة أو اضغط «شغّل»")}
      ${H.h2(`مفاهيم حاضرة <span class="acc">في هذا الإنجاز</span>`)}
      ${H.lead("تابع القمر وهو يدور حول الأرض: في كل جزء من مداره يظهر مفهوم فيزيائي كان حاضراً في نجاح المهمة.")}
    </div></section>
    ${H.track("kwOrbit",4.2,`
      <div class="lp-orbit-bg"></div>
      <img class="lp-earth" src="${H.A}earth.jpg" alt="الأرض من الفضاء">
      <svg class="lp-svgover" aria-hidden="true"><ellipse class="orbit"/><path class="vecw"/><path class="vel"/></svg>
      <img class="lp-sprite" src="${H.A}kw_cubesat.png" alt="القمر الاصطناعي">
      <div class="lp-cap" data-v>v</div>
      <aside class="glass lp-steps" data-steps>
        <h3 data-h></h3><p data-p></p>
        ${H.ctl("kwOrbitCtl","موضع القمر في مداره")}
      </aside>
      <div class="lp-dots"><i></i><i></i><i></i></div>`,"القمر الاصطناعي في مداره")}

    <section class="band band-imm"><img class="bg" src="${H.A}earth.jpg" alt="" loading="lazy"><div class="in">
      ${H.kick("من الكتاب · ص 19")}
      <h2 class="h2 rv">وطنك <span class="acc">بانتظارك</span></h2>
      <p class="lead rv">هذه المفاهيم موجودة بالكتاب الذي بين يديك، ودراستك لمفاهيم الفيزياء الجميلة اليوم هي <mark>الخطوة الأولى</mark> لتصبح أنت بعقلك العبقري من سيبني أو يقود أو يقوم بالصيانة الدورية لـ«كويت سات-2» أو ما بعده.</p>
      <p class="rv">فمجد وطنك بانتظارك لتخطّ وترسم طريقك نحوه بإنجازك العلمي، حاملاً علم وطنك الغالي إلى أعلى مدى من الإبداع.</p>
      <div class="glass rv" style="padding:18px 24px;margin-top:20px;text-align:center"><p style="font-weight:900;font-size:clamp(22px,2.6vw,38px);margin:0;line-height:1.5">«بالفيزياء نفهم العالم.. <span style="color:var(--acc2)">وبالإرادة نرفع اسم الكويت عالياً</span>»</p></div>
    </div></section>
    ${H.qa("فكّر")}`,
    scrubs:[{sel:"#kwOrbit",dur:7000,init(stage,c){
      const earth=stage.querySelector(".lp-earth"), sat=stage.querySelector(".lp-sprite"), svg=stage.querySelector("svg");
      const ell=svg.querySelector(".orbit"), vel=svg.querySelector(".vel"), velw=svg.querySelector(".vecw");
      const vlab=stage.querySelector("[data-v]"), steps=stage.querySelector("[data-steps]"), hh=steps.querySelector("[data-h]"), pp=steps.querySelector("[data-p]");
      const dots=stage.querySelectorAll(".lp-dots i");
      const S=[
        {h:"1 · دقة القياس",p:"الدقة المتناهية التي صُمّمت بها أجهزة القمر الاصطناعي: كل جزء يُقاس ويُصنع بدقة عالية جداً."},
        {h:"2 · مفهوم الحركة",p:"المسارات المحسوبة التي سلكها الصاروخ ليضع القمر في مساره الصحيح، ثم حركة القمر في مداره حول الأرض. لاحظ أن <b>اتجاه السرعة v</b> مماسّ للمدار دائماً."},
        {h:"3 · لغة الأرقام",p:"البيانات والصور التي يرسلها القمر، ويقوم المختصون بدراستها لحماية بيئتنا ولتطوير أبحاثنا."}];
      let L={};
      function layout(W,Hh){
        const narrow=W<700;
        const iw = narrow ? Math.min(W*1.05, Hh*0.62) : Math.min(W*0.5, Hh*0.95);
        const ih = iw*1034/1313;
        const ecx = narrow ? W*0.5 : W*0.36, ecy = narrow ? Hh*0.66 : Hh*0.52;
        const ix=ecx-iw*0.5, iy=ecy-ih*0.475;
        earth.style.cssText=`width:${iw}px;height:${ih}px;left:${ix}px;top:${iy}px`;
        const R=iw*0.30;
        L={W,Hh,narrow,cx:ecx,cy:ecy,R,rx:R*(narrow?1.45:1.62),ry:R*(narrow?1.22:1.25),sh:R*(narrow?0.42:0.36)};
        ell.setAttribute("cx",L.cx); ell.setAttribute("cy",L.cy); ell.setAttribute("rx",L.rx); ell.setAttribute("ry",L.ry);
        svg.setAttribute("viewBox",`0 0 ${W} ${Hh}`);
        sat.style.height=L.sh+"px"; sat.style.width=(L.sh*300/545)+"px";
        if(narrow){ steps.style.top="10px"; steps.style.bottom="auto"; } else { steps.style.top="auto"; steps.style.bottom=(Hh*0.12)+"px"; }
      }
      function render(tp){
        const th=-Math.PI*0.62 + tp*Math.PI*2;
        const x=L.cx+L.rx*Math.cos(th), y=L.cy+L.ry*Math.sin(th);
        const sw=L.sh*300/545;
        sat.style.transform=`translate3d(${x-sw/2}px,${y-L.sh/2}px,0)`;
        let vx=-L.rx*Math.sin(th), vy=L.ry*Math.cos(th); const n=Math.hypot(vx,vy); vx/=n; vy/=n;
        const len=L.R*0.55, x1=x+vx*(sw*0.7), y1=y+vy*(sw*0.7), x2=x1+vx*len, y2=y1+vy*len;
        const d=`M${x1},${y1} L${x2},${y2} ${c.arrowHead(x1,y1,x2,y2,13)}`;
        vel.setAttribute("d",d); velw.setAttribute("d",d);
        vlab.style.transform=`translate3d(${x2+vx*12-10}px,${y2+vy*12-12}px,0)`;
        const k=Math.min(2,Math.floor(tp*3));
        hh.textContent=S[k].h; pp.innerHTML=S[k].p;
        dots.forEach((d,i)=>d.classList.toggle("on",i===k));
      }
      return {layout,render};
    }}],
    qa:[
      {type:"mcq",tag:"ضع علامة (✓)",q:"متى انطلق القمر الاصطناعي «كويت سات-1»؟",opts:["في مطلع عام 2023","في عام 1999","في عام 2010","في عام 2030"],ans:"انطلق في <mark>مطلع عام 2023</mark> بدعم من مؤسسة الكويت للتقدم العلمي وبسواعد شباب جامعة الكويت."},
      {type:"tf",tag:"ضع علامة (✓) أو (✗)",q:"حدّد العبارة الصحيحة والعبارة غير الصحيحة:",items:[
        {s:"الفيزياء مجرد معادلات وقوانين لا علاقة لها بإنجازات الوطن.",ok:false,why:"الفيزياء هي القوة الداعمة التي مكّنت شباب الكويت من إطلاق «كويت سات-1»."},
        {s:"المسارات المحسوبة التي سلكها الصاروخ لوضع القمر في مساره الصحيح مثال على مفهوم الحركة.",ok:true,why:"وصف المسار والموقع والسرعة هو موضوع وحدة الحركة."}]},
      {type:"open",tag:"عدّد",q:"عدّد ثلاثة مفاهيم فيزيائية كانت حاضرة في إنجاز «كويت سات-1».",ans:`<ol><li><strong>دقة القياس:</strong> الدقة المتناهية التي صُمّمت بها أجهزة القمر.</li><li><strong>مفهوم الحركة:</strong> المسارات المحسوبة التي سلكها الصاروخ.</li><li><strong>لغة الأرقام:</strong> البيانات والصور التي يرسلها القمر ويدرسها المختصون.</li></ol>`},
      {type:"open",tag:"فكّر",q:"كيف يمكنك أن تكون جزءاً من «كويت سات-2» أو ما بعده؟",ans:"<p>بدراسة مفاهيم الفيزياء بجدّ من الآن: فهي الخطوة الأولى لتصبح من يبني القمر أو يقوده أو يقوم بصيانته الدورية.</p>"}
    ]
  });

  /* ======================= [1-1] علم الفيزياء (ص 22–29) ======================= */
  register("p11",{
    pages:[22,29],
    html:(H)=>`
    ${H.hero({bg:"earth.jpg",kick:"الدرس [1-1] · الفيزياء — الفصل الأول: علم الفيزياء",
      title:`علم <span class="acc">الفيزياء</span>`,
      sub:"«كيف يعمل هذا الكون؟» من هذا السؤال البسيط والعميق ينطلق علم الفيزياء.",
      learn:["مفهوم علم الفيزياء","مجالات علم الفيزياء الرئيسية والفرعية","تكامل الفيزياء مع الفروع الأخرى للعلوم الطبيعية"],
      chips:[{n:2,l:"مجالان رئيسيان: كلاسيكية وحديثة"},{n:7,l:"مجالات فرعية في هذا الدرس"}]})}

    <section class="band band-cream"><div class="in cols">
      <div class="rv">
        ${H.kick("من الكتاب · ص 22")}
        <h2 class="h2">سؤال بسيط <span class="acc">وعميق</span></h2>
        <p class="lead">الأدوات والتقنيات المعقّدة التي تستخدمها يومياً، ابتداءً من وسيلة النقل التي تُقلّك إلى جهاز الهاتف الذي تستخدمه، لم يبدأ العمل في إنتاجها من المختبرات المعقّدة.</p>
        <p>بل بدأ بسؤال بسيط وعميق: <mark>«كيف يعمل هذا الكون؟»</mark> من هذا السؤال ينطلق علم الفيزياء في محاولة <strong>اكتشاف الطبيعة</strong> وفهم أسرارها وتطويعها في خدمة البشرية.</p>
        <p>في هذه المرحلة أنت لا تقرأ كتاباً مدرسياً فحسب، بل <strong>«إطاراً تفسيرياً للكون»</strong> يمدّك بالأدوات التي تحتاجها لتُجيب عن تساؤلات تلامس حياتك اليومية، وأخرى تخص الظواهر الطبيعية من حولك.</p>
        ${H.co("note","فكّر !!",`<p><strong>كيف تساهم الفيزياء وأدواتها في فهم نظام الكون ومكوّناته؟</strong></p>`)}
      </div>
      <div>
        ${H.fig("p11_hubble.jpg","الشكل (1): صورة التقطها تلسكوب هابل لمنطقة نشطة لتشكّل النجوم داخل سحابة ماجلان الصغرى.","سحابة ماجلان الصغرى")}
      </div>
    </div></section>

    <section class="band band-cream" style="padding-top:0"><div class="in">
      ${H.co("act","اكتشف بنفسك (1)",`<p>تأمّل صورة تلسكوب هابل في الشكل (1)، ثم اكتب <strong>ثلاثة أسئلة</strong> تتبادر إلى ذهنك:</p>
        <input class="lp-inp" placeholder="سؤالي الأول…" aria-label="السؤال الأول"><input class="lp-inp" placeholder="سؤالي الثاني…" aria-label="السؤال الثاني"><input class="lp-inp" placeholder="سؤالي الثالث…" aria-label="السؤال الثالث">
        <p>أنت الآن تمارس <mark>أولى مهارات الفيزيائي</mark>، فالتساؤل هو مفتاح اكتشاف القوانين التي تحكم الكون.</p>`)}
    </div></section>

    <section class="band band-imm"><img class="bg" src="${H.A}p11_hubble.jpg" alt="" loading="lazy"><div class="in">
      ${H.kick("العلم يبدأ بسؤال")}
      <h2 class="h2 rv">أين تجد <span class="acc">الإجابة</span>؟</h2>
      <div class="lp-qs rv"><span>لماذا يهطل المطر؟</span><span>لماذا السماء زرقاء؟</span><span>لماذا تنجذب الأشياء نحو مركز الأرض دائماً؟</span><span>ما الذي يجعل الطائرة ترتفع في السماء رغم كتلتها الكبيرة؟</span><span>هل يمكن لجُسيم متناهي الصغر أن يتواجد في مكانين في الوقت نفسه؟</span></div>
      <p class="lead rv">الإجابة عن هذه التساؤلات توصّل إليها العلماء من خلال دراسة علم الفيزياء.</p>
      ${H.co("def","تعريف",`<p><strong>علم الفيزياء:</strong> فرعٌ من فروع العلوم الطبيعية يختص بدراسة <mark>المادة والطاقة</mark> والعلاقة بينهما.</p>`)}
      ${H.co("imp","مهم",`<p>يهدف علم الفيزياء إلى <strong>تفسير الظواهر الكونية</strong> واستنباط القوانين الرياضية بهدف <mark>التنبؤ بها بدقة</mark>، كما يُسهم في بناء الأساس العلمي للعديد من التقنيات الحديثة التي نستخدمها في حياتنا.</p>`)}
    </div></section>

    <section class="band band-cream"><div class="in">
      ${H.kick("الشكل (2) · ص 23")}
      ${H.h2(`أين ترى <span class="acc">الفيزياء</span>؟`)}
      ${H.lead("تأمّل الصور: أجهزة التصوير الطبي في المستشفيات، توربينات الرياح، الأقمار الصناعية وألواح الطاقة الشمسية. ناقش زملاءك: أين تكمن الفيزياء فيها؟")}
      ${H.hrow("p11Where",[
        {img:"p11_ct.jpg",h:"الطب",p:"<p>أجهزة <mark>التصوير الطبي</mark> في المستشفيات تعتمد على فهم الإشعاع والموجات.</p>"},
        {img:"p11_wind.jpg",h:"الطاقة",p:"<p><mark>توربينات الرياح</mark> وألواح الطاقة الشمسية تحوّل طاقة الطبيعة إلى كهرباء.</p>"},
        {img:"p11_sat.jpg",h:"التقنية",p:"<p><mark>الأقمار الصناعية</mark> تدور في مداراتها وفق قوانين الحركة والجاذبية.</p>"}],"3 بطاقات — الشكل (2)")}
      ${H.co("note","ماذا يعمل الفيزيائيون؟",`<p>يعمل الفيزيائيون في مجالات واسعة ومتنوعة تسهم في تقدّم المجتمع وتطوّره، فهم يشاركون في مجالات <strong>الهندسة والطاقة والطب والتقنية والبحث العلمي</strong>؛ مما يجعل دراسة الفيزياء <mark>بوابةً لفرص مهنية متعددة</mark> تخدم الإنسان وتُسهم في بناء مستقبل أفضل له.</p>`)}
    </div></section>

    <section class="band band-dark"><div class="in cols">
      <div class="rv">
        ${H.kick("ص 24")}
        <h2 class="h2">الفيزياء والرياضيات: <span class="acc">لغة التنبؤ</span></h2>
        ${H.co("act","اكتشف بنفسك (2)",`<p><strong>ناقش زملاءك:</strong> لماذا يصعب عليك وصف جمال منظر غروب الشمس بدقة، بينما يسهل عليك الوصف الدقيق لسرعة سيارة تتحرك في مضمار سباق؟</p>`)}
        <p>ترتبط الفيزياء ارتباطاً وثيقاً بعلم الرياضيات، إذ تُعدّ <mark>الرياضيات اللغة</mark> التي تُعبّر بها الفيزياء عن قوانينها ومفاهيمها من أجل وصف أكثر دقة للظواهر باستخدام الأرقام والعلاقات الرياضية.</p>
        <p>فلا تكتفي الفيزياء بوصف الظواهر، بل تسعى لبناء نماذج رياضية تمنحنا <strong>القدرة على التنبؤ بالمستقبل</strong>؛ كالقدرة على تحديد وقت وصول مسبار فضائي إلى هدفه بدقة متناهية.</p>
      </div>
      ${H.fig("p11_race.jpg","سيارة سباق عند الغروب: أيهما يسهل وصفه بدقة؟","سيارة سباق عند الغروب")}
    </div></section>

    <section class="band band-cream"><div class="in">
      ${H.kick("مجالات علم الفيزياء · ص 24")}
      ${H.h2(`هل وصلت الفيزياء <span class="acc">لأوجها</span>؟`)}
      <p class="lead rv">في نهايات القرن التاسع عشر، كانت المجتمعات المتقدمة تعمل بدقة غير مسبوقة؛ فالقطارات البخارية تشق الأرض، والسفن تعبر المحيطات، والمصابيح الكهربائية تضيء الشوارع. كل هذا بجهود علماء الفيزياء من أمثال <strong>نيوتن وماكسويل</strong>.</p>
      <p class="rv">في ذلك الوقت ساد اعتقاد بين العلماء بأنهم وضعوا <mark>«كتيّب التعليمات الكامل للكون»</mark>، وظنّوا أن الفيزياء قد وصلت لأوجها، وأن كل ما يمكن أن تضيفه الأبحاث هو مزيد من الدقة فقط. استمر الوضع على هذا النحو حتى واجه علماء الفيزياء <strong>معضلتين</strong>:</p>
      <div class="two">
        <div class="hcard rv" style="flex:none"><img class="contain" src="${H.A}p11_atom2.jpg" alt="نموذج الذرة" loading="lazy"><div class="b"><h3><span class="acc">1</span> · الذرة</h3><p>لماذا لا تسقط الإلكترونات داخل النواة على الرغم من قوة التجاذب بينهما؟</p></div></div>
        <div class="hcard rv" style="flex:none"><img class="contain" src="${H.A}p11_torch.jpg" alt="مصباح يدوي يضيء" loading="lazy"><div class="b"><h3><span class="acc">2</span> · الضوء</h3><p>لماذا سرعة الضوء ثابتة دائماً مهما كانت حركة المصدر؟</p></div></div>
      </div>
      <p class="rv sec-end">ومع مطلع القرن العشرين، واجه العلماء أزمات حقيقية في تفسير استقرار بنية الذرة، ليكتشفوا أن <mark>الكون أغرب بكثير</mark> مما تخيّله العلماء السابقون. ومن هنا قُسّمت الفيزياء إلى مجالين رئيسيين:</p>
      <div class="two">
        ${H.co("def","1 · الفيزياء الكلاسيكية",`<p>هي المجال الذي يدرس ويتنبّأ بالظواهر الطبيعية وحركة الأجسام على <mark>المستوى الماكروسكوبي (الكبير)</mark> التي نراها في حياتنا اليومية، بشرط أن تكون <strong>سرعتها أقل بكثير من سرعة الضوء</strong>.</p><p>ويعتمد هذا الفرع بشكل أساسي على قوانين نيوتن للحركة والجاذبية، ومعادلات ماكسويل الكهرومغناطيسية، التي تعتبر أن الكون يعمل بآلية محددة ودقيقة يمكن التنبؤ بها بدقة مطلقة من خلال معرفة متغيراتها.</p>`)}
        ${H.co("act","2 · الفيزياء الحديثة",`<p>هي المجال الذي يدرس الظواهر الطبيعية على <mark>المستوى الميكروسكوبي (الدقيق جداً)</mark> كالذرات والجسيمات دون الذرية، أو الأجسام التي تتحرك <strong>بسرعات هائلة تقترب من سرعة الضوء</strong>.</p><p>تعتمد على نظريتين أساسيتين: <strong>النظرية النسبية</strong> لأينشتاين، و<strong>نظرية ميكانيكا الكم</strong> لماكس بلانك. ومن خلالها انتقلت الفيزياء من النظرة الحتمية المطلقة التي سادت مع الفيزياء الكلاسيكية إلى مفهوم <mark>الاحتمالات وعدم اليقين</mark>.</p>`)}
      </div>
    </div></section>

    <section class="band band-dark"><div class="in">
      ${H.kick("اكتشف بنفسك (3) · ص 25")}
      <h2 class="h2 rv">اختر <span class="acc">المجال المناسب</span></h2>
      <p class="lead rv">كمهندس تعمل في مركز الكويت الوطني لأبحاث الفضاء (Kuwait-NSRC)، عليك اختيار المجال الفيزيائي المناسب لدراسة المشاريع التالية. انتبه! اختيارك يحدّد مدى نجاح المهمة.</p>
      <div class="cols" style="align-items:start">
        <div class="lp-proj" id="p11Proj"></div>
        <div class="lp-fieldmap rv" id="p11Map"><svg role="img" aria-label="خريطة المجالين: الكتلة والسرعة"></svg>
          <p class="chart-cap">موقع كل مشروع على «خريطة المجالين» يظهر بعد اختيارك.</p></div>
      </div>
    </div></section>

    <section class="band band-cream"><div class="in">
      ${H.kick("ص 26 – 27")}
      ${H.h2(`المجالات <span class="acc">الفرعية</span>`)}
      ${H.lead("ولكل من هذين المجالين الرئيسيين مجالات فرعية اهتم الفيزيائيون بدراستها. اسحب البطاقات جانبياً.")}
      <h3 class="rv" style="font-weight:900;margin:.4em 0 0">أولاً: مجالات <span style="color:var(--def)">الفيزياء الكلاسيكية</span></h3>
      ${H.hrow("p11Cls",[
        {img:"p11_mech.jpg",h:`الميكانيكا <span class="tagpill">Mechanics</span>`,p:"<p>تُعنى بدراسة <mark>حركة الأجسام والقوى المؤثرة عليها</mark>، وتفسّر قوانينها ظواهر متنوعة تبدأ من سقوط التفاحة وصولاً إلى حركة الكواكب في مداراتها، وتُعدّ الأساس في تصميم جميع وسائل النقل والمنشآت الهندسية. <small>الشكل (3)</small></p>"},
        {img:"p11_thermo.jpg",h:`الديناميكا الحرارية <span class="tagpill">Thermodynamics</span>`,p:"<p>تركّز على دراسة <mark>الحرارة كشكل من أشكال الطاقة</mark> وتحوّلاتها المختلفة، وتبحث في كيفية انتقال الطاقة بين الأنظمة، وهي العلم الذي تقوم عليه صناعة المحركات (الحرارية) وأنظمة التبريد وتكييف الهواء. <small>الشكل (4)</small></p>"},
        {img:"p11_em.jpg",h:`الكهرومغناطيسية <span class="tagpill">Electromagnetism</span>`,p:"<p>تدرس <mark>التفاعلات بين الشحنات الكهربائية والمجالات المغناطيسية</mark>، وتفسّر كيفية عمل الدوائر الكهربائية والمحركات (الكهربائية)، كما تبحث في طبيعة الموجات الكهرومغناطيسية، وتُعتبر أساس تكنولوجيا الاتصالات الحديثة. <small>الشكل (5)</small></p>"},
        {img:"p11_optics.jpg",h:`البصريات والموجات <span class="tagpill">Optics &amp; Waves</span>`,p:"<p>يختص هذا المجال بدراسة <mark>طبيعة الأمواج</mark>، كالأمواج الكهرومغناطيسية مثل الضوء وظواهره، والأمواج الميكانيكية مثل الصوت وانتشاره في الأوساط المادية. <small>الشكل (6)</small></p>"}],"4 مجالات كلاسيكية")}
      ${H.quote("p11_einstein.jpg","انظر بعمق إلى الطبيعة، وبعد ذلك سوف تفهم كل شيء بشكل أفضل.","ألبرت أينشتاين")}
      <h3 class="rv" style="font-weight:900;margin:.6em 0 0">ثانياً: مجالات <span style="color:var(--act)">الفيزياء الحديثة</span></h3>
      ${H.hrow("p11Mod",[
        {img:"p11_quantum.jpg",h:`ميكانيكا الكم <span class="tagpill">Quantum Mechanics</span>`,p:"<p>تختص بدراسة سلوك المادة والطاقة على <mark>المستوى الذري ودون الذري</mark>، وتفترض أن الطاقة توجد في حزم منفصلة، وهي العلم المسؤول عن ثورة الإلكترونيات وتطوير المعالجات الحاسوبية وأجهزة الليزر باعتبار الضوء طاقة كمية. <small>الشكل (7): الكمبيوتر الكمّي</small></p>"},
        {img:"p11_nuclear.jpg",h:`الفيزياء الذرية والنووية <span class="tagpill">Atomic &amp; Nuclear</span>`,p:"<p>تهدف الفيزياء الذرية إلى فهم <mark>تركيب الغلاف الإلكتروني</mark> للذرة، بينما تركّز الفيزياء النووية على دراسة <mark>مكوّنات النواة</mark> والقوى التي تربطها، وتطبيقاتها واسعة تبدأ من توليد الطاقة في المفاعلات النووية وصولاً إلى استخدام النظائر المشعة في التشخيص والعلاج الطبي. <small>الشكل (8): الذرة</small></p>"},
        {img:"p11_rel.jpg",h:`الفيزياء النسبية <span class="tagpill">Relativity</span>`,p:"<p>تهتم بدراسة الأجسام التي تتحرك <mark>بسرعات هائلة تقترب من سرعة الضوء</mark>، وتفسّر العلاقة بين الزمان والمكان والجاذبية، ومن أهم تطبيقاتها العملية ضمان دقة عمل أنظمة تحديد المواقع العالمية GPS. <small>الشكل (9): نسيج الزمكان</small></p>"}],"3 مجالات حديثة")}
      <p class="rv sec-end">هذه بعض المجالات التي اختصت بها الفيزياء، ومازال العلم يتسع ليمتد من الذرة إلى المجرة، ومن العالم الذي يُرى إلى العالم المجهول الذي لا ندركه بالحواس. تتنوع مجالاته وتتداخل مع العلوم الأخرى كافة لتُساهم في التطور العلمي وإيجاد تقنيات تساعد في نمو المعرفة وتطبيقاتها.</p>
      ${H.co("imp","مهم",`<p>ولمّا كان فهم الكون يبدأ بفهم كيفية حركة الأجسام من حولنا، فإن <mark>مجال الميكانيكا</mark> هو الأساس الذي يبدأ منه علم الفيزياء، ومن هنا سننطلق في دراسة الفيزياء للصف العاشر.</p>`)}
    </div></section>

    <section class="band band-imm"><img class="bg" src="${H.A}p11_brain.jpg" alt="" loading="lazy"><div class="in cols">
      <div class="rv">
        ${H.kick("الفيزياء والعلوم الأخرى · ص 27")}
        <h2 class="h2">محرّك <span class="acc">خفيّ</span></h2>
        <p>بل تعمل الفيزياء أيضاً كمحرّك خفي يدفع العديد من العلوم الأخرى؛ فهي تدعم مجالات علمية مثل: <strong>الأحياء، الكيمياء، الجيولوجيا (علم الأرض)</strong>، أو حتى <strong>الطب والهندسة</strong>.</p>
        ${H.co("act","كن باحثاً علمياً",`<p>اختر أحد هذه العلوم وفكّر: كيف أحدث مفهوم أو اكتشاف معين في الفيزياء ثورة في ذلك العلم؟ شارك زملاءك أكثر ما أثار دهشتك في بحثك.</p>`)}
      </div>
      <div class="rv">
        ${H.co("note","إضاءة فيزيائية: كيف تعمل أجهزة الكائنات الحية؟",`<p>هل تعلم كيف تنتقل الإشارات العصبية من دماغك إلى أطرافك بسرعة فائقة تصل إلى عشرات الأمتار في الثانية الواحدة؟ وكيف يضخ قلبك الدم بقوة تكفي للدوران في جسدك كاملاً؟ الإجابة تكمن في <mark>الفيزياء الحيوية</mark>.</p>
          <p>يُعدّ هذا المجال أحد أكثر الفروع إثارة، حيث يطبّق الفيزيائيون <strong>قوانين المادة والطاقة</strong> لفهم كيفية عمل الكائنات الحية. فنحن لا ننظر إلى الجسد كمجرد أعضاء، بل كمنظومة فيزيائية حيوية متكاملة.</p>
          <p>إن الفيزياء الحيوية تثبت لنا أن قوانين الفيزياء لا تحكم النجوم والآلات فحسب، بل هي المحرّك الأساسي لكل نبضة قلب وكل فكرة تخطر ببالك.</p>`)}
      </div>
    </div></section>

    <section class="band band-cream"><div class="in">
      ${H.kick("تحقق مما تعلمت · ص 28")}
      ${H.h2(`خريطة <span class="acc">المفاهيم</span>`)}
      ${H.co("act","نشاط",`<p><strong>1-</strong> فكّر في ثلاثة أسئلة تراودك حول الظواهر الطبيعية من حولك. هل يمكن أن تحصل على إجابة عنها في أحد مجالات الفيزياء؟ اكتب الأسئلة وحدّد المجال الفيزيائي الذي يخصّها.</p>
        <p><strong>2-</strong> ارسم خريطة مفاهيم توضّح فيها مفهوم علم الفيزياء والمجالات الأساسية والفرعية التي يدرسها، مع توضيح مثال تطبيقي لكل منها.</p>
        ${H.rev(`<div class="lp-tree" data-root="علم الفيزياء: دراسة المادة والطاقة والعلاقة بينهما">
          <div><h4>الفيزياء الكلاسيكية</h4><p class="muted">أجسام كبيرة · سرعات أقل بكثير من سرعة الضوء</p><ul><li><strong>الميكانيكا:</strong> وسائل النقل والمنشآت الهندسية</li><li><strong>الديناميكا الحرارية:</strong> المحركات والتكييف</li><li><strong>الكهرومغناطيسية:</strong> الدوائر والمحركات الكهربائية والاتصالات</li><li><strong>البصريات والموجات:</strong> الضوء والصوت والكاميرات</li></ul></div>
          <div><h4>الفيزياء الحديثة</h4><p class="muted">ذرات وجسيمات · أو سرعات تقترب من سرعة الضوء</p><ul><li><strong>ميكانيكا الكم:</strong> المعالجات الحاسوبية والليزر</li><li><strong>الذرية والنووية:</strong> المفاعلات والنظائر المشعة في الطب</li><li><strong>النسبية:</strong> دقة أنظمة GPS</li></ul></div></div>`,"اعرض نموذجاً لخريطة المفاهيم")}`)}
    </div></section>
    ${H.qa()}`,
    init(root,c){
      /* اكتشف بنفسك (3): المشاريع + خريطة المجالين */
      const P=[
        {img:"p11_proj_moon.jpg",n:"المشروع رقم (1)",t:"هبوط مسبار فضائي على القمر",m:"كتلة كبيرة",v:"عادية",ans:"c",mx:3.1,vy:0.9,why:"أجسام كبيرة تتحرك بسرعات عادية: قوانين نيوتن تكفي."},
        {img:"p11_proj_bh.jpg",n:"المشروع رقم (2)",t:"دراسة الثقب الأسود M87",m:"كتلة هائلة",v:"فائقة",ans:"m",mx:4.4,vy:4.4,why:"سرعات هائلة تقترب من سرعة الضوء: الفيزياء النسبية."},
        {img:"p11_proj_chip.jpg",n:"المشروع رقم (3)",t:"تصميم معالج ذكي",m:"كتلة ذرية",v:"عادية",ans:"m",mx:0.5,vy:0.9,why:"عالم الذرات والإلكترونات: ميكانيكا الكم."}];
      const host=root.querySelector("#p11Proj");
      host.innerHTML=P.map((p,i)=>`<article class="rv"><img src="${c.A}${p.img}" alt="${p.t}" loading="lazy"><h4>${p.n}</h4><p><strong>${p.t}</strong></p><p>الكتلة: ${p.m} · السرعة: ${p.v}</p>
        <div class="opts"><button type="button" data-i="${i}" data-a="c">الفيزياء الكلاسيكية</button><button type="button" data-i="${i}" data-a="m">الفيزياء الحديثة</button></div><div class="why" data-why="${i}"></div></article>`).join("");
      const svg=root.querySelector("#p11Map svg");
      const ax=c.axes(svg,{W:520,H:420,x0:0,x1:5,y0:0,y1:5,m:{l:40,r:20,t:30,b:64}});
      const X=ax.X,Y=ax.Y;
      // مناطق: الكلاسيكية (كتلة غير ذرية وسرعة أقل بكثير من الضوء)
      c.svgEl("rect",{x:X(1.3),y:Y(3.3),width:X(5)-X(1.3),height:Y(0)-Y(3.3),fill:"rgba(14,138,138,.16)",stroke:"#0e8a8a","stroke-width":2,rx:10},ax.g);
      c.svgEl("path",{d:`M${X(0)},${Y(0)} H${X(1.3)} V${Y(3.3)} H${X(5)} V${Y(5)} H${X(0)} Z`,fill:"rgba(124,58,237,.12)",stroke:"#7c3aed","stroke-width":2,"stroke-dasharray":"6 5"},ax.g);
      const t1=c.svgEl("text",{x:X(3.15),y:Y(2.2),"text-anchor":"middle",class:"lab",fill:"#0e8a8a"},ax.g); t1.textContent="الفيزياء الكلاسيكية"; t1.setAttribute("style","fill:#0b6b6b");
      const t2=c.svgEl("text",{x:X(2.5),y:Y(4.3),"text-anchor":"middle",class:"lab"},ax.g); t2.textContent="الفيزياء الحديثة"; t2.setAttribute("style","fill:#5b21b6");
      const t3=c.svgEl("text",{x:X(0.65),y:Y(2.2),"text-anchor":"middle",class:"lab"},ax.g); t3.textContent="(الذرّي)"; t3.setAttribute("style","fill:#5b21b6;font-size:13px");
      [["ذرية",0.5],["صغيرة",1.6],["عادية",2.6],["كبيرة",3.6],["هائلة",4.6]].forEach(([s,v])=>{ const t=c.svgEl("text",{x:X(v),y:Y(0)+20,"text-anchor":"middle",class:"tk"},ax.g); t.textContent=s; });
      const xl=c.svgEl("text",{x:X(2.5),y:Y(0)+46,"text-anchor":"middle",class:"lab"},ax.g); xl.textContent="الكتلة (حجم الجسم) ←";
      [["عادية",0.9],["سريعة",2.4],["تقترب من سرعة الضوء",4.4]].forEach(([s,v])=>{ const t=c.svgEl("text",{x:X(0)+8,y:Y(v)-6,"text-anchor":"start",class:"tk"},ax.g); t.textContent=s; t.setAttribute("style","font-size:12px"); });
      const yl=c.svgEl("text",{x:X(0)+4,y:16,"text-anchor":"start",class:"lab"},ax.g); yl.textContent="↑ السرعة";
      const defs=c.svgEl("defs",{},svg);
      P.forEach((p,i)=>{ const cp=c.svgEl("clipPath",{id:"p11c"+i},defs); c.svgEl("circle",{cx:X(p.mx),cy:Y(p.vy),r:24},cp); });
      host.querySelectorAll(".opts button").forEach(b=>b.onclick=()=>{
        const i=+b.dataset.i, p=P[i], art=b.closest("article");
        art.querySelectorAll(".opts button").forEach(x=>x.classList.remove("ok","bad"));
        const good=b.dataset.a===p.ans; b.classList.add(good?"ok":"bad");
        art.querySelector(`.opts button[data-a="${p.ans}"]`).classList.add("ok");
        art.querySelector(".why").innerHTML=(good?"<b style='color:var(--ok)'>صحيح ✓</b> ":"<b style='color:var(--bad)'>الإجابة الأنسب:</b> ")+p.why;
        if(!svg.querySelector(`[data-pt="${i}"]`)){
          const g=c.svgEl("g",{"data-pt":i},ax.g);
          c.svgEl("circle",{cx:X(p.mx),cy:Y(p.vy),r:27,fill:"#fff",stroke:"#ff5a1f","stroke-width":3},g);
          c.svgEl("image",{href:c.A+p.img,x:X(p.mx)-24,y:Y(p.vy)-24,width:48,height:48,"clip-path":`url(#p11c${i})`,preserveAspectRatio:"xMidYMid slice"},g);
          const t=c.svgEl("text",{x:X(p.mx),y:Y(p.vy)+(p.vy>4?40:-34),"text-anchor":"middle",class:"lab"},g); t.textContent="("+(i+1)+")";
        }
      });
    },
    qa:[
      {type:"mcq",tag:"اكتب المصطلح العلمي",rtl:true,q:"فرعٌ من فروع العلوم الطبيعية يختص بدراسة المادة والطاقة والعلاقة بينهما.",opts:["علم الفيزياء","علم الكيمياء","علم الأحياء","علم الجيولوجيا"],ans:"<p><strong>علم الفيزياء.</strong></p>"},
      {type:"mcq",tag:"أكمل العبارات",rtl:true,q:"تُعتبر …………… أحد مجالات الفيزياء الحديثة، ويهدف إلى فهم النواة ومكوّناتها.",opts:["الفيزياء النووية","الميكانيكا","الديناميكا الحرارية","البصريات والموجات"],ans:"<p>الفيزياء النووية تركّز على دراسة مكوّنات النواة والقوى التي تربطها.</p>"},
      {type:"mcq",tag:"أكمل العبارات",rtl:true,q:"تصميم المنشآت الهندسية يعتمد في الأساس على مجال …………… والذي يُعتبر من مجالات الفيزياء الكلاسيكية.",opts:["الميكانيكا","ميكانيكا الكم","الفيزياء النسبية","الفيزياء النووية"],ans:"<p>الميكانيكا هي الأساس في تصميم جميع وسائل النقل والمنشآت الهندسية.</p>"},
      {type:"open",tag:"قارن",q:"قارن بين الفيزياء الكلاسيكية والفيزياء الحديثة.",btn:"أظهر جدول المقارنة",ans:`<table class="lp-table"><thead><tr><th>وجه المقارنة</th><th>الفيزياء الكلاسيكية</th><th>الفيزياء الحديثة</th></tr></thead><tbody>
        <tr><td>طبيعة الأجسام التي يدرسها المجال (الكتلة – السرعة)</td><td>أجسام كبيرة (ماكروسكوبية) بسرعات أقل بكثير من سرعة الضوء</td><td>ذرات وجسيمات دون ذرية، أو أجسام بسرعات تقترب من سرعة الضوء</td></tr>
        <tr><td>مجالان من المجالات الفرعية</td><td>الميكانيكا، الديناميكا الحرارية (أو الكهرومغناطيسية، البصريات والموجات)</td><td>ميكانيكا الكم، الفيزياء النسبية (أو الذرية والنووية)</td></tr></tbody></table>`},
      {type:"mcq",tag:"ضع علامة (✓)",rtl:true,q:"دراسة الثقب الأسود M87 (كتلة هائلة وسرعة فائقة) تحتاج إلى مجال:",opts:["الفيزياء الحديثة (النسبية)","الفيزياء الكلاسيكية (الميكانيكا)","الديناميكا الحرارية","البصريات والموجات"],ans:"<p>السرعات الهائلة التي تقترب من سرعة الضوء تُدرس في الفيزياء النسبية، وهي من مجالات الفيزياء الحديثة.</p>"}
    ]
  });

  /* ======================= [2-1] الكميات الفيزيائية (ص 30–36) ======================= */
  const sup = n => String(n).replace(/-/g,"⁻").replace(/\d/g,d=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[d]);
  /* أداة «صنّف»: اضغط البطاقة ثم السلة (أو اضغط البطاقة لنقلها بالتناوب) */
  function sorter(host,items,bins,okMsg){
    host.classList.add("lp-sort");
    host.innerHTML=`<div class="pool" data-pool>${shuffle(items).map((it,i)=>`<button type="button" class="lp-chip ${it.ltr?"ltr":""}" data-b="${it.b}">${it.t}</button>`).join("")}</div>
      <div class="bins">${bins.map(b=>`<div class="bin" data-bin="${b.id}" role="button" tabindex="0" aria-label="${b.t}"><h4>${b.t}</h4><div class="in"></div></div>`).join("")}</div>
      <div class="bar"><button type="button" class="lp-btn" data-check>تحقّق</button><button type="button" class="lp-btn ghost" data-reset>إعادة</button><span class="lp-msg" data-msg>اضغط البطاقة ثم اضغط المجموعة المناسبة.</span></div>`;
    let sel=null; const pool=host.querySelector("[data-pool]"), msg=host.querySelector("[data-msg]");
    host.addEventListener("click",e=>{
      const ch=e.target.closest(".lp-chip");
      if(ch){ host.querySelectorAll(".lp-chip").forEach(x=>x.classList.remove("sel","ok","bad")); if(sel===ch){ sel=null; return; } sel=ch; ch.classList.add("sel"); host.querySelectorAll(".bin").forEach(b=>b.classList.add("hot")); return; }
      const bin=e.target.closest(".bin");
      if(bin&&sel){ bin.querySelector(".in").appendChild(sel); sel.classList.remove("sel"); sel=null; host.querySelectorAll(".bin").forEach(b=>b.classList.remove("hot")); return; }
      if(e.target.closest("[data-check]")){
        let ok=0,n=0; host.querySelectorAll(".lp-chip").forEach(x=>{ const b=x.closest(".bin"); x.classList.remove("ok","bad"); if(b){ n++; const g=b.dataset.bin===x.dataset.b; x.classList.add(g?"ok":"bad"); if(g) ok++; } });
        const all=host.querySelectorAll(".lp-chip").length;
        msg.className="lp-msg "+(ok===all?"ok":"bad");
        msg.innerHTML= ok===all ? (okMsg||"أحسنت! كل البطاقات في مكانها الصحيح.") : `صحيح ${ok} من ${all}. ${n<all?"ضع كل البطاقات أولاً، ثم ":""}صحّح البطاقات الحمراء.`;
      }
      if(e.target.closest("[data-reset]")){ host.querySelectorAll(".lp-chip").forEach(x=>{ x.classList.remove("ok","bad","sel"); pool.appendChild(x); }); msg.className="lp-msg"; msg.textContent="اضغط البطاقة ثم اضغط المجموعة المناسبة."; }
    });
  }

  register("p21",{
    pages:[30,36],
    html:(H)=>`
    ${H.hero({bg:"p21_tools.jpg",long:true,kick:"الدرس [2-1] · الفيزياء — الفصل الأول: علم الفيزياء",
      title:`الكميات <span class="acc">الفيزيائية</span>`,
      sub:"كيف يتفق العلماء في مختلف أنحاء العالم على قياس شيء واحد، على الرغم من اختلاف لغاتهم وثقافاتهم؟",
      learn:["الكميات الفيزيائية وأنواعها","وحدات القياس والنظام الدولي SI","معادلة الأبعاد والتحويل بين الوحدات"],
      chips:[{n:3,l:"كميات أساسية: الطول والكتلة والزمن"},{n:1999,l:"عام ضياع مسبار المريخ بخطأ في الوحدات"}]})}

    <section class="band band-cream"><div class="in cols">
      <div class="rv">
        ${H.kick("من الكتاب · ص 30")}
        <h2 class="h2">لغة الفيزياء <span class="acc">الموحّدة</span></h2>
        <p class="lead">السر يكمن في لغة الفيزياء الموحّدة؛ فأن تكون فيزيائياً يعني أنك تمتلك <mark>القدرة الفائقة على وصف الظواهر الكونية بدقة متناهية</mark>.</p>
        <p>مما يتيح لك التواصل مع مجتمع العلماء العالمي بلغة الأرقام والمعايير لتبادل المعرفة وبناء الحضارة. ولكي نصل إلى هذه الدقة الاحترافية، يجب علينا أولاً <strong>التمييز بوضوح بين الكميات الفيزيائية</strong> المختلفة التي يختص هذا العلم بدراستها، وفهم الكيفية التي تمكّننا من قياسها بدقة وتحديد عناصر وصفها.</p>
        ${H.co("note","فكّر !!",`<p><strong>ماذا يدرس علم الفيزياء؟</strong></p>`)}
      </div>
      ${H.fig("p21_tools.jpg","أدوات قياس وعمل: مسطرة، شريط قياس، منقلة… (من الكتاب ص 30).","أدوات قياس")}
    </div></section>

    <section class="band band-cream" style="padding-top:0"><div class="in">
      ${H.co("act","اكتشف بنفسك (1)",`<p>هل تستطيع أن تحدّد قيمة عددية للصفات التالية؟ اضغط الصفة التي <strong>يمكنك تحديد قيمة عددية لها</strong>، ثم اضغط «تحقّق».</p>
        <div class="lp-pick" id="p21Pick">
          <button type="button" data-ok="0"><img src="${H.A}p21_love.jpg" alt="" loading="lazy"><b>مدى حبّك لأخيك</b><span class="why"></span></button>
          <button type="button" data-ok="1"><img src="${H.A}p21_book.jpg" alt="" loading="lazy"><b>طول الكتاب المدرسي</b><span class="why"></span></button>
          <button type="button" data-ok="0"><img src="${H.A}p21_books.jpg" alt="" loading="lazy"><b>شغفك في دراسة الفيزياء</b><span class="why"></span></button>
          <button type="button" data-ok="1"><img src="${H.A}p21_class.jpg" alt="" loading="lazy"><b>زمن الحصة الدراسية</b><span class="why"></span></button>
        </div>
        <button type="button" class="lp-btn" id="p21PickChk">تحقّق</button>`)}
      <p class="lead rv">بعض الصفات يمكن التعبير عنها برقم لأنها قابلة للقياس بدقة، وبعض الصفات يصعب قياسها بدقة. تهتم الفيزياء بدراسة تلك الصفات القابلة للقياس، وتسمى <strong>الكميات الفيزيائية</strong>.</p>
      <div class="two">
        <div>
          ${H.co("def","تعريف",`<p><strong>الكمية الفيزيائية:</strong> هي صفة <mark>قابلة للقياس</mark> ويُعبّر عنها برقم وغالباً بوحدة قياس.</p>`)}
          ${H.co("def","تعريف",`<p><strong>وحدة القياس:</strong> مقدار محدد من كمية فيزيائية معيّنة، تُستخدم <mark>كمعيار ثابت</mark> لمقارنة الكميات الأخرى من النوع نفسه بها. فهي المرجع الذي يعطي الأرقام معنىً فيزيائياً، وبدون هذا المعيار لا يمكننا تحديد الكميات الفيزيائية.</p>`)}
          ${H.co("note","فكّر !!",`<p><strong>هل عبارة «كتلة الجسم تساوي 5» واضحة المعنى؟</strong></p><p>لا يكتمل معنى العبارة بدون تمييز للرقم؛ فقد تكون كتلة الجسم <span class="ltr">5 g</span> (جرام)، وقد تكون <span class="ltr">5 kg</span> (كيلوجرام)!! والكتلتان بينهما اختلاف كبير في المقدار.</p>`)}
        </div>
        <div>
          ${H.co("imp","كميات فيزيائية عديمة الوحدة!",`<p><strong>Unitless Quantities</strong></p><p>ليس لكل الكميات الفيزيائية وحدات قياس؛ فبعض الكميات ليس لها وحدة قياس وتسمى <mark>كميات فيزيائية عديمة الوحدة</mark>، وهي قيم عددية تصف علاقة نسبة بين كميتين فيزيائيتين من النوع نفسه، حيث إن الوحدات تلغي بعضها في عملية القسمة، ويكون الناتج رقماً مجرداً.</p><p><strong>مثال:</strong> النسب المئوية، معامل الانكسار، النسب المثلثية، وكفاءة الآلات.</p>`)}
          ${H.co("act","سؤال",`<p>تتنوع وحدات القياس للكمية الواحدة؛ فمثلاً يمكن تمييز مقدار الطول بوحدات مختلفة مثل: المتر، الذراع، أو القدم. <strong>ما الوحدات التي يمكن استخدامها لتمييز مقدار الزمن؟</strong></p>${H.rev("<p>الثانية، الدقيقة، الساعة، اليوم، الأسبوع، الشهر، السنة… ووحدته في النظام الدولي هي <strong>الثانية s</strong>.</p>","أظهر الإجابة")}`)}
        </div>
      </div>
    </div></section>

    <section class="band band-dark"><div class="in cols">
      <div class="rv">
        ${H.kick("International System of Units (SI) · ص 32")}
        <h2 class="h2">النظام الدولي <span class="acc">للوحدات</span></h2>
        <p>في عام <strong>1999</strong> أطلقت وكالة ناسا الفضائية مسباراً فضائياً نحو المريخ، بعد رحلة استمرت شهوراً. وعند وصول المسبار إلى مريخ، وبدلاً من أن يدور حوله… <mark>انفجر واختفى تماماً!</mark></p>
        <p><strong>هل يمكنك أن تتخيل السبب؟</strong> المهندسون في الشركة المصنّعة اعتمدوا في الحسابات على نظام وحدات قياس يختلف عن النظام الذي يستخدمه المهندسون في وكالة ناسا. هذا الاختلاف البسيط في تمييز وحدة القياس أدّى إلى خطأ في تقدير الحسابات، وتحوّل المسبار إلى حطام.</p>
        <p>ومن أجل تجنّب مثل هذه الأخطاء يجب على العلماء والمهندسين الوعي بنظام القياس في الحسابات. ومن أهم الأنظمة التي يُعتمد عليها في دراسة الفيزياء هو <strong>النظام الدولي للوحدات</strong>، والذي يعتبر بمثابة <mark>لغة عالمية</mark> يتفاهم من خلالها العلماء لضمان الدقة في الحسابات.</p>
      </div>
      ${H.fig("p21_mco.jpg","الشكل (10): مسبار مارس كلايمت أوربتر.","مسبار المريخ")}
    </div></section>

    <section class="band band-cream"><div class="in cols" style="align-items:start">
      <div class="rv">
        ${H.kick("الجدول (1)")}
        <h2 class="h2">وحدات <span class="acc">أساسية</span></h2>
        <p>يوضّح الجدول التالي وحدات القياس المستخدمة لبعض الكميات الفيزيائية الأساسية في النظام الدولي للوحدات:</p>
        ${H.table(["الكمية الفيزيائية","رمز الكمية","وحدة القياس في النظام الدولي"],[["الطول","<i>l</i>","متر <b class='ltr'>m</b>"],["الكتلة","<i>m</i>","كيلوجرام <b class='ltr'>kg</b>"],["الزمن","<i>t</i>","ثانية <b class='ltr'>s</b>"]],{ltr:[1],cap:"الجدول (1)"})}
      </div>
      <div class="rv">
        ${H.co("imp","مهم",`<p>يمتاز النظام الدولي للوحدات بعدة خصائص جعلته النظام الأكثر اعتماداً في مجالات البحث العلمي، لعل من أهمها:</p><ul><li>أنه النظام المعتمد لدى <mark>معظم دول العالم</mark>.</li><li>يعتمد على <mark>النظام العشري</mark> الذي يسهّل إمكانية التحويل بين الوحدات.</li><li>يعبّر عن الكميات الفيزيائية بشكل أكثر دقة.</li></ul>`)}
      </div>
    </div></section>

    <section class="band band-cream" style="padding-bottom:24px"><div class="in">
      ${H.kick("فالكميات الفيزيائية يمكن أن تكون…")}
      ${H.h2(`كبيرة جداً · <span class="acc">صغيرة جداً</span>`)}
      ${H.lead("لصعوبة قراءة هذه الأعداد، يُفضّل التعبير عنها بدلالة الرقم (10) مرفوعاً لأُسّ معيّن. مرّر الصفحة وعُدّ الأصفار معنا.")}
    </div></section>
    ${H.track("p21Pow",3.6,`
      <div class="lp-orbit-bg"></div>
      <figure class="lp-powfig" data-f0><img src="${H.A}p21_stars.jpg" alt="نجوم"><figcaption>الشكل (11): المسافة بين النجوم</figcaption></figure>
      <figure class="lp-powfig" data-f1><img src="${H.A}p21_atoms.jpg" alt="ذرات"><figcaption>الشكل (12): المسافة بين الذرات في المادة</figcaption></figure>
      <div class="lp-pow" data-pow><div class="lbl" data-lbl></div><div class="digits" data-dg></div><div class="sci" data-sci></div></div>
      <aside class="glass lp-hud" data-hud style="top:auto;bottom:18px"><h3>كل خانة = ضرب أو قسمة على 10</h3>${H.ctl("p21PowCtl","عدّ الأصفار")}</aside>`,"قوى العشرة")}

    <section class="band band-dark"><div class="in">
      ${H.kick("الشكل (13) · ص 33")}
      <h2 class="h2 rv">درج <span class="acc">البادئات</span></h2>
      <p class="lead rv">يوضّح الشكل بعض الأجزاء في النظام الدولي ورموزها، بالإضافة إلى علاقتها بوحدة القياس: كل درجة <strong>نزولاً</strong> نضرب في <span class="ltr"><b>10³</b></span>، وكل درجة <strong>صعوداً</strong> نضرب في <span class="ltr"><b>10⁻³</b></span>. جرّب بنفسك:</p>
      <div class="lp-stairs rv" id="p21Stairs"></div>
      <div class="two sec-end">
        ${H.co("ex","مثال (1)",`<p>تم قياس سمك ورقة باستخدام الميكرومتر، فكانت القراءة <span class="ltr">4.56 μm</span>. كم يكون سمك الورقة بوحدة المتر m؟</p>
          <span class="step">الحل: من الميكرو μ إلى وحدة القياس درجتان صعوداً</span>${H.sol("4.56 μm = 4.56 × 10⁻³ × 10⁻³ m = 4.56 × 10⁻⁶ m")}
          <button type="button" class="lp-btn ghost" data-demo="4.56|μ|m" style="margin-top:8px">شاهده على الدرج</button>`)}
        ${H.co("act","اكتشف بنفسك (2)",`<p>احسب قيم الكميات الفيزيائية التالية بالوحدة الدولية:</p>
          <p class="ltr" style="display:block;text-align:right">2 Gm · 34 cm · 5 km · 1.45 km · 250 mm · 740 μm · 600 ng · 22.5 cm²</p>
          ${H.rev(`<ul><li><span class="ltr">2 Gm = 2 × 10⁹ m</span></li><li><span class="ltr">34 cm = 34 × 10⁻² m = 0.34 m</span> <small>(السنتي c = 10⁻²)</small></li><li><span class="ltr">5 km = 5 × 10³ m</span></li><li><span class="ltr">1.45 km = 1.45 × 10³ m</span></li><li><span class="ltr">250 mm = 250 × 10⁻³ m = 0.25 m</span></li><li><span class="ltr">740 μm = 740 × 10⁻⁶ m = 7.4 × 10⁻⁴ m</span></li><li><span class="ltr">600 ng = 600 × 10⁻¹² kg = 6 × 10⁻¹⁰ kg</span> <small>(وحدة الكتلة الدولية kg)</small></li><li><span class="ltr">22.5 cm² = 22.5 × 10⁻⁴ m² = 2.25 × 10⁻³ m²</span> <small>(لأن 1 cm² = 10⁻⁴ m²)</small></li></ul>`)}`)}
      </div>
    </div></section>

    <section class="band band-cream"><div class="in">
      ${H.kick("ص 34")}
      ${H.h2(`معادلة <span class="acc">الأبعاد</span>`)}
      ${H.lead("في الفيزياء لكل كمية فيزيائية <mark>هوية</mark> تُعبّر عنها تسمى «معادلة الأبعاد»، وهذه المعادلة توضّح لنا أصل هذه الكمية.")}
      <div class="cols" style="align-items:start">
        <div>
          ${H.table(["الكمية الفيزيائية","معادلة الأبعاد"],[["الطول","[ L ]"],["الكتلة","[ M ]"],["الزمن","[ T ]"]],{ltr:[1],cap:"الجدول (2)"})}
          ${H.co("imp","مهم",`<p>تعتبر معادلة الأبعاد ذات أهمية في دراسة الفيزياء لأنها:</p><ul><li>تتيح للعلماء <mark>التنبؤ بالقوانين الفيزيائية</mark> واستنتاجها رياضياً قبل إجراء التجارب.</li><li>تساعد في <mark>معرفة وحدة القياس</mark> لأي كمية فيزيائية.</li></ul>`)}
        </div>
        <div>
          ${H.co("note","لاحظ",`<p>درست سابقاً العلاقة الرياضية لحساب السرعة:</p>${H.eq("السرعة = الطول <i>l</i> ÷ الزمن <i>t</i>")}<p>معادلة أبعاد السرعة هي: <span class="ltr"><b>[ L / T ]</b></span></p><p>ولأن وحدة قياس المسافة هي المتر <span class="ltr">m</span> ووحدة قياس الزمن هي الثانية <span class="ltr">s</span>، تكون وحدة قياس السرعة <span class="ltr"><b>m/s</b></span>.</p>`)}
          ${H.table(["الكمية الفيزيائية","معادلة الأبعاد","الوحدة في النظام الدولي"],[["السرعة","[ L/T ]","m/s"],["التسارع","[ L/T² ]","m/s²"],["المساحة","[ L² ]","m²"],["الحجم","[ L³ ]","m³"]],{ltr:[1,2]})}
        </div>
      </div>
      ${H.co("act","اكتشف بنفسك (3)",`<p>هل يمكنك استنتاج معادلة أبعاد المساحة ووحدة قياسها؟ وماذا عن الحجم؟ ابدأ من العلاقة الرياضية لحساب كل منهما.</p>${H.rev(`<p><strong>المساحة</strong> = الطول × العرض ⇐ <span class="ltr">[L] × [L] = [L²]</span> ⇐ الوحدة <span class="ltr">m²</span></p><p><strong>الحجم</strong> = الطول × العرض × الارتفاع ⇐ <span class="ltr">[L] × [L] × [L] = [L³]</span> ⇐ الوحدة <span class="ltr">m³</span></p>`)}`)}
    </div></section>

    <section class="band band-dark"><div class="in">
      ${H.kick("اكتشف بنفسك (4) · ص 35")}
      <h2 class="h2 rv">صنّف <span class="acc">الكميات</span></h2>
      <p class="lead rv">لاحظ معادلات الأبعاد للكميات الفيزيائية التي درستها. هل تستطيع أن تصنّفها إلى مجموعتين؟ وما المعيار الذي اعتمدت عليه في التصنيف؟</p>
      <div class="rv" id="p21Sort"></div>
      <p class="lead rv sec-end">صنّف علماء الفيزياء الكميات الفيزيائية وفق <mark>معيار الاستقلالية</mark> إلى مجموعتين:</p>
      <div class="lp-tree rv" data-root="الكميات الفيزيائية">
        <div><h4>الكميات الأساسية</h4><p>هي كميات <strong>مستقلة بذاتها</strong>، ولا يمكن اشتقاقها من كميات أخرى.</p><div class="ex"><span>الطول</span><span><img src="${H.A}p21_kg.jpg" alt="">الكتلة</span><span>الزمن</span></div></div>
        <div><h4>الكميات المشتقة</h4><p>هي كميات <strong>غير مستقلة</strong>، يتم تعريفها بدلالة الكميات الأساسية.</p><div class="ex"><span><img src="${H.A}p21_speedo.jpg" alt="">السرعة</span><span>المساحة <b class="ltr">m²</b></span></div></div>
      </div>
    </div></section>

    <section class="band band-cream"><div class="in">
      ${H.kick("تحقق مما تعلمت · ص 35")}
      ${H.h2(`طبّق <span class="acc">ما تعلمت</span>`)}
      <div class="two">
        ${H.co("ex","1 · تحويل السرعة",`<p>تتحرك سيارة بسرعة <span class="ltr">80 km/h</span>. احسب سرعة السيارة بالوحدة الدولية.</p>${H.rev(`<span class="step">كل 1 km = 1000 m وكل 1 h = 3600 s</span>${H.sol("v = 80 × 1000 m ÷ 3600 s ≈ 22.2 m/s")}`)}`)}
        ${H.co("ex","2 · أبعاد القوة",`<p>القوة كمية فيزيائية مشتقة. إذا علمت أن العلاقة الرياضية لحساب القوة وفق القانون الثاني لنيوتن هي <span class="ltr"><b>F = m a</b></span>، حيث <i>F</i> القوة و<i>m</i> الكتلة و<i>a</i> التسارع. هل تستطيع استنتاج معادلة الأبعاد للقوة؟ وماذا عن وحدة قياسها؟</p>${H.rev(`${H.sol("[F] = [M] × [L/T²] = [M L / T²]")}<p>وحدة القياس: <span class="ltr"><b>kg·m/s²</b></span>، وتسمى أيضاً <strong>النيوتن N</strong>.</p>`)}`)}
      </div>
    </div></section>

    <section class="band band-imm"><img class="bg" src="${H.A}p21_star2.jpg" alt="" loading="lazy"><div class="in cols">
      <div class="rv">
        ${H.kick("إضاءة فيزيائية · ص 36")}
        <h2 class="h2">السنة <span class="acc">الضوئية</span></h2>
        <p>تُعدّ السنة الضوئية أحد أكثر المفاهيم إثارة في الفيزياء والفلك، وهي <mark>ليست وحدة قياس للزمن</mark> كما يوحي اسمها، بل هي وحدة هائلة جداً <strong>لقياس المسافة</strong>، تُستخدم لترجمة الأبعاد الشاسعة في الكون.</p>
        <p>إذ تعادل المسافة التي يقطعها الضوء في الفراغ خلال سنة أرضية واحدة. وبما أن الضوء هو أسرع شيء في الكون (إذ ينطلق بسرعة تقارب <span class="ltr">300 000 km</span> في الثانية الواحدة)؛ فإن المسافة التي يقطعها الضوء في سنة تصل إلى حوالي <span class="ltr"><b>9.46</b></span> تريليون كيلومتر.</p>
        <p>فعندما نريد أن نعبّر عن بُعد أقرب نجم إلى الأرض، والذي يعادل بوحدة الكيلومتر <span class="ltr">40 000 000 000 000 km</span>، نستطيع أن نقول إنه يبعد عن الأرض مسافة <span class="ltr"><b>4.2</b></span> سنة ضوئية.</p>
      </div>
      <div class="rv">
        <div class="chips" style="margin-bottom:16px"><div class="glass chip"><span class="num"><b data-count="9.46" data-dec="2">9.46</b><em>تريليون km</em></span><span class="l">سنة ضوئية واحدة</span></div><div class="glass chip"><span class="num"><b data-count="4.2" data-dec="1">4.2</b><em>سنة ضوئية</em></span><span class="l">بُعد أقرب نجم إلى الأرض</span></div></div>
        ${H.co("act","احسب!",`<p>إذا كان الضوء يستغرق <span class="ltr">8.3</span> دقائق ليصلنا من الشمس، فكم تبعد الشمس عنّا بالوحدة الدولية؟</p>${H.rev(`<span class="step">الزمن: t = 8.3 × 60 = 498 s · سرعة الضوء ≈ 3 × 10⁸ m/s</span>${H.sol("d = v × t = 3 × 10⁸ × 498 ≈ 1.5 × 10¹¹ m")}`)}`)}
      </div>
    </div></section>
    ${H.qa()}`,
    scrubs:[{sel:"#p21Pow",dur:8000,init(stage,c){
      const dg=stage.querySelector("[data-dg]"), sci=stage.querySelector("[data-sci]"), lbl=stage.querySelector("[data-lbl]"), box=stage.querySelector("[data-pow]");
      const f0=stage.querySelector("[data-f0]"), f1=stage.querySelector("[data-f1]");
      const big="100,000,000,000,000".split(""), small="0.000000001".split("");
      let mode=-1, spans=[];
      function build(m){ mode=m; const arr=m===0?big:small; dg.innerHTML=arr.map(ch=>`<i class="${ch==="0"?"z":""}">${ch}</i>`).join("")+' <i>m</i>'; spans=Array.from(dg.querySelectorAll("i")); }
      function layout(W,Hh){ const n=W<700; box.style.cssText=`position:absolute;left:0;right:0;top:${n?Hh*0.40:Hh*0.30}px;padding:0 12px`; [f0,f1].forEach(f=>f.style.cssText=n?`top:12px;left:50%;transform:translateX(-50%);width:min(250px,64vw)`:`top:22px;right:28px;width:min(360px,28vw)`); }
      function render(tp){
        const m=tp<0.5?0:1; if(m!==mode) build(m);
        f0.style.opacity=m===0?1:0; f1.style.opacity=m===1?1:0;
        if(m===0){
          const k=Math.min(14,Math.floor((tp/0.46)*15)); let z=0;
          spans.forEach((s,i)=>{ if(big[i]==="0"){ z++; s.className="z"+(z<=k?" hit":""); } });
          lbl.textContent="المسافة بين النجوم تقدّر بحوالي";
          sci.innerHTML=`1 × 10<sup>${k}</sup> m`;
        } else {
          const k=Math.min(9,Math.floor(((tp-0.5)/0.46)*10)); let d=0, after=false;
          spans.forEach((s,i)=>{ const ch=small[i]; if(ch==="."){ after=true; s.className=""; return; } if(after&&i<small.length){ d++; s.className=(d<=k?"hit":""); } });
          lbl.textContent="المسافة بين الذرات في المادة تقدّر بحوالي";
          sci.innerHTML=`1 × 10<sup>${k?"-"+k:0}</sup> m`;
        }
      }
      return {layout,render};
    }}],
    init(root,c){
      /* اختيار الصفات القابلة للقياس */
      const pick=root.querySelector("#p21Pick");
      pick.querySelectorAll("button").forEach(b=>b.onclick=()=>b.classList.toggle("on"));
      root.querySelector("#p21PickChk").onclick=()=>pick.querySelectorAll("button").forEach(b=>{
        const ok=b.dataset.ok==="1", on=b.classList.contains("on"); b.classList.remove("ok","bad"); b.classList.add(ok===on?"ok":"bad");
        b.querySelector(".why").textContent= ok ? "قابلة للقياس برقم ووحدة" : "لا يمكن قياسها بدقة";
      });
      /* التصنيف: أساسية / مشتقة */
      sorter(root.querySelector("#p21Sort"),[{t:"[ M ]",b:"a",ltr:1},{t:"[ L/T ]",b:"d",ltr:1},{t:"[ L² ]",b:"d",ltr:1},{t:"[ L ]",b:"a",ltr:1},{t:"[ T ]",b:"a",ltr:1},{t:"[ L³ ]",b:"d",ltr:1}],
        [{id:"a",t:"المجموعة الأولى: مستقلة بذاتها"},{id:"d",t:"المجموعة الثانية: مشتقة من غيرها"}],"أحسنت! المعيار هو الاستقلالية: L و M و T أساسية، والبقية مشتقة منها.");
      /* درج البادئات */
      const ST=[{p:"G",n:"جيجا",e:9},{p:"M",n:"ميجا",e:6},{p:"k",n:"كيلو",e:3},{p:"",n:"وحدة القياس",e:0},{p:"m",n:"مللي",e:-3},{p:"μ",n:"ميكرو",e:-6},{p:"n",n:"نانو",e:-9}];
      const host=root.querySelector("#p21Stairs");
      host.innerHTML=`<div class="row">${ST.map((s,i)=>`<div class="st ${s.e===0?"base":""}" data-i="${i}" style="height:${100-i*11}%"><b>${s.p||"—"}</b><span>${s.n}</span><em>10${sup(s.e)}</em></div>`).join("")}${ST.slice(0,-1).map((s,i)=>`<div class="hop" data-h="${i}"></div>`).join("")}</div>
        <div class="form"><label>القيمة <input class="lp-inp num" type="number" step="any" value="4.56" data-v></label>
          <label>من <select data-f>${ST.map((s,i)=>`<option value="${i}" ${i===5?"selected":""}>${s.p||"·"}</option>`).join("")}</select></label>
          <label>إلى <select data-t>${ST.map((s,i)=>`<option value="${i}" ${i===3?"selected":""}>${s.p||"·"}</option>`).join("")}</select></label>
          <label>الوحدة <select data-u><option value="m">m</option><option value="g">g</option><option value="s">s</option></select></label>
          <button type="button" class="lp-btn" data-go>حوّل</button></div>
        <div class="res" data-res>اختر القيمة والوحدتين ثم اضغط «حوّل».</div>`;
      const steps=host.querySelectorAll(".st"), hops=host.querySelectorAll(".hop"), res=host.querySelector("[data-res]");
      function placeHops(){ const row=host.querySelector(".row").getBoundingClientRect(); hops.forEach((h,i)=>{ const a=steps[i].getBoundingClientRect(), b=steps[i+1].getBoundingClientRect(); h.style.left=((a.right+b.left)/2-row.left)+"px"; h.style.top=(b.top-row.top-26)+"px"; }); }
      let timer=0;
      function run(v,fi,ti,u){
        clearTimeout(timer); placeHops();
        steps.forEach(s=>s.classList.remove("from","to","cur")); hops.forEach(h=>{ h.classList.remove("on"); h.textContent=""; });
        steps[fi].classList.add("from"); steps[ti].classList.add("to");
        const dir=ti>fi?1:-1; let i=fi, e=0;
        const name=s=>(ST[s].p||"")+u;
        const fin=()=>{ const ee=ST[fi].e-ST[ti].e; res.innerHTML = ee===0 ? `${v} ${name(fi)} = <b>${v} ${name(ti)}</b>` : `${v} ${name(fi)} = <b>${v} × 10${sup(ee)} ${name(ti)}</b>`; steps.forEach(s=>s.classList.remove("cur")); };
        if(fi===ti){ fin(); return; }
        res.textContent="…";
        const tick=()=>{
          steps.forEach(s=>s.classList.remove("cur")); steps[i].classList.add("cur");
          if(i===ti){ fin(); return; }
          const h=hops[Math.min(i,i+dir)]; h.textContent= dir>0 ? "× 10³" : "× 10⁻³"; h.classList.add("on");
          i+=dir; timer=setTimeout(tick,c.reduce?0:650);
        };
        tick();
      }
      const go=()=>{ const v=host.querySelector("[data-v]").value||"1"; run(v,+host.querySelector("[data-f]").value,+host.querySelector("[data-t]").value,host.querySelector("[data-u]").value); };
      host.querySelector("[data-go]").onclick=go;
      root.querySelectorAll("[data-demo]").forEach(b=>b.onclick=()=>{ const [v,f,t]=b.dataset.demo.split("|"); host.querySelector("[data-v]").value=v; host.querySelector("[data-f]").value=ST.findIndex(s=>s.p===f); host.querySelector("[data-t]").value=ST.findIndex(s=>s.p===(t==="m"?"":t)); host.querySelector("[data-u]").value="m"; host.scrollIntoView({behavior:c.reduce?"auto":"smooth",block:"center"}); setTimeout(go,c.reduce?0:500); });
      window.addEventListener("resize",placeHops);
    },
    qa:[
      {type:"tf",tag:"ضع علامة (✓) أو (✗)",q:"ضع علامة (✓) أمام العبارة الصحيحة وعلامة (✗) أمام العبارة غير الصحيحة:",items:[
        {s:"تعتبر الكتلة من الكميات الفيزيائية الأساسية.",ok:true,why:"الكتلة كمية مستقلة بذاتها لا تُشتق من غيرها."},
        {s:"وحدة قياس الطول في النظام الدولي للوحدات هي الكيلوجرام.",ok:false,why:"وحدة الطول هي المتر m، أما الكيلوجرام kg فهو وحدة الكتلة."}]},
      {type:"mcq",tag:"ضع علامة (✓)",q:"تساوي المسافة 5 km بالوحدة الدولية:",opts:["5 × 10³ m","5 × 10⁻³ m","5 × 10⁶ m","0.5 m"],ans:"<p>من الكيلو k إلى وحدة القياس درجة واحدة نزولاً: نضرب في <span class='ltr'>10³</span>.</p>"},
      {type:"mcq",tag:"ضع علامة (✓)",q:"معادلة الأبعاد للتسارع هي:",opts:["[ L/T² ]","[ L/T ]","[ L² ]","[ M L/T² ]"],ans:"<p>وحدة التسارع <span class='ltr'>m/s²</span> ⇐ أبعاده <span class='ltr'>[L/T²]</span>.</p>"},
      {type:"open",tag:"عدّد",q:"عدّد أهمية النظام الدولي للوحدات.",ans:"<ul><li>النظام المعتمد لدى معظم دول العالم (لغة عالمية بين العلماء تمنع أخطاء مثل ضياع مسبار المريخ).</li><li>يعتمد على النظام العشري الذي يسهّل التحويل بين الوحدات.</li><li>يعبّر عن الكميات الفيزيائية بشكل أكثر دقة.</li></ul>"},
      {type:"open",tag:"عدّد",q:"عدّد أهمية دراسة معادلة الأبعاد في الفيزياء.",ans:"<ul><li>تتيح للعلماء التنبؤ بالقوانين الفيزيائية واستنتاجها رياضياً قبل إجراء التجارب.</li><li>تساعد في معرفة وحدة القياس لأي كمية فيزيائية.</li></ul>"},
      {type:"open",tag:"قارن",q:"قارن بين الكميات الأساسية والكميات المشتقة من حيث المثال.",btn:"أظهر جدول المقارنة",ans:`<table class="lp-table"><thead><tr><th>وجه المقارنة</th><th>الكميات الأساسية</th><th>الكميات المشتقة</th></tr></thead><tbody><tr><td>التعريف</td><td>مستقلة بذاتها ولا تُشتق من غيرها</td><td>غير مستقلة، تُعرّف بدلالة الأساسية</td></tr><tr><td>مثال</td><td>الطول، الكتلة، الزمن</td><td>السرعة، التسارع، المساحة، الحجم</td></tr></tbody></table>`}
    ]
  });

  /* ======================= [1-2] الكميات الفيزيائية العددية والمتجهة (ص 38–48) ======================= */
  /* رسم خط بياني متحرك (نقاط ثم خط) */
  function plotAnim(svg,o,c,done){
    svg.innerHTML=""; const ax=c.axes(svg,o);
    const pts=o.pts.map(([x,y])=>[ax.X(x),ax.Y(y)]);
    if(o.area){ c.svgEl("path",{d:`M${pts[0][0]},${ax.Y(0)} `+pts.map(p=>`L${p[0]},${p[1]}`).join(" ")+` L${pts[pts.length-1][0]},${ax.Y(0)} Z`,class:"area"},ax.g); }
    const line=c.svgEl("polyline",{points:pts.map(p=>p.join(",")).join(" "),class:o.cls||"ln"},ax.g);
    const L=pts.reduce((s,p,i)=>i?s+Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1]):0,0);
    const dots=pts.map(p=>c.svgEl("circle",{cx:p[0],cy:p[1],r:6,class:"pt",style:"opacity:0"},ax.g));
    (o.labels||[]).forEach(l=>{ const t=c.svgEl("text",{x:ax.X(l[0]),y:ax.Y(l[1]),"text-anchor":l[3]||"middle",class:"lab"},ax.g); t.textContent=l[2]; });
    if(c.reduce||o.instant){ dots.forEach(d=>d.style.opacity=1); done&&done(ax); return ax; }
    line.style.strokeDasharray=L; line.style.strokeDashoffset=L;
    const t0=performance.now(), D=o.dur||1800;
    (function f(now){ const k=Math.min(1,(now-t0)/D); line.style.strokeDashoffset=L*(1-k);
      dots.forEach((d,i)=>{ if(k>=i/(pts.length-1)-0.001) d.style.opacity=1; });
      if(k<1) requestAnimationFrame(f); else done&&done(ax); })(t0);
    return ax;
  }

  register("p12",{
    pages:[38,48],
    html:(H)=>`
    ${H.hero({bg:"p12_towers.jpg",kick:"الدرس [1-2] · الفيزياء — الفصل الثاني: الحركة في بُعد واحد",long:true,
      title:`الكميات العددية <span class="acc">والمتجهة</span>`,
      sub:"هل تعلم أن كوكب الأرض يتحرك حول نفسه بسرعة تفوق <span class=\"ltr\">1600 km/h</span>؟ ومع ذلك أنت الآن تقرأ بهدوء تام!",
      learn:["مفهوم الحركة وأنواعها","الفرق بين الكميات العددية والمتجهة","المسافة والإزاحة، والسرعة العددية والمتجهة","تمثيل الحركة بيانياً ومفهوم التسارع"],
      chips:[{n:1600,u:"km/h",l:"سرعة دوران الأرض حول نفسها (تقريباً)"},{n:2,l:"نوعان للحركة: انتقالية ودورية"}]})}

    <section class="band band-cream"><div class="in cols">
      <div class="rv">
        ${H.kick("من الكتاب · ص 38")}
        <h2 class="h2">الحركة <span class="acc">نبض الكون</span></h2>
        <p class="lead">فلماذا لا نشعر بكل هذه الحركة؟ ماذا لو توقفت الأرض فجأة؟ أو سكنت الرياح؟ أو توقفت الإلكترونات عن الحركة؟</p>
        <p>كيف سيبدو الكون حينها؟ هل سيبقى كما هو… أم كل شيء سيتغيّر؟</p>
        <p>الحركة ليست مجرد انتقال مكاني، بل هي <mark>نبض الكون وأساس وجوده</mark>.</p>
        ${H.co("note","فكّر !!",`<p><strong>ما الحركة؟ كيف نصفها بدقة؟</strong></p>`)}
      </div>
      ${H.fig("p12_towers.jpg","أبراج الكويت: كل ما حولنا في حركة مستمرة (من الكتاب ص 38).","أبراج الكويت")}
    </div></section>

    <section class="band band-cream" style="padding-top:0"><div class="in">
      ${H.co("act","اكتشف بنفسك (1)",`<div class="cols" style="align-items:center"><div><p>ضع كتاباً فوق الطاولة، واطلب من صديقك أن يُغمض عينيه. غيّر موضع الكتاب وضعه تحت الطاولة، ثم اطلب من صديقك أن يصف ما حدث للكتاب.</p><p><strong>هل لاحظ أنك حرّكت الكتاب؟ ما هي الحركة؟</strong></p></div>
        <div class="two" style="gap:10px"><img src="${H.A}p12_tab1.jpg" alt="الكتاب فوق الطاولة" loading="lazy" style="width:100%;border-radius:12px;background:#fff"><img src="${H.A}p12_tab2.jpg" alt="الكتاب تحت الطاولة" loading="lazy" style="width:100%;border-radius:12px;background:#fff"></div></div>`)}
      ${H.co("def","تعريف",`<p><strong>الحركة في الفيزياء:</strong> <mark>تغيّر موضع الجسم</mark> بالنسبة إلى جسم آخر يُسمّى <strong>الجسم المرجعي</strong>.</p><p>يُستخدم الجسم المرجعي لمقارنة موقع جسم متحرك بالنسبة له، لتحديد ما إذا كان قد غيّر موضعه أم لا. فإذا تغيّرت المسافة أو الاتجاه بين الجسم وهذا الجسم المرجعي، يُعتبر الجسم في حالة حركة.</p>`)}
    </div></section>

    <section class="band band-dark"><div class="in">
      ${H.kick("أنواع الحركة · ص 39")}
      <h2 class="h2 rv">نوعان <span class="acc">للحركة</span></h2>
      <p class="lead rv">تنقسم الحركة بشكل أساسي إلى نوعين: <strong>الحركة الانتقالية</strong> و<strong>الحركة الدورية</strong>. اسحب البطاقات جانبياً.</p>
      ${H.hrow("p12Types",[
        {img:"p12_cars.jpg",contain:1,h:`انتقالية <span class="acc">في خط مستقيم</span>`,p:"<p><strong>الحركة الانتقالية:</strong> ينتقل فيها الجسم بين نقطتين (بداية ونهاية)، سواء في خط مستقيم أفقي أو رأسي، مثل <mark>حركة السيارات في الشوارع المستقيمة</mark>. <small>الشكل (1)</small></p>"},
        {img:"p12_proj.jpg",contain:1,h:`انتقالية <span class="acc">في مسار منحنٍ</span>`,p:"<p>وقد تكون الحركة الانتقالية في مسار منحنٍ، مثل <mark>حركة المقذوفات</mark> كالكرة المرمية نحو السلة. <small>الشكل (2)</small></p>"},
        {img:"p12_osc.jpg",contain:1,h:`دورية <span class="acc">اهتزازية</span>`,p:"<p><strong>الحركة الدورية:</strong> تكرّر نفسها في فترات زمنية منتظمة، وتشمل الحركة الاهتزازية مثل <mark>حركة البندول والنابض</mark>. <small>الشكل (3)</small></p>"},
        {img:"p12_orbit.jpg",contain:1,h:`دورية <span class="acc">دائرية</span>`,p:"<p>وتشمل الحركة الدورية أيضاً <strong>الحركة الدائرية</strong>، كحركة <mark>دوران القمر حول الأرض</mark>. <small>الشكل (4)</small></p>"}],"4 بطاقات")}
    </div></section>

    <section class="band band-cream"><div class="in cols" style="align-items:start">
      <div class="rv">
        ${H.kick("اكتشف بنفسك (2) · ص 40")}
        <h2 class="h2">هل يكفي <span class="acc">المقدار</span>؟</h2>
        <p>كيف سيتأثر الكتاب على الطاولة إذا ما أثّرت عليه بقوة مقدارها <span class="ltr">5 N</span>؟ <strong>يصعب عليك تحديد أثر القوة بدون معرفة اتجاهها.</strong></p>
        <p>الآن، كيف سيتأثر الكتاب إذا ما أثّرت عليه بقوة <span class="ltr">5 N</span> باتجاه اليمين؟ <mark>سيتحرك الكتاب باتجاه اليمين.</mark></p>
        ${H.co("imp","لاحظ!",`<p>لنعرف أثر القوة من المهم أن <strong>نحدّد اتجاهها</strong>.</p>`)}
      </div>
      ${H.fig("p12_bookf.jpg","قوة مقدارها 5 N تؤثر في الكتاب باتجاه اليمين (من الكتاب ص 40).","كتاب على طاولة وسهم القوة","small contain")}
    </div></section>

    <section class="band band-cream" style="padding-top:0"><div class="in">
      <p class="lead rv">إذاً وفق معيار <mark>الحاجة إلى تحديد الاتجاه</mark> لوصف الكمية وصفاً تاماً، تُصنّف الكميات الفيزيائية إلى مجموعتين:</p>
      <div class="lp-tree rv" data-root="الكميات الفيزيائية">
        <div><h4>الكميات العددية</h4><p>هي الكميات التي يكفي لوصفها تحديد <strong>المقدار ووحدة القياس</strong>.</p><div class="ex"><span><img src="${H.A}p21_kg.jpg" alt="">الكتلة</span><span>الزمن</span></div></div>
        <div><h4>الكميات المتجهة</h4><p>هي الكميات التي لا يكتمل وصفها إلا بتحديد <strong>المقدار ووحدة القياس والاتجاه</strong>.</p><div class="ex"><span><img src="${H.A}p12_boy.jpg" alt="" style="width:64px">القوة</span></div></div>
      </div>
      ${H.co("act","صنّف",`<p>هل تستطيع أن تفكّر بأمثلة أخرى للكميات العددية والمتجهة؟ هل الطول كمية عددية أم متجهة؟ صنّف الكميات التالية:</p><div id="p12Sort"></div>`)}
    </div></section>

    <section class="band band-dark"><div class="in">
      ${H.kick("Displacement And Distance · ص 41")}
      <h2 class="h2 rv">المسافة <span class="acc">والإزاحة</span></h2>
      <p class="lead rv"><strong>اكتشف بنفسك (3):</strong> تحركت سيارة وفق المسار المبيّن: <span class="ltr">3 km</span> غرباً ثم <span class="ltr">2 km</span> جنوباً ثم <span class="ltr">3 km</span> شرقاً خلال ساعتين. مرّر الصفحة أو اضغط «شغّل» وراقب العدّادين: <mark>المسافة</mark> تزداد دائماً، أما <mark>الإزاحة</mark> فهي السهم الأزرق المستقيم من البداية إلى موضع السيارة.</p>
    </div></section>
    ${H.track("p12Walk",4.6,`
      <img class="bgimg" data-map src="${H.A}aerial_grid.jpg" alt="منظر علوي لشوارع حي سكني" style="object-fit:fill">
      <svg class="lp-svgover" aria-hidden="true">
        <path class="path" data-full/><path class="pathdone" data-done/>
        <path class="vecw" data-vw/><path class="vec" data-v/>
        <circle class="mk" r="11" data-s/><circle class="mk" r="11" data-e style="fill:#ff5a1f"/>
      </svg>
      <img class="lp-sprite" src="${H.A}car_top.png" alt="سيارة" data-car>
      <div class="lp-cap" data-l1>البداية</div><div class="lp-cap" data-l2>النهاية</div>
      <div class="lp-cap ltr" data-k1>3 km</div><div class="lp-cap ltr" data-k2>2 km</div><div class="lp-cap ltr" data-k3>3 km</div>
      <div class="lp-cap" data-n style="font-size:.66em">↑ شمال</div>
      <div class="lp-cap ltr" data-dx style="background:#2563eb;border-color:#fff"></div>
      <aside class="glass lp-hud" data-hud>
        <h3>مرّر للأسفل أو اضغط «شغّل»</h3>
        <div class="mets">
          <div class="met"><span class="v" data-mt>0.00</span><span class="u">h</span><span class="n">الزمن t</span></div>
          <div class="met"><span class="v" data-md>0.0</span><span class="u">km</span><span class="n">المسافة d</span></div>
          <div class="met"><span class="v" data-mx>0.0</span><span class="u">km</span><span class="n">الإزاحة Δx</span></div>
        </div>
        <div class="hud-g"><span>اتجاه الإزاحة</span><span data-dir>—</span></div>
        <div class="hud-law" data-law dir="ltr" style="text-align:left"><div>v = d / t</div><div>v⃗ = Δx⃗ / t</div></div>
        ${H.ctl("p12WalkCtl","الزمن")}
      </aside>`,"المسافة والإزاحة")}

    <section class="band band-cream"><div class="in">
      <div class="cols" style="align-items:start">
        <div>
          ${H.co("def","تعريف",`<p>يسمّي الفيزيائيون <strong>طول المسار الكلي المقطوع</strong> بـ<mark>المسافة (d)</mark>، ووحدة قياسها المتر، وهي <strong>كمية عددية</strong>. في الخريطة المقابلة يمثّل المسار البرتقالي المسافة بين النقطتين A و B.</p>`)}
          ${H.co("def","تعريف",`<p>أما <strong>أقصر بُعد مستقيم بين نقطة البداية والنهاية</strong> فيسمى <mark>الإزاحة (Δx⃗)</mark>، وتمثل بالمسار الأزرق على الخريطة المقابلة. تُحدّد دائماً باتجاه من نقطة البداية إلى نقطة النهاية، لذلك هي <strong>كمية متجهة</strong>، ووحدة قياسها المتر.</p>`)}
        </div>
        ${H.fig("p12_map.jpg","خريطة الكويت: المسار البرتقالي يمثّل المسافة، والخط الأزرق يمثّل الإزاحة من A إلى B (من الكتاب ص 41).","خريطة المسافة والإزاحة","small contain")}
      </div>
      <div class="cols" style="align-items:start">
        ${H.co("ex","مثال (1)",`<p>حدّد المسافة والإزاحة في المسار نصف الدائري التالي (نصف القطر <span class="ltr">r = 4 m</span>). تذكّر أن محيط الدائرة يُحسب من العلاقة <span class="ltr"><b>S = 2πr</b></span>.</p>
          <span class="step">المسافة (d) = نصف محيط الدائرة</span>${H.sol("d = S/2 = 2πr/2 = πr = π × 4 = 12.56 m")}
          <span class="step">الإزاحة (Δx) = ضعف نصف القطر</span>${H.sol("Δx = 2r = 2 × 4 = 8 m")}<p>باتجاه <mark>الغرب</mark> (من البداية إلى النهاية).</p>`)}
        ${H.fig("p12_semi.jpg","مسار نصف دائري من البداية إلى النهاية (من الكتاب ص 41).","مسار نصف دائري","small contain")}
      </div>
    </div></section>

    <section class="band band-cream" style="padding-top:0"><div class="in">
      ${H.kick("Speed And Velocity · ص 42")}
      ${H.h2(`السرعة العددية <span class="acc">والسرعة المتجهة</span>`)}
      <div class="two">
        ${H.co("law","قانون",`<p><strong>السرعة العددية (v):</strong> هي <mark>المسافة المقطوعة خلال وحدة الزمن</mark>.</p>${H.eq("<i>v</i> = <i>d</i> / <i>t</i>")}<p>وحدة قياسها <span class="ltr">m/s</span>، وهي كمية <strong>عددية</strong>.</p>`)}
        ${H.co("law","قانون",`<p><strong>السرعة المتجهة (v⃗):</strong> تُعرّف بأنها <mark>تغيّر متجه الإزاحة خلال وحدة الزمن</mark>.</p>${H.eq("<i>v⃗</i> = Δ<i>x⃗</i> / <i>t</i>")}<p>وحدة قياسها <span class="ltr">m/s</span>، وهي كمية <strong>متجهة</strong>.</p>`)}
      </div>
      <div class="two">
        ${H.co("ex","مثال (2)",`<p>تحركت سيارة وفق المسار السابق (<span class="ltr">3 km</span> ثم <span class="ltr">2 km</span> ثم <span class="ltr">3 km</span>). احسب السرعة العددية والسرعة المتجهة للسيارة إذا علمت أنها استغرقت ساعتين في رحلتها.</p>
          ${H.sol("v = d / t = 8 / 2 = 4 km/h")}${H.sol("v⃗ = Δx⃗ / t = 2 / 2 = 1 km/h")}<p>والسرعة المتجهة <mark>باتجاه الجنوب</mark>.</p>`)}
        ${H.co("imp","لاحظ!",`<p>يمكن أن يتساوى مقدار السرعة العددية مع مقدار السرعة المتجهة إذا كانت الحركة <mark>في خط مستقيم وفي اتجاه واحد</mark>.</p>`)}
      </div>
    </div></section>

    <section class="band band-dark"><div class="in">
      ${H.kick("اكتشف بنفسك (4) · ص 43")}
      <h2 class="h2 rv">منحنى <span class="acc">(الإزاحة – الزمن)</span></h2>
      <p class="lead rv">تحركت سيارة فتغيّرت الإزاحة المقطوعة خلال الزمن كما في جدول البيانات. اضغط «مثّل البيانات» لرسم المنحنى.</p>
      <div class="cols" style="align-items:start">
        <div class="rv">
          ${H.table(["الزمن (s)","0","1","2","3"],[["الإزاحة (m)","0","5","10","15"]],{ltr:[1,2,3,4]})}
          <button type="button" class="lp-btn" id="p12XtBtn">مثّل البيانات</button>
          ${H.co("note","صف الحركة",`<p>هل السيارة تتحرك بسرعة ثابتة أم متغيّرة؟ احسب ميل المنحنى. ماذا يمثّل؟</p>${H.rev(`${H.sol("slope = Δx / Δt = (15 − 0) / (3 − 0) = 5 m/s")}<p>الميل ثابت ويمثّل <mark>مقدار السرعة</mark>؛ فالسيارة تتحرك بسرعة ثابتة <span class="ltr">5 m/s</span>.</p>`)}`)}
        </div>
        <div class="lp-chart rv"><svg id="p12Xt" role="img" aria-label="منحنى الإزاحة والزمن"></svg></div>
      </div>
      ${H.co("def","تعريف",`<p>عندما يتحرك الجسم في خط مستقيم وفي اتجاه واحد ويقطع مسافات متساوية خلال أزمنة متساوية، توصف سرعته <mark>بالسرعة المنتظمة</mark>، وتكون سرعته ثابتة مقداراً واتجاهاً.</p>`)}
      <div class="cols" style="align-items:center">
        ${H.co("ex","مثال (3)",`<p>ما ميل المنحنى البياني (الإزاحة – الزمن) المقابل؟ صف الحركة.</p>${H.sol("slope = Δx / Δt = (35 − 35) / (10 − 0) = 0")}<p>ميل المنحنى يساوي صفراً ويمثّل مقدار السرعة، مما يدل على أن <mark>الجسم ساكن لا يتحرك</mark>.</p>`)}
        <div class="lp-chart rv"><svg id="p12Ex3" role="img" aria-label="خط أفقي عند 35 m"></svg></div>
      </div>
    </div></section>

    <section class="band band-cream"><div class="in">
      ${H.kick("Acceleration · ص 44")}
      ${H.h2(`التسارع`)}
      ${H.lead("لا تتحرك جميع الأجسام بسرعة منتظمة؛ فأحياناً تزداد السرعة وأحياناً أخرى تتناقص. اهتم علماء الفيزياء بدراسة التغيّر في متجه السرعة (مقداراً واتجاهاً) من أجل وصف دقيق للحركة.")}
      ${H.co("act","اكتشف بنفسك (5)",`<p>التمثيل البياني التالي يمثّل حركة سيارتين A و B. من ملاحظتك للبيانات في المنحنيين: صف حركة كل من السيارتين، واحسب ميل المنحنى. ماذا يمثّل؟</p>
        <div class="two"><div><div class="lp-chart"><svg id="p12A" role="img" aria-label="السيارة A"></svg></div><p class="chart-cap">السيارة (A)</p></div><div><div class="lp-chart"><svg id="p12B" role="img" aria-label="السيارة B"></svg></div><p class="chart-cap">السيارة (B)</p></div></div>
        ${H.rev(`<p><strong>السيارة A:</strong> سرعتها تزداد بانتظام من 0 إلى <span class="ltr">15 m/s</span> خلال <span class="ltr">7 s</span>: ${H.sol("slope = (15 − 0) / (7 − 0) ≈ 2.14 m/s²")}</p><p><strong>السيارة B:</strong> سرعتها تتناقص بانتظام من <span class="ltr">16 m/s</span> حتى تتوقف خلال <span class="ltr">8 s</span>: ${H.sol("slope = (0 − 16) / (8 − 0) = −2 m/s²")}</p><p>الميل يمثّل <mark>التسارع</mark>.</p>`)}`)}
      <div class="two">
        ${H.co("def","تعريف",`<p>تسمى الحركة التي يتغيّر فيها متجه السرعة بمعدل منتظم سواءً بالزيادة أو بالنقصان <mark>بالحركة المتسارعة بانتظام</mark>.</p><p>و<strong>المعدل الزمني للتغيّر في متجه السرعة</strong> يسمى <mark>تسارع</mark>، ويُرمز له بالرمز <span class="ltr">a⃗</span>.</p>`)}
        ${H.co("law","قانون",`${H.eq("<i>a⃗</i> = Δ<i>v⃗</i> / Δ<i>t</i>")}${H.eq("<i>a</i> = (<i>v</i> − <i>v</i>₀) / Δ<i>t</i>")}<p>حيث <span class="ltr">v₀</span> السرعة الابتدائية، و<span class="ltr">v</span> السرعة النهائية، و<span class="ltr">Δt</span> الزمن المستغرق. وحدة قياسه <span class="ltr">m/s²</span>، وهو كمية <strong>متجهة</strong>.</p>`)}
      </div>
      <div class="two">
        ${H.co("ex","مثال (4)",`<p>بدأت سيارة حركتها من السكون فتزايدت سرعتها بانتظام حتى أصبحت <span class="ltr">40 m/s</span> بعد مرور <span class="ltr">5 s</span>. صف ماذا حدث للسرعة؟ احسب التسارع الذي تتحرك به السيارة.</p>${H.sol("a = (v − v₀) / t = (40 − 0) / 5 = 8 m/s²")}<p>السرعة <mark>تغيّرت بالزيادة</mark>.</p>`)}
        ${H.co("ex","مثال (5)",`<p>تتحرك سيارة بسرعة <span class="ltr">25 m/s</span>، ضغط سائقها على الفرامل فتناقصت سرعتها بانتظام حتى توقفت بعد مرور <span class="ltr">10 s</span>. صف ماذا حدث للسرعة؟ احسب التسارع.</p>${H.sol("a = (v − v₀) / t = (0 − 25) / 10 = −2.5 m/s²")}<p>السرعة <mark>تغيّرت بالنقصان</mark>.</p>`)}
      </div>
      <p class="rv">عندما تتغيّر السرعة بالزيادة تكون قيمة السرعة النهائية أكبر من السرعة الابتدائية، فتكون قيمة التسارع <strong>موجبة</strong>. أما عندما تتغيّر السرعة بالنقصان تكون السرعة النهائية أصغر من الابتدائية، فتكون قيمة التسارع <strong>سالبة</strong>. وعندما تتساوى السرعتان النهائية والابتدائية يكون التسارع <strong>صفراً</strong>، حيث إن الجسم يتحرك بسرعة منتظمة (ثابتة).</p>
      ${H.table(["التسارع","موجب","صفر","سالب"],[["العلاقة بين v₀ و v","v > v₀","v = v₀","v < v₀"],["التغيّر في السرعة","السرعة تتزايد","السرعة ثابتة","السرعة تتناقص"]],{cap:"الجدول (1)"})}
      ${H.co("imp","مهم",`<p>في <strong>المسار الدائري</strong> حتى مع ثبات مقدار سرعة الجسم أحياناً، إلا أن التغيّر في اتجاه السرعة يجعل الحركة متسارعة؛ حيث إن <mark>التسارع هو التغيّر في متجه السرعة سواء في مقدارها أو اتجاهها أو كليهما معاً</mark>.</p>`)}
    </div></section>

    <section class="band band-dark"><div class="in">
      ${H.kick("نشاط عملي (1) · ص 46")}
      <h2 class="h2 rv">قياس تسارع <span class="acc">جسمٍ ما</span></h2>
      <div class="cols" style="align-items:start">
        <div class="rv">
          ${H.co("act","تحتاج إلى",`<p>مضمار هوائي، عربة، بوابتان ضوئيتان، عدّاد زمني، خيط، بكرة، كتل مختلفة، جهاز حاسوب.</p><p><strong>قبل إجراء النشاط</strong> تذكّر المعادلة <span class="ltr"><b>a = (v − v₀) / Δt</b></span> لحساب تسارع جسمٍ ما.</p>`)}
          ${H.co("act","خطوات إجراء النشاط",`<ol><li>ثبّت المضمار الهوائي أفقياً وشغّل مضخة الهواء.</li><li>ضع البوابتين الضوئيتين واترك بينهما مسافة مناسبة.</li><li>ضع العربة على المضمار، واربطها بخيط يمر فوق البكرة.</li><li>علّق كتلة صغيرة في طرف الخيط، وزن هذه الكتلة يمثّل القوة التي تسبّب التسارع (<span class="ltr">F = m a</span>).</li><li>اترك العربة تتحرك، وسجّل الزمن والسرعة عند البوابة الأولى والبوابة الثانية.</li><li>احسب مقدار التسارع للعربة من العلاقة الرياضية <span class="ltr">a = (v − v₀) / Δt</span>.</li><li>كرّر التجربة ثلاث مرات لحساب التسارع.</li></ol>`)}
        </div>
        <div class="rv">
          ${H.fig("p12_airtrack.jpg","الشكل (6): مضمار هوائي وبوابتان ضوئيتان متصلتان بالحاسوب.","مضمار هوائي")}
          <div class="co co-ex" style="margin-top:22px"><span class="tag">النتائج — أدخل قراءاتك</span>
            <div class="lp-scroll-x"><table class="lp-table" id="p12Lab"><thead><tr><th>التكرار</th><th class="ltr">v₀ (m/s)</th><th class="ltr">v (m/s)</th><th class="ltr">Δt (s)</th><th class="ltr">a (m/s²)</th></tr></thead>
            <tbody>${[1,2,3].map(i=>`<tr><td>${i}</td><td><input class="lp-inp num" type="number" step="any" data-c="v0"></td><td><input class="lp-inp num" type="number" step="any" data-c="v"></td><td><input class="lp-inp num" type="number" step="any" data-c="dt"></td><td class="ltr" data-a>—</td></tr>`).join("")}
            <tr><td colspan="4"><strong>المتوسط الحسابي لمقدار التسارع</strong></td><td class="ltr" data-mean>—</td></tr></tbody></table></div>
            <p class="muted">يحسب الجدول التسارع تلقائياً من قراءاتك. ثم اكتب الاستنتاج: هل التسارع ثابت تقريباً في التكرارات الثلاثة؟</p></div>
        </div>
      </div>
    </div></section>

    <section class="band band-cream"><div class="in">
      ${H.kick("تحقق مما تعلمت · ص 47")}
      ${H.h2(`الدراجة <span class="acc">الهوائية</span>`)}
      ${H.lead("انطلق راكب على دراجة هوائية بدءاً من السكون، تغيّرت سرعتها حتى وصلت وجهتها فتوقفت، كما في الجدول التالي:")}
      ${H.table(["الزمن (s)","0","3","6","9","12","15","18"],[["السرعة (m/s)","0","6","12","12","12","12","0"]],{ltr:[1,2,3,4,5,6,7]})}
      <div class="cols" style="align-items:start">
        <div class="rv"><div class="lp-chart"><svg id="p12Bike" role="img" aria-label="منحنى السرعة والزمن للدراجة"></svg></div><button type="button" class="lp-btn" id="p12BikeBtn" style="margin-top:10px">ارسم المنحنى</button></div>
        <div class="rv">
          ${H.co("note","صف واحسب",`<p>صف حركة الدراجة على طول المسار، واحسب التسارع خلال الفترات الزمنية <span class="ltr">(0s–6s)</span> و<span class="ltr">(6s–15s)</span> و<span class="ltr">(15s–18s)</span>.</p>
          ${H.rev(`<p><strong>(0–6 s):</strong> السرعة تتزايد بانتظام ${H.sol("a = (12 − 0) / (6 − 0) = 2 m/s²")}</p><p><strong>(6–15 s):</strong> السرعة ثابتة ${H.sol("a = (12 − 12) / (15 − 6) = 0")}</p><p><strong>(15–18 s):</strong> السرعة تتناقص حتى التوقف ${H.sol("a = (0 − 12) / (18 − 15) = −4 m/s²")}</p>`)}`)}
        </div>
      </div>
    </div></section>

    <section class="band band-imm"><img class="bg" src="${H.A}p12_airbag.jpg" alt="" loading="lazy"><div class="in cols">
      <div class="rv">
        ${H.kick("إضاءة فيزيائية · ص 48")}
        <h2 class="h2">هل السرعة العالية <span class="acc">خطرة</span>؟</h2>
        <p>في الحوادث المتعلقة بالمركبات، <strong>ليست السرعة هي ما يؤذي الإنسان بل التسارع</strong>؛ فمهما كانت السرعة كبيرة طالما كانت ثابتة لا يشعر الإنسان بشيء، ولكن <mark>لحظة التغيّر المفاجئ في السرعة</mark> هي مكمن الخطر!</p>
        <p>لذلك عمل مصمّمو السيارات على تطوير أنظمة الحماية بهدف تقليل مخاطر التسارع الكبير؛ فالهدف هو جعل التوقف يحدث خلال زمن أطول، وبهذا يقلّ التسارع مما يقلّل من شدة قوة الصدمة.</p>
        <p>لهذا تُستخدم <strong>الوسائد الهوائية</strong> في السيارات؛ فهي تزيد من زمن التوقف عند التصادم، فتساعد على إبطاء حركة الراكب تدريجياً، مما يحميه من الإصابات الشديدة.</p>
      </div>
      ${H.fig("p12_airbag.jpg","الوسائد الهوائية تزيد زمن التوقف فيقلّ التسارع (من الكتاب ص 48).","وسائد هوائية")}
    </div></section>
    ${H.qa()}`,
    scrubs:[{sel:"#p12Walk",dur:8000,init(stage,c){
      const $=s=>stage.querySelector(s);
      const map=$("[data-map]"), svg=$("svg"), car=$("[data-car]"), hud=$("[data-hud]");
      const P0=[572,260],P1=[118,260],P2=[118,528],P3=[572,528]; // مراكز الشوارع في صورة 1152×864
      let L={};
      function layout(W,Hh){
        const narrow=W<700;
        const hudH=narrow?(hud.offsetHeight||170):0, hudW=narrow?0:(hud.offsetWidth||360)+40;
        const ax0=narrow?8:24, ax1=W-hudW-(narrow?8:24), ay0=narrow?hudH+26:40, ay1=Hh-(narrow?20:40);
        const fit=Math.min((ax1-ax0)/(454+(narrow?130:220)),(ay1-ay0)/(268+(narrow?90:200)));
        const cover=Math.max(W/1152,Hh/864);
        const s=narrow?Math.min(cover,fit):Math.max(cover,fit);
        let ox=(ax0+ax1)/2-s*345, oy=(ay0+ay1)/2-s*394;
        const clp=(o,a,b)=>a<=b?Math.min(b,Math.max(a,o)):Math.min(a,Math.max(b,o));
        ox=clp(ox,W-s*1152,0); oy=clp(oy,Hh-s*864,0);
        map.style.cssText=`object-fit:fill;inset:auto;max-width:none;position:absolute;width:${s*1152}px;height:${s*864}px;left:${ox}px;top:${oy}px`;
        stage.style.background="#cfc3ad";
        const T=p=>[ox+p[0]*s, oy+p[1]*s];
        L={s,T,narrow,p:[T(P0),T(P1),T(P2),T(P3)]};
        svg.setAttribute("viewBox",`0 0 ${W} ${Hh}`);
        const p=L.p;
        $("[data-full]").setAttribute("d",`M${p[0]} L${p[1]} L${p[2]} L${p[3]}`);
        [["[data-s]",p[0]],["[data-e]",p[3]]].forEach(([q,pt])=>{ const e=$(q); e.setAttribute("cx",pt[0]); e.setAttribute("cy",pt[1]); });
        const cl=s*64; car.style.width=cl+"px"; car.style.height=(cl*183/360)+"px"; L.cw=cl; L.ch=cl*183/360;
        const put=(q,x,y)=>{ const e=$(q); e.style.left=x+"px"; e.style.top=y+"px"; };
        put("[data-l1]",p[0][0]-74,p[0][1]+14); put("[data-l2]",p[3][0]-74,p[3][1]+16);
        put("[data-k1]",(p[0][0]+p[1][0])/2-24,p[0][1]-42); put("[data-k2]",p[1][0]+14,(p[1][1]+p[2][1])/2-12); put("[data-k3]",(p[2][0]+p[3][0])/2-24,p[2][1]+16);
        put("[data-n]",p[1][0]+14,p[0][1]-(narrow?78:96));
      }
      const legs=[[0,3],[3,5],[5,8]];
      function posAt(d){ // d بالكيلومتر 0..8
        const p=L.p; let i=d<=3?0:d<=5?1:2; const [a,b]=legs[i]; const k=(d-a)/(b-a);
        return [c.lerp(p[i][0],p[i+1][0],k), c.lerp(p[i][1],p[i+1][1],k), i, k];
      }
      function kmXY(d){ if(d<=3) return [-d,0]; if(d<=5) return [-3,-(d-3)]; return [-3+(d-5),-2]; }
      function dirName(x,y){ if(Math.hypot(x,y)<1e-3) return "—"; const ew=x<-0.05?"غرب":x>0.05?"شرق":"", ns=y<-0.05?"جنوب":y>0.05?"شمال":""; return ns&&ew?(ns+" "+ew):(ns||ew); }
      function render(tp){
        const t=tp*2, d=4*t, p=L.p, [x,y,i,k]=posAt(d);
        // زاوية السيارة: غرب 180، جنوب 90، شرق 0 مع انعطاف ناعم قرب الزوايا
        const base=[180,90,0][i]; let ang=base;
        if(i<2 && k>0.9){ ang=base-90*((k-0.9)/0.1)*0.5; } if(i>0 && k<0.1){ ang=base+90*(1-k/0.1)*0.5; }
        car.style.transform=`translate3d(${x-L.cw/2}px,${y-L.ch/2}px,0) rotate(${ang}deg)`;
        // المسار المقطوع
        let dd=`M${p[0]}`; for(let j=0;j<i;j++) dd+=` L${p[j+1]}`; dd+=` L${x},${y}`;
        $("[data-done]").setAttribute("d",dd);
        const [kx,ky]=kmXY(d), mag=Math.hypot(kx,ky);
        if(mag>0.05){ const v=`M${p[0][0]},${p[0][1]} L${x},${y} ${c.arrowHead(p[0][0],p[0][1],x,y,16)}`; $("[data-v]").setAttribute("d",v); $("[data-vw]").setAttribute("d",v); }
        else { $("[data-v]").setAttribute("d",""); $("[data-vw]").setAttribute("d",""); }
        const lab=$("[data-dx]"); lab.style.opacity=mag>0.3?1:0; lab.textContent=`Δx = ${c.fmt(mag,1)} km`;
        lab.style.left=((p[0][0]+x)/2-12)+"px"; lab.style.top=((p[0][1]+y)/2-14)+"px"; lab.style.transform="translateX(-100%)";
        $("[data-mt]").textContent=c.fmt(t,2); $("[data-md]").textContent=c.fmt(d,1); $("[data-mx]").textContent=c.fmt(mag,1);
        $("[data-dir]").textContent=dirName(kx,ky);
        $("[data-law]").innerHTML= t>0.02 ? `<div>v = d/t = ${c.fmt(d,1)}/${c.fmt(t,2)} = <b>${c.fmt(d/t,1)} km/h</b></div><div>v⃗ = Δx/t = ${c.fmt(mag,1)}/${c.fmt(t,2)} = <b>${c.fmt(mag/t,1)} km/h</b></div>` : "<div>v = d / t</div><div>v⃗ = Δx⃗ / t</div>";
      }
      return {layout,render};
    }}],
    init(root,c){
      sorter(root.querySelector("#p12Sort"),[{t:"الكتلة",b:"s"},{t:"الزمن",b:"s"},{t:"الطول",b:"s"},{t:"المسافة",b:"s"},{t:"السرعة العددية",b:"s"},{t:"القوة",b:"v"},{t:"الإزاحة",b:"v"},{t:"السرعة المتجهة",b:"v"},{t:"التسارع",b:"v"}],
        [{id:"s",t:"كمية عددية (مقدار + وحدة)"},{id:"v",t:"كمية متجهة (مقدار + وحدة + اتجاه)"}],"أحسنت! الطول كمية عددية؛ يكفي لوصفه المقدار ووحدة القياس.");
      const xt=root.querySelector("#p12Xt"), xo={W:460,H:300,x0:0,x1:4,y0:0,y1:20,xt:[0,1,2,3,4],yt:[0,5,10,15,20],xl:"t (s)",yl:"x (m)",pts:[[0,0],[1,5],[2,10],[3,15]],instant:1};
      c.axes(xt,xo);
      root.querySelector("#p12XtBtn").onclick=()=>plotAnim(xt,Object.assign({},xo,{instant:0}),c);
      plotAnim(root.querySelector("#p12Ex3"),{W:460,H:260,x0:0,x1:12,y0:0,y1:40,xt:[0,2,4,6,8,10,12],yt:[0,35],xl:"t (s)",yl:"x (m)",pts:[[0,35],[10,35]],cls:"ln2",instant:1},c);
      plotAnim(root.querySelector("#p12A"),{W:400,H:280,x0:0,x1:9,y0:0,y1:18,xt:[0,7],yt:[0,15],xl:"t (s)",yl:"v (m/s)",pts:[[0,0],[7,15]],instant:1},c);
      plotAnim(root.querySelector("#p12B"),{W:400,H:280,x0:0,x1:9,y0:0,y1:18,xt:[0,8],yt:[0,16],xl:"t (s)",yl:"v (m/s)",pts:[[0,16],[8,0]],cls:"ln2",instant:1},c);
      const bike=root.querySelector("#p12Bike"), bo={W:520,H:320,x0:0,x1:20,y0:0,y1:14,xt:[0,3,6,9,12,15,18],yt:[0,3,6,9,12],xl:"t (s)",yl:"v (m/s)",pts:[[0,0],[3,6],[6,12],[9,12],[12,12],[15,12],[18,0]],dur:2600};
      c.axes(bike,bo);
      root.querySelector("#p12BikeBtn").onclick=()=>plotAnim(bike,bo,c);
      /* جدول النشاط العملي */
      const tb=root.querySelector("#p12Lab");
      tb.addEventListener("input",()=>{ const as=[]; tb.querySelectorAll("tbody tr").forEach(tr=>{ const g=k=>parseFloat((tr.querySelector(`[data-c="${k}"]`)||{}).value); const cell=tr.querySelector("[data-a]"); if(!cell) return; const v0=g("v0"),v=g("v"),dt=g("dt");
        if(isFinite(v0)&&isFinite(v)&&isFinite(dt)&&dt>0){ const a=(v-v0)/dt; cell.textContent=a.toFixed(2); as.push(a); } else cell.textContent="—"; });
        tb.querySelector("[data-mean]").textContent = as.length? (as.reduce((s,x)=>s+x,0)/as.length).toFixed(2) : "—"; });
    },
    qa:[
      {type:"mcq",tag:"ضع علامة (✓)",rtl:true,q:"أحد هذه الكميات الفيزيائية يعتبر كمية عددية:",opts:["المسافة","القوة","الإزاحة","التسارع"],ans:"<p>المسافة يكفي لوصفها المقدار ووحدة القياس، أما القوة والإزاحة والتسارع فكميات متجهة.</p>"},
      {type:"mcq",tag:"ضع علامة (✓)",q:"تحركت كرة بسرعة 10 m/s حتى أوقفها اللاعب بعد مرور نصف ثانية، فإن التسارع المنتظم الذي تحركت به بوحدة m/s² يساوي:",opts:["−20","20","5","−5"],ans:`<div class="eqs">a = (v − v₀) / t = (0 − 10) / 0.5 = −20 m/s²</div>`},
      {type:"open",tag:"علّل",q:"تعتبر حركة جسم في مسار دائري حركة تسارع بالرغم من ثبات مقدار السرعة.",ans:"<p>لأن <mark>اتجاه السرعة يتغيّر باستمرار</mark> في المسار الدائري، والتسارع هو التغيّر في متجه السرعة سواء في مقدارها أو اتجاهها أو كليهما معاً.</p>"},
      {type:"tf",tag:"ضع علامة (✓) أو (✗)",q:"حدّد العبارة الصحيحة والعبارة غير الصحيحة:",items:[
        {s:"الإزاحة هي طول المسار الكلي المقطوع.",ok:false,why:"طول المسار الكلي هو المسافة؛ الإزاحة أقصر بُعد مستقيم بين البداية والنهاية مع الاتجاه."},
        {s:"إذا كانت السرعة النهائية أصغر من السرعة الابتدائية يكون التسارع سالباً.",ok:true,why:"السرعة تتناقص فتكون (v − v₀) سالبة."}]}
    ]
  });

  /* ======================= [2-2] معادلات الحركة المتسارعة بانتظام (ص 49–63) ======================= */
  function niceMax(v){ if(v<=0) return 1; const p=Math.pow(10,Math.floor(Math.log10(v))); const n=v/p; return (n<=1?1:n<=2?2:n<=2.5?2.5:n<=5?5:10)*p; }
  function ticks(max,n){ const st=max/(n||4), out=[]; for(let i=0;i<=(n||4);i++) out.push(+(st*i).toFixed(6)); return out; }

  register("p22",{
    pages:[49,63],
    html:(H)=>`
    ${H.hero({bg:"p22_truck.jpg",kick:"الدرس [2-2] · الفيزياء — الفصل الثاني: الحركة في بُعد واحد",long:true,
      title:`معادلات الحركة <span class="acc">المتسارعة بانتظام</span>`,
      sub:"Equation Of Uniformly Acceleration Motion — كيف يتنبأ الفيزيائيون بنواتج الحركة؟",
      learn:["المعادلات الثلاث للحركة المتسارعة بانتظام في خط مستقيم","العلاقات البيانية المختلفة","اختيار المعادلة المناسبة لحل المسائل الحسابية","تفسير ميل كل خط بياني"],
      chips:[{n:3,l:"معادلات تربط خمس كميات"},{n:5,l:"كميات فيزيائية تصف الحركة"}]})}

    <section class="band band-cream"><div class="in cols">
      <div class="rv">
        ${H.kick("مقدمة · ص 49")}
        <h2 class="h2">من الفوضى <span class="acc">إلى النظام</span></h2>
        <p class="lead">عندما تنظر إلى سيارة تنطلق من السكون إلى سرعة عالية، أو طائرة تتأهب للإقلاع، أو حتى متسابق يقلّل من سرعته حتى يتوقف، فأنت لا تشاهد مجرد حركة عشوائية، بل تشاهد <mark>نظاماً فيزيائياً دقيقاً</mark>.</p>
        <p>فإذا تحرك الجسم بتسارع منتظم (ثابت) في خط مستقيم، فإن الفيزياء تقدّم لنا قوانين رياضية دقيقة: «<strong>معادلات الحركة المتسارعة بانتظام في خط مستقيم</strong>».</p>
        <p>هذه المعادلات ليست مجرد رموز، بل قوانين يستخدمها <strong>المهندسون، وخبراء الأرصاد، وحتى شرطة المرور</strong> لوصف الحركة بدقة متناهية.</p>
        ${H.co("note","فكّر !!",`<p><strong>كيف يتنبأ الفيزيائيون بنواتج الحركة؟</strong></p>`)}
      </div>
      ${H.fig("p22_truck.jpg","شاحنة تنطلق على الطريق: حركة يمكن وصفها بمعادلات دقيقة (من الكتاب ص 49).","شاحنة مسرعة")}
    </div></section>

    <section class="band band-dark"><div class="in cols">
      ${H.fig("p22_towers.jpg","شارع الخليج العربي — موقع الحادث في القصة (من الكتاب ص 50).","أبراج الكويت وشارع الخليج")}
      <div class="rv">
        ${H.kick("لو كنتَ شرطيّ مرور · ص 50")}
        <h2 class="h2">لغز <span class="acc">آثار الإطارات</span></h2>
        <p>لو كنتَ شرطيّ مرور في الإدارة العامة للمرور، ووصلتَ إلى موقع حادث تصادم على <strong>شارع الخليج العربي</strong>، فوجدتَ آثار مكابح (إطارات) سوداء ممتدة على الطريق بطول <span class="ltr"><b>50 m</b></span>. السائق يدّعي أنه كان يلتزم بالسرعة القانونية <span class="ltr"><b>80 km/h</b></span>.</p>
        ${H.co("note","فكّر !!",`<p>هل تستطيع من خلال قياس طول هذه الآثار فقط، وبدون وجود كاميرات مرور، أن تحدّد سرعة السائق قبل لحظة الضغط على المكابح؟ للتأكد من صحة ادعائه؟</p>`)}
        <p>لكي تتمكن من حل هذا اللغز وكشف الحقيقة خلف آثار الإطارات، يتعيّن عليك امتلاك أدوات رياضية دقيقة. هذه الأدوات هي <mark>معادلات الحركة المتسارعة بانتظام في خط مستقيم</mark>. ستعود إلى هذا اللغز بعد قليل وتحلّه بنفسك!</p>
      </div>
    </div></section>

    <section class="band band-cream"><div class="in">
      ${H.kick("Uniformly Acceleration motion · ص 50")}
      ${H.h2(`الحركة المتسارعة بانتظام <span class="acc">في خط مستقيم</span>`)}
      ${H.lead("هي صيغ رياضية تمكّننا من دراسة وحساب الكميات الفيزيائية الخاصة بالحركة عندما يتحرك الجسم بتسارع ثابت (منتظم) في خط مستقيم وفي اتجاه واحد. هذه المعادلات تربط بين <strong>خمس كميات فيزيائية</strong> للحركة:")}
      <div class="lp-tiles rv">
        ${[["Δx","الإزاحة","المسافة المقطوعة في خط مستقيم وفي اتجاه واحد."],["v₀","السرعة الابتدائية","السرعة في بداية الحركة."],["v","السرعة النهائية","سرعة الجسم في نهاية الحركة."],["a","التسارع","التغيّر الثابت للسرعة خلال وحدة الزمن."],["t","الزمن","الفترة الزمنية التي يستغرقها الجسم في الحركة."]].map(x=>`<div class="lp-tile"><b class="sym">${x[0]}</b><h4>${x[1]}</h4><p>${x[2]}</p></div>`).join("")}
      </div>
      <p class="muted rv" style="text-align:center">الجدول (2)</p>
      ${H.quote("p22_galileo.jpg","الرياضيات هي اللغة الأساسية لفهم الكون.","غاليليو غاليلي")}
    </div></section>

    <section class="band band-cream" style="padding-top:0"><div class="in">
      ${H.kick("ص 51")}
      ${H.h2(`ثلاث معادلات <span class="acc">لخمس كميات</span>`)}
      ${H.lead("ترتبط الكميات الفيزيائية الخمس السابقة في ثلاث معادلات لدراسة الحركة المتسارعة بانتظام في خط مستقيم باتجاه واحد، كما في الجدول التالي. <mark>كل معادلة تغيب عنها كمية واحدة</mark>:")}
      <div class="lp-eqcards rv">
        <div class="co co-law"><span class="tag">المعادلة الأولى</span>${H.eq("<i>v</i> = <i>v</i>₀ + <i>a t</i>")}<p>عندما لا تملك معلومة عن <strong>الإزاحة (Δx)</strong>، ولا تحتاج إلى حسابها.</p></div>
        <div class="co co-law"><span class="tag">المعادلة الثانية</span>${H.eq("Δ<i>x</i> = <i>v</i>₀<i>t</i> + ½ <i>a t</i>²")}<p>عندما لا تملك معلومة عن <strong>السرعة النهائية (v)</strong>، ولا تحتاج إلى حسابها.</p></div>
        <div class="co co-law"><span class="tag">المعادلة الثالثة</span>${H.eq("<i>v</i>² = <i>v</i>₀² + 2<i>a</i>Δ<i>x</i>")}<p>عندما لا تملك معلومة عن <strong>الزمن (t)</strong>، ولا تحتاج إلى حسابه.</p></div>
      </div>
      <p class="muted rv" style="text-align:center">الجدول (3)</p>
      ${H.co("imp","تذكّر حادث السير",`<p>ما هي المعادلة الأنسب لحساب سرعة السائق؟</p>${H.rev(`<p>المعطيات: الإزاحة (طول آثار المكابح) <span class="ltr">50 m</span>، والسرعة النهائية صفر (توقفت السيارة)، و<strong>الزمن غير معروف</strong>؛ إذاً المعادلة الأنسب هي الثالثة:</p>${H.sol("v² = v₀² + 2aΔx  →  v₀ = √(−2aΔx)")}<p>جرّبها في الأداة التالية.</p>`,"أظهر الإجابة")}`)}
      ${H.co("act","حلّ اللغز",`<p>الكتاب لا يذكر تسارع التباطؤ، لذلك <strong>نفترض</strong> قيمة تقريبية لتباطؤ سيارة تنزلق على إسفلت جاف (عادةً بين <span class="ltr">6</span> و<span class="ltr">8 m/s²</span>). حرّك المؤشر وراقب السرعة المحسوبة:</p>
        <div class="lp-ctrls"><label>تسارع التباطؤ <input type="range" min="40" max="90" value="70" id="p22Skid"><output id="p22SkidO"></output></label></div>
        <div class="lp-verdict" id="p22SkidV"></div>`)}
    </div></section>

    <section class="band band-dark"><div class="in">
      ${H.kick("شاهد المعادلات تعمل · مثال (4)")}
      <h2 class="h2 rv">سيارة تنطلق <span class="acc">من السكون</span></h2>
      <p class="lead rv">جسم يبدأ حركته من السكون بتسارع منتظم <span class="ltr">a = 5 m/s²</span> لمدة <span class="ltr">4 s</span>. مرّر الصفحة أو اضغط «شغّل»: صور السيارة الباهتة تُظهر موضعها <mark>كل ثانية</mark>؛ لاحظ أن المسافة بين كل صورتين تزداد، لأن السرعة تزداد بانتظام.</p>
    </div></section>
    ${H.track("p22Run",4.4,`
      <img class="bgimg" data-road src="${H.A}road_side.jpg" alt="طريق ساحلي وأبراج الكويت في الأفق" style="object-fit:fill">
      ${[0,1,2,3].map(i=>`<img class="lp-ghost" data-g="${i}" src="${H.A}car_side.png" alt=""><div class="lp-rl" data-gl="${i}" style="opacity:0">t = ${i} s</div>`).join("")}
      <img class="lp-sprite" src="${H.A}car_side.png" alt="سيارة" data-car>
      <div class="lp-ruler" data-ruler></div><div data-ticks></div><div data-gaps></div>
      <div class="lp-graphbox" data-gb><h4>منحنى (السرعة – الزمن): المساحة تحته = الإزاحة</h4><svg data-vt role="img" aria-label="منحنى السرعة والزمن"></svg></div>
      <aside class="glass lp-hud" data-hud>
        <h3>a = 5 m/s² ، v₀ = 0</h3>
        <div class="mets">
          <div class="met"><span class="v" data-mt>0.00</span><span class="u">s</span><span class="n">الزمن t</span></div>
          <div class="met"><span class="v" data-mv>0.0</span><span class="u">m/s</span><span class="n">السرعة v</span></div>
          <div class="met"><span class="v" data-mx>0.0</span><span class="u">m</span><span class="n">الإزاحة Δx</span></div>
        </div>
        <div class="hud-law" data-law dir="ltr" style="text-align:left"></div>
        ${H.ctl("p22RunCtl","الزمن")}
      </aside>`,"سيارة تتسارع من السكون")}

    <section class="band band-cream"><div class="in">
      ${H.kick("أمثلة محلولة · ص 51–53")}
      ${H.h2(`اكتب ما تعرفه، <span class="acc">ثم اختر المعادلة</span>`)}
      <div class="cols" style="align-items:start">
        ${H.co("ex","مثال (1)",`<p>تسير شاحنة بسرعة <span class="ltr">22.2 m/s</span>، ضغط السائق على المكابح فتناقصت سرعتها بانتظام بتسارع مقداره <span class="ltr">−2 m/s²</span>. ما هي السرعة النهائية للشاحنة بعد مرور <span class="ltr">8 s</span>؟</p>
          ${H.table(["الكمية","القيمة"],[["السرعة الابتدائية","v₀ = 22.2 m/s"],["التسارع","a = −2 m/s²"],["الزمن","t = 8 s"],["السرعة النهائية","v = ?"]],{ltr:[1]})}
          <span class="step">الخطوة 2: المعادلة الأولى (لا نحتاج Δx)</span>${H.sol("v = v₀ + at = 22.2 + (−2 × 8) = 6.2 m/s")}
          <p>لاحظ أن الشاحنة ستتحرك بسرعة مقدارها <span class="ltr">6.2 m/s</span> بعد مرور <span class="ltr">8 s</span>، وهذا يبدو منطقياً، لأن سرعتها تتناقص بمقدار <span class="ltr">2 m/s</span> كل ثانية لمدة <span class="ltr">8 s</span>.</p>`)}
        <div>
          ${H.co("act","اكتشف بنفسك (1)",`<div class="lp-imgrow"><img src="${H.A}p22_bus.jpg" alt="حافلة مدرسية" loading="lazy"><p>تسير حافلة مدرسية بسرعة <span class="ltr">20 m/s</span>، وبتسارع <span class="ltr">1.5 m/s²</span>. ما هي سرعة الحافلة بعد مرور زمن قدره <span class="ltr">6 s</span>؟</p></div>${H.rev(H.sol("v = v₀ + at = 20 + (1.5 × 6) = 29 m/s"))}`)}
          ${H.co("ex","مثال (2)",`<div class="lp-imgrow"><img src="${H.A}p22_neuron.jpg" alt="خلية عصبية" loading="lazy"><p>افترض أن سرعة النبضة العصبية في جسم الإنسان ثابتة وتساوي <span class="ltr">100 m/s</span>، ما الزمن اللازم لكي تنتقل النبضة العصبية من القدم إلى دماغ رجل يبلغ طوله <span class="ltr">1.7 m</span>؟</p></div>
            ${H.table(["الكمية","القيمة"],[["السرعة الابتدائية","v₀ = 100 m/s"],["التسارع","a = 0"],["الإزاحة","Δx = 1.7 m"],["الزمن","t = ?"]],{ltr:[1]})}
            ${H.sol("Δx = v₀t + ½at²  →  1.7 = (100 × t) + (½ × 0 × t²)")}${H.sol("t = 1.7 / 100 = 0.017 s")}`)}
        </div>
      </div>
      <div class="cols" style="align-items:start">
        ${H.co("act","اكتشف بنفسك (2)",`<div class="lp-imgrow"><img src="${H.A}p22_runner.jpg" alt="عدّاء في سباق" loading="lazy"><p>بدأ العدّاء في سباق الجري الركض تدريجياً بتسارع منتظم مقداره <span class="ltr">4 m/s²</span>. ما هي المسافة التي قطعها بعد مرور <span class="ltr">5 s</span> من بداية السباق؟</p></div>${H.rev(H.sol("Δx = v₀t + ½at² = 0 + ½ × 4 × 5² = 50 m"))}`)}
        ${H.co("ex","مثال (3)",`<p>تسير السيارة المبيّنة أمامك على طريق مستقيم ابتداءً من سرعة <span class="ltr">27.7 m/s</span>، وبتسارع <span class="ltr">2 m/s²</span> لمسافة <span class="ltr">30 m</span>. ما هي السرعة النهائية للسيارة بعد قطع تلك المسافة؟</p>
          ${H.table(["الكمية","القيمة"],[["السرعة الابتدائية","v₀ = 27.7 m/s"],["التسارع","a = 2 m/s²"],["الإزاحة","Δx = 30 m"],["السرعة النهائية","v = ?"]],{ltr:[1]})}
          <span class="step">الخطوة 2: المعادلة الثالثة (لا نعرف t)</span>${H.sol("v² = v₀² + 2aΔx = (27.7)² + (2 × 2 × 30) = 887.29 m²/s²")}${H.sol("v = √887.29 ≈ 29.79 m/s")}`)}
      </div>
      ${H.co("act","اكتشف بنفسك (3)",`<div class="lp-imgrow"><img src="${H.A}p22_smoke.jpg" alt="سيارة تُخرج دخاناً" loading="lazy"><p>تتحرك سيارة بسرعة <span class="ltr">v</span>، ثم ضغط سائقها على المكابح فبدأت سرعتها بالتناقص المنتظم حتى توقفت بعد أن قطعت مسافة مقدارها <span class="ltr">Δx</span>. كم ستكون المسافة التي ستقطعها السيارة للتوقف بدلالة <span class="ltr">Δx</span> إذا بدأت السيارة بسرعة ابتدائية <span class="ltr">2v</span>؟</p></div>
        ${H.rev(`<p>بالمعادلة الثالثة مع <span class="ltr">v = 0</span> وبالتسارع نفسه: <span class="ltr">0 = v₀² + 2aΔx</span>، أي أن <mark>Δx ∝ v₀²</mark>.</p>${H.sol("Δx′ / Δx = (2v)² / v² = 4  →  Δx′ = 4Δx")}`)}`)}
    </div></section>

    <section class="band band-dark"><div class="in">
      ${H.kick("التمثيل البياني · ص 54–56")}
      <h2 class="h2 rv">ثلاثة منحنيات، <span class="acc">ثلاثة ميول</span></h2>
      <p class="lead rv">حركة الأجسام المتسارعة بانتظام يمكن قراءتها وفهمها من خلال الرسومات البيانية التي تعطينا فهماً أعمق للعلاقة بين الكميات الفيزيائية. غيّر <strong>السرعة الابتدائية</strong> و<strong>التسارع</strong> وراقب المنحنيات الثلاثة وميولها:</p>
      <div class="lp-ctrls rv">
        <label>السرعة الابتدائية <input type="range" min="0" max="20" step="1" value="0" id="p22V0"><output id="p22V0o"></output></label>
        <label>التسارع <input type="range" min="1" max="10" step="0.5" value="4" id="p22A"><output id="p22Ao"></output></label>
      </div>
      <div class="lp-graphs rv">
        <div class="lp-chart"><h4>أولاً: (السرعة – الزمن) <span class="ltr">v = v₀ + at</span></h4><svg id="p22G1"></svg><div class="slope" id="p22S1"></div></div>
        <div class="lp-chart"><h4>ثانياً: (الإزاحة – مربع الزمن) <span class="ltr">Δx = v₀t + ½at²</span></h4><svg id="p22G2"></svg><div class="slope" id="p22S2"></div></div>
        <div class="lp-chart"><h4>ثالثاً: (مربع السرعة – الإزاحة) <span class="ltr">v² = v₀² + 2aΔx</span></h4><svg id="p22G3"></svg><div class="slope" id="p22S3"></div></div>
      </div>
      <div class="two">
        ${H.co("imp","لاحظ",`<ul><li>ميل الخط البياني للعلاقة بين <strong>السرعة والزمن</strong> يساوي <mark>التسارع</mark>: <span class="ltr">slope = Δv/Δt = a</span>. الشكلان (7) و(8)</li><li>ميل الخط البياني للعلاقة بين <strong>الإزاحة ومربع الزمن</strong> عندما تبدأ الحركة من السكون يساوي <mark>نصف التسارع</mark>: <span class="ltr">slope = Δx/Δt² = ½a</span>. الشكلان (9) و(10)</li><li>ميل الخط البياني للعلاقة بين <strong>مربع السرعة والإزاحة</strong> يساوي <mark>ضعف التسارع</mark>: <span class="ltr">slope = Δv²/Δx = 2a</span>. الشكلان (11) و(12)</li></ul>`)}
        ${H.co("note","جرّب",`<p>اجعل السرعة الابتدائية <span class="ltr">v₀ ≠ 0</span>: يبقى منحنى (السرعة – الزمن) و(مربع السرعة – الإزاحة) <strong>خطين مستقيمين</strong> لكنهما لا يبدآن من الصفر، أما منحنى (الإزاحة – مربع الزمن) فيصبح <mark>منحنياً</mark> كما في الشكل (10).</p>`)}
      </div>
    </div></section>

    <section class="band band-cream"><div class="in cols" style="align-items:start">
      <div class="rv">
        ${H.kick("الفيزياء والعلوم الأخرى (الرياضيات) · ص 55")}
        <h2 class="h2">الإجابة تكمن <span class="acc">في الهندسة</span></h2>
        <p>كيف يمكننا أن نستنتج المعادلة الثانية للحركة <span class="ltr"><b>Δx = v₀t + ½at²</b></span> بيانياً؟</p>
        <p>حيث إن <mark>الإزاحة = المساحة تحت منحنى (السرعة – الزمن)</mark>، لتقسيم المنحنى إلى قسمين (مستطيل ومثلث):</p>
        <ol><li>مساحة المثلث: <span class="ltr">½ t (v − v₀) = ½ t (at) = ½ at²</span></li><li>مساحة المستطيل: <span class="ltr">v₀ t</span></li></ol>
        ${H.sol("Δx = مساحة المثلث + مساحة المستطيل = v₀t + ½at²")}
      </div>
      <div class="lp-chart rv"><svg id="p22Area" role="img" aria-label="المساحة تحت منحنى السرعة والزمن: مستطيل ومثلث"></svg><p class="chart-cap">المستطيل الأزرق = <span class="ltr">v₀t</span> ، المثلث البرتقالي = <span class="ltr">½at²</span></p></div>
    </div></section>

    <section class="band band-imm"><img class="bg" src="${H.A}p22_corvette.jpg" alt="" loading="lazy"><div class="in cols">
      <div class="rv">
        ${H.kick("تحذير · ص 56")}
        <h2 class="h2">ضعف السرعة = <span class="acc">أربعة أضعاف</span> مسافة التوقف</h2>
        <p>لاحظ أن الإزاحة <span class="ltr">(Δx)</span> اللازمة لتوقف السيارة تزداد بشكل كبير مع زيادة السرعة، حيث <mark>تتناسب طردياً مع مربع السرعة (v²)</mark>.</p>
        <p>لذلك، فإن أي زيادة بسيطة في السرعة تؤدي إلى زيادة كبيرة في مسافة التوقف، مما يجعل القيادة بسرعات عالية أكثر خطورة ويصعب التحكم بالمركبة.</p>
        <div class="lp-ctrls" style="color:var(--ink)"><label>السرعة <input type="range" min="40" max="160" step="10" value="80" id="p22Stop"><output id="p22StopO"></output></label></div>
        <div class="lp-bars" id="p22Bars"></div>
        <p class="muted" style="font-size:.8em">مسافة الكبح محسوبة بنفس تسارع التباطؤ الوارد في «اكتشف بنفسك (4)»: سيارة بسرعة <span class="ltr">80 km/h</span> تتوقف بعد <span class="ltr">10 m</span>.</p>
      </div>
      ${H.fig("p22_corvette.jpg","السرعة العالية تضاعف خطر الحوادث (من الكتاب ص 56).","سيارة رياضية حمراء")}
    </div></section>

    <section class="band band-cream"><div class="in">
      ${H.kick("أمثلة بيانية · ص 57–58")}
      ${H.h2(`اقرأ <span class="acc">الميل</span>`)}
      <div class="cols" style="align-items:start">
        ${H.co("ex","مثال (4)",`<p>الرسم البياني يوضح العلاقة بين (السرعة – الزمن) لجسم بدأ حركته من السكون بتسارع منتظم، بفرض استمرار الجسم بالحركة بنفس التسارع. احسب:</p><ol><li>ميل الخط البياني للعلاقة بين (السرعة – الزمن).</li><li>ماذا يمثّل ميل الخط البياني؟</li><li>سرعة الجسم بعد مرور زمن مقداره <span class="ltr">10 s</span> من بدء الحركة، إذا استمر بنفس التسارع.</li></ol>
          <div class="lp-chart"><svg id="p22Ex4"></svg></div>
          ${H.sol("1) slope = Δv / Δt = (20 − 0) / (4 − 0) = 5")}<p>2) الميل يمثّل <mark>تسارع الجسم</mark> ويساوي <span class="ltr">5 m/s²</span>.</p>${H.sol("3) v = v₀ + at = 0 + (5 × 10) = 50 m/s")}`)}
        ${H.co("ex","مثال (5)",`<p>جسم بدأ حركته من السكون بتسارع منتظم. فإذا كان ميل المنحنى الذي يمثّل العلاقة البيانية بين <span class="ltr">(Δx − t²)</span> يساوي <span class="ltr">3</span>، احسب:</p><ol><li>تسارع الجسم.</li><li>إزاحة الجسم بعد مرور زمن مقداره <span class="ltr">5 s</span> من بدء الحركة.</li></ol>
          <div class="lp-chart"><svg id="p22Ex5"></svg></div>
          <p>ميل الخط البياني للعلاقة بين <span class="ltr">(Δx − t²)</span> يساوي <span class="ltr">½a</span>:</p>${H.sol("1) slope = ½a = 3  →  a = 2 × 3 = 6 m/s²")}${H.sol("2) Δx = v₀t + ½at² = 0 + ½ × 6 × 5² = 75 m")}`)}
      </div>
      <div class="lp-fact rv"><img src="${H.A}p22_cheetah.jpg" alt="فهد صياد يطارد غزالاً" loading="lazy"><div><h4>هل تعلم؟</h4><p>الفهد الصياد هو أسرع حيوان بري في العالم؛ إذ تصل سرعته إلى <span class="ltr"><b data-count="120">0</b> km/h</span> خلال ثوانٍ قليلة، لكنه لا يستطيع المحافظة على هذه السرعة إلا لفترة قصيرة بسبب استهلاكه الكبير للطاقة.</p></div></div>
    </div></section>

    <section class="band band-cream" style="padding-top:0"><div class="in">
      ${H.kick("ص 59–60")}
      <div class="cols" style="align-items:start">
        ${H.co("act","اكتشف بنفسك (4)",`<div class="lp-imgrow"><img src="${H.A}p22_lanes.jpg" alt="سيارتان في مسارين" loading="lazy"><div><p>أثناء التحقيق في حادث على طريق الجهراء، رصدت كاميرا المرور سيارتين من نفس النوع ونفس المواصفات.</p><p><strong>السيارة (أ):</strong> كانت تسير بسرعة <span class="ltr">80 km/h</span>، وضغط سائقها على المكابح فتوقفت بعد <span class="ltr">10 m</span>.</p><p><strong>السيارة (ب):</strong> كانت تسير بسرعة مضاعفة لسرعة السيارة الأولى، وضغط سائقها على المكابح بنفس القوة.</p><p>كم ستكون الإزاحة التي ستقطعها السيارة (ب) حتى تتوقف؟</p></div></div>
          ${H.rev(`<p>بنفس التسارع ومع <span class="ltr">v = 0</span>: <span class="ltr">Δx = −v₀² / 2a</span>، أي أن مسافة التوقف تتناسب طردياً مع مربع السرعة الابتدائية:</p>${H.sol("Δx_B = Δx_A × (160/80)² = 10 × 4 = 40 m")}`)}`)}
        ${H.co("act","اكتشف بنفسك (5)",`<p>الرسم البياني يوضح العلاقة بين (مربع السرعة – الإزاحة) لسيارة بدأت حركتها من السكون بتسارع منتظم. احسب: أ. ميل الخط البياني. ب. تسارع الجسم.</p><div class="lp-chart"><svg id="p22Ac5"></svg></div>
          ${H.rev(`${H.sol("slope = Δv² / Δx = (500 − 0) / (50 − 0) = 10 m/s²")}${H.sol("slope = 2a  →  a = 10 / 2 = 5 m/s²")}`)}`)}
      </div>
      ${H.co("ex","مثال (6)",`<div class="cols" style="align-items:start"><div><p>الرسم البياني يوضح العلاقة بين مربع السرعة والإزاحة لحصان يجري في مضمار مستقيم بسرعة منتظمة مقدارها <span class="ltr">10 m/s</span>، ثم بدأ الفارس يحثّه على زيادة سرعته بتسارع ثابت. من خلال البيانات على الرسم البياني، احسب:</p><ol><li>تسارع الحصان.</li><li>الزمن اللازم لتتغيّر سرعة الحصان من <span class="ltr">10 m/s</span> إلى سرعة <span class="ltr">20 m/s</span>.</li></ol>
        ${H.table(["الكمية","القيمة"],[["مربع السرعة الابتدائية","v₀² = 100 m²/s²"],["مربع السرعة النهائية","v² = 625 m²/s²"],["الإزاحة الابتدائية","x₁ = 0 m"],["الإزاحة النهائية","x₂ = 75 m"]],{ltr:[1]})}</div>
        <div class="lp-chart"><svg id="p22Ex6"></svg></div></div>
        ${H.sol("1) slope = Δv² / Δx = (625 − 100) / (75 − 0) = 7  →  2a = 7  →  a = 3.5 m/s²")}
        ${H.sol("2) v = v₀ + at  →  20 = 10 + (3.5 × t)  →  t = 10 / 3.5 ≈ 2.86 s")}
        <p class="muted">صُحّحت في هذه الصفحة أخطاء طباعية في الكتاب: مربع السرعة النهائية هو <span class="ltr">v²</span> (لا <span class="ltr">v₀²</span>)، والإزاحة النهائية <span class="ltr">x₂ = 75 m</span>، و<span class="ltr">t ≈ 2.86 s</span>. لاحظ أيضاً أن <span class="ltr">v = √625 = 25 m/s</span> عند <span class="ltr">75 m</span>، فبلوغ <span class="ltr">20 m/s</span> يحدث قبل نهاية الرسم.</p>`)}
    </div></section>

    <section class="band band-dark"><div class="in cols" style="align-items:start">
      <div class="rv">
        ${H.kick("تحقق مما تعلمت · ص 61")}
        <h2 class="h2">الزورق <span class="acc">والعوّامة</span></h2>
        <p>يتحرك زورق بسرعة <span class="ltr">30 m/s</span> نحو عوّامة تبعد <span class="ltr">100 m</span>، يبدأ سائق الزورق بتقليل سرعته بتسارع ثابت مقداره <span class="ltr">−3.50 m/s²</span>. هل تتوقع أن الزورق سيتمكن من التوقف قبل الوصول إلى العوّامة؟ تحقق من توقعك حسابياً (بإهمال أي قوى خارجية).</p>
        <button type="button" class="lp-btn" id="p22BoatBtn">شغّل المحاكاة</button>
        <div class="lp-boat" id="p22Boat" aria-label="محاكاة الزورق والعوامة"><div class="track"><div class="buoy"><img src="${H.A}p22_boat.jpg" alt="" loading="lazy"></div><div class="mk0">0 m</div><div class="mk1">100 m</div><div class="dot" data-b></div><div class="lbl ltr" data-bl>v = 30.0 m/s</div></div></div>
      </div>
      <div class="rv">
        ${H.fig("p22_boat.jpg","زورق يقترب من عوّامة (من الكتاب ص 61).","زورق وعوامة")}
        ${H.co("ex","الحل",`<p><strong>• سرعة الزورق عند الوصول إلى العوّامة:</strong></p>${H.rev(`${H.sol("v² = v₀² + 2aΔx = 30² + 2(−3.5)(100) = 200")}${H.sol("v = √200 ≈ 14.14 m/s")}<p>إذاً <mark>لن يتوقف قبل العوّامة</mark>.</p>`)}
          <p><strong>• الزمن اللازم للوصول إلى العوّامة:</strong></p>${H.rev(H.sol("t = (v − v₀) / a = (14.14 − 30) / (−3.5) ≈ 4.53 s"))}
          <p><strong>• الإزاحة الكلية حتى يتوقف تماماً، وهل يتجاوز العوّامة؟</strong></p>${H.rev(`${H.sol("0 = 30² + 2(−3.5)Δx  →  Δx = 900 / 7 ≈ 128.6 m")}<p>نعم، يتجاوزها بمقدار <span class="ltr">128.6 − 100 ≈ 28.6 m</span>.</p>`)}
          <p><strong>• ما أقل مسافة يجب أن تكون بين الزورق والعوّامة ليتوقف تماماً عندها دون أن يتجاوزها؟</strong></p>${H.rev(`<p>هي مسافة التوقف نفسها: <span class="ltr"><b>≈ 128.6 m</b></span>. (يصوغها الكتاب «أقصى إزاحة»، والمقصود أقل مسافة كافية للتوقف.)</p>`)}`)}
      </div>
    </div></section>

    <section class="band band-cream"><div class="in">
      ${H.kick("إضاءة فيزيائية · ص 62")}
      ${H.h2(`هل تعمل معادلات الحركة <span class="acc">لكل السرعات</span>؟`)}
      ${H.lead("نستخدم معادلات الحركة المتسارعة بانتظام لوصف حركة السيارات والقطارات، وهي معادلات دقيقة جداً في حياتنا اليومية. لكن هل تساءلت يوماً: <strong>ماذا لو تحرك الجسم بسرعة هائلة تقترب من سرعة الضوء؟</strong>")}
      <p class="rv">هنا نصل إلى حدود «الفيزياء الكلاسيكية». ففي عام <span class="ltr">1905</span>، أثبت العالم <strong>ألبرت أينشتاين</strong> في نظريته «<strong>النسبية الخاصة</strong>» <span class="ltr">(Special Relativity)</span> أن قوانين الحركة التي ندرسها تصبح غير دقيقة عند السرعات العالية جداً. إليك بعض الحقائق المذهلة (اسحب البطاقات):</p>
      ${H.hrow("p22Rel",[
        {img:"p22_einstein.jpg",contain:1,h:`حدّ <span class="acc">السرعة الكوني</span>`,p:"<p>وفقاً لقوانين نيوتن، إذا استمر الجسم في التسارع بانتظام، فإنه قد يتجاوز سرعة الضوء. لكن أينشتاين أثبت أن <mark>سرعة الضوء هي السرعة القصوى في الكون</mark>، ولا يمكن لأي جسم ذي كتلة أن يصل إليها أو يتجاوزها.</p>"},
        {img:"p11_rel.jpg",contain:1,h:`زيادة الكتلة <span class="acc">مع السرعة</span>`,p:"<p>في معادلاتنا الكلاسيكية نفترض أن كتلة الجسم ثابتة. لكن في النسبية، كلما زادت سرعة الجسم <mark>زادت كتلته النسبية</mark> (قصوره الذاتي)، مما يجعل تسارعه أصعب فأصعب، وهو ما يفسّر استحالة الوصول لسرعة الضوء.</p>"},
        {img:"p22_lorentz.jpg",contain:1,h:`تمدّد <span class="acc">الزمن</span>`,p:"<p>عند السرعات العالية، لا يعود الزمن «ثابتاً» كما افترضنا في معادلاتنا، بل يمرّ بشكل <mark>أبطأ بالنسبة للجسم المتحرك</mark> مقارنة بالشخص الساكن. ويحتاج ذلك إلى <strong>تحويلات لورنتز</strong> (هندريك أنتون لورنتز).</p>"}],"3 بطاقات")}
      ${H.co("imp","الخلاصة",`<p>إذاً فمعادلات الحركة المتسارعة بانتظام هي حالة خاصة تعمل بدقة مذهلة في «<strong>عالمنا البطيء</strong>»، ولكنها تترك الساحة لمعادلات خاصة تحسب لنا كيف أن الوقت يتباطأ والطول يتقلص عند السرعات العالية جداً، والتي تُسمّى <mark>تحويلات لورنتز</mark>، بالإضافة إلى معادلات أينشتاين، عندما نُبحر في أعماق الكون بسرعات فلكية.</p>`)}
    </div></section>
    ${H.qa()}`,
    scrubs:[{sel:"#p22Run",dur:7000,init(stage,c){
      const $=s=>stage.querySelector(s), $$=s=>Array.from(stage.querySelectorAll(s));
      const road=$("[data-road]"), car=$("[data-car]"), hud=$("[data-hud]"), gb=$("[data-gb]"), svg=$("[data-vt]");
      const ghosts=$$("[data-g]"), gl=$$("[data-gl]");
      const A_=5, T=4, CARM=4.6; let L={}, ax=null, area=null, line=null, dot=null, alab=null;
      function layout(W,Hh){
        const narrow=W<700;
        const s=Math.max(W/1280,Hh/720,Hh*(narrow?0.40:0.46)/208), ox=(W-1280*s)/2, oy=Hh-720*s;
        road.style.cssText=`object-fit:fill;inset:auto;max-width:none;position:absolute;width:${1280*s}px;height:${720*s}px;left:${ox}px;top:${oy}px`;
        const roadTop=oy+512*s, base=oy+662*s;
        const m0=narrow?12:40, span=W-2*m0;
        let Lc=Math.max(narrow?70:110, Math.min(170,span*0.12));
        const ppm=(span-Lc)/41;
        const ch=Lc*201/640, x0=m0+Lc; // مقدمة السيارة عند البداية
        [car,...ghosts].forEach(e=>{ e.style.width=Lc+"px"; e.style.height=ch+"px"; });
        L={W,Hh,narrow,ppm,Lc,ch,x0,base,roadTop};
        ghosts.forEach((g,i)=>{ const x=x0+0.5*A_*i*i*ppm;
        const yOff=i===0?-Math.round(ch*0.42):0; /* t=0 و t=1 متقاربان (2.5 m < طول السيارة) */
        g.style.transform=`translate3d(${x-Lc}px,${base-ch+yOff}px,0)`;
        gl[i].style.left=(x-Lc/2)+"px"; gl[i].style.top=(base-ch+yOff-26-(narrow&&i<2?(i%2)*18:0))+"px"; });
        const ry=base+Math.max(6,10*s/1.5);
        const ru=$("[data-ruler]"); ru.style.left=x0+"px"; ru.style.width=(40*ppm)+"px"; ru.style.top=ry+"px";
        $("[data-ticks]").innerHTML=[0,5,10,15,20,25,30,35,40].map(m=>`<div class="lp-tick" style="left:${x0+m*ppm-1}px;top:${ry-6}px;height:14px"></div>${(!narrow||m%10===0)?`<div class="lp-rl" style="left:${x0+m*ppm}px;top:${ry+8}px">${m} m</div>`:""}`).join("");
        L.ry=ry;
        if(narrow){ gb.style.top=(hud.offsetHeight+16)+"px"; } else gb.style.top="";
        svg.innerHTML=""; ax=c.axes(svg,{W:420,H:230,x0:0,x1:4.4,y0:0,y1:22,xt:[0,1,2,3,4],yt:[0,5,10,15,20],xl:"t (s)",yl:"v (m/s)",m:{l:44,r:18,t:22,b:38}});
        area=c.svgEl("path",{class:"area"},ax.g); line=c.svgEl("path",{class:"ln"},ax.g); dot=c.svgEl("circle",{r:6,class:"pt"},ax.g);
        alab=c.svgEl("text",{class:"lab","text-anchor":"middle"},ax.g);
      }
      function render(tp){
        const t=tp*T, v=A_*t, dx=0.5*A_*t*t, P=L;
        const x=P.x0+dx*P.ppm;
        car.style.transform=`translate3d(${x-P.Lc}px,${P.base-P.ch}px,0)`;
        ghosts.forEach((g,i)=>{ const on=t>=i+0.02 && i<4; g.style.opacity=on?0.38:0; gl[i].style.opacity=on?1:0; });
        // فجوات بين المواضع المتتالية
        let gh=""; for(let i=0;i<4;i++){ if(t>=i+1-0.001){ const a=0.5*A_*i*i, b=0.5*A_*(i+1)*(i+1); gh+=`<div class="lp-rl gap" style="left:${P.x0+(a+b)/2*P.ppm}px;top:${P.ry+26}px">+${c.fmt(b-a,1)} m</div>`; } }
        const gEl=$("[data-gaps]"); if(gEl.dataset.k!==gh.length+"|"+Math.floor(t)){ gEl.innerHTML=gh; gEl.dataset.k=gh.length+"|"+Math.floor(t); }
        // منحنى السرعة والزمن
        const X=ax.X, Y=ax.Y;
        line.setAttribute("d",`M${X(0)},${Y(0)} L${X(t)},${Y(v)}`);
        area.setAttribute("d",t>0.01?`M${X(0)},${Y(0)} L${X(t)},${Y(v)} L${X(t)},${Y(0)} Z`:"");
        dot.setAttribute("cx",X(t)); dot.setAttribute("cy",Y(v));
        alab.setAttribute("x",X(t*0.66)); alab.setAttribute("y",Y(v*0.22)); alab.textContent=t>0.6?`Δx = ${c.fmt(dx,1)} m`:"";
        $("[data-mt]").textContent=c.fmt(t,2); $("[data-mv]").textContent=c.fmt(v,1); $("[data-mx]").textContent=c.fmt(dx,1);
        $("[data-law]").innerHTML=`<div>v = v₀ + at = 0 + 5(${c.fmt(t,2)}) = <b>${c.fmt(v,1)} m/s</b></div><div>Δx = v₀t + ½at² = ½·5·(${c.fmt(t,2)})² = <b>${c.fmt(dx,1)} m</b></div><div>v² = v₀² + 2aΔx = 2·5·${c.fmt(dx,1)} = <b>${c.fmt(v*v,0)} m²/s²</b></div>`;
      }
      return {layout,render};
    }}],
    init(root,c){
      const q=s=>root.querySelector(s);
      /* لغز آثار المكابح */
      const sk=q("#p22Skid"), skO=q("#p22SkidO"), skV=q("#p22SkidV");
      function skid(){ const a=sk.value/10, v0=Math.sqrt(2*a*50), k=v0*3.6; skO.textContent=`a = −${a.toFixed(1)} m/s²`;
        skV.innerHTML=`<div class="eqs" dir="ltr">v₀ = √(2 × ${a.toFixed(1)} × 50) = ${v0.toFixed(1)} m/s ≈ <b>${k.toFixed(0)} km/h</b></div><p class="${k>80?"bad":"ok"}">${k>80?`السرعة المحسوبة أكبر من <span class="ltr">80 km/h</span> — <strong>ادعاء السائق غير صحيح</strong> بهذا الافتراض.`:`السرعة المحسوبة لا تتجاوز <span class="ltr">80 km/h</span> — ادعاء السائق ممكن بهذا الافتراض.`}</p>`; }
      sk.addEventListener("input",skid); skid();
      /* المنحنيات الثلاثة */
      const v0s=q("#p22V0"), as=q("#p22A");
      function graphs(){
        const v0=+v0s.value, a=+as.value, T=5; q("#p22V0o").textContent=`v₀ = ${v0} m/s`; q("#p22Ao").textContent=`a = ${a} m/s²`;
        const vm=niceMax(v0+a*T), xm=niceMax(v0*T+0.5*a*T*T), v2m=niceMax((v0+a*T)**2);
        const N=40, pts1=[],pts2=[],pts3=[];
        for(let i=0;i<=N;i++){ const t=T*i/N, v=v0+a*t, x=v0*t+0.5*a*t*t; pts1.push([t,v]); pts2.push([t*t,x]); pts3.push([x,v*v]); }
        const draw=(id,o,pts)=>{ const s=q(id); s.innerHTML=""; const ax=c.axes(s,Object.assign({W:380,H:260,m:{l:52,r:20,t:24,b:40}},o)); c.svgEl("polyline",{points:pts.map(p=>ax.X(p[0])+","+ax.Y(p[1])).join(" "),class:"ln"},ax.g); };
        draw("#p22G1",{x0:0,x1:T,y0:0,y1:vm,xt:ticks(T,5),yt:ticks(vm,4),xl:"t (s)",yl:"v (m/s)"},pts1);
        draw("#p22G2",{x0:0,x1:T*T,y0:0,y1:xm,xt:ticks(25,5),yt:ticks(xm,4),xl:"t² (s²)",yl:"Δx (m)"},pts2);
        draw("#p22G3",{x0:0,x1:xm,y0:0,y1:v2m,xt:ticks(xm,4),yt:ticks(v2m,4),xl:"x (m)",yl:"v² (m²/s²)"},pts3);
        q("#p22S1").textContent=`slope = a = ${a} m/s²`;
        q("#p22S2").textContent= v0===0?`slope = ½a = ${(a/2)} m/s²`:"v₀ ≠ 0 → منحنى (ليس خطاً مستقيماً)";
        q("#p22S3").textContent=`slope = 2a = ${2*a} m/s²`;
      }
      v0s.addEventListener("input",graphs); as.addEventListener("input",graphs); graphs();
      /* المساحة تحت المنحنى */
      { const s=q("#p22Area"); const ax=c.axes(s,{W:460,H:300,x0:0,x1:5,y0:0,y1:12,xt:[],yt:[],xl:"t (s)",yl:"v (m/s)"});
        const X=ax.X,Y=ax.Y, v0=4, v=10, t=4;
        c.svgEl("path",{d:`M${X(0)},${Y(0)} H${X(t)} V${Y(v0)} H${X(0)} Z`,class:"area2"},ax.g);
        c.svgEl("path",{d:`M${X(0)},${Y(v0)} L${X(t)},${Y(v)} V${Y(v0)} Z`,class:"area"},ax.g);
        c.svgEl("path",{d:`M${X(0)},${Y(v0)} L${X(t)},${Y(v)}`,class:"ln"},ax.g);
        c.svgEl("path",{d:`M${X(0)},${Y(v)} H${X(t)} M${X(t)},${Y(v)} V${Y(0)}`,class:"dash"},ax.g);
        [[X(-0.12),Y(v0)+5,"v₀","end"],[X(-0.12),Y(v)+5,"v","end"],[X(t),Y(0)+20,"t","middle"],[X(t)+10,Y((v+v0)/2)+5,"v − v₀","start"],[X(t/2),Y(v0/2)+5,"v₀t","middle"],[X(t*0.68),Y(v0+1.6)+5,"½at²","middle"]].forEach(l=>{ const e=c.svgEl("text",{x:l[0],y:l[1],"text-anchor":l[3],class:"lab"},ax.g); e.textContent=l[2]; });
      }
      /* مسافات الكبح */
      const st=q("#p22Stop"), bars=q("#p22Bars");
      function stop(){ const k=+st.value, d=10*(k/80)**2; q("#p22StopO").textContent=`${k} km/h`;
        const row=(lab,kk,dd,cls)=>`<div class="br ${cls}"><span class="l ltr">${lab}</span><div class="t"><i style="width:${Math.min(100,dd/40*100)}%"></i><img src="${c.A}car_side.png" alt="" style="right:calc(${100-Math.min(100,dd/40*100)}% - 6px)"></div><span class="v ltr">${dd.toFixed(1)} m</span></div>`;
        bars.innerHTML=row("80 km/h",80,10,"ref")+row(`${k} km/h`,k,d,"cur")+`<p class="ratio">النسبة: <span class="ltr">(${k}/80)² = ${(d/10).toFixed(2)}</span></p>`; }
      st.addEventListener("input",stop); stop();
      /* منحنيات الأمثلة */
      plotAnim(q("#p22Ex4"),{W:420,H:260,x0:0,x1:5,y0:0,y1:25,xt:[0,1,2,3,4],yt:[0,5,10,15,20],xl:"t (s)",yl:"v (m/s)",pts:[[0,0],[4,20]],instant:1},c);
      plotAnim(q("#p22Ex5"),{W:420,H:260,x0:0,x1:30,y0:0,y1:90,xt:[0,5,10,15,20,25],yt:[0,15,30,45,60,75],xl:"t² (s²)",yl:"Δx (m)",pts:[[0,0],[25,75]],labels:[[13,62,"slope = 3"]],instant:1},c);
      plotAnim(q("#p22Ac5"),{W:420,H:260,x0:0,x1:60,y0:0,y1:600,xt:[0,10,20,30,40,50],yt:[0,100,200,300,400,500],xl:"x (m)",yl:"v² (m²/s²)",pts:[[0,0],[50,500]],instant:1},c);
      plotAnim(q("#p22Ex6"),{W:420,H:280,x0:0,x1:90,y0:0,y1:700,xt:[0,15,30,45,60,75],yt:[0,100,225,400,625],xl:"x (m)",yl:"v² (m²/s²)",pts:[[0,100],[75,625]],instant:1},c);
      /* محاكاة الزورق */
      const bb=q("#p22BoatBtn"), dotB=q("#p22Boat [data-b]"), lbB=q("#p22Boat [data-bl]"); let raf=0;
      function boatAt(t){ const x=Math.min(128.57,30*t-1.75*t*t), v=Math.max(0,30-3.5*t); const pct=x/140*100; dotB.style.right=pct+"%"; lbB.style.right=pct+"%"; lbB.style.transform=pct<18?"translateX(0)":pct>82?"translateX(100%)":"translateX(50%)"; lbB.textContent=`x = ${x.toFixed(1)} m · v = ${v.toFixed(1)} m/s`; }
      boatAt(0);
      bb.onclick=()=>{ cancelAnimationFrame(raf); const T=30/3.5; if(c.reduce){ boatAt(T); return; } const t0=performance.now();
        (function f(n){ const t=Math.min(T,(n-t0)/1000*2.2); boatAt(t); if(t<T) raf=requestAnimationFrame(f); })(t0); };
    },
    qa:[
      {type:"mcq",tag:"السؤال الأول (1)",q:"بدأ جسم يتحرك من سرعة 10 m/s بتسارع منتظم 2 m/s²، فإن مقدار إزاحته بعد مرور 10 s مساوياً بوحدة المتر:",opts:["200","100","300","400"],ans:`<div class="eqs">Δx = v₀t + ½at² = 10×10 + ½×2×10² = 100 + 100 = 200 m</div>`},
      {type:"mcq",tag:"السؤال الأول (2)",q:"إذا كان موقع الجسم المتحرك على خط مستقيم يُعطى بالعلاقة الرياضية Δx = 50t + 10t²، إذا كانت Δx تقاس بالمتر و t بالثانية، فإن تسارع الجسم عند 3 s يساوي بوحدة m/s²:",opts:["20","10","15","8"],ans:`<div class="eqs">½a = 10  →  a = 20 m/s²</div><p>التسارع ثابت فلا يتغيّر عند <span class="ltr">3 s</span>. (في الكتاب ظهر الخيار 8 مكرراً؛ عُدّلت الخيارات.)</p>`},
      {type:"tf",tag:"السؤال الثاني",q:"ضع علامة (✓) أمام العبارة الصحيحة وعلامة (✗) أمام العبارة غير الصحيحة:",items:[
        {s:"إذا تحرك جسم من السكون بتسارع منتظم فإن المسافة التي يقطعها تتناسب طردياً مع الزمن المستغرق.",ok:false,why:"Δx = ½at²، فالإزاحة تتناسب طردياً مع <strong>مربع</strong> الزمن."},
        {s:"إذا تحرك جسم من السكون بتسارع منتظم فإن مربع سرعته النهائية يتناسب طردياً مع المسافة التي يقطعها.",ok:true,why:"v² = 2aΔx."}]},
      {type:"open",tag:"السؤال الثالث",q:"اصطدمت رصاصة بلوح خشبي سمكه 20 cm بسرعة مقدارها 500 m/s وخرجت من اللوح بتسارع مقداره 3×10⁵ m/s² (تباطؤ). احسب: أ. سرعة الرصاصة لحظة خروجها من اللوح. ب. سُمك اللوح المطلوب لإيقاف الرصاصة داخله.",
        ans:`<div class="eqs">أ) v² = v₀² + 2aΔx = 500² + 2(−3×10⁵)(0.2) = 250000 − 120000 = 130000  →  v ≈ 360.6 m/s</div><div class="eqs">ب) 0 = 500² + 2(−3×10⁵)Δx  →  Δx = 250000 / 600000 ≈ 0.417 m = 41.7 cm</div>`}
    ]
  });

  /* ======================= «بيئة بلادي بأمان» — مجمع الشقايا للطاقة المتجددة (ص 74–76) ======================= */
  const ENV_STOPS=[
    {r:[0,0,2000,1487],h:"محطة الشقايا في لوحة واحدة",p:"مرّر للأسفل: سنتجوّل داخل لوحة الكتاب جزءاً جزءاً، من التقنيات إلى الموقع إلى الفوائد."},
    {r:[0,0,900,700],h:"محطة الشقايا للطاقة المتجددة",p:"مجمع الشقايا للطاقة المتجددة هو أحد أكبر المشاريع الاستراتيجية في الكويت لإنتاج الكهرباء من <b>مصادر نظيفة ومستدامة</b>، دعماً لرؤية الكويت المستقبلية ولتحقيق التنمية المستدامة."},
    {r:[920,100,1300,680],h:"① الطاقة الشمسية الكهروضوئية",p:"عن طريق <b>الألواح الزجاجية</b> المباشرة التي تلتقط ضوء الشمس، فتحوّله إلى كهرباء نظيفة باستخدام الخلايا الكهروضوئية."},
    {r:[1290,100,1640,680],h:"② الطاقة الشمسية الحرارية المركّزة",p:"تستخدم مرايا ضخمة لتركيز أشعة الشمس لتسخين سائل وإنتاج البخار الذي يولّد الكهرباء، وتمتاز <b>بالقدرة على تخزين حرارة الشمس وتوليد الكهرباء حتى بعد غروب الشمس</b>."},
    {r:[1640,100,2000,680],h:"③ طاقة الرياح",p:"عبر <b>توربينات عملاقة</b> تستغل التيارات الهوائية في المنطقة، فتحوّل طاقة الرياح إلى كهرباء نظيفة ومتجددة."},
    {r:[30,700,470,1080],h:"لماذا منطقة الشقايا؟",p:"تقع <b>غرب الكويت</b> على بعد نحو <b>100 km</b> من مدينة الكويت، واختيرت لتميّزها بمعدلات سطوع شمسي وحركة رياح مثالية لتوليد الطاقة."},
    {r:[480,700,830,1080],h:"معلومات سريعة",p:"من أكبر مشاريع الطاقة المتجددة في الكويت؛ تدعم التنمية المستدامة وحماية البيئة، وتسهم في تقليل انبعاثات الكربون ومواجهة التغيّر المناخي، وتعزّز أمن الطاقة."},
    {r:[20,1100,830,1440],h:"فوائد الطاقة المتجددة",p:"<b>حماية البيئة</b> بتقليل التلوث، و<b>طاقة نظيفة</b> من مصدر لا ينفد، و<b>استدامة اقتصادية</b> بتقليل الاعتماد على الوقود الأحفوري، و<b>مستقبل أفضل</b> للأجيال القادمة."},
    {r:[840,1100,2000,1440],h:"أهداف التنمية المستدامة",p:"تدعم المحطة الأهداف: <b>7</b> طاقة نظيفة وبأسعار معقولة، <b>9</b> الصناعة والابتكار، <b>11</b> مدن ومجتمعات مستدامة، <b>13</b> العمل المناخي، <b>15</b> الحياة في البر."}
  ];
  register("env-kw",{
    pages:[74,76],
    html:(H)=>`
    ${H.hero({bg:"env_shagaya.jpg",kick:"الفيزياء — نشاط إثرائي: بيئة بلادي بأمان",
      title:`استدامة.. <span class="acc">استدامة</span>`,
      sub:"لطالما سمعنا هذا المفهوم ودرسناه نظرياً، وأتى اليوم الذي نراه عملياً في «مجمع الشقايا للطاقة المتجددة».",
      learnTitle:"في هذه الصفحة",
      learn:["قصة مجمع الشقايا للطاقة المتجددة","لماذا اختيرت منطقة الشقايا؟","ثلاث تكنولوجيات لتوليد الكهرباء","دور المجمع في أبعاد الاستدامة الثلاثة"],
      chips:[{n:15,u:"%",l:"الهدف: نسبة مساهمة الطاقة المتجددة من إجمالي الطاقة المنتجة"},{n:100,u:"km",l:"تقريباً: بُعد الشقايا غرب مدينة الكويت"}]})}

    <section class="band band-cream"><div class="in cols">
      <div class="rv">
        ${H.kick("ما هي قصة هذا المجمع؟ · ص 74")}
        <h2 class="h2">من رغبة أميرية <span class="acc">إلى واقع ملموس</span></h2>
        <p class="lead">تأسس مجمع الشقايا للطاقة المتجددة <mark>تحقيقاً للرغبة الأميرية السامية</mark> لتحول ديرتنا الحبيبة إلى «<strong>كويت جديدة</strong>».</p>
        <p>ويعتبر أكبر حاضنة لتقنيات الطاقة النظيفة في المنطقة، وهذا الشيء يترجم لنا «الاستدامة» إلى واقع عملي حقيقي وملموس.</p>
        ${H.co("note","من صمّمه؟",`<p>تأسس المشروع بمبادرة وتصميم من <strong>معهد الكويت للأبحاث العلمية (KISR)</strong>.</p>`)}
      </div>
      ${H.fig("env_kisr.jpg","معهد الكويت للأبحاث العلمية — صاحب المبادرة وتصميم المشروع (من الكتاب ص 74).","شعار معهد الكويت للأبحاث العلمية","contain")}
    </div></section>

    <section class="band band-dark"><div class="in cols">
      ${H.fig("env_wind.jpg","توربينات الرياح في الشقايا (من الكتاب ص 74).","توربينات رياح")}
      <div class="rv">
        ${H.kick("ولماذا منطقة الشقايا؟")}
        <h2 class="h2">شمس ساطعة <span class="acc">ورياح مثالية</span></h2>
        <p>اختيرت منطقة الشقايا التي تقع <strong>غرب البلاد</strong> لتميّزها <mark>بمعدلات سطوع شمسي وحركة رياح مثالية</mark> لتوليد الطاقة.</p>
        <p>يتبع مشروع الشقايا <strong>ثلاث تكنولوجيات</strong> لتوليد الكهرباء — سنراها الآن داخل لوحة الكتاب:</p>
      </div>
    </div></section>
    ${H.track("envPan",5.2,`
      <div class="lp-panwrap"><img class="lp-pan" data-pan src="${H.A}env_info.jpg" alt="لوحة الكتاب: محطة الشقايا للطاقة المتجددة" width="2000" height="1487"></div>
      <div class="lp-panframe" data-frame></div>
      <aside class="glass lp-steps" data-cap><h3 data-h></h3><p data-p></p><div class="lp-dots" data-dots>${ENV_STOPS.map(()=>"<i></i>").join("")}</div>${H.ctl("envCtl","الجولة")}</aside>`,"جولة داخل لوحة مجمع الشقايا")}

    <section class="band band-cream"><div class="in">
      ${H.kick("ما دور مجمع الشقايا من الاستدامة؟ · ص 75")}
      ${H.h2(`ثلاثة أبعاد <span class="acc">للاستدامة</span>`)}
      ${H.lead("لمجمع الشقايا دور في تحقيق أبعاد الاستدامة الأساسية في الكويت، وهي (اسحب البطاقات):")}
      ${H.hrow("envDims",[
        {img:"env_wind.jpg",h:`الاستدامة <span class="acc">البيئية</span>`,p:"<p>من خلال <mark>تقليل الانبعاثات الكربونية</mark> التي تنبعث من الوقود الأحفوري الذي تعتمد عليه الكويت لتشغيل محطاتها؛ مما يساهم في مكافحة التغيّر المناخي وتحسين جودة الهواء.</p>"},
        {img:"env_shagaya.jpg",h:`الاستدامة <span class="acc">الاقتصادية</span>`,p:"<p>كل كيلوواط/ساعة ينتجه مجمع الشقايا من الشمس أو الرياح <mark>يعادل برميل نفط</mark> يتم حرقه للحصول على نفس الكمية من الطاقة، فيتم توفيره لبيعه في الأسواق العالمية. هذا التوفير يضخ مبالغ ضخمة في ميزانية الدولة، ويدعم «الاقتصاد المتنوع المستدام».</p>"},
        {img:"env_kisr.jpg",contain:1,h:`الاستدامة البشرية <span class="acc">والتعليمية</span>`,p:"<p>(بناء الكوادر الوطنية): يعتبر المشروع <mark>مختبراً مفتوحاً وبوابة</mark> لتمكين المهندسين والباحثين الكويتيين، من خلاله يتم نقل وتوطين تكنولوجيا الطاقة المتجددة، وخلق فرص عمل جديدة للشباب في تخصصات المستقبل.</p>"}],"3 بطاقات")}
      <p class="muted rv" style="font-size:.8em">ملاحظة علمية: عبارة الكتاب «كل كيلوواط/ساعة يعادل برميل نفط» تعبير مجازي عن التوفير؛ فبرميل النفط الواحد يكافئ في الحقيقة نحو <span class="ltr">1700 kWh</span> من الطاقة الحرارية، والمعنى أن كل طاقة نظيفة تُنتَج توفّر وقوداً يمكن بيعه.</p>
    </div></section>

    <section class="band band-imm"><img class="bg" src="${H.A}env_shagaya.jpg" alt="" loading="lazy"><div class="in">
      <div class="glass lp-bigq rv">
        <div class="kick">الهدف</div>
        <p class="n"><b data-count="15">0</b><span>%</span></p>
        <p>وبهذا يحقق مجمع الشقايا الرغبة الأميرية السامية <strong>برفع نسبة مساهمة الطاقة المتجددة لتصل إلى 15% من إجمالي الطاقة المنتجة في الكويت</strong>.</p>
        <p>ومع الانتقال إلى المراحل المتقدمة للمشروع، ترسخ مكانة الشقايا <mark>كركيزة لحماية موارد دولتنا الغالية وبيئتها</mark> من أجل أجيالنا القادمة.</p>
      </div>
    </div></section>

    <section class="band band-cream"><div class="in">
      ${H.kick("ربط بالفيزياء")}
      ${H.h2(`أين <span class="acc">الفيزياء</span> هنا؟`)}
      <div class="lp-tiles rv">
        <div class="lp-tile"><b class="sym">☀</b><h4>الضوء ← كهرباء</h4><p>الخلايا الكهروضوئية تحوّل طاقة الضوء مباشرة إلى طاقة كهربائية.</p></div>
        <div class="lp-tile"><b class="sym">♨</b><h4>الحرارة ← حركة ← كهرباء</h4><p>البخار الساخن يدير التوربين، والتوربين يدير المولّد الكهربائي.</p></div>
        <div class="lp-tile"><b class="sym">≋</b><h4>حركة الهواء ← كهرباء</h4><p>الرياح المتحركة تدير شفرات التوربين؛ فالحركة التي درستها هي مصدر الطاقة.</p></div>
        <div class="lp-tile"><b class="sym ltr">km</b><h4>المسافة والاتجاه</h4><p>«تقع على بعد نحو <span class="ltr">100 km</span> غرب مدينة الكويت»: وصف يحدد المقدار والاتجاه معاً — أي <strong>إزاحة</strong>!</p></div>
      </div>
    </div></section>
    ${H.qa("بيئة بلادي بأمان")}`,
    scrubs:[{sel:"#envPan",dur:16000,s0:0.02,s1:0.94,init(stage,c){
      const img=stage.querySelector("[data-pan]"), cap=stage.querySelector("[data-cap]"), fr=stage.querySelector("[data-frame]");
      const hEl=cap.querySelector("[data-h]"), pEl=cap.querySelector("[data-p]"), dots=Array.from(cap.querySelectorAll("[data-dots] i"));
      let F={}, cur=-1;
      function layout(W,Hh){
        const narrow=W<700;
        if(narrow){ cap.style.top="auto"; cap.style.bottom="10px"; const ch=cap.offsetHeight||220; F={x:8,y:10,w:W-16,h:Hh-ch-30}; }
        else { cap.style.top="50%"; cap.style.bottom="auto"; cap.style.transform="translateY(-50%)"; const cw=cap.offsetWidth||380; F={x:24,y:24,w:W-cw-70,h:Hh-48}; }
      }
      const sm=x=>x*x*(3-2*x);
      function render(tp){
        const n=ENV_STOPS.length-1, k=tp*n, i=Math.min(n-1,Math.floor(k)), f=k-i;
        const e=sm(c.clamp((f-0.4)/0.6,0,1));
        const a=ENV_STOPS[i].r, b=ENV_STOPS[i+1].r, r=a.map((v,j)=>c.lerp(v,b[j],e));
        const rx=r[0],ry=r[1],rw=r[2]-r[0],rh=r[3]-r[1];
        const z=Math.min(F.w/rw,F.h/rh), tx=F.x+(F.w-rw*z)/2-rx*z, ty=F.y+(F.h-rh*z)/2-ry*z;
        img.style.transform=`translate3d(${tx}px,${ty}px,0) scale(${z})`;
        fr.style.cssText=`left:${F.x+(F.w-rw*z)/2}px;top:${F.y+(F.h-rh*z)/2}px;width:${rw*z}px;height:${rh*z}px`;
        const s=e<0.5?i:i+1;
        if(s!==cur){ cur=s; hEl.innerHTML=ENV_STOPS[s].h; pEl.innerHTML=ENV_STOPS[s].p; dots.forEach((d,j)=>d.classList.toggle("on",j===s)); }
      }
      return {layout,render};
    }}],
    qa:[
      {type:"mcq",tag:"اختر",q:"أيّ تقنيات مجمع الشقايا تستطيع توليد الكهرباء حتى بعد غروب الشمس؟",opts:["الطاقة الشمسية الحرارية المركّزة","الطاقة الشمسية الكهروضوئية","طاقة الرياح فقط","لا توجد تقنية تستطيع ذلك"],ans:"<p>لأنها <mark>تخزّن حرارة الشمس</mark> في سائل ساخن، فتستمر في إنتاج البخار وتوليد الكهرباء بعد الغروب.</p>"},
      {type:"tf",tag:"ضع علامة (✓) أو (✗)",q:"حدّد العبارة الصحيحة والعبارة غير الصحيحة:",items:[
        {s:"تقع منطقة الشقايا شرق دولة الكويت.",ok:false,why:"تقع <strong>غرب</strong> البلاد، على بعد نحو 100 km من مدينة الكويت."},
        {s:"تأسس المشروع بمبادرة وتصميم من معهد الكويت للأبحاث العلمية.",ok:true,why:"معهد الكويت للأبحاث العلمية (KISR)."}]},
      {type:"mcq",tag:"اختر",q:"تسعى الكويت من خلال مجمع الشقايا إلى رفع نسبة مساهمة الطاقة المتجددة من إجمالي الطاقة المنتجة إلى:",opts:["15%","5%","50%","100%"],ans:""},
      {type:"open",tag:"علّل",q:"اختيار منطقة الشقايا لإنشاء مجمع الطاقة المتجددة.",ans:"<p>لتميّزها <mark>بمعدلات سطوع شمسي وحركة رياح مثالية</mark> لتوليد الطاقة.</p>"},
      {type:"open",tag:"عدّد",q:"أبعاد الاستدامة التي يحققها مجمع الشقايا.",ans:"<p>1) الاستدامة البيئية. 2) الاستدامة الاقتصادية. 3) الاستدامة البشرية والتعليمية (بناء الكوادر الوطنية).</p>"}
    ]
  });

  /* درس «بيئة بلادي بأمان» غير موجود في data.js: نضيفه هنا بعد السقوط الحُر دون تعديل ملف البيانات */
  if(typeof SCI!=="undefined" && SCI && Array.isArray(SCI.lessons) && !SCI.lessons.some(l=>l.id==="env-kw")){
    const i=SCI.lessons.findIndex(l=>l.id==="p32");
    const entry={id:"env-kw", unit:"phys", code:"بيئة بلادي", title:"بيئة بلادي بأمان", page:74, pdf:75, thumb:"../lessons/phys/env_shagaya.jpg", steps:[{img:"../lessons/phys/env_wind.jpg", note:"", caption:""}]};
    SCI.lessons.splice(i>=0?i+1:SCI.lessons.length,0,entry);
  }

  window.SCIPhys = { has:id=>!!LESSONS[id], mount, ids:()=>Object.keys(LESSONS), off:()=>{ if(off) off(); } };
})();

/* تسجيل في سجل الدروس المشترك (SCI_LESSONS) إن وُجد؛ وإلا يعمل الربط المباشر عبر SCIPhys في app.js */
(function(){
  const Q=(window.SCI_LESSONS_QUEUE=window.SCI_LESSONS_QUEUE||[]);
  window.SCIPhys.ids().forEach(id=>Q.push([id,{unit:"phys",
    render(container){ window.SCIPhys.mount(document.getElementById("app")||container, id); },
    destroy(){ if(window.SCIPhys.off) window.SCIPhys.off(); }}]));
})();
