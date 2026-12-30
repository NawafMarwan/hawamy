/* =========================================================
   بيانات صفحة «المحتوى المرئي»
   ---------------------------------------------------------
   المحتوى منظَّم في «ألبومات»، كل ألبوم = مناسبة في سنة هجرية.
   يُجمَّع تلقائيًا حسب السنة، ويمكن تصفيته بالسنة والمناسبة.

   أنواع العناصر داخل الألبوم:
     { type: "image",   src: "assets/img/media/...webp", thumb: "...-thumb.webp", caption: "..." }
     { type: "youtube", id: "معرّف_المقطع", caption: "..." }
       (المعرّف هو الجزء بعد v= في رابط يوتيوب، أو بعد youtu.be/)

   occasion: مفتاح من قائمة occasions أدناه (يمكن إضافة مناسبات جديدة).
   about: (اختياري) وصف قصير يظهر أعلى الألبوم عند فتحه.
   full: (اختياري) true يعرض كل صورة كاملة بنسبتها بلا قص، ويلزم معه w و h لكل صورة.
   year: السنة الهجرية، أو 0 للمقاطع العامة (تظهر أولًا تحت «عن المجمع»).
   ========================================================= */
window.HAWAMY_MEDIA = {
  occasions: {
    intro: "التعريف بالمجمع",
    ramadan: "الدورات الرمضانية",
    halaqat: "مشروع الحلقات النوعية",
    summer: "الدورات الصيفية",
    graduation: "حفلات التخريج",
    honoring: "التكريم والحفلات",
    competitions: "المسابقات",
    visits: "الزيارات",
    daily: "الحلقات واليوميات"
  },
  albums: [
    {
      id: "honoring-1448",
      title: "تكريم الطلاب المثاليين",
      about: "كرّم مجمع حلقات جامع الحوامي بحي منفوحة طلابه المثاليين في حلقات العصر، تقديرًا لتميّزهم وتشجيعًا لهم على مواصلة المسيرة مع كتاب الله.",
      occasion: "honoring",
      year: 1448,
      date: "الخميس 15 رجب 1448هـ، الموافق 24 ديسمبر 2026م",
      cover: "assets/img/media/honoring-1448/01-thumb.webp",
      full: true,
      items: [
        { type: "image", src: "assets/img/media/honoring-1448/01.webp", thumb: "assets/img/media/honoring-1448/01-thumb.webp", w: 1600, h: 1200 },
        { type: "image", src: "assets/img/media/honoring-1448/02.webp", thumb: "assets/img/media/honoring-1448/02-thumb.webp", w: 1600, h: 1200 },
        { type: "image", src: "assets/img/media/honoring-1448/03.webp", thumb: "assets/img/media/honoring-1448/03-thumb.webp", w: 1600, h: 900 },
        { type: "image", src: "assets/img/media/honoring-1448/04.webp", thumb: "assets/img/media/honoring-1448/04-thumb.webp", w: 1600, h: 900 },
        { type: "image", src: "assets/img/media/honoring-1448/05.webp", thumb: "assets/img/media/honoring-1448/05-thumb.webp", w: 1600, h: 1200 },
        { type: "image", src: "assets/img/media/honoring-1448/06.webp", thumb: "assets/img/media/honoring-1448/06-thumb.webp", w: 1600, h: 1200 },
        { type: "image", src: "assets/img/media/honoring-1448/07.webp", thumb: "assets/img/media/honoring-1448/07-thumb.webp", w: 1600, h: 1200 },
        { type: "image", src: "assets/img/media/honoring-1448/08.webp", thumb: "assets/img/media/honoring-1448/08-thumb.webp", w: 1200, h: 1600 },
        { type: "image", src: "assets/img/media/honoring-1448/09.webp", thumb: "assets/img/media/honoring-1448/09-thumb.webp", w: 1200, h: 1600 },
        { type: "image", src: "assets/img/media/honoring-1448/10.webp", thumb: "assets/img/media/honoring-1448/10-thumb.webp", w: 1200, h: 1600 },
        { type: "image", src: "assets/img/media/honoring-1448/11.webp", thumb: "assets/img/media/honoring-1448/11-thumb.webp", w: 1200, h: 1600 },
        { type: "image", src: "assets/img/media/honoring-1448/12.webp", thumb: "assets/img/media/honoring-1448/12-thumb.webp", w: 1200, h: 1600 },
        { type: "image", src: "assets/img/media/honoring-1448/13.webp", thumb: "assets/img/media/honoring-1448/13-thumb.webp", w: 1200, h: 1600 },
        { type: "image", src: "assets/img/media/honoring-1448/14.webp", thumb: "assets/img/media/honoring-1448/14-thumb.webp", w: 1200, h: 1600 },
        { type: "image", src: "assets/img/media/honoring-1448/15.webp", thumb: "assets/img/media/honoring-1448/15-thumb.webp", w: 1200, h: 1600 },
        { type: "image", src: "assets/img/media/honoring-1448/16.webp", thumb: "assets/img/media/honoring-1448/16-thumb.webp", w: 1200, h: 1600 },
        { type: "image", src: "assets/img/media/honoring-1448/17.webp", thumb: "assets/img/media/honoring-1448/17-thumb.webp", w: 1200, h: 1600 },
        { type: "image", src: "assets/img/media/honoring-1448/18.webp", thumb: "assets/img/media/honoring-1448/18-thumb.webp", w: 1200, h: 1600 },
        { type: "image", src: "assets/img/media/honoring-1448/19.webp", thumb: "assets/img/media/honoring-1448/19-thumb.webp", w: 1200, h: 1600 },
        { type: "image", src: "assets/img/media/honoring-1448/20.webp", thumb: "assets/img/media/honoring-1448/20-thumb.webp", w: 1200, h: 1600 },
        { type: "image", src: "assets/img/media/honoring-1448/21.webp", thumb: "assets/img/media/honoring-1448/21-thumb.webp", w: 1200, h: 1600 }
      ]
    },
    {
      id: "intro-video",
      title: "التعريف بمجمع حلقات جامع الحوامي",
      occasion: "intro",
      year: 0,
      date: "مقطع تعريفي",
      items: [
        { type: "youtube", id: "RvRJ1FFgDUw", caption: "التعريف بمجمع حلقات جامع الحوامي" }
      ]
    },
    {
      id: "ramadan-1447",
      title: "الدورة الرمضانية المكثفة الرابعة عشرة",
      occasion: "ramadan",
      year: 1447,
      date: "رمضان 1447هـ",
      cover: "assets/img/achievements/excellence-medal-1447.webp",
      items: [
        { type: "image", src: "assets/img/achievements/excellence-medal-1447.webp", caption: "وسام التميز في مسابقة معايير الدورات المكثفة — جمعية مكنون 1447هـ" },
        { type: "image", src: "assets/img/achievements/ramadan-courses-1447.webp", thumb: "assets/img/achievements/ramadan-courses-1447-thumb.webp", caption: "الدورات الرمضانية المميزة لعام 1447هـ" }
      ]
    },
    {
      id: "halaqat-1447-h1",
      title: "الحلقة الأولى",
      occasion: "halaqat",
      year: 1447,
      date: "16 جمادى الآخرة 1447هـ",
      cover: "assets/img/media/halaqat-1447/h1-03-thumb.webp",
      items: [
        { type: "image", src: "assets/img/media/halaqat-1447/h1-03.webp", thumb: "assets/img/media/halaqat-1447/h1-03-thumb.webp" },
        { type: "image", src: "assets/img/media/halaqat-1447/h1-05.webp", thumb: "assets/img/media/halaqat-1447/h1-05-thumb.webp" },
        { type: "image", src: "assets/img/media/halaqat-1447/h1-01.webp", thumb: "assets/img/media/halaqat-1447/h1-01-thumb.webp" }
      ]
    },
    {
      id: "halaqat-1447-h2",
      title: "الحلقة الثانية",
      occasion: "halaqat",
      year: 1447,
      date: "16 جمادى الآخرة 1447هـ",
      cover: "assets/img/media/halaqat-1447/h2-01-thumb.webp",
      items: [
        { type: "image", src: "assets/img/media/halaqat-1447/h2-01.webp", thumb: "assets/img/media/halaqat-1447/h2-01-thumb.webp" },
        { type: "image", src: "assets/img/media/halaqat-1447/h2-04.webp", thumb: "assets/img/media/halaqat-1447/h2-04-thumb.webp" },
        { type: "image", src: "assets/img/media/halaqat-1447/h2-03.webp", thumb: "assets/img/media/halaqat-1447/h2-03-thumb.webp" }
      ]
    },
    {
      id: "halaqat-1447-h3",
      title: "الحلقة الثالثة",
      occasion: "halaqat",
      year: 1447,
      date: "16 جمادى الآخرة 1447هـ",
      cover: "assets/img/media/halaqat-1447/h3-06-thumb.webp",
      items: [
        { type: "image", src: "assets/img/media/halaqat-1447/h3-06.webp", thumb: "assets/img/media/halaqat-1447/h3-06-thumb.webp" },
        { type: "image", src: "assets/img/media/halaqat-1447/h3-04.webp", thumb: "assets/img/media/halaqat-1447/h3-04-thumb.webp" },
        { type: "image", src: "assets/img/media/halaqat-1447/h3-01.webp", thumb: "assets/img/media/halaqat-1447/h3-01-thumb.webp" }
      ]
    },
    {
      id: "halaqat-1447-h4",
      title: "الحلقة الرابعة",
      occasion: "halaqat",
      year: 1447,
      date: "16 جمادى الآخرة 1447هـ",
      cover: "assets/img/media/halaqat-1447/h4-05-thumb.webp",
      items: [
        { type: "image", src: "assets/img/media/halaqat-1447/h4-05.webp", thumb: "assets/img/media/halaqat-1447/h4-05-thumb.webp" },
        { type: "image", src: "assets/img/media/halaqat-1447/h4-06.webp", thumb: "assets/img/media/halaqat-1447/h4-06-thumb.webp" },
        { type: "image", src: "assets/img/media/halaqat-1447/h4-02.webp", thumb: "assets/img/media/halaqat-1447/h4-02-thumb.webp" }
      ]
    },
    {
      id: "halaqat-1447-h5",
      title: "الحلقة الخامسة",
      occasion: "halaqat",
      year: 1447,
      date: "16 جمادى الآخرة 1447هـ",
      cover: "assets/img/media/halaqat-1447/h5-02-thumb.webp",
      items: [
        { type: "image", src: "assets/img/media/halaqat-1447/h5-02.webp", thumb: "assets/img/media/halaqat-1447/h5-02-thumb.webp" },
        { type: "image", src: "assets/img/media/halaqat-1447/h5-04.webp", thumb: "assets/img/media/halaqat-1447/h5-04-thumb.webp" },
        { type: "image", src: "assets/img/media/halaqat-1447/h5-05.webp", thumb: "assets/img/media/halaqat-1447/h5-05-thumb.webp" }
      ]
    },
    {
      id: "halaqat-1447-h6",
      title: "الحلقة السادسة",
      occasion: "halaqat",
      year: 1447,
      date: "16 جمادى الآخرة 1447هـ",
      cover: "assets/img/media/halaqat-1447/h6-01-thumb.webp",
      items: [
        { type: "image", src: "assets/img/media/halaqat-1447/h6-01.webp", thumb: "assets/img/media/halaqat-1447/h6-01-thumb.webp" },
        { type: "image", src: "assets/img/media/halaqat-1447/h6-03.webp", thumb: "assets/img/media/halaqat-1447/h6-03-thumb.webp" },
        { type: "image", src: "assets/img/media/halaqat-1447/h6-04.webp", thumb: "assets/img/media/halaqat-1447/h6-04-thumb.webp" }
      ]
    },
    {
      id: "halaqat-1447-h7",
      title: "الحلقة السابعة",
      occasion: "halaqat",
      year: 1447,
      date: "16 جمادى الآخرة 1447هـ",
      cover: "assets/img/media/halaqat-1447/h7-05-thumb.webp",
      items: [
        { type: "image", src: "assets/img/media/halaqat-1447/h7-05.webp", thumb: "assets/img/media/halaqat-1447/h7-05-thumb.webp" },
        { type: "image", src: "assets/img/media/halaqat-1447/h7-01.webp", thumb: "assets/img/media/halaqat-1447/h7-01-thumb.webp" },
        { type: "image", src: "assets/img/media/halaqat-1447/h7-04.webp", thumb: "assets/img/media/halaqat-1447/h7-04-thumb.webp" }
      ]
    },
    {
      id: "halaqat-1447-h8",
      title: "الحلقة الثامنة",
      occasion: "halaqat",
      year: 1447,
      date: "16 جمادى الآخرة 1447هـ",
      cover: "assets/img/media/halaqat-1447/h8-04-thumb.webp",
      items: [
        { type: "image", src: "assets/img/media/halaqat-1447/h8-04.webp", thumb: "assets/img/media/halaqat-1447/h8-04-thumb.webp" },
        { type: "image", src: "assets/img/media/halaqat-1447/h8-01.webp", thumb: "assets/img/media/halaqat-1447/h8-01-thumb.webp" },
        { type: "image", src: "assets/img/media/halaqat-1447/h8-03.webp", thumb: "assets/img/media/halaqat-1447/h8-03-thumb.webp" }
      ]
    }
  ]
};
