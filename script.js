/* ============================================================
   Vascuvital — Motor vanilla (reemplaza 528 KB de React)
   Animaciones con CSS transform (igual que Framer Motion):
   - Marquee promo: auto-scroll continuo 65s
   - Carruseles: transform translateX con loop seamless
   - Boton CTA: scroll-reveal + pulse + shimmer
   ============================================================ */
(function () {
  "use strict";

  /* 1. Inyectar keyframes y clases */
  var style = document.createElement("style");
  style.textContent = [
    "@keyframes vasMarquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}",
    "@keyframes vasCarousel{from{transform:translateX(0)}to{transform:translateX(calc(-100% + 100cqw))}}",
    "@keyframes vasPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}",
    "@keyframes vasShimmer{from{transform:translateX(-150%) skewX(-12deg)}to{transform:translateX(150%) skewX(-12deg)}}",
    "@keyframes vasReveal{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:scale(1)}}",
    ".vas-marquee{animation:vasMarquee 65s linear infinite;width:max-content;will-change:transform}",
    ".vas-marquee:hover{animation-play-state:paused}",
    ".vas-marquee-clip{overflow:hidden!important;overflow:clip!important;contain:paint}",
    ".vas-track{display:flex;will-change:transform}",
    ".vas-pulse{animation:vasPulse 2s ease-in-out infinite}",
    ".vas-shimmer{animation:vasShimmer 3s linear infinite;animation-delay:1s}",
    ".vas-reveal{opacity:0;transform:scale(.9)}",
    ".vas-reveal.vas-in{animation:vasReveal .5s ease forwards}",
    "@media (prefers-reduced-motion:reduce){.vas-marquee{animation-duration:120s}.vas-reveal{opacity:1;transform:none}.vas-reveal.vas-in{animation:none}.vas-pulse,.vas-shimmer{animation:none}}"
  ].join("");
  document.head.appendChild(style);

  /* 2. Marquee promo */
  var marquee = document.querySelector(".flex.whitespace-nowrap");
  if (marquee) {
    marquee.innerHTML = marquee.innerHTML + marquee.innerHTML;
    marquee.classList.add("vas-marquee");
    var mp = marquee.parentElement;
    if (mp) { mp.classList.add("vas-marquee-clip"); mp.style.overflow = "hidden"; }
  }

  /* 3. Carruseles: duplicar contenido + animar transform para loop seamless */
  /* El truco: duplicar items y animar de 0% a -50%, asi la 2a copia enlaza con la 1a */
  function setupCarousel(containerSelector, trackSelector, duration) {
    var container = document.querySelector(containerSelector);
    if (!container) return;
    var track = container.querySelector(trackSelector);
    if (!track) return;

    /* Duplicar contenido para loop seamless */
    track.innerHTML = track.innerHTML + track.innerHTML;

    /* Aplicar animacion. NO usar width:max-content para no deformar los slides
       que tienen basis-full/sm:1/2/lg:1/3. El transform -50% recorre la mitad
       del track (la copia duplicada), creando un loop continuo. */
    track.style.animation = "vasMarquee " + duration + "s linear infinite";
    track.style.willChange = "transform";

    /* Pausar al hover */
    container.addEventListener("mouseenter", function () {
      track.style.animationPlayState = "paused";
    });
    container.addEventListener("mouseleave", function () {
      track.style.animationPlayState = "running";
    });
  }

  setupCarousel("#servicios .overflow-hidden", ".flex.-ml-4", 40);
  setupCarousel("#testimonios .overflow-hidden", ".flex.-ml-4", 45);
  setupCarousel("#contacto .overflow-hidden", ".flex.gap-4", 25);

  /* 4. Boton CTA en contacto */
  var ctaWrap = document.querySelector("#contacto .max-w-4xl > .overflow-hidden + div, #contacto .max-w-4xl > div:last-child");
  if (ctaWrap) ctaWrap.classList.add("vas-reveal");

  var ctaBtn = document.querySelector('#contacto a[class*="green-600"]');
  if (ctaBtn) {
    ctaBtn.classList.add("vas-pulse");
    var shimmer = ctaBtn.querySelector('[class*="via-white\\/30"]');
    if (shimmer) shimmer.classList.add("vas-shimmer");
  }

  /* 5. Scroll reveal */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("vas-in");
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

  /* 6. Smooth scroll para anclas */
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
