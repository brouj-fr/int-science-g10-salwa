/* الألعاب: فرز، مطابقة، اختبار، شدّ الحبل بالمتجهات، تحدٍّ مؤقت، الجدول الدوري، بناء الترتيب، الصيغ الأيونية */
const SCIGames = (() => {
  const $ = s => document.querySelector(s);
  const sh = a => SCIApp.shuffle(a);
  let timer = 0;
  const stopT = () => { clearInterval(timer); timer=0; };

  function mount(id){
    stopT(); SCIApp.onLeave(stopT);
    const g = SCI.games.find(x=>x.id===id) || SCI.games[0];
    SCIApp.renderNav("games");
    const T = {sort:sortGame, match:matchGame, quiz:quizGame, tug:tugGame, blitz:blitzGame, ptable:ptableGame, cfgbuild:cfgGame, pairs:pairsGame}[g.type] || quizGame;
    return T(g);
  }

  function frame(g, note, body, opts){
    opts = opts||{};
    $("#app").innerHTML = `<div class="page-wrap wash"><div class="panel game-ui" style="position:relative">
      ${SCIApp.pointerSVG()}
      <div class="game-head"><img class="game-ico" src="${SCIApp.imgPath(g.img)}" alt=""><div>${SCIApp.unitKicker(g.unit)}<h1>${g.title}</h1></div></div>
      <div class="instr" style="margin:8px 0 12px;border-radius:12px"><p id="gNote">${note}</p></div>
      ${body}
      <div class="score-banner" id="gScore"></div>
      <div class="actions">
        ${opts.noCheck?"":`<button type="button" class="btn-go" id="gCheck">تحقّق</button>`}
        <button type="button" class="btn ghost" id="gRetry">${opts.retry||"إعادة المحاولة"}</button>
        <a class="btn ghost" href="#games">كل الألعاب</a>
      </div>
    </div></div>`;
    $("#gRetry").onclick=()=>mount(g.id);
  }
  const img = p => p ? `<img src="${SCIApp.imgPath(p)}" alt="">` : "";

  /* فرز */
  function sortGame(g){
    const items = sh(g.items);
    frame(g, "اضغط البطاقة ثم اضغط صندوق التصنيف المناسب. بعد الانتهاء اضغط «تحقّق».",
      `<div class="game-board cols" id="pool">${items.map((it,i)=>`<button type="button" class="gcard${it.img?"":" txt"}" data-i="${i}" data-bin="${it.bin}">${img(it.img)}<span>${it.t}</span>${it.u?`<small class="ltr">${it.u}</small>`:""}</button>`).join("")}</div>
      <div class="bins">${g.bins.map(b=>`<div class="bin" data-bin="${b.id}"><h3>${b.title}</h3><div class="slot"></div></div>`).join("")}</div>`);
    let sel=null; const pool=$("#pool");
    pool.querySelectorAll(".gcard").forEach(c=>c.onclick=()=>{
      if(c.closest(".bin")){ pool.appendChild(c); c.classList.remove("ok","bad"); return; }
      pool.querySelectorAll(".gcard").forEach(x=>x.classList.toggle("on",x===c)); sel=c;
      requestAnimationFrame(()=>SCIApp.showPointer($("#app .bin"),"down"));
    });
    $("#app").querySelectorAll(".bin").forEach(bin=>bin.onclick=ev=>{ if(!sel || ev.target.closest(".gcard")) return; bin.querySelector(".slot").appendChild(sel); sel.classList.remove("on"); sel=null; SCIApp.hidePointer(); });
    $("#gCheck").onclick=()=>{
      let ok=0; $("#app").querySelectorAll(".gcard").forEach(c=>{ const p=c.closest(".bin"), good=p&&p.dataset.bin===c.dataset.bin; c.classList.toggle("ok",!!good); c.classList.toggle("bad",!good); if(good) ok++; });
      $("#gScore").textContent="الدرجة: "+ok+" / "+items.length;
      $("#gNote").textContent = ok===items.length ? "ممتاز! كل التصنيفات صحيحة." : "راجع البطاقات الحمراء: اضغطها لإعادتها ثم صنّفها من جديد.";
    };
    requestAnimationFrame(()=>SCIApp.showPointer(pool.querySelector(".gcard"),"down"));
  }

  /* مطابقة بالصور */
  function matchGame(g){
    const pairs = sh(g.pairs), answers = sh(pairs.map(p=>p.a));
    frame(g, "اضغط البطاقة ثم اضغط الإجابة المناسبة لها من الشريط.",
      `<div class="game-board cols">${pairs.map((p,i)=>`<button type="button" class="gcard" data-i="${i}" data-a="${p.a}">${img(p.img)}<span>${p.q}</span><em class="chosen"></em></button>`).join("")}</div>
      <div class="el-tray" id="ans">${answers.map(a=>`<button type="button" data-a="${a}">${a}</button>`).join("")}</div>`);
    let sel=null;
    $("#app").querySelectorAll(".gcard").forEach(c=>c.onclick=()=>{ $("#app").querySelectorAll(".gcard").forEach(x=>x.classList.toggle("on",x===c)); sel=c; requestAnimationFrame(()=>SCIApp.showPointer($("#ans button"),"down")); });
    $("#ans").querySelectorAll("button").forEach(b=>b.onclick=()=>{ if(!sel) return; sel.dataset.chosen=b.dataset.a; sel.querySelector(".chosen").textContent="← "+b.dataset.a; sel.classList.remove("on"); sel=null; SCIApp.hidePointer(); });
    $("#gCheck").onclick=()=>{ let ok=0; $("#app").querySelectorAll(".gcard").forEach(c=>{ const good=c.dataset.chosen===c.dataset.a; c.classList.toggle("ok",good); c.classList.toggle("bad",!good); if(good) ok++; }); $("#gScore").textContent="الدرجة: "+ok+" / "+pairs.length; };
    requestAnimationFrame(()=>SCIApp.showPointer($("#app .gcard"),"down"));
  }

  /* اختبار */
  function quizGame(g){
    const qs = sh(g.qs).map(q=>({q:q.q, a:q.a, order:sh(q.opts.map((t,k)=>({t,k})))}));
    frame(g, "اختر إجابة لكل سؤال ثم اضغط «تحقّق» لتحصل على الدرجة فوراً.",
      qs.map((q,i)=>`<div class="ws-q quiz" data-a="${q.a}"><b>${i+1}.</b> ${q.q}<div class="choices">${q.order.map(o=>`<label><input type="radio" name="gq${i}" data-k="${o.k}"> <span class="ltr-auto">${o.t}</span></label>`).join("")}</div></div>`).join(""));
    $("#gCheck").onclick=()=>{ let ok=0; $("#app").querySelectorAll(".ws-q").forEach(r=>{ const p=r.querySelector("input:checked"), good=p&&+p.dataset.k===+r.dataset.a; r.classList.toggle("good",!!good); r.classList.toggle("wrong",!good); if(good) ok++; });
      $("#gScore").textContent="الدرجة: "+ok+" / "+qs.length; $("#gNote").textContent= ok===qs.length?"درجة كاملة! أحسنت.":"راجع الأسئلة الحمراء ثم أعد المحاولة."; };
    requestAnimationFrame(()=>SCIApp.showPointer($("#gCheck"),"down"));
  }

  /* شدّ الحبل بالمتجهات */
  function tugGame(g){
    const rounds = sh(g.rounds).slice(0,6); let i=0, score=0;
    frame(g, "تؤثر في الصندوق قوتان أفقيتان في اتجاهين متعاكسين. احسب القوة المحصّلة (المقدار والاتجاه) ثم اختر الإجابة.",
      `<div class="tug" id="tug"></div><div class="choices big" id="tugOpts"></div>`, {noCheck:true, retry:"ابدأ من جديد"});
    function paint(){
      const r=rounds[i]; const net=r.R-r.L;
      const max=Math.max(r.L,r.R);
      $("#tug").innerHTML = `<div class="tug-row ltr">
          <div class="fside l"><span class="arrow l" style="width:${20+r.L/max*80}%"></span><b>F₁ = ${r.L} N</b></div>
          <div class="crate"><img class="knot" src="assets/lab/block.png" alt="صندوق خشبي"></div>
          <div class="fside r"><span class="arrow r" style="width:${20+r.R/max*80}%"></span><b>F₂ = ${r.R} N</b></div>
        </div><p class="tug-q">الجولة ${i+1} من ${rounds.length}: ${r.q||"ما القوة المحصّلة المؤثرة في الصندوق؟"}</p>`;
      const right = net===0 ? "صفر — الصندوق متزن" : `${Math.abs(net)} N نحو ${net>0?"اليمين":"اليسار"}`;
      const opts = new Set([right, `${r.L+r.R} N نحو ${net>=0?"اليمين":"اليسار"}`, `${Math.abs(net)} N نحو ${net>0?"اليسار":"اليمين"}`, net===0?`${r.L} N نحو اليمين`:"صفر — الصندوق متزن"]);
      $("#tugOpts").innerHTML = sh([...opts]).map(o=>`<button type="button" class="opt">${o}</button>`).join("");
      $("#tugOpts").querySelectorAll("button").forEach(b=>b.onclick=()=>{
        const ok=b.textContent===right; if(ok) score++;
        b.classList.add(ok?"good":"wrong");
        $("#tugOpts").querySelectorAll("button").forEach(x=>{ x.disabled=true; if(x.textContent===right) x.classList.add("good"); });
        const knot=$("#tug .knot"); knot.style.transform=`translateX(${Math.sign(net)*40}px)`;
        $("#gScore").textContent=`النقاط: ${score} / ${i+1}`;
        $("#gNote").textContent = ok ? "صحيح! المحصّلة = الفرق بين القوتين، وفي اتجاه القوة الأكبر." : "القوتان متعاكستان، فنطرح الصغرى من الكبرى، والاتجاه نحو الأكبر.";
        setTimeout(()=>{ i++; if(i<rounds.length) paint(); else { $("#gNote").textContent=`انتهت الجولات. نتيجتك ${score} من ${rounds.length}.`; } },1400);
      });
    }
    paint();
  }

  /* تحدٍّ مؤقت */
  function blitzGame(g){
    const gen = BLITZ[g.bank]; let left=g.seconds||60, score=0, n=0, streak=0, best=0;
    frame(g, `أجب عن أكبر عدد من الأسئلة خلال ${left} ثانية. كل إجابة صحيحة نقطة.`,
      `<div class="blitz"><div class="clock ltr" id="clock">${left}</div><div class="bq" id="bq"><button type="button" class="btn-go" id="bStart">ابدأ التحدّي</button></div><div class="choices big" id="bOpts"></div></div>`, {noCheck:true});
    function next(){
      const q=gen(); const opts=sh(q.opts.map((t,k)=>({t,k})));
      $("#bq").innerHTML=`<p class="bqt">${q.q}</p>`;
      $("#bOpts").innerHTML=opts.map(o=>`<button type="button" class="opt ltr-auto" data-k="${o.k}">${o.t}</button>`).join("");
      $("#bOpts").querySelectorAll("button").forEach(b=>b.onclick=()=>{
        n++; const ok=+b.dataset.k===0; if(ok){ score++; streak++; best=Math.max(best,streak); } else streak=0;
        b.classList.add(ok?"good":"wrong"); $("#gScore").textContent=`النقاط: ${score} / ${n} · أطول سلسلة: ${best}`;
        setTimeout(()=>{ if(left>0) next(); },ok?250:700);
      });
    }
    $("#bStart").onclick=()=>{
      next();
      timer=setInterval(()=>{ left--; $("#clock").textContent=left; $("#clock").classList.toggle("low",left<=10);
        if(left<=0){ stopT(); $("#bOpts").innerHTML=""; $("#bq").innerHTML=`<p class="bqt">انتهى الوقت! أجبت بشكل صحيح عن ${score} من ${n} سؤالاً.</p>`; } },1000);
    };
    requestAnimationFrame(()=>SCIApp.showPointer($("#bStart"),"down"));
  }
  const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  function numOpts(right, unit, alts){
    const f=v=>(+(+v).toFixed(2))+(unit?" "+unit:""); const out=[f(right)];
    alts.forEach(v=>{ if(v>=0 && out.indexOf(f(v))<0 && out.length<4) out.push(f(v)); });
    let k=1; while(out.length<4){ const c=f(right+k*(k%2?1:-1)*ri(1,4)); if(+c.split(" ")[0]>=0 && out.indexOf(c)<0) out.push(c); k++; }
    return out;
  }
  const BLITZ = {
    motion(){
      const t=ri(0,3);
      if(t===0){ const v0=ri(0,10), a=ri(1,6), tt=ri(2,8), v=v0+a*tt; return {q:`سيارة سرعتها الابتدائية ${v0} m/s وتسارعها ${a} m/s². ما سرعتها بعد ${tt} s؟`, opts:numOpts(v,"m/s",[v0+a, a*tt, v0*tt+a])}; }
      if(t===1){ const tt=ri(1,4), y=+(0.5*9.8*tt*tt).toFixed(1); return {q:`سقط حجر من السكون. ما المسافة التي يقطعها في ${tt} s؟ (g = 9.8 m/s²)`, opts:numOpts(y,"m",[+(9.8*tt).toFixed(1), +(9.8*tt*tt).toFixed(1), +(4.9*tt).toFixed(1), +(4.9*tt*tt+4.9).toFixed(1)])}; }
      if(t===2){ const a=ri(2,5), tt=ri(2,6), dv=a*tt; return {q:`تغيّرت سرعة دراجة بمقدار ${dv} m/s خلال ${tt} s. ما تسارعها المتوسط؟`, opts:numOpts(a,"m/s²",[dv*tt, dv+tt, Math.max(1,dv-tt)])}; }
      const d1=ri(3,9), d2=ri(1,d1-1); return {q:`مشى طالب ${d1} m شرقاً ثم ${d2} m غرباً. ما مقدار إزاحته؟`, opts:numOpts(d1-d2,"m",[d1+d2, d2, d1])};
    },
    bonds(){
      const t=ri(0,2);
      const ionic=[["NaCl","Na و Cl"],["KBr","K و Br"],["MgO","Mg و O"],["CaF₂","Ca و F"],["LiCl","Li و Cl"]], cov=[["H₂O","H و O"],["CH₄","C و H"],["NH₃","N و H"],["CO₂","C و O"],["Cl₂","Cl و Cl"]];
      if(t===0){ const isI=Math.random()<.5, p=(isI?ionic:cov)[ri(0,4)]; return {q:`ما نوع الرابطة في المركب ${p[0]} (بين ${p[1]})؟`, opts:[isI?"أيونية":"تساهمية", isI?"تساهمية":"أيونية","فلزية","لا توجد رابطة"]}; }
      if(t===1){ const els=[["Na",1],["Mg",2],["Al",3],["C",4],["N",5],["O",6],["Cl",7],["Ne",8]]; const e=els[ri(0,7)]; return {q:`كم إلكترون تكافؤ لذرة ${e[0]}؟`, opts:numOpts(e[1],"",[ (e[1]%8)+1, e[1]+2, Math.abs(e[1]-2), 8-e[1] ])}; }
      const c=[["Na⁺","فقد إلكتروناً واحداً"],["Mg²⁺","فقد إلكترونين"],["Cl⁻","اكتسب إلكتروناً واحداً"],["O²⁻","اكتسب إلكترونين"]][ri(0,3)];
      const all=["فقد إلكتروناً واحداً","فقد إلكترونين","اكتسب إلكتروناً واحداً","اكتسب إلكترونين"];
      return {q:`الأيون ${c[0]} تكوّن عندما:`, opts:[c[1], ...all.filter(x=>x!==c[1])]};
    }
  };

  /* الجدول الدوري */
  const PT = [["H",1,1,1],["He",2,1,8],["Li",3,2,1],["Be",4,2,2],["B",5,2,3],["C",6,2,4],["N",7,2,5],["O",8,2,6],["F",9,2,7],["Ne",10,2,8],
    ["Na",11,3,1],["Mg",12,3,2],["Al",13,3,3],["Si",14,3,4],["P",15,3,5],["S",16,3,6],["Cl",17,3,7],["Ar",18,3,8],["K",19,4,1],["Ca",20,4,2]];
  const GRP = ["1","2","13","14","15","16","17","18"];
  function ptableGame(g){
    const hide = sh(PT).slice(0,8).map(e=>e[0]);
    frame(g, "اضغط بطاقة عنصر ثم اضغط الخانة الصحيحة في الجدول الدوري (حسب الدورة والمجموعة). بعد الانتهاء اضغط «تحقّق».",
      `<div class="pt-wrap ltr"><table class="pt"><thead><tr><th></th>${GRP.map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>
        ${[1,2,3,4].map(p=>`<tr><th>${p}</th>${GRP.map((_,c)=>{ const e=PT.find(x=>x[2]===p&&x[3]===c+1); if(!e) return `<td class="void"></td>`;
          return hide.includes(e[0]) ? `<td class="slot" data-s="${e[0]}"><span class="z">${e[1]}</span></td>` : `<td class="fixed"><span class="z">${e[1]}</span><b>${e[0]}</b></td>`; }).join("")}</tr>`).join("")}
      </tbody></table></div>
      <div class="el-tray" id="ptTray">${sh(hide).map(s=>{ const e=PT.find(x=>x[0]===s); return `<button type="button" data-s="${s}"><b>${s}</b><small>Z = ${e[1]}</small></button>`; }).join("")}</div>`);
    let sel=null;
    $("#ptTray").querySelectorAll("button").forEach(b=>b.onclick=()=>{ $("#ptTray").querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b)); sel=b; requestAnimationFrame(()=>SCIApp.showPointer($("#app td.slot:not(.full)"),"down")); });
    $("#app").querySelectorAll("td.slot").forEach(td=>td.onclick=()=>{
      if(td.dataset.put){ const b=$("#ptTray").querySelector(`[data-s="${td.dataset.put}"]`); if(b) b.style.visibility=""; td.dataset.put=""; td.classList.remove("full","ok","bad"); td.querySelector("b")&&td.querySelector("b").remove(); return; }
      if(!sel) return; td.dataset.put=sel.dataset.s; td.classList.add("full"); td.insertAdjacentHTML("beforeend",`<b>${sel.dataset.s}</b>`); sel.style.visibility="hidden"; sel.classList.remove("on"); sel=null; SCIApp.hidePointer();
    });
    $("#gCheck").onclick=()=>{ let ok=0; $("#app").querySelectorAll("td.slot").forEach(td=>{ const good=td.dataset.put===td.dataset.s; td.classList.toggle("ok",good); td.classList.toggle("bad",!good); if(good) ok++; });
      $("#gScore").textContent="الدرجة: "+ok+" / "+hide.length; $("#gNote").textContent= ok===hide.length ? "ممتاز! الدورة = عدد مستويات الطاقة، والمجموعة ترتبط بإلكترونات التكافؤ." : "اضغط الخانة الحمراء لإرجاع البطاقة وجرّب مكاناً آخر. تلميح: العدد الذري يزداد من اليسار إلى اليمين."; };
    requestAnimationFrame(()=>SCIApp.showPointer($("#ptTray button"),"down"));
  }

  /* بناء الترتيب الإلكتروني */
  const SUBS=[["1s",1],["2s",1],["2p",3],["3s",1],["3p",3],["4s",1]];
  function cfgGame(g){
    const pool = sh(PT.filter(e=>e[1]>=3)).slice(0,4); let r=0, score=0;
    frame(g, "اضغط على المربعات لإضافة الإلكترونات: ضغطة = ↑ ، ضغطتان = ↑↓ ، ثلاث ضغطات = فارغ. طبّق أوفباو وباولي وهوند ثم اضغط «تحقّق».",
      `<div class="cfg-game"><p class="bqt" id="cfgQ"></p><div class="orb-boxes ltr big" id="cfgBoxes"></div><p class="cfg-line ltr" id="cfgOut"></p></div>`);
    function paint(){
      const e=pool[r];
      $("#cfgQ").innerHTML = `العنصر ${r+1} من ${pool.length}: <b class="ltr">${e[0]}</b> (Z = ${e[1]}) — وزّع ${e[1]} إلكتروناً.`;
      $("#cfgBoxes").innerHTML = SUBS.map(([n,b])=>`<div class="og" data-n="${n}"><div class="obx">${Array.from({length:b},()=>`<button type="button" class="ob" data-v="0"></button>`).join("")}</div><i>${n}</i></div>`).join("");
      $("#cfgBoxes").querySelectorAll(".ob").forEach(o=>o.onclick=()=>{ const v=(+o.dataset.v+1)%3; o.dataset.v=v; o.textContent=v===1?"↑":v===2?"↑↓":""; upd(); });
      upd(); $("#gCheck").disabled=false;
    }
    function counts(){ return SUBS.map(([n])=>{ const bs=[...$("#cfgBoxes").querySelectorAll(`.og[data-n="${n}"] .ob`)].map(b=>+b.dataset.v); return {n, k:bs.reduce((a,b)=>a+b,0), pairs:bs.filter(v=>v===2).length, singles:bs.filter(v=>v===1).length, boxes:bs.length}; }); }
    function upd(){ const sup="⁰¹²³⁴⁵⁶"; $("#cfgOut").textContent = counts().filter(c=>c.k).map(c=>c.n+String(c.k).split("").map(d=>sup[+d]).join("")).join(" ") || "—"; }
    $("#gCheck").onclick=()=>{
      const e=pool[r]; let left=e[1], ok=true, msg="";
      counts().forEach(c=>{ const cap=c.boxes*2, want=Math.min(cap,left); left-=want;
        if(c.k!==want){ ok=false; if(!msg) msg = c.k>want? `عدد الإلكترونات في ${c.n} أكبر من المطلوب.` : `املأ ${c.n} قبل الانتقال إلى مستوى أعلى (أوفباو).`; }
        else if(c.boxes===3 && c.pairs !== Math.max(0,c.k-3)){ ok=false; if(!msg) msg=`في ${c.n} وزّع الإلكترونات فرادى أولاً ثم زاوجها (قاعدة هوند).`; } });
      if(ok) score++;
      $("#gScore").textContent=`الدرجة: ${score} / ${r+1}`;
      $("#gNote").textContent = ok ? `صحيح! ترتيب ${e[0]}: ${$("#cfgOut").textContent}` : msg;
      $("#gCheck").disabled=true;
      setTimeout(()=>{ r++; if(r<pool.length){ paint(); $("#gNote").textContent="العنصر التالي: طبّق القواعد الثلاث."; } else $("#gNote").textContent=`انتهت اللعبة. نتيجتك ${score} من ${pool.length}.`; }, ok?1300:2600);
    };
    paint();
    requestAnimationFrame(()=>SCIApp.showPointer($("#cfgBoxes .ob"),"down"));
  }

  /* مطابقة نصية (الصيغ) */
  function pairsGame(g){
    const L = sh(g.pairs), R = sh(g.pairs.map(p=>p.a));
    frame(g, "اضغط الأيونين في العمود الأول ثم اضغط الصيغة الكيميائية الصحيحة للمركب الناتج.",
      `<div class="pairs ltr-auto"><div class="pcol" id="pl">${L.map((p,i)=>`<button type="button" class="pbtn" data-a="${p.a}">${p.q}</button>`).join("")}</div>
       <div class="pcol" id="pr">${R.map(a=>`<button type="button" class="pbtn f ltr" data-a="${a}">${a}</button>`).join("")}</div></div>`);
    let sel=null, colors=["#0e8a8a","#6d28d9","#c2410c","#0b6a6e","#b45309","#be185d"], ci=0;
    $("#pl").querySelectorAll("button").forEach(b=>b.onclick=()=>{ $("#pl").querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b)); sel=b; requestAnimationFrame(()=>SCIApp.showPointer($("#pr button"),"down")); });
    $("#pr").querySelectorAll("button").forEach(b=>b.onclick=()=>{ if(!sel) return; const c=colors[ci++%colors.length];
      const prev=$("#pl").querySelector(`[data-pick="${b.dataset.a}"]`); if(prev){ prev.dataset.pick=""; prev.style.borderColor=""; }
      sel.dataset.pick=b.dataset.a; sel.style.borderColor=c; b.style.borderColor=c; sel.classList.remove("on"); sel=null; SCIApp.hidePointer(); });
    $("#gCheck").onclick=()=>{ let ok=0; $("#pl").querySelectorAll("button").forEach(b=>{ const good=b.dataset.pick===b.dataset.a; b.classList.toggle("good",good); b.classList.toggle("wrong",!good); if(good) ok++; });
      $("#gScore").textContent="الدرجة: "+ok+" / "+L.length; $("#gNote").textContent= ok===L.length?"ممتاز! مجموع الشحنات في المركب الأيوني = صفر.":"تذكّر: نوازن الشحنات حتى يصبح مجموعها صفراً."; };
    requestAnimationFrame(()=>SCIApp.showPointer($("#pl button"),"down"));
  }

  const api = { mount };
  window.SCIGames = api;
  return api;
})();
