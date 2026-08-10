/* ISTC static client demo — shared frontend behavior */
const DEMO_DURATION_HOURS = 48;

(() => {
  'use strict';
  const storage = { language: 'istc-demo-language', expiry: 'istc-demo-expiry', registration: 'istc-demo-registration' };
  const root = document.documentElement;
  const query = new URLSearchParams(window.location.search);
  const requestedLanguage = query.get('lang');
  let language = requestedLanguage === 'ar' || requestedLanguage === 'en' ? requestedLanguage : (localStorage.getItem(storage.language) === 'ar' ? 'ar' : 'en');

  /* Branded opening and persistent floating utility controls. */
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shouldPlayIntro = !sessionStorage.getItem('istc-demo-intro-seen') && !reduceMotion;
  if (shouldPlayIntro) {
    document.body.classList.add('intro-active');
    document.body.insertAdjacentHTML('afterbegin', '<div class="brand-intro" role="presentation"><div class="brand-intro__orbit"></div><div class="brand-intro__mark"><img src="wp-content/uploads/2024/08/isc-new-logo-footer.png" alt=""><span></span></div><p>INTERNATIONAL SCIENTIFIC TRAINING CENTER</p></div>');
    setTimeout(() => document.querySelector('.brand-intro')?.classList.add('is-leaving'), 1450);
    setTimeout(() => {
      document.querySelector('.brand-intro')?.remove();
      document.body.classList.remove('intro-active');
      sessionStorage.setItem('istc-demo-intro-seen', '1');
      document.dispatchEvent(new CustomEvent('istc:intro-complete'));
    }, 2050);
  } else sessionStorage.setItem('istc-demo-intro-seen', '1');
  document.body.insertAdjacentHTML('beforeend', '<button class="whatsapp-demo" type="button" aria-label="Open demo support"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3a12 12 0 0 0-10.3 18.2L4 28l7-1.8A12 12 0 1 0 16 3Zm0 21.8c-1.8 0-3.5-.5-5-1.3l-.4-.2-3.9 1 1-3.8-.3-.4A9.7 9.7 0 1 1 16 24.8Zm5.3-7.2c-.3-.1-1.7-.8-2-.9-.2-.1-.5-.1-.7.2l-.9 1.1c-.2.3-.4.3-.7.1-1.8-.9-3-1.7-4.2-3.8-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.6l-.9-2.1c-.2-.5-.5-.4-.7-.4h-.6c-.2 0-.6.1-.9.4-.3.4-1.2 1.2-1.2 2.9s1.3 3.4 1.4 3.6c.2.2 2.5 3.8 6 5.3 2.2.9 3 .9 4.1.8 1.3-.2 1.7-.8 1.9-1.6.2-.7.2-1.3.1-1.5-.1-.2-.3-.2-.6-.4Z"/></svg><span data-en="Demo support" data-ar="دعم تجريبي">Demo support</span></button><div class="support-toast" role="status" aria-live="polite"></div>');
  document.querySelector('.whatsapp-demo')?.addEventListener('click', () => {
    const toast = document.querySelector('.support-toast');
    toast.textContent = language === 'ar' ? 'هذه معاينة فقط — لم يتم فتح محادثة.' : 'Demo preview only — no conversation was opened.';
    toast.classList.add('is-visible');
    setTimeout(() => toast.classList.remove('is-visible'), 2600);
  });
  const qaScrollTarget = query.get('qaScroll');
  if (qaScrollTarget) setTimeout(() => document.getElementById(qaScrollTarget)?.scrollIntoView({ behavior: 'auto' }), 2200);

  function applyLanguage(lang) {
    language = lang === 'ar' ? 'ar' : 'en';
    root.lang = language;
    root.dir = language === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem(storage.language, language);
    document.querySelectorAll('[data-en][data-ar]').forEach((node) => {
      node.textContent = node.dataset[language];
    });
    document.querySelectorAll('[data-lang]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.lang === language));
    });
    const supportButton = document.querySelector('.whatsapp-demo');
    if (supportButton) supportButton.setAttribute('aria-label', language === 'ar' ? 'افتح دعم المعاينة' : 'Open demo support');
    document.querySelectorAll('[data-course-image]').forEach((image) => {
      image.src = language === 'ar' ? image.dataset.imageAr : image.dataset.imageEn;
      image.alt = language === 'ar' ? 'صورة ورشة حسابات البصمة الكربونية' : 'Carbon Footprint Calculations workshop artwork';
    });
    document.querySelectorAll('[data-placeholder-en]').forEach((input) => {
      input.placeholder = language === 'ar' ? input.dataset.placeholderAr : input.dataset.placeholderEn;
    });
    document.dispatchEvent(new CustomEvent('istc:language', { detail: { language } }));
    updateCountdown();
  }

  document.querySelectorAll('[data-lang]').forEach((button) => button.addEventListener('click', () => applyLanguage(button.dataset.lang)));

  const countdown = document.querySelector('[data-countdown]');
  const compactCountdown = document.querySelector('[data-countdown-compact]');
  const demoTimer = document.querySelector('[data-demo-timer]');
  const demoTimerToggle = demoTimer?.querySelector('[data-demo-timer-toggle], .demo-timer__trigger');
  const demoTimerPanel = demoTimer?.querySelector('.demo-timer__panel');
  function getExpiry() {
    const saved = Number(localStorage.getItem(storage.expiry));
    if (Number.isFinite(saved) && saved > 0) return saved;
    const expiry = Date.now() + DEMO_DURATION_HOURS * 60 * 60 * 1000;
    localStorage.setItem(storage.expiry, String(expiry));
    return expiry;
  }
  const expiry = getExpiry();
  function updateCountdown() {
    if (!countdown && !compactCountdown) return;
    const remaining = Math.max(0, expiry - Date.now());
    if (remaining === 0) {
      if (countdown) countdown.textContent = language === 'ar' ? 'انتهت المعاينة' : 'Demo expired';
      if (compactCountdown) compactCountdown.textContent = language === 'ar' ? 'انتهت' : 'Expired';
      return;
    }
    const units = language === 'ar' ? ['يوم', 'ساعة', 'دقيقة', 'ثانية'] : ['day', 'hour', 'min', 'sec'];
    const days = Math.floor(remaining / 86400000);
    const hours = Math.floor((remaining % 86400000) / 3600000);
    const minutes = Math.floor((remaining % 3600000) / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    if (countdown) countdown.innerHTML = [days, hours, minutes, seconds].map((value, i) => `<span class="countdown__unit"><b>${String(value).padStart(2, '0')}</b><small>${units[i]}</small></span>`).join('<span aria-hidden="true">:</span>');
    if (compactCountdown) {
      const totalHours = Math.floor(remaining / 3600000);
      compactCountdown.textContent = `${String(totalHours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }
  }
  function setDemoTimerExpanded(expanded) {
    if (!demoTimer || !demoTimerToggle) return;
    demoTimer.classList.toggle('is-expanded', expanded);
    demoTimerToggle.setAttribute('aria-expanded', String(expanded));
    demoTimerToggle.setAttribute('aria-label', expanded ? (language === 'ar' ? 'اطوِ مؤقت المعاينة' : 'Collapse preview timer') : (language === 'ar' ? 'وسّع مؤقت المعاينة' : 'Expand preview timer'));
    if (demoTimerPanel) demoTimerPanel.setAttribute('aria-hidden', String(!expanded));
  }
  if (demoTimerToggle) {
    setDemoTimerExpanded(false);
    demoTimerToggle.addEventListener('click', () => setDemoTimerExpanded(!demoTimer.classList.contains('is-expanded')));
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
      demoTimer.addEventListener('mouseenter', () => setDemoTimerExpanded(true));
      demoTimer.addEventListener('mouseleave', () => { if (!demoTimer.contains(document.activeElement)) setDemoTimerExpanded(false); });
    }
    demoTimer.addEventListener('focusin', () => setDemoTimerExpanded(true));
    demoTimer.addEventListener('focusout', (event) => { if (!demoTimer.contains(event.relatedTarget)) setDemoTimerExpanded(false); });
    document.addEventListener('istc:language', () => setDemoTimerExpanded(demoTimer.classList.contains('is-expanded')));
  }
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  const header = document.querySelector('[data-header]');
  const menuButton = document.querySelector('.menu-toggle');
  const mobileMenu = document.querySelector('.mobile-nav');
  function closeMenu() {
    if (!menuButton || !mobileMenu) return;
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', language === 'ar' ? 'فتح القائمة' : 'Open menu');
    mobileMenu.hidden = true;
  }
  if (menuButton && mobileMenu) {
    menuButton.addEventListener('click', () => {
      const open = menuButton.getAttribute('aria-expanded') !== 'true';
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? (language === 'ar' ? 'إغلاق القائمة' : 'Close menu') : (language === 'ar' ? 'فتح القائمة' : 'Open menu'));
      mobileMenu.hidden = !open;
    });
    mobileMenu.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
    window.addEventListener('resize', () => { if (window.innerWidth > 1100) closeMenu(); });
  }
  const onScroll = () => header?.classList.toggle('is-scrolled', window.scrollY > 24);
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  /* Training explorer keeps the original destinations while the imagery responds in place. */
  const trainingExplorer = document.querySelector('[data-training-explorer]');
  let activeTrainingOption = trainingExplorer?.querySelector('.training-option.is-active');
  let trainingTransition;
  function renderTraining(option, animate = true) {
    if (!trainingExplorer || !option) return;
    activeTrainingOption = option;
    const options = trainingExplorer.querySelectorAll('.training-option');
    options.forEach((node) => {
      const active = node === option;
      node.classList.toggle('is-active', active);
      node.setAttribute('aria-pressed', String(active));
    });
    const preview = trainingExplorer.querySelector('.training-visual');
    const image = trainingExplorer.querySelector('[data-training-preview-image]');
    const title = option.querySelector('.training-option__copy strong');
    const description = option.querySelector('.training-option__copy small');
    const index = trainingExplorer.querySelector('[data-training-preview-index]');
    const previewTitle = trainingExplorer.querySelector('[data-training-preview-title]');
    const previewDescription = trainingExplorer.querySelector('[data-training-preview-description]');
    const link = trainingExplorer.querySelector('[data-training-preview-link]');
    if (animate) {
      clearTimeout(trainingTransition);
      preview?.classList.add('is-switching');
    }
    if (image) {
      image.src = option.dataset.trainingImage;
      image.alt = language === 'ar' ? option.dataset.trainingAltAr : option.dataset.trainingAltEn;
    }
    if (index) index.textContent = option.dataset.trainingIndex;
    if (previewTitle) previewTitle.textContent = title?.textContent || '';
    if (previewDescription) previewDescription.textContent = description?.textContent || '';
    if (link) link.href = option.dataset.trainingHref;
    trainingTransition = setTimeout(() => preview?.classList.remove('is-switching'), 320);
  }
  if (trainingExplorer) {
    const finePointer = matchMedia('(hover:hover) and (pointer:fine)');
    trainingExplorer.querySelectorAll('.training-option').forEach((option) => {
      option.addEventListener('click', () => renderTraining(option));
      option.addEventListener('focus', () => renderTraining(option));
      option.addEventListener('pointerenter', () => { if (finePointer.matches) renderTraining(option); });
      const preload = new Image(); preload.src = option.dataset.trainingImage;
    });
    renderTraining(activeTrainingOption, false);
    document.addEventListener('istc:language', () => renderTraining(activeTrainingOption, false));
  }

  /* The program rail keeps LTR scroll coordinates while card content follows the active language. */
  const programCarousel = document.querySelector('[data-program-carousel]');
  if (programCarousel) {
    const programViewport = programCarousel.querySelector('[data-program-carousel-viewport]');
    const programTrack = programCarousel.querySelector('[data-program-carousel-track]');
    const sourceProgramSet = programCarousel.querySelector('[data-program-carousel-set]');
    if (programViewport && programTrack && sourceProgramSet?.children.length) {
      const makeProgramClone = () => {
        const clone = sourceProgramSet.cloneNode(true);
        clone.removeAttribute('data-program-carousel-set');
        clone.setAttribute('data-program-carousel-clone', '');
        clone.setAttribute('aria-hidden', 'true');
        clone.querySelectorAll('a').forEach((link) => link.tabIndex = -1);
        return clone;
      };
      const beforeProgramSet = makeProgramClone();
      const afterProgramSet = makeProgramClone();
      programTrack.insertBefore(beforeProgramSet, sourceProgramSet);
      programTrack.append(afterProgramSet);

      const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
      const programSpeed = Number(programCarousel.dataset.speed) || 30;
      const resumeDelay = 1600;
      let programPeriod = 0;
      let programFrame = 0;
      let programLastFrame = 0;
      let programSubpixel = 0;
      let programPauseUntil = performance.now() + resumeDelay;
      let lastProgrammaticScroll = 0;
      let programNearViewport = !('IntersectionObserver' in window);
      let pointerInteracting = false;
      let focusWithinPrograms = false;
      let dragPointerId = null;
      let dragOriginX = 0;
      let dragOriginScroll = 0;
      let dragMoved = false;
      let suppressProgramClick = false;

      const pauseProgramMotion = (delay = resumeDelay) => {
        programSubpixel = 0;
        programPauseUntil = Math.max(programPauseUntil, performance.now() + delay);
      };
      const setProgramScroll = (position) => {
        lastProgrammaticScroll = performance.now();
        programViewport.scrollLeft = position;
      };
      const normalizeProgramScroll = () => {
        if (!programPeriod) return 0;
        const current = programViewport.scrollLeft;
        let normalized = current;
        const lowerBound = programPeriod * .5;
        const upperBound = programPeriod * 1.5;
        while (normalized < lowerBound) normalized += programPeriod;
        while (normalized >= upperBound) normalized -= programPeriod;
        if (Math.abs(normalized - current) < .25) return 0;
        setProgramScroll(normalized);
        return normalized - current;
      };
      const measureProgramSet = () => {
        const nextPeriod = sourceProgramSet.getBoundingClientRect().width;
        if (!nextPeriod || Math.abs(nextPeriod - programPeriod) < .5) return;
        const phase = programPeriod ? (((programViewport.scrollLeft % programPeriod) + programPeriod) % programPeriod) / programPeriod : .18;
        programPeriod = nextPeriod;
        programSubpixel = 0;
        setProgramScroll(programPeriod * (1 + phase));
      };
      const shouldAnimatePrograms = () => programNearViewport && !motionPreference.matches && !document.hidden;
      const runProgramMotion = (time) => {
        programFrame = 0;
        if (!shouldAnimatePrograms()) return;
        if (!programLastFrame) programLastFrame = time;
        const elapsed = Math.min((time - programLastFrame) / 1000, .05);
        programLastFrame = time;
        if (programPeriod && !pointerInteracting && !focusWithinPrograms && time >= programPauseUntil) {
          const direction = language === 'ar' ? -1 : 1;
          programSubpixel += direction * programSpeed * elapsed;
          const wholePixels = programSubpixel < 0 ? Math.ceil(programSubpixel) : Math.floor(programSubpixel);
          if (wholePixels) {
            programSubpixel -= wholePixels;
            setProgramScroll(programViewport.scrollLeft + wholePixels);
            normalizeProgramScroll();
          }
        }
        programFrame = requestAnimationFrame(runProgramMotion);
      };
      const syncProgramMotion = () => {
        if (shouldAnimatePrograms() && !programFrame) {
          programLastFrame = 0;
          programFrame = requestAnimationFrame(runProgramMotion);
        } else if (!shouldAnimatePrograms() && programFrame) {
          cancelAnimationFrame(programFrame);
          programFrame = 0;
          programLastFrame = 0;
        }
      };

      requestAnimationFrame(measureProgramSet);
      window.addEventListener('load', measureProgramSet, { once: true });
      if ('ResizeObserver' in window) new ResizeObserver(measureProgramSet).observe(programCarousel);
      else window.addEventListener('resize', measureProgramSet, { passive: true });

      if ('IntersectionObserver' in window) {
        new IntersectionObserver(([entry]) => {
          programNearViewport = entry.isIntersecting;
          syncProgramMotion();
        }, { rootMargin: '300px 0px' }).observe(programCarousel);
      } else syncProgramMotion();

      programViewport.addEventListener('scroll', () => {
        const userDriven = performance.now() - lastProgrammaticScroll > 100;
        if (userDriven) pauseProgramMotion();
        const correction = sourceProgramSet.contains(document.activeElement) ? 0 : normalizeProgramScroll();
        if (dragPointerId !== null && correction) dragOriginScroll += correction;
      }, { passive: true });

      programViewport.addEventListener('pointerdown', (event) => {
        if (!event.isPrimary) return;
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        pointerInteracting = true;
        pauseProgramMotion();
        if ((event.pointerType === 'mouse' || event.pointerType === 'pen') && event.button === 0) {
          dragPointerId = event.pointerId;
          dragOriginX = event.clientX;
          dragOriginScroll = programViewport.scrollLeft;
          dragMoved = false;
        }
      });
      programViewport.addEventListener('pointermove', (event) => {
        if (event.pointerId !== dragPointerId) return;
        const delta = event.clientX - dragOriginX;
        if (!dragMoved && Math.abs(delta) > 5) {
          dragMoved = true;
          programViewport.setPointerCapture(event.pointerId);
          programViewport.classList.add('is-dragging');
          if (programViewport.contains(document.activeElement)) document.activeElement.blur();
        }
        if (!dragMoved) return;
        programViewport.scrollLeft = dragOriginScroll - delta;
        const correction = normalizeProgramScroll();
        if (correction) dragOriginScroll += correction;
        event.preventDefault();
      });
      const finishProgramPointer = (event) => {
        if (!event.isPrimary || (!pointerInteracting && event.pointerId !== dragPointerId)) return;
        if (event.pointerId === dragPointerId) {
          suppressProgramClick = dragMoved;
          if (programViewport.hasPointerCapture(event.pointerId)) programViewport.releasePointerCapture(event.pointerId);
          dragPointerId = null;
          dragMoved = false;
          programViewport.classList.remove('is-dragging');
          setTimeout(() => { suppressProgramClick = false; }, 0);
        }
        pointerInteracting = false;
        pauseProgramMotion();
      };
      window.addEventListener('pointerup', finishProgramPointer);
      window.addEventListener('pointercancel', finishProgramPointer);
      programViewport.addEventListener('click', (event) => {
        if (!suppressProgramClick) return;
        event.preventDefault();
        event.stopPropagation();
        suppressProgramClick = false;
      }, true);

      programViewport.addEventListener('wheel', (event) => {
        pauseProgramMotion();
        if (event.shiftKey && Math.abs(event.deltaX) < 1 && Math.abs(event.deltaY) > 0) {
          event.preventDefault();
          programViewport.scrollLeft += event.deltaY;
          normalizeProgramScroll();
        }
      }, { passive: false });
      programViewport.addEventListener('touchstart', () => pauseProgramMotion(), { passive: true });
      programViewport.addEventListener('touchend', () => pauseProgramMotion(), { passive: true });
      programViewport.addEventListener('focusin', () => {
        focusWithinPrograms = true;
        pauseProgramMotion();
      });
      programViewport.addEventListener('focusout', (event) => {
        if (programViewport.contains(event.relatedTarget)) return;
        focusWithinPrograms = false;
        normalizeProgramScroll();
        pauseProgramMotion();
      });

      const handleMotionPreference = () => syncProgramMotion();
      if (motionPreference.addEventListener) motionPreference.addEventListener('change', handleMotionPreference);
      else motionPreference.addListener(handleMotionPreference);
      document.addEventListener('visibilitychange', syncProgramMotion);
      document.addEventListener('istc:language', () => { programLastFrame = 0; programSubpixel = 0; });
    }
  }

  const reveals = document.querySelectorAll('.reveal');
  document.querySelectorAll('[data-reveal-sequence]').forEach((group) => {
    group.querySelectorAll('.reveal').forEach((node, index) => node.style.setProperty('--reveal-order', index));
  });
  const revealVisibleNodes = () => reveals.forEach((node) => {
    if (node.classList.contains('is-visible')) return;
    const rect = node.getBoundingClientRect();
    if (rect.top < innerHeight * 1.12 && rect.bottom > -80) node.classList.add('is-visible');
  });
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }), { threshold: .12, rootMargin: '0px 0px -35px' });
    reveals.forEach((node) => observer.observe(node));
    setTimeout(revealVisibleNodes, 900);
  } else reveals.forEach((node) => node.classList.add('is-visible'));

  const form = document.querySelector('[data-registration-form]');
  const pricing = {
    engineer: { en: 'Individual / Engineer', ar: 'فرد / مهندس', amount: 'AED 1,250' },
    student: { en: 'Student / Academic / Member', ar: 'طالب / أكاديمي / عضو', amount: 'AED 1,100' },
    company: { en: 'Corporate / Organization', ar: 'شركة / مؤسسة', amount: 'AED 1,500' }
  };
  function setError(field, message) {
    const error = form?.querySelector(`[data-error-for="${field.name}"]`);
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (error) error.textContent = message;
  }
  function validate(field) {
    const value = field.value.trim();
    let message = '';
    if (field.required && !value) message = language === 'ar' ? 'هذا الحقل مطلوب.' : 'This field is required.';
    else if (field.type === 'email' && !/^\S+@\S+\.\S+$/.test(value)) message = language === 'ar' ? 'أدخل بريداً إلكترونياً صالحاً.' : 'Enter a valid email address.';
    else if (field.name === 'phone' && value.replace(/\D/g, '').length < 7) message = language === 'ar' ? 'أدخل رقم هاتف صالحاً.' : 'Enter a valid phone number.';
    setError(field, message); return !message;
  }
  if (form) {
    form.querySelectorAll('input,select').forEach((field) => field.addEventListener('blur', () => validate(field)));
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const fields = [...form.querySelectorAll('input,select')];
      if (!fields.every(validate)) { form.querySelector('[aria-invalid=true]')?.focus(); return; }
      const data = Object.fromEntries(new FormData(form));
      const category = pricing[data.category];
      data.course = 'Carbon Footprint Calculations – Opportunities and Challenges';
      data.courseAr = 'حسابات البصمة الكربونية – فرص وتحديات';
      data.categoryLabel = category.en; data.categoryLabelAr = category.ar; data.amount = category.amount;
      sessionStorage.setItem(storage.registration, JSON.stringify(data));
      window.location.href = 'demo-checkout.html';
    });
  }

  const checkout = document.querySelector('[data-checkout]');
  if (checkout) {
    const summaryCard = checkout.querySelector('.checkout-card');
    summaryCard?.insertAdjacentHTML('afterbegin', '<div class="checkout-course-thumb"><img data-course-image data-image-en="demo-assets/images/carbon-footprint-en.png" data-image-ar="demo-assets/images/carbon-footprint-ar.png" src="demo-assets/images/carbon-footprint-en.png" alt="Carbon Footprint Calculations workshop artwork"><span data-en="DEMO PRICING" data-ar="أسعار تجريبية">DEMO PRICING</span></div>');
    let data = {};
    try { data = JSON.parse(sessionStorage.getItem(storage.registration) || '{}'); } catch (_) {}
    const empty = language === 'ar' ? 'غير متوفر' : 'Not provided';
    const fillCheckout = () => {
      checkout.querySelectorAll('[data-summary]').forEach((node) => {
        const key = node.dataset.summary;
        if (key === 'course') node.textContent = language === 'ar' ? (data.courseAr || 'حسابات البصمة الكربونية – فرص وتحديات') : (data.course || 'Carbon Footprint Calculations – Opportunities and Challenges');
        else if (key === 'category') node.textContent = language === 'ar' ? (data.categoryLabelAr || empty) : (data.categoryLabel || empty);
        else node.textContent = data[key] || empty;
      });
    };
    fillCheckout(); document.addEventListener('istc:language', fillCheckout);
    const payButton = checkout.querySelector('[data-demo-payment]');
    payButton?.addEventListener('click', () => {
      const panel = checkout.querySelector('[data-payment-panel]');
      panel.innerHTML = `<div class="success-state" role="status"><div class="success-icon">✓</div><h2>${language === 'ar' ? 'اكتملت عملية التسجيل التجريبية' : 'Demo Registration Completed'}</h2><p>${language === 'ar' ? 'تمت محاكاة مسار التسجيل بنجاح. لم تتم معالجة أي دفعة.' : 'Your registration flow has been successfully simulated. No payment was processed.'}</p><a class="button button--secondary" href="index.html">${language === 'ar' ? 'العودة إلى الصفحة الرئيسية' : 'Return to homepage'}</a></div>`;
    });
  }

  /* Cinematic progression: GPU-only scene crossfades, progress and restrained depth. */
  const progressBar = document.querySelector('[data-scroll-progress]');
  const sceneSections = document.querySelectorAll('[data-scene]');
  const sceneLayers = document.querySelectorAll('[data-cinematic-scene]');
  const depthMedia = document.querySelectorAll('[data-about-depth], [data-carbon-media], .training-visual, .participation-stage, .page-hero__grid > div:last-child');
  const depthPlanes = document.querySelectorAll('[data-depth-rate]');
  let frameRequested = false;
  function renderScrollEffects() {
    frameRequested = false;
    revealVisibleNodes();
    const maximum = document.documentElement.scrollHeight - innerHeight;
    if (progressBar) progressBar.style.transform = `scaleX(${maximum > 0 ? scrollY / maximum : 0})`;
    if (innerWidth > 768 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      depthMedia.forEach((node) => {
        const rect = node.getBoundingClientRect();
        const offset = Math.max(-1, Math.min(1, (rect.top + rect.height / 2 - innerHeight / 2) / innerHeight));
        node.style.setProperty('--scroll-depth', `${offset * -14}px`);
      });
      depthPlanes.forEach((plane) => {
        const stage = plane.closest('[data-depth-stage]');
        if (!stage) return;
        const rect = stage.getBoundingClientRect();
        const travel = Math.max(-.5, Math.min(.5, (innerHeight / 2 - (rect.top + rect.height / 2)) / innerHeight));
        const rate = Number(plane.dataset.depthRate) || 0;
        plane.style.setProperty('--depth-y', `${travel * rate * 320}px`);
        plane.style.setProperty('--depth-z', `${Math.abs(rate) * 120}px`);
      });
    }
  }
  function requestScrollFrame() { if (!frameRequested) { frameRequested = true; requestAnimationFrame(renderScrollEffects); } }
  renderScrollEffects();
  addEventListener('scroll', requestScrollFrame, { passive: true });
  addEventListener('resize', requestScrollFrame, { passive: true });

  if (sceneSections.length && sceneLayers.length) {
    const sceneObserver = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const active = entry.target.dataset.scene;
      sceneLayers.forEach((layer) => layer.classList.toggle('is-active', layer.dataset.cinematicScene === active));
      document.body.dataset.activeScene = active;
    }), { rootMargin: '-38% 0px -38% 0px', threshold: 0 });
    sceneSections.forEach((section) => sceneObserver.observe(section));
  }

  /* Hero sequences change image first, then reveal copy in deliberate stages. */
  const heroSlides = document.querySelectorAll('.hero-slide');
  const heroCopy = {
    en: [
      ['International Scientific Training Center · Abu Dhabi', 'Knowledge that moves people and organizations forward.', 'Professional, practice-led training designed to strengthen capability, leadership and lasting performance.'],
      ['Developing tomorrow’s leaders', 'Expertise becomes impact when learning is put into practice.', 'Immersive professional development shaped around people, institutions and the realities of work.'],
      ['Global vision · Local impact', 'Scientific knowledge. Practical capability. Enduring progress.', 'Modern programs connect international thinking with the ambitions of organizations across the region.']
    ],
    ar: [
      ['المركز الدولي للتدريب العلمي · أبوظبي', 'معرفة تدفع الأفراد والمؤسسات نحو المستقبل.', 'تدريب مهني قائم على التطبيق، صُمم لتعزيز القدرات والقيادة والأداء المستدام.'],
      ['نطور قادة المستقبل', 'تتحول الخبرة إلى أثر عندما نضع التعلم موضع التطبيق.', 'تطوير مهني تفاعلي يتمحور حول الأفراد والمؤسسات وواقع بيئة العمل.'],
      ['رؤية عالمية · أثر محلي', 'معرفة علمية. قدرات عملية. تقدم مستدام.', 'برامج حديثة تربط الفكر العالمي بطموحات المؤسسات في المنطقة.']
    ]
  };
  let heroIndex = 0;
  let heroTimer;
  function showHero(index, immediate = false) {
    if (!heroSlides.length) return;
    heroIndex = index % heroSlides.length;
    heroSlides.forEach((slide, i) => slide.classList.toggle('is-active', i === heroIndex));
    const stages = document.querySelectorAll('.hero-stage');
    const updateCopy = () => {
      const copy = heroCopy[language][heroIndex];
      const eyebrow = document.querySelector('[data-hero-eyebrow]');
      const title = document.querySelector('[data-hero-title]');
      const lead = document.querySelector('[data-hero-lead]');
      if (eyebrow) eyebrow.textContent = copy[0];
      if (title) title.textContent = copy[1];
      if (lead) lead.textContent = copy[2];
    };
    if (immediate) { updateCopy(); stages.forEach((node) => node.classList.remove('is-changing')); return; }
    stages.forEach((node) => node.classList.add('is-changing'));
    setTimeout(() => {
      updateCopy();
      stages.forEach((node) => node.classList.remove('is-changing'));
    }, 340);
  }
  const startHeroCarousel = () => {
    if (!heroTimer && heroSlides.length > 1 && !reduceMotion) heroTimer = setInterval(() => showHero(heroIndex + 1), 7200);
  };
  if (shouldPlayIntro) document.addEventListener('istc:intro-complete', startHeroCarousel, { once: true });
  else startHeroCarousel();
  document.addEventListener('istc:language', () => showHero(heroIndex, true));

  /* Desktop pointer depth stays below one degree and is removed on exit. */
  if (matchMedia('(pointer:fine)').matches && innerWidth > 900 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.featured-media, .training-visual, .participation-stage').forEach((node) => {
      node.addEventListener('pointermove', (event) => {
        const rect = node.getBoundingClientRect();
        node.style.setProperty('--tilt-x', `${((event.clientY - rect.top) / rect.height - .5) * -.9}deg`);
        node.style.setProperty('--tilt-y', `${((event.clientX - rect.left) / rect.width - .5) * .9}deg`);
      });
      node.addEventListener('pointerleave', () => { node.style.removeProperty('--tilt-x'); node.style.removeProperty('--tilt-y'); });
    });
  }

  applyLanguage(language);
})();
