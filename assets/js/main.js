/* =====================================================================
   main.js — السكربت المشترك لكل صفحات الموقع
   ---------------------------------------------------------------------
   يُحمَّل في الصفحات الأربع (الرئيسية، الإنجازات، المحتوى المرئي، 404)
   بالوسم: <script src="assets/js/main.js?v=…" defer>
   ولا يعتمد على أي مكتبة خارجية (شرط من شروط سياسة الأمان CSP).

   المحتويات:
     1. التهيئة والأدوات المساعدة
     2. التاريخ الهجري (يتحدث يوميًا تلقائيًا)
     3. الهيدر وشريط تقدم القراءة
     4. قائمة الجوال
     5. حركات الظهور عند التمرير  ← تستخدمها صفحتا الإنجازات والمحتوى
     6. العدّادات المتحركة (أرقام الرئيسية)
     7. الجسيمات الذهبية في واجهة الرئيسية
     8. مقاطع يوتيوب (تُحمَّل عند الضغط فقط)
     9. العناصر المؤقتة (إعلان «إنجاز جديد»)
    10. زر العودة للأعلى
    11. حماية الصور من الحفظ
    12. العارض (Lightbox)               ← تستخدمه كل الصفحات

   ما يتيحه هذا الملف لبقية السكربتات عبر الكائن window.HAWAMY:
     HAWAMY.el(tag, cls, text)   إنشاء عنصر HTML بنص آمن (textContent)
     HAWAMY.reveal(root)         تفعيل حركات الظهور لعناصر أُضيفت لاحقًا
     HAWAMY.movePill(seg, btn)   تحريك خلفية زر التبويب المختار (.seg-pill)
     HAWAMY.lightbox(items, i)   فتح العارض على قائمة صور/مقاطع
   لذلك يجب أن يُحمَّل main.js قبل achievements.js و media.js.
   ===================================================================== */
(function () {
  "use strict";

  /* =====================================================================
     1. التهيئة والأدوات المساعدة
     ===================================================================== */
  var doc = document.documentElement;

  // إضافة الصنف "js" إلى <html>: تعتمد عليه حركات الظهور في main.css
  // (‎.js [data-reveal]‎). إن لم يعمل JavaScript تبقى العناصر ظاهرة دون حركة.
  doc.classList.add("js");

  // حماية من «Clickjacking»: إن فُتح الموقع داخل إطار (iframe) في موقع آخر نحاول إخراجه
  // منه، ونُفرغ الصفحة في كل الأحوال (المتصفحات الحديثة تمنع الإخراج بصمت دون خطأ،
  // فلا يكفي catch). لا تتيح GitHub Pages ترويسة frame-ancestors، فهذا البديل.
  if (window.top !== window.self) {
    try { window.top.location = window.self.location; } catch (e) { /* ممنوع: يكفي الإفراغ */ }
    document.documentElement.textContent = "";
    return;
  }

  // احترام إعداد «تقليل الحركة» في جهاز الزائر: تُعطَّل الحركات والجسيمات.
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // اختصارات للبحث في الصفحة: $ لعنصر واحد، و $$ لكل العناصر (مصفوفة).
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // إنشاء عنصر بنص آمن: نستخدم textContent لا innerHTML حتى لا يُنفَّذ أي نص
  // كشيفرة (حماية من XSS). تستخدمه achievements.js و media.js أيضًا.
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  // تحريك الخلفية البيضاء (.seg-pill) تحت زر التبويب المختار في مجموعة .seg
  // (تبويبات المحتوى المرئي، وزر «طريقة العرض» في الإنجازات).
  // تُحسب المسافة من اليمين لأن الصفحة من اليمين إلى اليسار.
  function movePill(seg, active) {
    var pill = seg && seg.querySelector(".seg-pill");
    if (!pill || !active) return;
    var pr = seg.getBoundingClientRect(), r = active.getBoundingClientRect();
    pill.style.width = r.width + "px";
    pill.style.right = (pr.right - r.right) + "px";
  }

  window.HAWAMY = window.HAWAMY || {};
  window.HAWAMY.el = el;
  window.HAWAMY.movePill = movePill;

  /* =====================================================================
     2. التاريخ الهجري (تقويم أم القرى)
     ---------------------------------------------------------------------
     يملأ في كل الصفحات:
       [data-hijri]       شريط التاريخ في الهيدر (.hijri-full للشاشات الكبيرة
                          و .hijri-short للصغيرة) + التاريخ الميلادي في title
       [data-hijri-year]  السنة الهجرية في حقوق النشر بالفوتر
       [data-years-since] «سنوات العطاء» في أرقام الرئيسية
     ويتحدث تلقائيًا عند منتصف الليل، وعند الرجوع إلى الصفحة.
     يُحسب التاريخ في جهاز الزائر، فلا يحتاج أي خادم.
     ===================================================================== */
  var HIJRI_LOCALE = "ar-SA-u-ca-islamic-umalqura-nu-latn"; // nu-latn: أرقام 0-9

  // تفكيك التاريخ إلى أجزائه (اليوم، الشهر، السنة، اسم اليوم).
  function hijriParts(date) {
    var out = {};
    try {
      new Intl.DateTimeFormat(HIJRI_LOCALE, { day: "numeric", month: "long", year: "numeric", weekday: "long" })
        .formatToParts(date).forEach(function (p) { out[p.type] = p.value; });
    } catch (e) { /* متصفح قديم لا يدعم التقويم الهجري: يبقى النص الافتراضي */ }
    return out;
  }
  function hijriYear(date) {
    var y = parseInt(hijriParts(date || new Date()).year, 10);
    return isNaN(y) ? 1448 : y; // قيمة احتياطية للمتصفحات القديمة فقط
  }

  function renderHijri() {
    var now = new Date();
    var p = hijriParts(now);
    if (!p.year) return;
    var full = p.weekday + "، " + p.day + " " + p.month + " " + p.year + "هـ";
    var short = p.day + " " + p.month + " " + p.year + "هـ";
    var greg = "";
    try { greg = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { day: "numeric", month: "long", year: "numeric" }).format(now) + "م"; } catch (e) {}

    $$("[data-hijri]").forEach(function (box) {
      var f = $(".hijri-full", box), s = $(".hijri-short", box);
      if (f) f.textContent = full;
      if (s) s.textContent = short;
      if (!f && !s) box.textContent = full;
      if (greg) box.setAttribute("title", "الموافق " + greg);
      var t = $("time", box);
      if (t) t.setAttribute("datetime", now.toISOString().slice(0, 10));
    });

    var y = String(p.year);
    $$("[data-hijri-year]").forEach(function (e) { e.textContent = y; });

    // سنوات العطاء منذ سنة التأسيس (data-years-since="1421").
    // نطرح سنة إضافية لنقول «أكثر من N» بدقة (السنة الحالية لم تكتمل).
    $$("[data-years-since]").forEach(function (e) {
      var from = parseInt(e.getAttribute("data-years-since"), 10);
      var n = Math.max(1, hijriYear(now) - from - 1);
      e.setAttribute("data-count", n);            // يقرؤه العدّاد في القسم 6
      if (!e.dataset.counted) e.textContent = n;
    });
  }
  function scheduleMidnight() {
    var now = new Date();
    var next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 5);
    setTimeout(function () { renderHijri(); scheduleMidnight(); }, next - now);
  }
  renderHijri();
  scheduleMidnight();
  document.addEventListener("visibilitychange", function () { if (!document.hidden) renderHijri(); });

  /* =====================================================================
     3. الهيدر وشريط تقدم القراءة
     ---------------------------------------------------------------------
     - يضيف .is-scrolled إلى .site-header بعد نزول 12px (يصغر ويظهر له ظل).
     - يمد الشريط الذهبي .progress أعلى الصفحة حسب نسبة التمرير.
     requestAnimationFrame يمنع التكرار الزائد فيبقى التمرير سلسًا.
     ===================================================================== */
  var header = $(".site-header");
  var progress = $(".progress");
  var ticking = false;
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("is-scrolled", y > 12);
    if (progress) {
      var h = doc.scrollHeight - window.innerHeight;
      progress.style.transform = "scaleX(" + (h > 0 ? Math.min(1, y / h) : 0) + ")";
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* =====================================================================
     4. قائمة الجوال (تظهر تحت 940px)
     ---------------------------------------------------------------------
     زر .menu-toggle يضيف .menu-open إلى <html> فتنفتح القائمة (التصميم في
     main.css)، ويمنع تمرير الصفحة خلفها (.no-scroll على body).
     تُغلق عند: اختيار رابط، أو زر Esc، أو توسيع الشاشة فوق 940px.
     ===================================================================== */
  var toggle = $(".menu-toggle");
  function setMenu(open) {
    doc.classList.toggle("menu-open", open);
    document.body.classList.toggle("no-scroll", open);
    if (toggle) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "إغلاق القائمة" : "فتح القائمة");
    }
  }
  if (toggle) {
    toggle.addEventListener("click", function () { setMenu(!doc.classList.contains("menu-open")); });
    $$(".main-nav a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    // 940 يجب أن يطابق نقطة التحول @media (max-width: 940px) في main.css
    window.addEventListener("resize", function () { if (window.innerWidth > 940) setMenu(false); });
  }

  /* =====================================================================
     5. حركات الظهور عند التمرير
     ---------------------------------------------------------------------
     كل عنصر عليه data-reveal يبدأ مخفيًا (في main.css) ويظهر بإضافة
     .is-visible حين يدخل الشاشة. أنواعه: "" (صعود)، fade، right، left، zoom.
     data-stagger="0.08" على الأب: يؤخر ظهور أبنائه واحدًا بعد آخر.
     تُستدعى من جديد (HAWAMY.reveal) كلما أضافت صفحة عناصر جديدة.
     ===================================================================== */
  function initReveal(root) {
    var els = $$("[data-reveal]", root).filter(function (e) { return !e.classList.contains("is-visible"); });
    $$("[data-stagger]", root).forEach(function (group) {
      var step = parseFloat(group.getAttribute("data-stagger")) || 0.08;
      $$(":scope > [data-reveal]", group).forEach(function (e, i) { e.style.setProperty("--d", (i * step).toFixed(2) + "s"); });
    });
    if (reduceMotion || !("IntersectionObserver" in window)) {
      els.forEach(function (e) { e.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (e) { io.observe(e); });
  }
  window.HAWAMY.reveal = initReveal;
  initReveal(document);

  /* =====================================================================
     6. العدّادات المتحركة
     ---------------------------------------------------------------------
     كل عنصر عليه data-count="360" يعدّ تصاعديًا حتى الرقم حين يظهر.
     الأرقام الكبيرة (مثل 1421) تبدأ قبل الرقم بـ60 فقط حتى لا تطول الحركة.
     ===================================================================== */
  function animateCount(e) {
    var target = parseInt(e.getAttribute("data-count"), 10);
    if (isNaN(target)) return;
    e.dataset.counted = "1";
    if (reduceMotion) { e.textContent = target; return; }
    var start = performance.now(), dur = 1800;
    var from = target > 1000 ? target - 60 : 0;
    function step(t) {
      var k = Math.min(1, (t - start) / dur);
      var eased = 1 - Math.pow(1 - k, 4); // تباطؤ في النهاية
      e.textContent = Math.round(from + (target - from) * eased);
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = $$("[data-count]");
  if (counters.length) {
    if ("IntersectionObserver" in window) {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { animateCount(en.target); cio.unobserve(en.target); } });
      }, { threshold: 0.6 });
      counters.forEach(function (c) { cio.observe(c); });
    } else counters.forEach(animateCount);
  }

  /* =====================================================================
     7. الجسيمات الذهبية في واجهة الرئيسية (<canvas id="particles">)
     ---------------------------------------------------------------------
     نقاط ذهبية خفيفة تصعد ببطء. تتوقف عن الرسم حين تخرج الواجهة من الشاشة
     لتوفير البطارية، ولا تعمل إطلاقًا مع «تقليل الحركة».
     ===================================================================== */
  var canvas = $("#particles");
  if (canvas && !reduceMotion && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var dots = [], W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), running = true, raf;
    var size = function () {
      var r = canvas.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(46, (W * H) / 26000)); // عدد النقاط حسب المساحة (46 كحد أقصى)
      dots = [];
      for (var i = 0; i < n; i++) {
        dots.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 2.2 + .6, vy: -(Math.random() * .25 + .08), vx: (Math.random() - .5) * .15, a: Math.random() * .5 + .25, p: Math.random() * Math.PI * 2 });
      }
    };
    var draw = function () {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        d.x += d.vx; d.y += d.vy; d.p += .02;
        if (d.y < -10) { d.y = H + 10; d.x = Math.random() * W; }
        var al = d.a * (.6 + .4 * Math.sin(d.p)); // وميض خفيف
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(179,149,86," + al.toFixed(3) + ")"; // لون --gold-deep
        ctx.fill();
      }
      if (running) raf = requestAnimationFrame(draw);
    };
    size(); draw();
    var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(size, 200); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) {
        var vis = en[0].isIntersecting;
        if (vis && !running) { running = true; draw(); }
        if (!vis) { running = false; cancelAnimationFrame(raf); }
      }).observe(canvas);
    }
  }

  /* =====================================================================
     8. مقاطع يوتيوب
     ---------------------------------------------------------------------
     نستخدم youtube-nocookie.com (لا يضع ملفات تتبع حتى يُشغَّل المقطع).
     هذا النطاق مسموح في سياسة CSP بالصفحات (frame-src)، وأي نطاق آخر
     سيُحجب. صورة المقطع من i.ytimg.com مسموحة كذلك (img-src).
     ===================================================================== */
  function youtubeFrame(id, title) {
    var f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?autoplay=1&rel=0&modestbranding=1&playsinline=1";
    f.title = title || "مقطع فيديو";
    f.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen";
    f.setAttribute("allowfullscreen", "");
    f.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    f.loading = "lazy";
    return f;
  }

  // المقطع التعريفي في الرئيسية: <button data-yt="معرّف_المقطع">.
  // تظهر صورة المقطع أولًا، ولا يُحمَّل يوتيوب إلا عند الضغط (أسرع للصفحة).
  $$("[data-yt]").forEach(function (btn) {
    var img = $("img", btn), fb = img && img.getAttribute("data-fallback");
    function useFallback() { if (fb && img.src !== fb) img.src = fb; }
    if (img) {
      // صورة maxresdefault لا تتوفر لكل المقاطع: ننتقل إلى hqdefault، وإن فشلت نخفي الصورة.
      img.addEventListener("error", function () { if (fb && img.src !== fb) useFallback(); else img.hidden = true; });
      // حين لا تتوفر الدقة العالية يعيد يوتيوب صورة رمادية 120×90 بدل الخطأ.
      img.addEventListener("load", function () { if (img.naturalWidth <= 120) useFallback(); });
      if (img.complete && img.naturalWidth && img.naturalWidth <= 120) useFallback();
    }
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-yt");
      if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return; // معرّفات يوتيوب 11 حرفًا دائمًا
      var wrap = document.createElement("div");
      wrap.className = "video-frame";
      wrap.appendChild(youtubeFrame(id, btn.getAttribute("data-yt-title")));
      btn.parentNode.replaceChild(wrap, btn);
    });
  });

  /* =====================================================================
     9. العناصر المؤقتة
     ---------------------------------------------------------------------
     أي عنصر عليه data-until="2027-01-02T00:00:00+03:00" يظهر حتى ذلك الوقت
     ثم يُحذف تلقائيًا (يبدأ بالسمة hidden حتى لا يومض قبل الفحص).
     data-dismiss-key: اسم يُحفظ في متصفح الزائر حين يغلقه بزر [data-dismiss]
     فلا يظهر له مرة أخرى.  المستخدم حاليًا: إعلان «إنجاز جديد» في الرئيسية.
     ===================================================================== */
  $$("[data-until]").forEach(function (box) {
    var until = Date.parse(box.getAttribute("data-until"));
    var key = box.getAttribute("data-dismiss-key");
    var dismissed = false;
    try { dismissed = !!(key && localStorage.getItem(key)); } catch (e) { /* التخزين محظور (تصفح خفي مثلًا) */ }
    if (isNaN(until) || Date.now() >= until || dismissed) { box.parentNode.removeChild(box); return; }
    box.hidden = false;
    $$("[data-dismiss]", box).forEach(function (btn) {
      btn.addEventListener("click", function () {
        try { if (key) localStorage.setItem(key, "1"); } catch (e) {}
        box.classList.add("is-closing");             // حركة الإغلاق في main.css (.45s)
        setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 450);
      });
    });
  });

  /* =====================================================================
     10. زر العودة للأعلى (في الفوتر: [data-to-top])
     ===================================================================== */
  $$("[data-to-top]").forEach(function (b) {
    b.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }); });
  });

  /* =====================================================================
     11. حماية الصور من الحفظ
     ---------------------------------------------------------------------
     تمنع القائمة اليمنى وسحب الصور. هذه حماية «تصعّب» التنزيل ولا تمنعه
     تمامًا (لا يوجد موقع يستطيع ذلك). وتكملها في main.css خاصية
     -webkit-touch-callout لمنع الحفظ بالضغط المطوّل في آيفون.
     ===================================================================== */
  document.addEventListener("contextmenu", function (e) {
    if (e.target.closest("img, .lightbox, .g-item, .album, .ach-media, .feature-media, video")) e.preventDefault();
  });
  document.addEventListener("dragstart", function (e) { if (e.target.tagName === "IMG") e.preventDefault(); });

  /* =====================================================================
     12. العارض (Lightbox)
     ---------------------------------------------------------------------
     الاستخدام من أي سكربت:
       HAWAMY.lightbox([{ type:"image", src:"…", caption:"…" },
                        { type:"youtube", id:"…", caption:"…" }], رقم_البداية)
     أو بلا سكربت: أي عنصر عليه data-zoom="رابط_الصورة" (ومعه اختياريًا
     data-caption و data-zoom-group لتجميع عدة صور في عارض واحد).
     يدعم: الأسهم ولوحة المفاتيح، والسحب يمينًا ويسارًا للتنقل، والسحب للأسفل
     للإغلاق، والنقر المزدوج والقرص للتكبير، وزر التكبير.
     يُبنى مرة واحدة عند أول فتح فقط (لا يثقل تحميل الصفحة).
     ===================================================================== */
  var ICONS = {
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
    zoom: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/></svg>'
  };

  var LB = null;
  function buildLightbox() {
    var box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "عارض الصور");
    // القالب ثابت (لا يحتوي بيانات من الزائر) لذا innerHTML هنا آمن.
    box.innerHTML =
      '<div class="lb-top"><span class="lb-counter"></span><div class="lb-actions">' +
      '<button class="lb-btn lb-zoom" type="button" aria-label="تكبير">' + ICONS.zoom + '</button>' +
      '<button class="lb-btn lb-close" type="button" aria-label="إغلاق">' + ICONS.close + '</button></div></div>' +
      '<div class="lb-stage"><button class="lb-btn lb-nav lb-prev" type="button" aria-label="السابق">' + ICONS.prev + '</button>' +
      '<div class="lb-track"></div>' +
      '<button class="lb-btn lb-nav lb-next" type="button" aria-label="التالي">' + ICONS.next + '</button></div>' +
      '<div class="lb-cap" aria-live="polite"></div>';
    document.body.appendChild(box);

    // حالة العارض: القائمة، والعنصر الحالي، والتكبير والإزاحة، وآخر عنصر كان عليه التركيز.
    var state = { items: [], i: 0, scale: 1, tx: 0, ty: 0, lastFocus: null };
    var track = $(".lb-track", box), cap = $(".lb-cap", box), counter = $(".lb-counter", box);
    var zoomBtn = $(".lb-zoom", box);
    var media = null; // العنصر المعروض حاليًا (.lb-media)

    function apply(anim) {
      if (!media) return;
      media.style.transition = anim ? "" : "none";
      media.style.transform = "translate(" + state.tx + "px," + state.ty + "px) scale(" + state.scale + ")";
      media.classList.toggle("zoomed", state.scale > 1);
    }
    function resetZoom() { state.scale = 1; state.tx = 0; state.ty = 0; apply(true); }

    // عرض العنصر رقم state.i
    function render() {
      var it = state.items[state.i];
      track.textContent = "";
      media = document.createElement("div");
      media.className = "lb-media enter";
      if (it.type === "youtube") {
        var v = document.createElement("div");
        v.className = "lb-video";
        v.appendChild(youtubeFrame(it.id, it.caption));
        media.appendChild(v);
        zoomBtn.hidden = true;
      } else {
        var img = document.createElement("img");
        img.src = it.src;
        img.alt = it.caption || "";
        img.draggable = false;
        img.decoding = "async";
        media.appendChild(img);
        // طبقة شفافة فوق الصورة: تمنع الضغط المطوّل/السحب على الصورة نفسها.
        media.appendChild(el("div", "shield"));
        zoomBtn.hidden = false;
      }
      track.appendChild(media);
      cap.textContent = it.caption || "";
      var multi = state.items.length > 1;
      counter.textContent = multi ? (state.i + 1) + " / " + state.items.length : "";
      $(".lb-prev", box).hidden = !multi;
      $(".lb-next", box).hidden = !multi;
      state.scale = 1; state.tx = 0; state.ty = 0;
      // تحميل الصورة التالية مسبقًا ليكون التنقل فوريًا.
      var nx = state.items[(state.i + 1) % state.items.length];
      if (nx && nx.type !== "youtube") { var pre = new Image(); pre.src = nx.src; }
    }
    function go(d) {
      if (state.items.length < 2) return;
      state.i = (state.i + d + state.items.length) % state.items.length;
      render();
    }
    function open(items, i) {
      state.items = items; state.i = i || 0; state.lastFocus = document.activeElement;
      render();
      box.classList.add("open");
      document.body.classList.add("no-scroll");
      setTimeout(function () { $(".lb-close", box).focus({ preventScroll: true }); }, 50);
    }
    function close() {
      box.classList.remove("open");
      document.body.classList.remove("no-scroll");
      // نفرّغ المحتوى بعد انتهاء حركة الإغلاق (يوقف تشغيل الفيديو أيضًا).
      setTimeout(function () { if (!box.classList.contains("open")) track.textContent = ""; }, 350);
      if (state.lastFocus && state.lastFocus.focus) state.lastFocus.focus({ preventScroll: true });
    }

    // ---- الأزرار ولوحة المفاتيح ----
    $(".lb-close", box).addEventListener("click", close);
    // في واجهة RTL يكون «التالي» على اليسار، والسهم الأيسر ينقل للتالي.
    $(".lb-next", box).addEventListener("click", function () { go(1); });
    $(".lb-prev", box).addEventListener("click", function () { go(-1); });
    zoomBtn.addEventListener("click", function () {
      if (state.scale > 1) resetZoom(); else { state.scale = 2.2; apply(true); }
    });
    // الضغط على الخلفية الفارغة يغلق العارض.
    $(".lb-stage", box).addEventListener("click", function (e) { if (e.target === e.currentTarget || e.target === track) close(); });
    document.addEventListener("keydown", function (e) {
      if (!box.classList.contains("open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") go(1);
      else if (e.key === "ArrowRight") go(-1);
      else if (e.key === "Tab") {
        // إبقاء التركيز داخل العارض (متطلب إمكانية الوصول للنوافذ المنبثقة).
        var f = $$("button:not([hidden])", box);
        var idx = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(idx + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });

    // ---- اللمس والفأرة (Pointer Events) ----
    // سحب أفقي: تنقل | سحب للأسفل: إغلاق | نقر مزدوج: تكبير
    // إصبعان: قرص للتكبير | عند التكبير: السحب يحرك الصورة
    var pts = {}, startX = 0, startY = 0, dx = 0, dy = 0, lastTap = 0, pinchDist = 0, pinchScale = 1, moved = false;
    var stage = $(".lb-stage", box);
    function dist() { var k = Object.keys(pts); if (k.length < 2) return 0; var a = pts[k[0]], b = pts[k[1]]; return Math.hypot(a.x - b.x, a.y - b.y); }
    stage.addEventListener("pointerdown", function (e) {
      if (e.target.closest(".lb-btn")) return;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (Object.keys(pts).length === 2) { pinchDist = dist(); pinchScale = state.scale; return; }
      startX = e.clientX - state.tx; startY = e.clientY - state.ty;
      dx = 0; dy = 0; moved = false;
      if (stage.setPointerCapture) stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener("pointermove", function (e) {
      if (!pts[e.pointerId] || !media) return;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (Object.keys(pts).length === 2 && pinchDist) {
        state.scale = Math.max(1, Math.min(4, pinchScale * dist() / pinchDist)); // التكبير بين 1 و4
        apply(false); moved = true; return;
      }
      if (state.scale > 1) {
        state.tx = e.clientX - startX; state.ty = e.clientY - startY; apply(false); moved = true;
      } else {
        dx = e.clientX - (startX + state.tx); dy = e.clientY - (startY + state.ty);
        if (Math.abs(dx) > 6 || Math.abs(dy) > 6) moved = true;
        if (state.items.length > 1 && Math.abs(dx) > Math.abs(dy)) {
          media.style.transition = "none";
          media.style.transform = "translateX(" + dx + "px)";
          media.style.opacity = String(1 - Math.min(.5, Math.abs(dx) / 600));
        } else if (dy > 0) {
          media.style.transition = "none";
          media.style.transform = "translateY(" + dy + "px)";
          box.style.backgroundColor = "rgba(24,23,17," + (0.94 - Math.min(.5, dy / 600)).toFixed(2) + ")";
        }
      }
    });
    function end(e) {
      if (!pts[e.pointerId]) return;
      delete pts[e.pointerId];
      if (Object.keys(pts).length) return;
      pinchDist = 0;
      box.style.backgroundColor = "";
      if (!media) return;
      if (state.scale > 1) { if (state.scale < 1.05) resetZoom(); return; }
      media.style.opacity = "";
      // عتبات السحب: 70px أفقيًا للتنقل، و110px للأسفل للإغلاق.
      if (state.items.length > 1 && Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy)) { go(dx > 0 ? 1 : -1); return; }
      if (dy > 110 && Math.abs(dy) > Math.abs(dx)) { close(); return; }
      media.style.transition = ""; media.style.transform = "";
      if (!moved) {
        var now = Date.now();
        if (now - lastTap < 300 && state.items[state.i].type !== "youtube") { // نقر مزدوج
          var r = media.getBoundingClientRect();
          state.scale = 2.2;
          state.tx = (r.left + r.width / 2 - e.clientX) * 1.2;
          state.ty = (r.top + r.height / 2 - e.clientY) * 1.2;
          apply(true); lastTap = 0;
        } else lastTap = now;
      }
    }
    stage.addEventListener("pointerup", end);
    stage.addEventListener("pointercancel", end);
    // منع آيفون من تكبير الصفحة كلها أو تمريرها أثناء استخدام العارض.
    box.addEventListener("gesturestart", function (e) { e.preventDefault(); });
    box.addEventListener("touchmove", function (e) { e.preventDefault(); }, { passive: false });
    stage.addEventListener("dblclick", function (e) { e.preventDefault(); });

    return { open: open, close: close };
  }
  window.HAWAMY.lightbox = function (items, i) {
    if (!LB) LB = buildLightbox();
    LB.open(items, i);
  };

  // الصور القابلة للتكبير مباشرة من HTML (data-zoom)، مثل صورة الإعلان في الرئيسية.
  document.addEventListener("click", function (e) {
    var z = e.target.closest("[data-zoom]");
    if (!z) return;
    e.preventDefault();
    var group = z.getAttribute("data-zoom-group");
    var nodes = group ? $$('[data-zoom-group="' + group + '"]') : [z];
    var items = nodes.map(function (n) { return { type: "image", src: n.getAttribute("data-zoom"), caption: n.getAttribute("data-caption") || "" }; });
    window.HAWAMY.lightbox(items, Math.max(0, nodes.indexOf(z)));
  });
})();
