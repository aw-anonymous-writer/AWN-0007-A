/**
 * AWN-0007-A｜『初詣』特設サイト
 * Interaction & Atmosphere Engine
 */

(function () {
  "use strict";

  const landing = document.getElementById("landing");
  const site = document.getElementById("site");
  const toriiTrigger = document.getElementById("toriiTrigger");

  // ----------------------------------------
  // Landing: Pass through the torii
  // ----------------------------------------
  function passThroughTorii() {
    if (landing.classList.contains("passing")) return;

    landing.classList.add("passing");

    // After the visual transition, hide landing and reveal site
    setTimeout(() => {
      landing.classList.add("hidden");
      site.classList.add("visible");

      // Remove landing from flow after transition
      setTimeout(() => {
        landing.style.display = "none";
        // Trigger initial fade-ins
        observeFadeIns();
      }, 1800);
    }, 1600);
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

  // Allow skipping landing with scroll (subtle)
  let scrollAccum = 0;
  window.addEventListener("wheel", (e) => {
    if (landing.classList.contains("passing") || landing.classList.contains("hidden")) return;
    scrollAccum += Math.abs(e.deltaY);
    if (scrollAccum > 180) {
      passThroughTorii();
    }
  }, { passive: true });

  // ----------------------------------------
  // Scroll-triggered fade-in
  // ----------------------------------------
  function observeFadeIns() {
    const targets = document.querySelectorAll(".fade-in");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            // Once visible, stop observing to keep it permanent
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    targets.forEach((el) => observer.observe(el));
  }

  // ----------------------------------------
  // Subtle header background on scroll
  // ----------------------------------------
  const header = document.querySelector(".header");
  if (header) {
    window.addEventListener("scroll", () => {
      if (window.scrollY > 80) {
        header.style.background = "rgba(15, 15, 15, 0.92)";
      } else {
        header.style.background = "linear-gradient(to bottom, rgba(15,15,15,0.95), transparent)";
      }
    }, { passive: true });
  }

  // ----------------------------------------
  // Very subtle "cold" pulse on unease texts
  // ----------------------------------------
  function pulseUnease() {
    const uneaseEls = document.querySelectorAll(".unease-text");
    uneaseEls.forEach((el) => {
      el.style.transition = "color 2.5s ease";
      setInterval(() => {
        el.style.color = el.style.color === "rgb(184, 200, 196)" ? "#A8A29E" : "#B8C8C4";
      }, 4200 + Math.random() * 2000);
    });
  }

  // Start pulse after site is visible
  setTimeout(pulseUnease, 4000);

  // ----------------------------------------
  // Console message (for the curious)
  // ----------------------------------------
  console.log(
    "%c管理番号：AWN-0007-A\n%c去年、あなたに何か良いことはありましたか？",
    "color: #8B3A3A; font-family: serif; font-size: 14px;",
    "color: #A8A29E; font-size: 12px;"
  );

})();
