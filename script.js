const body = document.body;
const siteNav = document.querySelector(".site-nav");
const navToggle = document.querySelector(".nav-toggle");
const navMenu = document.querySelector(".nav-menu");
const navLinks = document.querySelectorAll('.site-nav a[href^="#"], .site-footer a[href^="#"]');
const revealItems = document.querySelectorAll(".reveal");
const form = document.querySelector(".contact-form");
const feedback = document.querySelector(".form-feedback");
const nameField = document.querySelector("#name");
const phoneField = document.querySelector("#phone");
const serviceField = document.querySelector("#service");
const messageField = document.querySelector("#message");

const closeMenu = () => {
  navMenu?.classList.remove("is-open");
  navToggle?.setAttribute("aria-expanded", "false");
  navToggle?.setAttribute("aria-label", "Open menu");
  body.classList.remove("menu-open");
};

const setMenuState = (isOpen) => {
  navMenu?.classList.toggle("is-open", isOpen);
  navToggle?.setAttribute("aria-expanded", String(isOpen));
  navToggle?.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  body.classList.toggle("menu-open", isOpen);
};

if (navToggle && navMenu) {
  navToggle.addEventListener("click", (event) => {
    event.stopPropagation();
    const isOpen = !navMenu.classList.contains("is-open");
    setMenuState(isOpen);
  });

  navMenu.addEventListener("click", (event) => {
    event.stopPropagation();
  });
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

document.addEventListener("click", (event) => {
  if (!navMenu || !navToggle || !siteNav || !navMenu.classList.contains("is-open")) {
    return;
  }

  const clickedInsideNav = event.target instanceof Node && siteNav.contains(event.target);

  if (!clickedInsideNav) {
    closeMenu();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeMenu();
  }
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 780) {
    closeMenu();
  }
});

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18, rootMargin: "0px 0px -40px 0px" }
  );

  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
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
