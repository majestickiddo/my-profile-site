// ============================================================================
// Theme Toggle
// ============================================================================

const themeToggle = document.getElementById('themeToggle');
const sunIcon = document.getElementById('sunIcon');
const moonIcon = document.getElementById('moonIcon');
const html = document.documentElement;

function initTheme() {
  const savedTheme = localStorage.getItem('theme') || 'light';
  html.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);
}

function updateThemeIcon(theme) {
  if (theme === 'dark') {
    sunIcon.classList.add('hidden');
    moonIcon.classList.remove('hidden');
  } else {
    sunIcon.classList.remove('hidden');
    moonIcon.classList.add('hidden');
  }
}

function toggleTheme() {
  const currentTheme = html.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

  html.setAttribute('data-theme', newTheme);
  localStorage.setItem('theme', newTheme);
  updateThemeIcon(newTheme);
}

themeToggle.addEventListener('click', toggleTheme);

// ============================================================================
// Smooth Scroll Navigation
// ============================================================================

const navLinks = document.querySelectorAll('a[href^="#"]');
const navbar = document.getElementById('navbar');

navLinks.forEach((link) => {
  link.addEventListener('click', (e) => {
    // Ignore theme toggle button
    if (link.id === 'themeToggle') return;

    e.preventDefault();

    const targetId = link.getAttribute('href').substring(1);
    const targetElement = document.getElementById(targetId);

    if (targetElement) {
      const navHeight = navbar.offsetHeight;
      const targetPosition = targetElement.offsetTop - navHeight;

      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth',
      });

      // Close mobile menu if open
      const mobileMenu = document.getElementById('mobileMenu');
      if (mobileMenu && !mobileMenu.classList.contains('hidden')) {
        mobileMenu.classList.add('hidden');
        updateHamburger(false);
      }
    }
  });
});

// ============================================================================
// Mobile Hamburger Menu
// ============================================================================

const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

function updateHamburger(isOpen) {
  hamburger.setAttribute('aria-expanded', isOpen);
}

hamburger.addEventListener('click', () => {
  const isHidden = mobileMenu.classList.contains('hidden');
  if (isHidden) {
    mobileMenu.classList.remove('hidden');
    updateHamburger(true);
  } else {
    mobileMenu.classList.add('hidden');
    updateHamburger(false);
  }
});

// Close menu on outside click
document.addEventListener('click', (e) => {
  if (!hamburger.contains(e.target) && !mobileMenu.contains(e.target)) {
    if (!mobileMenu.classList.contains('hidden')) {
      mobileMenu.classList.add('hidden');
      updateHamburger(false);
    }
  }
});

// ============================================================================
// Navbar Scroll Effect
// ============================================================================

window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;

  if (scrollY > 60) {
    navbar.classList.add('navbar-scrolled');
  } else {
    navbar.classList.remove('navbar-scrolled');
  }

  // Back to top button
  const backToTop = document.getElementById('backToTop');
  if (scrollY > 400) {
    backToTop.classList.add('visible');
  } else {
    backToTop.classList.remove('visible');
  }

  // Update active nav link
  updateActiveNavLink(scrollY);
});

// ============================================================================
// Active Nav Link Highlighting
// ============================================================================

function updateActiveNavLink(scrollY) {
  const sections = document.querySelectorAll('main > section');
  const navLinks = document.querySelectorAll('.nav-link');

  let current = '';

  sections.forEach((section) => {
    const sectionTop = section.offsetTop - document.getElementById('navbar').offsetHeight - 100;
    if (scrollY >= sectionTop) {
      current = section.getAttribute('id');
    }
  });

  navLinks.forEach((link) => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${current}`) {
      link.classList.add('active');
    }
  });
}

// ============================================================================
// Intersection Observer - Entrance Animations
// ============================================================================

const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -100px 0px',
};

const fadeInUpElements = document.querySelectorAll('.fade-in-up');

const fadeInUpObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, observerOptions);

fadeInUpElements.forEach((el) => fadeInUpObserver.observe(el));

// ============================================================================
// Intersection Observer - Skill Bars Animation
// ============================================================================

const skillBarObserverOptions = {
  threshold: 0.2,
};

const skillBars = document.querySelectorAll('.skill-fill');

const skillBarObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      const width = entry.target.getAttribute('data-width');
      entry.target.style.width = width + '%';
      skillBarObserver.unobserve(entry.target);
    }
  });
}, skillBarObserverOptions);

skillBars.forEach((bar) => skillBarObserver.observe(bar));

// ============================================================================
// Intersection Observer - Counter Animation
// ============================================================================

const counterObserverOptions = {
  threshold: 0.5,
};

const counters = document.querySelectorAll('.counter');

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting && !entry.target.dataset.counted) {
      entry.target.dataset.counted = 'true';
      const target = parseInt(entry.target.getAttribute('data-target'));
      animateCounter(entry.target, target);
      counterObserver.unobserve(entry.target);
    }
  });
}, counterObserverOptions);

counters.forEach((counter) => counterObserver.observe(counter));

function animateCounter(element, target) {
  let current = 0;
  const duration = 1500;
  const start = Date.now();

  function update() {
    const elapsed = Date.now() - start;
    const progress = Math.min(elapsed / duration, 1);

    current = Math.floor(easeOutQuart(progress) * target);
    element.textContent = current;

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

function easeOutQuart(t) {
  return 1 - Math.pow(1 - t, 4);
}

// ============================================================================
// Rotating Role Text
// ============================================================================

const roles = ['AI Consultant', 'Data Scientist', 'Front Deployed Engineer'];
let currentRoleIndex = 0;
const roleSpan = document.querySelector('.role-span');

function rotateRole() {
  currentRoleIndex = (currentRoleIndex + 1) % roles.length;
  roleSpan.style.opacity = '0';

  setTimeout(() => {
    roleSpan.textContent = roles[currentRoleIndex];
    roleSpan.style.opacity = '1';
  }, 300);
}

// Update every 4 seconds (2.5s display + 0.5s transition)
setInterval(rotateRole, 4000);

// ============================================================================
// Back to Top Button
// ============================================================================

const backToTop = document.getElementById('backToTop');

backToTop.addEventListener('click', () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth',
  });
});

// ============================================================================
// Contact Form
// ============================================================================

const contactForm = document.getElementById('contactForm');
const toast = document.getElementById('toast');

contactForm.addEventListener('submit', (e) => {
  e.preventDefault();

  // Show toast
  toast.textContent = '✓ Message sent successfully!';
  toast.classList.add('show');

  // Reset form
  contactForm.reset();

  // Hide toast after 3 seconds
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
});

// ============================================================================
// Initialize
// ============================================================================

initTheme();

// Add transition class to role span
const style = document.createElement('style');
style.textContent = `
  .role-span {
    transition: opacity 0.3s ease;
  }
`;
document.head.appendChild(style);
