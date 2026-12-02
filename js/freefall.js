/* السقوط الحُر [3-2] — درس سردي: التمرير (أو زر «شغّل») يحرّك الزمن t.
   JS/CSS خالص، يعمل دون اتصال عبر file://. */
(function(){
  const G = 9.8, T = 2.0;              // g (m/s²) والزمن الكلي للسقوط (s)
  const GHOST_T = [0, 0.5, 1, 1.5];    // لقطات «مخطط الحركة المتتابع»
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  let off = null;                       // إزالة المستمعات عند إعادة التحميل

  const clamp = (x,a,b)=>Math.min(b,Math.max(a,x));
  const fmt = (x,d)=>x.toFixed(d);
  function shuffle(a){ const b=a.slice(); for(let i=b.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [b[i],b[j]]=[b[j],b[i]]; } return b; }

  const A = "assets/fall/";
  const HTML = `
  <div class="ff" id="ff">
    <div class="ff-progress"><i id="ffBar"></i></div>

    <!-- 1) الافتتاح -->
    <section class="hero" id="ffHero">
      <img class="bg" src="${A}sky.jpg" alt="">
      <div class="in">
        <a class="back" href="#lessons?u=phys">‹ الدروس</a>
        <div class="kick">الدرس [3-2] · الفيزياء — الحركة في بُعد واحد</div>
        <h1>السقوط <span class="acc">الحُر</span></h1>
        <p class="sub">ماذا يحدث لجسم يُترك ليسقط؟ مرّر الصفحة وتابع كيف تتغيّر سرعته في كل لحظة.</p>
        <div class="hero-row">
          <div class="glass learn">
            <h3>ماذا ستتعلم؟</h3>
            <ul>
              <li>التسارع في مجال الجاذبية الأرضية</li>
              <li>خصائص حركة السقوط الحُر</li>
              <li>معادلات السقوط الحُر</li>
            </ul>
          </div>
          <div class="chips">
            <div class="glass chip"><span class="num"><b data-count="9.8" data-dec="1">9.8</b><em>m/s²</em></span><span class="l">تسارع الجاذبية الأرضية g</span></div>
            <div class="glass chip"><span class="num"><b data-count="19.6" data-dec="1">19.6</b><em>m/s</em></span><span class="l">سرعة الجسم بعد 2 s من السقوط</span></div>
          </div>
        </div>
        <button class="cta" type="button" id="ffStart">ابدأ التجربة ↓</button>
      </div>
    </section>

    <!-- 2) الجاذبية -->
    <section class="band band-cream"><div class="in cols">
      <div class="rv">
        <div class="kick">من الكتاب · ص 64</div>
        <h2 class="h2">قوة تجذب كل شيء <span class="acc">نحو الأرض</span></h2>
        <p class="lead">تُعدّ <mark>الجاذبية الأرضية</mark> واحدة من القوى الأساسية التي تحكم الكون، وهي القوة التي تجذب جميع الأجسام نحو مركز الأرض.</p>
        <p>عندما تسقط قطرات المطر من السماء، أو تفلت كرة من يد لاعب، فإنها تتحرك مباشرة نحو الأسفل.</p>
        <div class="co co-note"><span class="tag">فكّر</span>
          <p>في البداية قد يبدو أن الأجسام الثقيلة تسقط أسرع من الخفيفة، وهذا ما اعتقده الفيلسوف أرسطو. <strong>لكن هل هذا صحيح؟</strong></p>
        </div>
      </div>
      <figure class="fig rv"><img src="${A}skydivers.jpg" alt="مظليون يشكّلون حلقة أفقية أثناء السقوط" loading="lazy">
        <figcaption>من الكتاب (ص 64): في العروض الجوية يسقط المظليون معاً رغم اختلاف كتلهم.</figcaption></figure>
    </div></section>

    <!-- 3) التعريف -->
    <section class="band band-imm"><img class="bg" src="${A}sky.jpg" alt="" loading="lazy">
      <div class="in cols">
        <div class="rv">
          <div class="kick">ما هو؟</div>
          <h2 class="h2">ما هو السقوط <span class="acc">الحُر</span>؟</h2>
          <div class="co co-def"><span class="tag">تعريف</span>
            <p><strong>السقوط الحُر</strong> هو حركة جسم <mark>بدون سرعة ابتدائية</mark> بتأثير <mark>ثقله فقط</mark>، مع إهمال تأثير مقاومة الهواء.</p>
          </div>
          <p class="lead" style="margin-top:.8em">في هذه الحالة تؤثّر في الجسم قوة الجاذبية فقط، ووفق القانون الثاني لنيوتن يتحرك الجسم <mark>بتسارع</mark>، أي أن السقوط الحُر حركة <mark>متسارعة</mark>.</p>
          <div class="co co-imp"><span class="tag">مهم</span>
            <p>تسارع الجاذبية الأرضية قرب سطح الأرض <span class="ltr"><strong>g = 9.8 m/s²</strong></span>، ويتّجه نحو الأسفل.</p>
          </div>
        </div>
        <figure class="fig rv"><img src="${A}apple_photo.jpg" alt="تفاحة تسقط من الشجرة" loading="lazy">
          <figcaption>الشكل (13) من الكتاب (ص 66): تفاحة تسقط سقوطاً حُراً.</figcaption></figure>
      </div></section>

    <!-- 4) المشهد المتحرّك بالتمرير -->
    <section class="ff-track" id="ffTrack" aria-label="تجربة السقوط الحُر">
      <div class="ff-stage" id="ffStage">
        <img class="ff-sky" id="ffSky" src="${A}sky.jpg" alt="">
        <div class="ff-dim" id="ffDim"></div>
        <div class="ff-ruler" id="ffRuler"></div>
        <div id="ffGhosts"></div>
        <div class="ff-gaps" id="ffGaps"></div>
        <div class="ff-shadow" id="ffShadow"></div>
        <div class="ff-start" id="ffStartLab"><span class="ltr">v₀ = 0</span> — تُترك من السكون</div>
        <img class="ff-apple" id="ffApple" src="${A}apple.png" alt="تفاحة تسقط">

        <aside class="glass ff-hud" id="ffHud">
          <h3>مرّر للأسفل أو اضغط «شغّل»</h3>
          <div class="mets">
            <div class="met"><span class="v" id="mT">0.00</span><span class="u">s</span><span class="n">الزمن t</span></div>
            <div class="met"><span class="v" id="mV">0.0</span><span class="u">m/s</span><span class="n">السرعة v</span></div>
            <div class="met"><span class="v" id="mY">0.0</span><span class="u">m</span><span class="n">الإزاحة Δy</span></div>
          </div>
          <div class="hud-g"><span>التسارع الثابت</span><span class="ltr">g = 9.8 m/s²</span></div>
          <div class="hud-law">v = g t &nbsp;&nbsp;،&nbsp;&nbsp; Δy = ½ g t²</div>
          <div class="hud-ctl">
            <button class="play" type="button" id="ffPlay">شغّل</button>
            <input type="range" id="ffSlider" min="0" max="1000" value="0" aria-label="الزمن t">
          </div>
        </aside>
        <div class="glass ff-note" id="ffNote">
          <b>مخطط الحركة المتتابع:</b> الصور متتالية كل نصف ثانية، والمسافة بينها تزداد بنسبة
          <span class="ltr"><b>1 : 3 : 5 : 7</b></span> — لأن التسارع ثابت فتزداد السرعة بمقدار <span class="ltr"><b>9.8 m/s</b></span> كل ثانية.
        </div>
      </div>
    </section>

    <!-- 5) القوانين والمثال -->
    <section class="band band-cream"><div class="in">
      <div class="kick">المعادلات</div>
      <h2 class="h2 rv">معادلات السقوط <span class="acc">الحُر</span></h2>
      <p class="lead rv">في السقوط الحُر <span class="ltr">v₀ = 0</span>، فتتحوّل معادلات الحركة المتسارعة بانتظام إلى:</p>
      <div class="cols" style="align-items:start">
        <div>
          <div class="co co-law rv"><span class="tag">قانون</span>
            <div class="eq"><i>v</i> = <i>g</i> <i>t</i></div>
            <p>السرعة بعد زمن <mark>t</mark> من لحظة التحرير.</p></div>
          <div class="co co-law rv"><span class="tag">قانون</span>
            <div class="eq">Δ<i>y</i> = ½ <i>g</i> <i>t</i>²</div>
            <p>المسافة التي يقطعها الجسم <mark>رأسياً</mark> خلال زمن t.</p></div>
          <div class="co co-law rv"><span class="tag">قانون</span>
            <div class="eq"><i>v</i>² = 2 <i>g</i> Δ<i>y</i></div>
            <p>تربط السرعة بالإزاحة <mark>دون الحاجة إلى الزمن</mark>.</p></div>
        </div>
        <div>
          <div class="co co-ex rv"><span class="tag">مثال محلول</span>
            <p>أسقط أخوك الكرة من نافذة الطابق الثاني سقوطاً حُراً، فالتقطتها على بُعد <span class="ltr">3 m</span> أسفل نقطة السقوط. احسب سرعة الكرة عند التقاطها.</p>
            <span class="step">الخطوة 1: اكتب المعطيات والمطلوب</span>
            <table class="ex-table"><tr><td>السرعة الابتدائية</td><td><span class="ltr">v₀ = 0</span></td></tr><tr><td>تسارع الجاذبية الأرضية</td><td>g = 9.8 m/s²</td></tr><tr><td>الإزاحة</td><td>Δy = 3 m</td></tr><tr><td>السرعة النهائية</td><td>v = ?</td></tr></table>
            <span class="step">الخطوة 2: اختر المعادلة المناسبة وابدأ الحل</span>
            <div class="sol">v² = 2 g Δy</div>
            <div class="sol">v² = 2 × 9.8 × 3 = 58.8 m²/s²</div>
            <div class="sol">v = √58.8 ≈ <mark>7.67 m/s</mark></div>
          </div>
          <div class="co co-imp rv"><span class="tag">مهم</span>
            <p>عند قذف جسم رأسياً إلى أعلى ثم سقوطه سقوطاً حُراً، يكون مقدار سرعته أثناء الصعود <mark>مساوياً</mark> لمقدار سرعته عند النقطة نفسها أثناء الهبوط.</p></div>
        </div>
      </div>
    </div></section>

    <!-- 6) الجهاز -->
    <section class="band band-dark"><div class="in cols">
      <div class="rv">
        <div class="kick">نشاط عملي (2) · ص 65</div>
        <h2 class="h2">أيّهما يسقط <span class="acc">أولاً</span>؟</h2>
        <p class="lead">ريشة وعملة معدنية داخل أنبوبة زجاجية مغلقة بإحكام. اقلب الأنبوبة وراقب السقوط، ثم كرّر التجربة بعد تفريغ الهواء بالمضخة.</p>
        <div class="co co-act"><span class="tag">نشاط</span>
          <p><strong>الأدوات:</strong> أنبوبة زجاجية، مضخة تفريغ هواء، ريشة، عملة معدنية.</p>
          <p><strong>الخطوات:</strong> (1) ضع الريشة والعملة في الأنبوبة وأغلقها. (2) ثبّتها رأسياً وراقب أيّهما يصل أولاً. (3) فرّغها من الهواء وأعد المحاولة.</p>
        </div>
        <div class="co co-note predict"><span class="tag">توقّع</span><p>ماذا تتوقع عند تفريغ الهواء؟ <strong>اضغط البطاقات أدناه لترى النتيجة.</strong></p></div>
      </div>
      <div class="plate rv">
        <svg class="svg-w annot" viewBox="-380 0 1346 800" role="img" aria-label="الأنبوبتان: واحدة فيها هواء وأخرى مفرّغة">
          <image href="${A}tubes.png" x="0" y="0" width="586" height="800"/>
          <g>
            <line x1="-20" y1="88" x2="132" y2="84"/><circle class="d" cx="132" cy="84" r="7"/>
            <text x="-34" y="76" text-anchor="start">سدّادة</text><text x="-34" y="116" text-anchor="start">محكمة الإغلاق</text>
            <line x1="-20" y1="289" x2="140" y2="289"/><circle class="d" cx="144" cy="289" r="7"/>
            <text x="-34" y="302" text-anchor="start">ريشة</text>
            <line x1="-20" y1="526" x2="92" y2="526"/><circle class="d" cx="96" cy="526" r="7"/>
            <text x="-34" y="539" text-anchor="start">عملة معدنية</text>
            <line x1="-20" y1="700" x2="75" y2="700"/><circle class="d" cx="75" cy="700" r="7"/>
            <text x="-34" y="688" text-anchor="start">أنبوبة (1)</text><text class="sm" x="-34" y="730" text-anchor="start">فيها هواء</text>
            <line x1="606" y1="700" x2="482" y2="700"/><circle class="d" cx="482" cy="700" r="7"/>
            <text x="622" y="688" text-anchor="end">أنبوبة (2)</text><text class="sm" x="622" y="730" text-anchor="end">مُفرَّغة من الهواء</text>
            <line x1="606" y1="516" x2="452" y2="516"/><circle class="d" cx="448" cy="516" r="7"/>
            <text x="622" y="505" text-anchor="end">تصلان</text><text x="622" y="545" text-anchor="end">معاً</text>
          </g>
        </svg>
        <svg class="svg-n annot" viewBox="0 0 586 800" role="img" aria-label="الأنبوبتان مع أرقام التوضيح">
          <image href="${A}tubes.png" x="0" y="0" width="586" height="800"/>
          <g>
            <line x1="36" y1="70" x2="132" y2="84"/><circle class="d" cx="132" cy="84" r="6"/><circle class="bd" cx="36" cy="70" r="27"/><text class="bn" x="36" y="82">1</text>
            <line x1="36" y1="289" x2="140" y2="289"/><circle class="d" cx="144" cy="289" r="6"/><circle class="bd" cx="36" cy="289" r="27"/><text class="bn" x="36" y="301">2</text>
            <line x1="36" y1="526" x2="92" y2="526"/><circle class="d" cx="96" cy="526" r="6"/><circle class="bd" cx="36" cy="526" r="27"/><text class="bn" x="36" y="538">3</text>
            <line x1="36" y1="700" x2="75" y2="700"/><circle class="d" cx="75" cy="700" r="6"/><circle class="bd" cx="36" cy="700" r="27"/><text class="bn" x="36" y="712">4</text>
            <line x1="548" y1="700" x2="482" y2="700"/><circle class="d" cx="482" cy="700" r="6"/><circle class="bd" cx="548" cy="700" r="27"/><text class="bn" x="548" y="712">5</text>
            <line x1="548" y1="516" x2="452" y2="516"/><circle class="d" cx="448" cy="516" r="6"/><circle class="bd" cx="548" cy="516" r="27"/><text class="bn" x="548" y="528">6</text>
          </g>
        </svg>
        <ol class="legend"><li><b>1</b>سدّادة محكمة الإغلاق</li><li><b>2</b>ريشة</li><li><b>3</b>عملة معدنية</li><li><b>4</b>أنبوبة (1) فيها هواء</li><li><b>5</b>أنبوبة (2) مُفرَّغة من الهواء</li><li><b>6</b>الريشة والعملة تصلان معاً</li></ol>
      </div>
    </div></section>

    <!-- 7) الصف الأفقي -->
    <section class="band band-imm" id="ffCardsBand"><img class="bg" src="${A}sky.jpg" alt="" loading="lazy">
      <div class="in">
        <div class="kick">قارن</div>
        <h2 class="h2 rv">هواء · فراغ · <span class="acc">قمر</span></h2>
        <p class="lead rv">اسحب جانبياً لترى كيف يتغيّر السقوط حسب الوسط والمكان.</p>
        <div class="hrow-wrap">
          <div class="hrow" id="ffRow" tabindex="0" aria-label="بطاقات المقارنة">
            <article class="hcard"><img src="${A}air.jpg" alt="ريشة وعملة تسقطان في الهواء" loading="lazy"><div class="b">
              <h3>في <span class="acc">الهواء</span></h3>
              <div class="gval"><b data-count="9.8" data-dec="1">9.8</b><em>m/s² (تقريباً للعملة)</em></div>
              <p>مقاومة الهواء تُبطئ الريشة أكثر بكثير من العملة، فتصل <mark>العملة أولاً</mark>.</p></div></article>
            <article class="hcard"><img src="${A}vacuum.jpg" alt="ريشة وعملة داخل ناقوس زجاجي مفرَّغ" loading="lazy"><div class="b">
              <h3>في <span class="acc">الفراغ</span></h3>
              <div class="gval"><b data-count="9.8" data-dec="1">9.8</b><em>m/s² للاثنتين</em></div>
              <p>بعد تفريغ الهواء تختفي مقاومته، فيسقط الجسمان بالتسارع نفسه ويصلان <mark>معاً</mark>.</p></div></article>
            <article class="hcard"><img src="${A}moon.jpg" alt="ريشة وعملة على سطح القمر" loading="lazy"><div class="b">
              <h3>على <span class="acc">القمر</span><span class="tagpill">إثراء</span></h3>
              <div class="gval"><b data-count="1.6" data-dec="1">1.6</b><em>m/s²</em></div>
              <p>لا هواء على القمر، فتسقط الريشة والعملة معاً، لكن ببطء أكبر لأن جاذبيته أضعف (نحو سُدس جاذبية الأرض).</p></div></article>
          </div>
          <div class="hnav"><button type="button" id="rowNext" aria-label="السابق">›</button><span class="hint">3 بطاقات</span><button type="button" id="rowPrev" aria-label="التالي">‹</button></div>
        </div>
      </div></section>

    <!-- 8) تأكد من فهمك -->
    <section class="band band-cream"><div class="in">
      <div class="kick">أنت الفيزيائي</div>
      <h2 class="h2 rv">تأكد من <span class="acc">فهمك</span></h2>
      <p class="lead rv">اضغط <b>+</b> لفتح السؤال وكشف الإجابة.</p>
      <div id="ffQA"></div>
      <p class="endnote">صفحات الدرس في الكتاب: <a href="#book/65">ص 64</a> ← <a href="#book/74">ص 73</a> · <a href="#lessons?u=phys">العودة إلى دروس الفيزياء</a></p>
    </div></section>
  </div>`;

  /* ---------- أسئلة تأكد من فهمك (بعناوين الكتاب) ---------- */
  function buildQA(host){
    const items = [];
    // 1) ضع علامة (✓): اختيار من متعدد
    items.push({tag:"ضع علامة (✓)", q:"سقط جسم سقوطاً حُراً من السكون، فكانت سرعته بعد مرور 2 s تساوي:",
      render(p){
        const opts = shuffle([{t:"9.8 m/s",ok:false},{t:"19.6 m/s",ok:true},{t:"4.9 m/s",ok:false},{t:"39.2 m/s",ok:false}]);
        p.innerHTML = `<div class="choices">${opts.map((o,i)=>`<button type="button" data-i="${i}">${o.t}</button>`).join("")}</div>
          <div class="ans"><div class="eqs">v = g t = 9.8 × 2 = 19.6 m/s</div></div>`;
        const ans=p.querySelector(".ans");
        p.querySelectorAll(".choices button").forEach(b=>b.onclick=()=>{
          const o=opts[+b.dataset.i]; b.classList.add(o.ok?"ok":"bad");
          if(o.ok||true){ p.querySelectorAll(".choices button").forEach(x=>{ if(opts[+x.dataset.i].ok) x.classList.add("ok"); }); ans.classList.add("show"); }
        });
      }});
    // 2) صح أو خطأ
    items.push({tag:"ضع علامة (✓) أو (✗)", q:"حدّد العبارة الصحيحة والعبارة غير الصحيحة فيما يلي:",
      render(p){
        const st=[{s:"تتحرك الأجسام الساقطة نحو سطح الأرض بسرعة ثابتة المقدار.",ok:false,why:"السرعة تزداد بمقدار 9.8 m/s كل ثانية، فالحركة متسارعة."},
                  {s:"في الأنبوبة المفرَّغة من الهواء تصل الريشة والعملة معاً.",ok:true,why:"بغياب مقاومة الهواء يكون التسارع واحداً للجسمين."}];
        p.innerHTML = `<div class="tf">${st.map((x,i)=>`<div class="row" data-i="${i}"><span class="s">${i+1}. ${x.s}</span><button type="button" data-v="1">✓</button><button type="button" data-v="0">✗</button></div><div class="ans" data-a="${i}"><strong>${x.ok?"صحيحة":"غير صحيحة"}:</strong> ${x.why}</div>`).join("")}</div>`;
        p.querySelectorAll(".tf .row").forEach(row=>{
          const i=+row.dataset.i;
          row.querySelectorAll("button").forEach(b=>b.onclick=()=>{
            const good=(b.dataset.v==="1")===st[i].ok; b.classList.add(good?"ok":"bad");
            if(!good) row.querySelector(`button[data-v="${st[i].ok?1:0}"]`).classList.add("ok");
            p.querySelector(`.ans[data-a="${i}"]`).classList.add("show");
          });
        });
      }});
    // 3) علّل
    items.push({tag:"علّل", q:"علّل: عند ترك عملة معدنية وقطعة ورق صغيرة معاً في الهواء تصل العملة إلى الأرض أولاً.",
      render(p){ p.innerHTML = `<p><strong>الإجابة:</strong> لأن <mark>مقاومة الهواء</mark> تؤثّر في الورقة أكثر لخفّتها ومساحتها الكبيرة نسبياً، فتقلّل تسارعها وتُبطئ سقوطها. أما العملة فتأثير الهواء فيها ضعيف، فتسقط تقريباً بتسارع الجاذبية <span class="ltr">g = 9.8 m/s²</span>.</p>`; }});
    // 4) حل المسألة
    items.push({tag:"حلّ المسألة", q:"أُسقطت كرة من السكون من أعلى برج، فوصلت إلى الأرض بعد 3 s. احسب ارتفاع البرج.",
      render(p){ p.innerHTML = `<p><strong>المعطيات:</strong> <span class="ltr">v₀ = 0 ، t = 3 s ، g = 9.8 m/s²</span></p>
        <div class="ans show" style="display:block"><div class="eqs">Δy = ½ g t²</div><div class="eqs">Δy = ½ × 9.8 × 3² = 44.1 m</div><p>ارتفاع البرج يساوي تقريباً <mark>44.1 m</mark>.</p></div>`; }});
    items.forEach((it,k)=>{
      const d=document.createElement("div"); d.className="qa rv";
      d.innerHTML=`<button class="qa-h" type="button" aria-expanded="false" aria-controls="qa${k}"><span class="qa-tag">${it.tag}</span><span class="qa-q">${it.q}</span><span class="qa-plus" aria-hidden="true">+</span></button><div class="qa-p" id="qa${k}"></div>`;
      host.appendChild(d);
      const panel=d.querySelector(".qa-p"); it.render(panel);
      d.querySelector(".qa-h").onclick=function(){ const o=d.classList.toggle("open"); this.setAttribute("aria-expanded",o); };
    });
  }

  /* ---------- count-up ---------- */
  function countUp(el){
    const to=parseFloat(el.dataset.count), dec=+el.dataset.dec||0;
    if(reduce){ el.textContent=to.toFixed(dec); return; }
    const t0=performance.now(), D=1300;
    (function f(now){ const k=clamp((now-t0)/D,0,1), e=1-Math.pow(1-k,3); el.textContent=(to*e).toFixed(dec); if(k<1) requestAnimationFrame(f); })(t0);
  }

  function mount(app){
    if(off) off();
    app.innerHTML = HTML;
    app.scrollTop = 0;
    const root = app.querySelector("#ff"), $ = s=>root.querySelector(s);
    buildQA($("#ffQA"));

    /* عناصر المشهد */
    const track=$("#ffTrack"), stage=$("#ffStage"), apple=$("#ffApple"), sky=$("#ffSky"), dim=$("#ffDim"),
          ruler=$("#ffRuler"), ghostsHost=$("#ffGhosts"), gapsHost=$("#ffGaps"), shadow=$("#ffShadow"),
          startLab=$("#ffStartLab"), hud=$("#ffHud"), note=$("#ffNote"), slider=$("#ffSlider"), play=$("#ffPlay"),
          mT=$("#mT"), mV=$("#mV"), mY=$("#mY"), bar=$("#ffBar");
    const ghosts = GHOST_T.map(()=>{ const im=new Image(); im.src=A+"apple.png"; im.alt=""; im.className="ff-ghost"; ghostsHost.appendChild(im); return im; });
    const gapEls = [];
    for(let k=0;k<GHOST_T.length;k++){
      const b=document.createElement("div"); b.className="ff-gap"; gapsHost.appendChild(b);
      const l=document.createElement("div"); l.className="ff-gaplab"; gapsHost.appendChild(l);
      const c=document.createElement("div"); c.className="ff-lab"; c.textContent="t = "+fmt(GHOST_T[k],1)+" s"; gapsHost.appendChild(c);
      gapEls.push({b,l,c});
    }
    const ruleEls=[];

    let H=760, W=1000, L={}, lastKey="";
    const yAt = t => L.cy0 + (t/T)*(t/T)*(L.cyG-L.cy0);

    function layout(){
      H = app.clientHeight || 760; W = stage.clientWidth || app.clientWidth || 1000;
      root.style.setProperty("--H", H+"px");
      const narrow = W < 700;
      const ah = narrow ? clamp(H*0.1,46,62) : clamp(H*0.105,56,92);
      const aw = ah*0.91;
      const hudB = narrow ? (hud.offsetHeight||150)+16 : 0;
      const yTop = narrow ? hudB+10 : 62;
      const yGround = H*0.935;
      L = {narrow, ah, aw, x: narrow? W*0.52 : W*0.40, cy0: yTop+ah/2, cyG: yGround-ah/2, yGround, gh: ah*0.52, gw: aw*0.52};
      apple.style.width = aw+"px"; apple.style.height = ah+"px";
      ghosts.forEach(g=>{ g.style.width=L.gw+"px"; g.style.height=L.gh+"px"; });
      shadow.style.width=(aw*1.6)+"px"; shadow.style.height=(ah*0.22)+"px";
      shadow.style.transform=`translate3d(${L.x-aw*0.8}px,${yGround-ah*0.1}px,0)`;
      // المسطرة (m)
      ruler.innerHTML=""; ruleEls.length=0;
      const rx = L.x - (narrow? 74 : 120);
      const ln=document.createElement("div"); ln.className="ln"; ln.style.cssText=`left:${rx}px;top:${L.cy0}px;height:${L.cyG-L.cy0}px`; ruler.appendChild(ln);
      [0,5,10,15,19.6].forEach(m=>{
        const y=L.cy0+(m/19.6)*(L.cyG-L.cy0);
        const tk=document.createElement("div"); tk.className="tk"; tk.style.cssText=`left:${rx-14}px;top:${y-1}px`; ruler.appendChild(tk);
        const tl=document.createElement("div"); tl.className="tl"; tl.textContent=(m===19.6?"19.6":m)+" m"; tl.style.cssText=`left:${rx-(narrow?56:68)}px;top:${y-13}px;width:50px;text-align:right;direction:ltr`; ruler.appendChild(tl);
      });
      // علامات اللقطات
      GHOST_T.forEach((tk,k)=>{
        const cy=yAt(tk), e=gapEls[k];
        e.c.style.cssText=`left:${L.x+L.gw/2+10}px;top:${cy-13}px`;
        const nextT = k<GHOST_T.length-1 ? GHOST_T[k+1] : T;
        const cy2=yAt(nextT), mid=(cy+cy2)/2, dy=0.5*G*(nextT*nextT - tk*tk);
        const gx = L.x + L.aw/2 + (narrow? 66: 96);
        e.b.style.cssText=`left:${gx}px;top:${cy}px;height:${cy2-cy}px`;
        e.l.innerHTML=`Δy = <b>${fmt(dy,1)}</b> m`;
        e.l.style.cssText=`left:${gx+10}px;top:${mid-14}px`;
      });
      startLab.style.cssText=`left:${L.x+L.aw/2+14}px;top:${L.cy0-12}px`;
      note.style.top = narrow ? "8px" : (hud.offsetHeight+hud.offsetTop+14)+"px";
      lastKey="";
    }

    /* مواقع التمرير */
    function pAt(){
      const ar=app.getBoundingClientRect(), tr=track.getBoundingClientRect();
      const span=Math.max(1,tr.height-H);
      return clamp((ar.top-tr.top)/span,0,1);
    }
    const P_START=0.05, P_END=0.74;
    function render(){
      const p=pAt();
      const tp=clamp((p-P_START)/(P_END-P_START),0,1);
      const t=tp*T;
      const sp=clamp((p-0.78)/0.16,0,1);                 // مرحلة مخطط الحركة
      const key=Math.round(p*2000)+"|"+W+"|"+H;
      if(key===lastKey) return; lastKey=key;
      const cy=yAt(t), rot=reduce?0:(-7+ (t/T)*16);
      apple.style.transform=`translate3d(${L.x-L.aw/2}px,${cy-L.ah/2}px,0) rotate(${rot}deg)`;
      sky.style.transform=reduce?"none":`translate3d(0,${-tp*1.2}%,0) scale(${1+tp*0.04})`;
      dim.style.opacity=(0.22+sp*0.5).toFixed(3);
      shadow.style.opacity=(clamp((t/T-0.6)/0.4,0,1)*0.9).toFixed(3);
      mT.textContent=fmt(t,2); mV.textContent=fmt(G*t,1); mY.textContent=fmt(0.5*G*t*t,1);
      startLab.style.opacity = t<0.04 ? 1 : 0;
      GHOST_T.forEach((tk,k)=>{
        const g=ghosts[k], show = t>=tk+0.02 && t>0.02;
        g.style.transform=`translate3d(${L.x-L.gw/2}px,${yAt(tk)-L.gh/2}px,0)`;
        g.style.opacity = show ? (0.82+sp*0.18).toFixed(2) : 0;
        const e=gapEls[k], vis = show && sp>0.02;
        e.b.style.opacity=e.l.style.opacity = vis? sp.toFixed(2):0;
        e.c.style.opacity = show ? 1 : 0;
      });
      note.style.opacity = sp.toFixed(2); note.style.pointerEvents = sp>0.5?"auto":"none";
      if(L.narrow) hud.style.opacity = (1-sp).toFixed(2);
      else hud.style.opacity = 1;
      slider.value = Math.round(tp*1000);
      // شريط التقدّم العام
      const maxS=app.scrollHeight-app.clientHeight;
      bar.style.width = (maxS>0? app.scrollTop/maxS*100:0).toFixed(1)+"%";
    }
    let ticking=false;
    function onScroll(){ if(ticking) return; ticking=true; requestAnimationFrame(()=>{ ticking=false; if(!document.body.contains(root)){ off&&off(); return; } render(); }); }
    function onResize(){ layout(); render(); }
    app.addEventListener("scroll",onScroll,{passive:true});
    window.addEventListener("resize",onResize);

    /* التحكم: منزلق + زر تشغيل */
    function trackTop(){ return track.getBoundingClientRect().top - app.getBoundingClientRect().top + app.scrollTop; }
    function scrollForTp(tp){ return trackTop() + (P_START + tp*(P_END-P_START)) * (track.offsetHeight - H); }
    let anim=0;
    function stopAnim(){ if(anim){ cancelAnimationFrame(anim); anim=0; } play.textContent="شغّل"; }
    slider.addEventListener("input",()=>{ stopAnim(); app.scrollTop = scrollForTp(+slider.value/1000); });
    play.addEventListener("click",()=>{
      if(anim){ stopAnim(); return; }
      const endTop=scrollForTp(1);
      if(reduce){ app.scrollTop=endTop; return; }
      let tp0=clamp((pAt()-P_START)/(P_END-P_START),0,1);
      if(tp0>=0.995||pAt()<=0||app.scrollTop<trackTop()-H*0.4){ tp0=0; }
      app.scrollTop=scrollForTp(tp0);
      const D=(1-tp0)*4200+1, t0=performance.now(); play.textContent="إيقاف";
      (function f(now){
        const k=clamp((now-t0)/D,0,1); app.scrollTop=scrollForTp(tp0+(1-tp0)*k);
        if(k<1) anim=requestAnimationFrame(f); else stopAnim();
      })(t0);
    });
    ["wheel","touchstart","keydown"].forEach(ev=>app.addEventListener(ev,()=>{ if(anim) stopAnim(); },{passive:true}));
    $("#ffStart").onclick=()=>{ app.scrollTo({top:trackTop(),behavior:reduce?"auto":"smooth"}); };

    /* صف البطاقات */
    const row=$("#ffRow"), step=()=>row.firstElementChild.getBoundingClientRect().width+22;
    $("#rowPrev").onclick=()=>row.scrollBy({left:-step(),behavior:reduce?"auto":"smooth"});
    $("#rowNext").onclick=()=>row.scrollBy({left:step(),behavior:reduce?"auto":"smooth"});

    /* ظهور تدريجي + count-up */
    if("IntersectionObserver" in window){
      const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add("on"); io.unobserve(e.target); } }),{root:app,threshold:0.12});
      root.querySelectorAll(".rv").forEach(n=>io.observe(n));
      const io2=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ countUp(e.target); io2.unobserve(e.target); } }),{root:app,threshold:0.4});
      root.querySelectorAll("[data-count]").forEach(n=>{ io2.observe(n); });
    } else { root.querySelectorAll(".rv").forEach(n=>n.classList.add("on")); }

    off=()=>{ app.removeEventListener("scroll",onScroll); window.removeEventListener("resize",onResize); stopAnim(); off=null; };
    // نبدأ بعد تحميل الخطوط لأن ارتفاع HUD يؤثر على التخطيط
    layout(); render();
    if(document.fonts&&document.fonts.ready) document.fonts.ready.then(()=>{ layout(); render(); });
    root.querySelectorAll("img").forEach(im=>{ if(!im.complete) im.addEventListener("load",()=>{ layout(); render(); },{once:true}); });
  }

  window.SCIFreefall = { mount };
})();
