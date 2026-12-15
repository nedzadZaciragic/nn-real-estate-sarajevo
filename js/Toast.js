export class Toast {
  constructor(element) {
    if (!element) {
      throw new Error("[Toast] Missing toast element.");
    }
    this.element = element;
    this.hideTimer = null;
  }

  show(message, durationMs = 2800) {
    if (!message) {
      throw new Error("[Toast] Message is required.");
    }
    window.clearTimeout(this.hideTimer);
    this.element.textContent = message;
    this.element.hidden = false;
    this.hideTimer = window.setTimeout(() => {
      this.element.hidden = true;
      this.element.textContent = "";
    }, durationMs);
  }
}
