/* المحاكاة: الحركة في بعد واحد، الترتيب الإلكتروني، تكوين الرابطة — أجسام مصوّرة فوق مشهد حقيقي */
const SCISims = (() => {
  const $ = s => document.querySelector(s);
  const G = 9.8, LAB = "assets/lab/";
  let token = 0; const rafs = new Set();
  function stop(){ token++; rafs.forEach(cancelAnimationFrame); rafs.clear(); }
  const SZ = () => window.SCI_SPRITES || {};

  function shell(note, tabs, bg){
    stop();
    SCIApp.renderNav("sim");
    $("#app").innerHTML = `
      <div class="sim-wrap">
        <div class="instr">
          <p id="simNote">${note}</p>
          <div class="actions" style="margin:0">${tabs||""}<a class="btn ghost" href="#sim">عودة</a></div>
        </div>
        <div class="sim-stage2" id="stage" style="background-image:url('${bg}')"><div class="lab-layer" id="layer"></div>
          <svg class="wires" id="simSvg" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true"></svg></div>
        <div class="sim-dock" id="dock"></div>
        ${SCIApp.pointerSVG()}
      </div>`;
    SCIApp.onLeave(stop);
    const st=$("#stage"); const setU=()=>st.style.setProperty("--u",(st.clientWidth/100)+"px"); setU();
    if(window.ResizeObserver){ const ro=new ResizeObserver(setU); ro.observe(st); SCIApp.onLeave(()=>ro.disconnect()); }
    return st;
  }
  /* صورة بمقياس: h بنسبة من ارتفاع المسرح، والعرض من أبعاد الصورة */
  function sprite(name, x, yBottom, hPct, cls, src){
    const wh = SZ()[name] || [100,100];
    const wp = hPct*(wh[0]/wh[1])*(9/16);
    const d = document.createElement("div");
    d.className = "lo" + (cls?" "+cls:"");
    d.innerHTML = `<img src="${src||LAB+name+".png"}" alt="" draggable="false">`;
    d.style.cssText = `width:${wp}%;height:${hPct}%;left:${x-wp/2}%;top:${yBottom-hPct}%`;
    d._w = wp; d._h = hPct;
    $("#layer").appendChild(d);
    d.at = (x2,y2)=>{ d.style.left=(x2-wp/2)+"%"; d.style.top=(y2-hPct)+"%"; };
    return d;
  }
  function loop(fn){ const my=token; let last=0; const f=ts=>{ if(my!==token) return; const dt=last?Math.min(0.05,(ts-last)/1000):0; last=ts; if(fn(dt)!==false){ const r=requestAnimationFrame(f); rafs.add(r);} }; const r=requestAnimationFrame(f); rafs.add(r); }

  function mount(id){
    if(id==="atom") return atomSim();
    if(id==="bond") return bondSim();
    return motionSim();
  }

  /* ===== الحركة في بعد واحد ===== */
  function motionSim(){
    const st = shell("اختر النمط، ثم حرّك المنزلقات واضغط «تشغيل» لتشاهد العربة على المضمار أو سقوط التفاحة.",
      `<div class="mode-tabs"><button type="button" class="on" data-m="cart">حركة أفقية</button><button type="button" data-m="fall">سقوط حر</button></div>`,
      "assets/lab/bench.jpg");
    const dock=$("#dock");
    dock.innerHTML = `
      <label>v₀ (m/s) <input id="v0" type="range" min="0" max="20" step="0.5" value="0"><span id="v0v">0</span></label>
      <label>a (m/s²) <input id="aa" type="range" min="-10" max="10" step="0.5" value="5"><span id="aav">5</span></label>
      <label>t النهائي (s) <input id="tt" type="range" min="1" max="12" step="0.5" value="4"><span id="ttv">4</span></label>
      <button type="button" class="btn-go" id="run">تشغيل</button>
      <button type="button" class="btn ghost" id="reset">إعادة</button>
      <div class="readout"><b id="rv">v = 0.0 m/s</b><b id="rx">Δx = 0.00 m</b><b id="rt">t = 0.00 s</b></div>
      <div class="eq ltr" id="eqLine">v = v₀ + a t    ،    Δx = v₀ t + ½ a t²</div>`;
    let mode="cart", playing=false, t=0, tEnd=4, v0=0, a=5;
    const v0i=$("#v0"), ai=$("#aa"), ti=$("#tt");
    let track, cart, ticks=[], apple, ghosts=[], ruler;
    function build(){
      $("#layer").innerHTML=""; ticks=[]; ghosts=[];
      if(mode==="cart"){
        st.style.backgroundImage="url('assets/lab/bench.jpg')";
        track = sprite("track", 50, 86, 12, "");
        cart = sprite("cart", 8, 75.6, 12.5, "");
        for(let i=0;i<=10;i++){ const s=document.createElement("span"); s.className="tick ltr"; s.style.left=(6+88*i/10)+"%"; s.style.top="88%"; $("#layer").appendChild(s); ticks.push(s); }
      } else {
        st.style.backgroundImage="url('assets/fall/sky.jpg')";
        ruler = sprite("ruler-1m-v", 30, 96, 92, "");
        apple = sprite("apple-f", 50, 12, 7, "", "assets/fall/apple.png");
        for(let k=1;k<=6;k++){ const g=sprite("apple-f", 50, 12, 7, "ghost-apple", "assets/fall/apple.png"); g.style.opacity=0; ghosts.push(g); }
        for(let i=0;i<=5;i++){ const s=document.createElement("span"); s.className="tick v ltr"; s.style.left="26%"; s.style.top=(12+80*i/5)+"%"; $("#layer").appendChild(s); ticks.push(s); }
      }
    }
    function sync(){
      v0=+v0i.value; a=+ai.value; tEnd=+ti.value;
      $("#v0v").textContent=v0; $("#aav").textContent=a; $("#ttv").textContent=tEnd;
      $("#eqLine").textContent = mode==="fall" ? "v = g t    ،    Δy = ½ g t²    (g = 9.8 m/s² ، v₀ = 0)" : "v = v₀ + a t    ،    Δx = v₀ t + ½ a t²";
      draw();
    }
    const stateAt = tt => { const acc=mode==="fall"?G:a, u=mode==="fall"?0:v0; return {v:u+acc*tt, s:u*tt+0.5*acc*tt*tt}; };
    function draw(){
      const s=stateAt(t);
      $("#rv").textContent="v = "+s.v.toFixed(1)+" m/s";
      $("#rx").textContent=(mode==="fall"?"Δy = ":"Δx = ")+s.s.toFixed(2)+" m";
      $("#rt").textContent="t = "+t.toFixed(2)+" s";
      // أقصى إزاحة خلال المدة (قد يرجع الجسم إذا كان التسارع سالباً)
      let mx=0.01, mn=0; for(let k=0;k<=40;k++){ const q=stateAt(tEnd*k/40).s; mx=Math.max(mx,q); mn=Math.min(mn,q); }
      if(mode==="cart"){
        const span=mx-mn||1;
        ticks.forEach((el,i)=>{ el.textContent = (mn+span*i/10).toFixed(span<10?1:0); });
        const x = 6 + 88*(s.s-mn)/span;
        cart.at(x, 75.6);
        const tl=$("#layer .scale-note"); if(!tl){ const n=document.createElement("span"); n.className="scale-note"; n.textContent="الأرقام على المضمار بالمتر (m)"; $("#layer").appendChild(n); }
      } else {
        const sMax = 0.5*G*tEnd*tEnd||1;
        ticks.forEach((el,i)=>{ el.textContent = (sMax*i/5).toFixed(sMax<10?1:0)+" m"; });
        const y = 12 + 80*Math.min(1,s.s/sMax);
        apple.at(50, y+3.5);
        ghosts.forEach((g,k)=>{ const tk=tEnd*(k+1)/6; if(tk<=t+1e-6){ g.style.opacity=.38; g.at(50, 12+80*(0.5*G*tk*tk/sMax)+3.5); } else g.style.opacity=0; });
      }
    }
    ["input","change"].forEach(ev=>[v0i,ai,ti].forEach(el=>el.addEventListener(ev,()=>{ t=0; playing=false; sync(); })));
    document.querySelectorAll(".mode-tabs button").forEach(b=>b.onclick=()=>{
      document.querySelectorAll(".mode-tabs button").forEach(x=>x.classList.toggle("on",x===b));
      mode=b.dataset.m; playing=false; t=0;
      if(mode==="fall"){ v0i.value=0; ai.value=9.8; v0i.disabled=true; ai.disabled=true; } else { v0i.disabled=false; ai.disabled=false; if(+ai.value===9.8) ai.value=5; }
      build(); sync();
      $("#simNote").textContent = mode==="fall" ? "السقوط الحر من السكون: a = g = 9.8 m/s². اضغط «تشغيل» ولاحظ أن المسافات بين صور التفاحة تزداد كل فترة زمنية متساوية." : "حرّك منزلق التسارع ثم اضغط «تشغيل». العربة تتحرك على المضمار.";
      requestAnimationFrame(()=>SCIApp.showPointer($("#run"),"down"));
    });
    $("#run").onclick=()=>{ t=0; playing=true; SCIApp.hidePointer(); stop(); token; loop(dt=>{ t+=dt; if(t>=tEnd){ t=tEnd; playing=false; } draw(); return playing; }); };
    $("#reset").onclick=()=>{ stop(); playing=false; t=0; draw(); requestAnimationFrame(()=>SCIApp.showPointer($("#run"),"down")); };
    build(); sync();
    requestAnimationFrame(()=>SCIApp.showPointer($("#run"),"down"));
  }

  /* ===== بناء الترتيب الإلكتروني ===== */
  function atomSim(){
    shell("اختر عنصراً من الشريط، وراقب امتلاء الأغلفة والأفلاك وفق مبدأ أوفباو وقاعدة باولي وقاعدة هوند.", "", "assets/art/lab-sunny.jpg");
    const st=$("#stage"); st.classList.add("dim");
    const tray=document.createElement("div"); tray.className="atom-ui";
    tray.innerHTML = `<div class="el-tray" id="elTray">${SCI.elements.map(e=>`<button type="button" data-z="${e.z}">${e.sym}<small>${e.z}</small></button>`).join("")}</div>`;
    st.appendChild(tray);
    $("#dock").innerHTML = `<div class="cfg-line ltr" id="cfgLine"></div><div class="orb-boxes ltr" id="orbs"></div>
      <p class="atom-hint">أوفباو: نملأ الأفلاك الأقل طاقة أولاً · باولي: إلكترونان فقط في الفلك بغزلين متعاكسين ↑↓ · هوند: نوزّع الإلكترونات فرادى ثم نزاوجها.</p>`;
    const SUB=[["1s",2],["2s",2],["2p",6],["3s",2],["3p",6],["4s",2]];
    let cur=SCI.elements.find(e=>e.sym==="Na")||SCI.elements[0];
    function fill(z){ let left=z; return SUB.map(([n,c])=>{ const k=Math.min(c,left); left-=k; return [n,c,k]; }); }
    function draw(){
      const layer=$("#layer"); layer.innerHTML="";
      const svg=$("#simSvg"); svg.innerHTML="";
      const shells=[0,0,0,0]; fill(cur.z).forEach(([n,c,k])=>{ shells[+n[0]-1]+=k; });
      const R=[13,21,29,37];               // نصف القطر بنسبة من ارتفاع المسرح
      const cx=50, cy=52;
      shells.forEach((n,i)=>{ if(!n) return;
        const c=document.createElementNS("http://www.w3.org/2000/svg","ellipse");
        c.setAttribute("cx",cx*16); c.setAttribute("cy",cy*9); c.setAttribute("rx",R[i]*9); c.setAttribute("ry",R[i]*9);
        c.setAttribute("class","orbit"); svg.appendChild(c);
      });
      const nuc=sprite("nucleus", cx, cy+7, 14, "nuc");
      const lab=document.createElement("b"); lab.className="nuc-lab ltr"; lab.textContent=cur.sym; nuc.appendChild(lab);
      shells.forEach((n,i)=>{
        if(!n) return;
        const ring=document.createElement("div"); ring.className="ering";
        ring.style.cssText=`left:${cx-R[i]*9/16}%;top:${cy-R[i]}%;width:${2*R[i]*9/16}%;height:${2*R[i]}%;animation-duration:${16+i*7}s`;
        layer.appendChild(ring);
        for(let k=0;k<n;k++){
          const ang=-Math.PI/2 + k/n*Math.PI*2;
          const e=document.createElement("img"); e.src=LAB+"sph-blue.png"; e.className="elec"; e.alt="";
          e.style.left=(50+50*Math.cos(ang))+"%"; e.style.top=(50+50*Math.sin(ang))+"%";
          ring.appendChild(e);
        }
      });
      $("#cfgLine").innerHTML = `<b>${cur.name}</b> (Z = ${cur.z}) : ${cur.cfg}`;
      $("#orbs").innerHTML = fill(cur.z).filter(([n,c,k])=>k>0 || n==="1s").map(([n,c,k])=>{
        const boxes=c/2, arr=[];
        for(let b=0;b<boxes;b++){ const up = k>b ? 1:0, dn = k>boxes+b ? 1:0; arr.push(`<span class="ob">${up?"↑":""}${dn?"↓":""}</span>`); }
        return `<div class="og"><div class="obx">${arr.join("")}</div><i>${n}</i></div>`;
      }).join("");
      $("#simNote").textContent = `ترتيب ${cur.name}: ${cur.cfg} — عدد إلكترونات التكافؤ ${shells.filter(Boolean).slice(-1)[0]}.`;
    }
    function pick(el){ cur=el; tray.querySelectorAll("button").forEach(b=>b.classList.toggle("on",+b.dataset.z===el.z)); draw(); }
    tray.querySelectorAll("button").forEach(b=>b.onclick=()=>pick(SCI.elements.find(e=>e.z===+b.dataset.z)));
    pick(cur);
    requestAnimationFrame(()=>SCIApp.showPointer(tray.querySelector("button"),"down"));
  }

  /* ===== تكوين الرابطة ===== */
  function bondSim(){
    shell("اختر نوع الرابطة ثم اضغط «كوّن الرابطة» لتشاهد انتقال الإلكترون أو مشاركة زوج الإلكترونات.",
      `<div class="mode-tabs"><button type="button" class="on" data-m="ionic">أيونية: Na + Cl</button><button type="button" data-m="h2">تساهمية: H₂</button><button type="button" data-m="h2o">تساهمية: H₂O</button></div>`,
      "assets/art/bg-lab.jpg");
    $("#stage").classList.add("dim");
    $("#dock").innerHTML = `<button type="button" class="btn-go" id="run">كوّن الرابطة</button><button type="button" class="btn ghost" id="reset">إعادة</button>
      <div class="eq ltr" id="eqLine">Na → Na⁺ + e⁻    ،    Cl + e⁻ → Cl⁻</div>`;
    let mode="ionic", busy=false;
    const atom=(img,x,y,h,label,sub)=>{ const d=sprite(img,x,y+h/2,h,"atom"); d.innerHTML+=`<b class="alab ltr">${label}</b>${sub?`<em class="asub ltr">${sub}</em>`:""}`; return d; };
    const elec=(x,y)=>{ const d=sprite("sph-gold",x,y+1.6,3.2,"e"); return d; };
    let S={};
    function build(){
      $("#layer").innerHTML=""; S={};
      if(mode==="ionic"){
        S.na=atom("sph-violet",33,50,26,"Na","11 p⁺ · 11 e⁻"); S.cl=atom("sph-green",67,50,24,"Cl","17 p⁺ · 17 e⁻");
        S.e=elec(33+7.5,36); S.e.classList.add("val");
        for(let i=0;i<7;i++){ const an=i/8*6.283+0.4; elec(67+Math.cos(an)*8.6, 50+Math.sin(an)*15.3); }
      } else if(mode==="h2"){
        S.a=atom("sph-white",36,50,18,"H"); S.b=atom("sph-white",64,50,18,"H");
        S.e1=elec(36+6,50); S.e2=elec(64-6,50);
      } else {
        S.o=atom("sph-red",50,42,22,"O"); S.h1=atom("sph-white",30,66,14,"H"); S.h2=atom("sph-white",70,66,14,"H");
        S.e1=elec(36,62); S.e2=elec(64,62);
      }
    }
    const mv=(d,x,y,ms)=>{ d.style.transition=`left ${ms}ms ease-in-out, top ${ms}ms ease-in-out`; d.at(x,y); };
    $("#run").onclick=()=>{
      if(busy) return; busy=true; SCIApp.hidePointer();
      if(mode==="ionic"){
        mv(S.e,67-8.2,50-5+1.6,1200);
        setTimeout(()=>{
          S.na.style.transition="all 700ms"; S.cl.style.transition="all 700ms";
          S.na.querySelector(".asub").textContent="Na⁺ · 10 e⁻"; S.cl.querySelector(".asub").textContent="Cl⁻ · 18 e⁻";
          S.na.querySelector(".alab").textContent="Na⁺"; S.cl.querySelector(".alab").textContent="Cl⁻";
          S.na.style.transform="scale(.72)"; S.cl.style.transform="scale(1.12)";
          $("#simNote").textContent="انتقل إلكترون التكافؤ من الصوديوم إلى الكلور: تكوّن أيون موجب Na⁺ وأيون سالب Cl⁻، والتجاذب بينهما رابطة أيونية (ملح الطعام NaCl).";
        },1250);
      } else if(mode==="h2"){
        mv(S.a,42,50+9,900); mv(S.b,58,50+9,900); mv(S.e1,50,47.5+1.6,900); mv(S.e2,50,52.5+1.6,900);
        setTimeout(()=>{ $("#simNote").textContent="تشاركت ذرتا الهيدروجين زوجاً من الإلكترونات فتكوّنت رابطة تساهمية أحادية H–H، وأصبح لكل ذرة ترتيب يشبه الهيليوم."; },950);
      } else {
        mv(S.h1,37,61+7,900); mv(S.h2,63,61+7,900); mv(S.e1,42.5,54+1.6,900); mv(S.e2,57.5,54+1.6,900);
        setTimeout(()=>{ $("#simNote").textContent="تشارك الأكسجين زوجاً من الإلكترونات مع كل ذرة هيدروجين: رابطتان تساهميتان، والجزيء منحنٍ بزاوية ≈ 104.5°."; },950);
      }
    };
    $("#reset").onclick=()=>{ busy=false; build(); requestAnimationFrame(()=>SCIApp.showPointer($("#run"),"down")); };
    document.querySelectorAll(".mode-tabs button").forEach(b=>b.onclick=()=>{
      document.querySelectorAll(".mode-tabs button").forEach(x=>x.classList.toggle("on",x===b));
      mode=b.dataset.m; busy=false; build();
      $("#eqLine").textContent = mode==="ionic" ? "Na → Na⁺ + e⁻    ،    Cl + e⁻ → Cl⁻" : mode==="h2" ? "H· + ·H → H : H  (H–H)" : "H–O–H    زاوية ≈ 104.5°";
      $("#simNote").textContent = mode==="ionic" ? "اضغط «كوّن الرابطة» لينتقل الإلكترون من الصوديوم إلى الكلور." : "اضغط «كوّن الرابطة» لتشاهد مشاركة زوج الإلكترونات.";
      requestAnimationFrame(()=>SCIApp.showPointer($("#run"),"down"));
    });
    build();
    requestAnimationFrame(()=>SCIApp.showPointer($("#run"),"down"));
  }

  /* المختبر انتقل إلى labs.js — نُبقي mountLab للتوافق */
  function mountLab(id){ if(window.SCILabs) return SCILabs.mount(id); }
  const api = { mount, mountLab, stop };
  window.SCISims = api;
  return api;
})();
