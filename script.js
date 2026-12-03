const root = document.documentElement;
const themeToggle = document.querySelector('.theme-toggle');
const themeIcon = document.querySelector('.theme-icon');
const savedTheme = localStorage.getItem('theme');

if (savedTheme) {
    root.dataset.theme = savedTheme;
}

function updateThemeButton() {
    const dark = root.dataset.theme === 'dark';
    themeToggle.setAttribute('aria-pressed', String(!dark));
    themeToggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    themeIcon.textContent = dark ? '☀' : '☾';
}
updateThemeButton();

themeToggle.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', root.dataset.theme);
    updateThemeButton();
});

const header = document.querySelector('.site-header');
window.addEventListener('scroll', () => header.classList.toggle('scrolled', window.scrollY > 20), { passive: true });

const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
menuToggle.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!open));
    menuToggle.setAttribute('aria-label', open ? 'Open menu' : 'Close menu');
    navLinks.classList.toggle('open', !open);
});
navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
}));

const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(element => observer.observe(element));

const terminal = document.querySelector('[data-terminal]');
const terminalOutput = terminal.querySelector('.terminal-output');
const terminalInput = terminal.querySelector('input');

terminalInput.addEventListener('keydown', event => {
    if (event.key !== 'Enter') return;
    const command = terminalInput.value.trim().toLowerCase();
    terminalInput.value = '';
    let response = 'command not found — try: about, skills, journey, contact';
    if (command === 'about') response = 'Nabeel Farooq — a curious, self-driven, self-taught developer.';
    if (command === 'skills') response = 'HTML · CSS · JavaScript · Bootstrap · jQuery · Python';
    if (command === 'journey') response = 'Front-end foundations → framework tools → back-end & design.';
    if (command === 'contact') {
        response = 'Opening contact section...';
        document.querySelector('#contact').scrollIntoView({ behavior: 'smooth' });
    }
    const line = document.createElement('p');
    line.innerHTML = `<span class="prompt">$ ${escapeHtml(command)}</span>`;
    const result = document.createElement('p');
    result.textContent = response;
    terminalOutput.append(line, result);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
});

function escapeHtml(value) {
    const span = document.createElement('span');
    span.textContent = value;
    return span.innerHTML;
}

const dot = document.querySelector('.cursor-dot');
const ring = document.querySelector('.cursor-ring');
let ringX = 0;
let ringY = 0;
let mouseX = 0;
let mouseY = 0;

window.addEventListener('mousemove', event => {
    mouseX = event.clientX;
    mouseY = event.clientY;
    dot.style.left = `${mouseX}px`;
    dot.style.top = `${mouseY}px`;
});

function animateCursor() {
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    ring.style.left = `${ringX}px`;
    ring.style.top = `${ringY}px`;
    requestAnimationFrame(animateCursor);
}
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) animateCursor();

const contactForm = document.querySelector('.contact-form');
contactForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
    }
    const status = contactForm.querySelector('.form-status');
    const submitButton = contactForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    submitButton.textContent = 'Sending...';

    try {
        const formData = new FormData(contactForm);
        const response = await fetch('/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams(formData).toString()
        });
        if (!response.ok) throw new Error('Submission failed');
        status.textContent = 'Inquiry sent successfully. I’ll be in touch soon.';
        contactForm.reset();
    } catch (error) {
        status.textContent = 'This form needs Netlify deployment to send messages. You can also email me directly.';
    } finally {
        submitButton.disabled = false;
        submitButton.innerHTML = 'Send inquiry <span>↗</span>';
    }
});

document.getElementById('year').textContent = new Date().getFullYear();

document.addEventListener("DOMContentLoaded", function () {
  function trackButtonClick(elementId, eventName, label) {
    const el = document.getElementById(elementId);
    if (!el) return;

    el.addEventListener("click", function () {
      const payload = {
        button_label: label,
        page_path: window.location.pathname
      };

      if (typeof gtag === "function") {
        gtag("event", eventName, payload);
      }

      if (window.posthog && typeof window.posthog.capture === "function") {
        posthog.capture(eventName, payload);
      }
    });
  }

  trackButtonClick("hire-me-btn", "hire_me_click", "Hire me");
  trackButtonClick("explore-work-btn", "explore_work_click", "Explore my work");
});