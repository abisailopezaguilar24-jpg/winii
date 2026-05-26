/* ============================================================
   CHOCOLATITO NEGRO — app.js
   Animaciones, partículas, contadores, carrusel, confetti
   ============================================================ */

"use strict";

// =============================================
// UTILIDADES
// =============================================

/**
 * Genera un número aleatorio entre min y max
 */
function rand(min, max) {
  return Math.random() * (max - min) + min;
}

/**
 * Formatea la fecha actual en español
 */
function getFechaEspanol() {
  const meses = [
    "enero","febrero","marzo","abril","mayo","junio",
    "julio","agosto","septiembre","octubre","noviembre","diciembre"
  ];
  const dias = [
    "domingo","lunes","martes","miércoles","jueves","viernes","sábado"
  ];
  const now = new Date();
  const diaSemana = dias[now.getDay()];
  const dia = now.getDate();
  const mes = meses[now.getMonth()];
  const año = now.getFullYear();
  return `${diaSemana}, ${dia} de ${mes} de ${año}`;
}

// =============================================
// CURSOR PERSONALIZADO (solo desktop)
// =============================================

function initCursor() {
  const cursor = document.getElementById("cursor");
  const trail  = document.getElementById("cursor-trail");
  if (!cursor || !trail) return;

  // Solo activo en dispositivos con hover
  const hasHover = window.matchMedia("(hover: hover)").matches;
  if (!hasHover) return;

  let mouseX = 0, mouseY = 0;
  let trailX = 0, trailY = 0;

  document.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = mouseX + "px";
    cursor.style.top  = mouseY + "px";
  });

  // Trail con easing
  function animateTrail() {
    trailX += (mouseX - trailX) * 0.12;
    trailY += (mouseY - trailY) * 0.12;
    trail.style.left = trailX + "px";
    trail.style.top  = trailY + "px";
    requestAnimationFrame(animateTrail);
  }
  animateTrail();

  // Efecto hover en clickables
  document.querySelectorAll("a, button, .gallery-item, .gallery-item-alt, .carousel-item, .stat-card, .razon-item").forEach((el) => {
    el.addEventListener("mouseenter", () => {
      cursor.style.width  = "22px";
      cursor.style.height = "22px";
      trail.style.width   = "54px";
      trail.style.height  = "54px";
    });
    el.addEventListener("mouseleave", () => {
      cursor.style.width  = "14px";
      cursor.style.height = "14px";
      trail.style.width   = "36px";
      trail.style.height  = "36px";
    });
  });
}

// =============================================
// PARTÍCULAS EN CANVAS
// =============================================

function initParticles() {
  const canvas = document.getElementById("particles-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  const PARTICLE_COUNT = window.innerWidth < 600 ? 40 : 80;
  const particles = [];

  class Particle {
    constructor() {
      this.reset();
    }

    reset() {
      this.x     = rand(0, canvas.width);
      this.y     = rand(0, canvas.height);
      this.size  = rand(0.8, 2.2);
      this.speedX = rand(-0.3, 0.3);
      this.speedY = rand(-0.6, -0.15);
      this.opacity = rand(0.2, 0.7);
      this.color = Math.random() > 0.6 ? "#ff6a00" : "#ffffff";
      this.life  = 0;
      this.maxLife = rand(150, 300);
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      this.life++;

      // Fade in/out
      const halfLife = this.maxLife / 2;
      if (this.life < halfLife) {
        this.currentOpacity = (this.life / halfLife) * this.opacity;
      } else {
        this.currentOpacity = ((this.maxLife - this.life) / halfLife) * this.opacity;
      }

      if (this.life >= this.maxLife ||
          this.x < -10 || this.x > canvas.width + 10 ||
          this.y < -10) {
        this.reset();
        this.y = canvas.height + 10;
      }
    }

    draw() {
      ctx.save();
      ctx.globalAlpha = Math.max(0, this.currentOpacity);
      ctx.fillStyle   = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Inicializar partículas distribuidas por toda la pantalla
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const p = new Particle();
    p.life = rand(0, p.maxLife); // arrancar en distintos estados
    particles.push(p);
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p) => {
      p.update();
      p.draw();
    });
    requestAnimationFrame(animate);
  }
  animate();
}

// =============================================
// FECHAS EN PANTALLA
// =============================================

function initDates() {
  const fechaStr = getFechaEspanol();

  const heroDate   = document.getElementById("hero-date");
  const cierreDat  = document.getElementById("cierre-date");
  const footerYear = document.getElementById("footer-year");

  if (heroDate)   heroDate.textContent   = fechaStr;
  if (cierreDat)  cierreDat.textContent  = fechaStr.toUpperCase();
  if (footerYear) footerYear.textContent = new Date().getFullYear();
}

// =============================================
// EDAD DINÁMICA (puedes cambiar la fecha de nacimiento)
// =============================================

function initAgeCounter() {
  const ageNumEl = document.getElementById("age-num");
  if (!ageNumEl) return;

  // ⚠️ CAMBIA ESTA FECHA POR LA DE TU AMIGO
  // Formato: año, mes (0-11), día
  const birthDate = new Date(2007, 4, 29); // Ejemplo: 1 de enero de 1995
  const today     = new Date();

  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }

  // Animación de número
  let current = 0;
  const duration = 2000;
  const startTime = performance.now();

  function animate(now) {
    const elapsed  = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 3);
    current        = Math.round(eased * age);
    ageNumEl.textContent = current;

    if (progress < 1) {
      requestAnimationFrame(animate);
    }
  }

  // Disparar cuando esté visible
  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      requestAnimationFrame(animate);
      observer.disconnect();
    }
  }, { threshold: 0.3 });

  observer.observe(ageNumEl);
}

// =============================================
// STAT COUNTERS
// =============================================

function initStatCounters() {
  // ⚠️ CAMBIA ESTE AÑO POR EL NACIMIENTO REAL DE TU AMIGO
  const birthYear = 1995;
  const today     = new Date();
  const ageYears  = today.getFullYear() - birthYear;
  const diasVividos = Math.floor(ageYears * 365.25);
  const kmEstimados = Math.floor(ageYears * 3500);

  const stats = [
    { id: "stat-dias",  target: diasVividos,  suffix: "" },
    { id: "stat-km",    target: kmEstimados,  suffix: "K", divide: 1000 },
    { id: "stat-chido", target: 100,          suffix: "%" },
    { id: "stat-amigo", target: 1,            suffix: "" },
  ];

  stats.forEach((stat, index) => {
    const el = document.getElementById(stat.id);
    if (!el) return;

    const card = el.closest(".stat-card");
    if (card) {
      card.style.animationDelay = (index * 120) + "ms";
    }

    const observer = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();

      if (card) card.classList.add("animated");

      let current  = 0;
      const target = stat.divide ? (stat.target / stat.divide) : stat.target;
      const dur    = 1800;
      const start  = performance.now();

      function animate(now) {
        const progress = Math.min((now - start) / dur, 1);
        const eased    = 1 - Math.pow(1 - progress, 3);
        current        = eased * target;

        const display = stat.divide
          ? current.toFixed(1)
          : Math.round(current).toLocaleString("es-MX");

        el.textContent = display + (stat.suffix || "");

        if (progress < 1) requestAnimationFrame(animate);
      }

      requestAnimationFrame(animate);
    }, { threshold: 0.4 });

    if (card) observer.observe(card);
  });
}

// =============================================
// SCROLL REVEAL — Elementos generales
// =============================================

function initScrollReveal() {
  const items = document.querySelectorAll(".reveal-item");

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const idx   = parseInt(entry.target.dataset.index || "0");
        const delay = (idx % 6) * 80; // escalonado

        setTimeout(() => {
          entry.target.classList.add("revealed");
        }, delay);

        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -60px 0px" });

  items.forEach((item) => observer.observe(item));
}

// =============================================
// SCROLL REVEAL — Razones Timeline
// =============================================

function initRazonesReveal() {
  const items = document.querySelectorAll(".razones-reveal");

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add("revealed");
        }, index * 100);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2, rootMargin: "0px 0px -40px 0px" });

  items.forEach((item) => observer.observe(item));
}

// =============================================
// CARRUSEL
// =============================================

function initCarousel() {
  const carousel = document.getElementById("carousel");
  const prevBtn  = document.getElementById("carousel-prev");
  const nextBtn  = document.getElementById("carousel-next");
  const dotsEl   = document.getElementById("carousel-dots");
  if (!carousel || !prevBtn || !nextBtn) return;

  const items  = carousel.querySelectorAll(".carousel-item");
  const total  = items.length;
  let current  = 0;
  let autoSlide;

  // Crear dots
  items.forEach((_, i) => {
    const dot = document.createElement("div");
    dot.className = "dot-item" + (i === 0 ? " active" : "");
    dot.addEventListener("click", () => goTo(i));
    dotsEl.appendChild(dot);
  });

  function updateDots() {
    dotsEl.querySelectorAll(".dot-item").forEach((d, i) => {
      d.classList.toggle("active", i === current);
    });
  }

  function goTo(index) {
    current = ((index % total) + total) % total;
    const itemWidth = items[0].offsetWidth + 16; // gap: 1rem = 16px
    carousel.scrollTo({ left: current * itemWidth, behavior: "smooth" });
    updateDots();
    resetAutoSlide();
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  nextBtn.addEventListener("click", next);
  prevBtn.addEventListener("click", prev);

  // Swipe en móvil
  let touchStartX = 0;
  carousel.addEventListener("touchstart", (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });

  carousel.addEventListener("touchend", (e) => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      diff > 0 ? next() : prev();
    }
  });

  // Detectar scroll manual
  carousel.addEventListener("scroll", () => {
    const itemWidth = items[0].offsetWidth + 16;
    const newIndex  = Math.round(carousel.scrollLeft / itemWidth);
    if (newIndex !== current) {
      current = newIndex;
      updateDots();
    }
  });

  // Auto-slide
  function startAutoSlide() {
    autoSlide = setInterval(next, 4000);
  }

  function resetAutoSlide() {
    clearInterval(autoSlide);
    startAutoSlide();
  }

  startAutoSlide();
  updateDots();
}

// =============================================
// CONFETTI
// =============================================

const CONFETTI_COLORS = [
  "#ff6a00", "#ffb347", "#ff3c00",
  "#ffffff", "#ffd700", "#ff69b4",
  "#00cfff", "#a8ff78"
];

function launchConfetti() {
  const container = document.getElementById("confetti-container");
  if (!container) return;

  const PIECES = 120;

  for (let i = 0; i < PIECES; i++) {
    setTimeout(() => {
      const piece = document.createElement("div");
      piece.className = "confetti-piece";

      const size   = rand(6, 14);
      const left   = rand(0, 100);
      const dur    = rand(2.5, 5);
      const delay  = rand(0, 0.8);
      const color  = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
      const shape  = Math.random() > 0.5 ? "50%" : "2px";

      piece.style.cssText = `
        left: ${left}%;
        width: ${size}px;
        height: ${size}px;
        background: ${color};
        border-radius: ${shape};
        animation-duration: ${dur}s;
        animation-delay: ${delay}s;
      `;

      container.appendChild(piece);

      piece.addEventListener("animationend", () => {
        piece.remove();
      });
    }, i * 15);
  }
}

function initConfettiBtn() {
  const btn = document.getElementById("btn-confetti");
  if (!btn) return;

  btn.addEventListener("click", () => {
    launchConfetti();

    // Feedback visual en el botón
    const original = btn.textContent;
    btn.textContent = "🎊 ¡YEEEAH! 🎊";
    btn.style.transform = "scale(1.1)";
    setTimeout(() => {
      btn.textContent     = original;
      btn.style.transform = "";
    }, 2000);
  });

  // Auto-lanzar cuando entre en vista
  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      setTimeout(launchConfetti, 600);
      observer.disconnect();
    }
  }, { threshold: 0.5 });

  observer.observe(btn);
}

// =============================================
// NAVEGACIÓN SUAVE
// =============================================

function scrollToSection(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}

// =============================================
// PARALLAX SUTIL EN HERO
// =============================================

function initParallax() {
  const heroBg = document.querySelector(".hero-grid-lines");
  if (!heroBg) return;

  window.addEventListener("scroll", () => {
    const scrollY  = window.scrollY;
    const hero     = document.getElementById("hero");
    if (!hero) return;
    const heroH    = hero.offsetHeight;
    const progress = Math.min(scrollY / heroH, 1);
    heroBg.style.transform = `translateY(${progress * 80}px)`;
  }, { passive: true });
}

// =============================================
// EFECTO GLOW EN HOVER DE MOTO SVG
// =============================================

function initMotoGlow() {
  const motos = document.querySelectorAll(".moto-deco, .moto-svg-big");
  motos.forEach((moto) => {
    moto.addEventListener("mouseenter", () => {
      moto.style.filter = "drop-shadow(0 0 25px #ff6a00)";
    });
    moto.addEventListener("mouseleave", () => {
      moto.style.filter = "drop-shadow(0 0 10px #ff6a00)";
    });
  });
}

// =============================================
// TYPING EFFECT EN RAZONES (sutil)
// =============================================

function initSectionObserver() {
  // Sección mensaje
  const mensajeTexts = document.querySelectorAll(".mensaje-text");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.style.opacity  = "1";
          entry.target.style.transform = "translateY(0)";
        }, i * 150);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  mensajeTexts.forEach((el) => {
    el.style.opacity   = "0";
    el.style.transform = "translateY(20px)";
    el.style.transition = "opacity 0.7s ease, transform 0.7s ease";
    observer.observe(el);
  });
}

// =============================================
// FRASES TICKER — Pausa en hover
// =============================================

function initTicker() {
  const track = document.getElementById("frases-track");
  if (!track) return;

  track.parentElement.addEventListener("mouseenter", () => {
    track.style.animationPlayState = "paused";
  });
  track.parentElement.addEventListener("mouseleave", () => {
    track.style.animationPlayState = "running";
  });
}

// =============================================
// GLITCH EFFECT EN TÍTULO DEL HERO (ocasional)
// =============================================

function initGlitch() {
  const title2 = document.querySelector(".title-line-2");
  if (!title2) return;

  function glitch() {
    title2.style.textShadow = `
      2px 0 #ff3c00,
      -2px 0 #00cfff,
      0 0 40px #ff6a00
    `;
    setTimeout(() => {
      title2.style.textShadow = "0 0 40px rgba(255,106,0,0.6), 0 0 80px rgba(255,106,0,0.2)";
    }, 80);
  }

  // Glitch cada 3-7 segundos
  function scheduleGlitch() {
    const delay = rand(3000, 7000);
    setTimeout(() => {
      glitch();
      // A veces doble glitch
      if (Math.random() > 0.5) {
        setTimeout(glitch, 120);
      }
      scheduleGlitch();
    }, delay);
  }

  scheduleGlitch();
}

// =============================================
// EASTER EGG — Konami Code
// =============================================

function initKonamiCode() {
  const konamiCode = [38,38,40,40,37,39,37,39,66,65];
  let pos = 0;

  document.addEventListener("keydown", (e) => {
    if (e.keyCode === konamiCode[pos]) {
      pos++;
      if (pos === konamiCode.length) {
        pos = 0;
        // Lanzar explosión de confetti épica
        for (let i = 0; i < 5; i++) {
          setTimeout(launchConfetti, i * 300);
        }
        // Mensaje especial
        const msg = document.createElement("div");
        msg.textContent = "🏍️ RIDER MODE ACTIVADO 🏍️";
        msg.style.cssText = `
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          background: rgba(255,106,0,0.95);
          color: #000;
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(1.5rem, 5vw, 3rem);
          letter-spacing: 0.1em;
          padding: 1.5rem 3rem;
          border-radius: 12px;
          z-index: 99999;
          pointer-events: none;
          animation: konamiAnim 2.5s ease forwards;
        `;
        document.body.appendChild(msg);
        setTimeout(() => msg.remove(), 2500);
      }
    } else {
      pos = 0;
    }
  });

  // CSS para animación del easter egg
  const style = document.createElement("style");
  style.textContent = `
    @keyframes konamiAnim {
      0%   { opacity: 0; transform: translate(-50%, -50%) scale(0.5); }
      20%  { opacity: 1; transform: translate(-50%, -50%) scale(1.05); }
      80%  { opacity: 1; transform: translate(-50%, -50%) scale(1); }
      100% { opacity: 0; transform: translate(-50%, -50%) scale(0.9); }
    }
  `;
  document.head.appendChild(style);
}

// =============================================
// ANIMACIÓN ENTRADA HERO MOTO
// =============================================

function initHeroMoto() {
  const moto = document.querySelector(".hero-moto");
  if (!moto) return;

  // Aparece con delay
  moto.style.opacity = "0";
  moto.style.transform = "translateX(80px)";
  moto.style.transition = "opacity 1.2s ease 1.5s, transform 1.2s ease 1.5s";

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      moto.style.opacity   = "0.15";
      moto.style.transform = "translateX(0)";
    });
  });
}

// =============================================
// INICIALIZACIÓN PRINCIPAL
// =============================================

document.addEventListener("DOMContentLoaded", () => {

  // Core
  initCursor();
  initParticles();
  initDates();

  // Hero
  initHeroMoto();
  initGlitch();
  initParallax();
  initMotoGlow();

  // Contadores
  initAgeCounter();
  initStatCounters();

  // Animaciones de scroll
  initScrollReveal();
  initRazonesReveal();
  initSectionObserver();

  // Interactivos
  initCarousel();
  initConfettiBtn();
  initTicker();
  initKonamiCode();

  // ---- Smooth scroll para anchor links ----
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const target = document.querySelector(link.getAttribute("href"));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  // ---- Efecto de hover en video placeholder ----
  document.querySelectorAll(".video-placeholder").forEach((vp) => {
    vp.addEventListener("click", () => {
      // Si el usuario hace clic en el placeholder, le muestra un mensaje
      const hint = vp.querySelector(".video-placeholder-text small:last-child");
      if (hint) {
        hint.style.color = "#ff6a00";
        hint.style.fontWeight = "700";
        setTimeout(() => {
          hint.style.color = "";
          hint.style.fontWeight = "";
        }, 2000);
      }
    });
  });

  // ---- Ripple effect en botones ----
  document.querySelectorAll(".btn-main, .btn-confetti, .carousel-btn").forEach((btn) => {
    btn.addEventListener("click", function(e) {
      const ripple = document.createElement("span");
      const rect   = this.getBoundingClientRect();
      const size   = Math.max(rect.width, rect.height);
      const x      = e.clientX - rect.left - size / 2;
      const y      = e.clientY - rect.top  - size / 2;

      ripple.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        left: ${x}px;
        top: ${y}px;
        border-radius: 50%;
        background: rgba(255,255,255,0.25);
        transform: scale(0);
        animation: rippleAnim 0.6s linear;
        pointer-events: none;
      `;

      this.style.position = "relative";
      this.style.overflow = "hidden";
      this.appendChild(ripple);

      ripple.addEventListener("animationend", () => ripple.remove());
    });
  });

  // CSS del ripple
  const rippleStyle = document.createElement("style");
  rippleStyle.textContent = `
    @keyframes rippleAnim {
      to { transform: scale(4); opacity: 0; }
    }
  `;
  document.head.appendChild(rippleStyle);

  // ---- Performance: pausar partículas fuera de viewport ----
  let appVisible = true;
  document.addEventListener("visibilitychange", () => {
    appVisible = !document.hidden;
  });

  // ---- Log de bienvenida en consola ----
  console.log(`
%c🏍️  FELIZ CUMPLEAÑOS, CHOCOLATITO NEGRO  🍫
%cHecha con todo el cariño del mundo para el mejor cuate.
%cSi ves esto, eres muy curioso/a 👀
  `,
    "color: #ff6a00; font-size: 18px; font-weight: bold;",
    "color: #ffb347; font-size: 13px;",
    "color: #888; font-size: 11px;"
  );
});

// =============================================
// SERVICE WORKER — opcional para PWA
// =============================================
// Si quieres que funcione offline, agrega un sw.js
// y registra aquí:
// if ('serviceWorker' in navigator) {
//   navigator.serviceWorker.register('./sw.js');
// }
function toggleMusic() {
  const audio = document.getElementById("bg-music");
  const btn   = document.getElementById("music-btn");
  if (audio.paused) {
    audio.play();
    btn.textContent = "🔊";
  } else {
    audio.pause();
    btn.textContent = "🎵";
  }
}

// Intenta arrancar automáticamente cuando el usuario toca la pantalla
document.addEventListener("click", function startMusic() {
  const audio = document.getElementById("bg-music");
  if (audio && audio.paused) {
    audio.volume = 0.4; // volumen al 40%, ajusta a tu gusto
    audio.play().catch(() => {});
  }
  document.removeEventListener("click", startMusic);
}, { once: true });