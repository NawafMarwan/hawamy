/* ═════════════════════════════════════════════════════════════════════
   reports.js — يبني «سجل التقارير» من ملفات الأشهر في ../data/
   - القائمة والترتيب من window.ALL_MONTHS، والشهر الحالي من window.CURRENT_MONTH (../data/current.js).
   - كل ملف شهر يضع بياناته في window.MONTH_DATA، فتُحمَّل الملفات واحدًا بعد الآخر حتى لا يكتب أحدها فوق الآخر.
   - النصوص تُكتب بـ textContent (لا innerHTML)، فلا تُنفَّذ أي شيفرة لو وُضعت في البيانات.
   ═════════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  // حماية من فتح الصفحة داخل إطار في موقع آخر (مثل بقية صفحات الموقع)
  if (window.top !== window.self) {
    try { window.top.location = window.self.location; } catch (e) { /* ممنوع: يكفي الإفراغ */ }
    document.documentElement.textContent = "";
    return;
  }

  var box = document.getElementById("months");

  // عنصر جديد: content نص، أو قائمة عناصر (القيم الفارغة تُتجاهل)
  function el(tag, cls, content) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (Array.isArray(content)) content.forEach(function (c) { if (c) n.appendChild(c); });
    else if (content !== undefined) n.textContent = content;
    return n;
  }
  function fmt(n) { return Number(n).toLocaleString("en-US", { maximumFractionDigits: 1 }); }
  // عدد القيم المختلفة لحقل: الحلقة ذات المستويين لها ord واحد فتُحسب مرة واحدة، كما في صفحة الزعاقي
  function distinct(list, key) { return new Set(list.map(function (x) { return x[key]; })).size; }

  // إجماليات الشهر: المطبوعة في التقرير (totals) إن وُجدت، وإلا مجموع الحلقات (نفس قاعدة app.js)
  function total(m, key) {
    if (m.totals && m.totals[key] != null) return m.totals[key];
    return m.halaqat.reduce(function (s, h) { return s + (h[key] || 0); }, 0);
  }

  function num(value, label) { return el("div", "", [el("b", "", fmt(value)), el("span", "", label)]); }

  // وصف ثم رقم: «الطلاب: 14»
  function figure(label, value) {
    var d = el("div", "", label + ": ");
    d.appendChild(el("b", "", fmt(value)));
    return d;
  }

  function halaqaRow(h) {
    var level = el("span", "lv", String(h.level));
    level.title = "المستوى " + h.level;
    return el("li", "", [
      level,
      el("div", "who", [el("b", "", "حلقة " + h.name), el("small", "", "المعلم: " + h.teacher), el("small", "", "المشرف: " + h.sup)]),
      el("div", "fig", [figure("الطلاب", h.students), h.hifz != null ? figure("الحفظ", h.hifz) : null, figure("المراجعة", h.mur)])
    ]);
  }

  function monthCard(m) {
    var isNow = m.id === window.CURRENT_MONTH;
    var withHifz = m.halaqat.some(function (h) { return h.hifz != null; });   // شهر المراجعة بلا حفظ
    var byLevel = m.halaqat.slice().sort(function (a, b) { return a.level - b.level; });
    var open = el("a", "open", "عرض التقرير كاملًا");
    open.href = isNow ? "../" : "../?m=" + m.id;
    return el("article", "month" + (isNow ? " is-current" : ""), [
      el("header", "month__head", [
        el("h2", "", m.label),
        withHifz ? null : el("span", "tag", "شهر مراجعة"),
        isNow ? el("span", "tag tag--now", "الحالي") : null
      ]),
      el("div", "nums", [
        num(distinct(m.halaqat, "ord"), "الحلقات"),
        num(total(m, "students"), "الطلاب"),
        withHifz ? num(total(m, "hifz"), "وجه حفظ") : null,
        num(total(m, "mur"), "وجه مراجعة")
      ]),
      el("details", "details", [el("summary", "", "تفاصيل الحلقات"), el("ul", "rows", byLevel.map(halaqaRow))]),
      open
    ]);
  }

  // تحميل ملف شهر واحد، ثم إرجاع بياناته (أو null إن تعذر)
  function loadMonth(id) {
    return new Promise(function (done) {
      var s = document.createElement("script");
      window.MONTH_DATA = null;
      s.src = "../data/" + id + ".js";
      s.onload = function () { done(window.MONTH_DATA); };
      s.onerror = function () { done(null); };
      document.head.appendChild(s);
    });
  }

  var months = [];
  (window.ALL_MONTHS || []).reduce(function (chain, id) {
    return chain.then(function () { return loadMonth(id); }).then(function (m) { if (m) months.push(m); });
  }, Promise.resolve()).then(function () {
    box.textContent = "";
    if (!months.length) { box.appendChild(el("p", "notice", "تعذر تحميل التقارير. حدّث الصفحة من فضلك.")); return; }
    months.forEach(function (m) { box.appendChild(monthCard(m)); });
    var count = document.getElementById("count");
    count.textContent = "عدد التقارير: " + months.length;
    count.hidden = false;
  });
})();
