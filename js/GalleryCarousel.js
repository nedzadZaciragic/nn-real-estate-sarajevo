export class GalleryCarousel {
  constructor(root) {
    if (!root) {
      throw new Error("[GalleryCarousel] Root is required.");
    }
    this.root = root;
    this.track = root.querySelector("[data-carousel-track]");
    this.slides = Array.from(root.querySelectorAll("[data-slide]"));
    this.prev = root.querySelector("[data-carousel-prev]");
    this.next = root.querySelector("[data-carousel-next]");
    this.dotsRoot = root.querySelector("[data-carousel-dots]");
    if (!this.track || this.slides.length === 0 || !this.prev || !this.next || !this.dotsRoot) {
      throw new Error("[GalleryCarousel] Incomplete carousel markup.");
    }
    this.index = 0;
    this.touchStartX = null;
    this.buildDots();
    this.bind();
    this.goTo(0);
  }

  buildDots() {
    this.dotsRoot.innerHTML = "";
    this.dots = this.slides.map((_, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "carousel-dot";
      button.setAttribute("aria-label", `Prikaži sliku ${i + 1} od ${this.slides.length}`);
      button.innerHTML = "<span></span>";
      button.addEventListener("click", () => this.goTo(i));
      this.dotsRoot.appendChild(button);
      return button;
    });
  }

  bind() {
    this.prev.addEventListener("click", () => this.goTo(this.index - 1));
    this.next.addEventListener("click", () => this.goTo(this.index + 1));
    this.track.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        this.goTo(this.index - 1);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        this.goTo(this.index + 1);
      }
    });
    this.track.addEventListener("touchstart", (event) => {
      this.touchStartX = event.changedTouches[0].screenX;
    }, { passive: true });
    this.track.addEventListener("touchend", (event) => {
      if (this.touchStartX === null) {
        return;
      }
      const delta = event.changedTouches[0].screenX - this.touchStartX;
      this.touchStartX = null;
      if (Math.abs(delta) < 40) {
        return;
      }
      if (delta < 0) {
        this.goTo(this.index + 1);
      } else {
        this.goTo(this.index - 1);
      }
    }, { passive: true });
  }

  goTo(index) {
    const total = this.slides.length;
    this.index = ((index % total) + total) % total;
    this.slides.forEach((slide, i) => {
      const active = i === this.index;
      slide.hidden = !active;
      slide.classList.toggle("is-active", active);
    });
    this.dots.forEach((dot, i) => {
      dot.setAttribute("aria-selected", i === this.index ? "true" : "false");
    });
  }
}
