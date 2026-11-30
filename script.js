/* =========================================================
   Muhammad Hanzala – Portfolio
   script.js  (vanilla JavaScript, no dependencies)

   Sections:
   0.  Config & helpers
   1.  Footer year + CGPA
   2.  Theme toggle (persisted in localStorage)
   3.  Mobile navigation
   4.  Header state + back-to-top (one scroll listener)
   5.  Active navigation link (IntersectionObserver)
   6.  Scroll reveal (IntersectionObserver)
   7.  Typing effect
   8.  3D tilt on cards
   9.  Project filtering + optional GitHub / demo buttons
   10. Profile image fallback
   11. Contact form validation + mailto fallback
   12. Neural-network canvas background
   ========================================================= */

(function () {
  "use strict";

  /* ---------- 0. Config & helpers ---------- */
  var CONFIG = {
    cgpa: "3.08",                              // single source of truth for the CGPA
    email: "hanzalarasheed078@gmail.com",
    typingPhrases: ["Computer Science Student", "AI Enthusiast", "Python & C Learner"]
  };

  var $ = function (selector, scope) { return (scope || document).querySelector(selector); };
  var $$ = function (selector, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(selector)); };

  var reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var prefersReducedMotion = function () { return reducedMotionQuery.matches; };

  /* ---------- 1. Footer year + CGPA ---------- */
  var yearEl = $("#year");
  if (yearEl) { yearEl.textContent = new Date().getFullYear(); }

  $$("[data-cgpa]").forEach(function (el) { el.textContent = CONFIG.cgpa; });

  /* ---------- 2. Theme toggle ---------- */
  var root = document.documentElement;
  var themeToggle = $("#theme-toggle");
  var themeMeta = $('meta[name="theme-color"]');
  var onThemeChange = function () {};            // replaced by the canvas module below

  function applyThemeUi(theme) {
    if (themeToggle) {
      themeToggle.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
    }
    if (themeMeta) { themeMeta.setAttribute("content", theme === "dark" ? "#080D1A" : "#F8FAFC"); }
  }

  applyThemeUi(root.getAttribute("data-theme") || "dark");

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) { /* storage blocked: theme still works for this visit */ }
      applyThemeUi(next);
      onThemeChange();
    });
  }

  /* ---------- 3. Mobile navigation ---------- */
  var navToggle = $("#nav-toggle");
  var navMenu = $("#nav-menu");

  function setMenu(open) {
    if (!navToggle || !navMenu) { return; }
    navMenu.classList.toggle("is-open", open);
    navToggle.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", function () {
      setMenu(!navMenu.classList.contains("is-open"));
    });

    // Close after choosing a link
    navMenu.addEventListener("click", function (e) {
      if (e.target.closest("a")) { setMenu(false); }
    });

    // Close with Escape (return focus to the toggle) or by clicking outside
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navMenu.classList.contains("is-open")) {
        setMenu(false);
        navToggle.focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (navMenu.classList.contains("is-open") && !e.target.closest(".site-header")) { setMenu(false); }
    });

    // Reset when the layout switches back to desktop
    window.matchMedia("(min-width: 901px)").addEventListener("change", function (e) {
      if (e.matches) { setMenu(false); }
    });
  }

  /* ---------- 4. Header state + back-to-top ---------- */
  var header = $("#site-header");
  var backToTop = $("#back-to-top");
  var scrollTicking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) { header.classList.toggle("is-scrolled", y > 24); }
    if (backToTop) { backToTop.hidden = y < 600; }
    scrollTicking = false;
  }

  window.addEventListener("scroll", function () {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    });
  }

  /* ---------- 5. Active navigation link ---------- */
  var navLinks = $$(".nav-link");
  var sections = navLinks
    .map(function (link) { return $(link.getAttribute("href")); })
    .filter(Boolean);

  function setActiveLink(id) {
    navLinks.forEach(function (link) {
      var active = link.getAttribute("href") === "#" + id;
      link.classList.toggle("is-active", active);
      if (active) { link.setAttribute("aria-current", "true"); } else { link.removeAttribute("aria-current"); }
    });
  }

  if ("IntersectionObserver" in window && sections.length) {
    // A section becomes "current" when it crosses the middle band of the viewport
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { setActiveLink(entry.target.id); }
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
    sections.forEach(function (section) { navObserver.observe(section); });
  }
  setActiveLink("home");

  /* ---------- 6. Scroll reveal ---------- */
  var revealEls = $$(".reveal");

  if ("IntersectionObserver" in window && !prefersReducedMotion()) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);        // animate once, then stop watching
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- 7. Typing effect ---------- */
  var typedEl = $("#typed-text");

  if (typedEl && !prefersReducedMotion()) {
    var phraseIndex = 0;
    var charIndex = CONFIG.typingPhrases[0].length;   // start fully typed, then erase
    var deleting = true;
    var typingTimer;

    var tick = function () {
      var phrase = CONFIG.typingPhrases[phraseIndex];
      var delay;

      if (deleting) {
        charIndex -= 1;
        delay = 40;
        if (charIndex <= 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % CONFIG.typingPhrases.length;
          delay = 350;
        }
      } else {
        charIndex += 1;
        delay = 80;
        if (charIndex >= phrase.length) {
          deleting = true;
          delay = 1800;
        }
      }

      typedEl.textContent = CONFIG.typingPhrases[phraseIndex].slice(0, Math.max(charIndex, 0));
      typingTimer = window.setTimeout(tick, delay);
    };

    typingTimer = window.setTimeout(tick, 1800);

    // Stop the timer while the tab is hidden
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        window.clearTimeout(typingTimer);
      } else {
        typingTimer = window.setTimeout(tick, 600);
      }
    });
  }

  /* ---------- 8. 3D tilt on cards ---------- */
  var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (canHover && !prefersReducedMotion()) {
    var MAX_TILT = 6;   // degrees

    $$(".tilt").forEach(function (card) {
      var frame = null;

      card.addEventListener("pointermove", function (e) {
        if (e.pointerType !== "mouse") { return; }
        if (frame) { window.cancelAnimationFrame(frame); }
        frame = window.requestAnimationFrame(function () {
          var rect = card.getBoundingClientRect();
          var px = (e.clientX - rect.left) / rect.width - 0.5;    // -0.5 .. 0.5
          var py = (e.clientY - rect.top) / rect.height - 0.5;
          card.style.setProperty("--ry", (px * MAX_TILT * 2).toFixed(2) + "deg");
          card.style.setProperty("--rx", (-py * MAX_TILT * 2).toFixed(2) + "deg");
        });
      });

      card.addEventListener("pointerleave", function () {
        if (frame) { window.cancelAnimationFrame(frame); }
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });
  }

  /* ---------- 9. Project filtering + optional links ---------- */
  var filterButtons = $$(".filter-btn");
  var projectCards = $$(".project-card");
  var filterStatus = $("#filter-status");

  // Only http(s) URLs are accepted, so nothing invented or unsafe can become a link
  function validUrl(value) {
    if (!value) { return null; }
    try {
      var url = new URL(value);
      return (url.protocol === "https:" || url.protocol === "http:") ? url.href : null;
    } catch (e) { return null; }
  }

  function addLink(container, href, label, ariaLabel) {
    var a = document.createElement("a");
    a.className = "btn btn-ghost btn-sm";
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = label;
    a.setAttribute("aria-label", ariaLabel);
    container.appendChild(a);
  }

  // GitHub / Live demo buttons appear only when a real URL is set in data-github / data-demo
  projectCards.forEach(function (card) {
    var container = $(".project-links", card);
    var title = $(".project-title", card).textContent;
    var github = validUrl(card.dataset.github);
    var demo = validUrl(card.dataset.demo);
    if (container && github) { addLink(container, github, "GitHub", title + " on GitHub (opens in a new tab)"); }
    if (container && demo) { addLink(container, demo, "Live demo", title + " live demo (opens in a new tab)"); }
  });

  function applyFilter(filter) {
    var shown = 0;
    projectCards.forEach(function (card) {
      var match = filter === "all" || card.dataset.tech.split(" ").indexOf(filter) !== -1;
      card.classList.toggle("is-hidden", !match);
      if (match) {
        shown += 1;
        card.classList.remove("is-entering");
        void card.offsetWidth;                       // restart the entrance animation
        card.classList.add("is-entering");
      }
    });

    filterButtons.forEach(function (btn) {
      var active = btn.dataset.filter === filter;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    if (filterStatus) {
      filterStatus.textContent = filter === "all"
        ? ""
        : "Showing " + shown + " of " + projectCards.length + " projects";
    }
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () { applyFilter(btn.dataset.filter); });
  });

  projectCards.forEach(function (card) {
    card.addEventListener("animationend", function () { card.classList.remove("is-entering"); });
  });

  /* ---------- 10. Profile image fallback ---------- */
  var avatarImg = $("#avatar-img");
  var avatarFrame = $("#avatar-frame");

  function showAvatarFallback() { if (avatarFrame) { avatarFrame.classList.add("no-image"); } }

  if (avatarImg) {
    avatarImg.addEventListener("error", showAvatarFallback);
    // Handle the case where the image already failed before this script ran
    if (avatarImg.complete && avatarImg.naturalWidth === 0) { showAvatarFallback(); }
  }

  /* ---------- 11. Contact form ---------- */
  var form = $("#contact-form");

  if (form) {
    var result = $("#form-result");

    var validators = {
      name: function (v) {
        if (!v) { return "Enter your name."; }
        if (v.length < 2) { return "Your name needs at least 2 characters."; }
        return "";
      },
      email: function (v) {
        if (!v) { return "Enter your email address."; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { return "Enter a valid email address, like name@example.com."; }
        return "";
      },
      subject: function (v) {
        if (!v) { return "Enter a subject."; }
        if (v.length < 3) { return "The subject needs at least 3 characters."; }
        return "";
      },
      message: function (v) {
        if (!v) { return "Enter a message."; }
        if (v.length < 10) { return "The message needs at least 10 characters."; }
        return "";
      }
    };

    var fields = {
      name: $("#cf-name"),
      email: $("#cf-email"),
      subject: $("#cf-subject"),
      message: $("#cf-message")
    };

    function validateField(key) {
      var input = fields[key];
      var message = validators[key](input.value.trim());
      var errorEl = $("#cf-" + key + "-error");
      errorEl.textContent = message;
      input.classList.toggle("is-invalid", Boolean(message));
      input.setAttribute("aria-invalid", message ? "true" : "false");
      return !message;
    }

    function hideResult() {
      if (result) { result.hidden = true; result.textContent = ""; result.classList.remove("is-error"); }
    }

    Object.keys(fields).forEach(function (key) {
      fields[key].addEventListener("blur", function () { validateField(key); });
      fields[key].addEventListener("input", function () {
        if (fields[key].classList.contains("is-invalid")) { validateField(key); }
        hideResult();   // the message changed, so any earlier mailto link is out of date
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      hideResult();

      var firstInvalid = null;
      Object.keys(fields).forEach(function (key) {
        if (!validateField(key) && !firstInvalid) { firstInvalid = fields[key]; }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      // Valid. A static site has no server, so nothing is sent from here.
      var name = fields.name.value.trim();
      var email = fields.email.value.trim();
      var subject = fields.subject.value.trim();
      var message = fields.message.value.trim();

      var body = message + "\n\n" + "From: " + name + " (" + email + ")";
      var mailto = "mailto:" + CONFIG.email +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);

      // Built with DOM methods (not innerHTML) so typed text is never treated as markup
      var note = document.createElement("p");
      note.textContent = "Your message is ready, but it has not been sent. This website has no server, so open your email app to send it.";

      var link = document.createElement("a");
      link.className = "btn btn-primary btn-sm";
      link.href = mailto;
      link.textContent = "Open in email app";

      result.textContent = "";
      result.appendChild(note);
      result.appendChild(link);
      result.hidden = false;
      link.focus();
    });
  }

  /* ---------- 12. Neural-network canvas background ---------- */
  var canvas = $("#bg-canvas");

  if (canvas && canvas.getContext && !prefersReducedMotion()) {
    var ctx = canvas.getContext("2d");
    var particles = [];
    var width = 0;
    var height = 0;
    var dpr = 1;
    var rafId = null;
    var color = "59, 130, 246";
    var LINK_DISTANCE = 130;

    var readColor = function () {
      var value = getComputedStyle(root).getPropertyValue("--particle").trim();
      if (value) { color = value; }
    };
    onThemeChange = readColor;
    readColor();

    var createParticles = function () {
      // Fewer particles on small screens keeps it light
      var count = Math.max(28, Math.min(90, Math.round((width * height) / 16000)));
      particles = [];
      for (var i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          r: Math.random() * 1.4 + 0.8
        });
      }
    };

    var resize = function () {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createParticles();
    };

    var draw = function () {
      ctx.clearRect(0, 0, width, height);

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) { p.vx *= -1; }
        if (p.y < 0 || p.y > height) { p.vy *= -1; }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(" + color + ", 0.8)";
        ctx.fill();

        // Connect only nearby particles
        for (var j = i + 1; j < particles.length; j++) {
          var q = particles[j];
          var dx = p.x - q.x;
          var dy = p.y - q.y;
          var distSq = dx * dx + dy * dy;
          if (distSq < LINK_DISTANCE * LINK_DISTANCE) {
            var alpha = (1 - Math.sqrt(distSq) / LINK_DISTANCE) * 0.35;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = "rgba(" + color + ", " + alpha.toFixed(3) + ")";
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      rafId = window.requestAnimationFrame(draw);
    };

    var start = function () { if (!rafId) { rafId = window.requestAnimationFrame(draw); } };
    var stop = function () { if (rafId) { window.cancelAnimationFrame(rafId); rafId = null; } };

    // Debounced resize
    var resizeTimer;
    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 150);
    });

    // Pause when the tab is hidden
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { stop(); } else { start(); }
    });

    // Stop if the user turns on reduced motion while the page is open
    reducedMotionQuery.addEventListener("change", function () {
      if (prefersReducedMotion()) { stop(); } else { start(); }
    });

    resize();
    start();
  }
})();
