/* ============================================================
   OMRAH & HAJJ TRAVEL AGENCY - Animations JavaScript
   Shared animation utilities — GSAP, Particles, Patterns
   ============================================================ */

'use strict';

const Animations = (() => {
  /* --------------------------------------------------------
     1. GSAP ANIMATIONS
     Gracefully degrade if GSAP is not loaded.
     -------------------------------------------------------- */
  const initGSAPAnimations = () => {
    if (typeof gsap === 'undefined') {
      initGSAPFallbacks();
      return;
    }

    // Register ScrollTrigger plugin if available
    if (typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
    }

    heroTimeline();
    sectionHeadingDrawLine();
    heroParallax();
    goldTextShimmer();
    islamicPatternRotation();
  };

  /* --- Hero Section Timeline --- */
  const heroTimeline = () => {
    if (typeof gsap === 'undefined') return;

    const heroSection = document.querySelector('.hero');
    if (!heroSection) return;

    const subtitle = heroSection.querySelector('.hero__badge');
    const title = heroSection.querySelector('.hero__title');
    const titleHighlight = heroSection.querySelector('.hero__title-highlight');
    const subtitleText = heroSection.querySelector('.hero__subtitle');
    const arabic = heroSection.querySelector('.hero__arabic');
    const buttons = heroSection.querySelectorAll('.hero__buttons .btn');
    const scrollIndicator = heroSection.querySelector('.hero__scroll-indicator');

    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      delay: 0.8 // Wait for preloader
    });

    // Badge / subtitle
    if (subtitle) {
      tl.from(subtitle, {
        opacity: 0,
        y: 30,
        duration: 0.8
      }, 0);
    }

    // Title
    if (title) {
      tl.from(title, {
        opacity: 0,
        y: 50,
        duration: 1
      }, 0.2);
    }

    // Title highlight
    if (titleHighlight) {
      tl.from(titleHighlight, {
        opacity: 0,
        scale: 0.8,
        duration: 0.8
      }, 0.5);
    }

    // Subtitle text
    if (subtitleText) {
      tl.from(subtitleText, {
        opacity: 0,
        y: 30,
        duration: 0.8
      }, 0.6);
    }

    // Arabic calligraphy
    if (arabic) {
      tl.from(arabic, {
        opacity: 0,
        y: 20,
        duration: 0.8
      }, 0.7);
    }

    // CTA Buttons — staggered
    if (buttons.length > 0) {
      tl.from(buttons, {
        opacity: 0,
        y: 30,
        duration: 0.6,
        stagger: 0.15
      }, 0.9);
    }

    // Scroll indicator
    if (scrollIndicator) {
      tl.from(scrollIndicator, {
        opacity: 0,
        y: 20,
        duration: 0.6
      }, 1.2);
    }
  };

  /* --- Section Heading Draw-Line Animation --- */
  const sectionHeadingDrawLine = () => {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    const decorationLines = document.querySelectorAll('.section-title__decoration-line');

    decorationLines.forEach((line) => {
      const length = line.getTotalLength ? line.getTotalLength() : 200;

      gsap.set(line, {
        strokeDasharray: length,
        strokeDashoffset: length
      });

      gsap.to(line, {
        strokeDashoffset: 0,
        duration: 1.2,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: line.closest('.section-title') || line,
          start: 'top 85%',
          once: true
        }
      });
    });

    // Also animate the diamond elements
    const diamonds = document.querySelectorAll('.section-title__decoration-diamond');
    diamonds.forEach((diamond) => {
      gsap.from(diamond, {
        scale: 0,
        opacity: 0,
        duration: 0.5,
        ease: 'back.out(2)',
        scrollTrigger: {
          trigger: diamond.closest('.section-title') || diamond,
          start: 'top 85%',
          once: true
        }
      });
    });
  };

  /* --- Hero Parallax (ScrollTrigger) --- */
  const heroParallax = () => {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    const heroBg = document.querySelector('.hero__bg');
    if (!heroBg) return;

    gsap.to(heroBg, {
      yPercent: 30,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    });
  };

  /* --- Gold Text Shimmer on Hero Heading --- */
  const goldTextShimmer = () => {
    if (typeof gsap === 'undefined') return;

    const heroHeading = document.querySelector('.hero__title');
    if (!heroHeading) return;

    // Apply the CSS shimmer class
    heroHeading.classList.add('animate-textShimmer');
  };

  /* --- Islamic SVG Pattern Rotation --- */
  const islamicPatternRotation = () => {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    const patterns = document.querySelectorAll('.islamic-pattern, .geometric-pattern');
    patterns.forEach((pattern) => {
      gsap.to(pattern, {
        rotation: 360,
        duration: 60,
        ease: 'none',
        repeat: -1
      });
    });
  };

  /* --------------------------------------------------------
     2. GSAP FALLBACKS (when GSAP is not available)
     -------------------------------------------------------- */
  const initGSAPFallbacks = () => {
    fallbackHeroAnimation();
    fallbackSectionHeadings();
    fallbackParallax();
    fallbackGoldShimmer();
  };

  const fallbackHeroAnimation = () => {
    const heroSection = document.querySelector('.hero');
    if (!heroSection) return;

    const elements = [
      { sel: '.hero__badge', delay: 0 },
      { sel: '.hero__title', delay: 200 },
      { sel: '.hero__title-highlight', delay: 400 },
      { sel: '.hero__subtitle', delay: 500 },
      { sel: '.hero__arabic', delay: 600 },
      { sel: '.hero__buttons .btn', delay: 700, stagger: true },
      { sel: '.hero__scroll-indicator', delay: 1000 }
    ];

    elements.forEach(({ sel, delay, stagger }) => {
      const els = document.querySelectorAll(sel);
      els.forEach((el, i) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.8s ease, transform 0.8s ease';

        setTimeout(() => {
          el.style.opacity = '1';
          el.style.transform = 'translateY(0)';
        }, delay + (stagger ? i * 150 : 0) + 800);
      });
    });
  };

  const fallbackSectionHeadings = () => {
    const sectionTitles = document.querySelectorAll('.section-title__decoration');
    if (sectionTitles.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-drawLine');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );

    sectionTitles.forEach((el) => observer.observe(el));
  };

  const fallbackParallax = () => {
    const heroBg = document.querySelector('.hero__bg');
    if (!heroBg) return;

    const handleScroll = () => {
      const scrollY = window.scrollY;
      const heroHeight = document.querySelector('.hero')?.offsetHeight || 0;

      if (scrollY <= heroHeight) {
        heroBg.style.transform = `translateY(${scrollY * 0.3}px)`;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
  };

  const fallbackGoldShimmer = () => {
    const heroHeading = document.querySelector('.hero__title');
    if (!heroHeading) return;
    heroHeading.classList.add('animate-textShimmer');
  };

  /* --------------------------------------------------------
     3. SCROLL-TRIGGERED ANIMATIONS (Intersection Observer)
     -------------------------------------------------------- */
  const initScrollTriggeredAnimations = () => {
    // Fade-in elements when they enter viewport
    const fadeElements = document.querySelectorAll('[data-animate="fade"], [data-animate="fade-up"], [data-animate="fade-down"], [data-animate="fade-left"], [data-animate="fade-right"]');
    if (fadeElements.length > 0) {
      const fadeObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const el = entry.target;
              const type = el.getAttribute('data-animate');
              const delay = parseInt(el.getAttribute('data-animate-delay') || '0', 10);
              const duration = parseInt(el.getAttribute('data-animate-duration') || '600', 10);

              setTimeout(() => {
                el.style.transition = `opacity ${duration}ms ease, transform ${duration}ms ease`;
                el.style.opacity = '1';
                el.style.transform = 'translate(0, 0) scale(1)';
              }, delay);

              fadeObserver.unobserve(el);
            }
          });
        },
        { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
      );

      fadeElements.forEach((el) => {
        // Set initial hidden state based on animation type
        const type = el.getAttribute('data-animate');
        el.style.opacity = '0';
        el.style.willChange = 'opacity, transform';

        switch (type) {
          case 'fade-up':
            el.style.transform = 'translateY(40px)';
            break;
          case 'fade-down':
            el.style.transform = 'translateY(-40px)';
            break;
          case 'fade-left':
            el.style.transform = 'translateX(-40px)';
            break;
          case 'fade-right':
            el.style.transform = 'translateX(40px)';
            break;
          default:
            el.style.transform = 'none';
        }

        fadeObserver.observe(el);
      });
    }

    // Staggered animation for grid children
    const staggerContainers = document.querySelectorAll('[data-stagger]');
    staggerContainers.forEach((container) => {
      const children = container.children;
      const staggerDelay = parseInt(container.getAttribute('data-stagger') || '100', 10);

      const staggerObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              Array.from(children).forEach((child, index) => {
                child.style.opacity = '0';
                child.style.transform = 'translateY(20px)';
                child.style.transition = `opacity 0.5s ease ${index * staggerDelay}ms, transform 0.5s ease ${index * staggerDelay}ms`;

                requestAnimationFrame(() => {
                  child.style.opacity = '1';
                  child.style.transform = 'translateY(0)';
                });
              });
              staggerObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      );

      staggerObserver.observe(container);
    });

    // Number counter animation (fallback for data-counter elements)
    const counterElements = document.querySelectorAll('[data-counter]');
    if (counterElements.length > 0) {
      const counterObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateNumber(entry.target);
              counterObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.3 }
      );

      counterElements.forEach((el) => counterObserver.observe(el));
    }
  };

  /* --- Number animation utility --- */
  const animateNumber = (el) => {
    const target = parseInt(el.getAttribute('data-counter') || el.getAttribute('data-target'), 10);
    if (isNaN(target)) return;

    const suffix = el.getAttribute('data-suffix') || '';
    const prefix = el.getAttribute('data-prefix') || '';
    const duration = 2000;
    const startTime = performance.now();

    const update = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(target * easedProgress);

      el.textContent = prefix + current.toLocaleString() + suffix;

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = prefix + target.toLocaleString() + suffix;
      }
    };

    requestAnimationFrame(update);
  };

  /* --------------------------------------------------------
     4. PARTICLE SYSTEM (for hero section)
     -------------------------------------------------------- */
  const initParticleSystem = () => {
    const heroSection = document.querySelector('.hero');
    if (!heroSection) return;

    const particlesContainer = heroSection.querySelector('.hero__particles');
    const targetContainer = particlesContainer || heroSection;

    const particleCount = Math.min(Math.max(Math.floor(window.innerWidth / 50), 20), 30);

    // Create dynamic styles for particles
    const styleId = 'hero-particle-styles';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
        @keyframes particleFloat {
          0% {
            transform: translateY(0) translateX(0) scale(1);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          50% {
            opacity: 0.6;
          }
          90% {
            opacity: 0.1;
          }
          100% {
            transform: translateY(-100vh) translateX(var(--drift)) scale(0.3);
            opacity: 0;
          }
        }
        .hero__particle--dynamic {
          position: absolute;
          width: var(--size);
          height: var(--size);
          background: radial-gradient(circle, rgba(197, 165, 90, 0.8), rgba(197, 165, 90, 0));
          border-radius: 50%;
          pointer-events: none;
          animation: particleFloat var(--duration) var(--delay) ease-out infinite;
          will-change: transform, opacity;
        }
      `;
      document.head.appendChild(style);
    }

    // Generate particles
    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement('div');
      particle.classList.add('hero__particle--dynamic');

      const size = Math.random() * 6 + 2; // 2px - 8px
      const left = Math.random() * 100;
      const duration = Math.random() * 6 + 6; // 6s - 12s
      const delay = Math.random() * 8; // 0s - 8s
      const drift = (Math.random() - 0.5) * 100; // -50px to 50px
      const bottom = Math.random() * 30; // start within bottom 30%

      particle.style.cssText = `
        --size: ${size}px;
        --duration: ${duration}s;
        --delay: ${delay}s;
        --drift: ${drift}px;
        left: ${left}%;
        bottom: ${bottom}%;
      `;

      targetContainer.appendChild(particle);
    }
  };

  /* --------------------------------------------------------
     5. ISLAMIC PATTERN ANIMATION
     (requestAnimationFrame-based rotation)
     -------------------------------------------------------- */
  const initIslamicPatternAnimation = () => {
    const patterns = document.querySelectorAll('[data-pattern-rotate]');
    if (patterns.length === 0) return;

    const rotations = new Map();

    patterns.forEach((pattern) => {
      const speed = parseFloat(pattern.getAttribute('data-pattern-rotate')) || 0.02; // degrees per frame
      rotations.set(pattern, { angle: 0, speed });
    });

    let animationId;
    let lastTime = 0;

    const animate = (currentTime) => {
      const delta = lastTime ? (currentTime - lastTime) / 16.67 : 1; // normalize to ~60fps
      lastTime = currentTime;

      rotations.forEach((data, pattern) => {
        data.angle += data.speed * delta;
        if (data.angle >= 360) data.angle -= 360;
        pattern.style.transform = `rotate(${data.angle}deg)`;
      });

      animationId = requestAnimationFrame(animate);
    };

    // Respect prefers-reduced-motion
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!prefersReduced.matches) {
      animationId = requestAnimationFrame(animate);
    }

    prefersReduced.addEventListener('change', (e) => {
      if (e.matches) {
        cancelAnimationFrame(animationId);
      } else {
        lastTime = 0;
        animationId = requestAnimationFrame(animate);
      }
    });
  };

  /* --------------------------------------------------------
     6. SVG PATH DRAW ANIMATION
     Mimics GSAP DrawSVG using stroke-dasharray/dashoffset
     -------------------------------------------------------- */
  const drawSVGPath = (svgPath, duration = 1500) => {
    if (!svgPath || typeof svgPath.getTotalLength !== 'function') return;

    const length = svgPath.getTotalLength();
    svgPath.style.strokeDasharray = length;
    svgPath.style.strokeDashoffset = length;
    svgPath.style.transition = 'none';

    // Force reflow
    svgPath.getBoundingClientRect();

    svgPath.style.transition = `stroke-dashoffset ${duration}ms ease-out`;
    svgPath.style.strokeDashoffset = '0';
  };

  const initSVGDrawAnimations = () => {
    const svgPaths = document.querySelectorAll('[data-draw-svg]');
    if (svgPaths.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const duration = parseInt(entry.target.getAttribute('data-draw-svg') || '1500', 10);
            drawSVGPath(entry.target, duration);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );

    svgPaths.forEach((path) => observer.observe(path));
  };

  /* --------------------------------------------------------
     7. MOUSE PARALLAX (subtle depth effect on hero)
     -------------------------------------------------------- */
  const initMouseParallax = () => {
    const heroSection = document.querySelector('.hero');
    if (!heroSection) return;

    const layers = heroSection.querySelectorAll('[data-parallax-speed]');
    if (layers.length === 0) return;

    let rafId;
    let mouseX = 0;
    let mouseY = 0;
    let currentX = 0;
    let currentY = 0;

    heroSection.addEventListener('mousemove', (e) => {
      const rect = heroSection.getBoundingClientRect();
      mouseX = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 to 0.5
      mouseY = (e.clientY - rect.top) / rect.height - 0.5;
    });

    const update = () => {
      // Smooth interpolation
      currentX += (mouseX - currentX) * 0.05;
      currentY += (mouseY - currentY) * 0.05;

      layers.forEach((layer) => {
        const speed = parseFloat(layer.getAttribute('data-parallax-speed')) || 0.5;
        const x = currentX * speed * 30;
        const y = currentY * speed * 30;
        layer.style.transform = `translate(${x}px, ${y}px)`;
      });

      rafId = requestAnimationFrame(update);
    };

    // Respect prefers-reduced-motion
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!prefersReduced.matches) {
      rafId = requestAnimationFrame(update);
    }

    prefersReduced.addEventListener('change', (e) => {
      if (e.matches) {
        cancelAnimationFrame(rafId);
      } else {
        rafId = requestAnimationFrame(update);
      }
    });
  };

  /* --------------------------------------------------------
     INIT
     -------------------------------------------------------- */
  const init = () => {
    initGSAPAnimations();
    initScrollTriggeredAnimations();
    initParticleSystem();
    initIslamicPatternAnimation();
    initSVGDrawAnimations();
    initMouseParallax();
  };

  // Boot after DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Public API
  return {
    animateNumber,
    drawSVGPath,
    initParticleSystem,
    initIslamicPatternAnimation
  };
})();
