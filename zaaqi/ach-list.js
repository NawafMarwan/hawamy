/* =====================================================================
   zaaqi/ach-list.js — «سجل إنجازات المجمع» داخل قسم «منجزاتنا» في صفحة الزعاقي
   ---------------------------------------------------------------------
   مضاف في نسخة الحوامي فقط (ليس في الأصل بمستودع every_thing).

   البيانات: نفس ملف صفحة الإنجازات في الموقع الرئيسي ‎../data/achievements.js‎
   (window.HAWAMY_ACHIEVEMENTS)، فأي درع يُضاف هناك يظهر هنا تلقائيًا.
   التصميم بهوية صفحة الزعاقي، وكل أصنافه تبدأ بـ zl- حتى لا تتعارض مع
   تنسيقات الصفحة الأصلية (القواعد في <style> بنهاية الملف بعنوان «سجل الإنجازات»).

   يبني داخل #zlAch: الأرقام ← دليل الألوان ← أبرز الإنجازات ← طريقة العرض
   (المسار/البطاقات) ← التصفية حسب سبب الجائزة ← السجل.
   يعتمد على عارض الصور في الصفحة (data-lightbox) ودالة reveal() إن وُجدت.

   يتيح للصفحة: window.ZAAQI_showAchievement(id) — يفتح تبويب «منجزاتنا»
   وينزل إلى بطاقة الإنجاز ويبرزها لحظة (يستعمله إعلان «إنجاز جديد»).
   ملاحظة: إظهار التبويب وتلميح الصور يقررهما renderAchievements() في الصفحة،
   لأن تقرير الشهر يُحمَّل بعد هذا الملف.
   ===================================================================== */
(function () {
  "use strict";
  var DATA = window.HAWAMY_ACHIEVEMENTS;
  var root = document.getElementById("zlAch");
  if (!DATA || !root) return;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text; // نص آمن، لا يُنفَّذ كشيفرة
    return e;
  }
  // حركة الظهور: دالة reveal() من الصفحة، أو إظهار مباشر إن لم توجد.
  function revealIn(container) {
    if (typeof window.reveal === "function") window.reveal(container);
    else Array.prototype.forEach.call(container.querySelectorAll(".reveal"), function (e) { e.classList.add("in-view"); });
  }
  function svg(path) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + path + '</svg>';
  }
  var ICON = {
    medal: svg('<circle cx="12" cy="9" r="6"/><path d="M15.5 14.2 17 22l-5-3-5 3 1.5-7.8"/><path d="m12 6 .9 1.9 2.1.3-1.5 1.5.4 2.1-1.9-1-1.9 1 .4-2.1L9 8.2l2.1-.3z"/>'),
    shield: svg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>'),
    trophy: svg('<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.7V17c0 .6-.5 1-1 1.2C7.8 18.8 7 20.2 7 22M14 14.7V17c0 .6.5 1 1 1.2 1.2.6 2 2 2 3.8M18 2H6v7a6 6 0 0 0 12 0z"/>'),
    star: svg('<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>'),
    heart: svg('<path d="M19.5 12.6 12 20l-7.5-7.4A4.9 4.9 0 0 1 12 6a4.9 4.9 0 0 1 7.5 6.6z"/>'),
    cal: svg('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M16 3v4M8 3v4M3 10h18"/>'),
    path: svg('<path d="M12 3v18"/><rect x="14" y="5" width="7" height="5" rx="1.5"/><rect x="3" y="13" width="7" height="5" rx="1.5"/>'),
    grid: svg('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>')
  };
  var RANKS = { 1: "المركز الأول", 2: "المركز الثاني", 3: "المركز الثالث", 11: "الترتيب الحادي عشر" };

  /* تلوين الأسماء: {a:جائزة} {i:جهة} {h:المجمع} {r:مركز} ← <span class="zl-tk zl-tk-a"> … */
  var MARK = /\{([aihr]):([^{}]+)\}/g;
  function rich(tag, cls, text) {
    var node = el(tag, cls), s = String(text || ""), last = 0, m;
    MARK.lastIndex = 0;
    while ((m = MARK.exec(s))) {
      if (m.index > last) node.appendChild(document.createTextNode(s.slice(last, m.index)));
      node.appendChild(el("span", "zl-tk zl-tk-" + m[1], m[2]));
      last = MARK.lastIndex;
    }
    if (last < s.length) node.appendChild(document.createTextNode(s.slice(last)));
    return node;
  }

  /* الأفضلية داخل السنة (رقم أصغر = أعلى) والشارة — مطابقة لصفحة الحوامي */
  function weight(it) {
    if (it.kind === "medal") return 0;
    if (it.kind === "excellence") return 0.5;
    if (it.kind === "rank") return Math.min(it.rank || 9, 4);
    if (it.kind === "distinction") return 5;
    return 6;
  }
  function badge(it) {
    if (it.kind === "medal") return { label: "وسام", tone: "gold", icon: ICON.medal };
    if (it.kind === "excellence") return { label: "درع التميز", tone: "blue", icon: ICON.shield };
    if (it.kind === "rank") {
      var tone = it.rank === 1 ? "gold" : it.rank === 2 ? "silver" : it.rank === 3 ? "bronze" : "blue";
      return { label: RANKS[it.rank] || ("الترتيب " + it.rank), tone: tone, icon: ICON.trophy, rank: true };
    }
    if (it.kind === "distinction") return { label: "شكر على التميز", tone: "sky", icon: ICON.star };
    return { label: "شكر وتقدير", tone: "sky", icon: ICON.heart };
  }
  var items = DATA.items.slice();
  function byYear(a, b) { return (b.year || -1) - (a.year || -1) || weight(a) - weight(b); }

  /* ---------- البطاقة ---------- */
  function card(it, featured) {
    var b = badge(it);
    var art = el("article", "zl-card reveal" + (featured ? " is-featured" : ""));
    art.setAttribute("data-ach-id", it.id); // للوصول إلى البطاقة من الإعلان
    if (it.images && it.images.length) {
      art.classList.add("has-media");
      var media = el("div", "zl-media");
      it.images.forEach(function (im) {
        var btn = el("button");
        btn.type = "button";
        // مسارات الصور في البيانات من جذر الموقع؛ وهذه الصفحة داخل /zaaqi/
        btn.setAttribute("data-lightbox", "../" + im.src);
        btn.setAttribute("data-caption", im.alt || "");
        btn.setAttribute("aria-label", "تكبير الصورة: " + (im.alt || ""));
        var img = el("img"); img.src = "../" + (im.thumb || im.src); img.alt = im.alt || ""; img.loading = "lazy";
        btn.appendChild(img);
        media.appendChild(btn);
      });
      art.appendChild(media);
    }
    var body = el("div", "zl-body");
    var top = el("div", "zl-top");
    var bd = el("span", "zl-badge zl-tone-" + b.tone);
    var ic = el("span", "zl-badge-ic"); ic.innerHTML = b.icon; bd.appendChild(ic);
    bd.appendChild(el("span", b.rank ? "zl-tk zl-tk-r" : null, b.label));
    top.appendChild(bd);
    var d = el("span", "zl-date"); d.innerHTML = ICON.cal; d.appendChild(document.createTextNode(it.date || ""));
    top.appendChild(d);
    body.appendChild(top);
    body.appendChild(rich("h4", null, it.title));
    if (it.issuer) body.appendChild(rich("div", "zl-issuer", it.issuer));
    if (it.description) body.appendChild(rich("p", null, it.description));
    var cat = DATA.categories[it.category];
    if (cat) body.appendChild(el("span", "zl-cat", cat));
    art.appendChild(body);
    return art;
  }

  /* ---------- الهيكل ---------- */
  root.textContent = "";
  var head = el("div", "sub-head");
  head.appendChild(el("h3", null, "سجل إنجازات المجمع"));
  head.appendChild(el("div", "rule"));
  root.appendChild(head);
  root.appendChild(el("p", "zl-intro", "ما حققه مجمع الحوامي بفضل الله من أوسمة ودروع ومراكز متقدمة منذ عام 1429هـ."));

  // الأرقام (مطابقة المعدود للعدد في العربية)
  function word(n, one, two, few, many) { var r = n % 100; return n === 1 ? one : n === 2 ? two : (r >= 3 && r <= 10) ? few : many; }
  var years = items.filter(function (x) { return x.year; }).map(function (x) { return x.year; });
  var total = items.length;
  var firsts = items.filter(function (x) { return x.rank === 1; }).length;
  var tops = items.filter(function (x) { return x.kind === "medal" || x.kind === "excellence"; }).length;
  var stats = el("div", "zl-stats");
  [
    { n: total, l: word(total, "درع", "درعان", "دروع وأوسمة", "درعًا ووسامًا"), ic: ICON.shield },
    { n: firsts, l: word(firsts, "مركز أول", "مركزان أولان", "مراكز أولى", "مركزًا أول"), ic: ICON.trophy },
    { n: tops, l: word(tops, "وسام أو درع تميز", "وسامان ودرعا تميز", "أوسمة ودروع تميز", "وسامًا ودرع تميز"), ic: ICON.medal },
    { n: years.length ? Math.min.apply(null, years) : "", l: "أقدم درع (هـ)", ic: ICON.cal }
  ].forEach(function (s) {
    var st = el("div", "zl-stat reveal");
    var ic = el("div", "zl-stat-ic"); ic.innerHTML = s.ic; st.appendChild(ic);
    st.appendChild(el("b", null, String(s.n)));
    st.appendChild(el("span", null, s.l));
    stats.appendChild(st);
  });
  root.appendChild(stats);

  // دليل الألوان
  var legend = el("div", "zl-legend");
  legend.appendChild(el("span", "zl-legend-title", "دليل الألوان:"));
  [["a", "اسم الجائزة"], ["i", "الجهة المانحة"], ["h", "اسم المجمع وحلقاته"], ["r", "المركز والترتيب"]].forEach(function (x) {
    legend.appendChild(el("span", "zl-tk zl-tk-" + x[0], x[1]));
  });
  root.appendChild(legend);

  // أبرز الإنجازات
  var feat = items.filter(function (x) { return x.featured; }).sort(function (a, b) { return a.featured - b.featured; });
  if (feat.length) {
    root.appendChild(el("h3", "zl-title", "أبرز الإنجازات"));
    var fg = el("div", "zl-feat");
    feat.forEach(function (it, i) { var c = card(it, true); if (i === 0) c.classList.add("is-hero"); fg.appendChild(c); });
    root.appendChild(fg);
  }

  // طريقة العرض والتصفية
  root.appendChild(el("h3", "zl-title", "سجل الدروع"));
  var VIEW_KEY = "zaaqi-ach-view";
  var view = "timeline", current = "all";
  try { if (localStorage.getItem(VIEW_KEY) === "cards") view = "cards"; } catch (e) {}
  var bar = el("div", "zl-viewbar");
  bar.appendChild(el("span", "zl-viewbar-label", "طريقة العرض:"));
  var seg = el("div", "zl-seg");
  seg.setAttribute("role", "tablist");
  [["timeline", "المسار", ICON.path], ["cards", "البطاقات", ICON.grid]].forEach(function (v) {
    var btn = el("button");
    btn.type = "button"; btn.setAttribute("role", "tab"); btn.setAttribute("data-view", v[0]);
    btn.innerHTML = v[2]; btn.appendChild(document.createTextNode(v[1]));
    btn.addEventListener("click", function () {
      view = v[0];
      try { localStorage.setItem(VIEW_KEY, view); } catch (e) {}
      syncView(); render();
    });
    seg.appendChild(btn);
  });
  bar.appendChild(seg);
  root.appendChild(bar);
  function syncView() {
    Array.prototype.forEach.call(seg.children, function (b) { b.setAttribute("aria-selected", b.getAttribute("data-view") === view ? "true" : "false"); });
  }

  var filters = el("div", "zl-filters");
  filters.setAttribute("role", "group");
  filters.setAttribute("aria-label", "تصفية حسب سبب الجائزة");
  root.appendChild(filters);
  function buildFilters() {
    var counts = { all: items.length };
    items.forEach(function (it) { counts[it.category] = (counts[it.category] || 0) + 1; });
    var keys = ["all"].concat(Object.keys(DATA.categories).filter(function (k) { return counts[k]; }));
    filters.textContent = "";
    keys.forEach(function (k) {
      var b = el("button", "zl-chip");
      b.type = "button";
      b.setAttribute("aria-pressed", k === current ? "true" : "false");
      b.appendChild(document.createTextNode(k === "all" ? "الكل" : DATA.categories[k]));
      b.appendChild(el("span", "zl-count", String(counts[k])));
      b.addEventListener("click", function () { current = k; buildFilters(); render(); });
      filters.appendChild(b);
    });
  }

  var list = el("div", "zl-list");
  root.appendChild(list);
  function render() {
    list.textContent = "";
    var rows = items.filter(function (it) { return current === "all" || it.category === current; }).sort(byYear);
    if (view === "cards") {
      var g = el("div", "zl-grid");
      rows.forEach(function (it) { g.appendChild(card(it, false)); });
      list.appendChild(g);
    } else {
      var tl = el("div", "zl-timeline"), lastYear = null, n = 0;
      rows.forEach(function (it) {
        if (it.year !== lastYear) {
          var y = el("div", "zl-year");
          y.appendChild(el("span", it.year ? null : "undated", it.year ? it.year + "هـ" : "غير مؤرخة"));
          tl.appendChild(y);
          lastYear = it.year; n = 0;
        }
        var wrap = el("div", "zl-item" + (n % 2 ? " alt" : ""));
        wrap.appendChild(card(it, false));
        tl.appendChild(wrap);
        n++;
      });
      list.appendChild(tl);
    }
    revealIn(list);
  }

  /* فتح «منجزاتنا» والنزول إلى بطاقة إنجاز وإبرازها.
     نبحث أولًا في «أبرز الإنجازات» (ظاهرة دائمًا)، ثم في السجل؛ وإن أخفته التصفية نعيدها إلى «الكل». */
  window.ZAAQI_showAchievement = function (id) {
    if (typeof window.activateTab === "function") window.activateTab("achievements", { noScroll: true });
    var sel = '[data-ach-id="' + String(id).replace(/["\\]/g, "") + '"]';
    var target = root.querySelector(sel);
    if (!target && current !== "all") { current = "all"; buildFilters(); render(); target = root.querySelector(sel); }
    if (!target) return;
    target.classList.add("in-view");
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    target.classList.remove("zl-flash");
    void target.offsetWidth; // إعادة تشغيل حركة الإبراز إن تكرر الضغط
    target.classList.add("zl-flash");
    setTimeout(function () { target.classList.remove("zl-flash"); }, 2500);
  };

  syncView();
  buildFilters();
  render();
  revealIn(root);
})();
