import { Config } from "./Config.js";
import { AddressMap } from "./AddressMap.js";

const STATUS_LABELS = {
  "not-renting": "Još ne iznajmljujem",
  "already-renting": "Već iznajmljujem",
  preparing: "Pripremam apartman"
};

const MODEL_LABELS = {
  "model-30": "Model 1 · 30%",
  "model-50": "Model 2 · 50/50"
};

export class InquiryDialog {
  constructor({ root, toast }) {
    if (!root || !toast) {
      throw new Error("[InquiryDialog] root and toast are required.");
    }
    this.root = root;
    this.toast = toast;
    this.dialog = root.querySelector("[data-dialog]");
    this.backdrop = root.querySelector("[data-dialog-backdrop]");
    this.form = root.querySelector("[data-inquiry-form]");
    this.stepLabel = root.querySelector("[data-step-label]");
    this.progressText = root.querySelector("[data-progress-text]");
    this.progressRing = root.querySelector("[data-progress-ring]");
    this.stepperItems = Array.from(root.querySelectorAll("[data-stepper-item]"));
    this.steps = {
      1: root.querySelector('[data-form-step="1"]'),
      2: root.querySelector('[data-form-step="2"]'),
      done: root.querySelector('[data-form-step="done"]')
    };
    this.preview = root.querySelector("[data-inquiry-preview]");
    this.copyButton = root.querySelector("[data-copy-inquiry]");
    this.mailtoLink = root.querySelector("[data-mailto-inquiry]");
    this.submitButton = root.querySelector("[data-submit-inquiry]");
    this.formStatus = root.querySelector("[data-form-status]");
    this.locateButton = root.querySelector("[data-locate-address]");
    this.addressMap = new AddressMap({
      mapElement: root.querySelector("[data-address-map]"),
      resultsElement: root.querySelector("[data-address-results]"),
      statusElement: root.querySelector("[data-address-status]")
    });
    this.lastFocus = null;
    this.step = 1;
    this.source = "unknown";
    this.submitting = false;
    this.locating = false;

    if (!this.dialog || !this.form || !this.steps[1] || !this.steps[2] || !this.steps.done) {
      throw new Error("[InquiryDialog] Incomplete dialog markup.");
    }

    this.bind();
    this.syncSubmitLabel();
  }

  bind() {
    this.backdrop.addEventListener("click", () => this.close());
    this.root.querySelectorAll("[data-dialog-close]").forEach((button) => {
      button.addEventListener("click", () => this.close());
    });
    this.root.querySelector("[data-next-step]").addEventListener("click", () => this.goNext());
    this.root.querySelector("[data-prev-step]").addEventListener("click", () => this.goPrev());
    this.form.addEventListener("submit", (event) => {
      event.preventDefault();
      this.submit();
    });
    this.copyButton.addEventListener("click", () => this.copyInquiry());
    this.locateButton.addEventListener("click", () => this.locateAddress());
    this.form.elements.address.addEventListener("input", () => {
      this.addressMap.clearSelection();
    });
    document.addEventListener("keydown", (event) => {
      if (this.root.hidden) {
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        this.close();
      }
      if (event.key === "Tab") {
        this.trapFocus(event);
      }
    });
  }

  syncSubmitLabel() {
    if (Config.isEndpointConfigured()) {
      this.submitButton.textContent = "Pošalji upit";
    } else {
      this.submitButton.textContent = "Pripremi upit";
    }
  }

  open(source = "unknown", opener = null) {
    this.source = source;
    this.lastFocus = opener || document.activeElement;
    this.root.hidden = false;
    document.body.classList.add("has-dialog-open");
    this.showStep(this.step === "done" ? this.step : this.step);
    window.requestAnimationFrame(() => {
      this.dialog.focus();
      const first = this.dialog.querySelector("input, button, textarea, a[href]");
      if (first) {
        first.focus();
      }
      this.addressMap.refresh();
    });
  }

  close() {
    this.root.hidden = true;
    document.body.classList.remove("has-dialog-open");
    if (this.lastFocus && typeof this.lastFocus.focus === "function") {
      this.lastFocus.focus();
    }
  }

  isOpen() {
    return !this.root.hidden;
  }

  showStep(step) {
    this.step = step;
    Object.entries(this.steps).forEach(([key, element]) => {
      const active = String(key) === String(step);
      element.hidden = !active;
      element.classList.toggle("is-active", active);
    });

    if (step === "done") {
      this.stepLabel.textContent = "Upit je spreman";
      this.progressText.textContent = "2/2";
      this.setRing(1);
      this.stepperItems.forEach((item) => {
        item.classList.add("is-done");
        item.classList.remove("is-active");
      });
      return;
    }

    this.stepLabel.textContent = step === 1 ? "Korak 1 od 2 · Apartman" : "Korak 2 od 2 · Kontakt";
    this.progressText.textContent = `${step}/2`;
    this.setRing(step === 1 ? 0.5 : 1);
    this.stepperItems.forEach((item) => {
      const n = Number(item.dataset.stepperItem);
      item.classList.toggle("is-active", n === step);
      item.classList.toggle("is-done", n < step);
    });
  }

  setRing(ratio) {
    const circumference = 2 * Math.PI * 18;
    this.progressRing.style.strokeDasharray = String(circumference);
    this.progressRing.style.strokeDashoffset = String(circumference * (1 - ratio));
  }

  goNext() {
    if (!this.validateStep(1)) {
      return;
    }
    this.showStep(2);
    this.form.elements.ownerName.focus();
  }

  goPrev() {
    this.showStep(1);
    this.form.elements.address.focus();
    this.addressMap.refresh();
  }

  async locateAddress() {
    const address = this.form.elements.address.value.trim();
    if (!address) {
      this.setError("address", "Unesite tačnu adresu apartmana.");
      return;
    }
    if (this.locating) {
      return;
    }
    this.locating = true;
    this.locateButton.disabled = true;
    try {
      await this.addressMap.locate(address);
    } catch (error) {
      console.error("[locateAddress]", error);
      this.setError("address", "Adresa nije mogla biti prikazana na mapi.");
      this.locating = false;
      this.locateButton.disabled = false;
      throw error;
    }
    this.locating = false;
    this.locateButton.disabled = false;
  }

  clearErrors() {
    this.form.querySelectorAll(".field-error").forEach((el) => {
      el.hidden = true;
      el.textContent = "";
    });
    this.form.querySelectorAll(".field").forEach((el) => el.classList.remove("is-invalid"));
    this.formStatus.hidden = true;
    this.formStatus.textContent = "";
  }

  setError(name, message) {
    const error = this.form.querySelector(`[data-error-for="${name}"]`);
    const field = error ? error.closest(".field") : null;
    if (!error) {
      throw new Error(`[InquiryDialog] Missing error slot for ${name}.`);
    }
    error.textContent = message;
    error.hidden = false;
    if (field) {
      field.classList.add("is-invalid");
    }
  }

  validateStep(step) {
    this.clearErrors();
    let ok = true;
    if (step === 1) {
      const address = this.form.elements.address.value.trim();
      const model = this.form.elements.cooperationModel.value;
      const status = this.form.elements.listingStatus.value;
      const selection = this.addressMap.getSelection();
      if (!address) {
        this.setError("address", "Unesite tačnu adresu apartmana.");
        ok = false;
      } else if (!selection || selection.query !== address) {
        this.setError("address", "Prikažite adresu na mapi i potvrdite lokaciju.");
        ok = false;
      }
      if (!model) {
        this.setError("cooperationModel", "Odaberite model saradnje.");
        ok = false;
      }
      if (!status) {
        this.setError("listingStatus", "Odaberite status oglasa.");
        ok = false;
      }
    }
    if (step === 2) {
      const name = this.form.elements.ownerName.value.trim();
      const email = this.form.elements.ownerEmail.value.trim();
      if (!name) {
        this.setError("ownerName", "Unesite ime.");
        ok = false;
      }
      if (!email) {
        this.setError("ownerEmail", "Unesite email.");
        ok = false;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        this.setError("ownerEmail", "Unesite ispravan email.");
        ok = false;
      }
    }
    return ok;
  }

  getPayload() {
    const status = this.form.elements.listingStatus.value;
    const model = this.form.elements.cooperationModel.value;
    const selection = this.addressMap.getSelection();
    if (!selection) {
      throw new Error("[getPayload] Address is not marked on the map.");
    }
    return {
      address: this.form.elements.address.value.trim(),
      mapLabel: selection.label,
      lat: selection.lat,
      lon: selection.lon,
      cooperationModel: model,
      cooperationModelLabel: MODEL_LABELS[model],
      listingStatus: status,
      listingStatusLabel: STATUS_LABELS[status],
      ownerName: this.form.elements.ownerName.value.trim(),
      ownerEmail: this.form.elements.ownerEmail.value.trim(),
      note: this.form.elements.note.value.trim(),
      source: this.source
    };
  }

  buildInquiryText(payload) {
    const lines = [
      "Upit za Novaire",
      "",
      `Ime: ${payload.ownerName}`,
      `Email: ${payload.ownerEmail}`,
      `Adresa: ${payload.address}`,
      `Lokacija na mapi: ${payload.mapLabel}`,
      `Koordinate: ${payload.lat}, ${payload.lon}`,
      `Model: ${payload.cooperationModelLabel}`,
      `Status: ${payload.listingStatusLabel}`
    ];
    if (payload.note) {
      lines.push(`Napomena: ${payload.note}`);
    }
    lines.push("", `Izvor na stranici: ${payload.source}`);
    return lines.join("\n");
  }

  async submit() {
    if (!this.validateStep(2)) {
      return;
    }
    if (this.submitting) {
      return;
    }

    const payload = this.getPayload();
    const text = this.buildInquiryText(payload);

    if (!Config.isEndpointConfigured()) {
      this.preview.textContent = text;
      if (Config.isEmailConfigured()) {
        const subject = encodeURIComponent("Upit za upravljanje apartmanom — Novaire");
        const body = encodeURIComponent(text);
        this.mailtoLink.hidden = false;
        this.mailtoLink.href = `mailto:${Config.CONTACT_EMAIL}?subject=${subject}&body=${body}`;
      } else {
        this.mailtoLink.hidden = true;
        this.mailtoLink.removeAttribute("href");
      }
      this.showStep("done");
      return;
    }

    this.submitting = true;
    this.submitButton.disabled = true;
    this.submitButton.textContent = "Šaljem…";
    try {
      const response = await fetch(Config.FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        throw new Error(`[InquiryDialog] Endpoint returned ${response.status}.`);
      }
      this.preview.innerHTML = "<p><strong>Upit je zaprimljen.</strong></p><p>Javit ćemo vam se na uneseni email.</p>";
      this.copyButton.hidden = true;
      this.mailtoLink.hidden = true;
      this.showStep("done");
      this.toast.show("Upit je zaprimljen");
    } catch (error) {
      console.error(error);
      this.formStatus.hidden = false;
      this.formStatus.textContent = "Slanje nije uspjelo. Provjerite vezu ili pokušajte kasnije.";
      this.submitButton.disabled = false;
      this.syncSubmitLabel();
      this.submitting = false;
      throw error;
    }
    this.submitting = false;
    this.submitButton.disabled = false;
    this.syncSubmitLabel();
  }

  async copyInquiry() {
    const text = this.preview.textContent;
    if (!text) {
      throw new Error("[InquiryDialog] Nothing to copy.");
    }
    await navigator.clipboard.writeText(text);
    this.toast.show("Upit je kopiran");
  }

  trapFocus(event) {
    const focusable = Array.from(
      this.dialog.querySelectorAll('a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])')
    ).filter((el) => !el.hasAttribute("hidden") && el.offsetParent !== null);
    if (focusable.length === 0) {
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
}
