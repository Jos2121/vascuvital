/* ============================================================
   Vascuvital — Motor vanilla (reemplaza 528 KB de React)
   Replica TODAS las animaciones del original:
   - Marquee promo (auto-scroll 65s)
   - 3 carruseles (servicios, testimonios, galeria) con auto-scroll
   - Boton CTA: scroll-reveal + pulse + shimmer
   ============================================================ */
(function () {
  "use strict";

  /* 1. Inyectar keyframes y clases de animacion */
  var style = document.createElement("style");
  style.textContent = [
    /* Marquee */
    "@keyframes vasMarquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}",
    /* Carruseles */
    "@keyframes vasCarousel{from{transform:translateX(0)}to{transform:translateX(-50%)}}",
    /* Pulse del boton CTA (scale 1 -> 1.05 -> 1) */
    "@keyframes vasPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}",
    /* Shimmer del boton CTA (x: -150% -> 150%) */
    "@keyframes vasShimmer{from{transform:translateX(-150%) skewX(-12deg)}to{transform:translateX(150%) skewX(-12deg)}}",
    /* Scroll reveal (scale .9 + opacity 0 -> scale 1 + opacity 1) */
    "@keyframes vasReveal{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:scale(1)}}",
    /* Clases */
    ".vas-marquee{animation:vasMarquee 65s linear infinite;width:max-content;will-change:transform}",
    ".vas-carousel{animation:vasCarousel 30s linear infinite;width:max-content;will-change:transform}",
    ".vas-carousel.vas-gallery{animation-duration:25s}",
    ".vas-marquee:hover,.vas-carousel:hover{animation-play-state:paused}",
    ".vas-pulse{animation:vasPulse 2s ease-in-out infinite}",
    ".vas-shimmer{animation:vasShimmer 3s linear infinite;animation-delay:1s}",
    ".vas-reveal{opacity:0;transform:scale(.9)}",
    ".vas-reveal.vas-in{animation:vasReveal .5s ease forwards}",
    /* Con reduced-motion: mantener animaciones pero mas lentas, y revelar sin animacion */
    "@media (prefers-reduced-motion:reduce){.vas-marquee{animation-duration:90s}.vas-carousel{animation-duration:60s}.vas-carousel.vas-gallery{animation-duration:45s}.vas-reveal{opacity:1;transform:none}.vas-reveal.vas-in{animation:none}.vas-pulse,.vas-shimmer{animation:none}}"
  ].join("");
  document.head.appendChild(style);

  /* 2. Marquee promo: duplicar contenido para loop continuo */
  var marquee = document.querySelector(".flex.whitespace-nowrap");
  if (marquee) {
    marquee.innerHTML = marquee.innerHTML + marquee.innerHTML;
    marquee.classList.add("vas-marquee");
  }

  /* 3. Carrusel de servicios (.flex.-ml-4 dentro de .overflow-hidden en #servicios) */
  var serviciosCarousel = document.querySelector("#servicios .overflow-hidden > .flex.-ml-4");
  if (serviciosCarousel) {
    serviciosCarousel.innerHTML = serviciosCarousel.innerHTML + serviciosCarousel.innerHTML;
    serviciosCarousel.classList.add("vas-carousel");
  }

  /* 4. Carrusel de testimonios (.flex.-ml-4 dentro de .overflow-hidden en #testimonios) */
  var testimoniosCarousel = document.querySelector("#testimonios .overflow-hidden > .flex.-ml-4");
  if (testimoniosCarousel) {
    testimoniosCarousel.innerHTML = testimoniosCarousel.innerHTML + testimoniosCarousel.innerHTML;
    testimoniosCarousel.classList.add("vas-carousel");
  }

  /* 5. Carrusel galeria (.flex.gap-4 dentro de .overflow-hidden en #contacto) */
  var galleryCarousel = document.querySelector("#contacto .overflow-hidden > .flex.gap-4");
  if (galleryCarousel) {
    /* Ya viene duplicado desde React (16 items = 8x2) */
    galleryCarousel.classList.add("vas-carousel", "vas-gallery");
  }

  /* 6. Boton CTA en contacto: pulse + shimmer + scroll reveal */
  var ctaWrap = document.querySelector("#contacto .max-w-4xl > .overflow-hidden + div, #contacto .max-w-4xl > div:last-child");
  if (ctaWrap) {
    ctaWrap.classList.add("vas-reveal");
  }
  var ctaBtn = document.querySelector('#contacto a[class*="green-600"]');
  if (ctaBtn) {
    ctaBtn.classList.add("vas-pulse");
    var shimmer = ctaBtn.querySelector('[class*="via-white\\/30"]');
    if (shimmer) shimmer.classList.add("vas-shimmer");
  }

  /* 7. Scroll reveal con IntersectionObserver */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("vas-in");
          /* Garantizar estado final aunque la animacion no corra (reduced-motion) */
          e.target.style.opacity = "1";
          e.target.style.transform = "none";
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });
    document.querySelectorAll(".vas-reveal").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".vas-reveal").forEach(function (el) {
      el.classList.add("vas-in");
      el.style.opacity = "1";
      el.style.transform = "none";
    });
  }

  /* 8. Smooth scroll para anclas del nav */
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
