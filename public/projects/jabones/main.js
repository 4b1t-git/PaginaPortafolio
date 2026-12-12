/* ─────────────────────────────────────────
   LinaNaturals — versión preview para el portfolio.
   Solo animaciones de frontend: aparición al hacer scroll y rotación de
   fotos de producto al pasar el cursor. Sin carrito, inventario, compra ni
   envío de formularios: todos los controles quedan inertes.
───────────────────────────────────────── */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ─── SCROLL REVEAL — IntersectionObserver ─── */
  var revealEls = document.querySelectorAll('.reveal');
  if (reduced || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { observer.observe(el); });
  }

  /* ─── GALERÍA DE PRODUCTO — rota fotos al pasar el cursor ─── */
  document.querySelectorAll('.product-card__image--photo-gallery').forEach(function (card) {
    var imgs = card.querySelectorAll('.product-card__gallery img');
    if (imgs.length < 2) return;
    var index = 0;
    var timer;
    function show(i) {
      imgs[index].classList.remove('is-active');
      index = i;
      imgs[index].classList.add('is-active');
    }
    function tick() {
      show((index + 1) % imgs.length);
      timer = setTimeout(tick, 2500);
    }
    card.addEventListener('pointerenter', function (e) {
      if (reduced || e.pointerType === 'touch') return;
      clearTimeout(timer);
      timer = setTimeout(tick, 2500);
    });
    card.addEventListener('pointerleave', function () {
      clearTimeout(timer);
      show(0);
    });
  });

  /* ─── FORMULARIOS — inertes en la preview (sin envío real) ─── */
  document.querySelectorAll('form').forEach(function (form) {
    form.addEventListener('submit', function (e) { e.preventDefault(); });
  });
})();
