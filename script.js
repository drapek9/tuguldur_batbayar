/**
 * Tuguldur Batbayar – Personal Brand Website
 * Main JavaScript
 *
 * Features:
 * - Sticky navigation
 * - Mobile hamburger menu
 * - Active nav link highlighting
 * - Scroll reveal animations (Intersection Observer)
 * - Testimonial carousel
 * - FAQ accordion
 * - Subtle parallax
 * - Scroll to top button
 * - Form validation
 *
 * Future extensions:
 * - i18n: Replace text via data-i18n attributes
 * - CMS: Fetch blog/listings from API
 * - Analytics: GA4, Meta Pixel hooks in trackEvent()
 * - Maxis sync: Load properties from external endpoint
 */

(function () {
  'use strict';

  /* ==========================================================================
     Utility Functions
     ========================================================================== */

  /**
   * Debounce function for performance
   */
  function debounce(fn, delay) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  /**
   * Check if user prefers reduced motion
   */
  function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /**
   * Analytics event tracking placeholder
   * Ready for Google Analytics 4 / Meta Pixel integration
   */
  function trackEvent(eventName, params) {
    // Future: gtag('event', eventName, params);
    // Future: fbq('track', eventName, params);
    if (window.console && console.debug) {
      console.debug('[Analytics]', eventName, params || {});
    }
  }

  /* ==========================================================================
     Header & Navigation
     ========================================================================== */

  function initHeader() {
    const header = document.querySelector('.header');
    const hamburger = document.querySelector('.hamburger');
    const mobileNav = document.querySelector('.mobile-nav');
    const mobileLinks = document.querySelectorAll('.mobile-nav__link');
    let ticking = false;

    if (!header) return;

    /* Sticky header on scroll */
    function updateHeader() {
      const scrollY = window.scrollY;

      if (scrollY > 50) {
        header.classList.add('header--scrolled');
      } else {
        header.classList.remove('header--scrolled');
      }

      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        requestAnimationFrame(updateHeader);
        ticking = true;
      }
    }, { passive: true });

    /* Hamburger menu toggle */
    if (hamburger && mobileNav) {
      function toggleMenu() {
        const isOpen = hamburger.classList.toggle('hamburger--active');
        mobileNav.classList.toggle('mobile-nav--open', isOpen);
        hamburger.setAttribute('aria-expanded', isOpen);
        document.body.style.overflow = isOpen ? 'hidden' : '';
      }

      hamburger.addEventListener('click', toggleMenu);

      mobileLinks.forEach(function (link) {
        link.addEventListener('click', function () {
          if (hamburger.classList.contains('hamburger--active')) {
            toggleMenu();
          }
        });
      });

      /* Close on Escape key */
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && hamburger.classList.contains('hamburger--active')) {
          toggleMenu();
        }
      });
    }

    /* Set active nav link based on current page */
    setActiveNavLink();
  }

  /**
   * Highlight active navigation item
   */
  function setActiveNavLink() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav__link, .mobile-nav__link');

    navLinks.forEach(function (link) {
      const href = link.getAttribute('href');
      if (href === currentPage || (currentPage === '' && href === 'index.html')) {
        link.classList.add('nav__link--active', 'mobile-nav__link--active');
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  /* ==========================================================================
     Scroll Reveal Animations (Intersection Observer)
     ========================================================================== */

  function initScrollReveal() {
    if (prefersReducedMotion()) {
      document.querySelectorAll('.reveal').forEach(function (el) {
        el.classList.add('reveal--visible');
      });
      return;
    }

    const revealElements = document.querySelectorAll('.reveal');

    if (!revealElements.length) return;

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal--visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
      }
    );

    revealElements.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ==========================================================================
     Testimonial Carousel
     ========================================================================== */

  function initCarousel() {
    const carousel = document.querySelector('.testimonials');
    if (!carousel) return;

    const track = carousel.querySelector('.testimonials__track');
    const slides = track ? track.querySelectorAll(':scope > .testimonial') : [];
    const prevBtn = carousel.querySelector('.testimonials__btn--prev');
    const nextBtn = carousel.querySelector('.testimonials__btn--next');
    const dotsContainer = carousel.querySelector('.testimonials__dots');

    if (!track || !slides.length) return;

    let currentIndex = 0;
    let autoplayInterval;
    const autoplayDelay = 6000;

    /* Create dots */
    if (dotsContainer) {
      dotsContainer.innerHTML = '';
      slides.forEach(function (_, index) {
        const dot = document.createElement('button');
        dot.classList.add('testimonials__dot');
        dot.setAttribute('aria-label', 'Přejít na recenzi ' + (index + 1));
        if (index === 0) dot.classList.add('testimonials__dot--active');
        dot.addEventListener('click', function () {
          goToSlide(index);
          resetAutoplay();
        });
        dotsContainer.appendChild(dot);
      });
    }

    const dots = dotsContainer ? dotsContainer.querySelectorAll('.testimonials__dot') : [];

    function goToSlide(index) {
      currentIndex = (index + slides.length) % slides.length;
      track.style.transform = 'translateX(-' + (currentIndex * 100) + '%)';

      dots.forEach(function (dot, i) {
        dot.classList.toggle('testimonials__dot--active', i === currentIndex);
      });
    }

    function nextSlide() {
      goToSlide(currentIndex + 1);
    }

    function prevSlide() {
      goToSlide(currentIndex - 1);
    }

    function startAutoplay() {
      if (prefersReducedMotion()) return;
      autoplayInterval = setInterval(nextSlide, autoplayDelay);
    }

    function resetAutoplay() {
      clearInterval(autoplayInterval);
      startAutoplay();
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { prevSlide(); resetAutoplay(); });
    if (nextBtn) nextBtn.addEventListener('click', function () { nextSlide(); resetAutoplay(); });

    /* Pause on hover */
    carousel.addEventListener('mouseenter', function () {
      clearInterval(autoplayInterval);
    });

    carousel.addEventListener('mouseleave', startAutoplay);

    /* Keyboard navigation */
    carousel.setAttribute('tabindex', '0');
    carousel.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { prevSlide(); resetAutoplay(); }
      if (e.key === 'ArrowRight') { nextSlide(); resetAutoplay(); }
    });

    startAutoplay();
  }

  /* ==========================================================================
     FAQ Accordion
     ========================================================================== */

  function initFAQ() {
    const faqItems = document.querySelectorAll('.faq__item');
    if (!faqItems.length) return;

    faqItems.forEach(function (item) {
      const question = item.querySelector('.faq__question');
      const answer = item.querySelector('.faq__answer');

      if (!question || !answer) return;

      question.setAttribute('aria-expanded', 'false');
      answer.setAttribute('aria-hidden', 'true');
      answer.id = answer.id || 'faq-answer-' + Math.random().toString(36).substr(2, 9);
      question.setAttribute('aria-controls', answer.id);

      question.addEventListener('click', function () {
        const isOpen = item.classList.contains('faq__item--open');

        /* Close all other items */
        faqItems.forEach(function (otherItem) {
          if (otherItem !== item) {
            otherItem.classList.remove('faq__item--open');
            otherItem.querySelector('.faq__question').setAttribute('aria-expanded', 'false');
            otherItem.querySelector('.faq__answer').setAttribute('aria-hidden', 'true');
          }
        });

        /* Toggle current */
        item.classList.toggle('faq__item--open', !isOpen);
        question.setAttribute('aria-expanded', !isOpen);
        answer.setAttribute('aria-hidden', isOpen);
      });
    });
  }

  /* ==========================================================================
     Subtle Parallax
     ========================================================================== */

  function initParallax() {
    if (prefersReducedMotion()) return;

    const parallaxElements = document.querySelectorAll('.parallax');
    if (!parallaxElements.length) return;

    window.addEventListener('scroll', function () {
      const scrollY = window.scrollY;

      parallaxElements.forEach(function (el) {
        const speed = parseFloat(el.dataset.speed) || 0.3;
        const rect = el.getBoundingClientRect();
        const inView = rect.top < window.innerHeight && rect.bottom > 0;

        if (inView) {
          const offset = (rect.top - window.innerHeight / 2) * speed;
          el.style.transform = 'translateY(' + offset + 'px)';
        }
      });
    }, { passive: true });
  }

  /* ==========================================================================
     Property View Switch (Nemovitosti page)
     ========================================================================== */

  function initPropertySwitch() {
    const switchEl = document.querySelector('.property-switch');
    if (!switchEl) return;

    const tabs = switchEl.querySelectorAll('[data-property-view]');
    const panelActive = document.querySelector('#panel-active');
    const panelSold = document.querySelector('#panel-sold');

    function setView(view) {
      const isSold = view === 'sold';

      tabs.forEach(function (tab) {
        const active = tab.dataset.propertyView === view;
        tab.classList.toggle('property-switch__btn--active', active);
        tab.setAttribute('aria-selected', active);
      });

      if (panelActive) panelActive.hidden = isSold;
      if (panelSold) panelSold.hidden = !isSold;

      if (isSold) {
        history.replaceState(null, '', '#prodane');
      } else if (window.location.hash === '#prodane') {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }

      trackEvent('property_view_switch', { view: view });
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        setView(tab.dataset.propertyView);
      });

      tab.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          const next = tab.dataset.propertyView === 'active' ? 'sold' : 'active';
          setView(next);
          switchEl.querySelector('[data-property-view="' + next + '"]').focus();
        }
      });
    });

    if (window.location.hash === '#prodane') {
      setView('sold');
    } else {
      setView('active');
    }
  }

  /* ==========================================================================
     Form Handling
     ========================================================================== */

  function initForms() {
    const forms = document.querySelectorAll('form[data-form]');

    forms.forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();

        if (!validateForm(form)) return;

        const formType = form.dataset.form;
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        /* Future: Send to backend API / email service */
        trackEvent('form_submit', { form: formType, data: data });

        showFormSuccess(form);
      });

      /* Real-time validation */
      const inputs = form.querySelectorAll('.form__input, .form__textarea');
      inputs.forEach(function (input) {
        input.addEventListener('blur', function () {
          validateField(input);
        });
      });
    });
  }

  /**
   * Validate entire form
   */
  function validateForm(form) {
    let isValid = true;
    const inputs = form.querySelectorAll('[required]');

    inputs.forEach(function (input) {
      if (!validateField(input)) {
        isValid = false;
      }
    });

    return isValid;
  }

  /**
   * Validate single field
   */
  function validateField(input) {
    const value = input.value.trim();
    let valid = true;
    let message = '';

    if (input.hasAttribute('required') && !value) {
      valid = false;
      message = 'Toto pole je povinné';
    }

    if (input.type === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        valid = false;
        message = 'Zadejte platný e-mail';
      }
    }

    if (input.type === 'tel' && value) {
      const phoneRegex = /^[\d\s+()-]{9,}$/;
      if (!phoneRegex.test(value)) {
        valid = false;
        message = 'Zadejte platné telefonní číslo';
      }
    }

    /* Show/hide error */
    let errorEl = input.parentElement.querySelector('.form__error');
    if (!valid) {
      if (!errorEl) {
        errorEl = document.createElement('span');
        errorEl.classList.add('form__error');
        errorEl.style.cssText = 'color:#c00;font-size:0.8125rem;margin-top:4px;';
        errorEl.setAttribute('role', 'alert');
        input.parentElement.appendChild(errorEl);
      }
      errorEl.textContent = message;
      input.style.borderColor = '#c00';
    } else {
      if (errorEl) errorEl.remove();
      input.style.borderColor = '';
    }

    return valid;
  }

  /**
   * Show success message after form submission
   */
  function showFormSuccess(form) {
    const wrapper = form.closest('.estimate-form-wrapper') || form.parentElement;
    const successHTML = `
      <div class="form-success" style="text-align:center;padding:3rem 1rem;">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="margin:0 auto 1.5rem;color:#2a2a2a;">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
          <polyline points="22 4 12 14.01 9 11.01"/>
        </svg>
        <h3 style="margin-bottom:0.5rem;">Děkujeme za váš zájem</h3>
        <p style="color:#4a4a4a;">Ozveme se vám do 24 hodin s odhadem vaší nemovitosti.</p>
      </div>
    `;

    form.style.display = 'none';
    wrapper.insertAdjacentHTML('beforeend', successHTML);
  }

  /* ==========================================================================
     Estimate Wizard (multi-step form)
     ========================================================================== */

  function initEstimateWizard() {
    const formRoot = document.getElementById('estimate-wizard');
    if (!formRoot) return;

    const steps = Array.from(formRoot.querySelectorAll('.estimate-wizard__step'));
    const progressBar = document.getElementById('estimate-progress-bar');
    let step = 0;

    const data = {
      type: '',
      city: '',
      street: '',
      ownerRole: '',
      disposition: '',
      area: '',
      ownership: '',
      name: '',
      email: '',
      phone: '',
      message: '',
      consent: false
    };

    function setStep(i) {
      step = Math.max(0, Math.min(i, steps.length - 1));
      steps.forEach(function (s, idx) {
        s.classList.toggle('is-active', idx === step);
      });
      if (progressBar) {
        progressBar.style.width = ((step + 1) / steps.length * 100) + '%';
      }
      const feedback = document.getElementById('estimate-feedback');
      if (feedback) {
        feedback.innerHTML = step === steps.length - 1
          ? '<strong>Téměř hotovo.</strong> Zkontrolujte údaje a odešlete žádost o odhad.'
          : 'Krok <strong>' + (step + 1) + '</strong> ze ' + steps.length;
      }
    }

    formRoot.querySelectorAll('[data-estimate-choice]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        formRoot.querySelectorAll('[data-estimate-choice]').forEach(function (b) {
          b.classList.remove('is-selected');
        });
        btn.classList.add('is-selected');
        data.type = btn.getAttribute('data-estimate-choice') || '';
        setTimeout(function () { setStep(1); }, 280);
      });
    });

    const next1 = document.getElementById('estimate-next-1');
    if (next1) {
      next1.addEventListener('click', function () {
        const cityInp = document.getElementById('estimate-city');
        const streetInp = document.getElementById('estimate-street');
        data.city = cityInp ? cityInp.value.trim() : '';
        data.street = streetInp ? streetInp.value.trim() : '';
        if (data.city.length < 2) {
          if (cityInp) cityInp.focus();
          return;
        }
        if (data.street.length < 2) {
          if (streetInp) streetInp.focus();
          return;
        }
        setStep(2);
      });
    }

    const nextOwner = document.getElementById('estimate-next-owner');
    if (nextOwner) {
      nextOwner.addEventListener('click', function () {
        const sel = formRoot.querySelector('input[name="estimate-owner-role"]:checked');
        data.ownerRole = sel ? sel.value : '';
        if (!data.ownerRole) return;
        setStep(3);
      });
    }

    const next2 = document.getElementById('estimate-next-2');
    if (next2) {
      next2.addEventListener('click', function () {
        const dispositionEl = document.getElementById('estimate-disposition');
        const areaEl = document.getElementById('estimate-area');
        const ownershipSel = formRoot.querySelector('input[name="estimate-ownership"]:checked');

        data.disposition = dispositionEl ? dispositionEl.value : '';
        data.area = areaEl ? areaEl.value.trim() : '';
        data.ownership = ownershipSel ? ownershipSel.value : '';

        if (!data.disposition) {
          if (dispositionEl) dispositionEl.focus();
          return;
        }
        const areaNum = Number(data.area);
        if (!data.area || isNaN(areaNum) || areaNum < 1) {
          if (areaEl) areaEl.focus();
          return;
        }
        if (!data.ownership) return;
        setStep(4);
      });
    }

    formRoot.querySelectorAll('.estimate-back').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setStep(step - 1);
      });
    });

    const submitBtn = document.getElementById('estimate-submit');
    if (submitBtn) {
      submitBtn.addEventListener('click', function (e) {
        e.preventDefault();
        const nameEl = document.getElementById('estimate-name');
        const emailEl = document.getElementById('estimate-email');
        const phoneEl = document.getElementById('estimate-phone');
        const messageEl = document.getElementById('estimate-message');
        const consentEl = document.getElementById('estimate-consent');

        data.name = nameEl ? nameEl.value.trim() : '';
        data.email = emailEl ? emailEl.value.trim() : '';
        data.phone = phoneEl ? phoneEl.value.trim() : '';
        data.message = messageEl ? messageEl.value.trim() : '';
        data.consent = consentEl ? consentEl.checked === true : false;

        if (data.name.length < 2) {
          if (nameEl) nameEl.focus();
          return;
        }
        if (data.email.indexOf('@') === -1) {
          if (emailEl) emailEl.focus();
          return;
        }
        const phoneDigits = data.phone.replace(/\D/g, '');
        if (phoneDigits.length < 9) {
          if (phoneEl) phoneEl.focus();
          return;
        }
        if (!data.consent) {
          if (consentEl) consentEl.focus();
          return;
        }

        trackEvent('form_submit', { form: 'estimate', data: data });

        formRoot.classList.add('is-submitted');
        formRoot.innerHTML = `
          <div class="form-success" style="text-align:center;padding:3rem 1rem;">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="margin:0 auto 1.5rem;color:#2a2a2a;">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
              <polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
            <h3 style="margin-bottom:0.5rem;">Děkuji</h3>
            <p style="color:#4a4a4a;">Vše proběhlo v pořádku. Ozvu se co nejdříve s nezávazným odhadem.</p>
          </div>
        `;
      });
    }

    setStep(0);
  }

  /* ==========================================================================
     Lazy Loading Images (native + fallback)
     ========================================================================== */

  function initLazyLoading() {
    const images = document.querySelectorAll('img[loading="lazy"]');

    if ('loading' in HTMLImageElement.prototype) {
      /* Native lazy loading supported */
      return;
    }

    /* Fallback for older browsers */
    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const img = entry.target;
            if (img.dataset.src) {
              img.src = img.dataset.src;
              img.removeAttribute('data-src');
            }
            imageObserver.unobserve(img);
          }
        });
      });

      images.forEach(function (img) {
        imageObserver.observe(img);
      });
    }
  }

  /* ==========================================================================
     Properties Data (placeholder – ready for Maxis API sync)
     ========================================================================== */

  /**
   * Future: Fetch properties from Maxis API
   * function loadProperties(endpoint) {
   *   return fetch(endpoint)
   *     .then(res => res.json())
   *     .then(data => renderProperties(data));
   * }
   */

  /* ==========================================================================
     i18n Placeholder (future multilingual support)
     ========================================================================== */

  /**
   * Future: Load translations and apply to data-i18n elements
   * function initI18n(lang) {
   *   fetch('/locales/' + lang + '.json')
   *     .then(res => res.json())
   *     .then(translations => {
   *       document.querySelectorAll('[data-i18n]').forEach(el => {
   *         const key = el.dataset.i18n;
   *         if (translations[key]) el.textContent = translations[key];
   *       });
   *     });
   * }
   */

  /* ==========================================================================
     Hero Video (homepage)
     ========================================================================== */

  function initHeroVideo() {
    const heroVideo = document.querySelector('#hero-video');
    if (!heroVideo) return;

    const video = heroVideo.querySelector('video');
    if (!video) return;

    function markPlaying() {
      heroVideo.classList.add('hero__video--playing');
    }

    video.addEventListener('loadeddata', markPlaying);
    video.addEventListener('playing', markPlaying);

    video.addEventListener('error', function () {
      heroVideo.classList.remove('hero__video--playing');
    });

    const playPromise = video.play();
    if (playPromise && playPromise.catch) {
      playPromise.catch(function () {
        /* Placeholder zůstane viditelný při blokovaném autoplay */
      });
    }
  }

  /* ==========================================================================
     Initialize Everything
     ========================================================================== */

  function init() {
    initHeader();
    initScrollReveal();
    initCarousel();
    initFAQ();
    initParallax();
    initPropertySwitch();
    initForms();
    initEstimateWizard();
    initLazyLoading();
    initHeroVideo();
  }

  /* Run on DOM ready */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
