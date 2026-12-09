(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const loader = document.getElementById("loader");
  const loaderFill = document.getElementById("loaderFill");

  /* ---------- page transition overlay ---------- */
  const pageFade = document.createElement("div");
  pageFade.className = "page-fade";
  document.body.appendChild(pageFade);

  /* ---------- scroll progress ---------- */
  const progress = document.createElement("div");
  progress.className = "progress";
  const progressBar = document.createElement("span");
  progress.appendChild(progressBar);
  document.body.appendChild(progress);

  function updateProgress() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const value = scrollable > 0 ? Math.min(100, (window.scrollY / scrollable) * 100) : 0;
    progressBar.style.width = value + "%";
  }
  updateProgress();
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);

  /* ---------- reveal on scroll ---------- */
  const reveals = Array.from(document.querySelectorAll(".reveal"));

  // stagger reveals that share a parent
  if (!reduceMotion) {
    const groups = new Map();
    reveals.forEach((el) => {
      const parent = el.parentElement;
      if (!parent) return;
      if (!groups.has(parent)) groups.set(parent, []);
      groups.get(parent).push(el);
    });
    groups.forEach((list) => {
      if (list.length < 2) return;
      list.forEach((el, index) => {
        el.style.transitionDelay = Math.min(index * 70, 280) + "ms";
      });
    });
  }

  let revealStarted = false;
  function initReveal() {
    if (revealStarted) return;
    revealStarted = true;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      reveals.forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  }

  /* ---------- animated counters ---------- */
  function animateCounters() {
    if (reduceMotion) return;
    document.querySelectorAll("[data-count]").forEach((el) => {
      const target = Number(el.dataset.count);
      const suffix = el.dataset.suffix || "";
      if (!Number.isFinite(target)) return;

      const duration = 1000;
      let start = null;
      el.textContent = "0" + suffix;

      const step = (now) => {
        if (start === null) start = now;
        const progressValue = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progressValue, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (progressValue < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  /* ---------- entrance fade (also covers back/forward cache) ---------- */
  function playEntranceFade() {
    pageFade.style.transition = "none";
    pageFade.style.opacity = "1";
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        pageFade.style.transition = "opacity .3s ease";
        pageFade.style.opacity = "0";
      });
    });
  }
  playEntranceFade();

  // returning via the back/forward cache restores the faded-out overlay
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) playEntranceFade();
  });

  /* ---------- loading screen ---------- */
  let visited = false;
  try {
    visited = sessionStorage.getItem("ai-visited") === "1";
  } catch (error) {
    visited = false;
  }

  let finished = false;
  function finishLoad() {
    if (finished) return;
    finished = true;

    if (loader && loader.parentNode) {
      loader.classList.add("done");
      window.setTimeout(() => loader.remove(), 700);
    }
    try {
      sessionStorage.setItem("ai-visited", "1");
    } catch (error) {
      /* storage unavailable — the loader just runs every time */
    }
    initReveal();
    animateCounters();
  }

  if (!loader || reduceMotion || visited) {
    if (loader && loader.parentNode) loader.remove();
    initReveal();
    animateCounters();
  } else {
    const duration = 1000;
    let start = null;

    const tick = (ts) => {
      if (start === null) start = ts;
      const progressValue = Math.min(1, (ts - start) / duration);
      const eased = 1 - Math.pow(1 - progressValue, 3);
      if (loaderFill) loaderFill.style.width = (eased * 100).toFixed(1) + "%";
      if (progressValue < 1) {
        requestAnimationFrame(tick);
      } else {
        finishLoad();
      }
    };

    requestAnimationFrame(tick);
    // safety net: never trap the page behind the loader
    window.setTimeout(finishLoad, 2600);
  }

  /* ---------- pointer glow on cards ---------- */
  if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
    const cards = document.querySelectorAll(".skill-card, .project-card, .featured-inner, .contact-card");
    cards.forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", event.clientX - rect.left + "px");
        card.style.setProperty("--my", event.clientY - rect.top + "px");
      });
    });
  }

  /* ---------- smooth page-to-page transition ---------- */
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const link = event.target.closest("a");
    if (!link) return;
    if (link.target && link.target !== "_self") return;
    if (link.hasAttribute("download")) return;

    const href = link.getAttribute("href");
    if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;

    const url = new URL(link.href, window.location.href);
    if (url.origin !== window.location.origin) return;
    if (url.pathname === window.location.pathname && url.search === window.location.search) return;
    if (reduceMotion) return;

    event.preventDefault();
    pageFade.style.transition = "opacity .26s ease";
    pageFade.style.opacity = "1";
    window.setTimeout(() => {
      window.location.href = url.href;
    }, 270);
  });

  /* ---------- nav: scrolled state ---------- */
  const nav = document.getElementById("nav");
  const toggle = document.getElementById("navToggle");

  const onScroll = () => {
    if (nav) nav.classList.toggle("scrolled", window.scrollY > 12);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- nav: mobile menu ---------- */
  if (nav && toggle) {
    const closeMenu = () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
    };

    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    nav.querySelectorAll(".nav-links a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", (event) => {
      if (!nav.contains(event.target)) closeMenu();
    });

    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
  }

  /* ---------- footer year ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
