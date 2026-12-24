/* announce.js — إعلان «إنجاز جديد» المؤقت: يُحذف بعد data-until، أو إن أغلقه الزائر سابقًا (يُحفظ في متصفحه). */
(function(){
  var box = document.getElementById('zqAnnounce'); if(!box) return;
  var until = Date.parse(box.getAttribute('data-until')), key = box.getAttribute('data-dismiss-key'), dismissed = false;
  try { dismissed = !!localStorage.getItem(key); } catch(e) {}
  if(isNaN(until) || Date.now() >= until || dismissed){ box.parentNode.removeChild(box); return; }
  box.hidden = false;
  // الضغط على الإعلان (عدا الصورة وزر الإغلاق) ← بطاقة الإنجاز في «منجزاتنا» (الدالة من ach-list.js)
  box.querySelector('.zq-card').addEventListener('click', function(e){
    if (e.target.closest('.zq-img, .zq-close')) return;
    if (typeof window.ZAAQI_showAchievement === 'function') window.ZAAQI_showAchievement(box.getAttribute('data-ach-id'));
  });
  document.getElementById('zqAnnounceClose').addEventListener('click', function(){
    try { localStorage.setItem(key, '1'); } catch(e) {}
    box.classList.add('is-closing');
    setTimeout(function(){ if(box.parentNode) box.parentNode.removeChild(box); }, 400);
  });
})();
