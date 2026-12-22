// Keep this breakpoint in sync with style.css.
const mobile = window.matchMedia("(max-width: 47.99rem)");
const menu = document.querySelector("#menu");
const nav = document.querySelector("#navigation");

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  nav.hidden = mobile.matches && !open;
}

function syncLayout() {
  menu.hidden = !mobile.matches;
  setMenu(false);
}

syncLayout();
mobile.addEventListener("change", syncLayout);
menu.addEventListener("click", () => setMenu(nav.hidden));

// Return keyboard focus to the toggle after closing with Escape.
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && mobile.matches && !nav.hidden) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener("click", event => {
  if (!event.target.closest("header")) setMenu(false);
});
document.addEventListener("focusin", event => {
  if (!event.target.closest("header")) setMenu(false);
});

// Without JavaScript all six articles remain readable.
const filters = document.querySelector(".filters");
if (filters) {
  const cards = document.querySelectorAll("[data-category]");
  const buttons = filters.querySelectorAll("button");
  filters.hidden = false;
  function filterBy(selected) {
    const choice = selected.textContent.trim();
    let total = 0;
    buttons.forEach(button => button.setAttribute("aria-pressed", String(button === selected)));
    cards.forEach(card => {
      const show = choice === "All" || choice === card.dataset.category ||
        (choice === "In progress" && card.dataset.ongoing === "true");
      card.hidden = !show;
      if (show) total++;
    });
    document.querySelector("#count").textContent = total + (total === 1 ? " project" : " projects");
  }
  buttons.forEach(button => button.addEventListener("click", () => filterBy(button)));
  filterBy(buttons[0]);
}

const form = document.forms.namedItem("contact");
if (form) {
  const status = document.querySelector("#status");
  const send = document.querySelector("#send");
  const fields = Array.from(form.querySelectorAll("[required]"));
  // Only submit on the Netlify site. Local previews never transmit data.
  const live = location.protocol === "https:" && (location.hostname.endsWith(".netlify.app") || !form.hasAttribute("data-netlify"));
  if (!live) {
    document.querySelector("#notice").textContent = "Preview only. All fields are required. Messages stay on this device.";
    send.textContent = "Check details";
  }
  form.noValidate = true;
  form.addEventListener("input", event => {
    event.target.removeAttribute("aria-invalid");
    const error = document.getElementById(event.target.id + "-error");
    if (error) error.textContent = "";
    status.textContent = "";
  });
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (send.disabled) return;
    status.classList.add("error");
    for (const field of fields) {
      field.value = field.value.trim();
      const short = field.value.length < field.minLength;
      if (!field.validity.valid || short) {
        field.setAttribute("aria-invalid", "true");
        const reason = field.validationMessage || "Please enter more characters.";
        document.getElementById(field.id + "-error").textContent = reason;
        status.textContent = "Check " + field.labels[0].textContent.toLowerCase() + ".";
        field.focus();
        return;
      }
    }
    status.classList.remove("error");
    if (!live) {
      status.textContent = "Details are valid. Nothing was sent.";
      return;
    }
    const body = new URLSearchParams(new FormData(form));
    send.disabled = true;
    fields.forEach(field => field.readOnly = true);
    status.textContent = "Sending…";
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch("/", {
        method: "POST", body, signal: controller.signal,
        headers: { "Content-Type": "application/x-www-form-urlencoded" }
      });
      if (!response.ok) throw new Error("Submission failed");
      form.reset();
      status.textContent = "Thank you. Your message was submitted.";
    } catch {
      status.classList.add("error");
      status.textContent = "Submission could not be confirmed. Your text is still here. Please try again later.";
    } finally {
      clearTimeout(timer);
      fields.forEach(field => field.readOnly = false);
      send.disabled = false;
    }
  });
}

// Both lines share a timer. Keep the full text available to screen readers.
const motion = matchMedia("(prefers-reduced-motion: no-preference)");
// Preserve saved preferences after removing the footer checkbox.
let reduced = false;
try { reduced = localStorage.getItem("still") === "true"; } catch {}
function applyMotion() {
  document.documentElement.classList.toggle("still", reduced || !motion.matches);
}
motion.addEventListener("change", applyMotion);
applyMotion();
if (document.querySelector(".hero")) {
  const role = document.querySelector(".role span");
  const nameLine = document.querySelector(".name-line");
  const parts = [nameLine.firstChild, nameLine.querySelector("em"), nameLine.querySelector("b")];
  const title = role.textContent;
  const words = parts.map(part => part.textContent);
  const size = words.join("").length;
  // Only the animated copy is hidden from assistive technology.
  const accessible = document.createElement("span");
  accessible.className = "sr";
  accessible.textContent = title;
  role.setAttribute("aria-hidden", "true");
  role.before(accessible);
  let timer;

  function draw(step) {
    role.textContent = title.slice(0, step);
    let letters = Math.round(size * step / title.length);
    parts.forEach((part, i) => {
      part.textContent = words[i].slice(0, Math.max(0, letters));
      letters -= words[i].length;
    });
  }

  function tick(step, direction) {
    draw(step);
    let delay = direction > 0 ? 65 : 32;
    if (step === title.length) {
      direction = -1;
      delay = 3200;
    } else if (step === 0) {
      direction = 1;
      delay = 300;
    }
    timer = setTimeout(() => tick(step + direction, direction), delay);
  }

  function update() {
    clearTimeout(timer);
    const running = motion.matches && !reduced && !document.hidden;
    for (const line of [role, nameLine]) line.classList.toggle("typing", running);
    if (running) tick(1, 1);
    else draw(title.length);
  }
  motion.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);
  update();
}

// Preserve native summary keyboard controls and allow selecting text.
document.querySelectorAll(".projects article").forEach(card => {
  const details = card.querySelector("details");
  card.addEventListener("click", event => {
    if (event.target.closest("details, a, button") || window.getSelection().toString()) return;
    details.open = !details.open;
  });
});

// Account for header wrapping and keep the current section marked as the page scrolls.
const subnav = document.querySelector(".subnav");
if (subnav) {
  const header = document.querySelector("header");
  const items = Array.from(subnav.querySelectorAll("a"));
  const sections = items.map(link => document.getElementById(link.hash.slice(1)));
  let offset, queued = false;
  function markSection() {
    queued = false;
    let active = 0;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= offset + 12) active = index;
    });
    items.forEach((link, i) => {
      if (active === i) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  function measure() {
    const height = header.offsetHeight;
    offset = height + subnav.offsetHeight;
    subnav.style.setProperty("--bar", height + "px");
    document.documentElement.style.scrollPaddingTop = (offset + 8) + "px";
    markSection();
  }
  const resize = new ResizeObserver(measure);
  resize.observe(header);
  resize.observe(subnav);
  resize.observe(document.querySelector("main"));
  measure();
  window.addEventListener("scroll", () => {
    if (!queued) requestAnimationFrame(markSection);
    queued = true;
  }, { passive:true });

  // Restore hidden cards before following a project link, even for the same hash.
  function reveal(id) {
    const card = document.getElementById(id);
    if (card?.matches("article[hidden]")) {
      filters.querySelector("button").click();
      requestAnimationFrame(() => card.scrollIntoView());
    }
  }
  window.addEventListener("hashchange", () => reveal(location.hash.slice(1)));
}

// Keep the HTML fallback for visitors without JavaScript.
document.getElementById("year").textContent = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata", year: "numeric"
}).format(new Date());
