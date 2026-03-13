const body = document.body;
const navDropdown = document.querySelector(".nav-dropdown");
const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelectorAll('.site-nav a[href^="#"], .site-footer a[href^="#"], .mobile-quickbar a[href^="#"]');
const revealSections = Array.from(document.querySelectorAll("main > section"));
const form = document.querySelector(".contact-form");
const feedback = document.querySelector(".form-feedback");
const nameField = document.querySelector("#name");
const phoneField = document.querySelector("#phone");
const serviceField = document.querySelector("#service");
const messageField = document.querySelector("#message");
const sectionRevealItems = new Map(
  revealSections.map((section) => [section, Array.from(section.querySelectorAll(".reveal"))])
);

const closeMenu = () => {
  navDropdown?.removeAttribute("open");
  navToggle?.setAttribute("aria-expanded", "false");
  navToggle?.setAttribute("aria-label", "Open menu");
  body.classList.remove("menu-open");
};

const setMenuState = (isOpen) => {
  navToggle?.setAttribute("aria-expanded", String(isOpen));
  navToggle?.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  body.classList.toggle("menu-open", isOpen && window.innerWidth <= 780);
};

if (navDropdown && navToggle) {
  navDropdown.addEventListener("toggle", () => {
    setMenuState(navDropdown.open);
  });

  setMenuState(navDropdown.open);
}

navLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetId = link.getAttribute("href");
    const target = targetId ? document.querySelector(targetId) : null;

    if (!target) {
      return;
    }

    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    closeMenu();
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeMenu();
  }
});

window.addEventListener("resize", () => {
  if (!navDropdown) {
    return;
  }

  setMenuState(navDropdown.open);
});

const showSection = (section, staggerChildren = true) => {
  if (!section || section.classList.contains("is-visible")) {
    return;
  }

  section.classList.add("is-visible");

  const items = sectionRevealItems.get(section) || [];
  items.forEach((item, index) => {
    item.style.transitionDelay = `${staggerChildren ? Math.min(index * 80, 360) : 0}ms`;
    item.classList.add("is-visible");
  });
};

if ("IntersectionObserver" in window) {
  revealSections.forEach((section) => section.classList.add("section-reveal"));

  const [firstSection, ...remainingSections] = revealSections;
  showSection(firstSection, false);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          showSection(entry.target, true);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.22, rootMargin: "0px 0px -10% 0px" }
  );

  remainingSections.forEach((section) => observer.observe(section));
} else {
  revealSections.forEach((section) => {
    section.classList.add("section-reveal");
    showSection(section, false);
  });
}

if (form && feedback) {
  const fields = Array.from(form.querySelectorAll("input, textarea"));

  const clearErrors = () => {
    feedback.textContent = "";
    feedback.classList.remove("is-error", "is-success");
    fields.forEach((field) => field.classList.remove("field-error"));
  };

  const setError = (message, field) => {
    feedback.textContent = message;
    feedback.classList.remove("is-success");
    feedback.classList.add("is-error");
    field.classList.add("field-error");
    field.focus();
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearErrors();

    const formData = new FormData(form);
    const name = String(formData.get("name") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const service = String(formData.get("service") || "").trim();
    const message = String(formData.get("message") || "").trim();
    const phoneDigits = phone.replace(/\D/g, "");

    if (name.length < 2) {
      setError("Please enter your name.", nameField);
      return;
    }

    if (phoneDigits.length < 10) {
      setError("Please enter a valid phone number.", phoneField);
      return;
    }

    if (service.length < 3) {
      setError("Please tell us which service you need.", serviceField);
      return;
    }

    if (message.length < 10) {
      setError("Please add a short message about the plumbing issue.", messageField);
      return;
    }

    feedback.textContent =
      "Thanks. Your request has been captured locally. Please call 066 159 0270 for immediate assistance.";
    feedback.classList.remove("is-error");
    feedback.classList.add("is-success");
    form.reset();
  });
}
