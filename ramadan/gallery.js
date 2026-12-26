/* ═══════════════════════════════════════════════════════════════════
   gallery.js — معرض صور الدورة في صفحة «سجل الأثر» (قسم #photos)
   ─────────────────────────────────────────────────────────────────
   مستقل عن ramadan.js و data.js: لو حُذف هو والقسم لا يتأثر باقي الصفحة.
   التنسيق في ramadan.css (قسم «معرض الصور»).

   الصور في /ramadan/photos/ وكلها بنسبة 3:2، ولكل صورة ملفان:
     1234.webp   (1800×1200) للعرض المكبّر والصورة البارزة.
     1234-s.webp (720×480)   للشبكة.
   لإضافة صورة: ارفع الملفين بالنسبة نفسها، ثم أضف رقمها إلى تصنيفها أدناه.

   الأقسام: 1. الصور وتصنيفها  2. بناء الشبكة  3. التصفية  4. العارض المكبّر
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";
  if (window.top !== window.self) return; // الإفراغ عند التضمين في إطار يتولاه ramadan.js

  var root = document.querySelector("[data-gallery]");
  if (!root) return;

  /* ── 1. الصور وتصنيفها ──
     التصنيف بحسب ما يظهر في الصورة نفسها (لا بأسماء الحلقات أو البرامج). */
  var GROUPS = [
    { label: "مشاهد الحلقات", alt: "حلقة من حلقات الدورة الرمضانية في الجامع", ids: [
      1564, 1291, 1226, 1253, 1445, 1642, 1259, 1488, 1155, 1692, 1465, 1233, 1371, 1394, 1415, 1170,
      1326, 1435, 1205, 1342, 1459, 1483, 1115, 1389, 1321, 1200, 1645, 1324] },
    { label: "التسميع على المعلم", alt: "طالب يسمّع على معلمه في الدورة الرمضانية", ids: [
      1305, 1357, 1180, 1266, 1647, 1296, 1503, 1424, 1332, 1472, 1573, 1138, 1378, 1566, 1431, 1651,
      1175, 1366, 1491, 1134, 1382, 1236, 1397, 1142, 1157, 1336, 1496, 1123, 1407, 1126] },
    { label: "مع المصحف", alt: "طلاب يقرؤون من المصحف في الدورة الرمضانية", ids: [
      1318, 1457, 1186, 1547, 1687, 1218, 1668, 1594, 1516, 1250, 1604, 1581, 1553, 1681, 1612, 1527,
      1675, 1589, 1506, 1245, 1623, 1537, 1588, 1557] }
  ];
  var FIRST = 9; // عدد الصور قبل «عرض كل الصور»: صورة بارزة + 8 = ثلاثة صفوف مكتملة

  GROUPS.forEach(function (g) {
    g.photos = g.ids.map(function (id) { return { id: id, alt: g.alt }; });
  });
  // «الكل»: صورة من كل تصنيف بالتناوب، حتى تتنوع المشاهد ولا تتجاور الصور المتشابهة
  var all = [];
  for (var i = 0; GROUPS.some(function (g) { return i < g.photos.length; }); i++) {
    GROUPS.forEach(function (g) { if (g.photos[i]) all.push(g.photos[i]); });
  }
  var FILTERS = [{ label: "الكل", photos: all }].concat(GROUPS);

  function src(photo, small) { return "/ramadan/photos/" + photo.id + (small ? "-s" : "") + ".webp"; }
  function make(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (tag === "button") n.type = "button";
    if (text) n.textContent = text;
    return n;
  }

  /* ── 2. بناء الشبكة ──
     الصورة البارزة تشغل 2×2 من الخانات. مواضعها: الأولى، ثم صورة كل 5 بعد أول 9.
     عددها يُختار ليبقى الصف الأخير مكتملًا دائمًا (4 أعمدة، وعمودان في الجوال):
     الخانات = العدد + 3 × البارزة، ويجب أن تقبل القسمة على 4. */
  function featuredSet(n) {
    var count = 1 + Math.floor((n - FIRST) / 5);
    while ((n + 3 * count) % 4) count--;
    var set = {};
    for (var k = 0; k < count; k++) set[k ? FIRST + (k - 1) * 5 : 0] = k;
    return set;
  }

  var current = FILTERS[0], expanded = false;
  var chips = make("div", "rm-chips");
  chips.setAttribute("role", "group");
  chips.setAttribute("aria-label", "تصنيف الصور");
  var grid = make("div", "rm-photos");
  var more = make("button", "rm-more");
  root.appendChild(chips);
  root.appendChild(grid);
  root.appendChild(more);

  function render() {
    var featured = featuredSet(current.photos.length);
    grid.textContent = "";
    current.photos.forEach(function (photo, idx) {
      var isBig = idx in featured;
      var tile = make("button", "rm-photo" + (isBig ? " is-big" + (featured[idx] % 2 ? " is-end" : "") : ""));
      tile.setAttribute("aria-label", "تكبير الصورة " + (idx + 1) + ": " + photo.alt);
      var img = make("img");
      img.loading = "lazy"; // قبل src حتى لا تُحمَّل الصور المخفية
      img.decoding = "async";
      img.width = 720; img.height = 480; img.alt = "";
      if (isBig) {
        img.sizes = "(max-width: 760px) 92vw, 560px";
        img.srcset = src(photo, true) + " 720w, " + src(photo) + " 1800w";
      }
      img.src = src(photo, true);
      tile.appendChild(img);
      tile.addEventListener("click", function () { openAt(idx); });
      grid.appendChild(tile);
    });
    applyExpanded();
  }

  function applyExpanded() {
    Array.prototype.forEach.call(grid.children, function (t, idx) { t.hidden = !expanded && idx >= FIRST; });
    more.textContent = expanded ? "عرض أقل" : "عرض كل الصور (" + current.photos.length + ")";
    more.setAttribute("aria-expanded", String(expanded));
  }
  more.addEventListener("click", function () {
    expanded = !expanded;
    applyExpanded();
    if (!expanded) chips.scrollIntoView({ block: "center" }); // العودة لأول المعرض بعد الطي
  });

  /* ── 3. التصفية ── */
  FILTERS.forEach(function (f) {
    var b = make("button", "rm-chip", f.label);
    b.setAttribute("aria-pressed", String(f === current));
    b.addEventListener("click", function () {
      if (f === current) return;
      current = f;
      expanded = false;
      Array.prototype.forEach.call(chips.children, function (c) { c.setAttribute("aria-pressed", String(c === b)); });
      render();
    });
    chips.appendChild(b);
  });

  /* ── 4. العارض المكبّر ──
     <dialog> أصلي: يحبس التركيز ويغلق بزر Esc ويعيد التركيز للصورة دون كود إضافي.
     التنقل: الأزرار، وأسهم اللوحة، والسحب. الاتجاه عربي: التالي جهة اليسار. */
  var box = make("dialog", "rm-view");
  box.setAttribute("aria-label", "عارض الصور");
  var view = make("img", "rm-view__img");
  view.alt = ""; // يُملأ عند فتح صورة
  var close = make("button", "rm-view__btn rm-view__close", "×");
  var prev = make("button", "rm-view__btn rm-view__prev", "›");
  var next = make("button", "rm-view__btn rm-view__next", "‹");
  var count = make("span", "rm-view__count");
  close.setAttribute("aria-label", "إغلاق");
  prev.setAttribute("aria-label", "الصورة السابقة");
  next.setAttribute("aria-label", "الصورة التالية");
  count.setAttribute("aria-live", "polite");
  [view, close, prev, count, next].forEach(function (n) { box.appendChild(n); });
  document.body.appendChild(box);

  var at = 0;
  function show(idx) {
    var list = current.photos;
    at = (idx + list.length) % list.length;
    var photo = list[at];
    view.alt = photo.alt;
    view.src = src(photo, true); // المصغّرة فورًا، ثم الكبيرة عند اكتمالها
    var full = new Image();
    full.onload = function () { if (list === current.photos && list[at] === photo) view.src = full.src; };
    full.src = src(photo);
    new Image().src = src(list[(at + 1) % list.length]); // تجهيز التالية
    count.textContent = (at + 1) + " / " + list.length;
  }
  function openAt(idx) {
    show(idx);
    box.showModal();
    document.documentElement.classList.add("rm-lock"); // إيقاف تمرير الصفحة خلف العارض
  }
  box.addEventListener("close", function () { document.documentElement.classList.remove("rm-lock"); });
  box.addEventListener("click", function (e) { if (e.target === box) box.close(); });
  close.addEventListener("click", function () { box.close(); });
  prev.addEventListener("click", function () { show(at - 1); });
  next.addEventListener("click", function () { show(at + 1); });
  box.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") show(at + 1);
    else if (e.key === "ArrowRight") show(at - 1);
  });

  // السحب بإصبع واحد فقط، ويتوقف عند التكبير بإصبعين حتى يتحرك الزائر داخل الصورة
  var startX = null, startY = 0;
  box.addEventListener("touchstart", function (e) {
    var zoomed = window.visualViewport && window.visualViewport.scale > 1.05;
    startX = e.touches.length === 1 && !zoomed ? e.touches[0].clientX : null;
    startY = e.touches[0].clientY;
  }, { passive: true });
  box.addEventListener("touchend", function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX, dy = e.changedTouches[0].clientY - startY;
    startX = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) show(at + (dx > 0 ? 1 : -1));
  }, { passive: true });

  render();
})();
