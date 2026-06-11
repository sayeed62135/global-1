/* ============================================================
   AL-NOOR TRAVELS - Premium Luxury JavaScript
   Complete site-wide interaction handler for all pages.
   Includes: Preloader, Navbar, Scroll Reveal, Stagger,
   Counters, AOS, Back-to-Top, WhatsApp, FAQ, Lightbox,
   Booking Form, Parallax, Smooth Scroll, Package Filter,
   Form Validation
   ============================================================ */

'use strict';

(function () {

  /* --------------------------------------------------------
     1. PRELOADER
     Hide preloader after page load (1.5s max).
     Add 'hidden' class to preloader, 'loaded' to body.
     -------------------------------------------------------- */
  const initPreloader = function () {
    var preloader = document.querySelector('.preloader');
    if (!preloader) return;

    var dismissed = false;

    var dismiss = function () {
      if (dismissed) return;
      dismissed = true;

      preloader.classList.add('hidden');
      document.body.classList.add('loaded');

      preloader.addEventListener('transitionend', function () {
        preloader.remove();
      }, { once: true });
    };

    // Hard limit: 1.5 seconds
    var fallbackTimer = setTimeout(dismiss, 1500);

    window.addEventListener('load', function () {
      clearTimeout(fallbackTimer);
      // Brief grace period for smooth transition
      setTimeout(dismiss, 600);
    });
  };

  /* --------------------------------------------------------
     2. NAVBAR
     - Add 'scrolled' class on scroll (scrollY > 50)
     - Hamburger toggle for mobile menu
     - Close mobile menu on link click or Escape key
     - Active link detection based on current URL
     -------------------------------------------------------- */
  const initNavbar = function () {
    var navbar = document.querySelector('.navbar');
    var hamburger = document.querySelector('.navbar__hamburger');
    var mobileMenu = document.querySelector('.navbar__mobile-menu');
    var mobileLinks = document.querySelectorAll('.navbar__mobile-link');
    var navLinks = document.querySelectorAll('.navbar__link');

    if (!navbar) return;

    // Scroll handler — add/remove 'scrolled' class
    var handleScroll = function () {
      navbar.classList.toggle('scrolled', window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Set initial state

    // Close mobile menu helper
    var closeMobileMenu = function () {
      if (hamburger) hamburger.classList.remove('active');
      if (mobileMenu) mobileMenu.classList.remove('active');
      document.body.style.overflow = '';
    };

    // Hamburger toggle
    if (hamburger && mobileMenu) {
      hamburger.addEventListener('click', function () {
        var isOpen = mobileMenu.classList.contains('active');
        hamburger.classList.toggle('active', !isOpen);
        mobileMenu.classList.toggle('active', !isOpen);
        document.body.style.overflow = isOpen ? '' : 'hidden';
      });

      // Close on mobile link click
      mobileLinks.forEach(function (link) {
        link.addEventListener('click', closeMobileMenu);
      });

      // Close on Escape key
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && mobileMenu.classList.contains('active')) {
          closeMobileMenu();
        }
      });
    }

    // Active link detection based on current URL
    var setActiveLink = function () {
      var currentPath = window.location.pathname.replace(/\/$/, '') || '/';
      var currentHref = window.location.href;

      var checkActive = function (link) {
        var href = link.getAttribute('href');
        if (!href) return false;

        var linkPath;
        try {
          linkPath = new URL(href, window.location.origin).pathname.replace(/\/$/, '') || '/';
        } catch (e) {
          return false;
        }

        var isHome = currentPath === '/' || currentPath.endsWith('/index.html');
        var linkIsHome = linkPath === '/' || linkPath.endsWith('/index.html');

        if (currentPath === linkPath) return true;
        if (isHome && linkIsHome) return true;
        if (currentHref.indexOf(href) !== -1 && href !== '/' && !linkIsHome) return true;
        return false;
      };

      navLinks.forEach(function (link) {
        link.classList.toggle('active', checkActive(link));
      });

      mobileLinks.forEach(function (link) {
        link.classList.toggle('active', checkActive(link));
      });
    };

    setActiveLink();
  };

  /* --------------------------------------------------------
     3. SCROLL REVEAL
     IntersectionObserver for .reveal, .reveal--left,
     .reveal--right, .reveal--scale elements.
     Add 'visible' class when in viewport.
     -------------------------------------------------------- */
  const initScrollReveal = function () {
    var revealElements = document.querySelectorAll('.reveal, .reveal--left, .reveal--right, .reveal--scale');
    if (revealElements.length === 0) return;

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
    );

    revealElements.forEach(function (el) {
      observer.observe(el);
    });
  };

  /* --------------------------------------------------------
     4. STAGGER ANIMATIONS
     IntersectionObserver for .stagger-children containers.
     Add 'visible' class when in viewport (CSS handles delays).
     -------------------------------------------------------- */
  const initStaggerAnimations = function () {
    var staggerContainers = document.querySelectorAll('.stagger-children, [data-stagger]');
    if (staggerContainers.length === 0) return;

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    staggerContainers.forEach(function (container) {
      observer.observe(container);
    });
  };

  /* --------------------------------------------------------
     5. COUNTER ANIMATION
     Animate .counter and .counter-value elements when they
     enter viewport. Uses data-target attribute. Animate from
     0 to target over 2 seconds with ease-out.
     -------------------------------------------------------- */
  const initCounters = function () {
    var counters = document.querySelectorAll('.counter, .counter-value, [data-counter], [data-target]');
    if (counters.length === 0) return;

    var animateCounter = function (el) {
      var target = parseInt(el.getAttribute('data-target') || el.getAttribute('data-counter'), 10);
      if (isNaN(target) || target === 0) return;

      var suffix = el.getAttribute('data-suffix') || '';
      var prefix = el.getAttribute('data-prefix') || '';
      var duration = 2000; // 2 seconds as specified
      var startTime = performance.now();

      var update = function (currentTime) {
        var elapsed = currentTime - startTime;
        var progress = Math.min(elapsed / duration, 1);
        // Ease-out cubic: 1 - (1 - t)^3
        var easedProgress = 1 - Math.pow(1 - progress, 3);
        var current = Math.floor(target * easedProgress);

        el.textContent = prefix + current.toLocaleString() + suffix;

        if (progress < 1) {
          requestAnimationFrame(update);
        } else {
          el.textContent = prefix + target.toLocaleString() + suffix;
        }
      };

      requestAnimationFrame(update);
    };

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );

    counters.forEach(function (counter) {
      observer.observe(counter);
    });
  };

  /* --------------------------------------------------------
     6. AOS INIT
     Initialize AOS library if available.
     duration: 800, easing: 'ease-out-cubic', once: true, offset: 100
     -------------------------------------------------------- */
  const initAOS = function () {
    if (typeof AOS === 'undefined') return;

    AOS.init({
      duration: 800,
      easing: 'ease-out-cubic',
      once: true,
      offset: 100
    });
  };

  /* --------------------------------------------------------
     7. BACK TO TOP
     Show/hide .back-to-top button on scroll.
     Visible when scrollY > 300. Smooth scroll to top on click.
     -------------------------------------------------------- */
  const initBackToTop = function () {
    var btn = document.querySelector('.back-to-top');
    if (!btn) return;

    var toggleVisibility = function () {
      btn.classList.toggle('visible', window.scrollY > 300);
    };

    window.addEventListener('scroll', toggleVisibility, { passive: true });
    toggleVisibility(); // Set initial state

    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  /* --------------------------------------------------------
     8. WHATSAPP BUTTON
     Show tooltip after 5 seconds delay for 4 seconds.
     -------------------------------------------------------- */
  const initWhatsApp = function () {
    var btn = document.querySelector('.whatsapp-btn');
    if (!btn) return;

    btn.style.display = '';

    // Create tooltip element
    var tooltip = document.createElement('div');
    tooltip.className = 'whatsapp-btn__tooltip';
    tooltip.textContent = 'Chat with us on WhatsApp!';
    tooltip.style.cssText = [
      'position: absolute',
      'left: calc(100% + 12px)',
      'top: 50%',
      'transform: translateY(-50%)',
      'background: #fff',
      'color: #333',
      'padding: 8px 16px',
      'border-radius: 8px',
      'font-size: 0.85rem',
      'font-weight: 500',
      'white-space: nowrap',
      'box-shadow: 0 4px 15px rgba(0,0,0,0.15)',
      'opacity: 0',
      'visibility: hidden',
      'transition: opacity 0.4s ease, visibility 0.4s ease',
      'pointer-events: none',
      'z-index: 100'
    ].join(';');

    // Add arrow
    var arrow = document.createElement('span');
    arrow.style.cssText = [
      'position: absolute',
      'left: -6px',
      'top: 50%',
      'transform: translateY(-50%)',
      'width: 0',
      'height: 0',
      'border-top: 6px solid transparent',
      'border-bottom: 6px solid transparent',
      'border-right: 6px solid #fff'
    ].join(';');
    tooltip.appendChild(arrow);

    // Make parent relative for tooltip positioning
    btn.style.position = btn.style.position || 'fixed';
    btn.appendChild(tooltip);

    // Show tooltip after 5s, hide after 4s
    setTimeout(function () {
      tooltip.style.opacity = '1';
      tooltip.style.visibility = 'visible';

      setTimeout(function () {
        tooltip.style.opacity = '0';
        tooltip.style.visibility = 'hidden';
      }, 4000);
    }, 5000);
  };

  /* --------------------------------------------------------
     9. FAQ ACCORDION
     Toggle .faq-item on click of .faq-item__question.
     Toggle 'active' class.
     -------------------------------------------------------- */
  const initFAQ = function () {
    var faqItems = document.querySelectorAll('.faq-item');
    if (faqItems.length === 0) return;

    faqItems.forEach(function (item) {
      var question = item.querySelector('.faq-item__question');
      if (!question) return;

      question.addEventListener('click', function () {
        var isActive = item.classList.contains('active');

        // Close all FAQ items
        faqItems.forEach(function (i) {
          i.classList.remove('active');
        });

        // Toggle current item
        if (!isActive) {
          item.classList.add('active');
        }
      });
    });
  };

  /* --------------------------------------------------------
     10. GALLERY LIGHTBOX
     Open lightbox on gallery item click.
     Navigate prev/next, close on X or Escape.
     -------------------------------------------------------- */
  const initLightbox = function () {
    var galleryItems = document.querySelectorAll('.gallery__item');
    var lightbox = document.querySelector('.lightbox');
    if (!lightbox || galleryItems.length === 0) return;

    var lightboxImg = lightbox.querySelector('.lightbox__image');
    var lightboxCaption = lightbox.querySelector('.lightbox__caption');
    var closeBtn = lightbox.querySelector('.lightbox__close');
    var prevBtn = lightbox.querySelector('.lightbox__nav--prev');
    var nextBtn = lightbox.querySelector('.lightbox__nav--next');

    var currentIndex = 0;
    var items = Array.from(galleryItems);

    // Filter visible items for proper navigation
    var getVisibleItems = function () {
      return items.filter(function (item) {
        return item.style.display !== 'none';
      });
    };

    var openLightbox = function (index) {
      var visibleItems = getVisibleItems();
      if (visibleItems.length === 0) return;

      // Map index to visible items
      var item = visibleItems[index] || visibleItems[0];
      currentIndex = index;

      var img = item.querySelector('img');
      var title = item.querySelector('.gallery__item-title');

      if (lightboxImg && img) {
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt || '';
      }

      if (lightboxCaption) {
        lightboxCaption.textContent = title ? title.textContent : '';
      }

      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
    };

    var closeLightbox = function () {
      lightbox.classList.remove('active');
      document.body.style.overflow = '';
    };

    var showPrev = function () {
      var visibleItems = getVisibleItems();
      var newIndex = (currentIndex - 1 + visibleItems.length) % visibleItems.length;
      openLightbox(newIndex);
    };

    var showNext = function () {
      var visibleItems = getVisibleItems();
      var newIndex = (currentIndex + 1) % visibleItems.length;
      openLightbox(newIndex);
    };

    // Click gallery items to open lightbox
    items.forEach(function (item, index) {
      item.addEventListener('click', function () {
        // Find index among visible items
        var visibleItems = getVisibleItems();
        var visibleIndex = visibleItems.indexOf(item);
        if (visibleIndex !== -1) {
          openLightbox(visibleIndex);
        }
      });
    });

    // Close button
    if (closeBtn) {
      closeBtn.addEventListener('click', closeLightbox);
    }

    // Navigation buttons
    if (prevBtn) {
      prevBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        showPrev();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        showNext();
      });
    }

    // Close on background click
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });

    // Keyboard navigation
    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('active')) return;

      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    });
  };

  /* --------------------------------------------------------
     11. BOOKING FORM
     Multi-step form with steps navigation, validation,
     success state.
     -------------------------------------------------------- */
  const initBookingForm = function () {
    var form = document.querySelector('.booking-form');
    if (!form) return;

    var panels = form.querySelectorAll('.form-panel');
    var steps = form.querySelectorAll('.step-indicator__step');
    var connectors = form.querySelectorAll('.step-indicator__connector');
    var prevBtn = form.querySelector('.booking-form__prev');
    var nextBtn = form.querySelector('.booking-form__next');
    var submitBtn = form.querySelector('.booking-form__submit');

    var currentStep = 1;
    var totalSteps = panels.length;

    // Update step indicator and panel visibility
    var updateUI = function () {
      panels.forEach(function (panel, i) {
        panel.classList.toggle('active', i === currentStep - 1);
      });

      steps.forEach(function (step, i) {
        step.classList.remove('active', 'completed');
        if (i === currentStep - 1) step.classList.add('active');
        if (i < currentStep - 1) step.classList.add('completed');
      });

      connectors.forEach(function (conn, i) {
        var fill = conn.querySelector('.step-indicator__connector-fill');
        if (fill) {
          fill.style.width = i < currentStep - 1 ? '100%' : '0%';
        }
        conn.classList.toggle('filled', i < currentStep - 1);
      });

      if (prevBtn) prevBtn.style.display = currentStep === 1 ? 'none' : '';
      if (nextBtn) nextBtn.style.display = currentStep >= totalSteps ? 'none' : '';
      if (submitBtn) submitBtn.style.display = currentStep === totalSteps ? '' : 'none';
    };

    // Validate current step's required fields
    var validateCurrentStep = function () {
      var currentPanel = panels[currentStep - 1];
      if (!currentPanel) return true;

      var requiredFields = currentPanel.querySelectorAll('[required]');
      var isValid = true;

      requiredFields.forEach(function (field) {
        var value = field.value.trim();
        var formGroup = field.closest('.form-group');

        // Remove previous error states
        field.classList.remove('error', 'invalid');
        if (formGroup) {
          var existingError = formGroup.querySelector('.form-group__error');
          if (existingError) existingError.remove();
        }

        if (!value) {
          isValid = false;
          field.classList.add('error', 'invalid');
          showFieldError(field, 'This field is required');
        } else if (field.type === 'email' && !isValidEmail(value)) {
          isValid = false;
          field.classList.add('error', 'invalid');
          showFieldError(field, 'Please enter a valid email address');
        }
      });

      // Special: Step 1 — require a package selection
      if (currentStep === 1) {
        var selectedPackage = form.querySelector('.package-select-card.selected');
        if (!selectedPackage) {
          isValid = false;
        }
      }

      return isValid;
    };

    // Show inline error message for a field
    var showFieldError = function (field, message) {
      var formGroup = field.closest('.form-group');
      if (!formGroup) return;

      var errorEl = document.createElement('span');
      errorEl.className = 'form-group__error';
      errorEl.textContent = message;
      errorEl.style.cssText = 'color: #dc2626; font-size: 0.75rem; margin-top: 4px; display: block;';
      formGroup.appendChild(errorEl);
    };

    // Clear field error on input
    form.addEventListener('input', function (e) {
      var field = e.target;
      if (field.classList.contains('error') || field.classList.contains('invalid')) {
        field.classList.remove('error', 'invalid');
        var formGroup = field.closest('.form-group');
        if (formGroup) {
          var errorEl = formGroup.querySelector('.form-group__error');
          if (errorEl) errorEl.remove();
        }
      }
    });

    // Next button
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (!validateCurrentStep()) return;
        if (currentStep < totalSteps) {
          currentStep++;
          updateUI();
          // Scroll to top of form
          form.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    // Previous button
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (currentStep > 1) {
          currentStep--;
          updateUI();
          form.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    // Submit button — show success state
    if (submitBtn) {
      submitBtn.addEventListener('click', function (e) {
        e.preventDefault();

        if (!validateCurrentStep()) return;

        // Hide form content and step indicator
        var formContent = form.querySelector('.booking-form__content');
        var stepIndicator = form.querySelector('.step-indicator');
        var successSection = form.querySelector('.booking-success');

        if (formContent) formContent.style.display = 'none';
        if (stepIndicator) stepIndicator.style.display = 'none';
        if (prevBtn) prevBtn.style.display = 'none';
        if (nextBtn) nextBtn.style.display = 'none';
        if (submitBtn) submitBtn.style.display = 'none';

        // Show success section
        if (successSection) {
          successSection.style.display = 'block';
          successSection.classList.add('active');
        }

        // Hide form actions
        var formActions = form.querySelector('.form-actions');
        if (formActions) formActions.style.display = 'none';

        // Launch confetti
        launchConfetti();

        // Scroll to success
        form.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }

    // Package selection cards
    var packageCards = form.querySelectorAll('.package-select-card');
    packageCards.forEach(function (card) {
      card.addEventListener('click', function () {
        packageCards.forEach(function (c) {
          c.classList.remove('selected');
        });
        card.classList.add('selected');
      });
    });

    // Initialize UI
    updateUI();
  };

  /* --------------------------------------------------------
     CONFETTI (used by booking form)
     -------------------------------------------------------- */
  var launchConfetti = function () {
    var container = document.querySelector('.confetti-container');
    if (!container) return;

    container.innerHTML = '';
    var colors = ['#C5A55A', '#D4AF37', '#F0D88A', '#15803D', '#0D4F3C', '#B76E79', '#FBBF24'];

    for (var i = 0; i < 60; i++) {
      var piece = document.createElement('div');
      piece.classList.add('confetti-piece');
      var color = colors[Math.floor(Math.random() * colors.length)];
      var left = Math.random() * 100;
      var delay = Math.random() * 1;
      var drift = (Math.random() - 0.5) * 200;
      var size = Math.random() * 8 + 4;
      var shape = Math.random() > 0.5 ? '50%' : '0';

      piece.style.cssText =
        'left:' + left + '%;' +
        'width:' + size + 'px;' +
        'height:' + size + 'px;' +
        'background:' + color + ';' +
        'border-radius:' + shape + ';' +
        '--drift:' + drift + 'px;' +
        'animation-delay:' + delay + 's;';

      container.appendChild(piece);
    }

    setTimeout(function () {
      container.innerHTML = '';
    }, 4000);
  };

  /* --------------------------------------------------------
     12. PARALLAX
     Hero background parallax on scroll (moves at 0.3x speed).
     -------------------------------------------------------- */
  const initParallax = function () {
    var heroSection = document.querySelector('.hero');
    var heroBg = document.querySelector('.hero__bg');
    var heroContent = document.querySelector('.hero__content');

    if (!heroSection || !heroBg) return;

    var ticking = false;

    var handleScroll = function () {
      if (ticking) return;
      ticking = true;

      requestAnimationFrame(function () {
        var scrollY = window.scrollY;
        var heroHeight = heroSection.offsetHeight;

        if (scrollY <= heroHeight) {
          // Background moves at 0.3x speed
          heroBg.style.transform = 'translateY(' + (scrollY * 0.3) + 'px) scale(1.1)';

          // Content fade-out and slight upward movement
          if (heroContent) {
            var contentOpacity = 1 - (scrollY / (heroHeight * 0.7));
            var contentOffset = scrollY * 0.15;
            heroContent.style.opacity = Math.max(0, contentOpacity);
            heroContent.style.transform = 'translateY(' + contentOffset + 'px)';
          }
        }

        ticking = false;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
  };

  /* --------------------------------------------------------
     13. SMOOTH SCROLL
     Smooth scroll for anchor links (#id).
     -------------------------------------------------------- */
  const initSmoothScroll = function () {
    var navbar = document.querySelector('.navbar');

    document.addEventListener('click', function (e) {
      var anchor = e.target.closest('a[href^="#"]');
      if (!anchor) return;

      var targetId = anchor.getAttribute('href');
      if (targetId === '#' || targetId === '') return;

      var targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();

      var navHeight = navbar ? navbar.offsetHeight : 0;
      var targetPosition = targetEl.getBoundingClientRect().top + window.scrollY - navHeight - 20;

      window.scrollTo({ top: targetPosition, behavior: 'smooth' });
    });
  };

  /* --------------------------------------------------------
     14. PACKAGE FILTER
     Filter buttons that show/hide package cards based on
     data attributes. Works for gallery and package sections.
     -------------------------------------------------------- */
  const initPackageFilter = function () {
    // Gallery filters (existing pattern)
    var galleryFilterBtns = document.querySelectorAll('.gallery__filter-btn');
    var galleryItems = document.querySelectorAll('.gallery__item');

    if (galleryFilterBtns.length > 0 && galleryItems.length > 0) {
      galleryFilterBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          // Update active button
          galleryFilterBtns.forEach(function (b) { b.classList.remove('active'); });
          btn.classList.add('active');

          var filter = btn.getAttribute('data-filter') || 'all';

          galleryItems.forEach(function (item) {
            var category = item.getAttribute('data-category') || '';
            if (filter === 'all' || category === filter) {
              item.style.display = '';
              item.style.opacity = '0';
              item.style.transform = 'scale(0.9)';
              setTimeout(function () {
                item.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
                item.style.opacity = '1';
                item.style.transform = 'scale(1)';
              }, 50);
            } else {
              item.style.opacity = '0';
              item.style.transform = 'scale(0.9)';
              setTimeout(function () {
                item.style.display = 'none';
              }, 400);
            }
          });
        });
      });
    }

    // Package filter buttons (for package listing pages)
    var filterBtns = document.querySelectorAll('.filter-btn[data-filter]');
    var packageCards = document.querySelectorAll('.package-card[data-category]');

    if (filterBtns.length > 0 && packageCards.length > 0) {
      filterBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          filterBtns.forEach(function (b) { b.classList.remove('active'); });
          btn.classList.add('active');

          var filter = btn.getAttribute('data-filter') || 'all';

          packageCards.forEach(function (card) {
            var category = card.getAttribute('data-category') || '';
            if (filter === 'all' || category === filter) {
              card.style.display = '';
              card.style.opacity = '0';
              card.style.transform = 'translateY(20px)';
              setTimeout(function () {
                card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
              }, 50);
            } else {
              card.style.opacity = '0';
              card.style.transform = 'translateY(20px)';
              setTimeout(function () {
                card.style.display = 'none';
              }, 500);
            }
          });
        });
      });
    }
  };

  /* --------------------------------------------------------
     15. FORM VALIDATION
     Basic validation for contact/booking forms with visual
     feedback.
     -------------------------------------------------------- */
  var isValidEmail = function (email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  var isValidPhone = function (phone) {
    return /^[\+]?[\d\s\-\(\)]{7,20}$/.test(phone);
  };

  const initFormValidation = function () {
    // Contact form validation
    var contactForm = document.querySelector('.contact-form form');
    if (contactForm) {
      contactForm.addEventListener('submit', function (e) {
        e.preventDefault();

        var isValid = true;
        var requiredFields = contactForm.querySelectorAll('[required]');

        // Clear previous errors
        contactForm.querySelectorAll('.form-group__error').forEach(function (el) { el.remove(); });
        contactForm.querySelectorAll('.error, .invalid').forEach(function (el) {
          el.classList.remove('error', 'invalid');
        });

        requiredFields.forEach(function (field) {
          var value = field.value.trim();
          var formGroup = field.closest('.form-group');

          if (!value) {
            isValid = false;
            field.classList.add('error', 'invalid');
            if (formGroup) {
              var errorEl = document.createElement('span');
              errorEl.className = 'form-group__error';
              errorEl.textContent = 'This field is required';
              errorEl.style.cssText = 'color: #dc2626; font-size: 0.75rem; margin-top: 4px; display: block;';
              formGroup.appendChild(errorEl);
            }
          } else if (field.type === 'email' && !isValidEmail(value)) {
            isValid = false;
            field.classList.add('error', 'invalid');
            if (formGroup) {
              var errorEl2 = document.createElement('span');
              errorEl2.className = 'form-group__error';
              errorEl2.textContent = 'Please enter a valid email address';
              errorEl2.style.cssText = 'color: #dc2626; font-size: 0.75rem; margin-top: 4px; display: block;';
              formGroup.appendChild(errorEl2);
            }
          } else if (field.type === 'tel' && value && !isValidPhone(value)) {
            isValid = false;
            field.classList.add('error', 'invalid');
            if (formGroup) {
              var errorEl3 = document.createElement('span');
              errorEl3.className = 'form-group__error';
              errorEl3.textContent = 'Please enter a valid phone number';
              errorEl3.style.cssText = 'color: #dc2626; font-size: 0.75rem; margin-top: 4px; display: block;';
              formGroup.appendChild(errorEl3);
            }
          }
        });

        if (isValid) {
          // Show success state
          var submitBtn = contactForm.querySelector('button[type="submit"], .btn--primary');
          if (submitBtn) {
            var originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="ri-check-line"></i> Message Sent!';
            submitBtn.style.background = '#15803D';
            submitBtn.disabled = true;

            // Reset after 3 seconds
            setTimeout(function () {
              submitBtn.innerHTML = originalText;
              submitBtn.style.background = '';
              submitBtn.disabled = false;
              contactForm.reset();
            }, 3000);
          }
        }
      });

      // Clear errors on input
      contactForm.addEventListener('input', function (e) {
        var field = e.target;
        if (field.classList.contains('error') || field.classList.contains('invalid')) {
          field.classList.remove('error', 'invalid');
          var formGroup = field.closest('.form-group');
          if (formGroup) {
            var errorEl = formGroup.querySelector('.form-group__error');
            if (errorEl) errorEl.remove();
          }
        }
      });
    }

    // Real-time validation feedback for all form inputs
    var allInputs = document.querySelectorAll('.form-group__input, .form-group__textarea');
    allInputs.forEach(function (input) {
      input.addEventListener('blur', function () {
        var value = input.value.trim();

        // Clear previous error for this field
        input.classList.remove('error', 'invalid');
        var formGroup = input.closest('.form-group');
        if (formGroup) {
          var existingError = formGroup.querySelector('.form-group__error');
          if (existingError) existingError.remove();
        }

        if (input.hasAttribute('required') && !value) {
          input.classList.add('error', 'invalid');
          if (formGroup) {
            var errorEl = document.createElement('span');
            errorEl.className = 'form-group__error';
            errorEl.textContent = 'This field is required';
            errorEl.style.cssText = 'color: #dc2626; font-size: 0.75rem; margin-top: 4px; display: block;';
            formGroup.appendChild(errorEl);
          }
        } else if (input.type === 'email' && value && !isValidEmail(value)) {
          input.classList.add('error', 'invalid');
          if (formGroup) {
            var errorEl2 = document.createElement('span');
            errorEl2.className = 'form-group__error';
            errorEl2.textContent = 'Please enter a valid email address';
            errorEl2.style.cssText = 'color: #dc2626; font-size: 0.75rem; margin-top: 4px; display: block;';
            formGroup.appendChild(errorEl2);
          }
        } else if (value) {
          input.classList.add('valid');
        }
      });

      // Remove error state on focus
      input.addEventListener('focus', function () {
        input.classList.remove('error', 'invalid');
        var formGroup = input.closest('.form-group');
        if (formGroup) {
          var existingError = formGroup.querySelector('.form-group__error');
          if (existingError) existingError.remove();
        }
      });
    });
  };

  /* --------------------------------------------------------
     BONUS FEATURES (from original site)
     These support the existing HTML/CSS but weren't in the
     15-item list — they are kept for full site functionality.
     -------------------------------------------------------- */

  // Particle system for hero sections
  const initParticles = function () {
    var heroSection = document.querySelector('.hero') || document.querySelector('.page-hero');
    if (!heroSection) return;

    var container = heroSection.querySelector('.hero__particles');
    if (!container) return;

    var particleCount = Math.min(Math.max(Math.floor(window.innerWidth / 60), 15), 30);

    var styleId = 'hero-particle-styles';
    if (!document.getElementById(styleId)) {
      var style = document.createElement('style');
      style.id = styleId;
      style.textContent =
        '@keyframes particleFloat {' +
          '0% { transform: translateY(0) translateX(0) scale(1); opacity: 0; }' +
          '10% { opacity: 1; }' +
          '50% { opacity: 0.6; }' +
          '90% { opacity: 0.1; }' +
          '100% { transform: translateY(-100vh) translateX(var(--drift)) scale(0.3); opacity: 0; }' +
        '}' +
        '.hero__particle--dynamic {' +
          'position: absolute;' +
          'width: var(--size);' +
          'height: var(--size);' +
          'background: radial-gradient(circle, rgba(197,165,90,0.8), rgba(197,165,90,0));' +
          'border-radius: 50%;' +
          'pointer-events: none;' +
          'animation: particleFloat var(--duration) var(--delay) ease-out infinite;' +
          'will-change: transform, opacity;' +
        '}';
      document.head.appendChild(style);
    }

    for (var i = 0; i < particleCount; i++) {
      var particle = document.createElement('div');
      particle.classList.add('hero__particle--dynamic');

      var size = Math.random() * 5 + 2;
      var left = Math.random() * 100;
      var duration = Math.random() * 6 + 6;
      var delay = Math.random() * 8;
      var drift = (Math.random() - 0.5) * 100;
      var bottom = Math.random() * 30;

      particle.style.cssText =
        '--size:' + size + 'px;' +
        '--duration:' + duration + 's;' +
        '--delay:' + delay + 's;' +
        '--drift:' + drift + 'px;' +
        'left:' + left + '%;' +
        'bottom:' + bottom + '%;';

      container.appendChild(particle);
    }
  };

  // Hero entrance animation (staggered reveal)
  const initHeroAnimation = function () {
    var heroSection = document.querySelector('.hero');
    if (!heroSection) return;

    var elements = [
      { sel: '.hero__arabic', delay: 0 },
      { sel: '.hero__badge', delay: 200 },
      { sel: '.hero__title', delay: 400 },
      { sel: '.hero__subtitle', delay: 600 },
      { sel: '.hero__buttons .btn', delay: 800, stagger: true },
      { sel: '.hero__scroll-indicator', delay: 1000 }
    ];

    elements.forEach(function (item) {
      var els = heroSection.querySelectorAll(item.sel);
      els.forEach(function (el, i) {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        setTimeout(function () {
          el.style.opacity = '1';
          el.style.transform = 'translateY(0)';
        }, item.delay + (item.stagger ? i * 150 : 0) + 1000);
      });
    });

    // Apply gold text shimmer to hero title
    var heroTitle = heroSection.querySelector('.hero__title');
    if (heroTitle) {
      heroTitle.classList.add('animate-textShimmer');
    }
  };

  // Page hero entrance animation
  const initPageHeroAnimation = function () {
    var pageHero = document.querySelector('.page-hero');
    if (!pageHero) return;

    var title = pageHero.querySelector('.page-hero__title');
    var breadcrumb = pageHero.querySelector('.page-hero__breadcrumb');

    if (title) {
      title.style.opacity = '0';
      title.style.transform = 'translateY(20px)';
      title.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
      setTimeout(function () {
        title.style.opacity = '1';
        title.style.transform = 'translateY(0)';
      }, 600);
    }

    if (breadcrumb) {
      breadcrumb.style.opacity = '0';
      breadcrumb.style.transition = 'opacity 0.6s ease';
      setTimeout(function () {
        breadcrumb.style.opacity = '1';
      }, 900);
    }
  };

  // Testimonials carousel (Swiper or custom fallback)
  const initTestimonialsCarousel = function () {
    var section = document.querySelector('.testimonials');
    if (!section) return;

    // Try Swiper
    if (typeof Swiper !== 'undefined') {
      var swiperContainer = section.querySelector('.swiper');
      if (swiperContainer) {
        new Swiper(swiperContainer, {
          autoplay: { delay: 5000, disableOnInteraction: false },
          pagination: { el: '.swiper-pagination', clickable: true },
          loop: true,
          slidesPerView: 1,
          spaceBetween: 30,
          breakpoints: {
            768: { slidesPerView: 2 },
            1024: { slidesPerView: 3 }
          }
        });
        return;
      }
    }

    // Custom carousel fallback
    var track = section.querySelector('.testimonials__track');
    var cards = section.querySelectorAll('.testimonial-card');
    var prevBtn = section.querySelector('.testimonials__nav-btn--prev');
    var nextBtn = section.querySelector('.testimonials__nav-btn--next');
    var pagination = section.querySelector('.testimonials__pagination');

    if (!track || cards.length === 0) return;

    var currentIndex = 0;
    var autoplayTimer = null;

    var createBullets = function () {
      if (!pagination) return;
      pagination.innerHTML = '';
      for (var i = 0; i < cards.length; i++) {
        var bullet = document.createElement('button');
        bullet.classList.add('testimonials__bullet');
        if (i === 0) bullet.classList.add('testimonials__bullet--active');
        bullet.setAttribute('aria-label', 'Go to testimonial ' + (i + 1));
        bullet.addEventListener('click', (function (idx) {
          return function () { goToSlide(idx); };
        })(i));
        pagination.appendChild(bullet);
      }
    };

    var updateBullets = function () {
      if (!pagination) return;
      var bullets = pagination.querySelectorAll('.testimonials__bullet');
      bullets.forEach(function (bullet, i) {
        bullet.classList.toggle('testimonials__bullet--active', i === currentIndex);
      });
    };

    var goToSlide = function (index) {
      currentIndex = ((index % cards.length) + cards.length) % cards.length;
      var cardWidth = cards[0].offsetWidth;
      var gap = parseInt(getComputedStyle(track).gap) || 24;
      var offset = currentIndex * (cardWidth + gap);
      track.style.transform = 'translateX(-' + offset + 'px)';
      updateBullets();
    };

    var startAutoplay = function () {
      stopAutoplay();
      autoplayTimer = setInterval(function () { goToSlide(currentIndex + 1); }, 5000);
    };

    var stopAutoplay = function () {
      if (autoplayTimer) { clearInterval(autoplayTimer); autoplayTimer = null; }
    };

    if (prevBtn) prevBtn.addEventListener('click', function () { goToSlide(currentIndex - 1); startAutoplay(); });
    if (nextBtn) nextBtn.addEventListener('click', function () { goToSlide(currentIndex + 1); startAutoplay(); });

    section.addEventListener('mouseenter', stopAutoplay);
    section.addEventListener('mouseleave', startAutoplay);

    createBullets();
    startAutoplay();
  };

  // Countdown timer for departure dates
  const initCountdown = function () {
    var countdownElements = document.querySelectorAll('[data-countdown]');
    if (countdownElements.length === 0) return;

    countdownElements.forEach(function (el) {
      var targetDate = el.getAttribute('data-countdown');
      if (!targetDate) return;

      var updateCountdown = function () {
        var now = new Date();
        var target = new Date(targetDate);
        var diff = target - now;

        if (diff <= 0) {
          el.textContent = 'Departed';
          return;
        }

        var days = Math.floor(diff / (1000 * 60 * 60 * 24));
        var hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        var minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        var seconds = Math.floor((diff % (1000 * 60)) / 1000);

        var format = el.getAttribute('data-countdown-format') || 'days';

        if (format === 'full') {
          el.innerHTML =
            '<span class="countdown__days">' + days + '<small>Days</small></span>' +
            '<span class="countdown__separator">:</span>' +
            '<span class="countdown__hours">' + String(hours).padStart(2, '0') + '<small>Hrs</small></span>' +
            '<span class="countdown__separator">:</span>' +
            '<span class="countdown__minutes">' + String(minutes).padStart(2, '0') + '<small>Min</small></span>' +
            '<span class="countdown__separator">:</span>' +
            '<span class="countdown__seconds">' + String(seconds).padStart(2, '0') + '<small>Sec</small></span>';
        } else {
          el.textContent = days + ' day' + (days !== 1 ? 's' : '') + ' away';
        }
      };

      updateCountdown();
      var format = el.getAttribute('data-countdown-format') || 'days';
      var interval = format === 'full' ? 1000 : 60000;
      setInterval(updateCountdown, interval);
    });
  };

  // Gold text shimmer animation
  const initTextShimmer = function () {
    var styleId = 'text-shimmer-style';
    if (!document.getElementById(styleId)) {
      var style = document.createElement('style');
      style.id = styleId;
      style.textContent =
        '@keyframes textShimmer {' +
          '0% { background-position: -200% center; }' +
          '100% { background-position: 200% center; }' +
        '}' +
        '.animate-textShimmer {' +
          'background: linear-gradient(90deg, var(--color-gold, #C5A55A) 0%, #f0d88a 25%, var(--color-gold, #C5A55A) 50%, #f0d88a 75%, var(--color-gold, #C5A55A) 100%);' +
          'background-size: 200% auto;' +
          '-webkit-background-clip: text;' +
          'background-clip: text;' +
          '-webkit-text-fill-color: transparent;' +
          'animation: textShimmer 4s linear infinite;' +
        '}';
      document.head.appendChild(style);
    }
  };

  // Magnetic button effect
  const initMagneticButtons = function () {
    var buttons = document.querySelectorAll('.btn--primary, .navbar__cta');
    if (buttons.length === 0) return;

    buttons.forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var rect = btn.getBoundingClientRect();
        var x = e.clientX - rect.left - rect.width / 2;
        var y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = 'translate(' + (x * 0.15) + 'px, ' + (y * 0.15) + 'px)';
      });

      btn.addEventListener('mouseleave', function () {
        btn.style.transform = '';
        btn.style.transition = 'transform 0.3s ease';
        setTimeout(function () { btn.style.transition = ''; }, 300);
      });
    });
  };

  // Scroll reveal for sections with data-reveal attribute
  const initScrollRevealData = function () {
    var revealElements = document.querySelectorAll('[data-reveal]');
    if (revealElements.length === 0) return;

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px -80px 0px' }
    );

    revealElements.forEach(function (el) { observer.observe(el); });
  };

  // Custom cursor (desktop only)
  const initCustomCursor = function () {
    if (window.innerWidth < 1024) return;
    if ('ontouchstart' in window) return;

    var cursor = document.createElement('div');
    cursor.style.cssText =
      'position: fixed;' +
      'width: 8px;' +
      'height: 8px;' +
      'background: radial-gradient(circle, var(--color-gold, #C5A55A), var(--color-gold-dark, #9E833A));' +
      'border-radius: 50%;' +
      'pointer-events: none;' +
      'z-index: 10000;' +
      'transition: transform 0.15s ease, opacity 0.15s ease;' +
      'opacity: 0;' +
      'mix-blend-mode: difference;';
    document.body.appendChild(cursor);

    var cursorVisible = false;

    document.addEventListener('mousemove', function (e) {
      if (!cursorVisible) {
        cursor.style.opacity = '1';
        cursorVisible = true;
      }
      cursor.style.left = (e.clientX - 4) + 'px';
      cursor.style.top = (e.clientY - 4) + 'px';
    });

    document.addEventListener('mouseleave', function () {
      cursor.style.opacity = '0';
      cursorVisible = false;
    });

    // Enlarge on interactive elements
    var interactiveElements = document.querySelectorAll('a, button, .btn, input, select, textarea');
    interactiveElements.forEach(function (el) {
      el.addEventListener('mouseenter', function () {
        cursor.style.transform = 'scale(3)';
        cursor.style.opacity = '0.5';
      });
      el.addEventListener('mouseleave', function () {
        cursor.style.transform = 'scale(1)';
        cursor.style.opacity = '1';
      });
    });
  };

  /* --------------------------------------------------------
     INITIALIZATION
     Initialize all modules on DOMContentLoaded.
     -------------------------------------------------------- */
  var init = function () {
    // 1. Preloader
    initPreloader();

    // 2. Navbar
    initNavbar();

    // 3. Scroll Reveal (CSS class-based)
    initScrollReveal();

    // 4. Stagger Animations
    initStaggerAnimations();

    // 5. Counter Animation
    initCounters();

    // 6. AOS Init
    initAOS();

    // 7. Back to Top
    initBackToTop();

    // 8. WhatsApp Button
    initWhatsApp();

    // 9. FAQ Accordion
    initFAQ();

    // 10. Gallery Lightbox
    initLightbox();

    // 11. Booking Form (multi-step)
    initBookingForm();

    // 12. Parallax
    initParallax();

    // 13. Smooth Scroll
    initSmoothScroll();

    // 14. Package Filter
    initPackageFilter();

    // 15. Form Validation
    initFormValidation();

    // Bonus: Site-enhancing features
    initParticles();
    initHeroAnimation();
    initPageHeroAnimation();
    initTestimonialsCarousel();
    initCountdown();
    initTextShimmer();
    initMagneticButtons();
    initScrollRevealData();

    // Custom cursor only on non-touch desktop
    if (!('ontouchstart' in window) && window.innerWidth >= 1024) {
      initCustomCursor();
    }
  };

  // Initialize on DOMContentLoaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
