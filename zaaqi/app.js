/* ═════════════════════════════════════════════════════════════════════
   app.js — منطق صفحة الحلقات النوعية (الزعاقي)
   كان سكربتًا داخل index.html، ونُقل إلى ملف مستقل حتى تمنع سياسة الأمان (CSP)
   أي سكربت داخلي. سكربت عادي (ليس module): دواله عامة كما كانت، ويعتمد عليها
   announce.js و ach-list.js. ترتيب التحميل في index.html:
   data/current.js ← app.js ← announce.js ← ../data/achievements.js ← ach-list.js
   ═════════════════════════════════════════════════════════════════════ */

// حماية من «Clickjacking»: إن فُتحت الصفحة داخل إطار (iframe) في موقع آخر نحاول إخراجها،
// ونُفرغها في كل الأحوال (المتصفحات الحديثة تمنع الإخراج بصمت دون خطأ). لا تتيح GitHub Pages
// ترويسة frame-ancestors، فهذا البديل.
if (window.top !== window.self) {
  try { window.top.location = window.self.location; } catch (e) { /* ممنوع: يكفي الإفراغ */ }
  document.documentElement.textContent = '';
  throw new Error('framed');
}

/* ============ بيانات الشهر ============
   البيانات لا تُكتب هنا، بل في مجلد data/: ملف لكل شهر (مثل data/2026-10.js)،
   والشهر المعروض يحدده data/current.js. */
var M = null;        // بيانات الشهر المعروض
var HALAQAT = [];
var ORD_NAMES = ['','الأولى','الثانية','الثالثة','الرابعة','الخامسة','السادسة','السابعة','الثامنة','التاسعة'];
var LEVEL_NAMES = ['','الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر'];

/* الإجماليات: تُجمع من الحلقات، إلا إذا ذكر ملف الشهر الإجماليات المطبوعة في التقرير (totals) فتُعتمد */
function monthTotals(){
  var sum = function(k){ return HALAQAT.reduce(function(s,h){ return s + (h[k] || 0); }, 0); };
  var t = (M && M.totals) || {};
  return { students: t.students != null ? t.students : sum('students'),
           hifz: t.hifz != null ? t.hifz : sum('hifz'),
           mur: t.mur != null ? t.mur : sum('mur') };
}
/* شهر مراجعة: تقرير بلا أوجه حفظ (تُحذف hifz و hifzPlan من كل الحلقات في ملف الشهر)،
   فتختفي خانات الحفظ من البطاقات والإحصائيات بدل أن تظهر أصفارًا. */
function hasHifz(){ return HALAQAT.some(function(h){ return h.hifz != null; }); }
function fmt(n){ return Number(n).toLocaleString('en-US', { maximumFractionDigits:1 }); }
function countWord(n, one, two, few, many){
  var r = n % 100;
  if(n === 1) return one;
  if(n === 2) return two;
  if(r >= 3 && r <= 10) return few;
  if(r >= 11) return many;
  return one;            // 100، 200 ... : «مئة طالب»
}
function studentsWord(n){ return countWord(n, 'طالب', 'طالبان', 'طلاب', 'طالبًا'); }
function facesWord(n){ return n % 1 ? 'وجهًا' : countWord(n, 'وجه', 'وجهان', 'أوجه', 'وجهًا'); }
function teachersWord(n){ return countWord(n, 'معلم', 'معلمان', 'معلمين', 'معلمًا'); }
var HALAQAT_COUNT_WORDS = {3:'الثلاث',4:'الأربع',5:'الخمس',6:'الست',7:'السبع',8:'الثماني',9:'التسع',10:'العشر'};
function escAttr(t){ return String(t).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;'); }
function halaqaTitle(h){ return 'حلقة ' + h.name; }
function distinctCount(list, key){ var seen = {}; list.forEach(function(x){ seen[x[key]] = 1; }); return Object.keys(seen).length; }
function halaqatCount(list){ return distinctCount(list, 'ord'); }
function halaqatWord(n){ return countWord(n, 'حلقة', 'حلقتان', 'حلقات', 'حلقة'); }
/* اسم مختصر للرسوم: يميّز الحلقتين المتشابهتين في الاسم برقم الحلقة، والحلقة ذات المستويين بالمستوى */
function barLabel(h){
  var same = HALAQAT.filter(function(x){ return x.name === h.name; });
  if(same.length < 2) return h.name;
  var sameOrd = same.every(function(x){ return x.ord === h.ord; });
  return h.name + ' <small>(' + (sameOrd ? 'المستوى ' + LEVEL_NAMES[h.level] : ORD_NAMES[h.ord]) + ')</small>';
}

var ICON_HIFZ = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/></svg>';
var ICON_MUR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>';

/* ============ سُلّم المستويات ============ */
function renderLadder(){
  var byLevel = HALAQAT.slice().sort(function(a,b){ return a.level - b.level; });
  document.getElementById('ladder').style.setProperty('--steps', byLevel.length);
  document.getElementById('ladder').innerHTML = byLevel.map(function(h){
    var height = 122 + (h.level - 1) * 16;
    return '<button class="step" style="height:'+height+'px" data-jump="'+h._i+'" aria-label="المستوى '+LEVEL_NAMES[h.level]+': '+halaqaTitle(h)+'">' +
      '<span class="lv">المستوى</span><span class="lvn">'+h.level+'</span>' +
      '<span class="nm">'+h.name+'</span><span class="st">'+h.students+' '+studentsWord(h.students)+'</span></button>';
  }).join('');
}

/* ============ بطاقات الحلقات ============ */
function cardHtml(h){
  return '<article class="halaqa-card reveal" id="halaqa-'+h._i+'">' +
    (h.photo
      ? '<div class="hc-photo"><button data-lightbox="'+monthImg(h.photo)+'" data-caption="الحلقة '+ORD_NAMES[h.ord]+': '+halaqaTitle(h)+'" aria-label="عرض صورة الحلقة '+ORD_NAMES[h.ord]+'">' +
        '<img src="'+monthImg(h.photo)+'" alt="طلاب '+halaqaTitle(h)+'" loading="lazy" width="1000" height="667"'+(h.photoPos ? ' style="object-position:'+h.photoPos+'"' : '')+'></button>'
      : '<div class="hc-photo no-img">') +
      '<span class="hc-ord">الحلقة '+ORD_NAMES[h.ord]+'</span></div>' +
    '<div class="hc-body">' +
      '<div class="hc-top"><h3>'+halaqaTitle(h)+'<small>رضي الله عنه</small></h3><span class="hc-level">المستوى '+LEVEL_NAMES[h.level]+'</span></div>' +
      '<div class="hc-people"><div><span>المعلم</span><b>'+h.teacher+'</b></div><div><span>المشرف</span><b>'+h.sup+'</b></div></div>' +
      '<div class="hc-stats">' +
        '<div><b>'+h.students+'</b><span>'+studentsWord(h.students)+'</span></div>' +
        (h.hifz != null ? '<div><b>'+fmt(h.hifz)+'</b><span>أوجه الحفظ</span></div>' : '') +
        '<div><b>'+fmt(h.mur)+'</b><span>أوجه المراجعة</span></div>' +
      '</div>' +
      '<div class="hc-plan">' +
        (h.hifzPlan ? '<div class="plan-row"><span class="plan-ico hifz">'+ICON_HIFZ+'</span><div><span>منهج الحفظ</span><p>'+h.hifzPlan+'</p></div></div>' : '') +
        '<div class="plan-row"><span class="plan-ico mur">'+ICON_MUR+'</span><div><span>منهج المراجعة</span><p>'+h.murPlan+'</p></div></div>' +
      '</div>' +
    '</div></article>';
}
var currentSort = 'ord';
function renderCards(){
  var list = HALAQAT.slice().sort(function(a,b){ return currentSort === 'level' ? a.level - b.level : (a.ord - b.ord || a.level - b.level); });
  var grid = document.getElementById('halaqaGrid');
  grid.innerHTML = list.map(cardHtml).join('');
  reveal(grid);
}
document.getElementById('sortSeg').addEventListener('click', function(e){
  var b = e.target.closest('button'); if(!b) return;
  currentSort = b.dataset.sort;
  this.querySelectorAll('button').forEach(function(x){ x.classList.toggle('active', x === b); });
  renderCards();
});
document.getElementById('ladder').addEventListener('click', function(e){
  var b = e.target.closest('[data-jump]'); if(!b) return;
  var card = document.getElementById('halaqa-' + b.dataset.jump);
  if(!card) return;
  card.classList.add('in-view');
  card.scrollIntoView({ behavior:'smooth', block:'start' });
  card.classList.remove('flash'); void card.offsetWidth; card.classList.add('flash');
});

/* ============ الإحصائيات ============ */
function renderStats(){
  var maxS = Math.max.apply(null, HALAQAT.map(function(h){ return h.students; }));
  var byLevel = HALAQAT.slice().sort(function(a,b){ return a.level - b.level; });
  document.getElementById('studentBars').innerHTML = byLevel.map(function(h){
    return '<div class="bar-row"><div class="bar-name" title="'+halaqaTitle(h)+'">'+barLabel(h)+'</div>' +
      '<div class="bar-track"><div class="bar-fill" data-w="'+(h.students/maxS*100)+'"></div></div>' +
      '<div class="bar-val">'+h.students+'</div></div>';
  }).join('');

  var maxF = Math.max.apply(null, HALAQAT.map(function(h){ return Math.max(h.hifz || 0, h.mur); }));
  document.getElementById('pairBars').innerHTML = HALAQAT.map(function(h){
    return '<div class="pair-row"><div class="bar-name" title="'+halaqaTitle(h)+'">'+barLabel(h)+'</div>' +
      '<div class="pair-bars">' +
        (h.hifz != null ? '<div class="pair-line"><div class="bar-track"><div class="bar-fill" data-w="'+(h.hifz/maxF*100)+'"></div></div><div class="bar-val">'+fmt(h.hifz)+'</div></div>' : '') +
        '<div class="pair-line mur"><div class="bar-track"><div class="bar-fill" data-w="'+(h.mur/maxF*100)+'"></div></div><div class="bar-val">'+fmt(h.mur)+'</div></div>' +
      '</div></div>';
  }).join('');

  var sups = {};
  HALAQAT.forEach(function(h){
    sups[h.sup] = sups[h.sup] || { ords:{}, students:0 };
    sups[h.sup].ords[h.ord] = 1; sups[h.sup].students += h.students;
  });
  document.getElementById('supGrid').innerHTML = Object.keys(sups).map(function(name){
    var s = sups[name]; s.halaqat = Object.keys(s.ords).length; var initial = name.replace('أ. ','').charAt(0);
    return '<div class="sup-card"><div class="who"><div class="av">'+initial+'</div><div><b>'+name+'</b><span>مشرف تربوي</span></div></div>' +
      '<div class="nums"><div><b>'+s.halaqat+'</b><span>'+halaqatWord(s.halaqat)+'</span></div><div><b>'+s.students+'</b><span>'+studentsWord(s.students)+'</span></div></div></div>';
  }).join('');

  var teachers = {};
  HALAQAT.forEach(function(h){ teachers[h.teacher] = teachers[h.teacher] || {}; teachers[h.teacher][h.ord] = 1; });
  document.getElementById('teacherChips').innerHTML = Object.keys(teachers).map(function(t){
    var n = Object.keys(teachers[t]).length;
    return '<span>'+t+'<em>'+(n === 1 ? 'حلقة' : n === 2 ? 'حلقتان' : n+' حلقات')+'</em></span>';
  }).join('');

  var topH = HALAQAT.slice().sort(function(a,b){ return b.hifz - a.hifz; })[0];
  var topM = HALAQAT.slice().sort(function(a,b){ return b.mur - a.mur; })[0];
  var T = monthTotals(), totalS = T.students, totalH = T.hifz, totalM = T.mur;
  var avgM = Math.round(totalM/totalS), withHifz = hasHifz();
  document.getElementById('insights').innerHTML =
    (!withHifz ? '' : '<div class="insight reveal"><span>الأعلى في أوجه الحفظ</span><b>'+halaqaTitle(topH)+'</b><p>الحلقة '+ORD_NAMES[topH.ord]+'، المستوى '+LEVEL_NAMES[topH.level]+': <strong>'+fmt(topH.hifz)+'</strong> '+facesWord(topH.hifz)+'.</p></div>') +
    '<div class="insight reveal"><span>الأعلى في أوجه المراجعة</span><b>'+halaqaTitle(topM)+'</b><p>الحلقة '+ORD_NAMES[topM.ord]+'، المستوى '+LEVEL_NAMES[topM.level]+': <strong>'+fmt(topM.mur)+'</strong> '+facesWord(topM.mur)+'.</p></div>' +
    '<div class="insight reveal"><span>متوسط الطالب الواحد</span>' + (withHifz
      ? '<b>نحو '+Math.round(totalH/totalS)+' '+facesWord(Math.round(totalH/totalS))+' حفظًا</b><p>ونحو <strong>'+avgM+'</strong> '+facesWord(avgM)+' مراجعةً، على مستوى الحلقات كلها.</p>'
      : '<b>نحو '+avgM+' '+facesWord(avgM)+' مراجعةً</b><p>على مستوى الحلقات كلها.</p>') + '</div>';
}
function animateBars(container){
  requestAnimationFrame(function(){
    container.querySelectorAll('.bar-fill').forEach(function(el){ el.style.width = el.dataset.w + '%'; });
  });
}

/* ============ عدّاد + ظهور تدريجي ============ */
var revealObserver = ('IntersectionObserver' in window) ? new IntersectionObserver(function(entries){
  entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in-view'); revealObserver.unobserve(en.target); } });
}, { threshold:0.12 }) : null;
function reveal(container){
  container.querySelectorAll('.reveal').forEach(function(el, i){
    if(!revealObserver){ el.classList.add('in-view'); return; }
    el.style.transitionDelay = (i % 6) * 0.05 + 's';
    revealObserver.observe(el);
  });
}
function animateCounters(container){
  container.querySelectorAll('[data-count]').forEach(function(el){
    var target = parseFloat(el.dataset.count); var start = performance.now(); var dur = 1000;
    var decimals = (String(el.dataset.count).split('.')[1] || '').length;
    function tick(now){
      var p = Math.min(1, (now - start) / dur); var e = 1 - Math.pow(1 - p, 3);
      var v = target * e;
      el.textContent = v.toLocaleString('en-US', { minimumFractionDigits: p < 1 ? 0 : decimals, maximumFractionDigits: p < 1 ? 0 : decimals });
      if(p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}

/* ============ التبويبات ============ */
var navBtns = document.querySelectorAll('.nav-btn');
var sections = document.querySelectorAll('.page-section');
var seen = {};
function activateTab(target, opts){
  opts = opts || {};
  if(!document.getElementById(target)) target = 'home';
  navBtns.forEach(function(b){ b.classList.toggle('active', b.dataset.target === target); });
  sections.forEach(function(s){ s.classList.toggle('active', s.id === target); });
  var sec = document.getElementById(target);
  if(!seen[target]){
    seen[target] = true;
    animateCounters(sec);
  }
  reveal(sec);
  if(target === 'stats') animateBars(sec);
  if(!opts.noHash && history.replaceState) history.replaceState(null, '', target === 'home' ? location.pathname : '#' + target);
  if(!opts.noScroll) window.scrollTo({ top:0, behavior:'smooth' });
  closeMobileNav();
}
navBtns.forEach(function(b){ b.addEventListener('click', function(){ activateTab(b.dataset.target); }); });
document.querySelectorAll('[data-goto]').forEach(function(b){ b.addEventListener('click', function(){ activateTab(b.dataset.goto); }); });

var navToggle = document.getElementById('navToggle');
var siteNav = document.getElementById('siteNav');
function closeMobileNav(){ siteNav.classList.remove('open'); navToggle.setAttribute('aria-expanded','false'); }
navToggle.addEventListener('click', function(){
  var open = siteNav.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
});

/* ============ حماية الصور ============
   منع القائمة اليمنى والسحب على الصور فقط (بقية الصفحة طبيعية)، ومعها تنسيق img في index.html.
   تصعّب الحفظ على الزائر العادي، ولا تمنع لقطة الشاشة: لا يتيح ذلك أي متصفح. */
['contextmenu', 'dragstart'].forEach(function(type){
  document.addEventListener(type, function(e){ if(e.target.tagName === 'IMG') e.preventDefault(); });
});

/* ============ عارض الصور ============ */
var lb = document.getElementById('lightbox');
document.addEventListener('click', function(e){
  var t = e.target.closest('[data-lightbox]'); if(!t) return;
  document.getElementById('lbImg').src = t.dataset.lightbox;
  document.getElementById('lbImg').alt = t.dataset.caption || '';
  document.getElementById('lbCap').textContent = t.dataset.caption || '';
  if(lb.showModal) lb.showModal(); else window.open(t.dataset.lightbox, '_blank');
});
document.getElementById('lbClose').addEventListener('click', function(){ lb.close(); });
lb.addEventListener('click', function(e){ if(e.target === lb) lb.close(); });

/* ============ نصوص الشهر وأرقامه ============ */
/* صورة الشهر من مجلده، ويمكن استعمال صورة من شهر آخر بكتابة مجلده: '2025-12/album-01.jpg'،
   أو صورة مشتركة من موقع الحوامي بمسار يبدأ بـ '../assets/' */
function monthImg(file){ return file.indexOf('../') === 0 ? file : 'images/' + (file.indexOf('/') > -1 ? file : M.id + '/' + file); }
function setCount(id, n){ var el = document.getElementById(id); el.dataset.count = n; el.textContent = fmt(n); }
function renderMonth(){
  var T = monthTotals(), totalS = T.students, totalH = T.hifz, totalM = T.mur;
  var teachers = {}; HALAQAT.forEach(function(h){ teachers[h.teacher] = 1; });
  var nTeachers = Object.keys(teachers).length;
  var levels = HALAQAT.map(function(h){ return h.level; });
  var nLevels = levels.filter(function(v,i){ return levels.indexOf(v) === i; }).length;
  var minL = Math.min.apply(null, levels), maxL = Math.max.apply(null, levels);

  document.body.classList.toggle('review-only', !hasHifz());   // تنسيقه في index.html (شهر المراجعة)
  document.getElementById('heroPeriod').textContent = 'تقرير شهر ' + M.label;
  document.querySelectorAll('.month-label').forEach(function(el){ el.textContent = M.label; });
  document.getElementById('levelsCount').textContent = nLevels;
  var nHalaqat = halaqatCount(HALAQAT);
  setCount('bsHalaqat', nHalaqat);
  setCount('bsStudents', totalS); document.getElementById('bsStudentsLbl').textContent = studentsWord(totalS);
  setCount('bsTeachers', nTeachers); document.getElementById('bsTeachersLbl').textContent = teachersWord(nTeachers);
  setCount('kpiStudents', totalS); setCount('kpiHifz', totalH); setCount('kpiMur', totalM);
  setCount('kpiHalaqat', nHalaqat); setCount('kpiTeachers', nTeachers);

  var title = HALAQAT_COUNT_WORDS[nHalaqat] ? 'الحلقات ' + HALAQAT_COUNT_WORDS[nHalaqat] : 'الحلقات';
  document.getElementById('halaqatTitle').textContent = title;
  document.getElementById('navHalaqat').textContent = title;
  document.getElementById('levelsRange').textContent = minL === maxL
    ? 'في المستوى ' + LEVEL_NAMES[minL]
    : 'من المستوى ' + LEVEL_NAMES[minL] + ' إلى المستوى ' + LEVEL_NAMES[maxL];
}

/* ============ المنجزات ============ */
function renderAchievements(){
  var list = M.achievements || [];
  // نسخة الحوامي: التبويب يبقى ظاهرًا لوجود «سجل إنجازات المجمع» (#zlAch) حتى لو خلا الشهر من منجزات،
  // وتلميح «اضغط على الصورة» يخص منجزات الشهر فيُخفى إن لم توجد.
  document.getElementById('navAchievements').parentNode.hidden = !list.length && !document.getElementById('zlAch');
  document.querySelector('#achievements .zoom-hint').hidden = !list.length;
  document.getElementById('achList').innerHTML = list.map(function(a){
    var imgs = (a.images || []).map(function(im){
      return '<button data-lightbox="'+monthImg(im.src)+'" data-caption="'+escAttr(im.caption || '')+'"><img src="'+monthImg(im.src)+'" alt="'+escAttr(im.caption || a.title)+'"'+(im.w ? ' width="'+im.w+'" height="'+im.h+'"' : '')+' loading="lazy"></button>';
    }).join('');
    return '<div class="award reveal"><div class="award-text">' +
      (a.tag ? '<span class="award-medal"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="6"/><path d="M8.5 14 7 22l5-3 5 3-1.5-8"/></svg>'+a.tag+'</span>' : '') +
      '<h3>'+a.title+'</h3><p>'+a.text+'</p></div>' +
      (imgs ? '<div class="award-imgs">'+imgs+'</div>' : '') + '</div>';
  }).join('');
}

/* ============ الشكر (يظهر فقط إذا ورد في تقرير الشهر) ============ */
function renderThanks(){
  var t = M.thanks, box = document.getElementById('thanksBox');
  if(!t){ box.innerHTML = ''; return; }
  box.innerHTML = '<div class="thanks reveal"><h3>'+t.title+'</h3>' +
    (t.paragraphs || []).map(function(x){ return '<p>'+x+'</p>'; }).join('') +
    (t.hadith ? '<div class="hadith-box"><div class="lead">'+t.hadithLead+'</div><div class="txt">'+t.hadith+'</div><div class="ref">'+t.hadithRef+'</div></div>' : '') +
    '</div>';
}

/* ============ صور ومقاطع ============ */
function youtubeId(url){
  var m = String(url || '').match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/);
  return m ? m[1] : null;
}
/* يقبل روابط يوتيوب، وروابط ملفات قوقل درايف المشاركة لـ«أي شخص لديه الرابط» */
function videoEmbedUrl(url){
  var y = youtubeId(url);
  if(y) return 'https://www.youtube-nocookie.com/embed/' + y;
  var d = String(url || '').match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]{20,})/);
  if(d) return 'https://drive.google.com/file/d/' + d[1] + '/preview';
  return null;
}
function renderMedia(){
  var videos = (M.videos || []).filter(function(v){ return videoEmbedUrl(v.url); });
  var photos = M.photos || [], events = M.events || [];
  document.getElementById('videoBlock').hidden = !videos.length;
  document.getElementById('photoBlock').hidden = !photos.length;
  document.getElementById('navMedia').parentNode.hidden = !videos.length && !photos.length && !events.length;
  document.getElementById('videoGrid').innerHTML = videos.map(function(v){
    return '<div class="video-card reveal"><iframe src="'+videoEmbedUrl(v.url)+'" title="'+escAttr(v.title || 'مقطع من الحلقات')+'" allow="autoplay; accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen loading="lazy"></iframe>' +
      (v.title ? '<p>'+v.title+'</p>' : '') + '</div>';
  }).join('');
  // مناسبات الشهر: عنوان ووصف ثم صورها كاملة بلا قص (w و h لازمان لحساب النسبة)
  document.getElementById('eventBlocks').innerHTML = events.map(function(ev){
    return '<div class="media-block"><div class="sub-head"><h3>'+ev.title+'</h3><div class="rule"></div></div>' +
      '<div class="event-info"><b>'+ev.date+'</b><p>'+ev.text+'</p></div>' +
      '<div class="event-grid">' + ev.photos.map(function(ph){
        return '<button style="--r:'+(ph.w/ph.h)+'" data-lightbox="'+monthImg(ph.src)+'" data-caption="'+escAttr(ev.title)+'"><img src="'+monthImg(ph.thumb)+'" alt="'+escAttr(ev.title)+'" loading="lazy" width="'+ph.w+'" height="'+ph.h+'"></button>';
      }).join('') + '</div></div>';
  }).join('');
  document.getElementById('photoGrid').innerHTML = photos.map(function(ph){
    return '<button class="reveal" data-lightbox="'+monthImg(ph.src)+'" data-caption="'+escAttr(ph.caption || '')+'"><img src="'+monthImg(ph.src)+'" alt="'+escAttr(ph.caption || 'صورة من الحلقات')+'" loading="lazy"'+(ph.pos ? ' style="object-position:'+ph.pos+'"' : '')+'></button>';
  }).join('');
}

/* ============ التشغيل ============
   يُعرض الشهر المحدد في data/current.js. ويمكن فتح شهر مؤرشف بالرابط ?m=YYYY-MM
   (لا يظهر في الصفحة رابط للأرشيف). */
function startPage(){
  HALAQAT = (M.halaqat || []).map(function(h, i){ h._i = i + 1; return h; });
  renderMonth();
  renderLadder();
  renderCards();
  renderStats();
  renderAchievements();
  renderMedia();
  renderThanks();
  var archived = M.id !== window.CURRENT_MONTH;
  if(archived){
    document.getElementById('archiveText').textContent = 'تعرض هذه الصفحة تقرير شهر ' + M.label + ' من الأرشيف.';
    document.getElementById('archiveLink').href = location.pathname;
    document.getElementById('archiveBar').hidden = false;
    document.title = 'أرشيف ' + M.label + ' | ' + document.title;
  }
  var startTab = (location.hash || '').replace('#','');
  activateTab(startTab || 'home', { noHash:true, noScroll:true });
  window.addEventListener('hashchange', function(){
    activateTab((location.hash || '').replace('#','') || 'home', { noHash:true });
  });
}
function loadMonth(id, onFail){
  window.MONTH_DATA = null;
  var sc = document.createElement('script');
  sc.src = 'data/' + id + '.js';
  sc.onload = function(){
    if(window.MONTH_DATA && window.MONTH_DATA.id === id){ M = window.MONTH_DATA; startPage(); }
    else onFail();
  };
  sc.onerror = onFail;
  document.body.appendChild(sc);
}
function showLoadError(){
  document.querySelector('main').innerHTML = '<div class="wrap load-error">تعذّر تحميل بيانات التقرير، حدّث الصفحة بعد قليل.</div>';
}
(function(){
  var current = window.CURRENT_MONTH;
  var asked = new URLSearchParams(location.search).get('m');
  var wanted = (asked && /^\d{4}-\d{2}$/.test(asked)) ? asked : current;
  if(!current){ showLoadError(); return; }
  loadMonth(wanted, function(){
    if(wanted !== current) loadMonth(current, showLoadError);
    else showLoadError();
  });
})();
