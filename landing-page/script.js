// DocuSign Tracker Landing Page - Interactive Scripts

document.addEventListener('DOMContentLoaded', () => {
  // Mobile menu toggle
  const navToggle = document.querySelector('.nav-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      mobileMenu.classList.toggle('active');
      navToggle.classList.toggle('active');
    });

    // Close mobile menu when clicking a link
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('active');
        navToggle.classList.remove('active');
      });
    });
  }

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        const navHeight = document.querySelector('.nav').offsetHeight;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight - 20;
        
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  // Navbar background on scroll
  const nav = document.querySelector('.nav');
  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 50) {
      nav.style.background = 'rgba(5, 6, 8, 0.95)';
    } else {
      nav.style.background = 'rgba(5, 6, 8, 0.8)';
    }

    lastScroll = currentScroll;
  });

  // Intersection Observer for animations
  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  // Observe feature cards and steps for animation
  document.querySelectorAll('.feature-card, .step, .install-step').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'all 0.6s ease';
    observer.observe(el);
  });

  // Add visible class styles
  const style = document.createElement('style');
  style.textContent = `
    .feature-card.visible,
    .step.visible,
    .install-step.visible {
      opacity: 1 !important;
      transform: translateY(0) !important;
    }
  `;
  document.head.appendChild(style);

  // Staggered animation delay for grid items
  document.querySelectorAll('.features-grid .feature-card').forEach((card, index) => {
    card.style.transitionDelay = `${index * 0.1}s`;
  });

  document.querySelectorAll('.steps .step').forEach((step, index) => {
    step.style.transitionDelay = `${index * 0.15}s`;
  });

  document.querySelectorAll('.install-steps .install-step').forEach((step, index) => {
    step.style.transitionDelay = `${index * 0.1}s`;
  });

  // Typing effect for hero subtitle (optional enhancement)
  const heroSubtitle = document.querySelector('.hero-subtitle');
  if (heroSubtitle) {
    heroSubtitle.style.opacity = '0';
    setTimeout(() => {
      heroSubtitle.style.transition = 'opacity 0.8s ease';
      heroSubtitle.style.opacity = '1';
    }, 500);
  }

  // Add hover effect to mockup cards
  const mockupCards = document.querySelectorAll('.mockup-card');
  mockupCards.forEach((card, index) => {
    card.style.animation = `fadeInUp 0.5s ease ${0.2 + index * 0.1}s forwards`;
    card.style.opacity = '0';
  });

  // Add animation keyframes
  const keyframes = document.createElement('style');
  keyframes.textContent = `
    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
  `;
  document.head.appendChild(keyframes);

  // Console Easter egg
  console.log('%c🔒 DocuSign Tracker', 'font-size: 24px; font-weight: bold; color: #3b82f6;');
  console.log('%cTrack your documents with ease!', 'font-size: 14px; color: #8b95a5;');
  console.log('%chttps://github.com/draphael123/docusign-helper', 'font-size: 12px; color: #5c6575;');
});

