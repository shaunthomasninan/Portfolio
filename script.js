(() => {
  document.documentElement.classList.add("js");

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Footer year
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // Theme toggle
  const themeBtn = document.getElementById("theme-toggle");
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const applyTheme = (theme) => {
    document.documentElement.setAttribute("data-theme", theme);
    if (themeMeta) themeMeta.setAttribute("content", theme === "dark" ? "#0b1120" : "#f8fafc");
    if (themeBtn) {
      themeBtn.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
    }
  };
  if (themeBtn) {
    applyTheme(document.documentElement.getAttribute("data-theme") || "light");
    themeBtn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem("portfolio-theme", next);
      } catch (_) {}
    });
  }

  // Mobile nav
  const toggle = document.querySelector(".nav-toggle");
  const links = document.getElementById("nav-links");
  const closeMenu = () => {
    if (!links || !toggle) return;
    links.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  };
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    links.addEventListener("click", (e) => {
      if (e.target.closest("a")) closeMenu();
    });
    document.addEventListener("click", (e) => {
      if (links.classList.contains("open") && !e.target.closest(".site-header")) closeMenu();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
  }

  // Reveal on scroll
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add("in");
        el.addEventListener("transitionend", function done(e) {
          if (e.target !== el || e.pseudoElement || e.propertyName !== "opacity") return;
          el.classList.remove("reveal");
          el.style.transitionDelay = "";
          el.removeEventListener("transitionend", done);
        });
        io.unobserve(el);
      });
    }, { threshold: 0.1 });

    reveals.forEach((el, i) => {
      const inHero = Boolean(el.closest(".hero"));
      el.style.transitionDelay = inHero ? `${(i % 5) * 75}ms` : `${(i % 3) * 65}ms`;
      io.observe(el);
    });
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }

  // Active nav link
  if (links) {
    const sections = [...document.querySelectorAll("main section[id]")];
    const navAnchors = [...links.querySelectorAll("a[href^='#']:not(.btn)")];
    if ("IntersectionObserver" in window && sections.length && navAnchors.length) {
      const spy = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navAnchors.forEach((a) => {
            a.classList.toggle("active", a.getAttribute("href") === `#${entry.target.id}`);
          });
        });
      }, { rootMargin: "-42% 0px -52% 0px" });
      sections.forEach((s) => spy.observe(s));
    }
  }

  // Scroll progress bar, header border, timeline fill & back-to-top ring (rAF-throttled)
  const header = document.querySelector(".site-header");
  const timeline = document.querySelector(".timeline");
  const backToTop = document.getElementById("back-to-top");
  let ticking = false;

  const updateScroll = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle("scrolled", y > 8);

    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0;
    document.documentElement.style.setProperty("--p", String(progress));

    if (backToTop) {
      backToTop.classList.toggle("visible", y > 360);
    }

    if (timeline) {
      const r = timeline.getBoundingClientRect();
      const p = Math.min(Math.max((window.innerHeight * 0.65 - r.top) / r.height, 0), 1);
      timeline.style.setProperty("--tl", `${p * 100}%`);
    }
    ticking = false;
  };

  window.addEventListener("scroll", () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateScroll);
    }
  }, { passive: true });
  window.addEventListener("resize", updateScroll, { passive: true });
  updateScroll();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
  }

  // Typed role line
  const typed = document.getElementById("typed");
  if (typed && !reduce) {
    const words = typed.dataset.words.split("|");
    let w = 0;
    let c = words[0].length;
    let deleting = false;
    const tick = () => {
      const word = words[w];
      c += deleting ? -1 : 1;
      typed.textContent = word.slice(0, c);
      let delay = deleting ? 32 : 68;
      if (!deleting && c === word.length) {
        deleting = true;
        delay = 1900;
      } else if (deleting && c === 0) {
        deleting = false;
        w = (w + 1) % words.length;
        delay = 320;
      }
      setTimeout(tick, delay);
    };
    setTimeout(() => {
      deleting = true;
      tick();
    }, 2000);
  }

  // Count-up stats
  const counters = document.querySelectorAll("[data-count]");
  const countUp = (el) => {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    if (reduce) {
      el.textContent = target + suffix;
      return;
    }
    const dur = 1300;
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))) + suffix;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ("IntersectionObserver" in window && !reduce) {
    const co = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          countUp(entry.target);
          co.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => {
      el.textContent = "0" + (el.dataset.suffix || "");
      co.observe(el);
    });
  }

  // Tech marquee: duplicate content for seamless infinite loop
  const track = document.querySelector(".marquee-track");
  if (track && !reduce) {
    [...track.children].forEach((n) => {
      const clone = n.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      track.appendChild(clone);
    });
  }

  // Subtle magnetic hover on primary CTA buttons (desktop fine pointers)
  if (finePointer && !reduce) {
    document.querySelectorAll(".btn:not(.btn-small)").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        btn.style.setProperty("--tx", `${(e.clientX - r.left - r.width / 2) * 0.14}px`);
        btn.style.setProperty("--ty", `${(e.clientY - r.top - r.height / 2) * 0.2}px`);
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.setProperty("--tx", "0px");
        btn.style.setProperty("--ty", "0px");
      });
    });
  }

  // Project filters with sliding pill indicator & staggered animation
  const filterGroup = document.querySelector(".filters");
  const indicator = document.querySelector(".filter-indicator");
  const filters = document.querySelectorAll(".filter");
  const projects = document.querySelectorAll(".project");

  const updateIndicator = (activeBtn) => {
    if (!indicator || !activeBtn || !filterGroup) return;
    indicator.style.width = `${activeBtn.offsetWidth}px`;
    indicator.style.height = `${activeBtn.offsetHeight}px`;
    indicator.style.transform = `translate(${activeBtn.offsetLeft}px, ${activeBtn.offsetTop}px)`;
  };

  if (filters.length && projects.length) {
    // Sync dynamic project counts
    filters.forEach((btn) => {
      const f = btn.dataset.filter;
      const countEl = btn.querySelector(".filter-count");
      if (countEl) {
        const total = [...projects].filter(
          (p) => f === "all" || p.dataset.category.split(" ").includes(f)
        ).length;
        countEl.textContent = String(total);
      }
    });

    const initialActive = document.querySelector(".filter.is-active");
    if (initialActive) {
      requestAnimationFrame(() => updateIndicator(initialActive));
      window.addEventListener("resize", () => {
        const current = document.querySelector(".filter.is-active");
        if (current) updateIndicator(current);
      }, { passive: true });
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          const current = document.querySelector(".filter.is-active");
          if (current) updateIndicator(current);
        });
      }
    }

    filters.forEach((btn) => {
      btn.addEventListener("click", () => {
        const f = btn.dataset.filter;
        filters.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        updateIndicator(btn);

        let visibleIndex = 0;
        projects.forEach((p) => {
          const match = f === "all" || p.dataset.category.split(" ").includes(f);
          p.hidden = !match;
          p.classList.remove("is-filtering-in");
          if (match) {
            p.classList.remove("reveal");
            p.classList.add("in");
            p.style.transitionDelay = "";
            if (!reduce) {
              void p.offsetWidth;
              p.style.animationDelay = `${Math.min(visibleIndex, 8) * 40}ms`;
              p.classList.add("is-filtering-in");
            }
            visibleIndex += 1;
          }
        });
      });
    });
  }

  // Copy email button
  const copyBtn = document.querySelector(".btn-copy");
  if (copyBtn) {
    const label = copyBtn.querySelector(".copy-label");
    let timer = null;
    copyBtn.addEventListener("click", async () => {
      const value = copyBtn.dataset.copy;
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        copyBtn.classList.add("is-copied");
        if (label) label.textContent = "Copied!";
        clearTimeout(timer);
        timer = setTimeout(() => {
          copyBtn.classList.remove("is-copied");
          if (label) label.textContent = "Copy email";
        }, 2000);
      } catch (_) {
        window.location.href = `mailto:${value}`;
      }
    });
  }
})();
