/* ═══════════════════════════════════════════════════════════════════
   ramadan.js — يبني صفحة «سجل الأثر» من window.RAMADAN_DATA (data.js)
   ─────────────────────────────────────────────────────────────────
   لا يعتمد على main.js ولا على أي مكتبة. كل النصوص تُكتب بـ textContent
   (لا innerHTML لبيانات)، فلا يمكن حقن شيفرة عبر ملف البيانات.

   الأقسام:
     1. أدوات مساعدة (إنشاء العناصر، تنسيق الأرقام بالعربية)
     2. الأثر التراكمي (بطاقات الأرقام)
     3. المقارنة بين الأعوام (الأشرطة)
     4. تفاصيل كل دورة (أزرار الأعوام + اللوحة)
     5. مسيرة التميز
     6. الموازنة
     7. الحركة: ظهور الأقسام، العدّادات، امتلاء الأشرطة، الشريط العلوي
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";
  var D = window.RAMADAN_DATA;
  if (!D) return;
  document.documentElement.classList.add("js");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── 1. أدوات مساعدة ── */

  // ينشئ عنصرًا: el("p", "cls", "نص") أو el("div", "cls", [أبناء])
  function el(tag, cls, content) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (Array.isArray(content)) content.forEach(function (c) { if (c) n.appendChild(c); });
    else if (content != null) n.textContent = content;
    return n;
  }
  // أرقام بفواصل الآلاف (أرقام لاتينية لوضوحها في الإحصاءات، مثل بقية الموقع)
  function fmt(n) { return Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 }); }
  // عنصر رقم يعدّ تصاعديًا عند ظهوره (data-count)، مع لاحقة اختيارية
  function countNum(cls, value, suffix) {
    var b = el("b", cls);
    var num = el("span", null, fmt(value));
    num.setAttribute("data-count", value);
    b.appendChild(num);
    if (suffix) b.appendChild(el("small", null, suffix));
    return b;
  }
  // ارتفاع العدّاد: يتحرك من 0 إلى القيمة خلال 1.4 ثانية (أو فورًا مع تقليل الحركة)
  function runCount(node) {
    var target = Number(node.getAttribute("data-count"));
    var decimals = String(target).indexOf(".") > -1 ? String(target).split(".")[1].length : 0;
    if (reduceMotion) { node.textContent = fmt(target); return; }
    var start = null, dur = 1400;
    function step(t) {
      if (start === null) start = t;
      var p = Math.min((t - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var v = target * eased;
      node.textContent = fmt(decimals ? v.toFixed(decimals) : Math.round(v));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  function courseName(c) {
    return c.no ? "الدورة الرمضانية المكثفة " + ordinal(c.no) : "الدورة الرمضانية المكثفة";
  }
  function ordinal(n) {
    var map = { 10: "العاشرة", 11: "الحادية عشرة", 12: "الثانية عشرة", 13: "الثالثة عشرة", 14: "الرابعة عشرة", 15: "الخامسة عشرة", 16: "السادسة عشرة" };
    return map[n] || "(" + n + ")";
  }

  var courses = D.courses.slice().sort(function (a, b) { return b.year - a.year; });

  /* ── 2. الأثر التراكمي ──
     يُحسب من كل الدورات: مجموع الطلاب والأوجه، ومتوسط الحضور، وعدد المراكز الأولى. */
  (function renderSummary() {
    var box = document.querySelector("[data-kpis]");
    if (!box) return;
    var students = 0, faces = 0, att = [], approx = false;
    courses.forEach(function (c) {
      students += c.students;
      faces += c.faces;
      if (c.facesApprox) approx = true;
      if (c.attendance) att.push(c.attendance);
    });
    var avgAtt = att.reduce(function (a, b) { return a + b; }, 0) / att.length;
    var firsts = courses.filter(function (c) { return c.honor && /المركز الأول|وسام/.test(c.honor); }).length;
    var years = courses.map(function (c) { return c.year; });

    var items = [
      { v: students, l: "طالبًا استفادوا من الدورات", lead: true },
      { v: faces, l: "وجهًا مسمَّعًا من كتاب الله", s: approx ? "+" : "" },
      { v: Math.round(avgAtt * 10) / 10, l: "متوسط نسبة الحضور", s: "%" },
      { v: courses.length, l: "دورات موثّقة بتقارير ختامية" },
      { v: firsts, l: "دورات نالت مركزًا أول أو وسام تميز" }
    ];
    items.forEach(function (it) {
      var card = el("div", "rm-kpi" + (it.lead ? " rm-kpi--lead" : ""), [
        countNum("rm-kpi__num", it.v, it.s),
        el("span", "rm-kpi__label", it.l)
      ]);
      card.setAttribute("data-reveal", "");
      box.appendChild(card);
    });
    var note = document.querySelector("[data-summary-note]");
    if (note) note.textContent = "حصيلة الدورات من " + Math.min.apply(null, years) + "هـ إلى " + Math.max.apply(null, years) + "هـ، كل دورة 20 يومًا من شهر رمضان.";
  })();

  /* ── 3. المقارنة بين الأعوام ──
     كل شريط نسبته من أعلى قيمة؛ أعلى عام يُلوَّن بالنحاسي. الترتيب زمني تصاعدي. */
  function renderTrend(key) {
    var list = document.querySelector('[data-trend="' + key + '"]');
    if (!list) return;
    var chrono = courses.slice().sort(function (a, b) { return a.year - b.year; });
    var max = Math.max.apply(null, chrono.map(function (c) { return c[key]; }));
    chrono.forEach(function (c) {
      var fill = el("span", "fill");
      fill.setAttribute("data-w", (c[key] / max * 100).toFixed(1));
      var approx = key === "faces" && c.facesApprox;
      var li = el("li", c[key] === max ? "is-top" : "", [
        el("span", "yr", c.year + "هـ"),
        el("span", "track", [fill]),
        el("span", "val", (approx ? "+" : "") + fmt(c[key]) + (approx ? "*" : ""))
      ]);
      li.setAttribute("aria-label", c.year + "هـ: " + (approx ? "أكثر من " : "") + fmt(c[key]));
      list.appendChild(li);
    });
  }
  renderTrend("students");
  renderTrend("faces");

  /* ── 4. تفاصيل كل دورة ── */
  var yearsBox = document.querySelector("[data-years]");
  var panel = document.querySelector("[data-panel]");

  function honorIcon() {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    var p = document.createElementNS(ns, "path");
    p.setAttribute("d", "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm-3.5-1.2L7 22l5-3 5 3-1.5-8.2");
    p.setAttribute("fill", "none");
    p.setAttribute("stroke", "currentColor");
    p.setAttribute("stroke-width", "1.6");
    p.setAttribute("stroke-linejoin", "round");
    svg.appendChild(p);
    return svg;
  }

  function renderPanel(c, animate) {
    panel.textContent = "";
    // الرأس: الاسم والسنة وعدد الأيام
    var top = el("div", "rm-panel__top", [
      el("div", null, [
        el("h3", null, courseName(c)),
        el("p", null, "رمضان " + c.year + "هـ" + (c.title ? " · " + c.title : ""))
      ]),
      el("div", "rm-panel__badge", [el("b", null, String(c.days)), el("span", null, "يومًا")])
    ]);
    // الأرقام الأساسية ثم الإضافية
    var core = el("div", "rm-core");
    function cell(v, label, suffix, key) {
      var d = el("div", key ? "is-key" : "", [countNum("", v, suffix), el("span", null, label)]);
      core.appendChild(d);
    }
    cell(c.students, "طالبًا", "", true);
    cell(c.faces, "وجهًا مسمَّعًا", c.facesApprox ? "+" : "", true);
    if (c.attendance) cell(c.attendance, "نسبة الحضور", "%");
    cell(c.halaqat, "حلقة");
    (c.stats || []).forEach(function (s) { cell(s[0], s[1], s[2] || ""); });

    var body = el("div", "rm-panel__body", [core]);

    // التوزيعات (أشرطة)
    if (c.groups && c.groups.length) {
      var groups = el("div", "rm-groups");
      c.groups.forEach(function (g) {
        var max = Math.max.apply(null, g.rows.map(function (r) { return r[1]; }));
        var ul = el("ul");
        g.rows.forEach(function (r) {
          var fill = el("span", "fill");
          fill.setAttribute("data-w", (r[1] / max * 100).toFixed(1));
          ul.appendChild(el("li", null, [
            el("span", "nm", r[0]),
            el("span", "ct", fmt(r[1]) + " " + g.unit),
            el("span", "track", [fill]),
            r[2] ? el("span", "note", r[2]) : null
          ]));
        });
        groups.appendChild(el("div", "rm-group", [el("h4", null, g.title), ul]));
      });
      body.appendChild(groups);
    }
    if (c.honor) {
      body.appendChild(el("div", "rm-honor", [
        honorIcon(),
        el("div", null, [el("b", null, "تميّز الدورة"), el("span", null, c.honor)])
      ]));
    }
    if (c.partner) {
      var pp = el("p", "rm-partner", "بدعم كريم من: ");
      pp.appendChild(el("b", null, c.partner));
      body.appendChild(pp);
    }
    panel.appendChild(top);
    panel.appendChild(body);
    panel.setAttribute("aria-label", courseName(c) + " " + c.year + "هـ");

    // عند التبديل بين الأعوام: حركة دخول، وتشغيل العدادات والأشرطة.
    // (في أول عرض يتولاها مراقب الظهور في القسم 7 عند وصول الزائر للقسم.)
    if (!animate) return;
    panel.classList.remove("is-swap");
    void panel.offsetWidth; // إعادة تشغيل الحركة
    panel.classList.add("is-swap");
    panel.querySelectorAll("[data-count]").forEach(function (n) { n.setAttribute("data-done", ""); runCount(n); });
    requestAnimationFrame(function () {
      panel.querySelectorAll(".fill[data-w]").forEach(function (f) { f.style.width = f.getAttribute("data-w") + "%"; });
    });
  }

  if (yearsBox && panel) {
    var buttons = [];
    courses.forEach(function (c, i) {
      var b = el("button", "rm-year", c.year + "هـ");
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", i === 0 ? "true" : "false");
      b.tabIndex = i === 0 ? 0 : -1;
      b.addEventListener("click", function () { select(i, false); });
      yearsBox.appendChild(b);
      buttons.push(b);
    });
    // التنقل بالأسهم بين الأعوام (معيار tablist)
    yearsBox.addEventListener("keydown", function (e) {
      var cur = buttons.indexOf(document.activeElement);
      if (cur < 0) return;
      var next = null;
      if (e.key === "ArrowLeft") next = (cur + 1) % buttons.length;       // RTL: اليسار = التالي
      if (e.key === "ArrowRight") next = (cur - 1 + buttons.length) % buttons.length;
      if (e.key === "Home") next = 0;
      if (e.key === "End") next = buttons.length - 1;
      if (next !== null) { e.preventDefault(); select(next, true); }
    });
    function select(i, focus) {
      buttons.forEach(function (b, j) {
        b.setAttribute("aria-selected", j === i ? "true" : "false");
        b.tabIndex = j === i ? 0 : -1;
      });
      if (focus) buttons[i].focus();
      renderPanel(courses[i], true);
    }
    renderPanel(courses[0], false);
  }

  /* ── 5. مسيرة التميز: سلّم صاعد ──
     كل عام درجة؛ --i رقم الدرجة (يحدد ارتفاعها في CSS وتأخير حركة صعودها).
     القائمة كلها تظهر مرة واحدة (data-reveal على الـ ol) فتصعد الدرجات بالتتابع. */
  (function renderMilestones() {
    var list = document.querySelector("[data-milestones]");
    if (!list) return;
    list.style.setProperty("--n", D.milestones.length);
    D.milestones.forEach(function (m, i) {
      var ul = el("ul", "rm-step__list");
      (m.items || []).forEach(function (t) { ul.appendChild(el("li", null, t)); });
      var li = el("li", "rm-step" + (i === D.milestones.length - 1 ? " is-peak" : ""), [
        el("div", "rm-step__text", [ul]),
        el("div", "rm-step__tread", [el("span", "rm-step__yr", m.year)])
      ]);
      li.style.setProperty("--i", i);
      list.appendChild(li);
    });
    list.setAttribute("data-reveal", "");
  })();

  /* ── 6. الموازنة: شريط مكدّس بنسب البنود + قائمة بألوانها ── */
  (function renderBudgets() {
    var box = document.querySelector("[data-budgets]");
    if (!box) return;
    D.budgets.forEach(function (bd) {
      var stack = el("div", "rm-stack");
      stack.setAttribute("aria-hidden", "true");
      var ul = el("ul");
      bd.rows.forEach(function (r, i) {
        var seg = el("span", "c" + (i % 5));
        seg.style.width = (r[1] / bd.total * 100).toFixed(2) + "%";
        stack.appendChild(seg);
        var pct = Math.round(r[1] / bd.total * 100);
        ul.appendChild(el("li", null, [
          el("i", "c" + (i % 5)),
          el("span", null, r[0]),
          el("b", null, fmt(r[1]) + " ريال"),
          el("small", null, pct + "%" + (r[2] ? " · " + r[2] : ""))
        ]));
      });
      var card = el("div", "rm-budget", [
        el("div", "rm-budget__head", [el("h3", null, bd.label), el("span", "rm-tag", bd.kind === "plan" ? "موازنة مقترحة" : "مصروفات فعلية")]),
        countNum("rm-budget__total", bd.total, "ريال"),
        stack,
        ul,
        bd.note ? el("p", "rm-budget__note", bd.note) : null
      ]);
      card.setAttribute("data-reveal", "");
      box.appendChild(card);
    });
  })();

  /* ── 7. الحركة ── */

  // ظهور العناصر عند التمرير، وتشغيل عداداتها وأشرطتها مرة واحدة
  var targets = document.querySelectorAll("[data-reveal], .rm-chart, .rm-panel");
  function activate(node) {
    node.classList.add("is-in");
    node.querySelectorAll("[data-count]:not([data-done])").forEach(function (n) {
      n.setAttribute("data-done", "");
      runCount(n);
    });
    node.querySelectorAll(".fill[data-w]").forEach(function (f) { f.style.width = f.getAttribute("data-w") + "%"; });
  }
  if ("IntersectionObserver" in window && !reduceMotion) {
    // العدادات تبدأ من الصفر حتى تظهر
    document.querySelectorAll("[data-count]").forEach(function (n) { n.textContent = "0"; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { activate(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
    targets.forEach(function (t) { io.observe(t); });
  } else {
    targets.forEach(activate);
  }

  // الشريط العلوي: يصبح عاجيًا بعد تجاوز الواجهة
  var bar = document.querySelector(".rm-bar");
  var hero = document.querySelector(".rm-hero");
  if (bar && hero) {
    var onScroll = function () { bar.classList.toggle("is-solid", window.scrollY > hero.offsetHeight - 90); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // منع القائمة اليمنى على الصور (كبقية الموقع)
  document.addEventListener("contextmenu", function (e) { if (e.target.tagName === "IMG") e.preventDefault(); });
})();
