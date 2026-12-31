/**
 * AWN-0007-A｜『初詣』特設サイト
 * Interaction & Atmosphere Engine — Phase 6
 */

(function () {
  "use strict";

  const landing = document.getElementById("landing");
  const site = document.getElementById("site");
  const toriiTrigger = document.getElementById("toriiTrigger");
  const menuToggle = document.getElementById("menuToggle");
  const navWrapper = document.getElementById("navWrapper");
  const header = document.querySelector(".header");

  // ----------------------------------------
  // Landing: Pass through the torii
  // ----------------------------------------
  function passThroughTorii() {
    if (!landing || landing.classList.contains("passing")) return;

    landing.classList.add("passing");

    setTimeout(() => {
      landing.classList.add("hidden");
      if (site) site.classList.add("visible");

      setTimeout(() => {
        landing.style.display = "none";
        observeFadeIns();
        document.body.style.overflow = "";
      }, 1700);
    }, 1500);
  }

  if (toriiTrigger) {
    toriiTrigger.addEventListener("click", passThroughTorii);
    toriiTrigger.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        passThroughTorii();
      }
    });
  }

  // Subtle scroll-to-enter on landing
  let scrollAccum = 0;
  const onWheel = (e) => {
    if (!landing || landing.classList.contains("passing") || landing.classList.contains("hidden")) {
      window.removeEventListener("wheel", onWheel);
      return;
    }
    scrollAccum += Math.abs(e.deltaY);
    if (scrollAccum > 160) {
      passThroughTorii();
      window.removeEventListener("wheel", onWheel);
    }
  };
  window.addEventListener("wheel", onWheel, { passive: true });

  // Touch swipe up to enter
  let touchStartY = 0;
  window.addEventListener("touchstart", (e) => {
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  window.addEventListener("touchend", (e) => {
    if (!landing || landing.classList.contains("passing") || landing.classList.contains("hidden")) return;
    const delta = touchStartY - e.changedTouches[0].clientY;
    if (delta > 70) passThroughTorii();
  }, { passive: true });

  // ----------------------------------------
  // Mobile menu
  // ----------------------------------------
  if (menuToggle && navWrapper) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navWrapper.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      menuToggle.setAttribute("aria-label", isOpen ? "メニューを閉じる" : "メニューを開く");
    });

    // Close on nav link click
    navWrapper.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navWrapper.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "メニューを開く");
      });
    });

    // Close on outside click
    document.addEventListener("click", (e) => {
      if (
        navWrapper.classList.contains("open") &&
        !navWrapper.contains(e.target) &&
        !menuToggle.contains(e.target)
      ) {
        navWrapper.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // ----------------------------------------
  // Header scroll state
  // ----------------------------------------
  if (header) {
    const onScroll = () => {
      if (window.scrollY > 60) {
        header.classList.add("scrolled");
      } else {
        header.classList.remove("scrolled");
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // ----------------------------------------
  // Scroll-triggered fade-in
  // ----------------------------------------
  function observeFadeIns() {
    const targets = document.querySelectorAll(".fade-in");
    if (!targets.length) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      targets.forEach((el) => el.classList.add("visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px",
      }
    );

    targets.forEach((el) => observer.observe(el));
  }

  // ----------------------------------------
  // Unease text subtle pulse
  // ----------------------------------------
  function pulseUnease() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const uneaseEls = document.querySelectorAll(".unease-text");
    uneaseEls.forEach((el, i) => {
      const delay = 3800 + i * 900 + Math.random() * 1200;
      setInterval(() => {
        const current = getComputedStyle(el).color;
        el.style.color = current.includes("184") ? "#A8A29E" : "#B8C8C4";
      }, delay);
    });
  }

  // Start after site is likely visible
  setTimeout(pulseUnease, 4500);

  // ----------------------------------------
  // Logo click → smooth scroll top (after enter)
  // ----------------------------------------
  const logo = document.getElementById("logoHome");
  if (logo) {
    logo.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // ----------------------------------------
  // Console message
  // ----------------------------------------
  console.log(
    "%c管理番号：AWN-0007-A\n%c去年、あなたに何か良いことはありましたか？",
    "color: #8B3A3A; font-family: serif; font-size: 13px; letter-spacing: 0.05em;",
    "color: #A8A29E; font-size: 11px;"
  );

})();
