// Light / dark theme toggle
const themeToggle = document.getElementById("themeToggle");
const themeIcon = themeToggle.querySelector(".theme-icon");
const themeLabel = themeToggle.querySelector(".theme-label");
const root = document.documentElement;

function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  const darkMode = theme === "dark";
  themeIcon.textContent = darkMode ? "☀" : "☾";
  themeLabel.textContent = darkMode ? "Light mode" : "Dark mode";
  themeToggle.setAttribute("aria-label", darkMode ? "Switch to light mode" : "Switch to dark mode");
  themeToggle.setAttribute("title", darkMode ? "Switch to light mode" : "Switch to dark mode");
}

let savedTheme = null;
try {
  savedTheme = localStorage.getItem("kidus-portfolio-theme");
} catch (error) {
  // The toggle still works for this visit if browser storage is unavailable.
}
const initialTheme = savedTheme === "dark" || savedTheme === "light"
  ? savedTheme
  : (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
applyTheme(initialTheme);

themeToggle.addEventListener("click", () => {
  const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
  try {
    localStorage.setItem("kidus-portfolio-theme", nextTheme);
  } catch (error) {
    // Theme switching remains available even if storage is blocked.
  }
});

// Mobile navigation
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

function closeMenu() {
  navLinks.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation");
}
menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});
navLinks.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeMenu();
});

// Highlight the section currently in view
const sectionLinks = [...navLinks.querySelectorAll("a")];
const pageSections = sectionLinks
  .map(link => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

function updateActiveLink() {
  let current = "";
  const marker = window.scrollY + 150;
  pageSections.forEach(section => {
    if (section.offsetTop <= marker) current = section.id;
  });
  sectionLinks.forEach(link => {
    const active = link.getAttribute("href") === `#${current}`;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

// Back-to-top control
const toTop = document.getElementById("toTop");
function onScroll() {
  updateActiveLink();
  toTop.classList.toggle("show", window.scrollY > 550);
}
window.addEventListener("scroll", onScroll, { passive: true });
toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
onScroll();

// Current year
document.getElementById("year").textContent = new Date().getFullYear();

// CONTACT SETUP
const portfolioEmail = "birhanukidus78@gmail.com";
const emailLink = document.getElementById("emailLink");
emailLink.href = `mailto:${portfolioEmail}`;
emailLink.textContent = portfolioEmail;

// Copy-email button (works even when the device has no email app)
const copyEmail = document.getElementById("copyEmail");
copyEmail.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(portfolioEmail);
    copyEmail.textContent = "Copied ✓";
  } catch (error) {
    window.prompt("Copy my email address:", portfolioEmail);
  }
  setTimeout(() => { copyEmail.textContent = "Copy email"; }, 2000);
});

// The form sends through FormSubmit (free, no server needed).
// ONE-TIME SETUP: after you publish, send one test message. FormSubmit emails
// birhanukidus78@gmail.com an activation link - click it, and every message
// after that lands in your inbox. (Check spam if you don't see it.)
const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const formSubmit = document.getElementById("formSubmit");

function gmailComposeUrl(name, senderEmail, message) {
  const params = new URLSearchParams({
    view: "cm", fs: "1", to: portfolioEmail,
    su: `Portfolio message from ${name}`,
    body: `Name: ${name}\nEmail: ${senderEmail}\n\n${message}`
  });
  return `https://mail.google.com/mail/?${params.toString()}`;
}

contactForm.addEventListener("submit", async event => {
  event.preventDefault();
  const name = document.getElementById("senderName").value.trim();
  const senderEmail = document.getElementById("senderEmail").value.trim();
  const message = document.getElementById("senderMessage").value.trim();

  if (!name || !senderEmail || !message) {
    formStatus.textContent = "Please complete all fields before sending.";
    return;
  }
  if (document.getElementById("hp").value) return; // spam trap

  formSubmit.disabled = true;
  formStatus.textContent = "Sending...";
  try {
    const response = await fetch(`https://formsubmit.co/ajax/${portfolioEmail}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        name, email: senderEmail, message,
        _subject: `Portfolio message from ${name}`,
        _replyto: senderEmail,
        _captcha: "false",
        _template: "table"
      })
    });
    const result = await response.json();
    if (!response.ok || String(result.success) !== "true") throw new Error(result.message || "Send failed");
    formStatus.textContent = "Thank you! Your message has been sent.";
    contactForm.reset();
  } catch (error) {
    // Fallback: open Gmail compose (no mail app needed) with the message filled in.
    formStatus.innerHTML = "";
    formStatus.append("Couldn't send automatically. ");
    const fallback = document.createElement("a");
    fallback.href = gmailComposeUrl(name, senderEmail, message);
    fallback.target = "_blank";
    fallback.rel = "noopener noreferrer";
    fallback.textContent = "Click here to send it with Gmail";
    fallback.style.textDecoration = "underline";
    formStatus.append(fallback, ` or email ${portfolioEmail} directly.`);
  } finally {
    formSubmit.disabled = false;
  }
});

// Click the profile portrait to open the profile details dialog.
const profileTrigger = document.getElementById("profileTrigger");
const profileDialog = document.getElementById("profileDialog");
const profileClose = document.getElementById("profileClose");

profileTrigger.addEventListener("click", () => {
  if (typeof profileDialog.showModal === "function") profileDialog.showModal();
});
profileClose.addEventListener("click", () => profileDialog.close());
profileDialog.addEventListener("click", event => {
  if (event.target === profileDialog) profileDialog.close();
});

// Social icons without a real URL yet (LinkedIn) should do nothing.
document.querySelectorAll('.social-icon[data-placeholder]').forEach(link => {
  link.setAttribute("aria-disabled", "true");
  link.addEventListener("click", event => event.preventDefault());
});
