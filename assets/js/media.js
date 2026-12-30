/* =====================================================================
   media.js — صفحة «المحتوى المرئي» (media.html)
   ---------------------------------------------------------------------
   يقرأ البيانات من data/media.js (window.HAWAMY_MEDIA) ويبني:
     - تبويبين: «الألبومات» و«المقاطع» (#media-tabs)
     - أزرار تصفية حسب السنة والمناسبة (#year-filters و #occ-filters)
     - الألبومات مجمّعة حسب السنة، وعند فتح ألبوم تظهر صوره في شبكة
     - فتح الصور والمقاطع في العارض (HAWAMY.lightbox من main.js)

   فتح ألبوم يغيّر الرابط إلى ‎#album=المعرّف‎، فيعمل زر الرجوع في المتصفح،
   ويمكن مشاركة رابط ألبوم مباشرة.

   يعتمد على main.js (يجب تحميله قبله): HAWAMY.el / reveal / movePill / lightbox
   لإضافة صور أو مقاطع: عدّل data/media.js فقط، لا هذا الملف.
   ===================================================================== */
(function () {
  "use strict";
  var DATA = window.HAWAMY_MEDIA;
  var root = document.getElementById("media-root");
  if (!DATA || !root) return; // لسنا في صفحة المحتوى المرئي

  var el = window.HAWAMY.el;

  // أيقونات SVG ثابتة (نصوص من عندنا، لذا innerHTML آمن هنا).
  var I = {
    img: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/></svg>',
    vid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="15" height="14" rx="3"/><path d="m17 10 5-3v10l-5-3"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10.4-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
    soon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/></svg>'
  };

  // year: 0 في البيانات = محتوى عام غير مرتبط بسنة، يظهر أولًا بهذا العنوان.
  var GENERAL = "عن المجمع";
  function yKey(y) { return y ? y : 99999; }
  var albums = DATA.albums.slice().sort(function (a, b) { return yKey(b.year) - yKey(a.year); });

  // حالة الصفحة: التبويب المختار، والسنة والمناسبة المختارتان للتصفية.
  var state = { tab: "albums", year: "all", occasion: "all" };

  /* ---------- أدوات صغيرة ---------- */
  function ytThumb(id) { return "https://i.ytimg.com/vi/" + encodeURIComponent(id) + "/hqdefault.jpg"; }
  function thumbOf(it) { return it.type === "youtube" ? ytThumb(it.id) : (it.thumb || it.src); }

  // صورة تُحمَّل عند الاقتراب من الشاشة (loading=lazy)، وتظهر بتلاشٍ بعد التحميل
  // (الصنف .loaded يجعل شفافيتها 1 في main.css).
  function lazyImg(src, alt) {
    var img = el("img");
    img.alt = alt || ""; img.loading = "lazy"; img.decoding = "async"; img.draggable = false;
    img.addEventListener("load", function () { img.classList.add("loaded"); });
    img.src = src;
    if (img.complete) img.classList.add("loaded");
    return img;
  }
  function filtered() {
    return albums.filter(function (a) {
      return (state.year === "all" || String(a.year) === state.year) && (state.occasion === "all" || a.occasion === state.occasion);
    });
  }
  // إزالة ‎#album=…‎ من الرابط دون إضافة خطوة في سجل المتصفح.
  function clearHash() { if (location.hash) history.replaceState(null, "", location.pathname); }

  /* ---------- التبويبات والتصفية ---------- */
  var tabs = document.getElementById("media-tabs");
  var yearF = document.getElementById("year-filters");
  var occF = document.getElementById("occ-filters");
  var filtersWrap = document.getElementById("media-filters");

  function setupTabs() {
    var btns = Array.prototype.slice.call(tabs.querySelectorAll("button"));
    function move() {
      window.HAWAMY.movePill(tabs, btns.filter(function (b) { return b.getAttribute("aria-selected") === "true"; })[0]);
    }
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        state.tab = b.getAttribute("data-tab");
        btns.forEach(function (x) { x.setAttribute("aria-selected", x === b ? "true" : "false"); });
        move();
        clearHash();
        render();
      });
    });
    window.addEventListener("resize", move);
    // ننتظر الخط لأن عرض الأزرار يتغير بعد تحميله.
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(move);
    move();
  }

  // بناء صف أزرار تصفية. يُخفى الصف كله إن لم يكن فيه إلا خيار واحد.
  // container: عنصر الأزرار، values: القيم، labels: دالة اسم الزر، key: "year" أو "occasion"
  function chips(container, values, labels, key) {
    container.textContent = "";
    var counts = { all: 0 };
    albums.forEach(function (a) { var v = String(a[key]); counts[v] = (counts[v] || 0) + 1; counts.all++; });
    if (values.length < 2) { container.parentNode.hidden = true; return; }
    container.parentNode.hidden = false;
    ["all"].concat(values).forEach(function (v) {
      var b = el("button", "chip");
      b.type = "button";
      b.setAttribute("aria-pressed", state[key] === v ? "true" : "false");
      b.appendChild(document.createTextNode(v === "all" ? "الكل" : labels(v)));
      b.appendChild(el("span", "count", String(counts[v] || 0)));
      b.addEventListener("click", function () {
        state[key] = v;
        chips(container, values, labels, key);
        clearHash();
        render();
      });
      container.appendChild(b);
    });
  }
  function setupFilters() {
    var years = [], occs = [];
    albums.forEach(function (a) {
      if (years.indexOf(String(a.year)) < 0) years.push(String(a.year));
      if (occs.indexOf(a.occasion) < 0) occs.push(a.occasion);
    });
    chips(yearF, years, function (v) { return v === "0" ? GENERAL : v + "هـ"; }, "year");
    chips(occF, occs, function (v) { return DATA.occasions[v] || v; }, "occasion");
    filtersWrap.hidden = yearF.parentNode.hidden && occF.parentNode.hidden;
  }

  /* ---------- العرض ---------- */
  function emptyState(title, text) {
    var e = el("div", "empty");
    e.setAttribute("data-reveal", "");
    var ic = el("div", "ic"); ic.innerHTML = I.soon; e.appendChild(ic);
    e.appendChild(el("h3", null, title));
    e.appendChild(el("p", null, text));
    return e;
  }

  // تجميع قائمة حسب السنة: عنوان لكل سنة ثم شبكتها.
  // fn.countLabel(قائمة_السنة) نص العدد بجانب العنوان، و fn.grid(قائمة_السنة) يبني الشبكة.
  function groupByYear(list, fn) {
    var frag = document.createDocumentFragment();
    var years = [];
    list.forEach(function (x) { if (years.indexOf(x.year) < 0) years.push(x.year); });
    years.forEach(function (y) {
      var block = el("section", "year-block");
      var head = el("div", "year-head");
      head.setAttribute("data-reveal", "fade");
      head.appendChild(el("h2", null, y ? "عام " + y + "هـ" : GENERAL));
      var inYear = list.filter(function (x) { return x.year === y; });
      head.appendChild(el("span", "n", fn.countLabel(inYear)));
      block.appendChild(head);
      block.appendChild(fn.grid(inYear));
      frag.appendChild(block);
    });
    return frag;
  }

  // بطاقة ألبوم: غلاف + عدد الصور/المقاطع + العنوان. الضغط يفتح الألبوم.
  function albumCard(a) {
    var imgs = a.items.filter(function (i) { return i.type !== "youtube"; }).length;
    var vids = a.items.length - imgs;
    var b = el("button", "album");
    b.type = "button";
    b.setAttribute("data-reveal", "");
    b.setAttribute("aria-label", "فتح ألبوم: " + a.title);
    var cover = el("div", "album-cover");
    var cv = a.cover || (a.items[0] ? thumbOf(a.items[0]) : "");
    if (cv) cover.appendChild(lazyImg(cv, a.title));
    var cnt = el("div", "album-count");
    if (imgs) { var s1 = el("span"); s1.innerHTML = I.img; s1.appendChild(document.createTextNode(imgs)); cnt.appendChild(s1); }
    if (vids) { var s2 = el("span"); s2.innerHTML = I.vid; s2.appendChild(document.createTextNode(vids)); cnt.appendChild(s2); }
    cover.appendChild(cnt);
    b.appendChild(cover);
    var body = el("div", "album-body");
    body.appendChild(el("h3", null, a.title));
    body.appendChild(el("p", null, (DATA.occasions[a.occasion] || "") + " · " + (a.date || a.year + "هـ")));
    b.appendChild(body);
    b.addEventListener("click", function () { location.hash = "album=" + encodeURIComponent(a.id); });
    return b;
  }

  // شبكة صور/مقاطع. captionFallback: نص يظهر في العارض للصور التي ليس لها تعليق
  // (اسم الألبوم والمناسبة).
  // full: كل صورة كاملة بنسبتها بلا قص (تحتاج w و h في البيانات)، والتوزيع في main.css (‎.gallery--full).
  function galleryGrid(items, captionFallback, full) {
    var g = el("div", "gallery" + (full ? " gallery--full" : ""));
    g.setAttribute("data-stagger", "0.05");
    items.forEach(function (it, i) {
      var b = el("button", "g-item" + (it.type === "youtube" ? " video wide" : ""));
      b.type = "button";
      if (full && it.w) b.style.setProperty("--r", it.w / it.h);
      b.setAttribute("data-reveal", "zoom");
      b.setAttribute("aria-label", (it.type === "youtube" ? "تشغيل: " : "عرض: ") + (it.caption || captionFallback || ""));
      b.appendChild(lazyImg(thumbOf(it), it.caption || captionFallback));
      if (it.type === "youtube") { var p = el("span", "play"); p.innerHTML = I.play; b.appendChild(p); }
      if (it.caption) b.appendChild(el("span", "cap", it.caption));
      b.addEventListener("click", function () {
        window.HAWAMY.lightbox(items.map(function (x) {
          return x.caption || !captionFallback ? x : { type: x.type, src: x.src, id: x.id, caption: captionFallback };
        }), i);
      });
      g.appendChild(b);
    });
    return g;
  }

  function renderAlbums() {
    var list = filtered();
    if (!list.length) { root.appendChild(emptyState("لا توجد ألبومات مطابقة", "جرّب اختيار سنة أو مناسبة أخرى.")); return; }
    root.appendChild(groupByYear(list, {
      countLabel: function (l) { return l.length + (l.length === 1 ? " ألبوم" : l.length === 2 ? " ألبومان" : " ألبومات"); },
      grid: function (l) {
        var g = el("div", "albums"); g.setAttribute("data-stagger", "0.08");
        l.forEach(function (a) { g.appendChild(albumCard(a)); });
        return g;
      }
    }));
  }

  // تبويب «المقاطع»: كل مقاطع يوتيوب من كل الألبومات المطابقة للتصفية.
  function renderVideos() {
    var vids = [];
    filtered().forEach(function (a) {
      a.items.forEach(function (it) { if (it.type === "youtube") vids.push({ year: a.year, item: it, album: a }); });
    });
    if (!vids.length) {
      root.appendChild(emptyState("المقاطع المرئية قريبًا بإذن الله", "نعمل على إضافة مقاطع من مسيرة المجمع ومناسباته عبر السنوات."));
      return;
    }
    root.appendChild(groupByYear(vids, {
      countLabel: function (l) { return l.length + " مقطع"; },
      grid: function (l) { return galleryGrid(l.map(function (v) { return v.item; })); }
    }));
  }

  // داخل ألبوم: عنوانه وزر الرجوع ثم شبكة صوره.
  function renderAlbum(id) {
    var a = albums.filter(function (x) { return x.id === id; })[0];
    if (!a) { clearHash(); render(); return; } // رابط ألبوم غير موجود: نعود للقائمة
    var head = el("div", "album-view-head");
    head.setAttribute("data-reveal", "fade");
    var t = el("div");
    t.appendChild(el("h2", null, a.title));
    t.appendChild(el("p", null, (DATA.occasions[a.occasion] || "") + " · " + (a.date || a.year + "هـ") + " · " + a.items.length + " عنصر"));
    if (a.about) t.appendChild(el("p", "about", a.about));
    var back = el("button", "back-btn");
    back.type = "button";
    back.innerHTML = I.back;
    back.appendChild(document.createTextNode("كل الألبومات"));
    back.addEventListener("click", function () {
      // إن جاء الزائر من قائمة الألبومات نرجع خطوة في السجل، وإلا نمسح الرابط.
      if (history.length > 1 && /album=/.test(location.hash)) history.back();
      else location.hash = "";
    });
    head.appendChild(t);
    head.appendChild(back);
    root.appendChild(head);
    root.appendChild(galleryGrid(a.items, a.title + (DATA.occasions[a.occasion] ? " · " + DATA.occasions[a.occasion] : ""), a.full));
  }

  // نقطة البداية لكل إعادة رسم: تقرر ماذا يُعرض حسب الرابط والتبويب.
  function render() {
    root.textContent = "";
    var m = /album=([^&]+)/.exec(location.hash);
    var inAlbum = !!m;
    tabs.parentNode.hidden = inAlbum;              // داخل الألبوم: لا تبويبات
    if (inAlbum) filtersWrap.hidden = true;        // ولا تصفية
    else setupFilters();
    if (inAlbum) renderAlbum(decodeURIComponent(m[1]));
    else if (state.tab === "videos") renderVideos();
    else renderAlbums();
    window.HAWAMY.reveal(root);
  }

  // تغيّر ‎#album=…‎ (فتح ألبوم أو الرجوع): نعيد الرسم ونصعد لبداية القسم إن لزم.
  window.addEventListener("hashchange", function () {
    render();
    var top = document.getElementById("media").getBoundingClientRect().top + window.scrollY - 90; // 90 ≈ ارتفاع الهيدر
    if (window.scrollY > top) window.scrollTo({ top: top, behavior: "smooth" });
  });

  setupTabs();
  render();
})();
