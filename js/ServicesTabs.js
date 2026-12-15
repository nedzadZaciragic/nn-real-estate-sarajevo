export class ServicesTabs {
  constructor(root) {
    if (!root) {
      throw new Error("[ServicesTabs] Root element is required.");
    }
    this.root = root;
    this.tabs = Array.from(root.querySelectorAll('[role="tab"]'));
    this.panels = Array.from(document.querySelectorAll("[data-panel]"));
    this.previews = Array.from(document.querySelectorAll("[data-service-preview]"));
    if (this.tabs.length === 0 || this.panels.length === 0) {
      throw new Error("[ServicesTabs] Tabs or panels missing.");
    }
    this.bind();
    this.activate(this.tabs[0].dataset.tab, false);
  }

  bind() {
    this.tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => this.activate(tab.dataset.tab));
      tab.addEventListener("keydown", (event) => this.onKeydown(event, index));
    });
    this.previews.forEach((preview) => {
      preview.addEventListener("click", () => {
        const id = preview.dataset.servicePreview;
        this.activate(id);
        const tab = this.tabs.find((item) => item.dataset.tab === id);
        if (tab) {
          tab.focus();
        }
      });
    });
  }

  onKeydown(event, index) {
    const key = event.key;
    let next = index;
    if (key === "ArrowRight" || key === "ArrowDown") {
      next = (index + 1) % this.tabs.length;
    } else if (key === "ArrowLeft" || key === "ArrowUp") {
      next = (index - 1 + this.tabs.length) % this.tabs.length;
    } else if (key === "Home") {
      next = 0;
    } else if (key === "End") {
      next = this.tabs.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    this.activate(this.tabs[next].dataset.tab);
    this.tabs[next].focus();
  }

  activate(id, animate = true) {
    if (!id) {
      throw new Error("[ServicesTabs] Tab id is required.");
    }
    this.tabs.forEach((tab) => {
      const selected = tab.dataset.tab === id;
      tab.setAttribute("aria-selected", selected ? "true" : "false");
      tab.tabIndex = selected ? 0 : -1;
    });
    this.previews.forEach((preview) => {
      preview.classList.toggle("is-active", preview.dataset.servicePreview === id);
    });
    this.panels.forEach((panel) => {
      const active = panel.dataset.panel === id;
      if (active) {
        panel.hidden = false;
        if (animate) {
          panel.classList.remove("is-active");
          void panel.offsetWidth;
          panel.classList.add("is-active");
        } else {
          panel.classList.add("is-active");
        }
      } else {
        panel.classList.remove("is-active");
        panel.hidden = true;
      }
    });
  }
}
