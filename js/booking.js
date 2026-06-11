/* ============================================================
   OMRAH & HAJJ TRAVEL AGENCY - Booking Page JavaScript
   Multi-step form, validation, submission, date picker
   ============================================================ */

'use strict';

const BookingPage = (() => {
  /* --------------------------------------------------------
     STATE
     -------------------------------------------------------- */
  const state = {
    currentStep: 1,
    totalSteps: 4,
    formData: {
      packageType: '',
      packagePrice: '',
      packageDuration: '',
      fullName: '',
      email: '',
      phone: '',
      nationality: '',
      passportNumber: '',
      departureDate: '',
      returnDate: '',
      travelers: 1,
      roomType: 'double',
      specialRequests: ''
    },
    isSubmitting: false
  };

  /* --------------------------------------------------------
     DOM REFERENCES (populated on init)
     -------------------------------------------------------- */
  const dom = {
    form: null,
    panels: [],
    steps: [],
    connectors: [],
    prevBtn: null,
    nextBtn: null,
    submitBtn: null,
    packageCards: [],
    reviewSection: null,
    successSection: null,
    confettiContainer: null
  };

  /* --------------------------------------------------------
     1. MULTI-STEP FORM LOGIC
     -------------------------------------------------------- */
  const initMultiStepForm = () => {
    dom.form = document.querySelector('.booking-form');
    if (!dom.form) return;

    dom.panels = Array.from(dom.form.querySelectorAll('.booking-form__panel'));
    dom.steps = Array.from(dom.form.querySelectorAll('.booking-form__step'));
    dom.connectors = Array.from(dom.form.querySelectorAll('.booking-form__step-connector'));

    const navContainer = dom.form.querySelector('.booking-form__nav');
    dom.prevBtn = navContainer?.querySelector('[data-action="prev"]');
    dom.nextBtn = navContainer?.querySelector('[data-action="next"]');
    dom.submitBtn = navContainer?.querySelector('[data-action="submit"]');

    dom.reviewSection = dom.form.querySelector('[data-step="review"]');
    dom.successSection = dom.form.querySelector('.booking-form__success');
    dom.confettiContainer = dom.form.querySelector('.booking-form__confetti');

    // Navigation button handlers
    if (dom.nextBtn) {
      dom.nextBtn.addEventListener('click', handleNext);
    }
    if (dom.prevBtn) {
      dom.prevBtn.addEventListener('click', handlePrev);
    }
    if (dom.submitBtn) {
      dom.submitBtn.addEventListener('click', handleSubmit);
    }

    // Set initial state
    updateFormUI();
  };

  const handleNext = () => {
    if (state.currentStep >= state.totalSteps) return;

    // Validate current step before advancing
    if (!validateStep(state.currentStep)) return;

    state.currentStep++;
    updateFormUI();

    // If moving to review step, populate review
    if (state.currentStep === state.totalSteps) {
      populateReviewSummary();
    }

    // Scroll to top of form
    dom.form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handlePrev = () => {
    if (state.currentStep <= 1) return;

    state.currentStep--;
    updateFormUI();
    dom.form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const updateFormUI = () => {
    const { currentStep, totalSteps } = state;

    // --- Update panels (slide transition) ---
    dom.panels.forEach((panel, index) => {
      const stepNumber = index + 1;
      const isActive = stepNumber === currentStep;
      const offset = stepNumber - currentStep;

      panel.classList.toggle('booking-form__panel--active', isActive);
      panel.style.transform = `translateX(${offset * 100}%)`;
      panel.style.opacity = isActive ? '1' : '0';
      panel.style.pointerEvents = isActive ? '' : 'none';
      panel.style.position = stepNumber === currentStep ? 'relative' : 'absolute';
      panel.style.top = stepNumber === currentStep ? '0' : '0';
      panel.style.left = '0';
      panel.style.width = '100%';
    });

    // --- Update progress bar steps ---
    dom.steps.forEach((step, index) => {
      const stepNumber = index + 1;
      step.classList.remove('booking-form__step--active', 'booking-form__step--completed');

      if (stepNumber < currentStep) {
        step.classList.add('booking-form__step--completed');
      } else if (stepNumber === currentStep) {
        step.classList.add('booking-form__step--active');
      }
    });

    // --- Update connectors ---
    dom.connectors.forEach((connector, index) => {
      connector.classList.toggle('booking-form__step-connector--active', index < currentStep - 1);
    });

    // --- Update navigation buttons ---
    if (dom.prevBtn) {
      dom.prevBtn.style.display = currentStep === 1 ? 'none' : '';
    }
    if (dom.nextBtn) {
      dom.nextBtn.style.display = currentStep >= totalSteps ? 'none' : '';
    }
    if (dom.submitBtn) {
      dom.submitBtn.style.display = currentStep === totalSteps ? '' : 'none';
    }
  };

  /* --------------------------------------------------------
     2. PACKAGE TYPE SELECTION
     -------------------------------------------------------- */
  const initPackageSelection = () => {
    dom.packageCards = Array.from(document.querySelectorAll('.booking-package'));

    if (dom.packageCards.length === 0) return;

    dom.packageCards.forEach((card) => {
      card.addEventListener('click', () => {
        selectPackage(card);
      });

      // Keyboard support
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'radio');
      card.setAttribute('aria-checked', 'false');

      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectPackage(card);
        }
      });
    });
  };

  const selectPackage = (card) => {
    // Deselect all
    dom.packageCards.forEach((c) => {
      c.classList.remove('booking-package--selected');
      c.setAttribute('aria-checked', 'false');
    });

    // Select clicked
    card.classList.add('booking-package--selected');
    card.setAttribute('aria-checked', 'true');

    // Store selection
    state.formData.packageType = card.getAttribute('data-package') ||
                                  card.querySelector('.booking-package__name')?.textContent.trim() || '';
    state.formData.packagePrice = card.getAttribute('data-price') ||
                                  card.querySelector('.booking-package__price')?.textContent.trim() || '';
    state.formData.packageDuration = card.getAttribute('data-duration') ||
                                    card.querySelector('.booking-package__duration')?.textContent.trim() || '';

    // Clear any error state on package selection
    clearFieldError(document.querySelector('.booking-form__packages'));
  };

  /* --------------------------------------------------------
     3. FORM VALIDATION
     -------------------------------------------------------- */
  const validators = {
    required: (value) => {
      if (typeof value === 'string') return value.trim().length > 0;
      return value !== null && value !== undefined;
    },
    email: (value) => {
      if (!value) return false;
      return /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/.test(value.trim());
    },
    phone: (value) => {
      if (!value) return false;
      // Accepts various international formats
      return /^[\+]?[\d\s\-\(\)]{7,15}$/.test(value.trim());
    },
    minLength: (value, min) => value && value.trim().length >= min,
    date: (value) => {
      if (!value) return false;
      const date = new Date(value);
      return !isNaN(date.getTime());
    },
    futureDate: (value) => {
      if (!value) return false;
      const date = new Date(value);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return date >= today;
    }
  };

  const validateStep = (stepNumber) => {
    let isValid = true;
    let firstInvalidEl = null;

    switch (stepNumber) {
      case 1:
        isValid = validateStep1();
        break;
      case 2:
        isValid = validateStep2();
        break;
      case 3:
        isValid = validateStep3();
        break;
      case 4:
        isValid = validateStep4();
        break;
    }

    if (!isValid && firstInvalidEl) {
      firstInvalidEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    return isValid;
  };

  const validateStep1 = () => {
    // Package selection
    if (!state.formData.packageType) {
      const packagesContainer = document.querySelector('.booking-form__packages');
      if (packagesContainer) {
        showFieldError(packagesContainer, 'Please select a package to continue');
      }
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    let isValid = true;

    // Full name
    const fullName = document.querySelector('[name="fullName"]');
    if (fullName) {
      state.formData.fullName = fullName.value;
      if (!validators.required(fullName.value)) {
        showFieldError(fullName, 'Full name is required');
        isValid = false;
      } else if (!validators.minLength(fullName.value, 2)) {
        showFieldError(fullName, 'Name must be at least 2 characters');
        isValid = false;
      } else {
        showFieldSuccess(fullName);
      }
    }

    // Email
    const email = document.querySelector('[name="email"]');
    if (email) {
      state.formData.email = email.value;
      if (!validators.required(email.value)) {
        showFieldError(email, 'Email address is required');
        isValid = false;
      } else if (!validators.email(email.value)) {
        showFieldError(email, 'Please enter a valid email address');
        isValid = false;
      } else {
        showFieldSuccess(email);
      }
    }

    // Phone
    const phone = document.querySelector('[name="phone"]');
    if (phone) {
      state.formData.phone = phone.value;
      if (!validators.required(phone.value)) {
        showFieldError(phone, 'Phone number is required');
        isValid = false;
      } else if (!validators.phone(phone.value)) {
        showFieldError(phone, 'Please enter a valid phone number');
        isValid = false;
      } else {
        showFieldSuccess(phone);
      }
    }

    // Nationality (optional but if present, validate)
    const nationality = document.querySelector('[name="nationality"]');
    if (nationality) {
      state.formData.nationality = nationality.value;
    }

    return isValid;
  };

  const validateStep3 = () => {
    let isValid = true;

    // Passport number
    const passportNumber = document.querySelector('[name="passportNumber"]');
    if (passportNumber) {
      state.formData.passportNumber = passportNumber.value;
      if (!validators.required(passportNumber.value)) {
        showFieldError(passportNumber, 'Passport number is required');
        isValid = false;
      } else if (!validators.minLength(passportNumber.value, 5)) {
        showFieldError(passportNumber, 'Please enter a valid passport number');
        isValid = false;
      } else {
        showFieldSuccess(passportNumber);
      }
    }

    // Departure date
    const departureDate = document.querySelector('[name="departureDate"]');
    if (departureDate) {
      state.formData.departureDate = departureDate.value;
      if (!validators.required(departureDate.value)) {
        showFieldError(departureDate, 'Departure date is required');
        isValid = false;
      } else if (!validators.futureDate(departureDate.value)) {
        showFieldError(departureDate, 'Departure date must be today or later');
        isValid = false;
      } else {
        showFieldSuccess(departureDate);
      }
    }

    // Return date
    const returnDate = document.querySelector('[name="returnDate"]');
    if (returnDate) {
      state.formData.returnDate = returnDate.value;
      if (returnDate.value && departureDate && departureDate.value) {
        const depDate = new Date(departureDate.value);
        const retDate = new Date(returnDate.value);
        if (retDate <= depDate) {
          showFieldError(returnDate, 'Return date must be after departure date');
          isValid = false;
        } else {
          showFieldSuccess(returnDate);
        }
      }
    }

    // Number of travelers
    const travelers = document.querySelector('[name="travelers"]');
    if (travelers) {
      state.formData.travelers = parseInt(travelers.value, 10) || 1;
    }

    // Room type
    const roomType = document.querySelector('[name="roomType"]');
    if (roomType) {
      state.formData.roomType = roomType.value;
    }

    // Special requests (optional)
    const specialRequests = document.querySelector('[name="specialRequests"]');
    if (specialRequests) {
      state.formData.specialRequests = specialRequests.value;
    }

    return isValid;
  };

  const validateStep4 = () => {
    // Review step — everything should already be validated
    return true;
  };

  /* --- Error / Success Display --- */
  const showFieldError = (field, message) => {
    const group = field.closest('.form-group') || field.parentElement;

    // Add error class to input
    if (field.classList.contains('form-input') || field.classList.contains('form-select') || field.classList.contains('form-textarea')) {
      field.classList.add('form-input--error');
      field.classList.remove('form-input--success');
    }

    // Remove existing error message
    const existingError = group.querySelector('.form-error');
    if (existingError) existingError.remove();

    // Add error message
    const errorEl = document.createElement('div');
    errorEl.classList.add('form-error');
    errorEl.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg> ${message}`;
    group.appendChild(errorEl);

    // Shake animation
    field.classList.add('animate-shake');
    field.addEventListener('animationend', () => {
      field.classList.remove('animate-shake');
    }, { once: true });
  };

  const showFieldSuccess = (field) => {
    const group = field.closest('.form-group') || field.parentElement;

    if (field.classList.contains('form-input') || field.classList.contains('form-select') || field.classList.contains('form-textarea')) {
      field.classList.remove('form-input--error');
      field.classList.add('form-input--success');
    }

    // Remove existing error
    const existingError = group.querySelector('.form-error');
    if (existingError) existingError.remove();

    // Add success checkmark
    const existingSuccess = group.querySelector('.form-success');
    if (!existingSuccess) {
      const successEl = document.createElement('div');
      successEl.classList.add('form-success');
      successEl.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg> Valid`;
      group.appendChild(successEl);
    }
  };

  const clearFieldError = (field) => {
    if (!field) return;
    const group = field.closest('.form-group') || field.parentElement;

    if (field.classList) {
      field.classList.remove('form-input--error');
    }

    const existingError = group?.querySelector('.form-error');
    if (existingError) existingError.remove();
  };

  /* --------------------------------------------------------
     4. REVIEW SUMMARY
     -------------------------------------------------------- */
  const populateReviewSummary = () => {
    const reviewContainer = document.querySelector('[data-review-content]');
    if (!reviewContainer) return;

    const { formData } = state;

    const formatLabel = (key) => {
      const labels = {
        packageType: 'Package',
        packagePrice: 'Price',
        packageDuration: 'Duration',
        fullName: 'Full Name',
        email: 'Email',
        phone: 'Phone',
        nationality: 'Nationality',
        passportNumber: 'Passport Number',
        departureDate: 'Departure Date',
        returnDate: 'Return Date',
        travelers: 'Number of Travelers',
        roomType: 'Room Type',
        specialRequests: 'Special Requests'
      };
      return labels[key] || key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase());
    };

    const formatValue = (key, value) => {
      if (!value) return '—';
      if (key === 'departureDate' || key === 'returnDate') {
        return new Date(value).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
      }
      if (key === 'travelers') {
        return `${value} traveler${value > 1 ? 's' : ''}`;
      }
      if (key === 'roomType') {
        const roomLabels = {
          single: 'Single Room',
          double: 'Double Room',
          triple: 'Triple Room',
          suite: 'VIP Suite'
        };
        return roomLabels[value] || value;
      }
      return value;
    };

    const reviewFields = [
      'packageType', 'packageDuration', 'packagePrice',
      'fullName', 'email', 'phone', 'nationality',
      'passportNumber', 'departureDate', 'returnDate',
      'travelers', 'roomType', 'specialRequests'
    ];

    reviewContainer.innerHTML = reviewFields.map((key) => {
      const value = formData[key];
      if (!value && key !== 'specialRequests') return '';

      return `
        <div class="review-row">
          <span class="review-row__label">${formatLabel(key)}</span>
          <span class="review-row__value">${formatValue(key, value)}</span>
        </div>
      `;
    }).join('');
  };

  /* --------------------------------------------------------
     5. FORM SUBMISSION
     -------------------------------------------------------- */
  const handleSubmit = async () => {
    if (state.isSubmitting) return;

    state.isSubmitting = true;

    // Show loading state
    if (dom.submitBtn) {
      dom.submitBtn.disabled = true;
      dom.submitBtn.innerHTML = `
        <svg class="animate-spin" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 12a9 9 0 11-6.219-8.56"/>
        </svg>
        Processing...
      `;
    }

    // Simulate submission (2 seconds)
    await new Promise((resolve) => setTimeout(resolve, 2000));

    state.isSubmitting = false;

    // Show success state
    showSuccessState();
  };

  const showSuccessState = () => {
    // Hide form panels and nav
    dom.panels.forEach((panel) => {
      panel.style.display = 'none';
    });

    const navContainer = dom.form.querySelector('.booking-form__nav');
    if (navContainer) navContainer.style.display = 'none';

    // Hide progress
    const progress = dom.form.querySelector('.booking-form__progress');
    if (progress) progress.style.display = 'none';

    // Show success section
    if (dom.successSection) {
      dom.successSection.classList.add('booking-form__success--active');
      dom.successSection.style.display = '';

      // Update booking reference
      const refEl = dom.successSection.querySelector('[data-booking-ref]');
      if (refEl) {
        refEl.textContent = generateBookingRef();
      }
    }

    // Trigger confetti
    createConfetti();

    // Add reset option
    const resetBtn = dom.successSection?.querySelector('[data-action="reset"]');
    if (resetBtn) {
      resetBtn.addEventListener('click', resetForm);
    } else {
      // Create reset button if not in HTML
      const resetBtnEl = document.createElement('button');
      resetBtnEl.type = 'button';
      resetBtnEl.className = 'btn btn--outline';
      resetBtnEl.textContent = 'Book Another Package';
      resetBtnEl.setAttribute('data-action', 'reset');
      resetBtnEl.addEventListener('click', resetForm);

      if (dom.successSection) {
        dom.successSection.appendChild(resetBtnEl);
      }
    }
  };

  const generateBookingRef = () => {
    const prefix = 'OH';
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `${prefix}-${timestamp}-${random}`;
  };

  const createConfetti = () => {
    const container = dom.confettiContainer;
    if (!container) return;

    container.innerHTML = '';
    container.style.display = 'block';

    const colors = ['#C5A55A', '#0C4B33', '#F0D88A', '#D4AF37', '#1A6B4A', '#FFFFFF'];
    const shapes = ['square', 'rectangle', 'circle'];
    const pieceCount = 50;

    for (let i = 0; i < pieceCount; i++) {
      const piece = document.createElement('div');
      piece.classList.add('booking-form__confetti-piece');

      const color = colors[Math.floor(Math.random() * colors.length)];
      const shape = shapes[Math.floor(Math.random() * shapes.length)];
      const left = Math.random() * 100;
      const size = Math.random() * 8 + 4;
      const delay = Math.random() * 1;
      const duration = Math.random() * 2 + 2;

      piece.style.cssText = `
        left: ${left}%;
        width: ${shape === 'rectangle' ? size * 2 : size}px;
        height: ${size}px;
        background-color: ${color};
        border-radius: ${shape === 'circle' ? '50%' : '0'};
        animation-delay: ${delay}s;
        animation-duration: ${duration}s;
      `;

      // Use swirl animation for some pieces
      if (Math.random() > 0.5) {
        piece.classList.add('animate-confettiFallSwirl');
        piece.classList.remove('animate-confettiFall');
      }

      container.appendChild(piece);
    }

    // Clean up confetti after animation
    setTimeout(() => {
      container.style.display = 'none';
      container.innerHTML = '';
    }, 5000);
  };

  const resetForm = () => {
    // Reset state
    state.currentStep = 1;
    state.isSubmitting = false;
    state.formData = {
      packageType: '',
      packagePrice: '',
      packageDuration: '',
      fullName: '',
      email: '',
      phone: '',
      nationality: '',
      passportNumber: '',
      departureDate: '',
      returnDate: '',
      travelers: 1,
      roomType: 'double',
      specialRequests: ''
    };

    // Reset form inputs
    if (dom.form) {
      dom.form.reset();
    }

    // Reset all input states
    dom.form?.querySelectorAll('.form-input, .form-select, .form-textarea').forEach((input) => {
      input.classList.remove('form-input--error', 'form-input--success');
    });

    // Remove error/success messages
    dom.form?.querySelectorAll('.form-error, .form-success').forEach((el) => el.remove());

    // Reset package selection
    dom.packageCards.forEach((card) => {
      card.classList.remove('booking-package--selected');
      card.setAttribute('aria-checked', 'false');
    });

    // Show form panels and nav
    dom.panels.forEach((panel) => {
      panel.style.display = '';
    });

    const navContainer = dom.form?.querySelector('.booking-form__nav');
    if (navContainer) navContainer.style.display = '';

    const progress = dom.form?.querySelector('.booking-form__progress');
    if (progress) progress.style.display = '';

    // Hide success section
    if (dom.successSection) {
      dom.successSection.classList.remove('booking-form__success--active');
      dom.successSection.style.display = 'none';
    }

    // Reset submit button
    if (dom.submitBtn) {
      dom.submitBtn.disabled = false;
      dom.submitBtn.innerHTML = 'Confirm Booking';
      dom.submitBtn.style.display = 'none';
    }

    updateFormUI();
    dom.form?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  /* --------------------------------------------------------
     6. DATE PICKER
     -------------------------------------------------------- */
  const initDatePicker = () => {
    const dateInputs = document.querySelectorAll('input[type="date"]');
    if (dateInputs.length === 0) return;

    // Set minimum date to today
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    dateInputs.forEach((input) => {
      // Set min date to today
      input.setAttribute('min', todayStr);

      // Add change handler to update form state
      input.addEventListener('change', (e) => {
        const name = e.target.getAttribute('name');
        if (name && state.formData.hasOwnProperty(name)) {
          state.formData[name] = e.target.value;
        }

        // Validate date in real-time
        clearFieldError(e.target);

        if (e.target.value) {
          if (name === 'departureDate' && !validators.futureDate(e.target.value)) {
            showFieldError(e.target, 'Departure date must be today or later');
          } else if (name === 'returnDate') {
            const depInput = document.querySelector('[name="departureDate"]');
            if (depInput && depInput.value) {
              const depDate = new Date(depInput.value);
              const retDate = new Date(e.target.value);
              if (retDate <= depDate) {
                showFieldError(e.target, 'Return date must be after departure date');
              } else {
                showFieldSuccess(e.target);
                showFieldSuccess(depInput);
              }
            }
          } else {
            showFieldSuccess(e.target);
          }
        }
      });
    });

    // Set departure date min to today
    const departureInput = document.querySelector('[name="departureDate"]');
    if (departureInput) {
      departureInput.setAttribute('min', todayStr);
    }

    // Set return date min dynamically based on departure
    if (departureInput) {
      departureInput.addEventListener('change', (e) => {
        const returnInput = document.querySelector('[name="returnDate"]');
        if (returnInput && e.target.value) {
          const depDate = new Date(e.target.value);
          const nextDay = new Date(depDate);
          nextDay.setDate(nextDay.getDate() + 1);
          returnInput.setAttribute('min', nextDay.toISOString().split('T')[0]);

          // Clear return if it's before new min
          if (returnInput.value && new Date(returnInput.value) <= depDate) {
            returnInput.value = '';
            state.formData.returnDate = '';
          }
        }
      });
    }
  };

  /* --------------------------------------------------------
     7. REAL-TIME FORM VALIDATION (on blur / input)
     -------------------------------------------------------- */
  const initRealTimeValidation = () => {
    // Validate on blur
    document.addEventListener('focusout', (e) => {
      const { target } = e;
      if (!target.matches('.form-input, .form-select, .form-textarea')) return;
      if (!target.getAttribute('name')) return;

      validateFieldRealTime(target);
    });

    // Clear error on input
    document.addEventListener('input', (e) => {
      const { target } = e;
      if (!target.matches('.form-input, .form-select, .form-textarea')) return;

      // Remove error state while typing
      target.classList.remove('form-input--error');
      const group = target.closest('.form-group');
      const errorEl = group?.querySelector('.form-error');
      if (errorEl) errorEl.remove();
    });
  };

  const validateFieldRealTime = (field) => {
    const name = field.getAttribute('name');
    const value = field.value;

    switch (name) {
      case 'fullName':
        if (!validators.required(value)) {
          showFieldError(field, 'Full name is required');
        } else if (!validators.minLength(value, 2)) {
          showFieldError(field, 'Name must be at least 2 characters');
        } else {
          showFieldSuccess(field);
          state.formData.fullName = value;
        }
        break;

      case 'email':
        if (!validators.required(value)) {
          showFieldError(field, 'Email address is required');
        } else if (!validators.email(value)) {
          showFieldError(field, 'Please enter a valid email address');
        } else {
          showFieldSuccess(field);
          state.formData.email = value;
        }
        break;

      case 'phone':
        if (!validators.required(value)) {
          showFieldError(field, 'Phone number is required');
        } else if (!validators.phone(value)) {
          showFieldError(field, 'Please enter a valid phone number');
        } else {
          showFieldSuccess(field);
          state.formData.phone = value;
        }
        break;

      case 'passportNumber':
        if (!validators.required(value)) {
          showFieldError(field, 'Passport number is required');
        } else if (!validators.minLength(value, 5)) {
          showFieldError(field, 'Please enter a valid passport number');
        } else {
          showFieldSuccess(field);
          state.formData.passportNumber = value;
        }
        break;

      default:
        // Store value even if no specific validation
        if (state.formData.hasOwnProperty(name)) {
          state.formData[name] = value;
        }
        break;
    }
  };

  /* --------------------------------------------------------
     8. TRAVELERS COUNTER
     -------------------------------------------------------- */
  const initTravelersCounter = () => {
    const travelersInput = document.querySelector('[name="travelers"]');
    if (!travelersInput) return;

    const minusBtn = document.querySelector('[data-action="decrement-travelers"]');
    const plusBtn = document.querySelector('[data-action="increment-travelers"]');
    const display = document.querySelector('[data-display="travelers"]');

    if (minusBtn) {
      minusBtn.addEventListener('click', () => {
        const current = parseInt(travelersInput.value, 10) || 1;
        const newVal = Math.max(1, current - 1);
        travelersInput.value = newVal;
        state.formData.travelers = newVal;
        if (display) display.textContent = newVal;
      });
    }

    if (plusBtn) {
      plusBtn.addEventListener('click', () => {
        const current = parseInt(travelersInput.value, 10) || 1;
        const newVal = Math.min(20, current + 1);
        travelersInput.value = newVal;
        state.formData.travelers = newVal;
        if (display) display.textContent = newVal;
      });
    }
  };

  /* --------------------------------------------------------
     9. ROOM TYPE SELECTION
     -------------------------------------------------------- */
  const initRoomTypeSelection = () => {
    const roomCards = document.querySelectorAll('[data-room-type]');
    if (roomCards.length === 0) return;

    roomCards.forEach((card) => {
      card.addEventListener('click', () => {
        roomCards.forEach((c) => c.classList.remove('room-card--selected'));
        card.classList.add('room-card--selected');

        const roomInput = document.querySelector('[name="roomType"]');
        if (roomInput) {
          roomInput.value = card.getAttribute('data-room-type');
          state.formData.roomType = card.getAttribute('data-room-type');
        }
      });

      card.setAttribute('tabindex', '0');
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          card.click();
        }
      });
    });
  };

  /* --------------------------------------------------------
     INIT
     -------------------------------------------------------- */
  const init = () => {
    // Only run on booking page
    const isBookingPage = document.querySelector('.booking-form') !== null ||
                          window.location.pathname.includes('booking');

    if (!isBookingPage) return;

    initMultiStepForm();
    initPackageSelection();
    initDatePicker();
    initRealTimeValidation();
    initTravelersCounter();
    initRoomTypeSelection();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return {
    validateStep,
    resetForm,
    getState: () => ({ ...state })
  };
})();
