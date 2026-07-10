(() => {
  // Splash Screen Logic
  const splashScreen = document.getElementById('splashScreen');
  if (splashScreen) {
    document.body.style.overflow = 'hidden'; // Lock scroll during splash
    
    const hideSplash = () => {
      setTimeout(() => {
        splashScreen.classList.add('is-hidden');
        document.body.style.overflow = ''; // Unlock scroll
      }, 1000); // 1s dramatic pause before zooming out
    };

    if (document.readyState === 'complete') {
      hideSplash();
    } else {
      window.addEventListener('load', hideSplash);
    }
  }

  const tour = document.getElementById('tour');
  const stage = document.getElementById('tourStage');
  const scenes = [...document.querySelectorAll('[data-scene]')];
  const copies = [...document.querySelectorAll('[data-copy]')];
  const chapterButtons = [...document.querySelectorAll('[data-chapter]')];
  const progressFill = document.getElementById('tourIndexFill');
  const progressCurrent = document.getElementById('tourIndexCurrent');
  const hotspots = document.getElementById('featureHotspots');
  const planCard = document.getElementById('planCard');
  const scrollPrompt = document.getElementById('scrollPrompt');
  const transitionIris = document.getElementById('transitionIris');
  const lightBloom = document.querySelector('.light-bloom');
  const header = document.getElementById('siteHeader');
  const startTour = document.getElementById('startTour');
  const menuButton = document.getElementById('menuButton');
  const mobileMenu = document.getElementById('mobileMenu');
  const enquiryDialog = document.getElementById('enquiryDialog');
  const dialogClose = document.getElementById('dialogClose');
  const enquiryForm = document.getElementById('enquiryForm');
  const formStatus = document.getElementById('formStatus');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let rafId = 0;
  let progress = 0;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const invLerp = (start, end, value) => clamp((value - start) / (end - start), 0, 1);
  const smoothstep = (start, end, value) => {
    const x = invLerp(start, end, value);
    return x * x * (3 - 2 * x);
  };

  function sceneOpacity(index, p) {
    const ranges = [
      [0.00, 0.00, 0.16, 0.25],
      [0.13, 0.23, 0.36, 0.45],
      [0.34, 0.44, 0.58, 0.69],
      [0.57, 0.67, 0.77, 0.86],
      [0.78, 0.87, 1.00, 1.00]
    ];
    const [fadeInStart, fullStart, fullEnd, fadeOutEnd] = ranges[index];
    const fadeIn = smoothstep(fadeInStart, fullStart, p);
    const fadeOut = 1 - smoothstep(fullEnd, fadeOutEnd, p);
    return clamp(fadeIn * fadeOut, 0, 1);
  }

  function copyOpacity(index, p) {
    const ranges = [
      [0.00, 0.02, 0.11, 0.18],
      [0.18, 0.23, 0.31, 0.37],
      [0.39, 0.45, 0.54, 0.61],
      [0.62, 0.68, 0.75, 0.81],
      [0.82, 0.87, 0.98, 1.00]
    ];
    const [fadeInStart, fullStart, fullEnd, fadeOutEnd] = ranges[index];
    const fadeIn = smoothstep(fadeInStart, fullStart, p);
    const fadeOut = 1 - smoothstep(fullEnd, fadeOutEnd, p);
    return clamp(fadeIn * fadeOut, 0, 1);
  }

  function currentChapter(p) {
    if (p < 0.18) return 0;
    if (p < 0.39) return 1;
    if (p < 0.61) return 2;
    if (p < 0.82) return 3;
    return 4;
  }

  function renderTour() {
    rafId = 0;
    const rect = tour.getBoundingClientRect();
    const scrollable = tour.offsetHeight - window.innerHeight;
    progress = clamp(-rect.top / Math.max(scrollable, 1), 0, 1);

    scenes.forEach((scene, index) => {
      const opacity = sceneOpacity(index, progress);
      scene.style.opacity = opacity.toFixed(3);

      let scale = 1.05;
      let x = 0;
      let y = 0;
      let blur = 0;

      if (index === 0) {
        const local = invLerp(0.0, 0.25, progress);
        scale = 1.03 + local * 0.34;
        x = local * -1.6;
        y = local * 2.2;
        blur = Math.max(0, local - 0.83) * 6;
      }

      if (index === 1) {
        const local = invLerp(0.15, 0.45, progress);
        scale = 1.04 + local * 0.42;
        x = local * -2.2;
        y = local * 2.6;
        blur = Math.max(0, local - 0.82) * 7;
      }

      if (index === 2) {
        const local = invLerp(0.35, 0.69, progress);
        scale = 1.2 - local * 0.17;
        x = 2 - local * 3.5;
        y = 1.5 - local * 1.5;
      }

      if (index === 3) {
        const local = invLerp(0.58, 0.86, progress);
        scale = 1.12 + local * 0.08;
        x = local * 4;
      }

      scene.style.transform = `translate3d(${x}%, ${y}%, 0) scale(${scale})`;
      scene.style.filter = `saturate(${0.94 + opacity * 0.08}) blur(${blur}px)`;
    });

    copies.forEach((copy, index) => {
      const opacity = copyOpacity(index, progress);
      const direction = index === 1 ? -1 : 1;
      const offset = (1 - opacity) * 34 * direction;
      copy.style.opacity = opacity.toFixed(3);
      copy.style.transform = window.innerWidth <= 760
        ? `translate3d(0, ${Math.abs(offset)}px, 0)`
        : `translate3d(${offset}px, -50%, 0)`;
      copy.classList.toggle('is-visible', opacity > 0.55);
    });

    const irisIn = smoothstep(0.29, 0.335, progress);
    const irisOut = 1 - smoothstep(0.36, 0.41, progress);
    const irisOpacity = irisIn * irisOut;
    transitionIris.style.opacity = (irisOpacity * 0.82).toFixed(3);
    transitionIris.style.transform = `scale(${2.3 - irisOpacity * 1.18})`;

    const hotspotOpacity = smoothstep(0.48, 0.52, progress) * (1 - smoothstep(0.58, 0.62, progress));
    hotspots.style.opacity = hotspotOpacity.toFixed(3);

    const planOpacity = smoothstep(0.83, 0.9, progress);
    planCard.style.opacity = planOpacity.toFixed(3);
    planCard.style.transform = window.innerWidth <= 760
      ? `translateY(-50%) scale(${0.84 + planOpacity * 0.13}) rotate(${(1 - planOpacity) * 2}deg)`
      : `translateY(-50%) scale(${0.88 + planOpacity * 0.12}) rotate(${(1 - planOpacity) * 2}deg)`;
    planCard.setAttribute('aria-hidden', planOpacity > 0.3 ? 'false' : 'true');

    lightBloom.style.opacity = String(0.45 + Math.sin(progress * Math.PI * 2) * 0.16);
    lightBloom.style.transform = `translate3d(${progress * -22}px, ${Math.sin(progress * Math.PI) * 26}px, 0) scale(${1 + progress * 0.22})`;

    progressFill.style.height = `${progress * 100}%`;
    const chapter = currentChapter(progress);
    progressCurrent.textContent = String(chapter + 1).padStart(2, '0');
    chapterButtons.forEach((button, index) => button.classList.toggle('is-active', index === chapter));

    scrollPrompt.style.opacity = progress < 0.035 ? '1' : '0';
    header.classList.toggle('is-condensed', window.scrollY > 45);
  }

  function requestRender() {
    if (!rafId) rafId = requestAnimationFrame(renderTour);
  }

  function scrollToChapter(index) {
    const targets = [0.02, 0.23, 0.45, 0.68, 0.88];
    const tourTop = tour.offsetTop;
    const scrollable = tour.offsetHeight - window.innerHeight;
    window.scrollTo({
      top: tourTop + scrollable * targets[index],
      behavior: reduceMotion ? 'auto' : 'smooth'
    });
  }

  chapterButtons.forEach((button) => {
    button.addEventListener('click', () => scrollToChapter(Number(button.dataset.chapter)));
  });

  startTour?.addEventListener('click', () => scrollToChapter(1));

  function closeMenu() {
    menuButton.setAttribute('aria-expanded', 'false');
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('menu-open');
  }

  menuButton?.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!open));
    mobileMenu.classList.toggle('is-open', !open);
    mobileMenu.setAttribute('aria-hidden', String(open));
    document.body.classList.toggle('menu-open', !open);
  });

  mobileMenu?.querySelectorAll('a, button').forEach((element) => {
    element.addEventListener('click', closeMenu);
  });



  function openEnquiry() {
    closeMenu();
    if (typeof enquiryDialog.showModal === 'function') {
      enquiryDialog.showModal();
      document.body.classList.add('dialog-open');
    }
  }

  document.querySelectorAll('[data-open-enquiry]').forEach((button) => {
    button.addEventListener('click', openEnquiry);
  });

  dialogClose?.addEventListener('click', () => enquiryDialog.close());
  enquiryDialog?.addEventListener('close', () => document.body.classList.remove('dialog-open'));
  enquiryDialog?.addEventListener('click', (event) => {
    const rect = enquiryDialog.getBoundingClientRect();
    const outside = event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
    if (outside) enquiryDialog.close();
  });

  enquiryForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const submitButton = enquiryForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    submitButton.textContent = 'Sending…';
    formStatus.textContent = '';

    window.setTimeout(() => {
      formStatus.textContent = 'Thank you. This prototype has captured the enquiry locally.';
      submitButton.textContent = 'Enquiry received';
      enquiryForm.reset();
      window.setTimeout(() => {
        submitButton.disabled = false;
        submitButton.textContent = 'Send enquiry';
      }, 2200);
    }, 800);
  });

  if (!reduceMotion) {
    stage.addEventListener('pointermove', (event) => {
      if (window.innerWidth <= 760) return;
      const x = (event.clientX / window.innerWidth - 0.5) * 2;
      const y = (event.clientY / window.innerHeight - 0.5) * 2;
      lightBloom.style.marginRight = `${x * -16}px`;
      lightBloom.style.marginTop = `${y * -12}px`;
    });
  }

  window.addEventListener('scroll', requestRender, { passive: true });
  window.addEventListener('resize', requestRender);
  window.addEventListener('load', requestRender);
  requestRender();

  // Initialize Lenis smooth scroll
  if (typeof Lenis !== 'undefined') {
    const lenis = new Lenis({
      duration: 1.5,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smooth: true,
    });
    
    const parallaxElements = document.querySelectorAll('[data-parallax]');
    
    lenis.on('scroll', () => {
      parallaxElements.forEach((el) => {
        const speed = parseFloat(el.getAttribute('data-parallax'));
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          const offset = (rect.top - window.innerHeight / 2) * speed;
          el.style.transform = `translate3d(0, ${offset}px, 0)`;
        }
      });
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  // Reveal Animations
  const revealElements = document.querySelectorAll('[data-reveal]');
  if (revealElements.length > 0 && typeof IntersectionObserver !== 'undefined') {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });
    revealElements.forEach((el) => revealObserver.observe(el));
  }



})();
