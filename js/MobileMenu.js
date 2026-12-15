export class MobileMenu {
  constructor({ toggle, menu, links, onInquiryOpen }) {
    if (!toggle || !menu) {
      throw new Error("[MobileMenu] toggle and menu are required.");
    }
    this.toggle = toggle;
    this.menu = menu;
    this.links = links || [];
    this.onInquiryOpen = onInquiryOpen;
    this.isOpen = false;
    this.bind();
  }

  bind() {
    this.toggle.addEventListener("click", () => {
      if (this.isOpen) {
        this.close();
      } else {
        this.open();
      }
    });

    this.links.forEach((link) => {
      link.addEventListener("click", () => this.close());
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && this.isOpen) {
        this.close();
        this.toggle.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (!this.isOpen) {
        return;
      }
      const target = event.target;
      if (!(target instanceof Node)) {
        return;
      }
      if (this.menu.contains(target) || this.toggle.contains(target)) {
        return;
      }
      this.close();
    });
  }

  open() {
    this.isOpen = true;
    this.menu.hidden = false;
    this.toggle.setAttribute("aria-expanded", "true");
  }

  close() {
    this.isOpen = false;
    this.menu.hidden = true;
    this.toggle.setAttribute("aria-expanded", "false");
  }
}
