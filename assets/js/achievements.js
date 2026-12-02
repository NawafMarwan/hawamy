/* صفحة الإنجازات: أرقام موجزة، أبرز الإنجازات، ثم خط زمني حسب السنة والأفضلية مع تصفية حسب سبب الجائزة */
(function () {
  "use strict";
  var DATA = window.HAWAMY_ACHIEVEMENTS;
  var root = document.getElementById("achievements");
  if (!DATA || !root) return;

  var statsEl = document.getElementById("ach-stats");
  var featEl = document.getElementById("ach-featured");
  var filtersEl = document.getElementById("ach-filters");

  var ICON = {
    medal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="6"/><path d="M15.5 14.2 17 22l-5-3-5 3 1.5-7.8"/><path d="m12 6 .9 1.9 2.1.3-1.5 1.5.4 2.1-1.9-1-1.9 1 .4-2.1L9 8.2l2.1-.3z"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.7V17c0 .6-.5 1-1 1.2C7.8 18.8 7 20.2 7 22M14 14.7V17c0 .6.5 1 1 1.2 1.2.6 2 2 2 3.8M18 2H6v7a6 6 0 0 0 12 0z"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12.6 12 20l-7.5-7.4A4.9 4.9 0 0 1 12 6a4.9 4.9 0 0 1 7.5 6.6z"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>'
  };
  var RANKS = { 1: "المركز الأول", 2: "المركز الثاني", 3: "المركز الثالث", 11: "الترتيب الحادي عشر" };

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* تحويل {a:..} {i:..} {h:..} {r:..} إلى أسماء ملوّنة — كنصوص لا كشيفرة */
  var MARK = /\{([aihr]):([^{}]+)\}/g;
  function rich(tag, cls, text) {
    var node = el(tag, cls);
    var s = String(text || ""), last = 0, m;
    MARK.lastIndex = 0;
    while ((m = MARK.exec(s))) {
      if (m.index > last) node.appendChild(document.createTextNode(s.slice(last, m.index)));
      node.appendChild(el("span", "tk tk-" + m[1], m[2]));
      last = MARK.lastIndex;
    }
    if (last < s.length) node.appendChild(document.createTextNode(s.slice(last)));
    return node;
  }

  /* الأفضلية داخل السنة: الوسام، ثم درع التميز، ثم المراكز، ثم الشكر */
  function weight(it) {
    if (it.kind === "medal") return 0;
    if (it.kind === "excellence") return 0.5;
    if (it.kind === "rank") return Math.min(it.rank || 9, 4);
    if (it.kind === "distinction") return 5;
    return 6;
  }
  function badge(it) {
    if (it.kind === "medal") return { label: "وسام", tone: "gold", icon: ICON.medal };
    if (it.kind === "excellence") return { label: "درع التميز", tone: "olive", icon: ICON.shield };
    if (it.kind === "rank") {
      var tone = it.rank === 1 ? "gold" : it.rank === 2 ? "silver" : it.rank === 3 ? "bronze" : "olive";
      return { label: RANKS[it.rank] || ("الترتيب " + it.rank), tone: tone, icon: ICON.trophy, rank: true };
    }
    if (it.kind === "distinction") return { label: "شكر على التميز", tone: "sand", icon: ICON.star };
    return { label: "شكر وتقدير", tone: "sand", icon: ICON.heart };
  }

  var items = DATA.items.slice();
  var byYear = function (a, b) {
    var ya = a.year || -1, yb = b.year || -1;           // غير المؤرخ في الآخر
    return yb - ya || weight(a) - weight(b);
  };

  /* ---------- البطاقة ---------- */
  function card(it, featured) {
    var b = badge(it);
    var art = el("article", "ach-card" + (featured ? " is-featured" : ""));
    if (it.images && it.images.length) {
      art.classList.add("has-media");
      var m = el("div", "ach-media");
      it.images.forEach(function (im, i) {
        var btn = el("button");
        btn.type = "button";
        btn.setAttribute("aria-label", "تكبير الصورة: " + (im.alt || ""));
        var img = el("img");
        img.src = im.thumb || im.src; img.alt = im.alt || ""; img.loading = "lazy"; img.decoding = "async"; img.draggable = false;
        btn.appendChild(img);
        btn.addEventListener("click", function () {
          window.HAWAMY.lightbox(it.images.map(function (x) { return { type: "image", src: x.src, caption: x.alt || "" }; }), i);
        });
        m.appendChild(btn);
      });
      art.appendChild(m);
    }
    var body = el("div", "ach-body");
    var top = el("div", "ach-top");
    var bd = el("span", "ach-badge tone-" + b.tone);
    var ic = el("span", "ach-badge-ic"); ic.innerHTML = b.icon; bd.appendChild(ic);
    bd.appendChild(el("span", b.rank ? "tk tk-r" : null, b.label));
    top.appendChild(bd);
    var d = el("span", "ach-date"); d.innerHTML = ICON.cal; d.appendChild(document.createTextNode(it.date || ""));
    top.appendChild(d);
    body.appendChild(top);
    body.appendChild(rich("h3", null, it.title));
    if (it.issuer) body.appendChild(rich("div", "ach-issuer", it.issuer));
    if (it.description) body.appendChild(rich("p", null, it.description));
    var cat = DATA.categories[it.category];
    if (cat) body.appendChild(el("span", "tag", cat));
    art.appendChild(body);
    return art;
  }

  /* ---------- الأرقام الموجزة ---------- */
  function stats() {
    if (!statsEl) return;
    var years = items.filter(function (x) { return x.year; }).map(function (x) { return x.year; });
    /* مطابقة العدد للمعدود: 1، 2، من 3 إلى 10، ثم 11 فأكثر */
    function word(n, one, two, few, many) { var r = n % 100; return n === 1 ? one : n === 2 ? two : (r >= 3 && r <= 10) ? few : many; }
    var total = items.length;
    var firsts = items.filter(function (x) { return x.rank === 1; }).length;
    var tops = items.filter(function (x) { return x.kind === "medal" || x.kind === "excellence"; }).length;
    var list = [
      { n: total, l: word(total, "درع", "درعان", "دروع وأوسمة", "درعًا ووسامًا"), ic: ICON.shield },
      { n: firsts, l: word(firsts, "مركز أول", "مركزان أولان", "مراكز أولى", "مركزًا أول"), ic: ICON.trophy },
      { n: tops, l: word(tops, "وسام أو درع تميز", "وسامان ودرعا تميز", "أوسمة ودروع تميز", "وسامًا ودرع تميز"), ic: ICON.medal },
      { n: years.length ? Math.min.apply(null, years) : "", l: "أقدم درع (هـ)", ic: ICON.cal }
    ];
    statsEl.textContent = "";
    list.forEach(function (s) {
      var st = el("div", "stat"); st.setAttribute("data-reveal", "");
      var ic = el("div", "stat-icon"); ic.innerHTML = s.ic; st.appendChild(ic);
      st.appendChild(el("div", "stat-num", String(s.n)));
      st.appendChild(el("div", "stat-label", s.l));
      statsEl.appendChild(st);
    });
  }

  /* ---------- أبرز الإنجازات ---------- */
  function featuredList() {
    if (!featEl) return;
    var f = items.filter(function (x) { return x.featured; }).sort(function (a, b) { return a.featured - b.featured; });
    featEl.textContent = "";
    f.forEach(function (it, i) {
      var c = card(it, true);
      if (i === 0) c.classList.add("is-hero");
      c.setAttribute("data-reveal", "");
      featEl.appendChild(c);
    });
    featEl.parentNode.hidden = !f.length;
  }

  /* ---------- التصفية ---------- */
  var current = "all";
  var VIEW_KEY = "hawamy-ach-view";
  var view = "timeline";
  try { if (localStorage.getItem(VIEW_KEY) === "cards") view = "cards"; } catch (e) {}
  var viewEl = document.getElementById("ach-view");
  function setupView() {
    if (!viewEl) return;
    var btns = Array.prototype.slice.call(viewEl.querySelectorAll("button"));
    var pill = viewEl.querySelector(".seg-pill");
    function sync() {
      btns.forEach(function (b) { b.setAttribute("aria-selected", b.getAttribute("data-view") === view ? "true" : "false"); });
      var a = btns.filter(function (b) { return b.getAttribute("data-view") === view; })[0];
      if (a && pill) {
        var pr = viewEl.getBoundingClientRect(), r = a.getBoundingClientRect();
        pill.style.width = r.width + "px";
        pill.style.right = (pr.right - r.right) + "px";
      }
    }
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        if (view === b.getAttribute("data-view")) return;
        view = b.getAttribute("data-view");
        try { localStorage.setItem(VIEW_KEY, view); } catch (e) {}
        sync(); render();
      });
    });
    window.addEventListener("resize", sync);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(sync);
    sync();
  }
  function buildFilters() {
    var counts = { all: items.length };
    items.forEach(function (it) { counts[it.category] = (counts[it.category] || 0) + 1; });
    var keys = ["all"].concat(Object.keys(DATA.categories).filter(function (k) { return counts[k]; }));
    filtersEl.textContent = "";
    if (keys.length < 3) { filtersEl.hidden = true; return; }
    keys.forEach(function (k) {
      var b = el("button", "chip");
      b.type = "button";
      b.setAttribute("aria-pressed", k === current ? "true" : "false");
      b.appendChild(document.createTextNode(k === "all" ? "الكل" : DATA.categories[k]));
      b.appendChild(el("span", "count", String(counts[k])));
      b.addEventListener("click", function () { current = k; buildFilters(); render(); });
      filtersEl.appendChild(b);
    });
  }

  /* ---------- الخط الزمني ---------- */
  /* عرض البطاقات: شبكة واحدة متصلة من الأحدث إلى الأقدم، والسنة على كل بطاقة */
  function renderCards(list) {
    var grid = el("div", "ach-grid");
    grid.setAttribute("data-stagger", "0.05");
    list.forEach(function (it) {
      var c = card(it, false);
      c.setAttribute("data-reveal", "");
      grid.appendChild(c);
    });
    root.appendChild(grid);
    window.HAWAMY.reveal(root);
  }

  function render() {
    root.textContent = "";
    root.className = "ach-view-" + view;
    var list = items.filter(function (it) { return current === "all" || it.category === current; }).sort(byYear);
    if (view === "cards") { renderCards(list); return; }
    var tl = el("div", "timeline");
    var lastYear = null, n = 0;
    list.forEach(function (it) {
      if (it.year !== lastYear) {
        var y = el("div", "tl-year");
        y.setAttribute("data-reveal", "zoom");
        y.appendChild(el("span", it.year ? null : "undated", it.year ? it.year + "هـ" : "غير مؤرخة"));
        tl.appendChild(y);
        lastYear = it.year; n = 0;
      }
      var wrap = el("div", "tl-item" + (n % 2 ? " alt" : ""));
      wrap.setAttribute("data-reveal", n % 2 ? "left" : "right");
      wrap.appendChild(card(it, false));
      tl.appendChild(wrap);
      n++;
    });
    root.appendChild(tl);
    window.HAWAMY.reveal(root);
  }

  /* ---------- إنجاز جديد (مؤقت حتى تاريخ spotlight.until) ---------- */
  function spotlight() {
    var box = document.getElementById("ach-spotlight");
    if (!box) return;
    var now = Date.now();
    var it = items.filter(function (x) { return x.spotlight && now < Date.parse(x.spotlight.until); })[0];
    if (!it) { box.hidden = true; return; }
    var sp = it.spotlight;
    var art = el("article", "spot-card");
    art.setAttribute("data-reveal", "zoom");
    var fig = el("button", "spot-img");
    fig.type = "button";
    fig.setAttribute("aria-label", "تكبير صورة الإنجاز");
    var img = el("img");
    img.src = sp.thumb || sp.image; img.alt = sp.alt || ""; img.decoding = "async"; img.draggable = false;
    fig.appendChild(img);
    fig.addEventListener("click", function () { window.HAWAMY.lightbox([{ type: "image", src: sp.image, caption: sp.alt || "" }], 0); });
    art.appendChild(fig);
    var body = el("div", "spot-body");
    var tag = el("span", "spot-tag"); tag.appendChild(el("span", "spot-dot")); tag.appendChild(document.createTextNode("إنجاز جديد"));
    body.appendChild(tag);
    body.appendChild(rich("h2", null, it.title));
    body.appendChild(rich("div", "ach-issuer", it.issuer));
    body.appendChild(rich("p", null, it.description));
    var d = el("span", "ach-date"); d.innerHTML = ICON.cal; d.appendChild(document.createTextNode(it.date || ""));
    body.appendChild(d);
    art.appendChild(body);
    box.textContent = "";
    box.appendChild(art);
    box.hidden = false;
    if (location.hash === "#ach-spotlight") setTimeout(function () { box.scrollIntoView({ block: "start" }); }, 60);
  }

  setupView();
  spotlight();
  stats();
  featuredList();
  buildFilters();
  render();
  window.HAWAMY.reveal(document);
})();
