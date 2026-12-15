export class FloatingCta {
  constructor({ fab, heroCta, finalCta, isDialogOpen }) {
    if (!fab || !heroCta || !finalCta) {
      throw new Error("[FloatingCta] fab, heroCta and finalCta are required.");
    }
    this.fab = fab;
    this.heroCta = heroCta;
    this.finalCta = finalCta;
    this.isDialogOpen = isDialogOpen;
    this.observer = new IntersectionObserver(() => this.update(), {
      threshold: 0.15
    });
    this.observer.observe(heroCta);
    this.observer.observe(finalCta);
    this.update();
  }

  update() {
    if (this.isDialogOpen()) {
      this.fab.hidden = true;
      return;
    }
    const heroVisible = this.isInView(this.heroCta);
    const finalVisible = this.isInView(this.finalCta);
    const show = !heroVisible && !finalVisible && window.matchMedia("(max-width: 959px)").matches;
    this.fab.hidden = !show;
  }

  isInView(element) {
    const rect = element.getBoundingClientRect();
    return rect.bottom > 0 && rect.top < window.innerHeight;
  }
}
