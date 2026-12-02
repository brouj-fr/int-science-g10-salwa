/* SC101 — سجل الدروس المشترك: يسجّل كل ملف دروس عارضه هنا، والموجّه في app.js يفتحه. */
(function(){
  var store = {};
  var api = {
    register: function(id, def){
      if(!id || !def || typeof def.render !== "function"){
        if(window.console) console.warn("SCI_LESSONS.register: render(container, ctx) مطلوب للدرس", id);
        return false;
      }
      store[id] = def; return true;
    },
    get: function(id){ return store[id] || null; },
    has: function(id){ return !!store[id]; },
    list: function(){ return Object.keys(store); }
  };
  var q = window.SCI_LESSONS_QUEUE || [];
  window.SCI_LESSONS = api;
  for(var i=0;i<q.length;i++){ api.register(q[i][0], q[i][1]); }
  window.SCI_LESSONS_QUEUE = { push: function(item){ api.register(item[0], item[1]); return 0; } };

  /* openBookPage(n): يفتح عارض الكتاب على الصفحة المطبوعة n (أو فهرس PDF مع {pdf:true}). */
  window.openBookPage = function(n, opts){
    n = parseInt(n,10); if(!n || n<1) n = 1;
    var pdf = (opts && opts.pdf) ? n : n + 1;
    var max = (window.SCI && SCI.bookPages) || 178;
    pdf = Math.max(1, Math.min(max, pdf));
    location.hash = "#book/" + pdf;
  };
})();
