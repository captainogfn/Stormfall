// STORMFALL WEBSITE

// Mobile navigation
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".nav-links");

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    navigation.classList.toggle("active");
    menuButton.classList.toggle("active");
  });
}

// Close mobile menu after selecting a link
document.querySelectorAll(".nav-links a").forEach(link => {
  link.addEventListener("click", () => {
    navigation?.classList.remove("active");
    menuButton?.classList.remove("active");
  });
});

// Smooth scrolling
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener("click", event => {
    const target = document.querySelector(link.getAttribute("href"));

    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth" });
    }
  });
});

// Reveal elements when scrolling
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll(
  ".feature-card, .roadmap-item, .platform-card, .faq-item"
).forEach(element => {
  element.classList.add("reveal");
  revealObserver.observe(element);
});

// Waitlist form
const waitlistForm = document.querySelector("#waitlist-form");

if (waitlistForm) {
  waitlistForm.addEventListener("submit", event => {
    event.preventDefault();

    alert("Thanks for your interest in Stormfall! The waitlist is not connected yet.");
    waitlistForm.reset();
  });
}

console.log("Stormfall website loaded!");
