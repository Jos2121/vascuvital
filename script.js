/* ============================================================
   Vascuvital — Motor vanilla (reemplaza 528 KB de React)
   - Animaciones: marquee + carruseles + boton CTA
   - Botones personalizados: Agendar Cita, Quiero evaluar, menu movil
   - Carruseles: auto-scroll + navegacion manual (flechas + drag)
   ============================================================ */
(function () {
  "use strict";

  /* ========================================================
     1. Keyframes y estilos
     ======================================================== */
  var style = document.createElement("style");
  style.textContent = [
    "@keyframes vasMarquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}",
    "@keyframes vasPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}",
    "@keyframes vasShimmer{from{transform:translateX(-150%) skewX(-12deg)}to{transform:translateX(150%) skewX(-12deg)}}",
    "@keyframes vasReveal{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:scale(1)}}",
    /* Glow pulsante alrededor del boton CTA (anillo que se expande y desvanece) */
    "@keyframes vasGlow{0%,100%{box-shadow:0 0 0 0 rgba(22,163,74,.6),0 20px 50px rgba(22,163,74,.3)}50%{box-shadow:0 0 0 20px rgba(22,163,74,0),0 20px 50px rgba(22,163,74,.3)}}",
    /* Pulse mas pronunciado (scale 1 -> 1.08 -> 1) */
    "@keyframes vasPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}",
    /* Animacion combinada del CTA: scale + glow en una sola (evita conflicto de shorthand) */
    "@keyframes vasCtaPulse{0%,100%{transform:scale(1);box-shadow:0 0 0 0 rgba(22,163,74,.6),0 20px 50px rgba(22,163,74,.3)}50%{transform:scale(1.08);box-shadow:0 0 0 20px rgba(22,163,74,0),0 20px 50px rgba(22,163,74,.3)}}",
    ".vas-marquee{animation:vasMarquee 65s linear infinite;width:max-content;will-change:transform}",
    ".vas-marquee:hover{animation-play-state:paused}",
    ".vas-marquee-clip{overflow:hidden!important;overflow:clip!important;contain:paint}",
    ".vas-pulse{animation:vasPulse 1.8s ease-in-out infinite}",
    ".vas-glow{animation:vasGlow 1.8s ease-in-out infinite}",
    /* CTA: animacion combinada scale + glow (un solo animation shorthand) */
    ".vas-cta-pulse{animation:vasCtaPulse 1.8s ease-in-out infinite}",
    ".vas-shimmer{animation:vasShimmer 3s linear infinite;animation-delay:1s}",
    ".vas-reveal{opacity:0;transform:scale(.9)}",
    ".vas-reveal.vas-in{animation:vasReveal .5s ease forwards}",
    /* Botones de navegacion de carruseles */
    ".vas-nav-btn{position:absolute;top:50%;transform:translateY(-50%);z-index:10;width:44px;height:44px;border-radius:999px;background:#fff;border:1px solid #e2e8f0;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.15);transition:background .2s,transform .2s,opacity .2s;color:#334155}",
    ".vas-nav-btn:hover{background:#1e40af;color:#fff;transform:translateY(-50%) scale(1.08)}",
    ".vas-nav-btn.vas-prev{left:8px}",
    ".vas-nav-btn.vas-next{right:8px}",
    ".vas-nav-btn svg{width:22px;height:22px}",
    /* Menu movil */
    ".vas-mobile-menu{display:none}",
    ".vas-mobile-menu.vas-open{display:flex}",
    "@media (prefers-reduced-motion:reduce){.vas-marquee{animation-duration:120s}.vas-reveal{opacity:1;transform:none}.vas-reveal.vas-in{animation:none}.vas-pulse,.vas-shimmer{animation:none}.vas-cta-pulse{animation:vasGlow 3s ease-in-out infinite}}"
  ].join("");
  document.head.appendChild(style);

  /* ========================================================
     2. Marquee promo
     ======================================================== */
  var marquee = document.querySelector(".flex.whitespace-nowrap");
  if (marquee) {
    marquee.innerHTML = marquee.innerHTML + marquee.innerHTML;
    marquee.classList.add("vas-marquee");
    var mp = marquee.parentElement;
    if (mp) { mp.classList.add("vas-marquee-clip"); mp.style.overflow = "hidden"; }
  }

  /* ========================================================
     3. Carruseles: auto-scroll + navegacion manual
     ======================================================== */
  function setupCarousel(containerSelector, trackSelector, baseDuration) {
    var container = document.querySelector(containerSelector);
    if (!container) return;
    var track = container.querySelector(trackSelector);
    if (!track) return;

    /* Asegurar position relative para los botones de nav */
    if (getComputedStyle(container).position === "static") {
      container.style.position = "relative";
    }

    /* Duplicar contenido para loop seamless */
    track.innerHTML = track.innerHTML + track.innerHTML;

    /* Calcular duracion adaptativa: velocidad basada en el ancho visible
       En movil los slides se ven mas grandes, necesitamos que se mueva
       mas rapido para que se note el movimiento (no lento/arrastrado). */
    function calcDuration() {
      var visibleWidth = container.getBoundingClientRect().width;
      var viewport = window.innerWidth;
      /* Tiempo que tarda en cruzar un slide completo:
         - Movil (<640px): 3s por slide (rapido, llamativo)
         - Tablet (<1024px): 4s por slide
         - Desktop: 5s por slide (tranquilo) */
      var secPerSlide = viewport < 640 ? 3 : (viewport < 1024 ? 4 : 5);
      var slideWidth = track.children[0] ? track.children[0].getBoundingClientRect().width : visibleWidth;
      /* Total de slides originales (sin duplicar) */
      var totalSlides = track.children.length / 2;
      /* Duracion = tiempo por slide * total slides originales */
      var dur = Math.round(secPerSlide * totalSlides);
      /* Topes: minimo 10s, maximo 50s */
      return Math.max(10, Math.min(dur, 50));
    }
    var duration = calcDuration();
    track.style.animation = "vasMarquee " + duration + "s linear infinite";
    track.style.willChange = "transform";

    /* Offset manual acumulado (para navegacion con flechas) */
    var manualOffset = 0;

    /* --- Auto-scroll: pausar al hover --- */
    container.addEventListener("mouseenter", function () {
      track.style.animationPlayState = "paused";
    });
    container.addEventListener("mouseleave", function () {
      track.style.animationPlayState = "running";
    });

    /* --- Navegacion manual: botones prev/next --- */
    var prevBtn = document.createElement("button");
    prevBtn.className = "vas-nav-btn vas-prev";
    prevBtn.setAttribute("aria-label", "Anterior");
    prevBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>';

    var nextBtn = document.createElement("button");
    nextBtn.className = "vas-nav-btn vas-next";
    nextBtn.setAttribute("aria-label", "Siguiente");
    nextBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>';

    container.appendChild(prevBtn);
    container.appendChild(nextBtn);

    /* Mover manualmente: pausa auto-scroll, mueve un slide, reanuda despues */
    function manualMove(direction) {
      /* Pausar animacion CSS */
      track.style.animationPlayState = "paused";
      /* Capturar posicion actual antes de modificar */
      var currentX = getCurrentTranslateX(track);
      var slideWidth = track.children[0] ? track.children[0].getBoundingClientRect().width : 300;
      var newX = currentX - direction * slideWidth;
      /* Limitar */
      var halfWidth = track.scrollWidth / 2;
      newX = Math.max(-halfWidth, Math.min(0, newX));
      /* Quitar animacion temporalmente para que el transform inline funcione */
      track.style.animation = "none";
      /* Forzar reflow para que el navegador aplique el "none" */
      void track.offsetWidth;
      track.style.transition = "transform .4s ease";
      track.style.transform = "translateX(" + newX + "px)";
      /* Reanudar auto-scroll despues de 2.5s */
      clearTimeout(track._vasResumeTimer);
      track._vasResumeTimer = setTimeout(function () {
        track.style.transition = "";
        track.style.transform = "";
        track.style.animation = "vasMarquee " + calcDuration() + "s linear infinite";
        track.style.animationPlayState = "running";
      }, 2500);
    }

    prevBtn.addEventListener("click", function (e) { e.preventDefault(); manualMove(-1); });
    nextBtn.addEventListener("click", function (e) { e.preventDefault(); manualMove(1); });

    /* Recalcular duracion al cambiar tamano de ventana (rotar movil, etc.) */
    var resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        duration = calcDuration();
        if (track.style.animationPlayState !== "paused") {
          track.style.animation = "vasMarquee " + duration + "s linear infinite";
        }
      }, 250);
    });
  }

  function getCurrentTranslateX(el) {
    var t = getComputedStyle(el).transform;
    if (t === "none") return 0;
    var match = t.match(/matrix\(([^)]+)\)/);
    if (!match) return 0;
    var values = match[1].split(",");
    return parseFloat(values[4]) || 0;
  }

  setupCarousel("#servicios .overflow-hidden", ".flex.-ml-4", 40);
  setupCarousel("#testimonios .overflow-hidden", ".flex.-ml-4", 45);
  setupCarousel("#contacto .overflow-hidden", ".flex.gap-4", 25);

  /* ========================================================
     4. Botones personalizados (handlers del original)
     ======================================================== */

  /* 4a. Funcion: scroll a #contacto (la usaban varios botones) */
  function scrollToContacto() {
    var el = document.getElementById("contacto");
    if (el) {
      var top = el.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top: top, behavior: "smooth" });
    }
  }

  /* 4b. Boton "Agendar Cita" del nav (desktop) */
  var navButtons = document.querySelectorAll("nav button");
  navButtons.forEach(function (btn) {
    var text = btn.innerText.trim();
    if (text === "Agendar Cita") {
      btn.addEventListener("click", function (e) { e.preventDefault(); scrollToContacto(); });
    }
  });

  /* 4c. Botones "Quiero evaluar mis várices/arterias/pie diabético" */
  document.querySelectorAll("button").forEach(function (btn) {
    var text = btn.innerText.trim();
    if (text.indexOf("Quiero evaluar") > -1) {
      btn.addEventListener("click", function (e) { e.preventDefault(); scrollToContacto(); });
    }
  });

  /* 4d. Menu movil: toggle del boton hamburguesa */
  var nav = document.querySelector("nav");
  if (nav) {
    /* Encontrar el boton hamburguesa: el contenedor tiene clase md:hidden */
    var hamburger = null;
    var mdHiddenDivs = nav.querySelectorAll("div");
    for (var d = 0; d < mdHiddenDivs.length; d++) {
      if (mdHiddenDivs[d].className.indexOf("md:hidden") > -1 || mdHiddenDivs[d].className.indexOf("md\\:hidden") > -1) {
        hamburger = mdHiddenDivs[d].querySelector("button");
        break;
      }
    }
    /* Fallback: boton del nav que no tenga texto (es el icono de menu) */
    if (!hamburger) {
      var allNavBtns = nav.querySelectorAll("button");
      for (var i = 0; i < allNavBtns.length; i++) {
        if (allNavBtns[i].innerText.trim() === "" && allNavBtns[i].querySelector("svg")) {
          hamburger = allNavBtns[i];
          break;
        }
      }
    }
    if (hamburger) {
      /* Crear el menu movil (no se renderizo al extraer del DOM) */
      var mobileMenu = document.createElement("div");
      mobileMenu.className = "vas-mobile-menu md:hidden absolute top-full left-0 w-full border-b shadow-lg py-4 px-6 flex-col space-y-4 bg-white z-50";
      var navLinks = [
        { name: "Inicio", href: "#" },
        { name: "Servicios", href: "#servicios" },
        { name: "Beneficios", href: "#beneficios" },
        { name: "Especialistas", href: "#especialistas" },
        { name: "Especialidades", href: "#especialidades" },
        { name: "Testimonios", href: "#testimonios" },
        { name: "Contacto", href: "#contacto" }
      ];
      navLinks.forEach(function (link) {
        var a = document.createElement("a");
        a.href = link.href;
        a.className = "text-lg font-medium text-slate-600 hover:text-blue-600 transition-colors";
        a.innerText = link.name;
        a.addEventListener("click", function () { closeMobileMenu(); });
        mobileMenu.appendChild(a);
      });
      var citaBtn = document.createElement("button");
      citaBtn.className = "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-10 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6 transition-all w-full";
      citaBtn.innerText = "Agendar Cita";
      citaBtn.addEventListener("click", function (e) { e.preventDefault(); closeMobileMenu(); scrollToContacto(); });
      mobileMenu.appendChild(citaBtn);

      /* Insertar el menu despues del nav */
      nav.appendChild(mobileMenu);

      function openMobileMenu() {
        mobileMenu.classList.add("vas-open");
        mobileMenu.style.display = "flex";
        hamburger.setAttribute("aria-expanded", "true");
      }
      function closeMobileMenu() {
        mobileMenu.classList.remove("vas-open");
        mobileMenu.style.display = "none";
        hamburger.setAttribute("aria-expanded", "false");
      }

      hamburger.addEventListener("click", function (e) {
        e.preventDefault();
        if (mobileMenu.classList.contains("vas-open")) {
          closeMobileMenu();
        } else {
          openMobileMenu();
        }
      });
    }
  }

  /* ========================================================
     5. Boton CTA en contacto: pulse + shimmer + scroll reveal
     ======================================================== */
  var ctaWrap = document.querySelector("#contacto .max-w-4xl > .overflow-hidden + div, #contacto .max-w-4xl > div:last-child");
  if (ctaWrap) ctaWrap.classList.add("vas-reveal");

  var ctaBtn = document.querySelector('#contacto a[class*="green-600"]');
  if (ctaBtn) {
    /* Animacion combinada: scale pulse + glow ring en una sola keyframe */
    ctaBtn.classList.add("vas-cta-pulse");
    var shimmer = ctaBtn.querySelector('[class*="via-white\\/30"]');
    if (shimmer) shimmer.classList.add("vas-shimmer");
  }

  /* ========================================================
     6. Scroll reveal
     ======================================================== */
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

  /* ========================================================
     7. Smooth scroll para anclas del nav
     ======================================================== */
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
