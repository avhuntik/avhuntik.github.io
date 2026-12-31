(() => {
  const routes = ["home", "about", "expertise", "experience", "projects", "contact"];
  const views = document.querySelectorAll("[data-view]");
  const navButtons = document.querySelectorAll("nav [data-route]");
  const routeTriggers = document.querySelectorAll("[data-route]");
  const nav = document.getElementById("main-nav");
  const menuButton = document.getElementById("menu-button");
  const themeToggle = document.getElementById("theme-toggle");
  const pauseMotion = document.getElementById("pause-motion");
  const expertiseGrid = document.getElementById("expertise-grid");
  const yearEl = document.getElementById("year");

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Theme handling
  const savedTheme = localStorage.getItem("portfolio-theme");
  const applyTheme = (theme) => {
    const valid = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", valid);
    localStorage.setItem("portfolio-theme", valid);
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        valid === "dark" ? "Switch to light theme" : "Switch to dark theme"
      );
    }
  };

  if (savedTheme) {
    applyTheme(savedTheme);
  }

  themeToggle?.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    applyTheme(current === "dark" ? "light" : "dark");
  });

  // View routing
  const showView = (route, updateHash = true) => {
    const target = routes.includes(route) ? route : "home";

    views.forEach((section) => {
      section.hidden = section.dataset.view !== target;
    });

    navButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.route === target);
    });

    if (nav?.classList.contains("open")) {
      nav.classList.remove("open");
      menuButton?.setAttribute("aria-expanded", "false");
    }

    if (updateHash && window.location.hash !== `#${target}`) {
      history.pushState(null, "", `#${target}`);
    }

    window.scrollTo({ top: 0, behavior: "instant" });
  };

  routeTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      showView(trigger.dataset.route);
    });
  });

  window.addEventListener("hashchange", () => {
    const hash = window.location.hash.replace("#", "").trim().toLowerCase();
    showView(hash || "home", false);
  });

  const initialHash = window.location.hash.replace("#", "").trim().toLowerCase();
  showView(routes.includes(initialHash) ? initialHash : "home", false);

  // Mobile menu
  menuButton?.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });

  // Pause icon animations toggle
  pauseMotion?.addEventListener("change", () => {
    expertiseGrid?.classList.toggle("motion-paused", pauseMotion.checked);
  });

  // Interactive Crawling QA Bug Easter Egg
  const bugLayer = document.getElementById("bug-layer");
  const crawler = document.getElementById("crawler");
  const bugWeb = document.getElementById("bug-web");
  const bugSpeech = document.getElementById("bug-speech");
  const bugToast = document.getElementById("bug-toast");
  const bugCountEl = document.getElementById("bug-count");
  const bugToggle = document.getElementById("bug-toggle");

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const quips = [
    "Caught in prod!",
    "It worked on my machine!",
    "P0 Defect logged!",
    "Playwright caught me!",
    "Not a bug, it's a feature!",
    "Fixed in the next sprint!"
  ];

  let bugEnabled = !reducedMotion;
  let caughtCount = 0;
  let isHovered = false;
  let isCaught = false;
  let toastTimer = null;
  let respawnTimer = null;

  let x = 120;
  let y = Math.max(140, window.innerHeight * 0.65);
  let targetX = Math.max(120, window.innerWidth - 140);
  let targetY = Math.max(140, window.innerHeight * 0.35);
  let angleDeg = 0;
  let speed = 0.9; // px per frame ~54 px/s
  let rafId = null;

  const pickTarget = () => {
    const pad = 70;
    const maxW = Math.max(pad + 40, window.innerWidth - pad);
    const maxH = Math.max(pad + 100, window.innerHeight - pad - 40);
    targetX = pad + Math.random() * (maxW - pad);
    targetY = pad + 70 + Math.random() * (maxH - (pad + 70));
  };

  const renderBug = () => {
    if (!crawler) return;
    crawler.style.transform = `translate(${x - 29}px, ${y - 29}px) rotate(${angleDeg}deg)`;
  };

  const stepBug = () => {
    if (bugEnabled && !isHovered && !isCaught) {
      const dx = targetX - x;
      const dy = targetY - y;
      const dist = Math.hypot(dx, dy);

      if (dist < 18) {
        pickTarget();
      } else {
        const vx = (dx / dist) * speed;
        const vy = (dy / dist) * speed;
        x += vx;
        y += vy;
        angleDeg = (Math.atan2(vy, vx) * 180) / Math.PI + 90;
        renderBug();
      }
    }
    rafId = requestAnimationFrame(stepBug);
  };

  const setBugVisibility = (enabled) => {
    bugEnabled = enabled;
    bugLayer?.classList.toggle("bug-hidden", !enabled);
    if (bugToggle) {
      bugToggle.textContent = enabled ? "Hide bug" : "Show bug";
      bugToggle.setAttribute("aria-pressed", String(!enabled));
    }
  };

  if (crawler && bugLayer) {
    setBugVisibility(bugEnabled);
    renderBug();
    stepBug();

    crawler.addEventListener("mouseenter", () => {
      if (isCaught) return;
      isHovered = true;
      crawler.classList.add("is-hovered", "is-paused");
    });

    crawler.addEventListener("mouseleave", () => {
      isHovered = false;
      crawler.classList.remove("is-hovered", "is-paused");
    });

    crawler.addEventListener("click", () => {
      if (isCaught) return;
      isCaught = true;
      isHovered = false;
      caughtCount += 1;

      crawler.classList.remove("is-hovered", "is-paused");
      crawler.classList.add("is-caught");

      // Show spiderweb centered on bug
      if (bugWeb) {
        bugWeb.style.left = `${x}px`;
        bugWeb.style.top = `${y}px`;
        bugWeb.hidden = false;
      }

      // Show comic speech bubble clamped inside viewport
      if (bugSpeech) {
        const quip = quips[(caughtCount - 1) % quips.length];
        bugSpeech.textContent = quip;
        const bubbleX = Math.min(Math.max(x, 110), window.innerWidth - 110);
        const bubbleY = Math.max(y - 16, 120);
        bugSpeech.style.left = `${bubbleX}px`;
        bugSpeech.style.top = `${bubbleY}px`;
        bugSpeech.hidden = false;
      }

      // Update caught counter toast
      if (bugCountEl && bugToast) {
        bugCountEl.textContent = String(caughtCount);
        bugToast.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
          bugToast.hidden = true;
        }, 2800);
      }

      // Fade out web/speech and respawn bug at a new edge
      clearTimeout(respawnTimer);
      respawnTimer = setTimeout(() => {
        if (bugWeb) bugWeb.hidden = true;
        if (bugSpeech) bugSpeech.hidden = true;
        crawler.classList.remove("is-caught");
        crawler.classList.add("edge-crawler");

        // Respawn from a random edge
        const edge = Math.floor(Math.random() * 4);
        if (edge === 0) {
          x = 40;
          y = 140 + Math.random() * Math.max(100, window.innerHeight - 240);
        } else if (edge === 1) {
          x = window.innerWidth - 40;
          y = 140 + Math.random() * Math.max(100, window.innerHeight - 240);
        } else {
          x = 80 + Math.random() * Math.max(100, window.innerWidth - 160);
          y = window.innerHeight - 60;
        }
        speed = 1.05;
        pickTarget();
        renderBug();
        isCaught = false;
      }, 2100);
    });

    bugToggle?.addEventListener("click", () => {
      setBugVisibility(!bugEnabled);
    });

    window.addEventListener("resize", () => {
      x = Math.min(Math.max(x, 40), Math.max(80, window.innerWidth - 40));
      y = Math.min(Math.max(y, 90), Math.max(120, window.innerHeight - 60));
      renderBug();
    });
  }
})();
