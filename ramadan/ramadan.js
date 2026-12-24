/* ═══════════════════════════════════════════════════════════════════
   ramadan.js — يبني صفحة «سجل الأثر» من window.RAMADAN_DATA (data.js)
   ─────────────────────────────────────────────────────────────────
   لا يعتمد على main.js ولا على أي مكتبة. كل النصوص تُكتب بـ textContent
   (لا innerHTML لبيانات)، فلا يمكن حقن شيفرة عبر ملف البيانات.

   الأقسام:
     0. الحماية من التضمين في إطار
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

  // حماية من «Clickjacking»: إن فُتحت الصفحة داخل إطار (iframe) في موقع آخر نحاول إخراجها
  // منه، ونُفرغها في كل الأحوال (المتصفحات الحديثة تمنع الإخراج بصمت دون خطأ، فلا يكفي catch).
  // (GitHub Pages لا تتيح ترويسة frame-ancestors، فهذا البديل.)
  if (window.top !== window.self) {
    try { window.top.location = window.self.location; } catch (e) { /* ممنوع: يكفي الإفراغ */ }
    document.documentElement.textContent = "";
    return;
  }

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
    else if (content !== null && content !== undefined) n.textContent = content;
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

  /* ── 5. مسيرة التميز: «سلّم الريادة» ──
     يحاكي صفحة «سنوات من الريادة» في تصور الدورة 14: شريط ذهبي يصعد قُطريًا على
     شكل درجات (سطح مائل + واجهة رأسية) وينتهي بسهم، والأعوام مكتوبة على الدرجات،
     ومن كل درجة خط يصل إلى إنجازاتها (بالتناوب فوق الشريط وتحته).

     الرسم SVG في إحداثيات ثابتة (عرض 1000)، والنصوص عناصر HTML فوقه بنِسب مئوية
     من نفس الإحداثيات، فيتحجّم كل شيء معًا. مصمم لخمس درجات (يتسع لستّ).
     على الجوال تُخفى النصوص الجانبية ويظهر السلّم وحده وتحته قائمة الإنجازات.

     الهندسة: الحافة العليا للشريط خط متعرج: مائل (DX, DY) ثم رأسي (RISE)…
     والحافة السفلى نفسها مزاحة بالمتجه OFF، فكل قطعة متوازي أضلاع. */
  (function renderMilestones() {
    var box = document.querySelector("[data-milestones]");
    if (!box) return;
    var M = D.milestones, n = M.length;
    var W = 1000, H = 640, DX = 125, DY = 55, RISE = 42, OFF = [24, 58];
    var x0 = W - 145 - n * DX, y0 = 560;
    var ns = "http://www.w3.org/2000/svg";
    function svgEl(tag, attrs) {
      var e = document.createElementNS(ns, tag);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      return e;
    }
    function quad(p, q) { // متوازي أضلاع بين قطعة الحافة العليا ونسختها المزاحة
      return [p, q, [q[0] + OFF[0], q[1] + OFF[1]], [p[0] + OFF[0], p[1] + OFF[1]]]
        .map(function (pt) { return pt[0].toFixed(1) + "," + pt[1].toFixed(1); }).join(" ");
    }
    var pct = function (v, of) { return (v / of * 100).toFixed(2) + "%"; };
    var angle = -Math.atan2(DY, DX) * 180 / Math.PI;

    var svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, class: "rm-ladder__svg", "aria-hidden": "true" });
    var defs = svgEl("defs", {});
    var g1 = svgEl("linearGradient", { id: "rmTread", x1: "0", y1: "0", x2: "0", y2: "1" });
    g1.appendChild(svgEl("stop", { offset: "0", "stop-color": "#ecdfc3" }));
    g1.appendChild(svgEl("stop", { offset: "1", "stop-color": "#dcc79f" }));
    var g2 = svgEl("linearGradient", { id: "rmRiser", x1: "0", y1: "0", x2: "1", y2: "0" });
    g2.appendChild(svgEl("stop", { offset: "0", "stop-color": "#cdb284" }));
    g2.appendChild(svgEl("stop", { offset: "1", "stop-color": "#e2d0aa" }));
    defs.appendChild(g1); defs.appendChild(g2); svg.appendChild(defs);

    var overlay = el("div", "rm-ladder__notes");
    var list = el("ol", "rm-ladder__list");

    M.forEach(function (m, i) {
      var p = [x0 + i * DX, y0 - i * (DY + RISE)];       // بداية سطح الدرجة (الحافة العليا)
      var q = [p[0] + DX, p[1] - DY];                     // نهايته
      var g = svgEl("g", { class: "rm-ladder__step" });
      g.style.setProperty("--i", i);
      g.appendChild(svgEl("polygon", { points: quad(p, q), fill: "url(#rmTread)" }));
      if (i < n - 1) {                                    // الواجهة الرأسية إلى الدرجة التالية
        g.appendChild(svgEl("polygon", { points: quad(q, [q[0], q[1] - RISE]), fill: "url(#rmRiser)" }));
      } else {                                            // القمة: رأس سهم
        var a1 = [q[0] - OFF[0] * .35, q[1] - OFF[1] * .35];
        var a2 = [q[0] + OFF[0] * 1.35, q[1] + OFF[1] * 1.35];
        var mid = [q[0] + OFF[0] / 2, q[1] + OFF[1] / 2];
        var len = Math.hypot(DX, DY), tip = [mid[0] + DX / len * 62, mid[1] - DY / len * 62];
        g.appendChild(svgEl("polygon", { points: [a1, tip, a2].map(function (t) { return t.join(","); }).join(" "), fill: "url(#rmTread)" }));
      }
      // العام مكتوبًا على سطح الدرجة بميلها
      var c = [p[0] + DX / 2 + OFF[0] / 2, p[1] - DY / 2 + OFF[1] / 2];
      var t = svgEl("text", { x: c[0].toFixed(1), y: c[1].toFixed(1), class: "rm-ladder__yr", transform: "rotate(" + angle.toFixed(1) + " " + c[0].toFixed(1) + " " + c[1].toFixed(1) + ")" });
      t.textContent = m.year;
      g.appendChild(t);

      // الخط الواصل والنص: الزوجية فوق الشريط (يسارًا)، والفردية تحته (يمينًا)
      var up = i % 2 === 0;
      var a = up ? [p[0] + DX / 2, p[1] - DY / 2] : [p[0] + DX / 2 + OFF[0], p[1] - DY / 2 + OFF[1]];
      var ty = up ? a[1] - 68 : a[1] + 66;
      var tx = up ? a[0] - 22 : a[0] + 22;
      var line = svgEl("polyline", { points: a.join(",") + " " + a[0] + "," + ty + " " + tx + "," + ty, class: "rm-ladder__line" });
      line.style.setProperty("--i", i);
      svg.appendChild(line);
      [a, [tx, ty]].forEach(function (pt) {
        var dot = svgEl("circle", { cx: pt[0], cy: pt[1], r: 3.5, class: "rm-ladder__dot" });
        dot.style.setProperty("--i", i);
        svg.appendChild(dot);
      });

      var ul = el("ul");
      (m.items || []).forEach(function (s) { ul.appendChild(el("li", null, s)); });
      var note = el("div", "rm-ladder__note " + (up ? "is-up" : "is-down"), [el("b", null, m.year), ul]);
      // الصندوق يلتصق بنقطة نهاية الخط ويأخذ عرض محتواه (حتى حد أقصى)
      if (up) note.style.right = pct(W - (tx - 8), W);
      else note.style.left = pct(tx + 8, W);
      note.style.maxWidth = pct(up ? 250 : 260, W);
      note.style.top = pct(ty, H);
      note.style.setProperty("--i", i);
      overlay.appendChild(note);

      list.appendChild(el("li", null, [el("b", null, m.year), ul.cloneNode(true)]));
      svg.appendChild(g);
    });
    // نقل الدرجات قبل الخطوط في ترتيب الرسم (الخطوط فوقها)
    svg.querySelectorAll(".rm-ladder__step").forEach(function (g) { svg.insertBefore(g, svg.querySelector(".rm-ladder__line")); });

    var head = el("p", "rm-ladder__head", "هذا التاريخ العريق.. نضعه بين أيديكم لنصنع قصة نجاح جديدة");
    var stage = el("div", "rm-ladder__stage", [svg, overlay]);
    box.appendChild(head);
    box.appendChild(stage);
    box.appendChild(list);

    // على الجوال لا تظهر النصوص الجانبية، فنقصّ مساحة الرسم على السلّم وحده ليكبر.
    var full = "0 0 " + W + " " + H;
    var tight = [x0 - 10, y0 - (n - 1) * (DY + RISE) - DY - 50, W - x0 - 50, (n - 1) * (DY + RISE) + DY + OFF[1] + 60];
    var mq = window.matchMedia("(max-width: 860px)");
    function fit() {
      svg.setAttribute("viewBox", mq.matches ? tight.join(" ") : full);
      stage.style.aspectRatio = mq.matches ? tight[2] + " / " + tight[3] : W + " / " + H;
    }
    fit();
    if (mq.addEventListener) mq.addEventListener("change", fit);
    box.setAttribute("data-reveal", "");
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
