import { Toast } from "./Toast.js";
import { MobileMenu } from "./MobileMenu.js";
import { ServicesTabs } from "./ServicesTabs.js";
import { CommissionPopover } from "./CommissionPopover.js";
import { ReportDemo } from "./ReportDemo.js";
import { GalleryCarousel } from "./GalleryCarousel.js";
import { FloatingCta } from "./FloatingCta.js";
import { InquiryDialog } from "./InquiryDialog.js";
import { MotionSystem } from "./MotionSystem.js";

class NNRealEstateApp {
  constructor() {
    this.motion = new MotionSystem();
    this.toast = new Toast(document.querySelector("[data-toast]"));
    this.inquiry = new InquiryDialog({
      root: document.querySelector("[data-dialog-root]"),
      toast: this.toast
    });

    this.menu = new MobileMenu({
      toggle: document.querySelector("[data-menu-toggle]"),
      menu: document.querySelector("[data-menu]"),
      links: document.querySelectorAll("[data-menu-link]")
    });

    this.services = new ServicesTabs(document.querySelector("[data-services]"));

    this.commission = new CommissionPopover({
      trigger: document.querySelector("[data-commission-trigger]"),
      popover: document.querySelector("[data-commission-popover]"),
      closeButton: document.querySelector("[data-commission-close]"),
      inline: document.querySelector("[data-commission-inline]")
    });

    const reportContent = document.querySelector("[data-report-content]");
    if (reportContent) {
      this.report = new ReportDemo({
        filters: document.querySelectorAll("[data-report-filter]"),
        content: reportContent,
        empty: document.querySelector("[data-report-empty]"),
        reset: document.querySelector("[data-report-reset]")
      });
    }

    this.carousel = new GalleryCarousel(document.querySelector("[data-carousel]"));

    this.fabController = new FloatingCta({
      fab: document.querySelector("[data-fab]"),
      heroCta: document.querySelector("[data-hero-cta]"),
      finalCta: document.querySelector("[data-final-cta]"),
      isDialogOpen: () => this.inquiry.isOpen()
    });

    this.bindInquiryTriggers();
    this.bindHeaderScroll();
    window.addEventListener("scroll", () => this.fabController.update(), { passive: true });
    window.addEventListener("resize", () => this.fabController.update());
  }

  bindInquiryTriggers() {
    document.querySelectorAll("[data-open-inquiry]").forEach((button) => {
      button.addEventListener("click", () => {
        this.menu.close();
        this.inquiry.open(button.dataset.source || "unknown", button);
        this.fabController.update();
      });
    });
  }

  bindHeaderScroll() {
    const header = document.querySelector("[data-header]");
    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }
}

document.addEventListener("DOMContentLoaded", () => {
  console.log("[NNRealEstateApp] Initializing premium landing page.");
  new NNRealEstateApp();
});
