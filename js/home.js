/* ============================================================
   OMRAH & HAJJ TRAVEL AGENCY - Home Page JavaScript
   Home-specific: Parallax, Swiper, Calligraphy, Countdown
   ============================================================ */

'use strict';

const HomePage = (() => {
  /* --------------------------------------------------------
     1. HERO PARALLAX
     Background moves slower than content on scroll
     -------------------------------------------------------- */
  const initHeroParallax = () => {
    const heroSection = document.querySelector('.hero');
    const heroBg = document.querySelector('.hero__bg');
    const heroContent = document.querySelector('.hero__content');

    if (!heroSection || !heroBg) return;

    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;

      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        const heroHeight = heroSection.offsetHeight;

        if (scrollY <= heroHeight) {
          // Background moves at 0.3x speed
          const bgOffset = scrollY * 0.3;
          heroBg.style.transform = `translateY(${bgOffset}px) scale(1.1)`;

          // Content fades and moves slightly
          if (heroContent) {
            const contentOpacity = 1 - (scrollY / (heroHeight * 0.7));
            const contentOffset = scrollY * 0.15;
            heroContent.style.opacity = Math.max(0, contentOpacity);
            heroContent.style.transform = `translateY(${contentOffset}px)`;
          }
        }

        ticking = false;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
  };

  /* --------------------------------------------------------
     2. STATS COUNTER
     Trigger counter animation when stats section enters viewport
     -------------------------------------------------------- */
  const initStatsCounter = () => {
    const statsSection = document.querySelector('.stats');
    if (!statsSection) return;

    const counters = statsSection.querySelectorAll('.counter, [data-counter]');
    if (counters.length === 0) return;

    let hasAnimated = false;

    const animateCounter = (el) => {
      const target = parseInt(
        el.getAttribute('data-target') || el.getAttribute('data-counter'),
        10
      );
      if (isNaN(target)) return;

      const suffix = el.getAttribute('data-suffix') || '';
      const prefix = el.getAttribute('data-prefix') || '';
      const valueEl = el.querySelector('.counter-value') || el;
      const duration = 2000;
      const startTime = performance.now();

      const update = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(target * easedProgress);

        valueEl.textContent = prefix + current.toLocaleString() + suffix;

        if (progress < 1) {
          requestAnimationFrame(update);
        } else {
          valueEl.textContent = prefix + target.toLocaleString() + suffix;
        }
      };

      requestAnimationFrame(update);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated) {
            hasAnimated = true;
            counters.forEach((counter, index) => {
              setTimeout(() => animateCounter(counter), index * 150);
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );

    observer.observe(statsSection);
  };

  /* --------------------------------------------------------
     3. TESTIMONIALS CAROUSEL
     Initialize Swiper.js if available; otherwise custom carousel
     -------------------------------------------------------- */
  const initTestimonialsCarousel = () => {
    const carouselSection = document.querySelector('.testimonials');
    if (!carouselSection) return;

    // Try Swiper.js first
    if (typeof Swiper !== 'undefined') {
      initSwiperCarousel(carouselSection);
    } else {
      initCustomCarousel(carouselSection);
    }
  };

  /* --- Swiper.js initialization --- */
  const initSwiperCarousel = (section) => {
    const swiperContainer = section.querySelector('.swiper');
    if (!swiperContainer) {
      // If no .swiper container, try creating custom carousel
      initCustomCarousel(section);
      return;
    }

    new Swiper(swiperContainer, {
      autoplay: {
        delay: 5000,
        disableOnInteraction: false
      },
      pagination: {
        el: '.swiper-pagination',
        clickable: true
      },
      loop: true,
      effect: 'slide',
      slidesPerView: 1,
      spaceBetween: 30,
      breakpoints: {
        768: { slidesPerView: 2 },
        1024: { slidesPerView: 3 }
      }
    });
  };

  /* --- Custom carousel (no Swiper) --- */
  const initCustomCarousel = (section) => {
    const track = section.querySelector('.testimonials__track');
    const cards = section.querySelectorAll('.testimonial-card');
    const pagination = section.querySelector('.testimonials__pagination');
    const prevBtn = section.querySelector('.testimonials__nav-btn--prev');
    const nextBtn = section.querySelector('.testimonials__nav-btn--next');

    if (!track || cards.length === 0) return;

    let currentIndex = 0;
    let autoplayTimer;
    const totalSlides = cards.length;

    // Create pagination bullets
    const createBullets = () => {
      if (!pagination) return;
      pagination.innerHTML = '';

      for (let i = 0; i < totalSlides; i++) {
        const bullet = document.createElement('button');
        bullet.classList.add('testimonials__bullet');
        if (i === 0) bullet.classList.add('testimonials__bullet--active');
        bullet.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
        bullet.addEventListener('click', () => goToSlide(i));
        pagination.appendChild(bullet);
      }
    };

    const updateBullets = () => {
      if (!pagination) return;
      const bullets = pagination.querySelectorAll('.testimonials__bullet');
      bullets.forEach((bullet, i) => {
        bullet.classList.toggle('testimonials__bullet--active', i === currentIndex);
      });
    };

    const goToSlide = (index) => {
      currentIndex = ((index % totalSlides) + totalSlides) % totalSlides;

      const cardWidth = cards[0].offsetWidth;
      const gap = parseInt(getComputedStyle(track).gap) || 24;
      const offset = currentIndex * (cardWidth + gap);

      track.style.transform = `translateX(-${offset}px)`;
      updateBullets();
    };

    const nextSlide = () => goToSlide(currentIndex + 1);
    const prevSlide = () => goToSlide(currentIndex - 1);

    // Autoplay
    const startAutoplay = () => {
      stopAutoplay();
      autoplayTimer = setInterval(nextSlide, 5000);
    };

    const stopAutoplay = () => {
      if (autoplayTimer) {
        clearInterval(autoplayTimer);
        autoplayTimer = null;
      }
    };

    // Event listeners
    if (prevBtn) prevBtn.addEventListener('click', () => { prevSlide(); startAutoplay(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { nextSlide(); startAutoplay(); });

    // Pause on hover
    section.addEventListener('mouseenter', stopAutoplay);
    section.addEventListener('mouseleave', startAutoplay);

    // Touch support
    let touchStartX = 0;
    let touchEndX = 0;

    track.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
      stopAutoplay();
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 50) {
        diff > 0 ? nextSlide() : prevSlide();
      }
      startAutoplay();
    }, { passive: true });

    // Init
    createBullets();
    startAutoplay();

    // Handle resize
    const handleResize = () => {
      goToSlide(currentIndex);
    };
    window.addEventListener('resize', handleResize, { passive: true });
  };

  /* --------------------------------------------------------
     4. FLOATING PARTICLES
     Generate particles in hero section (additional to animations.js)
     -------------------------------------------------------- */
  const initFloatingParticles = () => {
    const heroSection = document.querySelector('.hero');
    if (!heroSection) return;

    const particlesContainer = heroSection.querySelector('.hero__particles');
    if (!particlesContainer) return;

    // Check if particles already created by animations.js
    if (particlesContainer.querySelector('.hero__particle--dynamic')) return;

    const particleCount = 25;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement('div');
      particle.classList.add('hero__particle');

      const size = Math.random() * 4 + 2;
      const left = Math.random() * 100;
      const animDuration = Math.random() * 8 + 6;
      const animDelay = Math.random() * 5;

      particle.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        left: ${left}%;
        animation-duration: ${animDuration}s;
        animation-delay: ${animDelay}s;
      `;

      fragment.appendChild(particle);
    }

    particlesContainer.appendChild(fragment);
  };

  /* --------------------------------------------------------
     5. ARABIC CALLIGRAPHY ANIMATION
     SVG path draw-on using stroke-dasharray/dashoffset
     -------------------------------------------------------- */
  const initCalligraphyAnimation = () => {
    const arabicSvg = document.querySelector('.hero__arabic svg, [data-calligraphy] svg');
    if (!arabicSvg) return;

    const paths = arabicSvg.querySelectorAll('path, line, polyline, polygon');

    if (paths.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animatePaths(paths);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );

    observer.observe(arabicSvg);

    // If hero is already visible, animate immediately
    const rect = arabicSvg.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      animatePaths(paths);
    }
  };

  const animatePaths = (paths) => {
    paths.forEach((path, index) => {
      let length;
      try {
        length = path.getTotalLength();
      } catch {
        // Fallback for elements without getTotalLength
        length = 200;
      }

      // Set initial state
      path.style.strokeDasharray = length;
      path.style.strokeDashoffset = length;
      path.style.transition = 'none';

      // Force reflow
      path.getBoundingClientRect();

      // Animate with stagger
      const delay = index * 200;
      const duration = Math.min(length / 100, 2) * 1000; // Scale duration with path length
      const clampedDuration = Math.max(800, Math.min(duration, 2500));

      path.style.transition = `stroke-dashoffset ${clampedDuration}ms ease-out ${delay}ms`;
      path.style.strokeDashoffset = '0';
    });
  };

  /* --------------------------------------------------------
     6. DEPARTURE DATE COUNTDOWN
     Calculate days until next departure and display
     -------------------------------------------------------- */
  const initDepartureCountdown = () => {
    const countdownElements = document.querySelectorAll('[data-countdown]');
    if (countdownElements.length === 0) return;

    countdownElements.forEach((el) => {
      const targetDate = el.getAttribute('data-countdown');
      if (!targetDate) return;

      const updateCountdown = () => {
        const now = new Date();
        const target = new Date(targetDate);
        const diff = target - now;

        if (diff <= 0) {
          el.textContent = 'Departed';
          el.classList.add('departed');
          return;
        }

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        const format = el.getAttribute('data-countdown-format') || 'days';

        switch (format) {
          case 'full':
            el.innerHTML = `
              <span class="countdown__days">${days}<small>Days</small></span>
              <span class="countdown__separator">:</span>
              <span class="countdown__hours">${String(hours).padStart(2, '0')}<small>Hrs</small></span>
              <span class="countdown__separator">:</span>
              <span class="countdown__minutes">${String(minutes).padStart(2, '0')}<small>Min</small></span>
              <span class="countdown__separator">:</span>
              <span class="countdown__seconds">${String(seconds).padStart(2, '0')}<small>Sec</small></span>
            `;
            break;
          case 'days-hours':
            el.innerHTML = `${days}d ${String(hours).padStart(2, '0')}h`;
            break;
          default:
            el.textContent = `${days} day${days !== 1 ? 's' : ''} away`;
        }
      };

      updateCountdown();

      // Update every second for full format, every minute otherwise
      const format = el.getAttribute('data-countdown-format') || 'days';
      const interval = format === 'full' ? 1000 : 60000;
      setInterval(updateCountdown, interval);
    });

    // Also handle departure cards: compute next departure if not explicitly set
    const departureCards = document.querySelectorAll('.departure-card');
    departureCards.forEach((card) => {
      const dateEl = card.querySelector('.departure-card__gregorian');
      if (!dateEl) return;

      const dateText = dateEl.textContent.trim();
      const parsedDate = new Date(dateText);

      if (isNaN(parsedDate.getTime())) return;

      const now = new Date();
      const diff = parsedDate - now;

      if (diff > 0 && diff < 30 * 24 * 60 * 60 * 1000) { // Within 30 days
        card.classList.add('departure-card--upcoming');

        // Add countdown badge
        const daysLeft = Math.ceil(diff / (1000 * 60 * 60 * 24));
        const badge = document.createElement('span');
        badge.classList.add('departure-card__countdown-badge');
        badge.textContent = `${daysLeft} day${daysLeft !== 1 ? 's' : ''} left`;
        card.appendChild(badge);
      }
    });
  };

  /* --------------------------------------------------------
     7. SMOOTH SECTION REVEALS (home page specific)
     -------------------------------------------------------- */
  const initSectionReveals = () => {
    const sections = document.querySelectorAll('.section[data-reveal]');
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            entry.target.classList.remove('section--hidden');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px -80px 0px' }
    );

    sections.forEach((section) => {
      section.classList.add('section--hidden');
      observer.observe(section);
    });
  };

  /* --------------------------------------------------------
     8. PACKAGE CARDS HOVER EFFECTS
     -------------------------------------------------------- */
  const initPackageCards = () => {
    const cards = document.querySelectorAll('.package-card');
    if (cards.length === 0) return;

    cards.forEach((card) => {
      card.addEventListener('mouseenter', () => {
        card.style.willChange = 'transform';
      });

      card.addEventListener('mouseleave', () => {
        card.style.willChange = '';
      });
    });
  };

  /* --------------------------------------------------------
     INIT
     -------------------------------------------------------- */
  const init = () => {
    // Only run on home page
    const isHomePage = document.querySelector('.hero') !== null ||
                       window.location.pathname === '/' ||
                       window.location.pathname.endsWith('/index.html');

    if (!isHomePage) return;

    initHeroParallax();
    initStatsCounter();
    initTestimonialsCarousel();
    initFloatingParticles();
    initCalligraphyAnimation();
    initDepartureCountdown();
    initSectionReveals();
    initPackageCards();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return {
    initTestimonialsCarousel,
    initDepartureCountdown
  };
})();
