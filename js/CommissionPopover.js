export class CommissionPopover {
  constructor({ trigger, popover, closeButton, inline }) {
    if (!trigger || !popover || !inline) {
      throw new Error("[CommissionPopover] trigger, popover and inline are required.");
    }
    this.trigger = trigger;
    this.popover = popover;
    this.closeButton = closeButton;
    this.inline = inline;
    this.mq = window.matchMedia("(max-width: 767px)");
    this.bind();
    this.syncMode();
  }

  bind() {
    this.trigger.addEventListener("click", () => this.toggle());
    if (this.closeButton) {
      this.closeButton.addEventListener("click", () => this.close());
    }
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        this.close();
      }
    });
    document.addEventListener("click", (event) => {
      if (this.popover.hidden) {
        return;
      }
      const target = event.target;
      if (!(target instanceof Node)) {
        return;
      }
      if (this.popover.contains(target) || this.trigger.contains(target)) {
        return;
      }
      this.close();
    });
    this.mq.addEventListener("change", () => this.syncMode());
  }

  syncMode() {
    if (this.mq.matches) {
      this.popover.hidden = true;
      this.trigger.setAttribute("aria-expanded", this.inline.hidden === false ? "true" : "false");
    } else {
      this.inline.hidden = true;
    }
  }

  toggle() {
    if (this.mq.matches) {
      const open = this.inline.hidden;
      this.inline.hidden = !open;
      this.trigger.setAttribute("aria-expanded", open ? "true" : "false");
      return;
    }
    const open = this.popover.hidden;
    this.popover.hidden = !open;
    this.trigger.setAttribute("aria-expanded", open ? "true" : "false");
    if (open && this.closeButton) {
      this.closeButton.focus();
    }
  }

  close() {
    this.popover.hidden = true;
    this.inline.hidden = true;
    this.trigger.setAttribute("aria-expanded", "false");
  }
}
