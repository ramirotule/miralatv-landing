const header = document.querySelector(".header");
const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
const form = document.querySelector(".signup");
const year = document.querySelector("[data-year]");

if (year) year.textContent = String(new Date().getFullYear());

const onScroll = () => {
  header?.classList.toggle("is-stuck", window.scrollY > 12);
};

onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

const setMenu = (open) => {
  menuToggle?.setAttribute("aria-expanded", String(open));
  nav?.classList.toggle("is-open", open);
  document.body.classList.toggle("menu-open", open);
};

menuToggle?.addEventListener("click", () => {
  setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
});

nav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenu(false);
});

document.querySelectorAll(".faq-item").forEach((item) => {
  const button = item.querySelector(".faq-q");
  const panel = item.querySelector(".faq-a");
  if (!button || !panel) return;

  button.addEventListener("click", () => {
    const open = item.classList.contains("is-open");
    document.querySelectorAll(".faq-item.is-open").forEach((other) => {
      other.classList.remove("is-open");
      other.querySelector(".faq-q")?.setAttribute("aria-expanded", "false");
      const otherPanel = other.querySelector(".faq-a");
      if (otherPanel) otherPanel.hidden = true;
    });
    if (!open) {
      item.classList.add("is-open");
      button.setAttribute("aria-expanded", "true");
      panel.hidden = false;
    }
  });
});

form?.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const name = String(data.get("nombre") || "").trim();
  const phone = String(data.get("whatsapp") || "").trim();
  const interests = data.getAll("interesa");
  const error = form.querySelector(".form-error");
  const success = form.querySelector(".form-success");

  const phoneOk = /^[0-9+\s()-]{8,20}$/.test(phone);
  if (name.length < 2 || !phoneOk || interests.length === 0) {
    if (error) {
      error.hidden = false;
      error.textContent =
        interests.length === 0
          ? "Elegí al menos un tipo de contenido."
          : "Revisá tu nombre y un WhatsApp válido.";
    }
    if (success) success.hidden = true;
    return;
  }

  if (error) error.hidden = true;
  if (success) {
    success.hidden = false;
    success.textContent = `Listo, ${name.split(" ")[0]}. Te escribimos a ese WhatsApp para entrar a miralaTV.`;
  }
  form.querySelector(".signup-fields")?.setAttribute("hidden", "");
  form.querySelector(".signup-submit")?.setAttribute("hidden", "");
});
