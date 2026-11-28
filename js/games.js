/* ألعاب مصوّرة: فرز، مطابقة، واختبار فوري */
const SCIGames = (() => {
  const $ = s => document.querySelector(s);

  function mount(id){
    const g = SCI.games.find(x=>x.id===id) || SCI.games[0];
    SCIApp.renderNav("games");
    if(g.type==="sort") return sortGame(g);
    if(g.type==="match") return matchGame(g);
    return quizGame(g);
  }

  function frame(g, note, body){
    $("#app").innerHTML = `<div class="page-wrap wash"><div class="panel game-ui" style="position:relative">
      ${SCIApp.pointerSVG()}
      ${SCIApp.unitKicker(g.unit)}
      <h1>${g.title}</h1>
      <div class="instr" style="margin:8px -8px 12px;border-radius:12px"><p id="gNote">${note}</p></div>
      ${body}
      <div class="score-banner" id="gScore"></div>
      <div class="actions">
        <button type="button" class="btn-go" id="gCheck">تحقّقي</button>
        <button type="button" class="btn ghost" id="gRetry">إعادة المحاولة</button>
        <a class="btn ghost" href="#games">كل الألعاب</a>
      </div>
    </div></div>`;
  }

  function sortGame(g){
    const items = SCIApp.shuffle(g.items);
    const bins = g.bins;
    frame(g, "اسحبي أو اضغطي البطاقة ثم اضغطي صندوق التصنيف. بعد الانتهاء اضغطي تحقّقي.",
      `<div class="game-board cols" id="pool">${items.map((it,i)=>`
        <button type="button" class="gcard" data-i="${i}" data-bin="${it.bin}">
          <img src="assets/art/${it.img}" alt="">
          ${it.t}
        </button>`).join("")}</div>
      <div class="bins">${bins.map(b=>`<div class="bin" data-bin="${b.id}"><h3>${b.title}</h3><div class="slot"></div></div>`).join("")}</div>`);
    let sel=null;
    const pool=$("#pool");
    function select(card){
      pool.querySelectorAll(".gcard").forEach(c=>c.classList.toggle("on", c===card));
      $("#app").querySelectorAll(".bin").forEach(b=>b.style.outline="");
      sel=card;
      const firstBin=$("#app").querySelector(".bin");
      requestAnimationFrame(()=>SCIApp.showPointer(firstBin,"left"));
    }
    pool.querySelectorAll(".gcard").forEach(c=>c.onclick=()=>select(c));
    $("#app").querySelectorAll(".bin").forEach(bin=>{
      bin.onclick=()=>{
        if(!sel) return;
        bin.querySelector(".slot").appendChild(sel);
        sel.classList.remove("on"); sel=null;
        SCIApp.hidePointer();
      };
    });
    $("#gCheck").onclick=()=>{
      let ok=0, tot=items.length;
      $("#app").querySelectorAll(".gcard").forEach(c=>{
        const parent=c.closest(".bin");
        const good=parent && parent.dataset.bin===c.dataset.bin;
        c.classList.toggle("ok", !!good);
        c.classList.toggle("bad", !good);
        if(good) ok++;
      });
      $("#gScore").textContent = "الدرجة: "+ok+" / "+tot;
      $("#gNote").textContent = ok===tot ? "ممتاز! كل التصنيفات صحيحة." : "راجعي البطاقات الحمراء وأعيدى المحاولة.";
    };
    $("#gRetry").onclick=()=>mount(g.id);
    requestAnimationFrame(()=>SCIApp.showPointer(pool.querySelector(".gcard"), "below"));
  }

  function matchGame(g){
    const pairs = SCIApp.shuffle(g.pairs);
    const answers = SCIApp.shuffle(pairs.map(p=>p.a));
    frame(g, "اختاري الصورة ثم الإجابة المناسبة لها.",
      `<div class="game-board cols">${pairs.map((p,i)=>`
        <button type="button" class="gcard" data-i="${i}" data-a="${p.a}">
          <img src="assets/art/${p.img}" alt="">
          ${p.q}
        </button>`).join("")}</div>
      <div class="el-tray" id="ans">${answers.map(a=>`<button type="button" data-a="${a}">${a}</button>`).join("")}</div>
      <p id="picks" style="min-height:32px;font-weight:700"></p>`);
    let sel=null, map={};
    $("#app").querySelectorAll(".gcard").forEach(c=>c.onclick=()=>{
      $("#app").querySelectorAll(".gcard").forEach(x=>x.classList.toggle("on",x===c));
      sel=c; requestAnimationFrame(()=>SCIApp.showPointer($("#ans button"),"left"));
    });
    $("#ans").querySelectorAll("button").forEach(b=>b.onclick=()=>{
      if(!sel) return;
      map[sel.dataset.i]=b.dataset.a;
      sel.querySelector("img"); // keep
      sel.dataset.chosen=b.dataset.a;
      sel.style.outline="3px solid #0e8a8a";
      $("#picks").textContent = pairs.map((p,i)=> map[i]? ((i+1)+") "+map[i]) : "").filter(Boolean).join("  ·  ");
      sel.classList.remove("on"); sel=null; SCIApp.hidePointer();
    });
    $("#gCheck").onclick=()=>{
      let ok=0;
      $("#app").querySelectorAll(".gcard").forEach(c=>{
        const good=c.dataset.chosen===c.dataset.a;
        c.classList.toggle("ok", good); c.classList.toggle("bad", !good);
        if(good) ok++;
      });
      $("#gScore").textContent="الدرجة: "+ok+" / "+pairs.length;
    };
    $("#gRetry").onclick=()=>mount(g.id);
    requestAnimationFrame(()=>SCIApp.showPointer($("#app").querySelector(".gcard"),"below"));
  }

  function quizGame(g){
    const qs = g.qs.map(q => {
      const order = SCIApp.shuffle(q.opts.map((t,k)=>({t,k})));
      return {q:q.q, order, a:q.a};
    });
    frame(g, "اختاري إجابة لكل سؤال ثم اضغطي تحقّقي لتحصلي على الدرجة فوراً.",
      qs.map((q,i)=>`<div class="ws-q" data-a="${q.a}" style="background:#fff;border-radius:14px;padding:10px 12px;margin:8px 0">
        <b>${i+1}.</b> ${q.q}
        <div class="choices">${q.order.map(o=>`<label><input type="radio" name="gq${i}" data-k="${o.k}"> <span class="ltr">${o.t}</span></label>`).join("")}</div>
      </div>`).join(""));
    $("#gCheck").onclick=()=>{
      let ok=0;
      $("#app").querySelectorAll(".ws-q").forEach(row=>{
        const ans=+row.dataset.a;
        const picked=row.querySelector("input:checked");
        const good=picked && +picked.dataset.k===ans;
        row.style.background= good?"#eefaf2":"#fff1f1";
        if(good) ok++;
      });
      $("#gScore").textContent="الدرجة: "+ok+" / "+qs.length;
      $("#gNote").textContent = ok===qs.length? "درجة كاملة! أحسنتِ." : "يمكنك إعادة المحاولة بعد مراجعة الإجابات.";
    };
    $("#gRetry").onclick=()=>mount(g.id);
    requestAnimationFrame(()=>SCIApp.showPointer($("#gCheck"),"left"));
  }

  const api = { mount };
  window.SCIGames = api;
  return api;
})();
