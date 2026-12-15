export class ReportDemo {
  constructor({ filters, content, empty, reset }) {
    if (!filters || !content || !empty || !reset) {
      throw new Error("[ReportDemo] Missing required elements.");
    }
    this.filters = Array.from(filters);
    this.content = content;
    this.empty = empty;
    this.reset = reset;
    this.active = "all";
    this.bind();
    this.apply("all");
  }

  bind() {
    this.filters.forEach((button) => {
      button.addEventListener("click", () => {
        const value = button.dataset.reportFilter;
        if (!value) {
          throw new Error("[ReportDemo] Filter value missing.");
        }
        this.apply(value);
      });
    });
    this.reset.addEventListener("click", () => this.apply("all"));
  }

  apply(filter) {
    this.active = filter;
    this.filters.forEach((button) => {
      const selected = button.dataset.reportFilter === filter;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", selected ? "true" : "false");
    });

    const showEmpty = filter === "direct";
    this.content.hidden = showEmpty;
    this.empty.hidden = !showEmpty;
  }
}
