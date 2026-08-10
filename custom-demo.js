/* ISTC static client demo — shared frontend behavior */
const DEMO_DURATION_HOURS = 48;

(() => {
  'use strict';
  const storage = { language: 'istc-demo-language', expiry: 'istc-demo-expiry', registration: 'istc-demo-registration' };
  const root = document.documentElement;
  const requestedLanguage = new URLSearchParams(window.location.search).get('lang');
  let language = requestedLanguage === 'ar' || requestedLanguage === 'en' ? requestedLanguage : (localStorage.getItem(storage.language) === 'ar' ? 'ar' : 'en');

  /* Branded opening and persistent floating utility controls. */
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!sessionStorage.getItem('istc-demo-intro-seen') && !reduceMotion) {
    document.body.classList.add('intro-active');
    document.body.insertAdjacentHTML('afterbegin', '<div class="brand-intro" role="presentation"><div class="brand-intro__orbit"></div><div class="brand-intro__mark"><img src="wp-content/uploads/2024/08/isc-new-logo-footer.png" alt=""><span></span></div><p>INTERNATIONAL SCIENTIFIC TRAINING CENTER</p></div>');
    setTimeout(() => document.querySelector('.brand-intro')?.classList.add('is-leaving'), 1450);
    setTimeout(() => {
      document.querySelector('.brand-intro')?.remove();
      document.body.classList.remove('intro-active');
      sessionStorage.setItem('istc-demo-intro-seen', '1');
    }, 2050);
  } else sessionStorage.setItem('istc-demo-intro-seen', '1');
  document.body.insertAdjacentHTML('beforeend', '<button class="whatsapp-demo" type="button" aria-label="Open demo instant support"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3a12 12 0 0 0-10.3 18.2L4 28l7-1.8A12 12 0 1 0 16 3Zm0 21.8c-1.8 0-3.5-.5-5-1.3l-.4-.2-3.9 1 1-3.8-.3-.4A9.7 9.7 0 1 1 16 24.8Zm5.3-7.2c-.3-.1-1.7-.8-2-.9-.2-.1-.5-.1-.7.2l-.9 1.1c-.2.3-.4.3-.7.1-1.8-.9-3-1.7-4.2-3.8-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.6l-.9-2.1c-.2-.5-.5-.4-.7-.4h-.6c-.2 0-.6.1-.9.4-.3.4-1.2 1.2-1.2 2.9s1.3 3.4 1.4 3.6c.2.2 2.5 3.8 6 5.3 2.2.9 3 .9 4.1.8 1.3-.2 1.7-.8 1.9-1.6.2-.7.2-1.3.1-1.5-.1-.2-.3-.2-.6-.4Z"/></svg><span data-en="Demo support" data-ar="دعم تجريبي">Demo support</span></button><div class="support-toast" role="status" aria-live="polite"></div>');
  document.querySelector('.whatsapp-demo')?.addEventListener('click', () => {
    const toast = document.querySelector('.support-toast');
    toast.textContent = language === 'ar' ? 'هذه معاينة فقط — لم يتم فتح محادثة.' : 'Demo preview only — no conversation was opened.';
    toast.classList.add('is-visible');
    setTimeout(() => toast.classList.remove('is-visible'), 2600);
  });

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
  function getExpiry() {
    const saved = Number(localStorage.getItem(storage.expiry));
    if (Number.isFinite(saved) && saved > 0) return saved;
    const expiry = Date.now() + DEMO_DURATION_HOURS * 60 * 60 * 1000;
    localStorage.setItem(storage.expiry, String(expiry));
    return expiry;
  }
  const expiry = getExpiry();
  function updateCountdown() {
    if (!countdown) return;
    const remaining = Math.max(0, expiry - Date.now());
    if (remaining === 0) {
      countdown.textContent = language === 'ar' ? 'انتهت المعاينة' : 'Demo expired';
      return;
    }
    const units = language === 'ar' ? ['يوم', 'ساعة', 'دقيقة', 'ثانية'] : ['day', 'hour', 'min', 'sec'];
    const days = Math.floor(remaining / 86400000);
    const hours = Math.floor((remaining % 86400000) / 3600000);
    const minutes = Math.floor((remaining % 3600000) / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    countdown.innerHTML = [days, hours, minutes, seconds].map((value, i) => `<span class="countdown__unit"><b>${String(value).padStart(2, '0')}</b><small>${units[i]}</small></span>`).join('<span aria-hidden="true">:</span>');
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

  const reveals = document.querySelectorAll('.reveal');
  document.querySelectorAll('.discipline-grid, .method-grid').forEach((group) => {
    group.querySelectorAll('.reveal').forEach((node, index) => node.style.setProperty('--reveal-order', index));
  });
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }), { threshold: .12, rootMargin: '0px 0px -35px' });
    reveals.forEach((node) => observer.observe(node));
    setTimeout(() => reveals.forEach((node) => {
      const rect = node.getBoundingClientRect();
      if (rect.top < innerHeight * 1.15 && rect.bottom > -80) node.classList.add('is-visible');
    }), 900);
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
  const depthMedia = document.querySelectorAll('.image-frame, .featured-media, .photo-stack, .page-hero__grid > div:last-child');
  const depthPlanes = document.querySelectorAll('[data-depth-rate]');
  let frameRequested = false;
  function renderScrollEffects() {
    frameRequested = false;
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
  function showHero(index) {
    if (!heroSlides.length) return;
    heroIndex = index % heroSlides.length;
    heroSlides.forEach((slide, i) => slide.classList.toggle('is-active', i === heroIndex));
    const stages = document.querySelectorAll('.hero-stage');
    stages.forEach((node) => node.classList.add('is-changing'));
    setTimeout(() => {
      const copy = heroCopy[language][heroIndex];
      const eyebrow = document.querySelector('[data-hero-eyebrow]');
      const title = document.querySelector('[data-hero-title]');
      const lead = document.querySelector('[data-hero-lead]');
      if (eyebrow) eyebrow.textContent = copy[0];
      if (title) title.textContent = copy[1];
      if (lead) lead.textContent = copy[2];
      stages.forEach((node) => node.classList.remove('is-changing'));
    }, 340);
  }
  if (heroSlides.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) heroTimer = setInterval(() => showHero(heroIndex + 1), 7200);
  document.addEventListener('istc:language', () => showHero(heroIndex));

  /* Desktop pointer depth stays below one degree and is removed on exit. */
  if (matchMedia('(pointer:fine)').matches && innerWidth > 900 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.featured-media, .photo-stack').forEach((node) => {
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
