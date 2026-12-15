export class MotionSystem {
  constructor() {
    this.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.classList.add("has-motion");
    this.initHero();
    this.initReveals();
    this.initProcessLine();
    this.initCommission();
  }

  initHero() {
    const hero = document.querySelector("[data-hero]");
    if (!hero) {
      throw new Error("[MotionSystem] Hero section missing.");
    }
    document.body.classList.remove("is-loading");
    if (this.reduced) {
      hero.classList.add("is-ready");
      return;
    }
    window.requestAnimationFrame(() => {
      hero.classList.add("is-ready");
    });
    window.setTimeout(() => {
      hero.classList.add("is-ready");
    }, 1200);
  }

  initReveals() {
    const nodes = Array.from(document.querySelectorAll("[data-reveal]"));
    if (nodes.length === 0) {
      return;
    }
    if (this.reduced) {
      nodes.forEach((node) => node.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
    );
    nodes.forEach((node) => observer.observe(node));
  }

  initProcessLine() {
    const process = document.querySelector("[data-process]");
    if (!process) {
      return;
    }
    if (this.reduced) {
      process.classList.add("is-drawn");
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }
          process.classList.add("is-drawn");
          observer.disconnect();
        });
      },
      { threshold: 0.25 }
    );
    observer.observe(process);
  }

  initCommission() {
    const commission = document.querySelector("#provizija");
    if (!commission) {
      return;
    }
    if (this.reduced) {
      commission.classList.add("is-inview");
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }
          commission.classList.add("is-inview");
          observer.disconnect();
        });
      },
      { threshold: 0.28 }
    );
    observer.observe(commission);
  }
}
