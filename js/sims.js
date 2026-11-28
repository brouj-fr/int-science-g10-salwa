/* محاكاة الحركة، الذرة، الروابط، والمختبر — Canvas 2D، بدون مكتبات خارجية */
const SCISims = (() => {
  const $ = s => document.querySelector(s);
  const G = 9.8;

  function shell(title, note, extraBtns=""){
    SCIApp.renderNav(location.hash.includes("lab") ? "lab" : "sim");
    $("#app").innerHTML = `
      <div class="sim-wrap">
        <div class="instr">
          <p id="simNote">${note}</p>
          <div class="actions" style="margin:0">${extraBtns}
            <a class="btn ghost" href="${location.hash.includes("lab")?"#lab":"#sim"}">عودة</a>
          </div>
        </div>
        <div class="sim-stage" id="stage" style="position:relative">
          <img class="sim-bg" id="simBg" alt="">
          <canvas id="cv"></canvas>
        </div>
        <div class="sim-dock" id="dock"></div>
        ${SCIApp.pointerSVG()}
      </div>`;
  }

  function fit(cv){
    const st = $("#stage");
    const w = st.clientWidth, h = st.clientHeight;
    const dpr = Math.min(window.devicePixelRatio||1, 2);
    cv.width = w*dpr; cv.height = h*dpr;
    cv.style.width = w+"px"; cv.style.height = h+"px";
    const ctx = cv.getContext("2d");
    ctx.setTransform(dpr,0,0,dpr,0,0);
    return {ctx,w,h};
  }

  function mount(id){
    if(id==="atom") return atomSim();
    if(id==="bond") return bondSim();
    return motionSim();
  }

  /* ===== Motion / free fall ===== */
  function motionSim(){
    shell("محاكاة الحركة", "اختاري النمط، ثم حرّكي المنزلقات واضغطي تشغيل لتشاهدي العربة أو السقوط الحر.",
      `<div class="mode-tabs"><button type="button" class="on" data-m="cart">حركة أفقية</button>
       <button type="button" data-m="fall">سقوط حر</button></div>`);
    $("#simBg").src = "assets/art/bg-lab.jpg";
    const dock = $("#dock");
    dock.innerHTML = `
      <label>v₀ (m/s) <input id="v0" type="range" min="0" max="20" step="0.5" value="0"><span id="v0v">0</span></label>
      <label>a (m/s²) <input id="aa" type="range" min="-10" max="10" step="0.5" value="5"><span id="aav">5</span></label>
      <label>t النهائي (s) <input id="tt" type="range" min="1" max="12" step="0.5" value="4"><span id="ttv">4</span></label>
      <button type="button" class="btn-go" id="run">تشغيل</button>
      <button type="button" class="btn ghost" id="reset">إعادة</button>
      <div class="readout">
        <b id="rv">v = 0.0 m/s</b>
        <b id="rx">Δx = 0.00 m</b>
        <b id="rt">t = 0.00 s</b>
      </div>
      <div class="eq ltr" style="flex:1 0 100%;margin:0;font-size:20px;padding:8px" id="eqLine">v = v₀ + a t    ،    Δx = v₀ t + ½ a t²</div>`;
    const cv = $("#cv"), cartImg = new Image(), ballOn = {y:0};
    cartImg.src = "assets/art/seq/cart-sprite.jpg";
    let mode="cart", playing=false, t=0, tEnd=4, v0=0, a=5, raf=0;
    const v0i=$("#v0"), ai=$("#aa"), ti=$("#tt");
    function sync(){
      v0=+v0i.value; a=+ai.value; tEnd=+ti.value;
      $("#v0v").textContent=v0; $("#aav").textContent=a; $("#ttv").textContent=tEnd;
      if(mode==="fall"){ $("#eqLine").textContent = "v = g t    ،    Δy = ½ g t²    (g = 9.8 m/s² ، v₀ = 0)"; }
      else $("#eqLine").textContent = "v = v₀ + a t    ،    Δx = v₀ t + ½ a t²";
    }
    ["input","change"].forEach(ev => { v0i.addEventListener(ev,sync); ai.addEventListener(ev,sync); ti.addEventListener(ev,sync); });
    dock.querySelectorAll(".mode-tabs button, .instr .mode-tabs button");
    document.querySelectorAll(".mode-tabs button").forEach(b=>{
      b.onclick = () => {
        document.querySelectorAll(".mode-tabs button").forEach(x=>x.classList.toggle("on", x===b));
        mode=b.dataset.m;
        if(mode==="fall"){ v0i.value=0; ai.value=9.8; v0i.disabled=true; ai.disabled=true; }
        else { v0i.disabled=false; ai.disabled=false; if(+ai.value===9.8) ai.value=5; }
        sync(); t=0; playing=false; draw();
        $("#simNote").textContent = mode==="fall"
          ? "السقوط الحر: a = g = 9.8 m/s² من السكون. اضغطي تشغيل ولاحظي تزايد المسافات."
          : "حرّكي منزلق التسارع ثم اضغطي تشغيل. المؤشر يدلك على الزر.";
        requestAnimationFrame(()=>SCIApp.showPointer($("#run"),"down"));
      };
    });
    function stateAt(tt){
      const acc = mode==="fall"?G:a;
      const u = mode==="fall"?0:v0;
      return {v: u+acc*tt, s: u*tt + 0.5*acc*tt*tt, acc};
    }
    function draw(){
      const {ctx,w,h}=fit(cv);
      ctx.clearRect(0,0,w,h);
      const st = stateAt(t);
      $("#rv").textContent = "v = "+st.v.toFixed(1)+" m/s";
      $("#rx").textContent = (mode==="fall"?"Δy = ":"Δx = ")+st.s.toFixed(2)+" m";
      $("#rt").textContent = "t = "+t.toFixed(2)+" s";
      if(mode==="cart"){
        const y = h*0.78;
        const x0=w*0.06, x1=w*0.94;
        // Cover any background marks with a plain bench + clean coded ruler (English digits only).
        ctx.fillStyle="#2c3338";
        ctx.fillRect(0, y-40, w, h-(y-40));
        ctx.fillStyle="#8d7349";
        ctx.fillRect(x0-8, y+8, (x1-x0)+16, 22);
        ctx.fillStyle="#c5ccd4";
        ctx.fillRect(x0, y, x1-x0, 10);
        ctx.save();
        ctx.direction="ltr";
        ctx.textAlign="center";
        ctx.textBaseline="bottom";
        ctx.font="bold 18px Tajawal,sans-serif";
        const n=10;
        for(let i=0;i<=n;i++){
          const x=x0+(x1-x0)*i/n;
          const tall=i%2===0;
          ctx.fillStyle="#eef2f4";
          ctx.fillRect(x-1, y-(tall?20:11), 2, tall?20:11);
          if(tall){ ctx.fillStyle="#fff"; ctx.fillText(String(i), x, y-22); }
        }
        ctx.restore();
        const maxS = Math.max(Math.abs(stateAt(tEnd).s), 1);
        const xx = x0 + (x1-x0) * (st.s / maxS);
        ctx.fillStyle="#e8b434";
        ctx.strokeStyle="#1a2e34"; ctx.lineWidth=2;
        ctx.beginPath(); ctx.arc(xx, y-4, 9, 0, 6.28); ctx.fill(); ctx.stroke();
      } else {
        const y0=80, y1=h-80;
        const sMax = 0.5*G*tEnd*tEnd || 1;
        const y = y0 + (y1-y0) * Math.min(1, st.s/sMax);
        ctx.fillStyle="#f0c43a"; ctx.beginPath(); ctx.arc(w/2,y,18,0,6.28); ctx.fill();
        ctx.strokeStyle="rgba(240,196,58,.45)"; ctx.setLineDash([6,6]);
        for(let k=1;k<=5;k++){
          const tk=tEnd*k/5, sk=0.5*G*tk*tk, yy=y0+(y1-y0)*Math.min(1,sk/sMax);
          ctx.beginPath(); ctx.arc(w/2,yy,8,0,6.28); ctx.stroke();
        }
        ctx.setLineDash([]);
      }
    }
    let last=0;
    function loop(ts){
      if(!playing){ draw(); return; }
      if(!last) last=ts;
      const dt=Math.min(0.05,(ts-last)/1000); last=ts;
      t+=dt;
      if(t>=tEnd){ t=tEnd; playing=false; }
      draw();
      if(playing) raf=requestAnimationFrame(loop);
    }
    $("#run").onclick = () => { t=0; playing=true; last=0; cancelAnimationFrame(raf); raf=requestAnimationFrame(loop); SCIApp.hidePointer(); };
    $("#reset").onclick = () => { playing=false; t=0; draw(); requestAnimationFrame(()=>SCIApp.showPointer($("#run"),"down")); };
    // prevent page scroll on sliders
    dock.querySelectorAll("input[type=range]").forEach(el=>{
      el.addEventListener("touchmove", ev=>ev.stopPropagation(), {passive:true});
    });
    $("#stage").addEventListener("touchmove", ev=>ev.preventDefault(), {passive:false});
    sync(); draw();
    requestAnimationFrame(()=>SCIApp.showPointer($("#run"),"down"));
    addEventListener("resize", draw, {passive:true});
  }

  /* ===== Atom builder ===== */
  function atomSim(){
    shell("بناء الترتيب الإلكتروني", "اختاري عنصراً من الشريط، ثم راقبي امتلاء الأغلفة وفق أوفباو وباولي وهوند.");
    $("#simBg").src = "assets/art/lab-sunny.jpg";
    $("#simBg").style.opacity=".25";
    const stage=$("#stage");
    const tray = document.createElement("div");
    tray.className="atom-ui";
    tray.innerHTML = `<div class="el-tray" id="elTray">${SCI.elements.map(e=>`<button type="button" data-z="${e.z}">${e.sym}<small style="display:block;font-size:11px">${e.z}</small></button>`).join("")}</div>
      <div class="cfg-line" id="cfgLine">اختاري عنصراً</div>`;
    stage.appendChild(tray);
    $("#dock").innerHTML = `<p style="margin:0;font-weight:700" id="atomHint">مبدأ أوفباو: نملأ من الأخفض طاقة. باولي: إلكترونان في الفلك بغزلين متعاكسين. هوند: إفراد ثم ازدواج.</p>`;
    const cv=$("#cv");
    let cur = SCI.elements[8]; // Na
    const shellsCap = [2,8,8,18];
    function occupy(z){
      const occ=[0,0,0,0]; let left=z;
      for(let i=0;i<shellsCap.length && left>0;i++){ const n=Math.min(shellsCap[i], left); occ[i]=n; left-=n; }
      return occ;
    }
    function draw(){
      const {ctx,w,h}=fit(cv);
      ctx.clearRect(0,0,w,h);
      const cx=w/2, cy=h/2+10;
      ctx.fillStyle="#c2410c"; ctx.beginPath(); ctx.arc(cx,cy,22,0,6.28); ctx.fill();
      ctx.fillStyle="#fff"; ctx.font="bold 16px Tajawal,sans-serif"; ctx.textAlign="center";
      ctx.fillText(cur.sym,cx,cy+6);
      const occ=occupy(cur.z);
      occ.forEach((n,i)=>{
        const R=55+i*38;
        ctx.strokeStyle="rgba(255,255,255,.55)"; ctx.lineWidth=2;
        ctx.beginPath(); ctx.arc(cx,cy,R,0,6.28); ctx.stroke();
        for(let k=0;k<n;k++){
          const ang=-Math.PI/2 + (k/Math.max(n,1))*Math.PI*2;
          ctx.fillStyle=["#5eead4","#93c5fd","#f9a8d4","#fcd34d"][i];
          ctx.beginPath(); ctx.arc(cx+Math.cos(ang)*R, cy+Math.sin(ang)*R, 8,0,6.28); ctx.fill();
        }
      });
    }
    function pick(el){
      cur=el;
      $("#cfgLine").textContent = el.name+"  (Z = "+el.z+")   "+el.cfg;
      $("#simNote").textContent = "ترتيب "+el.name+" هو "+el.cfg+" — راقبي توزيع الإلكترونات على الأغلفة.";
      tray.querySelectorAll("button").forEach(b=>b.classList.toggle("on", +b.dataset.z===el.z));
      draw();
    }
    tray.querySelectorAll("button").forEach(b=>b.onclick=()=>pick(SCI.elements.find(e=>e.z===+b.dataset.z)));
    pick(cur);
    requestAnimationFrame(()=>SCIApp.showPointer(tray.querySelector("button.on")||tray.querySelector("button"), "below"));
    addEventListener("resize", draw, {passive:true});
  }

  /* ===== Bond sim ===== */
  function bondSim(){
    shell("تكوين الرابطة", "اختاري نوع الرابطة ثم اضغطي «كوّني الرابطة» لتشاهدي انتقال الإلكترون أو مشاركته.",
      `<div class="mode-tabs">
        <button type="button" class="on" data-m="ionic">أيونية: Na + Cl</button>
        <button type="button" data-m="h2">تساهمية: H₂</button>
        <button type="button" data-m="h2o">تساهمية: H₂O</button>
      </div>`);
    $("#simBg").src = "assets/art/bg-lab.jpg";
    $("#simBg").style.opacity=".35";
    $("#dock").innerHTML = `<button type="button" class="btn-go" id="run">كوّني الرابطة</button>
      <button type="button" class="btn ghost" id="reset">إعادة</button>
      <div class="eq ltr" id="eqLine" style="flex:1 0 100%;margin:0;font-size:20px;padding:8px">Na → Na⁺ + e⁻    ،    Cl + e⁻ → Cl⁻</div>`;
    const cv=$("#cv");
    let mode="ionic", phase=0, raf=0;
    document.querySelectorAll(".mode-tabs button").forEach(b=>b.onclick=()=>{
      document.querySelectorAll(".mode-tabs button").forEach(x=>x.classList.toggle("on",x===b));
      mode=b.dataset.m; phase=0;
      $("#eqLine").textContent = mode==="ionic" ? "Na → Na⁺ + e⁻    ،    Cl + e⁻ → Cl⁻"
        : mode==="h2" ? "H + H → H₂   (مشاركة زوج إلكتروني)"
        : "H–O–H    زاوية منحنية، رابطتان تساهميتان";
      $("#simNote").textContent = mode==="ionic"
        ? "اضغطي «كوّني الرابطة» لينتقل الإلكترون من الصوديوم إلى الكلور."
        : "اضغطي «كوّني الرابطة» لتشاهدي مشاركة الزوج الإلكتروني.";
      draw(); requestAnimationFrame(()=>SCIApp.showPointer($("#run"),"down"));
    });
    function ball(ctx,x,y,r,fill,label,sub){
      ctx.fillStyle=fill; ctx.beginPath(); ctx.arc(x,y,r,0,6.28); ctx.fill();
      ctx.fillStyle="#fff"; ctx.font="bold 22px Tajawal,sans-serif"; ctx.textAlign="center";
      ctx.fillText(label,x,y+8);
      if(sub){ ctx.font="bold 16px Tajawal,sans-serif"; ctx.fillText(sub,x,y+r+18); }
    }
    function draw(){
      const {ctx,w,h}=fit(cv);
      ctx.clearRect(0,0,w,h);
      const cy=h/2;
      if(mode==="ionic"){
        const left=w*0.32, right=w*0.68, mid=w*0.5;
        const transferred = phase>=1;
        ball(ctx,left,cy, transferred?48:58, transferred?"#3b82f6":"#94a3b8", "Na", transferred?"Na⁺":"");
        ball(ctx,right,cy, transferred?62:54, transferred?"#16a34a":"#84cc16", "Cl", transferred?"Cl⁻":"");
        const dots = transferred?0:1;
        ctx.fillStyle="#fde68a";
        if(!transferred){ ctx.beginPath(); ctx.arc(left+36,cy-20,7,0,6.28); ctx.fill(); }
        const cl = transferred?7:6;
        for(let i=0;i<cl;i++){
          const ang=i/cl*6.28; ctx.beginPath();
          ctx.arc(right+Math.cos(ang)* (transferred?72:64), cy+Math.sin(ang)*(transferred?72:64), 6,0,6.28); ctx.fill();
        }
        if(phase>0 && phase<1){
          const x=left+(right-left)*phase, y=cy-30-Math.sin(phase*Math.PI)*40;
          ctx.beginPath(); ctx.arc(x,y,8,0,6.28); ctx.fill();
        }
        if(transferred){
          ctx.strokeStyle="#e8b434"; ctx.lineWidth=4;
          ctx.beginPath(); ctx.moveTo(left+54,cy); ctx.lineTo(right-68,cy); ctx.stroke();
        }
      } else if(mode==="h2"){
        const share=phase>=1;
        const gap = share? 36: 90;
        ball(ctx,w/2-gap,cy,40,"#60a5fa","H","");
        ball(ctx,w/2+gap,cy,40,"#34d399","H","");
        ctx.fillStyle="#fde68a";
        if(share){
          ctx.beginPath(); ctx.arc(w/2,cy-10,8,0,6.28); ctx.fill();
          ctx.beginPath(); ctx.arc(w/2,cy+10,8,0,6.28); ctx.fill();
        } else {
          ctx.beginPath(); ctx.arc(w/2-gap+22,cy,7,0,6.28); ctx.fill();
          ctx.beginPath(); ctx.arc(w/2+gap-22,cy,7,0,6.28); ctx.fill();
        }
      } else {
        const share=phase>=1;
        ball(ctx,w/2,cy-20,50,"#ef4444","O","");
        const gx = share?70:110;
        ball(ctx,w/2-gx,cy+50,32,"#e5e7eb","H","");
        ball(ctx,w/2+gx,cy+50,32,"#e5e7eb","H","");
        if(share){
          ctx.strokeStyle="#fde68a"; ctx.lineWidth=8;
          ctx.beginPath(); ctx.moveTo(w/2-20,cy); ctx.lineTo(w/2-gx+20,cy+40); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(w/2+20,cy); ctx.lineTo(w/2+gx-20,cy+40); ctx.stroke();
        }
      }
    }
    $("#run").onclick = () => {
      SCIApp.hidePointer();
      if(phase>=1) return;
      const start=performance.now();
      function step(ts){
        phase=Math.min(1,(ts-start)/800);
        draw();
        if(phase<1) raf=requestAnimationFrame(step);
        else {
          $("#simNote").textContent = mode==="ionic"
            ? "تكوّنت الرابطة الأيونية: أيونا Na⁺ و Cl⁻ يتجاذبان في ملح الطعام."
            : "تكوّنت الرابطة التساهمية بمشاركة زوج إلكتروني.";
        }
      }
      raf=requestAnimationFrame(step);
    };
    $("#reset").onclick = ()=>{ phase=0; draw(); requestAnimationFrame(()=>SCIApp.showPointer($("#run"),"down")); };
    draw();
    requestAnimationFrame(()=>SCIApp.showPointer($("#run"),"down"));
    addEventListener("resize", draw, {passive:true});
  }

  /* ===== Labs ===== */
  function mountLab(id, extra){
    if(id==="fall") return labFall();
    if(id==="conduct") return labConduct(extra);
    return labAccel();
  }

  function labAccel(){
    shell("قياس تسارع عربة", "ضعي قيم v₀ و v و Δt كما في جدول الكتاب، ثم اضغطي احسبي. a = (v − v₀) / Δt.",
      `<a class="btn ghost" href="#book/47">صفحة النشاط</a>`);
    $("#simBg").src = "assets/art/seq/ticker-cart.jpg";
    $("#simBg").style.objectFit="contain";
    $("#simBg").style.background="#0f1c20";
    $("#dock").innerHTML = `
      <label>v₀ (m/s) <input id="u" type="range" min="0" max="10" step="0.1" value="0.4"><span id="uv">0.4</span></label>
      <label>v (m/s) <input id="v" type="range" min="0" max="15" step="0.1" value="1.6"><span id="vv">1.6</span></label>
      <label>Δt (s) <input id="t" type="range" min="0.1" max="5" step="0.1" value="0.8"><span id="tv">0.8</span></label>
      <button type="button" class="btn-go" id="run">احسبي التسارع</button>
      <div class="readout"><b id="out">a = ؟</b></div>
      <div class="eq ltr" style="flex:1 0 100%;margin:0;font-size:20px;padding:8px">a = (v − v₀) / Δt    ،    F = m a</div>`;
    const sync=()=>{ $("#uv").textContent=$("#u").value; $("#vv").textContent=$("#v").value; $("#tv").textContent=$("#t").value; };
    dockBind();
    function dockBind(){
      ["u","v","t"].forEach(id=>{ const el=$("#"+id); el.addEventListener("input",sync); });
      $("#run").onclick=()=>{
        const u=+$("#u").value, v=+$("#v").value, t=+$("#t").value;
        const a=(v-u)/t;
        $("#out").textContent = "a = "+a.toFixed(2)+" m/s²";
        $("#simNote").textContent = "أحسنتِ. كرّري القياس ثلاث مرات كما في جدول الكتاب واحسبي المتوسط الحسابي.";
        SCIApp.hidePointer();
      };
    }
    sync();
    requestAnimationFrame(()=>SCIApp.showPointer($("#run"),"down"));
  }

  function labFall(){
    shell("الريشة والعملة", "جرّبي أولاً في الهواء، ثم أفرغي الأنبوب واضغطي أسقطي. في الفراغ يصلان معاً.",
      `<a class="btn ghost" href="#book/66">صفحة النشاط</a>`);
    $("#simBg").src = "assets/art/bg-lab.jpg";
    $("#simBg").style.opacity=".3";
    $("#dock").innerHTML = `
      <div class="mode-tabs">
        <button type="button" class="on" data-vac="0">في الهواء</button>
        <button type="button" data-vac="1">أنبوب مفرَّغ</button>
      </div>
      <button type="button" class="btn-go" id="run">أسقطي</button>
      <button type="button" class="btn ghost" id="reset">إعادة</button>
      <div class="readout"><b id="out">النتيجة: —</b></div>`;
    const cv=$("#cv");
    let vac=false, t=0, playing=false, raf=0;
    document.querySelectorAll(".mode-tabs button").forEach(b=>b.onclick=()=>{
      document.querySelectorAll(".mode-tabs button").forEach(x=>x.classList.toggle("on",x===b));
      vac = b.dataset.vac==="1"; t=0; playing=false; draw();
      $("#simNote").textContent = vac
        ? "الأنبوب مفرَّغ من الهواء. اضغطي أسقطي: تصل الريشة والعملة معاً."
        : "في الهواء مقاومة الهواء تبطئ الريشة. اضغطي أسقطي.";
      requestAnimationFrame(()=>SCIApp.showPointer($("#run"),"down"));
    });
    function yOf(kind, tt){
      // coin always ~ free fall; feather slower in air
      const g = vac || kind==="coin" ? 9.8 : 2.2;
      return 0.5*g*tt*tt;
    }
    function draw(){
      const {ctx,w,h}=fit(cv);
      ctx.clearRect(0,0,w,h);
      // two tubes
      function tube(x, label){
        ctx.strokeStyle="#e8f0f0"; ctx.lineWidth=6;
        ctx.strokeRect(x-50, 40, 100, h-100);
        ctx.fillStyle="#fff"; ctx.font="bold 16px Tajawal,sans-serif"; ctx.textAlign="center";
        ctx.fillText(label, x, 28);
      }
      tube(w*0.35, vac?"مفرَّغ":"هواء");
      const sMax=0.5*9.8*1.6*1.6;
      const y0=60, span=h-180;
      const yc = y0 + span*Math.min(1, yOf("coin",t)/sMax);
      const yf = y0 + span*Math.min(1, yOf("feather",t)/sMax);
      // coin
      ctx.fillStyle="#c9a227"; ctx.beginPath(); ctx.arc(w*0.35, yc, 12,0,6.28); ctx.fill();
      // feather
      ctx.fillStyle="#d6d3d1"; ctx.fillRect(w*0.35-16, yf-6, 32, 10);
    }
    let last=0;
    function loop(ts){
      if(!playing){ draw(); return; }
      if(!last) last=ts;
      t += Math.min(0.05,(ts-last)/1000); last=ts;
      if(t>1.6){ t=1.6; playing=false;
        $("#out").textContent = vac ? "النتيجة: يصلان معاً" : "النتيجة: العملة تصل أولاً";
      }
      draw(); if(playing) raf=requestAnimationFrame(loop);
    }
    $("#run").onclick=()=>{ t=0; playing=true; last=0; cancelAnimationFrame(raf); raf=requestAnimationFrame(loop); SCIApp.hidePointer(); };
    $("#reset").onclick=()=>{ playing=false; t=0; $("#out").textContent="النتيجة: —"; draw(); };
    draw();
    requestAnimationFrame(()=>SCIApp.showPointer($("#run"),"down"));
    addEventListener("resize", draw, {passive:true});
  }

  function labConduct(extra){
    shell("التوصيل الكهربائي للمحاليل", "اختاري السائل ثم اضغطي اختبري. يضيء المصباح إذا وُجدت أيونات حرّة.",
      `<a class="btn ghost" href="#lessons/b13">درس الخواص</a>`);
    const cv=$("#cv");
    $("#dock").innerHTML = `
      <div class="mode-tabs">
        <button type="button" class="on" data-s="water">ماء مقطر</button>
        <button type="button" data-s="sugar">محلول سكر</button>
        <button type="button" data-s="salt">محلول NaCl</button>
      </div>
      <button type="button" class="btn-go" id="run">اختبري</button>
      <button type="button" class="btn ghost" id="reset">ارفع الأقطاب</button>
      <div class="readout"><b id="out">المصباح: مطفأ</b></div>`;
    let sol="water", testing=false;
    const light = {water:false, sugar:false, salt:true};
    const names = {water:"ماء مقطر", sugar:"محلول سكر (تساهمي)", salt:"محلول ملح أيوني"};
    document.querySelectorAll(".mode-tabs button").forEach(b=>b.onclick=()=>{
      document.querySelectorAll(".mode-tabs button").forEach(x=>x.classList.toggle("on",x===b));
      sol=b.dataset.s; testing=false; draw();
      $("#out").textContent="المصباح: مطفأ";
      $("#simNote").textContent="اخترتِ "+names[sol]+". اضغطي اختبري.";
      requestAnimationFrame(()=>SCIApp.showPointer($("#run"),"down"));
    });
    function draw(){
      const {ctx,w,h}=fit(cv);
      ctx.clearRect(0,0,w,h);
      const on = testing && light[sol];
      const bg = $("#simBg");
      bg.src = on ? "assets/art/lab-circuit-on.jpg" : "assets/art/lab-circuit-off.jpg";
      bg.style.opacity = "1";
      bg.style.objectFit = "cover";
      bg.style.background = "#0f1c20";
    }
    function showResult(){
      const on=testing && light[sol];
      draw();
      $("#out").textContent = on? "المصباح: مضيء — وُجدت أيونات حرّة":"المصباح: مطفأ — لا أيونات حرّة";
      if(testing){
        $("#simNote").textContent = on
          ? "محلول NaCl يتكوّن من أيونات متحرّكة فيوصل التيار. انظري كيف أضاء المصباح."
          : "الماء المقطر والسكر التساهمي لا يوفّران أيونات حرّة فلا يضيء المصباح.";
      }
    }
    $("#run").onclick=()=>{
      testing=true; SCIApp.hidePointer(); showResult();
    };
    $("#reset").onclick=()=>{ testing=false; $("#out").textContent="المصباح: مطفأ";
      $("#simNote").textContent="اختاري السائل ثم اضغطي اختبري. يضيء المصباح إذا وُجدت أيونات حرّة.";
      draw(); };
    const demo = (extra||"") || new URLSearchParams(location.search).get("demo") || "";
    const wantLit = demo==="lit" || (location.hash||"").indexOf("lit")>=0 || (location.search||"").indexOf("lit")>=0;
    if(wantLit){
      sol="salt"; testing=true;
      document.querySelectorAll(".mode-tabs button").forEach(x=>x.classList.toggle("on", x.dataset.s==="salt"));
      showResult(); SCIApp.hidePointer();
    } else {
      draw();
      requestAnimationFrame(()=>SCIApp.showPointer($("#run"),"down"));
    }
    addEventListener("resize", draw, {passive:true});
  }

  const api = { mount, mountLab };
  window.SCISims = api;
  return api;
})();
