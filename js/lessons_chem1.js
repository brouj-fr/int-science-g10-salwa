/* الكيمياء — الوحدة الأولى: الإلكترونات في الذرات ودورية العناصر
   دروس سردية (scrollytelling) بأسلوب درس «السقوط الحُر».
   JS خالص، يعمل دون اتصال عبر file://. كل الأسماء داخل مساحة SCIChem1 / c1-. */
(function(){
  "use strict";
  const A = "assets/lessons/chem1/";
  const reduce = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  function shuffle(a){ const b=a.slice(); for(let i=b.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [b[i],b[j]]=[b[j],b[i]]; } return b; }
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

  /* ---------- الصيغ: أرقام علوية وسفلية، واتجاه LTR ---------- */
  // "1s2 2s2 2p6" → 1s² 2s² 2p⁶ داخل غلاف LTR
  function cfg(s){ return `<span class="c1-f" dir="ltr">${String(s).replace(/(\d)([spdf])(\d+)/g,'$1$2<sup>$3</sup>')}</span>`; }
  // نواة: Z(11,"Na") → ₁₁Na
  function Z(z,sym){ return `<span class="c1-f" dir="ltr"><sub>${z}</sub>${sym}</span>`; }
  const L = s=>`<span class="c1-f" dir="ltr">${s}</span>`;           // أي تعبير لاتيني/رياضي
  const ell = '<i class="c1-l">ℓ</i>';

  /* ---------- بيانات العناصر ---------- */
  const SYM = "H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og".split(" ");
  const NAME = ["","الهيدروجين","الهيليوم","الليثيوم","البيريليوم","البورون","الكربون","النيتروجين","الأكسجين","الفلور","النيون","الصوديوم","المغنيسيوم","الألومنيوم","السيليكون","الفوسفور","الكبريت","الكلور","الأرجون","البوتاسيوم","الكالسيوم","السكانديوم","التيتانيوم","الفاناديوم","الكروم","المنجنيز","الحديد","الكوبلت","النيكل","النحاس","الخارصين","الجاليوم","الجرمانيوم","الزرنيخ","السيلينيوم","البروم","الكريبتون"];
  const ORDER = ["1s","2s","2p","3s","3p","4s","3d","4p","5s","4d","5p","6s","4f","5d","6p","7s","5f","6d","7p"];
  const CAP = {s:2,p:6,d:10,f:14};
  const LV = {s:0,p:1,d:2,f:3};
  function fill(z){ const out=[]; let e=z; for(const sub of ORDER){ if(e<=0) break; const n=Math.min(e,CAP[sub[1]]); out.push([sub,n]); e-=n; } return out; }
  function cfgStr(z){ return fill(z).map(([s,n])=>s+n).join(" "); }
  function shells(z){ // حسب مستويات الطاقة الرئيسية (للأعداد الذرية ≤ 20 كما في الكتاب)
    if(z>20) return null; const r=[]; let e=z; const cap=[2,8,8,2];
    for(let i=0;i<4&&e>0;i++){ const n=Math.min(e,cap[i]); r.push(n); e-=n; } return r; }
  function pos(z){ // موقع العنصر في الجدول: {p,g} أو {f:6|7,c}
    if(z===1) return {p:1,g:1}; if(z===2) return {p:1,g:18};
    if(z<=4) return {p:2,g:z-2}; if(z<=10) return {p:2,g:z+8};
    if(z<=12) return {p:3,g:z-10}; if(z<=18) return {p:3,g:z};
    if(z<=36) return {p:4,g:z-18}; if(z<=54) return {p:5,g:z-36};
    if(z<=56) return {p:6,g:z-54}; if(z<=71) return {f:6,c:z-57+3}; if(z<=86) return {p:6,g:z-68};
    if(z<=88) return {p:7,g:z-86}; if(z<=103) return {f:7,c:z-89+3}; return {p:7,g:z-100};
  }
  const NONMET = new Set([1,2,6,7,8,9,10,15,16,17,18,34,35,36,53,54,86]);
  const METALLOID = new Set([5,14,32,33,51,52]);
  function cat(z){ if(z>=113) return "u"; return NONMET.has(z)?"n":METALLOID.has(z)?"m":"M"; }

  /* ---------- لبنات الصفحة ---------- */
  const UNIT = "الكيمياء — الإلكترونات في الذرات ودورية العناصر";
  function hero(o){
    return `<section class="hero c1-hero" id="c1Hero">
      <img class="bg" src="${A}${o.img}" alt="" style="object-position:${o.pos||"center"}">
      <div class="in">
        <a class="back" href="#lessons?u=chem1">‹ الدروس</a>
        <div class="kick">${o.kick}</div>
        <h1>${o.h1}</h1>
        <p class="sub">${o.sub}</p>
        <div class="hero-row">
          <div class="glass learn"><h3>ماذا ستتعلم؟</h3><ul>${o.learn.map(x=>`<li>${x}</li>`).join("")}</ul></div>
          <div class="chips">${o.chips.map(c=>`<div class="glass chip"><span class="num"><b data-count="${c.v}" data-dec="${c.d||0}">${c.v}</b>${c.u?`<em>${c.u}</em>`:""}</span><span class="l">${c.l}</span></div>`).join("")}</div>
        </div>
        <button class="cta" type="button" data-go="c1Start">${o.cta||"ابدأ الدرس ↓"}</button>
      </div>
    </section>`;
  }
  const co=(k,tag,html)=>`<div class="co co-${k} rv"><span class="tag">${tag}</span>${html}</div>`;
  function fig(src,cap,alt,extra){ return `<figure class="fig rv ${extra||""}"><img src="${A}${src}" alt="${esc(alt||cap||"")}" loading="lazy" decoding="async">${cap?`<figcaption>${cap}</figcaption>`:""}</figure>`; }
  // شكل من الكتاب مع خطوط إشارة رفيعة: notes = [{x,y,lx,ly,t}] بالنسبة المئوية
  function afig(src,cap,alt,notes,extra){
    const lines = notes.map(n=>`<line x1="${n.x}" y1="${n.y}" x2="${n.lx}" y2="${n.ly}"/>`).join("");
    const dots = notes.map(n=>`<i class="c1-dot" style="left:${n.x}%;top:${n.y}%"></i>`).join("");
    const labs = notes.map((n,i)=>`<span class="c1-lb${n.side?" "+n.side:""}" style="left:${n.lx}%;top:${n.ly}%"><b>${i+1}</b><em>${n.t}</em></span>`).join("");
    return `<figure class="fig c1-af rv ${extra||""}"><div class="c1-aw"><img src="${A}${src}" alt="${esc(alt||"")}" loading="lazy" decoding="async">
      <svg class="c1-al" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>${dots}${labs}</div>
      <ol class="c1-leg">${notes.map(n=>`<li>${n.t}</li>`).join("")}</ol>${cap?`<figcaption>${cap}</figcaption>`:""}</figure>`;
  }
  function table(head,rows,cls){ return `<div class="c1-tw rv"><table class="c1-t ${cls||""}"><thead><tr>${head.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`; }
  const sec=(cls,inner,id)=>`<section class="band ${cls}"${id?` id="${id}"`:""}><div class="in">${inner}</div></section>`;
  const head=(kick,h,lead)=>`<div class="kick">${kick}</div><h2 class="h2 rv">${h}</h2>${lead?`<p class="lead rv">${lead}</p>`:""}`;
  function qaBand(code,pdfA,pdfB,pA,pB){
    return sec("band-cream",`<div class="kick">أنت الكيميائي</div>
      <h2 class="h2 rv">تأكد من <span class="acc">فهمك</span></h2>
      <p class="lead rv">اضغط <b>+</b> لفتح السؤال، ثم اختر إجابتك لتتحقّق منها فوراً. الخيارات تُبعثر في كل مرة.</p>
      <div class="c1-qa" data-qa="${code}"></div>
      <p class="endnote">صفحات الدرس في الكتاب: <a href="#book/${pdfA}">ص ${pA}</a> ← <a href="#book/${pdfB}">ص ${pB}</a> · <a href="#lessons?u=chem1">العودة إلى دروس الكيمياء</a> · إعداد: أ. بروج م. شعيب</p>`);
  }
  const reveal=(btn,html)=>`<div class="c1-rev"><button type="button" class="c1-btn ghost" data-rev>${btn||"اكشف الحل"}</button><div class="ans">${html}</div></div>`;

  /* =====================================================================
     (1-1) علم الكيمياء — ص 89–91 (PDF 90–92)
     ===================================================================== */
  function L11(){
    return `${hero({img:"c11_hero.jpg", kick:"الدرس (1-1) · "+UNIT, h1:`علم <span class="acc">الكيمياء</span>`,
      sub:"لو امتلكت عدسة سحرية تكبّر الأشياء ملايين المرات، لاكتشفت عالماً خفياً مليئاً بالحركة… إنها الكيمياء.",
      learn:["مفهوم كلٍّ من: علم الكيمياء، المادة، الذرة","تكامل علم الكيمياء مع فروع العلوم الأخرى"],
      chips:[{v:3,l:"حالات للمادة: صلبة، سائلة، غازية"},{v:10,u:"mL",l:"من فوق أكسيد الهيدروجين في نشاط الدرس"}]})}

    ${sec("band-dark",`<div class="cols" id="c1Start">
      <div class="rv">
        <div class="kick">من الكتاب · ص 89</div>
        <h2 class="h2">لغة الكون <span class="acc">الخفيّة</span></h2>
        <p class="lead">لو امتلكت عدسة سحرية تكبّر الأشياء ملايين المرات، لاكتشفت عالماً خفياً مليئاً بالحركة؛ حيث تتحرك <mark>الجسيمات</mark> وتتحد لتكوّن كل ما نراه ونلمسه في حياتنا.</p>
        <p>قبل مئات السنين كان هناك علماء عُرفوا بـ<strong>الخيميائيين</strong>، اعتقدوا بإمكانية تحويل المعادن الرخيصة إلى ذهب، وسعوا لاكتشاف «إكسير» يمنح الخلود. ورغم أنهم لم يحققوا تلك الأحلام، فإن تجاربهم ومحاولاتهم قادت إلى شيء أعظم: ظهور علم جديد اسمه <strong>«علم الكيمياء»</strong>.</p>
        <p>ومن خلال تجاربهم على المواد وضع هؤلاء العلماء <mark>اللبنات الأولى</mark> لفهم طبيعة المادة والتغيّرات التي تطرأ عليها، فانطلقت مسيرة العلم نحو تفسير مكوّنات الكون.</p>
      </div>
      <div class="c1-journey rv" aria-label="من الخيمياء إلى الكيمياء">
        <div class="c1-jstep"><b>1</b><span><strong>الخيمياء</strong><br>ممارسات بدائية وأحلام بتحويل المعادن</span></div>
        <div class="c1-jarrow" aria-hidden="true">↓</div>
        <div class="c1-jstep"><b>2</b><span><strong>التجربة</strong><br>ملاحظة المواد وتغيّراتها وتسجيلها</span></div>
        <div class="c1-jarrow" aria-hidden="true">↓</div>
        <div class="c1-jstep on"><b>3</b><span><strong>علم الكيمياء</strong><br>علم تجريبي بأسس واضحة ومنهجية دقيقة</span></div>
      </div>
    </div>`)}

    ${sec("band-cream",`${head("نشاط · ص 90",`رغوة تكشف <span class="acc">التغيّر الكيميائي</span>`,"باستخدام الأدوات الموضحة في الصورة نفّذ الخطوات التالية، أو اضغط «شغّل النشاط» لتتابعها خطوة بخطوة.")}
      <div class="cols c1-actcols">
        ${fig("c11_activity.jpg","أدوات النشاط: قفازات، ماء مقطر، خميرة، مخبار مدرج 50 mL، فوق أكسيد الهيدروجين، سائل غسيل الصحون، ملوّن طعام.","أدوات نشاط فوق أكسيد الهيدروجين والخميرة","c1-tallfig")}
        <div class="rv">
          <ol class="c1-steps" id="c11Steps">
            <li><b>1</b><span>اسكب <span class="c1-f" dir="ltr"><span class="c1-cnt" data-count="10">10</span> mL</span> من فوق أكسيد الهيدروجين ${L("H<sub>2</sub>O<sub>2</sub>")} في مخبار مدرج سعته ${L("50 mL")}.</span></li>
            <li><b>2</b><span>أضف ${L("10 mL")} من سائل غسيل الصحون، ثم ضع 10 قطرات من ملوّن الطعام على جدار المخبار.</span></li>
            <li><b>3</b><span>حرّك المخبار حركة دائرية لضمان امتزاج الخليط، واحرص على <strong>عدم الرج بقوة</strong>.</span></li>
            <li><b>4</b><span>حضّر محلولاً مركّزاً من الخميرة بإضافة ${L("10 g")} من الخميرة إلى ${L("10 mL")} من الماء.</span></li>
            <li><b>5</b><span>أضف ${L("10 mL")} من محلول الخميرة المركّز المحضّر حديثاً <strong>دفعة واحدة</strong>، وراقب ماذا يحدث، وسجّل مشاهدتك.</span></li>
          </ol>
          <div class="c1-ctl"><button type="button" class="play" id="c11Play">شغّل النشاط</button><span class="c1-hint">ارتدِ القفازات أثناء النشاط.</span></div>
          <div class="co co-ex c1-obs" id="c11Obs"><span class="tag">المشاهدة</span>
            <p>تتكوّن <mark>رغوة كثيفة</mark> وينطلق غاز بسرعة؛ مما يدل على حدوث <strong>تغيّر كيميائي</strong> يمكن ملاحظته بالعين.</p>
            <p class="c1-small"><span class="tagpill">إثراء</span> تُسرّع الخميرة تفكك فوق أكسيد الهيدروجين إلى ماء وغاز الأكسجين، فيحبس سائل الصحون الغاز في فقاعات: ${L("2H<sub>2</sub>O<sub>2</sub> → 2H<sub>2</sub>O + O<sub>2</sub>")}</p>
          </div>
        </div>
      </div>
      <p class="rv">يوضح هذا النشاط كيف يدرس علم الكيمياء <mark>التغيّرات التي تطرأ على المادة</mark> والتفاعلات المصاحبة لها. ومن خلال مثل هذه التجارب استطاع العلماء فهم طبيعة المواد وتفسير الظواهر المحيطة بنا؛ لذلك يُعدّ علم الكيمياء من العلوم المهمة في حياتنا اليومية.</p>`)}

    ${sec("band-cream c1-alt",`${head("من الكتاب · ص 91",`العلم <span class="acc">المركزي</span>`,"مع تطور المفاهيم العلمية وتزايد دقتها، تحوّل علم الكيمياء من ممارسات بدائية إلى علم تجريبي يقوم على أسس واضحة ومنهجية دقيقة، تمكّننا من فهم المادة وإنتاج مواد نافعة وتحسين جودة الحياة في الطب والصناعة والبيئة وغيرها.")}
      <div class="cols">
        <div>
          ${co("def","تعريف",`<p><strong>علم الكيمياء:</strong> العلم الذي يدرس <mark>تركيب المادة وخواصها</mark> والتغيّرات التي تطرأ عليها، والطاقة المصاحبة لهذه التغيّرات.</p>`)}
          ${co("imp","علّل",`<p>يوصف علم الكيمياء بأنه <strong>«العلم المركزي»</strong>.</p><p>لما له من <mark>دور محوري</mark> في الربط بين فروع العلوم الطبيعية مثل الفيزياء والأحياء والجيولوجيا.</p>`)}
        </div>
        <div class="c1-hub rv" aria-label="الكيمياء في مركز العلوم">
          <span class="c1-hn" style="--a:0">الفيزياء</span><span class="c1-hn" style="--a:1">الأحياء</span><span class="c1-hn" style="--a:2">الجيولوجيا</span>
          <span class="c1-hn" style="--a:3">الطب</span><span class="c1-hn" style="--a:4">الصناعة</span><span class="c1-hn" style="--a:5">البيئة</span>
          <span class="c1-hc">الكيمياء</span>
        </div>
      </div>
      <p class="rv">إن فهم تركيب المادة وخصائصها والتغيّرات التي تطرأ عليها هو الأساس الذي تقوم عليه <strong>النهضة الصناعية</strong> وتطوراتها المتسارعة. ومن هنا لا بدّ لنا من سؤال: <mark>ما هي المادة؟</mark></p>`)}

    ${sec("band-dark",`${head("من الكتاب · ص 91",`كل ما له كتلة <span class="acc">ويشغل حيّزاً</span>`)}
      <div class="cols">
        <div>
          ${co("def","تعريف",`<p><strong>المادة:</strong> كل ما له <mark>كتلة</mark> ويشغل <mark>حيّزاً من الفراغ</mark>.</p>`)}
          <p class="rv">فالكتاب الذي بين يديك مادة، والهواء الذي تتنفّسه مادة، وزميلك الذي يجلس بجانبك مكوّن من عدة مواد. وتشمل المادة جميع الأشياء المحيطة بنا سواء كانت <strong>صلبة</strong> أو <strong>سائلة</strong> أو <strong>غازية</strong>، وتتميّز بخصائص <strong>فيزيائية</strong> و<strong>كيميائية</strong> تميّزها عن غيرها من المواد.</p>
          ${co("def","تعريف",`<p>تتكوّن المادة في جوهرها من جسيم متناهٍ في الصغر يسمى <strong>الذرة</strong>: وهي <mark>الجزء الأصغر من العنصر</mark> ويحتفظ بخواص ذلك العنصر.</p>`)}
        </div>
        <div class="rv">
          <div class="c1-panel">
            <h3>مادة أم ليست مادة؟</h3>
            <p class="c1-small">اضغط ✓ إذا كان الشيء مادة، و✗ إذا لم يكن.</p>
            <div class="c1-inline" data-inline="c11sort"></div>
          </div>
        </div>
      </div>`)}

    ${qaBand("c11",90,92,89,91)}`;
  }

  /* =====================================================================
     (1-2) تطور النماذج الذرية — ص 92–97 (PDF 93–98)
     ===================================================================== */
  const MODELS = [
    {img:"c12_m_dalton.jpg", n:"دالتون", y:"1803", t:"الذرة كرة مصمتة صغيرة جداً لا تتجزأ."},
    {img:"c12_m_thomson.jpg", n:"طومسون", y:"1904", t:"كرة موجبة الشحنة تنتشر فيها الإلكترونات السالبة."},
    {img:"c12_m_rutherford.jpg", n:"رذرفورد", y:"1911", t:"نواة صغيرة موجبة في المركز تدور حولها الإلكترونات، ومعظم الذرة فراغ."},
    {img:"c12_m_bohr.jpg", n:"بور", y:"1913", t:"الإلكترون يدور حول النواة في مستويات طاقة محددة.", book:1},
    {img:"c12_m_quantum.jpg", n:"الميكانيكي الموجي", y:"1926", t:"سحابة إلكترونية وأفلاك ذرية يزداد فيها احتمال وجود الإلكترون.", book:1}
  ];
  const BOHR_NOTES = [
    {x:47.5,y:52,lx:97,ly:86,t:"النواة: موجبة الشحنة",side:"l"},
    {x:59,y:51,lx:3,ly:66,t:"مستوى طاقة رئيسي n = 1",side:"r"},
    {x:47,y:12.5,lx:3,ly:8,t:"إلكترون: سالب الشحنة",side:"r"},
    {x:66,y:36,lx:97,ly:96,t:"تزداد الطاقة بالابتعاد عن النواة",side:"l"}
  ];
  function L12(){
    return `${hero({img:"c12_models.jpg", pos:"center 60%", kick:"الدرس (1-2) · "+UNIT, h1:`تطور <span class="acc">النماذج الذرية</span>`,
      sub:"منذ أن خلق الله الإنسان في هذا الكون لم يتوقف عقله عن التساؤل: كيف تتكوّن الأشياء؟ ولماذا تختلف خصائصها؟",
      learn:["التطور التاريخي لنموذج الذرة (نموذج بور)","النموذج الميكانيكي الموجي"],
      chips:[{v:1913,l:"عام نموذج بور لذرة الهيدروجين"},{v:5,l:"فروض لنظرية بور"}]})}

    ${sec("band-dark",`<div id="c1Start"></div>${head("رحلة علمية مدهشة · ص 92",`نماذج <span class="acc">متعاقبة</span> للذرة`,"قادت الأسئلة البسيطة العلماء في رحلة استمرت عقوداً، كانت من محطاتها نماذج ذرية متعاقبة. طوّر العلماء نموذج الذرة عبر التاريخ (ديموقريطس، أرسطو، دالتون، طومسون، رذرفورد، بور، شرودنغر)، ومن نتائج تجاربهم وُضع تصوّر للذرة وشكلها ومكوّناتها.")}
      <div class="hrow-wrap rv">
        <div class="hrow" id="c12Row">${MODELS.map(m=>`<article class="hcard c1-mcard"><img src="${A}${m.img}" alt="نموذج ${m.n}" loading="lazy"><div class="b">
          <h3>نموذج <span class="acc">${m.n}</span>${m.book?"":`<span class="tagpill">إثراء</span>`}</h3><div class="c1-year">${m.y}</div><p>${m.t}</p></div></article>`).join("")}</div>
        <div class="hnav"><button type="button" data-row="c12Row" data-dir="1" aria-label="السابق">›</button><span class="hint">5 نماذج</span><button type="button" data-row="c12Row" data-dir="-1" aria-label="التالي">‹</button></div>
      </div>
      ${co("note","فكّر",`<p>برأيك، لماذا لم يكتفِ العلماء بنموذج واحد للذرة؟</p>${reveal("اكشف الإجابة",`<p>لأن كل نموذج فسّر بعض الظواهر وعجز عن تفسير غيرها، فكانت نتائج التجارب الجديدة تفرض تعديله أو استبداله بنموذج أدق.</p>`)}`)}`)}

    ${sec("band-cream",`${head("نشاط · ص 93",`كوّن <span class="acc">نموذجاً للذرة</span>`,"لديك ثلاث كرات كُتب عليها (بروتون، نيوترون، إلكترون)، وثلاث بطاقات للشحنة (+، −، ±)، وبطاقة لنموذج الذرة موضّح فيها موقع النواة ومستويات الطاقة. ألصق بطاقة الشحنة المناسبة على كل كرة، ثم ضعها في مكانها.")}
      <div class="cols">
        <div class="rv"><div class="c1-panel light"><h3>طابق الجسيم بشحنته ومكانه</h3><div class="c1-inline" data-inline="c12act"></div></div></div>
        <div>${fig("c12_activity.jpg","أدوات النشاط: كرات الجسيمات وبطاقات الشحنة وبطاقة نموذج الذرة.","أدوات نشاط تكوين نموذج للذرة")}
          ${co("imp","ماذا تعلمت؟",`<p>تتكوّن الذرة من <mark>نواة</mark> تحتوي على نوعين من الجسيمات الأساسية هما: <strong>البروتونات</strong> (موجبة الشحنة) و<strong>النيوترونات</strong> (متعادلة الشحنة)، وحول النواة تدور <strong>الإلكترونات</strong> (سالبة الشحنة).</p>`)}</div>
      </div>
      <p class="rv">ستقتصر دراستنا في هذا الفصل على بعض النماذج الذرية وهي: <mark>نموذج بور لذرة الهيدروجين</mark>، و<mark>النموذج الميكانيكي الموجي</mark> للذرة.</p>`)}

    <section class="c1-track" id="c12Track" style="--steps:7">
      <div class="c1-stage">
        <div class="c1-sfig">
          <div class="c1-layer on" data-l="0">${afig("c12_bohr_levels.jpg","شكل (2): مستويات الطاقة في نموذج بور.","مستويات الطاقة حول النواة في نموذج بور",BOHR_NOTES,"c1-nofade")}</div>
          <div class="c1-layer" data-l="1">${fig("c12_stairs.jpg","شكل (3): يصعد الإلكترون إلى مستوى أعلى عندما يكتسب طاقة، كما نصعد الدرج.","الإلكترون ينتقل بين المستويات كالدرج","c1-nofade")}</div>
          <div class="c1-layer" data-l="2">${fig("c12_excited.jpg","شكل (4): الذرة في حالة الاستقرار وفي حالة الإثارة.","الذرة المستقرة والذرة المثارة","c1-nofade")}</div>
        </div>
        <div class="c1-scards">
          <div class="c1-shead"><span class="kick">نموذج بور لذرة الهيدروجين · ص 94</span>
            <div class="c1-sctl"><button type="button" class="play" data-play="c12Track">شغّل</button><span class="c1-dots" data-dots></span></div></div>
          <div class="c1-scard" data-l="0" data-n="-1"><h3>بور <span class="acc">1913</span></h3><p>اختار بور أبسط الذرات وهي <mark>ذرة الهيدروجين</mark> للتغلب على الاعتراضات التي وُجّهت لنموذج رذرفورد، واستعان بنتائج أبحاث <strong>طيف الانبعاث الذري</strong> لتفسير كيفية دوران الإلكترون حول النواة دون أن يفقد طاقة.</p></div>
          <div class="c1-scard" data-l="0" data-n="1"><h3>الفرض <span class="acc">1</span></h3><p>تدور الإلكترونات حول نواة الذرة في <mark>مستويات طاقة معيّنة</mark> دون أن تكتسب أو تفقد طاقة (لها طاقة ثابتة)، ويُطلق على هذه المستويات اسم <strong>مستويات الطاقة الرئيسية</strong>.</p></div>
          <div class="c1-scard" data-l="0" data-n="0"><h3>الفرض <span class="acc">2</span></h3><p>يوجد في مركز الذرة <mark>نواة موجبة الشحنة</mark>.</p></div>
          <div class="c1-scard" data-l="0" data-n="2"><h3>الفرض <span class="acc">3</span></h3><p>عدد الشحنات السالبة (الإلكترونات) التي تدور حول النواة <mark>يساوي</mark> عدد الشحنات الموجبة (البروتونات) داخل النواة؛ لذلك <strong>الذرة متعادلة كهربائياً</strong>.</p></div>
          <div class="c1-scard" data-l="0" data-n="3"><h3>الفرض <span class="acc">4</span></h3><p>يُعبَّر عن كل مستوى طاقة رئيسي بعدد صحيح ويُرمز له بالرمز ${L("n")}، وتتوقف طاقة المستوى على قربه أو بُعده عن النواة؛ إذ <mark>تزداد طاقة المستوى بزيادة بُعده عن النواة</mark>.</p></div>
          <div class="c1-scard" data-l="1" data-n="-1"><h3>الفرض <span class="acc">5</span></h3><p>إذا <strong>اكتسب (امتص)</strong> الإلكترون طاقة معيّنة فإنه ينتقل إلى المستوى الأعلى منه في الطاقة، أي من حالته المستقرة إلى <mark>الحالة المثارة</mark> غير المستقرة، ويعود إلى حالته المستقرة عندما تنطلق منه الطاقة التي اكتسبها.</p></div>
          <div class="c1-scard" data-l="2" data-n="-1"><h3>مستقرة أم <span class="acc">مثارة</span>؟</h3><p>عند امتصاص الطاقة يقفز الإلكترون إلى مستوى أبعد (حالة الإثارة)، وعند انبعاث الطاقة يعود إلى مستواه الأقرب (حالة الاستقرار).</p></div>
        </div>
      </div>
    </section>

    ${sec("band-cream",`${head("من الكتاب · ص 95",`الذرة <span class="acc">المستقرة</span> والذرة <span class="acc">المثارة</span>`)}
      ${table(["وجه المقارنة","الذرة المستقرة","الذرة المثارة"],[["التعريف","الذرة عندما تكون طاقة إلكتروناتها <mark>أقل ما يمكن</mark>، بحيث تترتّب إلكتروناتها في مستويات الطاقة وفق الترتيب الإلكتروني الأكثر استقراراً.","الذرة التي <mark>اكتسبت (امتصت)</mark> كمية معيّنة من الطاقة مما أدى إلى انتقال إلكترون أو أكثر من مستوى طاقة أقل إلى مستوى طاقة أعلى."]],"c1-cmp")}
      <p class="c1-cap rv">جدول (1): الفرق بين الذرة المستقرة والذرة المثارة.</p>
      ${co("imp","قصور نموذج بور",`<p>طُبّق نموذج بور على ذرة الهيدروجين وهي أبسط الذرات، إلا أنه <mark>فشل في تفسير</mark> بعض الظواهر مثل طيف الانبعاث الذري للذرات التي تحتوي على عدد أكبر من الإلكترونات.</p>`)}`)}

    ${sec("band-dark",`${head("من الكتاب · ص 96",`النموذج <span class="acc">الميكانيكي الموجي</span>`,"دفعت أوجه القصور في نموذج بور العلماءَ إلى إجراء تعديلات عليه. وبناءً على أفكار بلانك وأينشتاين ودي برولي وهايزنبرج، أسهم العالم النمساوي <strong>شرودنغر</strong> في:")}
      <div class="cols">
        <div>
          <ul class="c1-list rv">
            <li>تأسيس <mark>النظرية الميكانيكية</mark> للذرة.</li>
            <li>وضع <mark>المعادلة الموجية</mark> التي تُطبَّق على حركة الإلكترون في الذرة، ويمكن عن طريقها تحديد:
              <ul><li>السعة القصوى للإلكترونات في كل مستوى طاقة رئيسي.</li><li>مناطق الفراغ حول النواة التي يزداد فيها احتمال وجود الإلكترونات في كل مستوى طاقة رئيسي.</li></ul></li>
          </ul>
          <p class="rv">غيّرت المعادلة الموجية مفهومنا لحركة الإلكترونات: فبعد أن كنا نعرف أنها تدور في مستويات طاقة محددة، أصبح لدينا مفهومان جديدان مترابطان لوصف مناطق احتمال وجود الإلكترونات:</p>
          <div class="c1-ab">
            ${co("def","A · السحابة الإلكترونية",`<p class="c1-en">Electron Cloud</p><p>مناطق الفراغ المحيط بالنواة، والتي يُحتمل وجود الإلكترون فيها في <mark>كل الاتجاهات</mark>.</p>`)}
            ${co("def","B · الأفلاك الذرية",`<p class="c1-en">Atomic Orbitals</p><p>مناطق داخل السحابة الإلكترونية، <mark>يزداد احتمال</mark> وجود الإلكترون فيها.</p>`)}
          </div>
        </div>
        ${afig("c12_cloud.jpg","شكل (5): السحابة الإلكترونية (A) والأفلاك الذرية (B).","السحابة الإلكترونية والأفلاك الذرية حول النواة",[
          {x:50,y:44,lx:3,ly:6,t:"النواة",side:"r"},
          {x:88,y:52,lx:72,ly:95,t:"A: سحابة في كل الاتجاهات",side:"r"},
          {x:30,y:66,lx:3,ly:95,t:"B: فلك يزداد فيه الاحتمال",side:"r"}],"c1-mfig")}
      </div>`)}

    ${qaBand("c12",93,98,92,97)}`;
  }

  /* =====================================================================
     (1-3) أعداد الكَم — ص 98–103 (PDF 99–104)
     ===================================================================== */
  const LEVELS = ["K","L","M","N","O","P","Q"];
  function L13(){
    return `${hero({img:"c13_school.jpg", pos:"center 70%", kick:"الدرس (1-3) · "+UNIT, h1:`أعداد <span class="acc">الكَم</span>`,
      sub:"لو طُلب منك أن تصف موقعك بالتحديد… هل يكفي أن تقول: «أنا في المدرسة»؟ أين توجد الإلكترونات في ذرة ما؟",
      learn:["أعداد الكم (عدد الكم الرئيسي، عدد الكم الزاوي)","المقارنة بين أعداد الكم من حيث التعريف","استنتاج قيم أعداد الكم"],
      chips:[{v:4,l:"أعداد كم تصف حالة الإلكترون"},{v:7,l:"مستويات طاقة رئيسية معروفة حتى الآن"}]})}

    <section class="band band-imm" id="c1Start"><img class="bg" src="${A}c13_school.jpg" alt="" loading="lazy"><div class="in">
      ${head("فكرة الدرس · ص 98",`عنوانك في المدرسة… <span class="acc">وعنوان الإلكترون</span>`,"بالطبع لن يكون الوصف «في المدرسة» دقيقاً. ستقول: في المدرسة، في الطابق الثاني، في الصف العاشر، في المقعد الثالث… وكلما أردت تحديد الموقع بدقة احتجت إلى معلومات أكثر.")}
      <div class="c1-addr rv" id="c13Addr">
        <div class="c1-arow"><span class="c1-ak">المدرسة</span><i aria-hidden="true">←</i><span class="c1-av"><b>الذرة</b><em>المكان العام</em></span></div>
        <div class="c1-arow"><span class="c1-ak">الطابق الثاني</span><i aria-hidden="true">←</i><span class="c1-av"><b>مستوى الطاقة الرئيسي</b><em>يحدّده عدد الكم الرئيسي ${L("n")}</em></span></div>
        <div class="c1-arow"><span class="c1-ak">الصف العاشر</span><i aria-hidden="true">←</i><span class="c1-av"><b>تحت مستوى الطاقة</b><em>يحدّده عدد الكم الزاوي ${ell}: ${L("s, p, d, f")}</em></span></div>
        <div class="c1-arow"><span class="c1-ak">المقعد الثالث</span><i aria-hidden="true">←</i><span class="c1-av"><b>الفلك الذري</b><em>منطقة يزداد فيها احتمال وجود الإلكترون</em></span></div>
      </div>
      <div class="c1-ctl"><button type="button" class="play" id="c13AddrPlay">شغّل</button><span class="c1-hint light">من العام إلى الدقيق: كل معلومة تضيّق مكان البحث.</span></div>
      ${co("act","نشاط",`<p>ضع القلم على الطاولة، واكتب <strong>خمس جمل</strong> توضّح (تصف) مكان القلم لشخص من خارج المدرسة، في كل جملة وصف واحد. ماذا تعلمت من هذا النشاط؟</p>${reveal("اكشف الاستنتاج",`<p>كلما أضفنا وصفاً جديداً صار تحديد المكان <mark>أدق</mark>؛ وكذلك يحتاج وصف الإلكترون إلى أكثر من رقم واحد.</p>`)}`)}
    </div></section>

    ${sec("band-cream",`${head("من الكتاب · ص 99",`أربعة أعداد <span class="acc">تصف الإلكترون</span>`,"تكمن المشكلة في أن الإلكترون أصغر من أن يُرى، وأسرع من أن نحدّد مكانه. فكيف استطاع العلماء وصف مكانه؟")}
      ${co("def","تعريف",`<p><strong>حالة الإلكترون:</strong> هي الوصف الكامل لوضع الإلكترون داخل الذرة من حيث <mark>الطاقة والموقع والاتجاه</mark>، ويتم تحديدها باستخدام <strong>أعداد الكم</strong>.</p>`)}
      <p class="rv">تُستخدم لوصف حالة الإلكترون في أي ذرة أعداد تُعرف بـ<strong>أعداد الكَم</strong>، وهي أربعة:</p>
      <div class="c1-qn rv">
        <div class="c1-qc on"><span class="c1-qs">${L("n")}</span><b>الرئيسي</b><p>بُعد الإلكترون عن النواة وطاقته</p><span class="c1-badge">ندرسه</span></div>
        <div class="c1-qc on"><span class="c1-qs">${L("ℓ")}</span><b>الزاوي</b><p>شكل الفلك الذي يوجد به الإلكترون</p><span class="c1-badge">ندرسه</span></div>
        <div class="c1-qc"><span class="c1-qs">${L("m<sub>ℓ</sub>")}</span><b>المغناطيسي</b><p>اتجاه الفلك الذري بالنسبة للنواة</p><span class="c1-badge g">للاطلاع</span></div>
        <div class="c1-qc"><span class="c1-qs">${L("m<sub>s</sub>")}</span><b>المغزلي</b><p>حركة الدوران المغزلية الذاتية للإلكترون</p><span class="c1-badge g">للاطلاع</span></div>
      </div>
      <p class="rv">وسوف نقتصر على دراسة <mark>عدد الكم الرئيسي</mark> و<mark>عدد الكم الزاوي</mark>.</p>`)}

    ${sec("band-cream c1-alt",`${head("1 · ص 99",`عدد الكم <span class="acc">الرئيسي</span> ${L("(n)")}`)}
      ${co("def","تعريف",`<p><strong>عدد الكم الرئيسي ${L("(n)")}</strong> <span class="c1-en">Principal Quantum Number</span>: عدد يصف <mark>طاقة المستوى الرئيسي</mark> ويحدّد <mark>بُعده عن النواة</mark>.</p><p>يأخذ قيماً صحيحة ${L("1, 2, 3, 4, …")} تمثّل أرقام مستويات الطاقة الرئيسية المشغولة بالإلكترونات، وعددها <strong>7 مستويات</strong> معروفة حتى الآن، ولكل مستوى رمز خاص به.</p>`)}
      <div class="c1-ladder rv" id="c13Ladder" dir="ltr">${LEVELS.map((s,i)=>`<button type="button" class="c1-rung" data-i="${i}" style="--k:${i}"><b>${s}</b><span>n = ${i+1}</span></button>`).join("")}</div>
      <div class="c1-trend rv" dir="ltr"><span>n = 1</span><i></i><span>n = 7</span></div>
      <p class="c1-cap rv">جدول (2): رموز مستويات الطاقة الرئيسية وقيم ${L("n")}. اضغط أي مستوى. كلما زادت ${L("n")} زاد حجم المستوى وزادت طاقته.</p>
      <div class="cols">
        <div>
          <p class="rv">تعلّمت أن العالِم (بور) عيّن في نموذجه مستويات الطاقة الرئيسية التي تشغلها الإلكترونات. ويشير عدد الكم الرئيسي إلى <strong>حجم المستوى</strong> (مقدار اتساع منطقة احتمال وجود الإلكترون حول النواة) و<strong>طاقته</strong>؛ إذ كلما ازدادت قيمة ${L("n")} <mark>زاد حجم المستوى وزادت طاقة الإلكترون</mark> فيه.</p>
          <div class="c1-lvinfo rv" id="c13LvInfo" aria-live="polite"></div>
        </div>
        <div>${table(["وجه المقارنة",L("n = 1"),L("n = 7")],[["الطاقة (أعلى – أقل)","<b class='c1-lo'>أقل</b>","<b class='c1-hi'>أعلى</b>"],["حجم مستوى الطاقة الرئيسي (أكبر – أصغر)","<b class='c1-lo'>أصغر</b>","<b class='c1-hi'>أكبر</b>"]],"c1-mid")}
          <p class="c1-cap rv">جدول (3): مقارنة بين المستوى الأول والسابع.</p></div>
      </div>`)}

    ${sec("band-cream",`${head("2 · ص 100",`عدد الكم <span class="acc">الزاوي</span> ${L("(ℓ)")}`)}
      <div class="cols">
        <div>
          ${co("def","تعريف",`<p><strong>عدد الكم الزاوي ${L("(ℓ)")}</strong> <span class="c1-en">Angular Momentum Quantum Number</span>: عدد يحدّد <mark>تحت مستوى الطاقة</mark> داخل مستوى الطاقة الرئيسي، كما يحدّد <mark>شكل الفلك الذري</mark> الذي يشغله الإلكترون.</p>`)}
          ${co("law","قاعدة",`<p>يأخذ ${ell} قيماً صحيحة تتراوح من الصفر إلى ${L("(n − 1)")}:</p><div class="eq">ℓ = 0, 1, 2, … , (n − 1)</div>`)}
        </div>
        <div>${table([`قيمة عدد الكم الزاوي ${L("(ℓ)")}`,"رمز تحت مستوى الطاقة"],[["0",L("s")],["1",L("p")],["2",L("d")],["3",L("f")]],"c1-mid c1-sym")}
          <p class="c1-cap rv">جدول (4): لكل تحت مستوى قيمة ${ell} خاصة به.</p></div>
      </div>`)}

    ${sec("band-dark c1-explore",`${head("استكشف · جداول 5، 6، 7",`افتح <span class="acc">مستوى طاقة</span> وشاهد ما بداخله`,`اختر قيمة ${L("n")}، أو اضغط «شغّل» لتتابع المستويات من الأول إلى الرابع. لاحظ كيف تنتج الأعداد كلها من قيمة ${L("n")} وحدها.`)}
      <div class="c1-exp rv" id="c13Exp">
        <div class="c1-ectl"><span class="c1-elab">عدد الكم الرئيسي</span>
          <div class="c1-seg" dir="ltr">${[1,2,3,4].map(n=>`<button type="button" data-n="${n}">n = ${n}</button>`).join("")}</div>
          <button type="button" class="play" id="c13Play">شغّل</button></div>
        <div class="c1-egrid">
          <div class="c1-erows" id="c13Rows" dir="ltr"></div>
          <div class="c1-etot">
            <div class="c1-tot"><span class="c1-tlb">رمز المستوى</span><b id="c13Sym">K</b></div>
            <div class="c1-tot"><span class="c1-tlb">عدد تحت المستويات</span><b id="c13Sub">1</b><em>= n</em></div>
            <div class="c1-tot"><span class="c1-tlb">عدد الأفلاك</span><b id="c13Orb">1</b><em>= n²</em></div>
            <div class="c1-tot"><span class="c1-tlb">أقصى عدد من الإلكترونات</span><b id="c13El">2</b><em>= 2n²</em></div>
          </div>
        </div>
        <p class="c1-small light">كل مربع يمثّل <strong>فلكاً</strong> واحداً، وكل فلك يمتلئ بإلكترونين كحد أقصى.</p>
      </div>`)}

    ${sec("band-cream",`${head("من الكتاب · ص 101",`جداول <span class="acc">مستويات الطاقة</span>`)}
      ${table([`قيم ${L("n")}`,"رمز المستوى الرئيسي",`قيم ${L("ℓ")}`,"رموز تحت مستويات الطاقة"],[["1","K","0",cfg("1s")],["2","L",L("0, 1"),cfg("2s 2p")],["3","M",L("0, 1, 2"),cfg("3s 3p 3d")],["4","N",L("0, 1, 2, 3"),cfg("4s 4p 4d 4f")]],"c1-mid")}
      <p class="c1-cap rv">جدول (5): قيم ${L("n")} و${ell} ورموز المستويات وتحت المستويات.</p>
      ${co("note","ملاحظة",`<p>كل مستوى طاقة رئيسي يحتوي على عدد من تحت المستويات <mark>يساوي رقمه</mark>.</p>`)}
      <div class="cols">
        <div>${table(["تحت مستوى الطاقة","عدد الأفلاك","أقصى عدد من الإلكترونات"],[[L("s"),"1","2"],[L("p"),"3","6"],[L("d"),"5","10"],[L("f"),"7","14"]],"c1-mid c1-sym")}
          <p class="c1-cap rv">جدول (6): كل فلك يمتلئ بإلكترونين كحد أقصى.</p></div>
        <div>${table(["رمز المستوى",`قيم ${L("n")}`,"عدد الإلكترونات الأقصى"],[["K","1","<b data-count='2'>2</b>"],["L","2","<b data-count='8'>8</b>"],["M","3","<b data-count='18'>18</b>"],["N","4","<b data-count='32'>32</b>"]],"c1-mid")}
          <p class="c1-cap rv">جدول (7): العدد الأقصى للإلكترونات في كل مستوى رئيسي.</p></div>
      </div>
      <div class="cols">
        ${co("law","قانونان",`<div class="eq">عدد الإلكترونات الأقصى = 2n²</div><div class="eq">عدد الأفلاك = n²</div><p>حيث ${L("n")} قيمة عدد الكم الرئيسي.</p>`)}
        <div>
          ${co("ex","مثال محلول (1)",`<p>احسب عدد الأفلاك في مستوى الطاقة الرئيسي الثاني، واذكر رموز تحت مستويات الطاقة.</p><span class="step">الحل:</span><p>بما أن ${L("n = 2")}:</p><div class="sol">عدد الأفلاك = n² = (2)² = 4</div><p>رموز تحت المستويات: ${cfg("2s")} ، ${cfg("2p")}</p>`)}
          ${co("act","تدريب (1)",`<p>احسب عدد الأفلاك في مستوى الطاقة الرئيسي ${L("M")}، واذكر رموز تحت مستويات الطاقة فيه.</p>${reveal("اكشف الحل",`<div class="eqs">n = 3 ⟸ n² = 9</div><p>عدد الأفلاك = <mark>9</mark>، ورموز تحت المستويات: ${cfg("3s")} ، ${cfg("3p")} ، ${cfg("3d")}</p>`)}`)}
        </div>
      </div>`)}

    ${qaBand("c13",99,104,98,103)}`;
  }

  /* =====================================================================
     (1-4) قواعد الترتيب الإلكتروني في الذرات — ص 104–109 (PDF 105–110)
     ===================================================================== */
  const CHART = [["7s"],["6s","6p","6d"],["5s","5p","5d","5f"],["4s","4p","4d","4f"],["3s","3p","3d"],["2s","2p"],["1s"]];
  function chartHTML(id){
    const order = ORDER.filter(s=>CHART.some(r=>r.includes(s)));
    const boxes = CHART.map((row,ri)=>{ const n=7-ri; return `<span class="c1-cn">n=${n}</span>`+[0,1,2,3].map(l=>{ const s=row[l]; return s?`<span class="c1-box" data-s="${s}" data-o="${order.indexOf(s)+1}"><b>${s}</b><i></i><u></u></span>`:`<span class="c1-box empty"></span>`; }).join(""); }).join("");
    // الأسهم القطرية: لكل قيمة n+ℓ
    let lines="";
    for(let k=1;k<=8;k++){
      const pts=[]; CHART.forEach((row,ri)=>{ const n=7-ri; row.forEach((s,l)=>{ if(n+l===k) pts.push({x:l+0.5,y:ri+0.5}); }); });
      if(!pts.length) continue;
      pts.sort((a,b)=>b.x-a.x); const a=pts[0], b=pts[pts.length-1];
      lines += `<line data-k="${k}" x1="${a.x+0.42}" y1="${a.y+0.42}" x2="${b.x-0.5}" y2="${b.y-0.5}" marker-end="url(#${id}Ar)"/>`;
    }
    return `<div class="c1-chart" id="${id}" dir="ltr">
      <div class="c1-cgrid">${boxes}
        <svg class="c1-carrows" viewBox="0 0 4 7" preserveAspectRatio="none" aria-hidden="true"><defs><marker id="${id}Ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs>${lines}</svg>
      </div>
      <div class="c1-cl"><span></span>${[0,1,2,3].map(l=>`<span>ℓ = ${l}</span>`).join("")}</div>
    </div>`;
  }
  function L14(){
    return `${hero({img:"c14_house.jpg", pos:"center 40%", kick:"الدرس (1-4) · "+UNIT, h1:`قواعد <span class="acc">الترتيب الإلكتروني</span>`,
      sub:"هل نستطيع الانتقال من الطابق الأول إلى الطابق الثالث في المنزل مباشرةً دون المرور بالطابق الثاني باستخدام السلم؟",
      learn:["قواعد الترتيب الإلكتروني في تحت مستويات الطاقة (مبدأ أوفباو، قاعدة مادلنج)","ترتيب إلكترونات العناصر حسب قواعد الترتيب الإلكتروني"],
      chips:[{v:2,l:"قاعدتان: أوفباو ومادلنج"},{v:18,l:"تحت مستوى في مخطط الكتاب"}]})}

    ${sec("band-cream",`<div class="cols" id="c1Start">
      <div class="rv">
        <div class="kick">فكرة الدرس · ص 104</div>
        <h2 class="h2">درجة بعد <span class="acc">درجة</span></h2>
        <p class="lead">تتصرّف الإلكترونات في الذرات بطريقة مشابهة لانتقالنا عبر السلالم إلى الطوابق العليا؛ فهي تشغل <mark>مستويات الطاقة الرئيسية الأقل أولاً</mark>، ثم تنتقل إلى المستويات الأعلى. وهذه إحدى قواعد ترتيب الإلكترونات في الذرة.</p>
        <p>ماذا تتوقع أن تكون القواعد الأخرى لترتيب الإلكترونات في الذرات؟</p>
      </div>
      ${afig("c14_house.jpg","المنزل متعدد الطوابق: كل طابق يشبه مستوى طاقة.","منزل متعدد الطوابق يمثل مستويات الطاقة",[{x:50,y:86,lx:4,ly:94,t:"الطابق الأول ≈ المستوى الأقل طاقة",side:"r"},{x:50,y:20,lx:4,ly:6,t:"الطوابق العليا ≈ مستويات أعلى طاقة",side:"r"}])}
    </div>`)}

    ${sec("band-cream c1-alt",`${head("نشاط · ص 105",`كؤوس <span class="acc">وكرات</span>`)}
      <div class="cols">
        ${fig("c14_cups.jpg","ثلاثة كؤوس مختلفة الأحجام وخمس كرات تمثّل الإلكترونات.","كؤوس مختلفة الأحجام وكرات")}
        <div>
          ${co("act","نشاط",`<p>لديك ثلاثة كؤوس مختلفة الأحجام عليها بطاقات تحمل الأرقام 1، 2، 3، وخمس كرات تمثّل الإلكترونات. وزّع الكرات داخل الكؤوس، واذكر الطريقة التي اتبعتها في التوزيع.</p>`)}
          ${co("imp","نستنتج",`<p>أن الإلكترونات <mark>لا تتوزّع عشوائياً</mark>، بل تترتّب في مستويات الطاقة الرئيسية وتحت مستويات الطاقة وفق قواعد محددة تبدأ بالأقل طاقة فالأعلى. فما هذه القواعد؟</p>`)}
        </div>
      </div>`)}

    ${sec("band-cream",`${head("القواعد · ص 105–106",`أوفباو <span class="acc">ومادلنج</span>`)}
      <div class="cols">
        <div>
          ${co("law","1 · مبدأ أوفباو (البناء التصاعدي)",`<p class="c1-en">Aufbau Principle</p><p>«مستويات الطاقة الرئيسية ذوات الطاقة المنخفضة <mark>تُملأ بالإلكترونات أولاً</mark>». فالمستوى الأول ${L("(n = 1)")} يُملأ أولاً لأنه أقلها طاقة وأقربها إلى النواة، ثم ${L("(n = 2)")} ثم ${L("(n = 3)")} وهكذا.</p><p class="c1-small"><b>ملاحظة:</b> أوفباو كلمة ألمانية تعني البناء أو التركيب التدريجي (البناء التصاعدي).</p>`)}
          ${co("law","2 · قاعدة مادلنج",`<p class="c1-en">Madelung’s rule</p><p>«تحت مستوى الطاقة الذي يكون مجموع قيمتي عددي الكم الرئيسي والزاوي ${L("(n + ℓ)")} له <mark>أقل</mark> يُملأ بالإلكترونات أولاً، فإذا تساوى تحت مستويين في مجموع ${L("(n + ℓ)")} فتحت المستوى الذي له <mark>أقل قيمة لـ ${L("n")}</mark> يُملأ أولاً».</p>`)}
          <p class="rv">توضح هذه القاعدة حقيقة علمية: أن ميل الإلكترونات لشغل مستويات الطاقة الأقرب للنواة (الأقل طاقة) <strong>يؤدي إلى استقرار الذرات</strong>.</p>
        </div>
        <div>
          ${afig("c14_aufbau.jpg","الشكل (6): مخطط ترتيب امتلاء تحت مستويات الطاقة (اتبع الأسهم القطرية).","مخطط أوفباو القطري",[{x:28,y:68,lx:60,ly:96,t:"ابدأ من 1s",side:"r"},{x:86,y:58,lx:60,ly:5,t:"الطاقة تزداد للأعلى",side:"r"}],"c1-chartfig")}
        </div>
      </div>
      ${table(["تحت مستوى الطاقة",`مجموع ${L("(n + ℓ)")}`,"الترتيب"],[[cfg("2p"),L("2 + 1 = 3"),"<span class='c1-e'>أقل طاقة (أكثر استقراراً)</span>"],[cfg("3p"),L("3 + 1 = 4"),"↓"],[cfg("4s"),L("4 + 0 = 4"),"↓"],[cfg("3d"),L("3 + 2 = 5"),"<span class='c1-e hi'>زيادة الطاقة</span>"]],"c1-mid")}
      <p class="c1-cap rv">جدول (8): ترتيب الإلكترونات في تحت مستويات الطاقة.</p>
      ${co("imp","علّل",`<ol class="c1-ol">
        <li>تحت مستوى الطاقة ${cfg("2p")} يُملأ بالإلكترونات أولاً. <br><b>لأن</b> مجموع ${L("(n + ℓ)")} له أقل (قاعدة مادلنج).</li>
        <li>يُملأ ${cfg("4s")} قبل ${cfg("3d")}. <br><b>لأن</b> مجموع ${L("(n + ℓ)")} لـ ${cfg("4s")} = 4 أقل من ${cfg("3d")} = 5.</li>
        <li>يُملأ ${cfg("3p")} قبل ${cfg("4s")}. <br><b>لأن</b> المجموع متساوٍ (4)، وقيمة ${L("n")} لـ ${cfg("3p")} أقل.</li></ol>`)}`)}

    ${sec("band-dark c1-aufsec",`${head("شغّل المخطط",`الإلكترونات <span class="acc">تملأ الأفلاك</span> بالترتيب`,"اختر عنصراً ثم اضغط «شغّل»: تمتلئ تحت المستويات واحداً بعد الآخر باتجاه الأسهم القطرية، ويُكتب الترتيب الإلكتروني تحتها.")}
      <div class="c1-auf rv" id="c14Auf">
        ${chartHTML("c14Chart")}
        <div class="c1-aufside">
          <div class="c1-epick" id="c14Pick">${[[11,"Na"],[12,"Mg"],[19,"K"],[21,"Sc"],[22,"Ti"],[26,"Fe"],[35,"Br"],[36,"Kr"]].map(([z,s])=>`<button type="button" data-z="${z}">${Z(z,s)}</button>`).join("")}</div>
          <label class="c1-range"><span>العدد الذري: <b id="c14Zv">11</b></span><input type="range" min="1" max="36" value="11" id="c14Z" dir="ltr" aria-label="العدد الذري"></label>
          <div class="c1-ctl"><button type="button" class="play" id="c14Play">شغّل</button><span class="c1-now" id="c14Now" aria-live="polite"></span></div>
          <div class="c1-out"><span class="c1-el" id="c14El"></span><div class="c1-cfg" id="c14Cfg"></div><div class="c1-count">الإلكترونات: <b id="c14Cnt">0</b></div></div>
        </div>
      </div>`)}

    ${sec("band-cream",`${head("أمثلة · ص 107–108",`رتّب حسب <span class="acc">${L("n + ℓ")}</span>`)}
      <div class="cols">
        ${co("ex","مثال (1)",`<p>رتّب تحت مستويات الطاقة التالية تصاعدياً من حيث أولوية امتلائها بالإلكترونات: ${cfg("6s")} ، ${cfg("4p")} ، ${cfg("3d")} ، ${cfg("4f")}</p><span class="step">الحل:</span>
          <table class="ex-table"><tr><td>${cfg("6s")}</td><td>6 + 0 = 6</td></tr><tr><td>${cfg("4p")}</td><td>4 + 1 = 5</td></tr><tr><td>${cfg("3d")}</td><td>3 + 2 = 5</td></tr><tr><td>${cfg("4f")}</td><td>4 + 3 = 7</td></tr></table>
          <p>الترتيب: ${cfg("3d")} ثم ${cfg("4p")} ثم ${cfg("6s")} ثم ${cfg("4f")} <span class="c1-small">(تساوى ${cfg("3d")} و${cfg("4p")} في المجموع، و${L("n")} لـ ${cfg("3d")} أقل)</span></p>`)}
        <div>
          ${co("act","تدريب (1)",`<p>أيّ تحت مستويات الطاقة التالية يُملأ بالإلكترونات أولاً، مع ذكر السبب: ${cfg("5f")} أم ${cfg("6p")}؟</p>
            <div class="c1-cmpw" id="c14Cmp"><select aria-label="تحت المستوى الأول" dir="ltr">${ORDER.map(s=>`<option${s==="5f"?" selected":""}>${s}</option>`).join("")}</select><span>أم</span><select aria-label="تحت المستوى الثاني" dir="ltr">${ORDER.map(s=>`<option${s==="6p"?" selected":""}>${s}</option>`).join("")}</select></div>
            <div class="c1-cmpout" id="c14CmpOut" aria-live="polite"></div>`)}
          ${co("note","بناءً على ما سبق",`<p>يتم ترتيب تحت مستويات الطاقة تصاعدياً تبعاً للطاقة كالتالي:</p><p class="c1-big">${cfg("1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6")} …</p>`)}
        </div>
      </div>
      <div class="cols">
        ${co("ex","مثال (2)",`<p>اكتب الترتيب الإلكتروني حسب تحت مستويات الطاقة للعناصر التالية:</p><table class="ex-table c1-cfgt"><tr><td>${Z(11,"Na")}</td><td>${cfg("1s2 2s2 2p6 3s1")}</td></tr><tr><td>${Z(21,"Sc")}</td><td>${cfg("1s2 2s2 2p6 3s2 3p6 4s2 3d1")}</td></tr><tr><td>${Z(36,"Kr")}</td><td>${cfg("1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6")}</td></tr></table>`)}
        ${co("act","تدريب (2)",`<p>اكتب الترتيب الإلكتروني حسب تحت مستويات الطاقة للعناصر: ${Z(12,"Mg")} ، ${Z(19,"K")} ، ${Z(26,"Fe")} ، ${Z(35,"Br")}</p>${reveal("اكشف الحل",`<table class="ex-table c1-cfgt"><tr><td>${Z(12,"Mg")}</td><td>${cfg(cfgStr(12))}</td></tr><tr><td>${Z(19,"K")}</td><td>${cfg(cfgStr(19))}</td></tr><tr><td>${Z(26,"Fe")}</td><td>${cfg(cfgStr(26))}</td></tr><tr><td>${Z(35,"Br")}</td><td>${cfg(cfgStr(35))}</td></tr></table>`)}`)}
      </div>
      ${co("note","الكيمياء والعلوم الأخرى",`<p>ترتبط قواعد الترتيب الإلكتروني ارتباطاً وثيقاً بالعديد من العلوم؛ إذ تعتمد على مبادئ <strong>فيزياء الكم</strong>، وتسهم في فهم تكوين الروابط الكيميائية في الجزيئات الحيوية في <strong>الأحياء</strong>، وتفسّر آلية عمل كثير من الأدوية في <strong>الطب</strong>، وتساعد في تفسير الأطياف الذرية المستخدمة في دراسة النجوم والمعادن في <strong>علوم الأرض والفضاء</strong>، وتُعدّ أساساً في تطوير التقنيات الحديثة مثل <mark>أشباه الموصلات والليزر</mark>.</p>`)}`)}

    ${qaBand("c14",105,110,104,109)}`;
  }

  /* =====================================================================
     (1-5) تطبيقات على قواعد الترتيب الإلكتروني — ص 110–113 (PDF 111–114)
     ===================================================================== */
  function L15(){
    return `${hero({img:"c15_hero.jpg", kick:"الدرس (1-5) · "+UNIT, h1:`تطبيقات على <span class="acc">الترتيب الإلكتروني</span>`,
      sub:"نرتّب كتبنا في المكتبة، وننظّم مقاعد المتعلمين في الفصل… والذرات أيضاً تتبع نظاماً دقيقاً في ترتيب إلكتروناتها حول النواة.",
      learn:["تطبيق قواعد الترتيب الإلكتروني","كتابة الترتيب حسب مستويات الطاقة الرئيسية وحسب تحت مستويات الطاقة","تحديد العدد الذري من نهاية الترتيب الإلكتروني"],
      chips:[{v:2,l:"طريقتان لكتابة الترتيب الإلكتروني"},{v:36,l:"عنصراً في مختبر الترتيب"}]})}

    ${sec("band-cream",`<div class="cols" id="c1Start">
      <div class="rv">
        <div class="kick">فكرة الدرس · ص 110</div>
        <h2 class="h2">النظام <span class="acc">يفسّر الخواص</span></h2>
        <p class="lead">في حياتنا اليومية لا يمكن أن تسير الأمور بنجاح من غير ترتيب؛ لأن الترتيب يجعل الوصول سهلاً، ولو اختلّ لعمّت الفوضى.</p>
        <p>وكذلك تتبع الذرات نظاماً دقيقاً؛ فلا تترتّب الإلكترونات عشوائياً، بل وفق قواعد محددة تُعرف بـ<mark>قواعد الترتيب الإلكتروني</mark> (أوفباو، مادلنج). وهذا النظام الدقيق هو الذي <strong>يفسّر خواص العناصر وسلوكها الكيميائي</strong>.</p>
      </div>
      <div class="c1-two rv">
        <div class="c1-way"><span class="c1-wk">الطريقة 1</span><b>حسب مستويات الطاقة الرئيسية</b><div class="c1-shells" data-shells="11"></div><p class="c1-big">${L("2 , 8 , 1")}</p></div>
        <div class="c1-way"><span class="c1-wk">الطريقة 2</span><b>حسب تحت مستويات الطاقة</b><p class="c1-big">${cfg("1s2 2s2 2p6 3s1")}</p><p class="c1-small">الصوديوم ${Z(11,"Na")} بالطريقتين</p></div>
      </div>
    </div>`)}

    ${sec("band-cream c1-alt",`${head("حسب مستويات الطاقة الرئيسية · ص 111",`${L("2 , 8 , 1")} <span class="acc">للصوديوم</span>`)}
      <div class="cols">
        ${co("ex","مثال (1)",`<p>اكتب الترتيب الإلكتروني حسب مستويات الطاقة الرئيسية لذرة عنصر الصوديوم.</p><span class="step">الحل:</span>
          <p>رمز العنصر ${L("Na")} ← العدد الذري = 11 ← إذن لديه <mark>11 إلكتروناً</mark>.</p>
          <p>باستخدام مبدأ أوفباو تُرتّب الإلكترونات من المستويات الأقل طاقة إلى الأعلى: المستوى الأول ${L("(2e<sup>−</sup>)")}، الثاني ${L("(8e<sup>−</sup>)")}، الثالث ${L("(1e<sup>−</sup>)")}.</p>
          <div class="sol">Na : 2 , 8 , 1</div>`)}
        <div>
          <div class="c1-panel light rv"><h3>املأ المستويات</h3><div class="c1-shellbox" id="c15Shell"></div>
            <div class="c1-ctl"><div class="c1-seg" dir="ltr">${[[8,"O"],[11,"Na"],[17,"Cl"],[19,"K"],[20,"Ca"]].map(([z,s])=>`<button type="button" data-z="${z}">${s}</button>`).join("")}</div><button type="button" class="play" id="c15ShellPlay">شغّل</button></div></div>
          ${co("act","تدريب (1)",`<p>اكتب الترتيب الإلكتروني حسب مستويات الطاقة الرئيسية للعنصرين: ${Z(8,"O")} و${Z(19,"K")}</p>${reveal("اكشف الحل",`<p>${Z(8,"O")} : ${L("2 , 6")}</p><p>${Z(19,"K")} : ${L("2 , 8 , 8 , 1")}</p>`)}`)}
        </div>
      </div>`)}

    ${sec("band-cream",`${head("حسب تحت مستويات الطاقة · ص 112",`من ${cfg("1s")} <span class="acc">إلى آخر إلكترون</span>`)}
      <div class="cols">
        ${co("ex","مثال (2)",`<p>اكتب الترتيب الإلكتروني حسب تحت مستويات الطاقة لذرات العناصر التالية:</p><table class="ex-table c1-cfgt"><tr><td>الليثيوم ${Z(3,"Li")}</td><td>${cfg("1s2 2s1")}</td></tr><tr><td>الفاناديوم ${Z(23,"V")}</td><td>${cfg("1s2 2s2 2p6 3s2 3p6 4s2 3d3")}</td></tr></table>`)}
        ${co("act","تدريب (2)",`<p>اكتب الترتيب الإلكتروني حسب تحت مستويات الطاقة لذرات العنصرين: ${Z(17,"Cl")} و${Z(30,"Zn")}</p>${reveal("اكشف الحل",`<table class="ex-table c1-cfgt"><tr><td>${Z(17,"Cl")}</td><td>${cfg(cfgStr(17))}</td></tr><tr><td>${Z(30,"Zn")}</td><td>${cfg(cfgStr(30))}</td></tr></table>`)}`)}
      </div>
      <div class="cols">
        ${co("ex","مثال (3)",`<p>حدّد العدد الذري لذرة العنصر الذي ينتهي ترتيبه الإلكتروني بتحت مستوى الطاقة ${cfg("2p3")}</p><span class="step">الحل:</span>
          <p>1. يُكتب الترتيب الإلكتروني حسب تحت مستويات الطاقة: ${cfg("1s2 2s2 2p3")}</p><p>2. يُجمع عدد الإلكترونات في كل تحت مستوى:</p><div class="sol">2 + 2 + 3 = 7</div><p>العدد الذري = <mark>7</mark></p>`)}
        ${co("act","تدريب (3)",`<p>حدّد العدد الذري لذرة العنصر الذي ينتهي ترتيبه الإلكتروني بتحت مستوى الطاقة ${cfg("3p5")}</p>${reveal("اكشف الحل",`<p>${cfg("1s2 2s2 2p6 3s2 3p5")}</p><div class="eqs">2 + 2 + 6 + 2 + 5 = 17</div><p>العدد الذري = <mark>17</mark> (الكلور ${L("Cl")})</p>`)}`)}
      </div>`)}

    ${sec("band-dark c1-labsec",`${head("مختبر الترتيب الإلكتروني",`اختر عنصراً… <span class="acc">واقرأ ترتيبه</span>`,"حرّك المنزلق أو اضغط السهمين لتنتقل بين العناصر من 1 إلى 36، أو اضغط «شغّل» لتشاهد البناء التصاعدي عنصراً بعد عنصر.")}
      <div class="c1-lab rv" id="c15Lab">
        <div class="c1-ltile"><span class="c1-lz" id="c15Zt">11</span><b class="c1-ls" id="c15S">Na</b><span class="c1-ln" id="c15N">الصوديوم</span></div>
        <div class="c1-lbody">
          <div class="c1-lctl"><button type="button" class="c1-arrow" id="c15Prev" aria-label="العنصر السابق">‹</button><input type="range" min="1" max="36" value="11" id="c15Z" dir="ltr" aria-label="العدد الذري"><button type="button" class="c1-arrow" id="c15Next" aria-label="العنصر التالي">›</button><button type="button" class="play" id="c15Play">شغّل</button></div>
          <div class="c1-lrow"><span class="c1-lk">حسب مستويات الطاقة الرئيسية</span><span class="c1-lv" id="c15Sh"></span></div>
          <div class="c1-lrow"><span class="c1-lk">حسب تحت مستويات الطاقة</span><span class="c1-lv" id="c15Cf"></span></div>
          <div class="c1-bars" id="c15Bars" dir="ltr"></div>
          <p class="c1-small light" id="c15Note"></p>
        </div>
      </div>
      <div class="c1-rev2 rv" id="c15Rev">
        <h3>من نهاية الترتيب ← <span class="acc">العدد الذري</span></h3>
        <div class="c1-cmpw"><span>ينتهي الترتيب بـ</span><select id="c15RS" dir="ltr" aria-label="تحت المستوى الأخير">${ORDER.slice(0,8).map(s=>`<option${s==="3p"?" selected":""}>${s}</option>`).join("")}</select><select id="c15RN" dir="ltr" aria-label="عدد الإلكترونات فيه"></select></div>
        <div class="c1-rsum" id="c15RSum" aria-live="polite"></div>
      </div>`)}

    ${qaBand("c15",111,114,110,113)}`;
  }

  /* =====================================================================
     (2-1) تطوّر الجدول الدوري — ص 116–122 (PDF 117–123)
     ===================================================================== */
  const CARDS = [
    {s:"C",n:"الكربون",z:6,m:12.01,st:"صلب",c:"أسود"},{s:"Na",n:"الصوديوم",z:11,m:22.99,st:"صلب",c:"فضي"},
    {s:"Mg",n:"المغنيسيوم",z:12,m:24.31,st:"صلب",c:"فضي"},{s:"S",n:"الكبريت",z:16,m:32.06,st:"صلب",c:"أصفر"},
    {s:"K",n:"البوتاسيوم",z:19,m:39.10,st:"صلب",c:"فضي"},{s:"Ca",n:"الكالسيوم",z:20,m:40.08,st:"صلب",c:"فضي"},
    {s:"Fe",n:"الحديد",z:26,m:55.85,st:"صلب",c:"رمادي"},{s:"Br",n:"البروم",z:35,m:79.90,st:"سائل",c:"بني محمر"},
    {s:"Hg",n:"الزئبق",z:80,m:200.59,st:"سائل",c:"فضي"}];
  function L21(){
    return `${hero({img:"c21_hero.jpg", pos:"center 30%", kick:"الدرس (2-1) · "+UNIT, h1:`تطوّر <span class="acc">الجدول الدوري</span>`,
      sub:"تخيّل لو طُلب منك ترتيب عشرات العناصر المختلفة، كيف ستبدأ؟ هل ستعتمد على الشكل؟ أم الكتلة؟ أم الخواص؟",
      learn:["نشأة الجدول الدوري","المجموعات والدورات في الجدول الدوري"],
      chips:[{v:18,l:"مجموعة (عموداً رأسياً)"},{v:7,l:"دورات (صفوفاً أفقية)"}]})}

    ${sec("band-cream",`<div id="c1Start"></div>${head("نشاط · ص 117",`كيف ترتّب <span class="acc">هذه العناصر؟</span>`,"هذه الأسئلة نفسها حيّرت العلماء لسنوات طويلة، حتى اكتشفوا أن ترتيب العناصر لا يأتي عشوائياً، بل هناك تكرار وتدرّج في خواصها وفق نمط منتظم. لديك بطاقات لتسعة عناصر، تحتوي كل بطاقة على الكتلة الذرية واللون والحالة الفيزيائية. اقترح ترتيباً يسهّل دراستها:")}
      <div class="c1-sortbar rv"><button type="button" data-sort="m" class="on">حسب الكتلة الذرية</button><button type="button" data-sort="st">حسب الحالة الفيزيائية</button><button type="button" data-sort="z">حسب العدد الذري</button></div>
      <div class="c1-cards rv" id="c21Cards" dir="ltr"></div>
      ${co("imp","ماذا تعلمت؟",`<p>ترتيب العناصر حسب خاصية منتظمة يسهّل دراستها ويكشف <mark>تكرار خواصها</mark>؛ وهذا ما بحث عنه العلماء طويلاً.</p>`)}`)}

    ${sec("band-dark",`${head("محاولات التصنيف · ص 117",`من دوبراينر <span class="acc">إلى مندليف</span>`)}
      <div class="c1-tl rv">
        <div class="c1-tli"><b>دوبراينر</b><span>عالم ألماني</span></div>
        <div class="c1-tli"><b>نيولاندز</b><span>عالم إنجليزي</span></div>
        <div class="c1-tli"><b>ماير</b><span>عالم ألماني</span></div>
        <div class="c1-tli on"><b>مندليف</b><span>عالم روسي</span></div>
      </div>
      <div class="cols">
        <div>
          <p class="rv">جرت عدة محاولات لتصنيف العناصر الكيميائية، من أبرزها ما قام به كلٌّ من الألماني <strong>دوبراينر</strong> والإنجليزي <strong>نيولاندز</strong> ثم الألماني <strong>ماير</strong>، لكنها لم تتوصل إلى نظام دقيق وواضح لترتيب العناصر.</p>
          ${co("note","جدول مندليف",`<p>جاء العالم الروسي <strong>ديمتري مندليف</strong> خلافاً لمن سبقوه، فرتّب العناصر في <mark>صفوف أفقية</mark> بحسب التزايد في <mark>الكتل الذرية</mark>، فتكررت خواصها وتكوّنت أعمدة رأسية تضم عناصر متشابهة في الخواص الفيزيائية والكيميائية، وترك في جدوله <strong>أماكن شاغرة</strong> لعناصر تنبأ باكتشافها مستقبلاً.</p>`)}
        </div>
        ${fig("c21_mendeleev.jpg","شكل (7): جدول العناصر لمندليف.","جدول مندليف للعناصر")}
      </div>`)}

    ${sec("band-cream",`${head("الجدول الدوري الحديث · ص 118",`ترتيب حسب <span class="acc">العدد الذري</span>`)}
      <div class="cols">
        <div>
          <p class="rv">أُجريت عدة تعديلات على جدول مندليف وأصبح التصنيف حسب <mark>الأعداد الذرية</mark> للعناصر، وباكتشاف تحت مستويات الطاقة والأفلاك أضيفت معلومات أكثر وأدق، فعُدّل إلى ما يُعرف بالجدول الدوري الحديث، وترتّبت العناصر بحيث <strong>يزيد كل عنصر عن الذي يسبقه ببروتون واحد</strong>.</p>
          ${co("law","القانون الدوري",`<p>عند ترتيب العناصر ترتيباً تصاعدياً حسب <mark>أعدادها الذرية</mark> يظهر تدرّج وتكرار دوري في خواصها الفيزيائية والكيميائية.</p>`)}
          <p class="rv">يتكوّن الجدول الدوري الحديث من صفوف أفقية تسمى <strong>دورات</strong>، وأعمدة رأسية تسمى <strong>مجموعات</strong>.</p>
          ${fig("c21_fig9.jpg","شكل (9): الدورات صفوف أفقية والمجموعات أعمدة رأسية.","الدورات والمجموعات في الجدول الدوري")}
        </div>
        ${afig("c21_modern.jpg","شكل (8): الجدول الدوري الحديث.","الجدول الدوري الحديث",[{x:4.5,y:47,lx:2,ly:108,t:"مجموعة: عمود رأسي",side:"r"},{x:43,y:41,lx:52,ly:108,t:"دورة: صف أفقي",side:"r"}],"c1-padb")}
      </div>`)}

    ${sec("band-dark c1-ptsec",`${head("استكشف الجدول",`المجموعات <span class="acc">والدورات</span> والفئات`,"اختر طريقة التلوين، ثم اضغط أي عنصر لتعرف دورته ومجموعته وترتيبه الإلكتروني.")}
      <div class="c1-ptbar rv"><button type="button" data-mode="g" class="on">المجموعات المميزة</button><button type="button" data-mode="p">الدورات</button><button type="button" data-mode="c">الفلزات واللافلزات</button></div>
      <div class="c1-ptwrap rv"><div class="c1-pt" id="c21PT" dir="ltr"></div></div>
      <div class="c1-ptleg rv" id="c21Leg"></div>
      <div class="c1-ptinfo rv" id="c21Info" aria-live="polite"><p>اضغط عنصراً لعرض بياناته.</p></div>`)}

    ${sec("band-cream",`${head("المجموعات · ص 119",`18 عموداً <span class="acc">رأسياً</span>`)}
      <div class="cols">
        <div>
          <p class="rv">يتكوّن الجدول الدوري من <strong>ثمانية عشر عموداً رأسياً</strong>، تتشابه عناصر المجموعة الواحدة في الخواص الكيميائية.</p>
          ${co("imp","علّل",`<p>تتشابه عناصر المجموعة الواحدة في الخواص الكيميائية.</p><p><b>بسبب</b> تشابهها في <mark>التركيب الإلكتروني</mark>؛ فالمجموعة الأولى (فلزات الأقلاء) ينتهي تركيبها بتحت المستوى ${cfg("ns1")}، والمجموعة الثامنة عشرة (الغازات النبيلة) ينتهي تركيبها بـ ${cfg("np6")} ما عدا الهيليوم.</p>`)}
          <p class="rv">ويُلاحظ في عناصر المجموعة الواحدة بزيادة العدد الذري أن كل عنصر يزيد عن الذي يسبقه <mark>بمستوى طاقة رئيسي واحد</mark>.</p>
          ${co("def","تعريف",`<p><strong>المجموعة:</strong> العمود الرأسي من العناصر في الجدول الدوري.</p>`)}
        </div>
        <div>${fig("c21_groups.jpg","شكل (10): مجموعات لها أسماء خاصة: 1 فلزات الأقلاء، 2 فلزات الأقلاء الأرضية، 17 الهالوجينات، 18 الغازات النبيلة.","المجموعات ذات الأسماء الخاصة")}
          <p class="rv">تُصنّف العناصر إلى ثلاث فئات: <strong>الفلزات</strong>، <strong>اللافلزات</strong>، <strong>أشباه الفلزات</strong>. ويفصل بين الفلزات واللافلزات <mark>خط متعرّج</mark>: تقع الفلزات إلى يساره واللافلزات إلى يمينه، وأشباه الفلزات على جانبيه مباشرة.</p></div>
      </div>`)}

    ${sec("band-cream c1-alt",`${head("الدورات · ص 120",`7 صفوف <span class="acc">أفقية</span>`)}
      <div class="cols">
        <div>
          <p class="rv">تترتّب العناصر في الدورة حسب تركيبها الإلكتروني؛ فتبدأ كل دورة <mark>بملء مستوى طاقة رئيسي جديد</mark>، بعنصر من فلزات الأقلاء، ويتتابع ملء تحت المستويات حتى نصل إلى العنصر الأخير من الغازات النبيلة في الدورة نفسها.</p>
          ${co("imp","مهم",`<p>عدد مستويات الطاقة الرئيسية في الدورة الواحدة <mark>ثابت ويساوي رقم الدورة</mark>. ويظهر تدرّج في الخواص الكيميائية خلال الدورة لأنها تتدرّج في التركيب الإلكتروني لمستوى الطاقة الخارجي.</p>`)}
          ${co("def","تعريف",`<p><strong>الدورة:</strong> الصف الأفقي من العناصر في الجدول الدوري.</p>`)}
        </div>
        <div>
          <p class="rv">يحتوي الجدول على نوعين من الدورات: <strong>قصيرة</strong> (الأولى والثانية والثالثة) و<strong>طويلة</strong> (الرابعة إلى السابعة).</p>
          <div class="c1-pbars rv" dir="ltr">${[2,8,8,18,18,32,32].map((v,i)=>`<div class="c1-pbar${i<3?" s":""}" style="--v:${v}"><b data-count="${v}">${v}</b><i></i><span>${i+1}</span></div>`).join("")}</div>
          <p class="c1-cap rv">جدول (9): عدد العناصر في كل دورة (الدورات 1 إلى 7).</p>
        </div>
      </div>
      ${co("act","نشاط",`<p>باستخدام برامج الذكاء الاصطناعي صمّم جدولاً مبتكراً يسهّل دراسة عناصر الجدول الدوري الحديث، وناقشه مع معلم الفصل وزملائك.</p>`)}
      ${co("note","الأنتيمون (الإثمد)",`<p>عنصر شبه فلزي رمزه ${L("Sb")} وعدده الذري 51، يتميّز بلونه الفضي اللامع وهشاشته، وهو موصل ضعيف للحرارة والكهرباء، ويقع في <mark>المجموعة 15 والدورة الخامسة</mark>. عُرف منذ العصور القديمة؛ فقد استُخدم مسحوقه الأسود في مستحضرات التجميل والطب الشعبي، ثم أصبح مكوّناً مهماً في تطبيقات حديثة مثل مثبطات اللهب وسبائك الرصاص في البطاريات وبعض المكونات الإلكترونية.</p>`)}`)}

    ${qaBand("c21",117,123,116,122)}`;
  }

  /* =====================================================================
     (2-2) الميول الدورية — ص 123–132 (PDF 124–133)
     ===================================================================== */
  // أنصاف أقطار تقريبية (pm) وقيم السالبية من شكل (16) في الكتاب (مع تصحيح قيمة البورون إلى 2.0)
  const PER2 = [{s:"Li",z:3,sh:"2,1",r:152,en:1.0},{s:"Be",z:4,sh:"2,2",r:112,en:1.5},{s:"B",z:5,sh:"2,3",r:85,en:2.0},{s:"C",z:6,sh:"2,4",r:77,en:2.5},{s:"N",z:7,sh:"2,5",r:75,en:3.0},{s:"O",z:8,sh:"2,6",r:73,en:3.5},{s:"F",z:9,sh:"2,7",r:72,en:4.0}];
  const GRP1 = [{s:"Li",z:3,sh:"2,1",r:152,en:1.0},{s:"Na",z:11,sh:"2,8,1",r:186,en:0.9},{s:"K",z:19,sh:"2,8,8,1",r:227,en:0.8},{s:"Rb",z:37,sh:"2,8,18,8,1",r:248,en:0.8},{s:"Cs",z:55,sh:"2,8,18,18,8,1",r:265,en:0.79}];
  function L22(){
    return `${hero({img:"c22_hero.jpg", kick:"الدرس (2-2) · "+UNIT, h1:`الميول <span class="acc">الدورية</span>`,
      sub:"قد يبدو أن تنوّع خواص العناصر يحدث عشوائياً، لكن التجارب كشفت نمطاً منتظماً: الخواص تتدرّج وتتكرر عند ترتيبها في الجدول الدوري. فلماذا؟",
      learn:["نصف القطر الذري (الحجم الذري)","السالبية الكهربائية","التدرّج في كلٍّ منهما عبر المجموعات والدورات"],
      chips:[{v:4.0,d:1,l:"أعلى سالبية كهربائية: الفلور"},{v:114,u:"pm",l:"نصف قطر ذرة البروم"}]})}

    ${sec("band-cream",`<div class="cols" id="c1Start">
      <div class="rv">
        <div class="kick">نشاط · ص 124</div>
        <h2 class="h2">كرات <span class="acc">بأحجام مختلفة</span></h2>
        ${co("act","نشاط",`<p>لديك كرات مختلفة مثل: كرة تنس، كرة قدم، كرة جولف، وكرة بيسبول. رتّب الكرات بطريقتك. ماذا تعلمت من هذا النشاط؟</p>`)}
        <p>كما تختلف الكرات في أحجامها وألوانها وملمسها، فإن الذرات أيضاً تختلف في خواصها؛ فليست جميع الذرات بالحجم نفسه، بل <mark>يتدرّج حجمها وفق نمط منتظم</mark>، وراء هذا التدرّج أسباب ترتبط بتركيب الذرة وقوة جذب النواة لإلكتروناتها.</p>
      </div>
      ${fig("c22_balls.jpg","كرات رياضية مختلفة الأحجام.","كرات رياضية مختلفة الأحجام","c1-mfig")}
    </div>`)}

    ${sec("band-cream c1-alt",`${head("نصف القطر الذري · ص 124–125",`كيف نقيس <span class="acc">حجم الذرة؟</span>`,"من دراستك للدائرة في الرياضيات تعرف نصف قطرها. لكن هل للذرة حدود واضحة تمكّننا من قياس نصف قطرها بدقة كما نفعل مع الدائرة؟")}
      ${co("imp","علّل",`<p>من الصعب جداً تحديد المسافة بين النواة وأبعد إلكترون عنها؛ وذلك لسببين:</p><ul class="c1-list"><li><strong>طبيعة السحابة الإلكترونية:</strong> تتحرك الإلكترونات بسرعة هائلة مكوّنة سحابة تقلّ كثافتها تدريجياً كلما ابتعدنا عن النواة، فلا حدود واضحة للذرة.</li><li><strong>حالة الذرات في الطبيعة:</strong> معظم ذرات العناصر لا توجد في الطبيعة بصورة منفردة.</li></ul>`)}
      <div class="cols">
        <div>
          ${co("def","نصف القطر الذري الفلزي",`<p>نصف المسافة بين نواتي ذرتين <mark>متجاورتين</mark> في التركيب البلوري للعنصر.</p>`)}
          ${co("def","نصف القطر الذري اللافلزي",`<p>نصف المسافة بين نواتي ذرتين <mark>متماثلتين</mark> بينهما رابطة كيميائية (مثل الجزيئات ثنائية الذرة).</p>`)}
          ${co("law","وحدة القياس",`<p>يُقاس نصف القطر الذري بوحدات صغيرة جداً، وأكثرها شيوعاً البيكومتر ${L("(pm)")}:</p><div class="eq">1 pm = 10⁻¹² m</div>`)}
        </div>
        <div>${fig("c22_radius_def.jpg","شكل (12) و(13): نصف القطر الذري الفلزي واللافلزي.","نصف القطر الذري الفلزي واللافلزي")}
          ${co("ex","مثال محلول (1)",`<p>إذا علمت أن المسافة بين نواتي ذرتي البروم في جزيء ${L("Br<sub>2</sub>")} هي ${L("228 pm")}، فما قيمة نصف القطر الذري للبروم؟</p><span class="step">الحل:</span><div class="sol">r = 228 ÷ 2 = <b data-count="114">114</b> pm</div>`)}</div>
      </div>`)}

    <section class="c1-track c1-trk2" id="c22Track">
      <div class="c1-stage c1-tstage">
        <div class="c1-thead">
          <div><span class="kick">الشريط الدوري</span><h3 id="c22Title">نصف القطر الذري عبر <span class="acc">الدورة الثانية</span></h3></div>
          <div class="c1-tctl"><div class="c1-seg" id="c22Prop"><button type="button" data-p="r" class="on">نصف القطر</button><button type="button" data-p="en">السالبية</button></div><button type="button" class="play" data-play2="c22Track">شغّل</button></div>
        </div>
        <div class="c1-strips">
          <div class="c1-strip" id="c22S1" dir="ltr"><span class="c1-stl">الدورة 2: من اليسار إلى اليمين</span><div class="c1-row"></div><div class="c1-tarrow"><i></i><b></b></div></div>
          <div class="c1-strip" id="c22S2" dir="ltr"><span class="c1-stl">المجموعة 1: من أعلى إلى أسفل</span><div class="c1-row"></div><div class="c1-tarrow"><i></i><b></b></div></div>
        </div>
        <div class="c1-tinfo glass" id="c22Info" aria-live="polite"></div>
        <p class="c1-tnote">قيم نصف القطر تقريبية بالبيكومتر (pm)، وقيم السالبية من مقياس باولنج كما في شكل (16).</p>
      </div>
    </section>

    ${sec("band-cream",`${head("التدرّج خلال المجموعة · ص 126",`كلما نزلنا… <span class="acc">كبرت الذرة</span>`)}
      <div class="cols">
        <div>
          ${co("act","تدريب (1)",`<p>بالاستعانة بالشكل المقابل، قارن بين ${Z(3,"Li")} و${Z(11,"Na")} و${Z(19,"K")} في عدد مستويات الطاقة الرئيسية وقيمة نصف القطر الذري. ماذا تستنتج؟</p>${reveal("اكشف الحل",`<table class="ex-table rt"><tr><td>${Z(3,"Li")}</td><td>مستويان · ${L("152 pm")}</td></tr><tr><td>${Z(11,"Na")}</td><td>3 مستويات · ${L("186 pm")}</td></tr><tr><td>${Z(19,"K")}</td><td>4 مستويات · ${L("227 pm")}</td></tr></table><p>بزيادة عدد مستويات الطاقة الرئيسية في المجموعة <mark>يزداد</mark> نصف القطر الذري.</p>`)}`)}
          <p class="rv">بصورة عامة وبفرض عدم وجود استثناءات، كلما انتقلنا عبر المجموعة من أعلى إلى أسفل (بزيادة العدد الذري) يزداد عدد مستويات الطاقة الرئيسية، فيزداد <mark>تأثير الحجب</mark>، وتقلّ قوة جذب النواة لإلكترونات المستوى الخارجي؛ لذلك <strong>يزداد نصف القطر الذري</strong>.</p>
          ${co("def","الحجب",`<p>انخفاض تأثير شحنة النواة على الإلكترونات الخارجية نتيجة وجود <mark>إلكترونات داخلية</mark> تحدّ من قوة جذب النواة.</p>`)}
        </div>
        <div>${fig("c22_group_radius.jpg","عناصر المجموعة الأولى: الليثيوم 152 pm، الصوديوم 186 pm، البوتاسيوم 227 pm.","أنصاف أقطار الليثيوم والصوديوم والبوتاسيوم")}
          ${fig("c22_shield2.jpg","شكل (14): الإلكترونات الداخلية تحجب جذب النواة عن الإلكترونات الخارجية.","تأثير الحجب")}
          ${co("act","تدريب (2)",`<p>لديك العناصر الافتراضية ${L("<sub>5</sub>X , <sub>13</sub>A , <sub>31</sub>Z")} (بفرض عدم وجود استثناءات): ما العنصر الذي له أكبر نصف قطر ذري (X – Z)؟ وما الذي له أصغر نصف قطر (X – A)؟</p>${reveal("اكشف الحل",`<p>العناصر الثلاثة في المجموعة نفسها (13). أكبر نصف قطر: <mark>Z</mark> لأن عدد مستويات طاقته الرئيسية أكبر (4)، فيزداد الحجب وتقلّ قوة جذب النواة. أصغر نصف قطر بين X و A: <mark>X</mark>.</p>`)}`)}
        </div>
      </div>`)}

    ${sec("band-cream c1-alt",`${head("التدرّج خلال الدورة · ص 127–128",`كلما اتجهنا يميناً… <span class="acc">صغرت الذرة</span>`)}
      ${co("act","تدريب (3)",`<p>أكمل الجدول لعناصر الدورة الثانية، ثم استنتج.</p>`)}
      ${table(["وجه المقارنة",...PER2.map(e=>Z(e.z,e.s)),Z(10,"Ne")],[["الترتيب حسب المستويات الرئيسية",...PER2.map(e=>L(e.sh.replace(/,/g,", "))),L("2, 8")],["عدد مستويات الطاقة الرئيسية",...PER2.map(()=>"2"),"2"],["شحنة النواة",...PER2.map(e=>L("+"+e.z)),L("+10")]],"c1-mid c1-wide")}
      <div class="cols">
        <div>
          ${co("imp","نستنتج",`<p>بزيادة العدد الذري في الدورة يبقى عدد مستويات الطاقة الرئيسية <mark>ثابتاً</mark>، بينما شحنة النواة <mark>تزداد</mark>.</p>`)}
          <p class="rv">بصورة عامة وبفرض عدم وجود استثناءات، كلما انتقلنا عبر الدورة من اليسار إلى اليمين يزيد كل عنصر عن الذي يسبقه ببروتون، فتزداد شحنة النواة وتزداد قوة جذبها لإلكترونات المستوى الخارجي، بينما يبقى تأثير الحجب ثابتاً (لعدم زيادة مستويات الطاقة الرئيسية)، <strong>فيقلّ نصف القطر الذري</strong>.</p>
        </div>
        <div>${fig("c22_period_radius.jpg","شكل (15): يقلّ نصف القطر الذري خلال الدورة من اليسار إلى اليمين.","تدرج نصف القطر خلال الدورة")}
          ${co("act","تدريب (4)",`<p>لديك العناصر الافتراضية ${L("<sub>3</sub>X , <sub>9</sub>A , <sub>10</sub>Z")}: ما العنصر الأصغر نصف قطر (X – A)؟ والأكبر (X – Z)؟ وما اسم مجموعة العنصر الأكبر نصف قطر؟</p>${reveal("اكشف الحل",`<p>الأصغر بين X و A: <mark>A</mark> لأن شحنة نواته أكبر في الدورة نفسها. الأكبر بين X و Z: <mark>X</mark>، ومجموعته <strong>فلزات الأقلاء</strong>.</p>`)}`)}
        </div>
      </div>
      ${co("law","دعنا نلخّص",`<ol class="c1-ol"><li>يزداد نصف القطر الذري تدريجياً خلال المجموعة من أعلى إلى أسفل.</li><li>يقلّ نصف القطر الذري تدريجياً خلال الدورة من اليسار إلى اليمين.</li><li>مجموعة فلزات الأقلاء لها أكبر نصف قطر ذري في دورتها.</li><li>مجموعة الغازات النبيلة لها أصغر نصف قطر ذري في دورتها (كما في الكتاب).</li></ol>`)}`)}

    ${sec("band-dark",`${head("السالبية الكهربائية · ص 129",`شدّ الحبل <span class="acc">بين الذرات</span>`)}
      <div class="cols">
        <div>
          ${co("act","نشاط",`<p>طبّق لعبة شدّ الحبل مع زميلك: من سيسحب الحبل باتجاهه بقوة أكبر؟ من الفائز؟ ولماذا؟</p>`)}
          <p class="rv">كما في النشاط، فإن جذب الإلكترونات بين الذرات المترابطة إما أن يكون متساوياً، أو تكون إحداهما أقوى فتجذب الإلكترونات نحوها بشكل أكبر.</p>
          ${co("def","تعريف",`<p><strong>السالبية الكهربائية:</strong> مقياس قدرة الذرة على <mark>جذب الإلكترونات نحوها</mark> من ذرة أخرى مرتبطة معها برابطة كيميائية.</p><p class="c1-small">تُقاس بـ<strong>مقياس باولنج</strong>، وهو الأكثر شيوعاً.</p>`)}
        </div>
        ${fig("c22_tug.jpg","لعبة شدّ الحبل: الأقوى يجذب الحبل نحوه.","يدان تشدان حبلاً","c1-mfig")}
      </div>
      ${fig("c22_en_table.jpg","شكل (16): قيم السالبية الكهربائية حسب مقياس باولنج. (قيمة البورون الصحيحة 2.0، وقد طُبعت 1.5 في الكتاب.)","قيم السالبية الكهربائية للعناصر","c1-wfig")}
      ${co("imp","علّل",`<p>بصورة عامة الغازات النبيلة ليس لها قيم سالبية كهربائية.</p><p><b>لأن</b> الغازات النبيلة <mark>مستقرة</mark> وغالباً لا تكوّن روابط كيميائية.</p>`)}`)}

    ${sec("band-cream",`${head("التدرّج في السالبية · ص 130",`عكس اتجاه <span class="acc">نصف القطر</span>`)}
      <div class="cols">
        <div>
          <h3 class="c1-h3 rv">خلال المجموعة</h3>
          <p class="rv">كلما انتقلنا من أعلى إلى أسفل (بزيادة العدد الذري) تزداد مستويات الطاقة الرئيسية فيزداد تأثير الحجب، وتقلّ قوة جذب النواة للإلكترونات <strong>فتقلّ السالبية الكهربائية</strong>.</p>
          ${co("act","تدريب (5)",`<p>لديك العناصر الافتراضية ${L("<sub>8</sub>X , <sub>16</sub>A , <sub>34</sub>Z")}: ما الأقل سالبية (X – Z)؟ وما الأعلى (X – A)؟</p>${reveal("اكشف الحل",`<p>الأقل سالبية: <mark>Z</mark> لأن مستويات طاقته أكثر فيزداد الحجب. الأعلى: <mark>X</mark>.</p>`)}`)}
        </div>
        <div>
          <h3 class="c1-h3 rv">خلال الدورة</h3>
          <p class="rv">كلما انتقلنا من اليسار إلى اليمين تزداد شحنة النواة وتزداد قوة جذبها للإلكترونات، بينما تبقى درجة الحجب ثابتة، <strong>فتزداد السالبية الكهربائية</strong>.</p>
          ${co("act","تدريب (6)",`<p>لديك العناصر الافتراضية ${L("<sub>9</sub>M , <sub>4</sub>X , <sub>5</sub>Z")}: ما الأقل سالبية (X – M)؟ والأعلى (Z – M)؟ وما اسم مجموعة كلٍّ منهما؟</p>${reveal("اكشف الحل",`<p>الأقل: <mark>X</mark> (مجموعة فلزات الأقلاء الأرضية). الأعلى: <mark>M</mark> لأن شحنة نواته أكبر في الدورة نفسها (مجموعة الهالوجينات).</p>`)}`)}
        </div>
      </div>
      ${co("law","دعنا نلخّص",`<ol class="c1-ol"><li>تقلّ السالبية الكهربائية تدريجياً خلال المجموعة من أعلى إلى أسفل.</li><li>تزداد السالبية الكهربائية تدريجياً خلال الدورة من اليسار إلى اليمين.</li><li>مجموعة فلزات الأقلاء لها أقل سالبية كهربائية في دورتها.</li><li>مجموعة الهالوجينات لها أعلى سالبية كهربائية.</li><li>الفلور ${L("(F)")} أعلى العناصر سالبية، والفرانسيوم ${L("(Fr)")} أقلها.</li><li>الغازات النبيلة بصورة عامة ليس لها قيم سالبية كهربائية.</li></ol>`)}`)}

    <section class="band band-imm"><img class="bg" src="${A}c22_sustain.jpg" alt="" loading="lazy"><div class="in">
      ${head("التنمية المستدامة · ص 132",`ترتيب الإلكترونات… <span class="acc">ومدن المستقبل</span>`)}
      <div class="glass c1-gtext rv"><p>أي تغيير بسيط في ترتيب الإلكترونات داخل الذرة يمكن أن يؤدي إلى تغيّر كبير في خواص المادة وسلوكها؛ لأن الإلكترونات، وخاصة <mark>إلكترونات التكافؤ</mark>، هي المسؤولة عن تكوين الروابط والتفاعل مع المواد الأخرى. لذلك يستطيع العلماء تصميم مواد أعلى كفاءة في نقل الطاقة وتسريع التفاعلات، مثل المواد الموصلة منخفضة الفقد والمحفزات التي تسرّع التفاعلات الصناعية عند درجات حرارة أقل، فيقلّ استهلاك الوقود والانبعاثات، وتتحسّن كفاءة الخلايا الشمسية وتنقية الهواء.</p>
      <p>ويسهم ذلك في تحقيق <strong>الهدف 11</strong> (مدن ومستوطنات بشرية آمنة وقادرة على الصمود ومستدامة) و<strong>الهدف 13</strong> (إجراءات عاجلة لمواجهة تغيّر المناخ).</p></div>
    </div></section>

    ${qaBand("c22",124,133,123,132)}`;
  }

  /* =====================================================================
     أسئلة «أنت الكيميائي» بعناوين الكتاب
     أنواع: mcq | tf | term | multi | open
     ===================================================================== */
  const T = {chem:"علم الكيمياء", matter:"المادة", atom:"الذرة", exc:"الذرة المثارة", st:"الذرة المستقرة", cloud:"السحابة الإلكترونية", orb:"الأفلاك الذرية",
    n:"عدد الكم الرئيسي", l:"عدد الكم الزاوي", auf:"مبدأ أوفباو", mad:"قاعدة مادلنج", law:"القانون الدوري", grp:"المجموعة", per:"الدورة", rmet:"نصف القطر الذري الفلزي", rnon:"نصف القطر الذري اللافلزي", ie:"طاقة التأين", en:"السالبية الكهربائية", el:"العنصر"};
  const QA = {
    c11:[
      {t:"term", tag:"اكتب المصطلح العلمي", q:"اكتب المصطلح العلمي الذي تدل عليه كل عبارة من العبارات الآتية:", rows:[
        {s:"العلم الذي يدرس تركيب المادة وخواصها والتغيّرات التي تطرأ عليها، والطاقة المصاحبة لهذه التغيّرات.", a:T.chem},
        {s:"كل ما له كتلة ويشغل حيّزاً من الفراغ.", a:T.matter},
        {s:"الجزء الأصغر من العنصر ويحتفظ بخواص ذلك العنصر.", a:T.atom}], extra:[T.el]},
      {t:"open", tag:"علّل", q:"علّل تعليلاً علمياً سليماً: يوصف علم الكيمياء بـ«العلم المركزي».", a:"لما له من <mark>دور محوري</mark> في الربط بين فروع العلوم الطبيعية مثل الفيزياء والأحياء والجيولوجيا."},
      {t:"mcq", tag:"اختر الإجابة الصحيحة", q:"أيّ مما يلي يُعدّ مادة؟", opts:["الهواء","الضوء","الصوت","الحرارة"], a:0, why:"الهواء له كتلة ويشغل حيّزاً، أما الضوء والصوت والحرارة فصور من الطاقة."}
    ],
    c12:[
      {t:"term", tag:"اكتب المصطلح العلمي", q:"اكتب المصطلح العلمي الذي تدل عليه كل عبارة:", rows:[
        {s:"الذرة التي امتصت كمية معيّنة من الطاقة مما أدى إلى انتقال إلكترون أو أكثر من مستوى طاقة أقل إلى مستوى طاقة أعلى.", a:T.exc},
        {s:"الذرة عندما تكون طاقة إلكتروناتها أقل ما يمكن، بحيث تترتّب في مستويات الطاقة وفق الترتيب الإلكتروني الأكثر استقراراً.", a:T.st}], extra:[T.cloud,T.orb]},
      {t:"multi", tag:"أكمل", q:"أكمل العبارات التالية بما تراه مناسباً:", parts:[
        {s:"1. تتكوّن الذرة من نواة تحتوي على نوعين من الجسيمات الأساسية هما:", opts:["البروتونات والنيوترونات","البروتونات والإلكترونات","الإلكترونات والنيوترونات"], a:0},
        {s:"2. اختار بور في نموذجه أبسط الذرات وهي ذرة:", opts:["الهيدروجين","الهيليوم","الليثيوم"], a:0}]},
      {t:"open", tag:"علّل", q:"علّل تعليلاً علمياً سليماً: الذرة متعادلة كهربائياً.", a:"لأن عدد الإلكترونات (السالبة) التي تدور حول النواة <mark>يساوي</mark> عدد البروتونات (الموجبة) داخل النواة."}
    ],
    c13:[
      {t:"term", tag:"اكتب المصطلح العلمي", q:"اكتب المصطلح العلمي الذي تدل عليه كل عبارة:", rows:[
        {s:"عدد يصف طاقة المستوى الرئيسي ويحدّد بُعده عن النواة.", a:T.n},
        {s:"عدد يحدّد تحت مستوى الطاقة داخل مستوى الطاقة الرئيسي، كما يحدّد شكل الفلك الذري الذي يشغله الإلكترون.", a:T.l}], extra:["عدد الكم المغناطيسي","عدد الكم المغزلي"]},
      {t:"multi", tag:"أجب عن الأسئلة", q:"في مستوى الطاقة الرئيسي n = 4:", parts:[
        {s:"1. عدد تحت مستويات الطاقة:", opts:["4","2","3","16"], a:0, ltr:1},
        {s:"2. عدد الأفلاك:", opts:["16","4","8","32"], a:0, ltr:1},
        {s:"3. أقصى عدد من الإلكترونات يمكن أن يمتلئ به هذا المستوى:", opts:["32","16","18","8"], a:0, ltr:1},
        {s:"4. قيم عدد الكم الزاوي المحتملة في هذا المستوى:", opts:["0, 1, 2, 3","1, 2, 3, 4","0, 1, 2, 3, 4","0, 1"], a:0, ltr:1}]},
      {t:"mcq", tag:"تدريب", q:"عدد الأفلاك في مستوى الطاقة الرئيسي M يساوي:", opts:["9","3","18","6"], a:0, ltr:1, why:"M ⟸ n = 3 ، وعدد الأفلاك = n² = 9 (3s و 3p و 3d)."}
    ],
    c14:[
      {t:"term", tag:"اكتب المصطلح العلمي", q:"اكتب المصطلح العلمي الذي تدل عليه كل عبارة:", rows:[
        {s:"مستويات الطاقة الرئيسية ذوات الطاقة المنخفضة تُملأ بالإلكترونات أولاً.", a:T.auf},
        {s:"تحت مستوى الطاقة الذي يكون مجموع (n + ℓ) له أقل يُملأ أولاً، فإذا تساوى المجموع فالذي له أقل n يُملأ أولاً.", a:T.mad}], extra:[T.law,T.l]},
      {t:"multi", tag:"اكتشف الخطأ", q:`كتب أحد المتعلمين الترتيب الإلكتروني للتيتانيوم ${Z(22,"Ti")} هكذا: ${cfg("1s2 2s2 2p6 3s2 3p6 3d4")}`, parts:[
        {s:"1. القاعدة التي خالفها المتعلم:", opts:["قاعدة مادلنج: 4s يُملأ قبل 3d","مبدأ أوفباو: n = 1 يُملأ أولاً","القانون الدوري"], a:0},
        {s:"2. الترتيب الإلكتروني الصحيح:", opts:["1s2 2s2 2p6 3s2 3p6 4s2 3d2","1s2 2s2 2p6 3s2 3p6 3d2 4s2 4p2","1s2 2s2 2p6 3s2 3p6 4s1 3d3","1s2 2s2 2p6 3s2 3p6 3d4"], a:0, cfg:1}]},
      {t:"mcq", tag:"تدريب", q:"أيّ تحت المستويين يُملأ بالإلكترونات أولاً: 5f أم 6p؟", opts:["6p لأن n + ℓ = 7 أقل من 8","5f لأن n أقل","يُملآن معاً لأن المجموع متساوٍ"], a:0, why:"5f: 5 + 3 = 8 ، 6p: 6 + 1 = 7 ← يُملأ 6p أولاً."}
    ],
    c15:[
      {t:"mcq", tag:"تدريب (1)", q:`الترتيب الإلكتروني للأكسجين ${Z(8,"O")} حسب مستويات الطاقة الرئيسية:`, opts:["2, 6","2, 8","2, 4, 2","6, 2"], a:0, ltr:1},
      {t:"mcq", tag:"تدريب (1)", q:`الترتيب الإلكتروني للبوتاسيوم ${Z(19,"K")} حسب مستويات الطاقة الرئيسية:`, opts:["2, 8, 8, 1","2, 8, 9","2, 8, 1, 8","2, 9, 8"], a:0, ltr:1},
      {t:"mcq", tag:"تدريب (2)", q:`الترتيب الإلكتروني للكلور ${Z(17,"Cl")} حسب تحت مستويات الطاقة:`, opts:[cfgStr(17),"1s2 2s2 2p6 3s2 3p6","1s2 2s2 2p6 3p7","1s2 2s2 2p5 3s2 3p6"], a:0, cfg:1},
      {t:"mcq", tag:"تدريب (2)", q:`ينتهي الترتيب الإلكتروني للخارصين ${Z(30,"Zn")} بتحت المستوى:`, opts:["3d10","4s2","4p2","3d8"], a:0, cfg:1, why:"1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d¹⁰"},
      {t:"mcq", tag:"تدريب (3)", q:"العدد الذري لعنصر ينتهي ترتيبه الإلكتروني بـ 3p5 يساوي:", opts:["17","15","18","13"], a:0, ltr:1, why:"2 + 2 + 6 + 2 + 5 = 17"}
    ],
    c21:[
      {t:"term", tag:"اكتب المصطلح العلمي", q:"اكتب المصطلح العلمي الذي تدل عليه كل عبارة:", rows:[
        {s:"عند ترتيب العناصر ترتيباً تصاعدياً حسب أعدادها الذرية يظهر تدرّج وتكرار دوري في خواصها الفيزيائية والكيميائية.", a:T.law},
        {s:"العمود الرأسي من العناصر في الجدول الدوري.", a:T.grp}], extra:[T.per,T.auf]},
      {t:"multi", tag:"أكمل", q:"أكمل ما يلي بما يناسبه:", parts:[
        {s:"الاسم المميز للمجموعة (1):", opts:["فلزات الأقلاء","فلزات الأقلاء الأرضية","الهالوجينات","الغازات النبيلة"], a:0},
        {s:"الاسم المميز للمجموعة (2):", opts:["فلزات الأقلاء الأرضية","فلزات الأقلاء","الهالوجينات","الغازات النبيلة"], a:0},
        {s:"عدد المجموعات في الجدول الدوري:", opts:["18","7","8","16"], a:0, ltr:1},
        {s:"الاسم المميز للمجموعة (17):", opts:["الهالوجينات","الغازات النبيلة","فلزات الأقلاء","فلزات الأقلاء الأرضية"], a:0},
        {s:"الاسم المميز للمجموعة (18):", opts:["الغازات النبيلة","الهالوجينات","فلزات الأقلاء الأرضية","فلزات الأقلاء"], a:0}]},
      {t:"multi", tag:"أجب", q:"عناصر افتراضية: القائمة (أ): Q (2, 1) ، M (2, 8, 1) ، X (2, 8, 8, 1). القائمة (ب): D (2, 8, 2) ، Z (2, 8, 3) ، G (2, 8, 4).", parts:[
        {s:"1. المشترك بين العنصرين Z و M:", opts:["لكلٍّ منهما 3 مستويات طاقة رئيسية (الدورة نفسها)","لهما عدد إلكترونات المستوى الخارجي نفسه","كلاهما من الغازات النبيلة"], a:0},
        {s:"2. وُضعت عناصر القائمة (أ) معاً لأن:", opts:["لكلٍّ منها إلكتروناً واحداً في المستوى الخارجي (مجموعة واحدة)","لها عدد مستويات الطاقة نفسه","لها الكتلة الذرية نفسها"], a:0},
        {s:"3. القائمة التي تمثل عناصر في دورة واحدة:", opts:["(ب)","(أ)"], a:0},
        {s:"4. القائمة التي تمثل عناصر في مجموعة واحدة:", opts:["(أ)","(ب)"], a:0}]},
      {t:"open", tag:"استنتج", q:"لاحظ عالم كيمياء أن الكلور (غاز) والفلور (غاز) واليود (صلب) والبروم (سائل) تُظهر سلوكاً كيميائياً متشابهاً رغم اختلاف بعض خواصها الفيزيائية. استنتج السبب.", a:`لتشابه <mark>تركيبها الإلكتروني</mark>؛ إذ ينتهي بـ ${cfg("np5")} (7 إلكترونات في المستوى الخارجي)، فهي تقع في المجموعة نفسها (17: الهالوجينات).`}
    ],
    c22:[
      {t:"term", tag:"اكتب المصطلح العلمي", q:"اكتب المصطلح العلمي الذي تدل عليه كل عبارة:", rows:[
        {s:"نصف المسافة بين نواتي ذرتين متماثلتين بينهما رابطة كيميائية.", a:T.rnon},
        {s:"مقدار الطاقة اللازمة لنزع أضعف إلكترون ارتباطاً بالنواة من ذرة متعادلة في الحالة الغازية.", a:T.ie}], extra:[T.en,T.rmet]},
      {t:"multi", tag:"محقق العناصر", q:"حصلت على بطاقة عنصر مجهول: يقع في الدورة 4، سالبيته الكهربائية منخفضة، ينتهي ترتيبه الإلكتروني بـ 4s².", parts:[
        {s:"هوية العنصر:", opts:["الكالسيوم Ca","البوتاسيوم K","المغنيسيوم Mg","الخارصين Zn"], a:0},
        {s:"اسم مجموعته:", opts:["فلزات الأقلاء الأرضية","فلزات الأقلاء","الهالوجينات","الغازات النبيلة"], a:0}]},
      {t:"tf", tag:"ضع علامة (✓) أو (✗)", q:"حدّد العبارة الصحيحة وغير الصحيحة (بفرض عدم وجود استثناءات):", rows:[
        {s:"يزداد نصف القطر الذري خلال المجموعة من أعلى إلى أسفل.", ok:true, why:"يزداد عدد المستويات فيزداد الحجب وتقلّ قوة الجذب."},
        {s:"تزداد السالبية الكهربائية خلال المجموعة من أعلى إلى أسفل.", ok:false, why:"بل تقلّ؛ لزيادة الحجب وضعف جذب النواة."},
        {s:"الفلور أعلى عناصر الجدول الدوري في السالبية الكهربائية.", ok:true, why:"قيمته 4.0 على مقياس باولنج."},
        {s:"يقلّ نصف القطر الذري خلال الدورة من اليسار إلى اليمين.", ok:true, why:"تزداد شحنة النواة مع ثبات الحجب."}]}
    ]
  };

  const INLINE = {
    c11sort:{t:"tf", rows:[
      {s:"الكتاب الذي بين يديك", ok:true, why:"له كتلة ويشغل حيّزاً."},
      {s:"الهواء الذي تتنفّسه", ok:true, why:"خليط من الغازات، له كتلة ويشغل حيّزاً."},
      {s:"الضوء", ok:false, why:"صورة من صور الطاقة، ليست له كتلة."},
      {s:"زميلك الذي يجلس بجانبك", ok:true, why:"مكوّن من عدة مواد."},
      {s:"الصوت", ok:false, why:"طاقة تنتقل في الأوساط، وليس مادة."},
      {s:"الماء في الكأس", ok:true, why:"سائل له كتلة ويشغل حيّزاً."}], shuffleRows:1},
    c12act:{t:"multi", parts:[
      {s:"شحنة البروتون:", opts:["موجبة (+)","سالبة (−)","متعادلة (±)"], a:0},
      {s:"مكان البروتون:", opts:["داخل النواة","حول النواة"], a:0},
      {s:"شحنة النيوترون:", opts:["متعادلة (±)","موجبة (+)","سالبة (−)"], a:0},
      {s:"مكان النيوترون:", opts:["داخل النواة","حول النواة"], a:0},
      {s:"شحنة الإلكترون:", opts:["سالبة (−)","موجبة (+)","متعادلة (±)"], a:0},
      {s:"مكان الإلكترون:", opts:["حول النواة في مستويات الطاقة","داخل النواة"], a:0}]}
  };

  /* =====================================================================
     تقويم نهاية الوحدة الأولى — ص 133–138 (PDF 134–139)
     ===================================================================== */
  const TERMS15 = [T.chem,T.matter,T.atom,T.exc,T.st,T.cloud,T.orb,T.n,T.l,T.auf,T.mad,T.law,T.grp,T.per,T.rmet];
  const REV = [
    {h:"السؤال الأول", ins:"اختر الإجابة الصحيحة لكل عبارة من العبارات الآتية، وذلك بوضع علامة (✓) في المربع المقابل لها:", items:[
      {t:"mcq", q:"1. في ذرة ما، الإلكترونات الأكثر ارتباطاً بالنواة هي إلكترونات مستوى الطاقة الرئيسي الذي يُرمز له بالرمز:", opts:["K","L","M","N"], a:0, ltr:1, why:"المستوى K (n = 1) هو الأقرب إلى النواة."},
      {t:"mcq", q:"2. إحدى التسميات التالية لتحت مستويات الطاقة غير صحيحة:", opts:["3f","3s","2p","3d"], a:0, cfg:1, why:"في n = 3 تكون قيم ℓ = 0, 1, 2 فقط (3s, 3p, 3d)، فلا يوجد 3f."},
      {t:"mcq", q:"3. مجموع عدد الأفلاك الكلي في مستوى الطاقة الرئيسي الثاني (n = 2) يساوي:", opts:["4","2","5","16"], a:0, ltr:1, why:"عدد الأفلاك = n² = 2² = 4"},
      {t:"mcq", q:"4. إذا كانت قيمة (n = 3) و(ℓ = 0) لإلكترون المستوى الخارجي في ذرة عنصر ما، فإن ترتيبه الإلكتروني حسب تحت مستويات الطاقة:", opts:["1s2 2s2 2p6 3s1","1s2 2s2 2p1","1s2 2s2 2p6 3s2 3p1","1s2 2s2 2p6 3p1"], a:0, cfg:1, why:"n = 3 و ℓ = 0 تعني تحت المستوى 3s."}]},
    {h:"السؤال الثاني", ins:"ضع علامة (✓) أمام العبارة الصحيحة وعلامة (✗) أمام العبارة غير الصحيحة فيما يلي:", items:[
      {t:"tf", rows:[
        {s:"1. يُملأ تحت مستوى الطاقة (4s) بالإلكترونات قبل تحت مستوى الطاقة (4p).", ok:true, why:"4s: n + ℓ = 4 ، 4p: n + ℓ = 5."},
        {s:"2. رتّب مندليف العناصر في أعمدة بحسب تزايد العدد الذري.", ok:false, why:"رتّبها في صفوف أفقية بحسب تزايد الكتل الذرية."}]}]},
    {h:"السؤال الثالث", ins:"اكتب المصطلح العلمي الذي تدل عليه كل عبارة من العبارات الآتية (اختر من القائمة):", items:[
      {t:"tsel", bank:TERMS15, rows:[
        {s:"1. العلم الذي يدرس تركيب المادة وخواصها والتغيّرات التي تطرأ عليها، والطاقة المصاحبة لهذه التغيّرات.", a:T.chem},
        {s:"2. كل ما له كتلة ويشغل حيّزاً من الفراغ.", a:T.matter},
        {s:"3. الجزء الأصغر من العنصر ويحتفظ بخواص ذلك العنصر.", a:T.atom},
        {s:"4. الذرة التي امتصت كمية معيّنة من الطاقة مما أدى إلى انتقال إلكترون أو أكثر من مستوى طاقة أقل إلى مستوى طاقة أعلى.", a:T.exc},
        {s:"5. الذرة عندما تكون طاقة إلكتروناتها أقل ما يمكن، بحيث تترتّب في مستويات الطاقة وفق الترتيب الإلكتروني الأكثر استقراراً.", a:T.st},
        {s:"6. مناطق الفراغ المحيط بالنواة، والتي يُحتمل وجود الإلكترون فيها في كل الاتجاهات.", a:T.cloud},
        {s:"7. مناطق داخل السحابة الإلكترونية، يزداد احتمال وجود الإلكترون فيها.", a:T.orb},
        {s:"8. عدد يصف طاقة المستوى الرئيسي ويحدّد بُعده عن النواة.", a:T.n},
        {s:"9. عدد يحدّد تحت مستوى الطاقة داخل مستوى الطاقة الرئيسي، كما يحدّد شكل الفلك الذري الذي يشغله الإلكترون.", a:T.l},
        {s:"10. مستويات الطاقة الرئيسية ذوات الطاقة المنخفضة تُملأ بالإلكترونات أولاً.", a:T.auf},
        {s:"11. تحت مستوى الطاقة الذي يكون مجموع (n + ℓ) له أقل يُملأ أولاً، فإذا تساوى المجموع فالذي له أقل n يُملأ أولاً.", a:T.mad},
        {s:"12. عند ترتيب العناصر تصاعدياً حسب أعدادها الذرية يظهر تدرّج وتكرار دوري في خواصها الفيزيائية والكيميائية.", a:T.law},
        {s:"13. العمود الرأسي من العناصر في الجدول الدوري.", a:T.grp},
        {s:"14. الصف الأفقي من العناصر في الجدول الدوري.", a:T.per},
        {s:"15. نصف المسافة بين نواتي ذرتين متجاورتين في التركيب البلوري للعنصر.", a:T.rmet}]}]},
    {h:"السؤال الرابع", ins:"أكمل العبارات التالية بما تراه مناسباً:", items:[
      {t:"multi", parts:[
        {s:"1. تزداد طاقة المستوى الرئيسي كلما …… عن النواة.", opts:["ابتعد","اقترب"], a:0},
        {s:"2. إذا كانت (n = 3) و(ℓ = 0) فإن رمز تحت مستوى الطاقة هو:", opts:["3s","3p","3d","2s"], a:0, cfg:1},
        {s:"3. ينتهي الترتيب الإلكتروني لعنصر الصوديوم (Na، العدد الذري 11) بتحت مستوى الطاقة:", opts:["3s1","2p6","3p1","4s1"], a:0, cfg:1}]}]},
    {h:"السؤال الخامس", ins:"قارن بين كلٍّ مما يلي:", items:[
      {t:"grid", cols:["وجه المقارنة","مستوى الطاقة الرئيسي الأول","مستوى الطاقة الرئيسي الرابع"], rows:[
        {h:"الرمز", cells:[{a:"K",opts:["K","L","M","N"]},{a:"N",opts:["K","L","M","N"]}]},
        {h:"البعد عن النواة (أقرب – أبعد)", cells:[{a:"أقرب",opts:["أقرب","أبعد"]},{a:"أبعد",opts:["أقرب","أبعد"]}]},
        {h:"طاقة المستوى (أقل – أكبر)", cells:[{a:"أقل",opts:["أقل","أكبر"]},{a:"أكبر",opts:["أقل","أكبر"]}]}]},
      {t:"grid", cols:["وجه المقارنة","قيمة n","قيمة ℓ","عدد الأفلاك","عدد الإلكترونات"], rows:[
        {h:"4d", hc:1, cells:[{a:"4",opts:["2","3","4"]},{a:"2",opts:["0","1","2","3"]},{a:"5",opts:["1","3","5","7"]},{a:"10",opts:["2","6","10","14"]}]},
        {h:"2p", hc:1, cells:[{a:"2",opts:["1","2","3"]},{a:"1",opts:["0","1","2"]},{a:"3",opts:["1","3","5"]},{a:"6",opts:["2","6","10"]}]}]},
      {t:"grid", cols:["وجه المقارنة","خلال الدورة من اليسار إلى اليمين","خلال المجموعة من أعلى إلى أسفل"], rows:[
        {h:"نصف القطر الذري (الحجم الذري)", cells:[{a:"يقل",opts:["يقل","يزداد","ثابت"]},{a:"يزداد",opts:["يقل","يزداد","ثابت"]}]},
        {h:"السالبية الكهربائية", cells:[{a:"تزداد",opts:["تزداد","تقل","ثابتة"]},{a:"تقل",opts:["تزداد","تقل","ثابتة"]}]},
        {h:"قوة جذب النواة", cells:[{a:"تزداد",opts:["تزداد","تقل","ثابتة"]},{a:"تقل",opts:["تزداد","تقل","ثابتة"]}]},
        {h:"تأثير الحجب", cells:[{a:"ثابت",opts:["ثابت","يزداد","يقل"]},{a:"يزداد",opts:["ثابت","يزداد","يقل"]}]}]}]},
    {h:"السؤال السادس", ins:"علّل لما يأتي تعليلاً علمياً سليماً:", items:[
      {t:"open", q:"1. يُملأ تحت مستوى الطاقة (3d) بـ (10) إلكترونات فقط.", a:"لأن تحت المستوى d يحتوي على <mark>5 أفلاك</mark>، وكل فلك يمتلئ بإلكترونين كحد أقصى (5 × 2 = 10)."},
      {t:"open", q:"2. يُملأ تحت مستوى الطاقة (4s) بالإلكترونات قبل تحت مستوى الطاقة (3d).", a:"لأن مجموع (n + ℓ) لـ 4s يساوي 4 وهو <mark>أقل</mark> من مجموعه لـ 3d الذي يساوي 5 (قاعدة مادلنج)."},
      {t:"open", q:"3. يزداد نصف القطر الذري للعناصر تدريجياً خلال المجموعة من أعلى إلى أسفل بزيادة العدد الذري (بفرض عدم وجود استثناءات).", a:"لزيادة عدد مستويات الطاقة الرئيسية، فيزداد <mark>تأثير الحجب</mark> وتقلّ قوة جذب النواة لإلكترونات المستوى الخارجي."},
      {t:"open", q:"4. تقلّ السالبية الكهربائية للعناصر تدريجياً خلال المجموعة الواحدة كلما انتقلنا من أعلى إلى أسفل (بفرض عدم وجود استثناءات).", a:"لزيادة مستويات الطاقة الرئيسية فيزداد تأثير الحجب، وتقلّ <mark>قوة جذب النواة</mark> للإلكترونات."}]},
    {h:"السؤال السابع", ins:"لديك العناصر الافتراضية التالية: "+L("<sub>21</sub>M , <sub>12</sub>X , <sub>8</sub>Z")+" المطلوب:", items:[
      {t:"multi", parts:[
        {s:"اسم العنصر X (العدد الذري 12):", opts:["المغنيسيوم","الصوديوم","الألومنيوم","الكالسيوم"], a:0},
        {s:"الرمز الحقيقي للعنصر Z (العدد الذري 8):", opts:["O","N","F","S"], a:0, ltr:1},
        {s:"الترتيب الإلكتروني للعنصر X حسب مستويات الطاقة الرئيسية:", opts:["2, 8, 2","2, 10","2, 8, 1, 1","2, 2, 8"], a:0, ltr:1},
        {s:"الترتيب الإلكتروني للعنصر M حسب تحت مستويات الطاقة:", opts:["1s2 2s2 2p6 3s2 3p6 4s2 3d1","1s2 2s2 2p6 3s2 3p6 3d3","1s2 2s2 2p6 3s2 3p6 4s1 3d2","1s2 2s2 2p6 3s2 3p6 4s2 4p1"], a:0, cfg:1}]}]}
  ];
  const ORD = ["الأول","الثاني","الثالث","الرابع","الخامس","السادس","السابع"];
  function LREV(){
    return `${hero({img:"c1rev_lab.jpg", kick:"تقويم نهاية الوحدة الأولى · "+UNIT, h1:`تقويم <span class="acc">الوحدة الأولى</span>`,
      sub:"اختبر نفسك في أسئلة الكتاب نفسها. كل إجابة تُصحَّح على الشاشة فوراً، والخيارات تُبعثر في كل محاولة.",
      learn:["سبعة أسئلة بعناوين الكتاب (ص 133–138)","تصحيح فوري ودرجة نهائية","زر «أعد الاختبار» يعيد بعثرة الخيارات"],
      chips:[{v:7,l:"أسئلة من الكتاب"},{v:15,l:"مصطلحاً في السؤال الثالث"}], cta:"ابدأ التقويم ↓"})}
    <div class="c1-score" id="c1Score"><span>الدرجة: <b id="c1Ok">0</b> / <b id="c1Tot">0</b></span><span class="c1-small">أجبت عن <b id="c1Done">0</b></span><button type="button" class="c1-btn" id="c1Reset">أعد الاختبار</button></div>
    ${REV.map((q,i)=>sec(i%2?"band-cream c1-alt":"band-cream",`${i===0?'<div id="c1Start"></div>':""}<div class="kick">ص ${[133,134,134,136,136,137,138][i]}</div>
      <h2 class="h2 rv">السؤال <span class="acc">${ORD[i]}</span></h2><p class="lead rv">${q.ins}</p>
      <div class="c1-rq" data-rq="${i}"></div>`)).join("")}
    ${sec("band-dark",`<div class="c1-final rv" id="c1Final"><h2 class="h2">نتيجتك <span class="acc" id="c1Pct">0%</span></h2><p class="lead">أكمل الإجابة عن كل الأسئلة، ثم راجع الدروس التي أخطأت في أسئلتها.</p>
      <div class="c1-links">${[["c11","(1-1) علم الكيمياء"],["c12","(1-2) تطور النماذج الذرية"],["c13","(1-3) أعداد الكَم"],["c14","(1-4) قواعد الترتيب الإلكتروني"],["c15","(1-5) تطبيقات"],["c21","(2-1) تطوّر الجدول الدوري"],["c22","(2-2) الميول الدورية"]].map(([id,t])=>`<a href="#lessons/${id}">${t}</a>`).join("")}</div>
      <p class="endnote">صفحات التقويم في الكتاب: <a href="#book/134">ص 133</a> ← <a href="#book/139">ص 138</a> · إعداد: أ. بروج م. شعيب</p></div>`)}`;
  }
  const PAGES = {c11:L11,c12:L12,c13:L13,c14:L14,c15:L15,c21:L21,c22:L22,c1rev:LREV};

  /* =====================================================================
     محرّك الأسئلة: يصحّح على الشاشة ويبعثر الخيارات
     ===================================================================== */
  function optHTML(t,it){ return it.cfg?cfg(t):it.ltr?L(t):esc(t); }
  function Score(){ const m=new Map(); let onChange=null; return {
    reg(k){ if(!m.has(k)) m.set(k,null); }, set(k,v){ if(m.get(k)===null||m.get(k)===undefined){ m.set(k,v); onChange&&onChange(); } },
    get total(){ return m.size; }, get ok(){ let n=0; m.forEach(v=>{ if(v===true) n++; }); return n; }, get done(){ let n=0; m.forEach(v=>{ if(v!==null) n++; }); return n; },
    on(f){ onChange=f; } }; }
  let KEY=0; const key=()=>"k"+(++KEY);
  function renderItem(it, p, sc){
    const reg=k=>{ sc&&sc.reg(k); return k; }, mark=(k,v)=>{ sc&&sc.set(k,v); };
    if(it.t==="mcq"){
      const k=reg(key()); const opts=shuffle(it.opts.map((t,i)=>({t,ok:i===it.a})));
      p.innerHTML=`<p class="c1-q">${it.q}</p><div class="choices c1-ch">${opts.map((o,i)=>`<button type="button" data-i="${i}" class="${it.cfg||it.ltr?"":"ar"}">${optHTML(o.t,it)}</button>`).join("")}</div>${it.why?`<div class="ans">${it.why.match(/[a-z0-9]/i)&&!/[\u0600-\u06FF]/.test(it.why)?L(esc(it.why)):it.why}</div>`:""}`;
      if(!it.q) p.querySelector(".c1-q").remove();
      const bs=p.querySelectorAll(".choices button");
      bs.forEach(b=>b.onclick=()=>{ const o=opts[+b.dataset.i]; b.classList.add(o.ok?"ok":"bad"); mark(k,o.ok);
        bs.forEach(x=>{ if(opts[+x.dataset.i].ok) x.classList.add("ok"); }); const a=p.querySelector(".ans"); if(a) a.classList.add("show"); });
    }
    else if(it.t==="tf"){
      const rows=it.shuffleRows?shuffle(it.rows):it.rows;
      p.innerHTML=`${it.q?`<p class="c1-q">${it.q}</p>`:""}<div class="tf">${rows.map((x,i)=>`<div class="row" data-i="${i}" data-k="${reg(key())}"><span class="s">${x.s}</span><button type="button" data-v="1" aria-label="صحيحة">✓</button><button type="button" data-v="0" aria-label="غير صحيحة">✗</button></div><div class="ans" data-a="${i}"><strong>${x.ok?"صحيحة":"غير صحيحة"}:</strong> ${x.why||""}</div>`).join("")}</div>`;
      p.querySelectorAll(".tf .row").forEach(row=>{ const i=+row.dataset.i;
        row.querySelectorAll("button").forEach(b=>b.onclick=()=>{ const good=(b.dataset.v==="1")===rows[i].ok; b.classList.add(good?"ok":"bad"); mark(row.dataset.k,good);
          if(!good) row.querySelector(`button[data-v="${rows[i].ok?1:0}"]`).classList.add("ok"); p.querySelector(`.ans[data-a="${i}"]`).classList.add("show"); }); });
    }
    else if(it.t==="term"){
      const bank=it.rows.map(r=>r.a).concat(it.extra||[]);
      p.innerHTML=`${it.q?`<p class="c1-q">${it.q}</p>`:""}${it.rows.map((r,i)=>`<div class="c1-term" data-i="${i}" data-k="${reg(key())}"><p><b>${i+1}.</b> ${r.s}</p><div class="choices c1-ch">${shuffle(bank).map(t=>`<button type="button" class="ar" data-t="${esc(t)}">${esc(t)}</button>`).join("")}</div></div>`).join("")}`;
      p.querySelectorAll(".c1-term").forEach(row=>{ const r=it.rows[+row.dataset.i]; const bs=row.querySelectorAll("button");
        bs.forEach(b=>b.onclick=()=>{ const ok=b.dataset.t===r.a; b.classList.add(ok?"ok":"bad"); mark(row.dataset.k,ok); bs.forEach(x=>{ if(x.dataset.t===r.a) x.classList.add("ok"); else if(!x.classList.contains("bad")) x.classList.add("dim"); }); }); });
    }
    else if(it.t==="tsel"){
      p.innerHTML=it.rows.map((r,i)=>`<div class="c1-tsel" data-k="${reg(key())}" data-i="${i}"><p>${r.s}</p><select aria-label="المصطلح ${i+1}"><option value="">— اختر المصطلح —</option>${shuffle(it.bank).map(t=>`<option>${esc(t)}</option>`).join("")}</select><span class="c1-fb"></span></div>`).join("");
      p.querySelectorAll(".c1-tsel").forEach(row=>{ const r=it.rows[+row.dataset.i], sel=row.querySelector("select"), fb=row.querySelector(".c1-fb");
        sel.onchange=()=>{ if(!sel.value) return; const ok=sel.value===r.a; row.classList.remove("ok","bad"); row.classList.add(ok?"ok":"bad"); fb.innerHTML=ok?"✓":`✗ الصحيح: <b>${esc(r.a)}</b>`; mark(row.dataset.k,ok); }; });
    }
    else if(it.t==="multi"){
      p.innerHTML=`${it.q?`<p class="c1-q">${it.q}</p>`:""}${it.parts.map((pt,i)=>`<div class="c1-part" data-i="${i}" data-k="${reg(key())}"><p>${pt.s}</p><div class="choices c1-ch"></div></div>`).join("")}`;
      p.querySelectorAll(".c1-part").forEach(row=>{ const pt=it.parts[+row.dataset.i]; const opts=shuffle(pt.opts.map((t,i)=>({t,ok:i===pt.a})));
        const box=row.querySelector(".choices"); box.innerHTML=opts.map((o,i)=>`<button type="button" data-i="${i}" class="${pt.cfg||pt.ltr?"":"ar"}">${optHTML(o.t,pt)}</button>`).join("");
        const bs=box.querySelectorAll("button"); bs.forEach(b=>b.onclick=()=>{ const o=opts[+b.dataset.i]; b.classList.add(o.ok?"ok":"bad"); mark(row.dataset.k,o.ok); bs.forEach(x=>{ if(opts[+x.dataset.i].ok) x.classList.add("ok"); }); }); });
    }
    else if(it.t==="grid"){
      p.innerHTML=`<div class="c1-tw"><table class="c1-t c1-grid"><thead><tr>${it.cols.map(c=>`<th>${c.replace("ℓ",'<i class="c1-l">ℓ</i>')}</th>`).join("")}</tr></thead><tbody>${it.rows.map((r,ri)=>`<tr><th>${r.hc?cfg(r.h):r.h}</th>${r.cells.map((c,ci)=>`<td data-k="${reg(key())}" data-r="${ri}" data-c="${ci}"><select aria-label="${esc(r.h)}"><option value="">—</option>${shuffle(c.opts).map(o=>`<option>${esc(o)}</option>`).join("")}</select></td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
      p.querySelectorAll("td[data-k]").forEach(td=>{ const c=it.rows[+td.dataset.r].cells[+td.dataset.c], sel=td.querySelector("select");
        sel.onchange=()=>{ if(!sel.value) return; const ok=sel.value===c.a; td.classList.remove("ok","bad"); td.classList.add(ok?"ok":"bad"); if(!ok) td.setAttribute("data-fix",c.a); else td.removeAttribute("data-fix"); mark(td.dataset.k,ok); }; });
    }
    else if(it.t==="open"){
      const k=sc?reg(key()):null;
      p.innerHTML=`${it.q&&sc?`<p class="c1-q">${it.q}</p>`:""}<div class="c1-rev"><button type="button" class="c1-btn ghost" data-rev>اكشف الإجابة</button><div class="ans"><p><strong>الإجابة:</strong> ${it.a}</p>${sc?`<div class="c1-self"><span>قارن إجابتك:</span><button type="button" data-s="1">أصبت ✓</button><button type="button" data-s="0">لم أصب ✗</button></div>`:""}</div></div>`;
      p.querySelector("[data-rev]").onclick=function(){ this.nextElementSibling.classList.add("show"); this.remove(); };
      if(sc) p.querySelectorAll(".c1-self button").forEach(b=>b.onclick=()=>{ mark(k,b.dataset.s==="1"); b.classList.add(b.dataset.s==="1"?"ok":"bad"); b.parentNode.querySelectorAll("button").forEach(x=>x.disabled=true); });
    }
  }
  function buildQA(host, items){
    items.forEach((it,k)=>{
      const d=document.createElement("div"); d.className="qa rv"; const id="c1qa"+(++KEY);
      d.innerHTML=`<button class="qa-h" type="button" aria-expanded="false" aria-controls="${id}"><span class="qa-tag">${it.tag}</span><span class="qa-q">${it.q||""}</span><span class="qa-plus" aria-hidden="true">+</span></button><div class="qa-p" id="${id}"></div>`;
      host.appendChild(d);
      const panel=d.querySelector(".qa-p"); renderItem(Object.assign({},it,{q:it.t==="open"?"":""}), panel, null);
      d.querySelector(".qa-h").onclick=function(){ const o=d.classList.toggle("open"); this.setAttribute("aria-expanded",o); };
    });
  }

  /* =====================================================================
     تفاعلات الدروس
     ===================================================================== */
  function countUp(el){
    const to=parseFloat(el.dataset.count), dec=+el.dataset.dec||0;
    if(reduce||!isFinite(to)){ el.textContent=isFinite(to)?to.toFixed(dec):el.textContent; return; }
    const t0=performance.now(), D=1200;
    (function f(now){ const k=clamp((now-t0)/D,0,1), e=1-Math.pow(1-k,3); el.textContent=(to*e).toFixed(dec); if(k<1) requestAnimationFrame(f); })(t0);
  }
  function setNum(el,v,dec){ el.dataset.count=v; el.dataset.dec=dec||0; countUp(el); }
  const timers=[]; function later(f,ms){ const t=setTimeout(f,ms); timers.push(t); return t; }
  function clearTimers(){ while(timers.length) clearTimeout(timers.pop()); }

  // مسار تمرير لاصق عام: يرجع نسبة التقدّم 0..1
  function trackP(app,track){ const ar=app.getBoundingClientRect(), tr=track.getBoundingClientRect(); const span=Math.max(1,tr.height-app.clientHeight); return clamp((ar.top-tr.top)/span,0,1); }
  function trackTop(app,track){ return track.getBoundingClientRect().top-app.getBoundingClientRect().top+app.scrollTop; }
  function playTrack(app,track,btn,ctx){
    if(ctx.anim){ cancelAnimationFrame(ctx.anim); ctx.anim=0; btn.textContent="شغّل"; return; }
    const top=trackTop(app,track), span=track.offsetHeight-app.clientHeight;
    let p0=trackP(app,track); if(p0>=0.98||app.scrollTop<top-app.clientHeight*0.4) p0=0;
    if(reduce){ app.scrollTop=top+span*0.999; return; }
    const D=(1-p0)*ctx.dur, t0=performance.now(); btn.textContent="إيقاف";
    (function f(now){ const k=clamp((now-t0)/Math.max(1,D),0,1); app.scrollTop=top+span*(p0+(1-p0)*k); if(k<1) ctx.anim=requestAnimationFrame(f); else { ctx.anim=0; btn.textContent="شغّل"; } })(t0);
  }

  /* (1-1) */
  function initC11(root){
    const lis=root.querySelectorAll("#c11Steps li"), obs=root.querySelector("#c11Obs"), btn=root.querySelector("#c11Play");
    btn.onclick=()=>{ clearTimers(); lis.forEach(l=>l.classList.remove("on")); obs.classList.remove("show");
      if(reduce){ lis.forEach(l=>l.classList.add("on")); obs.classList.add("show"); return; }
      lis.forEach((l,i)=>later(()=>{ l.classList.add("on"); l.querySelectorAll("[data-count]").forEach(countUp); },i*850));
      later(()=>obs.classList.add("show"),lis.length*850+150); };
  }
  /* (1-2) — مسرح نموذج بور */
  function initStory(app,root,trackId){
    const track=root.querySelector("#"+trackId); if(!track) return null;
    const cards=[...track.querySelectorAll(".c1-scard")], layers=[...track.querySelectorAll(".c1-layer")];
    const dots=track.querySelector("[data-dots]"), btn=track.querySelector("[data-play]");
    const labs=[...track.querySelectorAll(".c1-lb")], dts=[...track.querySelectorAll(".c1-dot")], lines=[...track.querySelectorAll(".c1-al line")], legs=[...track.querySelectorAll(".c1-leg li")];
    track.style.setProperty("--steps",cards.length);
    dots.innerHTML=cards.map((_,i)=>`<button type="button" aria-label="الخطوة ${i+1}" data-i="${i}"></button>`).join("");
    const ctx={anim:0,dur:9000}; let cur=-1;
    function show(i){ if(i===cur) return; cur=i; const c=cards[i];
      cards.forEach((x,k)=>x.classList.toggle("on",k===i));
      layers.forEach(l=>l.classList.toggle("on",l.dataset.l===c.dataset.l));
      const n=+c.dataset.n; [labs,dts,lines,legs].forEach(arr=>arr.forEach((e,k)=>{ e.classList.toggle("hl",k===n); e.classList.toggle("mute",n>=0&&k!==n); }));
      dots.querySelectorAll("button").forEach((b,k)=>b.classList.toggle("on",k===i)); }
    function render(){ const p=trackP(app,track); show(clamp(Math.floor(p*cards.length*0.999),0,cards.length-1)); }
    dots.querySelectorAll("button").forEach(b=>b.onclick=()=>{ const i=+b.dataset.i, span=track.offsetHeight-app.clientHeight; app.scrollTop=trackTop(app,track)+span*((i+0.5)/cards.length); });
    btn.onclick=()=>playTrack(app,track,btn,ctx);
    render(); return {render, stop(){ if(ctx.anim) cancelAnimationFrame(ctx.anim); }};
  }
  /* (1-3) */
  function initC13(root){
    const rows=[...root.querySelectorAll("#c13Addr .c1-arow")], ab=root.querySelector("#c13AddrPlay");
    ab.onclick=()=>{ clearTimers(); rows.forEach(r=>r.classList.remove("on")); rows.forEach((r,i)=>later(()=>r.classList.add("on"),reduce?0:i*800)); };
    // سلّم المستويات
    const info=root.querySelector("#c13LvInfo"), rungs=[...root.querySelectorAll(".c1-rung")];
    function lv(i){ rungs.forEach((r,k)=>r.classList.toggle("on",k===i)); const n=i+1;
      info.innerHTML=`<b>المستوى ${LEVELS[i]}</b> ← ${L("n = "+n)}. ${n===1?"الأقرب إلى النواة والأقل طاقة والأصغر حجماً.":n===7?"الأبعد عن النواة والأعلى طاقة والأكبر حجماً بين المستويات المعروفة.":"أبعد عن النواة وأعلى طاقة من المستوى "+LEVELS[i-1]+"."}`; }
    rungs.forEach((r,i)=>r.onclick=()=>lv(i)); lv(0);
    // المستكشف
    const rowsBox=root.querySelector("#c13Rows"), seg=[...root.querySelectorAll("#c13Exp .c1-seg button")];
    const eSym=root.querySelector("#c13Sym"), eSub=root.querySelector("#c13Sub"), eOrb=root.querySelector("#c13Orb"), eEl=root.querySelector("#c13El");
    function setN(n){ seg.forEach(b=>b.classList.toggle("on",+b.dataset.n===n));
      rowsBox.innerHTML=[0,1,2,3].slice(0,n).map(l=>{ const s="spdf"[l], no=2*l+1; return `<div class="c1-er" style="--d:${l}"><span class="c1-erl">ℓ = ${l}</span><span class="c1-ers">${n}${s}</span><span class="c1-orbs">${"<i></i>".repeat(no)}</span><span class="c1-ere">${no} ${no===1?"orbital":"orbitals"} · ${2*no} e⁻</span></div>`; }).join("");
      rowsBox.querySelectorAll(".c1-ere").forEach((e,l)=>{ const no=2*l+1; e.innerHTML=`<span dir="rtl">${no===1?"فلك واحد":no+" أفلاك"} · ${2*no} إلكترونات</span>`; });
      eSym.textContent=LEVELS[n-1]; setNum(eSub,n); setNum(eOrb,n*n); setNum(eEl,2*n*n); }
    seg.forEach(b=>b.onclick=()=>{ clearTimers(); setN(+b.dataset.n); });
    root.querySelector("#c13Play").onclick=()=>{ clearTimers(); [1,2,3,4].forEach((n,i)=>later(()=>setN(n),reduce?0:i*2200)); };
    setN(2);
  }
  /* (1-4) */
  function initC14(root){
    const chart=root.querySelector("#c14Chart"), boxes=[...chart.querySelectorAll(".c1-box[data-s]")], lines=[...chart.querySelectorAll(".c1-carrows line")];
    const zIn=root.querySelector("#c14Z"), zv=root.querySelector("#c14Zv"), out=root.querySelector("#c14Cfg"), el=root.querySelector("#c14El"), cnt=root.querySelector("#c14Cnt"), now=root.querySelector("#c14Now"), btn=root.querySelector("#c14Play");
    const picks=[...root.querySelectorAll("#c14Pick button")];
    function paint(list, upto, active){
      boxes.forEach(b=>{ b.classList.remove("full","part","act"); b.querySelector("i").style.width="0"; b.querySelector("u").textContent=""; });
      lines.forEach(l=>l.classList.remove("on"));
      let e=0;
      list.slice(0,upto).forEach(([s,n],k)=>{ const b=chart.querySelector(`.c1-box[data-s="${s}"]`); e+=n; if(!b) return;
        const cap=CAP[s[1]]; b.classList.add(n===cap?"full":"part"); if(k===active) b.classList.add("act");
        b.querySelector("i").style.width=(n/cap*100)+"%"; b.querySelector("u").textContent=n;
        const kk=+s[0]+LV[s[1]]; lines.forEach(l=>{ if(+l.dataset.k<=kk) l.classList.add("on"); }); });
      out.innerHTML=cfg(list.slice(0,upto).map(([s,n])=>s+n).join(" "))||"&nbsp;"; cnt.textContent=e;
      if(active>=0&&list[active]){ const s=list[active][0]; now.innerHTML=`${cfg(s)}: ${L("n + ℓ = "+s[0]+" + "+LV[s[1]]+" = "+(+s[0]+LV[s[1]]))}`; } else now.innerHTML="";
    }
    function setZ(z,anim){ clearTimers(); zIn.value=z; zv.textContent=z; picks.forEach(b=>b.classList.toggle("on",+b.dataset.z===z));
      el.innerHTML=`${Z(z,SYM[z-1])} ${NAME[z]||""}`; const list=fill(z);
      if(!anim||reduce){ paint(list,list.length,-1); return; }
      paint(list,0,-1); list.forEach((_,k)=>later(()=>paint(list,k+1,k),300+k*700)); later(()=>{ now.innerHTML="اكتمل الترتيب ✓"; },300+list.length*700); }
    picks.forEach(b=>b.onclick=()=>setZ(+b.dataset.z,true));
    zIn.oninput=()=>setZ(+zIn.value,false);
    btn.onclick=()=>setZ(+zIn.value,true);
    setZ(11,false);
    // مقارنة n+ℓ
    const sels=root.querySelectorAll("#c14Cmp select"), co=root.querySelector("#c14CmpOut");
    function cmp(){ const a=sels[0].value,b=sels[1].value, sa=+a[0]+LV[a[1]], sb=+b[0]+LV[b[1]];
      let w,why; if(a===b){ co.innerHTML="اختر تحت مستويين مختلفين."; return; }
      if(sa!==sb){ w=sa<sb?a:b; why=`لأن مجموع ${L("n + ℓ")} له أقل`; } else { w=+a[0]<+b[0]?a:b; why=`لأن المجموع متساوٍ، وقيمة ${L("n")} له أقل`; }
      co.innerHTML=`<span class="c1-f" dir="ltr">${a}: ${a[0]} + ${LV[a[1]]} = <b>${sa}</b> &nbsp;|&nbsp; ${b}: ${b[0]} + ${LV[b[1]]} = <b>${sb}</b></span><br>يُملأ ${cfg(w)} أولاً، ${why}.`; }
    sels.forEach(s=>s.onchange=cmp); cmp();
  }
  /* (1-5) */
  function shellHTML(z,shown){ const sh=shells(z)||[]; return `<div class="c1-sh" dir="ltr">${["K","L","M","N"].slice(0,Math.max(sh.length,1)).map((s,i)=>`<div class="c1-shl"><b>${s}</b><span class="c1-she">${"<i></i>".repeat(i===0?2:8)}</span><em>${shown?sh[i]||0:0}</em></div>`).join("")}</div>`; }
  function initC15(root){
    root.querySelectorAll("[data-shells]").forEach(h=>{ const z=+h.dataset.shells; h.innerHTML=shellHTML(z,true); lightShell(h,z,shells(z).reduce((a,b)=>a+b,0)); });
    const box=root.querySelector("#c15Shell"), seg=[...root.querySelectorAll("#c15Shell + .c1-ctl .c1-seg button")]; let cz=11;
    function setS(z,anim){ clearTimers(); cz=z; seg.forEach(b=>b.classList.toggle("on",+b.dataset.z===z)); box.innerHTML=`<p class="c1-shz">${Z(z,SYM[z-1])} ${NAME[z]} — <b class="c1-f" dir="ltr">${shells(z).join(" , ")}</b></p>`+shellHTML(z,!anim);
      if(!anim||reduce){ lightShell(box,z,z); return; } for(let e=1;e<=z;e++) later(()=>lightShell(box,z,e),e*160); }
    seg.forEach(b=>b.onclick=()=>setS(+b.dataset.z,true)); root.querySelector("#c15ShellPlay").onclick=()=>setS(cz,true); setS(11,false);
    // المختبر
    const zIn=root.querySelector("#c15Z"), zt=root.querySelector("#c15Zt"), s=root.querySelector("#c15S"), nm=root.querySelector("#c15N"), sh=root.querySelector("#c15Sh"), cf=root.querySelector("#c15Cf"), bars=root.querySelector("#c15Bars"), note=root.querySelector("#c15Note");
    let playing=false;
    function setZ(z){ zIn.value=z; zt.textContent=z; s.textContent=SYM[z-1]; nm.textContent=NAME[z]; const shl=shells(z);
      sh.innerHTML=shl?L(shl.join(" , ")):'<span class="c1-small">يُكتفى في الكتاب بالعناصر حتى العدد الذري 20</span>';
      const list=fill(z); cf.innerHTML=cfg(list.map(([a,n])=>a+n).join(" "));
      bars.innerHTML=list.map(([a,n])=>{ const cap=CAP[a[1]]; return `<div class="c1-bar ${a[1]}"><span class="c1-bl">${a.replace(/(\d)([spdf])/,"$1$2")}</span><span class="c1-bt"><i style="width:${n/cap*100}%"></i></span><b>${n}/${cap}</b></div>`; }).join("");
      note.innerHTML=(z===24||z===29)?`تنبيه: الترتيب الفعلي لـ ${L(SYM[z-1])} استثناء (${cfg(z===24?"4s1 3d5":"4s1 3d10")})، ولا يُطلب في هذا الدرس.`:`آخر تحت مستوى: ${cfg(list[list.length-1][0]+list[list.length-1][1])} · مجموع الإلكترونات = ${z}`; }
    zIn.oninput=()=>{ stop(); setZ(+zIn.value); };
    root.querySelector("#c15Prev").onclick=()=>{ stop(); setZ(Math.max(1,+zIn.value-1)); };
    root.querySelector("#c15Next").onclick=()=>{ stop(); setZ(Math.min(36,+zIn.value+1)); };
    const pb=root.querySelector("#c15Play");
    function stop(){ if(playing){ playing=false; clearTimers(); pb.textContent="شغّل"; } }
    pb.onclick=()=>{ if(playing){ stop(); return; } playing=true; pb.textContent="إيقاف"; let z=+zIn.value>=36?1:+zIn.value;
      if(reduce){ setZ(36); stop(); return; } (function step(){ setZ(z); if(z<36&&playing){ z++; later(step,650); } else stop(); })(); };
    setZ(11);
    // من النهاية إلى العدد الذري
    const rs=root.querySelector("#c15RS"), rn=root.querySelector("#c15RN"), sum=root.querySelector("#c15RSum");
    function fillN(){ const cap=CAP[rs.value[1]]; const keep=+rn.value||1; rn.innerHTML=Array.from({length:cap},(_,i)=>`<option${i+1===Math.min(keep,cap)?" selected":""}>${i+1}</option>`).join(""); }
    function calc(){ const idx=ORDER.indexOf(rs.value), n=+rn.value; const parts=ORDER.slice(0,idx).map(x=>CAP[x[1]]).concat([n]); const z=parts.reduce((a,b)=>a+b,0);
      sum.innerHTML=`<div>${cfg(ORDER.slice(0,idx).map(x=>x+CAP[x[1]]).concat([rs.value+n]).join(" "))}</div><div class="c1-f c1-big" dir="ltr">${parts.join(" + ")} = <b data-count="${z}">${z}</b></div><div>العدد الذري = <b>${z}</b> ← ${Z(z,SYM[z-1])} ${NAME[z]||""}</div>`;
      sum.querySelectorAll("[data-count]").forEach(countUp); }
    rs.onchange=()=>{ fillN(); calc(); }; rn.onchange=calc; rn.innerHTML=""; rn.value=""; fillN(); rn.value="5"; calc();
  }
  function lightShell(host,z,e){ const sh=shells(z)||[]; const lv=[...host.querySelectorAll(".c1-shl")]; let left=e;
    lv.forEach((l,i)=>{ const cap=sh[i]||0, n=Math.max(0,Math.min(cap,left)); left-=n; l.querySelectorAll("i").forEach((d,k)=>d.classList.toggle("on",k<n)); const em=l.querySelector("em"); if(em) em.textContent=n; }); }
  /* (2-1) */
  function initC21(root){
    const host=root.querySelector("#c21Cards"); let mode="m";
    function draw(){ const arr=CARDS.slice().sort((a,b)=>mode==="st"?(a.st===b.st?a.m-b.m:a.st==="صلب"?-1:1):mode==="z"?a.z-b.z:a.m-b.m);
      host.innerHTML=arr.map(c=>`<div class="c1-ecard ${c.st==="سائل"?"liq":""}"><span class="c1-ez">${mode==="z"?c.z:""}</span><b>${c.s}</b><span class="c1-en2">${c.n}</span><span class="c1-em">${c.m}</span><span class="c1-est">${c.st} · ${c.c}</span></div>`).join(""); }
    root.querySelectorAll("[data-sort]").forEach(b=>b.onclick=()=>{ mode=b.dataset.sort; root.querySelectorAll("[data-sort]").forEach(x=>x.classList.toggle("on",x===b)); draw(); });
    draw();
    // الجدول الدوري
    const pt=root.querySelector("#c21PT"), info=root.querySelector("#c21Info"), leg=root.querySelector("#c21Leg");
    let html=""; for(let z=1;z<=118;z++){ const p=pos(z); const r=p.f?(p.f===6?10:11):p.p+1, c=p.f?p.c:p.g;
      html+=`<button type="button" class="c1-pe" data-z="${z}" style="grid-row:${r};grid-column:${c}"><i>${z}</i>${SYM[z-1]}</button>`; }
    html+=`<span class="c1-pmark" style="grid-row:7;grid-column:3">57–71</span><span class="c1-pmark" style="grid-row:8;grid-column:3">89–103</span>`;
    for(let g=1;g<=18;g++) html+=`<span class="c1-pg" style="grid-row:1;grid-column:${g}">${g}</span>`;
    pt.innerHTML=html;
    const GN={1:"فلزات الأقلاء",2:"فلزات الأقلاء الأرضية",17:"الهالوجينات",18:"الغازات النبيلة"};
    const LEG={g:[["g1","1: فلزات الأقلاء"],["g2","2: فلزات الأقلاء الأرضية"],["g17","17: الهالوجينات"],["g18","18: الغازات النبيلة"]],
      p:[["p1","الدورة 1 (عنصران)"],["p2","2 و3 (8 عناصر)"],["p4","4 و5 (18 عنصراً)"],["p6","6 و7 (32 عنصراً)"]],
      c:[["cM","فلزات (يسار الخط المتعرّج)"],["cm","أشباه فلزات (على جانبي الخط)"],["cn","لافلزات (يمين الخط)"],["cu","خواص غير مؤكدة"]]};
    function setMode(m){ root.querySelectorAll("[data-mode]").forEach(x=>x.classList.toggle("on",x.dataset.mode===m));
      pt.querySelectorAll(".c1-pe").forEach(b=>{ const z=+b.dataset.z, p=pos(z); b.className="c1-pe";
        if(m==="g"){ if(p.g&&GN[p.g]&&!(z===1)) b.classList.add("g"+p.g); }
        else if(m==="p"){ const per=p.p||p.f; b.classList.add("p"+(per===1?1:per<=3?2:per<=5?4:6)); }
        else b.classList.add("c"+cat(z)); });
      leg.innerHTML=LEG[m].map(([c,t])=>`<span><i class="c1-pe ${c}"></i>${t}</span>`).join(""); }
    root.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>setMode(b.dataset.mode)); setMode("g");
    pt.addEventListener("click",e=>{ const b=e.target.closest(".c1-pe"); if(!b) return; pt.querySelectorAll(".sel").forEach(x=>x.classList.remove("sel")); b.classList.add("sel");
      const z=+b.dataset.z, p=pos(z), per=p.p||p.f, sh=shells(z);
      const catT={M:"فلز",n:"لافلز",m:"شبه فلز",u:"خواصه غير مؤكدة"}[cat(z)];
      info.innerHTML=`<div class="c1-pinfo"><span class="c1-ptile"><i>${z}</i><b>${SYM[z-1]}</b></span><div><p><b>${NAME[z]||SYM[z-1]}</b> · العدد الذري ${z} · ${catT}</p><p>الدورة <b>${per}</b> · ${p.g?`المجموعة <b>${p.g}</b>${GN[p.g]&&z!==1?" ("+GN[p.g]+")":""}`:"من سلسلة "+(p.f===6?"اللانثانيدات":"الأكتينيدات")}</p>${sh?`<p>الترتيب حسب المستويات الرئيسية: ${L(sh.join(" , "))} ← عدد المستويات = رقم الدورة (${sh.length})</p>`:z<=36?`<p>${cfg(cfgStr(z))}</p>`:""}</div></div>`; });
  }
  /* (2-2) — الشريط الدوري */
  function initC22(app,root){
    const track=root.querySelector("#c22Track"); const S=[root.querySelector("#c22S1"),root.querySelector("#c22S2")], DATA=[PER2,GRP1];
    const title=root.querySelector("#c22Title"), infoEl=root.querySelector("#c22Info"), btn=root.querySelector("[data-play2]");
    let prop="r", cur="", ctx={anim:0,dur:12000};
    function build(){ S.forEach((st,si)=>{ const d=DATA[si], max=prop==="r"?265:4.0;
      st.querySelector(".c1-row").innerHTML=d.map((e,k)=>{ const v=prop==="r"?e.r:e.en; return `<div class="c1-tile" data-k="${k}"><span class="c1-tz">${e.z}</span><b>${e.s}</b><span class="c1-tbar"><i style="height:${(v/max*100).toFixed(1)}%"></i></span><em>${prop==="r"?v+" pm":v.toFixed(prop==="r"?0:(v===0.79?2:1))}</em></div>`; }).join("");
      const ar=st.querySelector(".c1-tarrow b"); ar.textContent = si===0 ? (prop==="r"?"يقلّ نصف القطر →":"تزداد السالبية →") : (prop==="r"?"يزداد نصف القطر من أعلى إلى أسفل":"تقلّ السالبية من أعلى إلى أسفل"); }); cur=""; }
    function render(){ const p=trackP(app,track); const ph=p<0.5?0:1, q=ph===0?p/0.5:(p-0.5)/0.5; const d=DATA[ph], k=clamp(Math.floor(q*d.length*0.999),0,d.length-1);
      const keyv=ph+"|"+k+"|"+prop; if(keyv===cur) return; cur=keyv;
      S.forEach((st,si)=>{ st.classList.toggle("act",si===ph); st.querySelectorAll(".c1-tile").forEach((t,j)=>{ t.classList.toggle("on",si===ph&&j===k); t.classList.toggle("seen",si<ph||(si===ph&&j<=k)); });
        st.querySelector(".c1-tarrow i").style.width = (si<ph?100:si===ph?((k+1)/DATA[si].length*100):0)+"%"; });
      const e=d[k];
      title.innerHTML = (prop==="r"?"نصف القطر الذري":"السالبية الكهربائية")+` عبر <span class="acc">${ph===0?"الدورة الثانية":"المجموعة الأولى"}</span>`;
      const why = ph===0 ? `شحنة النواة ${L("+"+e.z)} تزداد، وعدد المستويات ثابت (2) فيبقى الحجب ثابتاً، فتزداد قوة الجذب`+(prop==="r"?` ← <b>يقلّ نصف القطر</b>.`:` ← <b>تزداد السالبية</b>.`)
                         : `عدد مستويات الطاقة الرئيسية = ${e.sh.split(",").length} يزداد، فيزداد الحجب وتقلّ قوة الجذب`+(prop==="r"?` ← <b>يزداد نصف القطر</b>.`:` ← <b>تقلّ السالبية</b>.`);
      infoEl.innerHTML=`<div class="c1-ti"><span class="c1-ptile"><i>${e.z}</i><b>${e.s}</b></span><div><p><b>${NAME[e.z]||""}</b> · ${L(e.sh.replace(/,/g,", "))} · ${prop==="r"?`نصف القطر ≈ ${L(e.r+" pm")}`:`السالبية = ${L(String(e.en))}`}</p><p>${why}</p></div></div>`; }
    root.querySelectorAll("#c22Prop button").forEach(b=>b.onclick=()=>{ prop=b.dataset.p; root.querySelectorAll("#c22Prop button").forEach(x=>x.classList.toggle("on",x===b)); build(); render(); });
    btn.onclick=()=>playTrack(app,track,btn,ctx);
    build(); render(); return {render, stop(){ if(ctx.anim) cancelAnimationFrame(ctx.anim); }};
  }
  /* التقويم */
  function initRev(root){
    const sc=Score(); KEY=0;
    root.querySelectorAll("[data-rq]").forEach(h=>{ REV[+h.dataset.rq].items.forEach(it=>{ const d=document.createElement("div"); d.className="c1-qcard rv"; h.appendChild(d); renderItem(it,d,sc); }); });
    const ok=root.querySelector("#c1Ok"), tot=root.querySelector("#c1Tot"), done=root.querySelector("#c1Done"), pct=root.querySelector("#c1Pct");
    function upd(){ ok.textContent=sc.ok; tot.textContent=sc.total; done.textContent=sc.done; pct.textContent=Math.round(sc.ok/Math.max(1,sc.total)*100)+"%"; }
    sc.on(upd); upd();
    root.querySelector("#c1Reset").onclick=()=>{ if(window.SCIChem1) SCIChem1.mount(root.parentNode,"c1rev"); };
  }

  /* =====================================================================
     التركيب
     ===================================================================== */
  let off=null;
  function mount(app,id){
    if(off) off(); clearTimers(); KEY=0;
    app.innerHTML=`<div class="ff c1" id="c1Root" data-lesson="${id}"><div class="ff-progress"><i id="c1Bar"></i></div>${PAGES[id]()}</div>`;
    app.scrollTop=0;
    const root=app.querySelector("#c1Root"), bar=root.querySelector("#c1Bar");
    root.querySelectorAll("[data-qa]").forEach(h=>{ const it=QA[h.dataset.qa]; if(it) buildQA(h,it); });
    root.querySelectorAll("[data-inline]").forEach(h=>{ const it=INLINE[h.dataset.inline]; if(it) renderItem(it,h,null); });
    root.querySelectorAll(".c1-rev > [data-rev]").forEach(b=>b.onclick=function(){ this.nextElementSibling.classList.add("show"); this.remove(); });
    root.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{ const t=root.querySelector("#"+b.dataset.go); if(!t) return; const y=t.getBoundingClientRect().top-app.getBoundingClientRect().top+app.scrollTop-10; app.scrollTo({top:y,behavior:reduce?"auto":"smooth"}); });
    root.querySelectorAll("[data-row]").forEach(b=>b.onclick=()=>{ const r=root.querySelector("#"+b.dataset.row); if(r) r.scrollBy({left:(+b.dataset.dir)*r.clientWidth*0.8,behavior:reduce?"auto":"smooth"}); });
    const inits={c11:()=>initC11(root),c13:()=>initC13(root),c14:()=>initC14(root),c15:()=>initC15(root),c21:()=>initC21(root),c1rev:()=>initRev(root)};
    if(inits[id]) inits[id]();
    const tracks=[]; if(id==="c12") tracks.push(initStory(app,root,"c12Track")); if(id==="c22") tracks.push(initC22(app,root));
    // ظهور تدريجي + عدّ تصاعدي
    let io=null;
    const seen=el=>{ el.classList.add("on"); el.querySelectorAll("[data-count]").forEach(c=>{ if(!c.dataset.done){ c.dataset.done=1; countUp(c); } }); };
    if("IntersectionObserver" in window && !reduce){
      io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ seen(e.target); io.unobserve(e.target); } }),{root:app,rootMargin:"0px 0px -8% 0px",threshold:0.05});
      const watch=()=>root.querySelectorAll(".rv:not(.on)").forEach(el=>io.observe(el)); watch();
      root.querySelectorAll(".hero [data-count]").forEach(c=>{ c.dataset.done=1; countUp(c); });
      var mo=new MutationObserver(watch); mo.observe(root,{childList:true,subtree:true});
    } else root.querySelectorAll(".rv").forEach(seen);
    let ticking=false;
    function render(){ root.style.setProperty("--ah",app.clientHeight+"px"); const max=app.scrollHeight-app.clientHeight; bar.style.width=(max>0?app.scrollTop/max*100:0)+"%"; tracks.forEach(t=>t&&t.render()); }
    function onScroll(){ if(ticking) return; ticking=true; requestAnimationFrame(()=>{ ticking=false; if(!document.body.contains(root)){ off&&off(); return; } render(); }); }
    app.addEventListener("scroll",onScroll,{passive:true}); window.addEventListener("resize",onScroll);
    off=()=>{ app.removeEventListener("scroll",onScroll); window.removeEventListener("resize",onScroll); io&&io.disconnect(); mo&&mo.disconnect(); tracks.forEach(t=>t&&t.stop()); clearTimers(); off=null; };
    render();
  }
  window.SCIChem1 = { has:id=>!!PAGES[id], mount, ids:()=>Object.keys(PAGES), off:()=>{ if(off) off(); } };
})();

/* دمج: تسجيل دروس الكيمياء (الوحدة الأولى) في سجل الدروس المشترك. «a-chem1» في الشبكة = صفحة التقويم c1rev */
(function(){
  const Q=(window.SCI_LESSONS_QUEUE=window.SCI_LESSONS_QUEUE||[]);
  window.SCIChem1.ids().forEach(pid=>{
    const id = pid==="c1rev" ? "a-chem1" : pid;
    Q.push([id,{unit:"chem1",
      render(container){ window.SCIChem1.mount(document.getElementById("app")||container, pid); },
      destroy(){ window.SCIChem1.off(); }}]);
  });
})();
