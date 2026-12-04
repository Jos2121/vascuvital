/* ============================================================
   Vascuvital — Motor vanilla (reemplaza 528 KB de React)
   Interacciones: marquee, carruseles auto-scroll, smooth scroll
   ============================================================ */
(function () {
  "use strict";

  /* 1. Inyectar keyframes para marquee y carruseles */
  var style = document.createElement("style");
  style.textContent =
    "@keyframes vasMarquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}" +
    "@keyframes vasCarousel{from{transform:translateX(0)}to{transform:translateX(-50%)}}" +
    ".vas-marquee{animation:vasMarquee 38s linear infinite;width:max-content}" +
    ".vas-carousel{animation:vasCarousel 32s linear infinite}" +
    ".vas-carousel:hover,.vas-marquee:hover{animation-play-state:paused}" +
    "@media (prefers-reduced-motion:reduce){" +
    ".vas-marquee,.vas-carousel{animation:none}" +
    "}";
  document.head.appendChild(style);

  /* 2. Marquee promo: duplicar contenido para loop continuo */
  var marquee = document.querySelector(".flex.whitespace-nowrap");
  if (marquee) {
    marquee.innerHTML = marquee.innerHTML + marquee.innerHTML;
    marquee.classList.add("vas-marquee");
  }

  /* 3. Carruseles: duplicar slides (si no lo estan) y animar */
  var tracks = [];
  // Servicios + Testimonios (.flex.-ml-4 dentro de .overflow-hidden)
  document.querySelectorAll(".overflow-hidden > .flex.-ml-4").forEach(function (t) {
    tracks.push(t);
  });
  // Galeria (.flex.gap-4 dentro de .overflow-hidden) — ya viene duplicada
  document.querySelectorAll(".overflow-hidden > .flex.gap-4").forEach(function (t) {
    tracks.push(t);
  });

  tracks.forEach(function (track) {
    // Duplicar si tiene pocos slides (no duplicados aun)
    if (track.children.length < 10) {
      track.innerHTML = track.innerHTML + track.innerHTML;
    }
    track.classList.add("vas-carousel");
  });

  /* 4. Smooth scroll para anclas del nav */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var href = a.getAttribute("href");
      if (href === "#" || href.length < 2) return;
      var target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      var top = target.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top: top, behavior: "smooth" });
    });
  });
})();
