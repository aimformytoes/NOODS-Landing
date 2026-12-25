(function () {
  'use strict';

  const modal = document.getElementById('signup-modal');
  const floatingCta = document.getElementById('floating-cta');
  const modalClose = document.getElementById('modal-close');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const signupForm = document.getElementById('signup-form');
  const modalSuccess = document.getElementById('modal-success');
  const signupSubmit = document.getElementById('signup-submit');
  const formStatus = document.getElementById('form-status');
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const nameError = document.getElementById('name-error');
  const emailError = document.getElementById('email-error');
  const firstNameField = document.getElementById('signup-first-name');
  const lastNameField = document.getElementById('signup-last-name');
  const OPEN_SELECTOR = '#cta-btn, #footer-cta-btn, #floating-cta, #flavors-cta';
  const menuBtn = document.getElementById('site-menu-btn');
  const siteMenu = document.getElementById('site-menu');

  let lastFocused = null;

  function setFormStatus(message) {
    if (formStatus) {
      formStatus.textContent = message || '';
    }
  }

  function setMenuOpen(open) {
    if (!menuBtn || !siteMenu) return;
    siteMenu.hidden = !open;
    menuBtn.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    syncHeaderLogo();
  }

  let logoRaf = 0;
  let logoMetrics = null;

  function measureHeaderLogo() {
    const nav = document.querySelector('.site-nav--home');
    if (!nav) return null;
    const logo = nav.querySelector('.site-header__logo');
    const img = logo && logo.querySelector('img');
    const header = logo && logo.parentElement;
    if (!img || !header) return null;
    const headerW = header.clientWidth;
    const narrow = window.matchMedia('(max-width: 640px)').matches;
    const large = narrow
      ? Math.min(240, Math.max(1, headerW * 0.58))
      : Math.min(300, Math.max(1, headerW * 0.48));
    const compact = narrow ? Math.min(100, headerW * 0.36) : Math.min(118, headerW * 0.28);
    const layoutH = img.offsetHeight || img.getBoundingClientRect().height;
    if (!layoutH) return null;
    const compactH = narrow ? 60 : 68;
    const largeH = layoutH * 0.5 + (narrow ? 16 : 20);
    const hero = document.querySelector('.hero');
    if (hero) hero.style.paddingTop = Math.max(0, largeH - compactH).toFixed(2) + 'px';
    return {
      img: img,
      header: header,
      layoutH: layoutH,
      minScale: compact / large,
      hang: narrow ? 3 : 4,
      distance: narrow ? 110 : 160,
      compactH: compactH,
      largeH: largeH
    };
  }

  function applyHeaderLogo() {
    logoRaf = 0;
    if (!logoMetrics) logoMetrics = measureHeaderLogo();
    if (!logoMetrics) return;
    const menuOpen = siteMenu && !siteMenu.hidden;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const raw = menuOpen
      ? 1
      : reduced
        ? (window.scrollY > 12 ? 1 : 0)
        : Math.max(0, Math.min(1, window.scrollY / logoMetrics.distance));
    const e = raw * raw * (3 - 2 * raw);
    const headerH = logoMetrics.compactH + (logoMetrics.largeH - logoMetrics.compactH) * (1 - e);
    const scale = 1 + (logoMetrics.minScale - 1) * e;
    const hangTy = (1 - e) * (logoMetrics.layoutH * 0.5 + logoMetrics.hang);
    const visualH = logoMetrics.layoutH * scale;
    const centerNudge = e * Math.max(0, (headerH - visualH) / 2);
    const ty = hangTy - centerNudge;
    logoMetrics.header.style.height = headerH.toFixed(2) + 'px';
    logoMetrics.img.style.transform = 'translate3d(0,' + ty.toFixed(2) + 'px,0) scale(' + scale.toFixed(4) + ')';
  }

  function syncHeaderLogo() {
    if (logoRaf) return;
    logoRaf = window.requestAnimationFrame(applyHeaderLogo);
  }

  function openModal() {
    setMenuOpen(false);
    closeVideoModal();
    lastFocused = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    setFormStatus('');
    if (signupForm && !signupForm.hidden && nameInput) nameInput.focus();
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
    signupForm.hidden = false;
    modalSuccess.hidden = true;
    signupForm.reset();
    clearErrors();
    setFormStatus('');
    if (signupSubmit) {
      signupSubmit.disabled = false;
    }
    if (lastFocused) lastFocused.focus();
  }

  function clearErrors() {
    nameError.textContent = '';
    emailError.textContent = '';
    nameInput.classList.remove('is-error');
    emailInput.classList.remove('is-error');
  }

  function showFieldError(field, message) {
    const map = {
      name: [nameInput, nameError],
      email: [emailInput, emailError],
    };
    const entry = map[field];
    if (!entry) return false;
    entry[1].textContent = message;
    entry[0].classList.add('is-error');
    return true;
  }

  function validate() {
    clearErrors();
    let valid = true;

    if (!nameInput.value.trim()) {
      nameError.textContent = 'Please enter your name.';
      nameInput.classList.add('is-error');
      valid = false;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailInput.value.trim()) {
      emailError.textContent = 'Please enter your email.';
      emailInput.classList.add('is-error');
      valid = false;
    } else if (!emailPattern.test(emailInput.value.trim())) {
      emailError.textContent = 'Please enter a valid email address.';
      emailInput.classList.add('is-error');
      valid = false;
    }

    return valid;
  }

  function showSuccess() {
    setFormStatus('');
    signupForm.hidden = true;
    modalSuccess.hidden = false;
  }

  // Shopify re-renders the page after the native customer form posts; the
  // result marker tells us whether Shopify saved the signup.
  function restoreSignupResult() {
    const result = signupForm.querySelector('[data-signup-result]');
    if (!result) return;

    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, '', window.location.pathname + window.location.hash.replace(/^#signup-form$/, ''));
    }

    openModal();
    if (result.getAttribute('data-signup-result') === 'success') {
      showSuccess();
      return;
    }

    const message = result.getAttribute('data-signup-message') || 'We could not save your signup. Please try again.';
    const field = result.getAttribute('data-signup-field');
    if (!(field && showFieldError(field, message))) {
      setFormStatus(message);
    }
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest(OPEN_SELECTOR)) openModal();
  });

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);

  const videoModal = document.getElementById('video-modal');
  const videoPlayer = document.getElementById('video-modal-player');
  const videoModalClose = document.getElementById('video-modal-close');
  const videoModalBackdrop = document.getElementById('video-modal-backdrop');
  const instagramBtn = document.getElementById('instagram-btn');

  function openVideoModal() {
    if (!videoModal || !videoPlayer) return;
    setMenuOpen(false);
    if (modal && !modal.hidden) closeModal();
    videoModal.hidden = false;
    document.body.style.overflow = 'hidden';
    const heroVideo = document.querySelector('.hero__video');
    if (heroVideo) heroVideo.pause();
    videoPlayer.muted = false;
    try {
      videoPlayer.currentTime = 0;
    } catch (err) {}
    const pending = videoPlayer.play();
    if (pending && typeof pending.catch === 'function') {
      pending.catch(function () {
        videoPlayer.muted = true;
        videoPlayer.play().catch(function () {});
      });
    }
  }

  function closeVideoModal() {
    if (!videoModal || !videoPlayer || videoModal.hidden) return;
    videoPlayer.pause();
    videoModal.hidden = true;
    if (!modal || modal.hidden) document.body.style.overflow = '';
    const heroVideo = document.querySelector('.hero__video');
    if (heroVideo) heroVideo.play().catch(function () {});
  }

  if (instagramBtn) instagramBtn.addEventListener('click', openVideoModal);
  if (videoModalClose) videoModalClose.addEventListener('click', closeVideoModal);
  if (videoModalBackdrop) videoModalBackdrop.addEventListener('click', closeVideoModal);

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (videoModal && !videoModal.hidden) {
      closeVideoModal();
      return;
    }
    if (modal && !modal.hidden) {
      closeModal();
      return;
    }
    if (siteMenu && !siteMenu.hidden) setMenuOpen(false);
  });

  if (menuBtn && siteMenu) {
    menuBtn.addEventListener('click', function () {
      setMenuOpen(siteMenu.hidden);
    });
    siteMenu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenuOpen(false);
    });
    document.addEventListener('click', function (e) {
      if (siteMenu.hidden) return;
      if (e.target.closest('#site-menu') || e.target.closest('#site-menu-btn')) return;
      setMenuOpen(false);
    });
  }

  if (signupForm) {
    signupForm.noValidate = true;
    signupForm.addEventListener('submit', function (e) {
      if (!validate()) {
        e.preventDefault();
        return;
      }

      const parts = nameInput.value.trim().replace(/\s+/g, ' ').split(' ');
      firstNameField.value = parts.shift();
      lastNameField.value = parts.join(' ');
      emailInput.value = emailInput.value.trim();

      setFormStatus('Submitting…');
      window.setTimeout(function () {
        if (signupSubmit) signupSubmit.disabled = true;
      }, 0);
    });

    window.addEventListener('pageshow', function () {
      if (signupSubmit) signupSubmit.disabled = false;
    });

    restoreSignupResult();
  }

  const footerForm = document.getElementById('footer-signup');
  const footerName = document.getElementById('footer-name');
  const footerEmail = document.getElementById('footer-email');
  const footerNameError = document.getElementById('footer-name-error');
  const footerEmailError = document.getElementById('footer-email-error');
  const footerFirstName = document.getElementById('footer-first-name');
  const footerLastName = document.getElementById('footer-last-name');
  const footerSubmit = document.getElementById('footer-signup-submit');
  const footerStatus = document.getElementById('footer-signup-status');
  const footerThanks = document.getElementById('footer-signup-thanks');

  function setFooterStatus(message) {
    if (footerStatus) footerStatus.textContent = message || '';
  }

  function clearFooterErrors() {
    if (footerNameError) footerNameError.textContent = '';
    if (footerEmailError) footerEmailError.textContent = '';
    if (footerName) footerName.classList.remove('is-error');
    if (footerEmail) footerEmail.classList.remove('is-error');
  }

  function validateFooter() {
    clearFooterErrors();
    let valid = true;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!footerName.value.trim()) {
      footerNameError.textContent = 'Please enter your name.';
      footerName.classList.add('is-error');
      valid = false;
    }

    if (!footerEmail.value.trim()) {
      footerEmailError.textContent = 'Please enter your email.';
      footerEmail.classList.add('is-error');
      valid = false;
    } else if (!emailPattern.test(footerEmail.value.trim())) {
      footerEmailError.textContent = 'Please enter a valid email address.';
      footerEmail.classList.add('is-error');
      valid = false;
    }

    return valid;
  }

  function showFooterSuccess() {
    setFooterStatus('');
    footerForm.hidden = true;
    footerThanks.hidden = false;
    const card = document.querySelector('.footer-signup');
    if (card) card.scrollIntoView({ block: 'center' });
  }

  if (footerForm && footerName && footerEmail) {
    footerForm.noValidate = true;
    footerForm.addEventListener('submit', function (e) {
      if (!validateFooter()) {
        e.preventDefault();
        return;
      }

      const parts = footerName.value.trim().replace(/\s+/g, ' ').split(' ');
      footerFirstName.value = parts.shift();
      footerLastName.value = parts.join(' ');
      footerEmail.value = footerEmail.value.trim();
      setFooterStatus('Submitting…');
      window.setTimeout(function () {
        if (footerSubmit) footerSubmit.disabled = true;
      }, 0);
    });

    window.addEventListener('pageshow', function () {
      if (footerSubmit) footerSubmit.disabled = false;
    });

    const footerResult = footerForm.querySelector('[data-signup-result]');
    if (footerResult) {
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', window.location.pathname + window.location.hash.replace(/^#footer-signup$/, ''));
      }
      if (footerResult.getAttribute('data-signup-result') === 'success') {
        showFooterSuccess();
      } else {
        const message = footerResult.getAttribute('data-signup-message') || 'We could not save your email. Please try again.';
        const field = footerResult.getAttribute('data-signup-field');
        if (field === 'email') {
          footerEmailError.textContent = message;
          footerEmail.classList.add('is-error');
        } else {
          setFooterStatus(message);
        }
        const card = document.querySelector('.footer-signup');
        if (card) card.scrollIntoView({ block: 'center' });
      }
    }
  }

  function initHeroVideo(root) {
    const heroVideo = root.querySelector('.hero__video');
    if (heroVideo) {
      heroVideo.play().catch(function () {});
    }
  }

  /* Scroll reveal */
  const revealObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    )
    : null;

  function initReveal(root) {
    root.querySelectorAll('.reveal, .product-reveal').forEach(function (el) {
      if (revealObserver) {
        revealObserver.observe(el);
      } else {
        el.classList.add('is-visible');
      }
    });
  }

  /* Fixed logo and floating CTA appear after scrolling past the hero */
  let heroObservers = [];
  function initHeroWatch() {
    const hero = document.getElementById('hero');
    heroObservers.forEach(function (observer) { observer.disconnect(); });
    heroObservers = [];
    if (!hero || !('IntersectionObserver' in window)) return;

    if (floatingCta) {
      const ctaObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            floatingCta.hidden = entry.isIntersecting;
          });
        },
        { threshold: 0.05 }
      );
      ctaObserver.observe(hero);
      heroObservers.push(ctaObserver);
    }
  }

  /* Products title: one continuous noodle worm around the full border */
  function initProductsNoodleBorder(root) {
    root.querySelectorAll('[data-noodle-border]').forEach(initOneNoodleBorder);
  }

  function initOneNoodleBorder(box) {
    const svg = box.querySelector('.products__noodle-loop');
    const fillPath = box.querySelector('.products__noodle-loop__fill');
    const shadowPath = box.querySelector('.products__noodle-loop__shadow');
    const bodyPath = box.querySelector('.products__noodle-loop__body');
    const highlightPath = box.querySelector('.products__noodle-loop__highlight');
    if (!svg || !fillPath || !shadowPath || !bodyPath || !highlightPath) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const measurePath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const WIGGLE_SPEED = 2.4;
    let rafId = 0;
    let running = false;
    let lastPhase = 0;

    function closedSplinePath(points) {
      const n = points.length;
      if (n < 4) return '';

      let d = 'M ' + points[0].x.toFixed(2) + ' ' + points[0].y.toFixed(2);
      for (let i = 0; i < n; i += 1) {
        const p0 = points[(i - 1 + n) % n];
        const p1 = points[i];
        const p2 = points[(i + 1) % n];
        const p3 = points[(i + 2) % n];
        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = p1.y + (p2.y - p0.y) / 6;
        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = p2.y - (p3.y - p1.y) / 6;
        d += ' C ' +
          cp1x.toFixed(2) + ' ' + cp1y.toFixed(2) + ', ' +
          cp2x.toFixed(2) + ' ' + cp2y.toFixed(2) + ', ' +
          p2.x.toFixed(2) + ' ' + p2.y.toFixed(2);
      }
      return d + ' Z';
    }

    function roundedRectD(x, y, w, h, r) {
      return (
        'M ' + (x + r) + ' ' + y +
        ' H ' + (x + w - r) +
        ' A ' + r + ' ' + r + ' 0 0 1 ' + (x + w) + ' ' + (y + r) +
        ' V ' + (y + h - r) +
        ' A ' + r + ' ' + r + ' 0 0 1 ' + (x + w - r) + ' ' + (y + h) +
        ' H ' + (x + r) +
        ' A ' + r + ' ' + r + ' 0 0 1 ' + x + ' ' + (y + h - r) +
        ' V ' + (y + r) +
        ' A ' + r + ' ' + r + ' 0 0 1 ' + (x + r) + ' ' + y +
        ' Z'
      );
    }

    const LOOP_INSET = 16;
    const LOOP_AMP = 12;
    const LOOP_WAVES = 14;
    const FILL_PULL_IN = 10.5;
    let boxW = 0;
    let boxH = 0;

    function readBoxSize() {
      const rect = box.getBoundingClientRect();
      boxW = Math.max(1, Math.round(rect.width));
      boxH = Math.max(1, Math.round(rect.height));
    }

    function buildWavyLoop(width, height, phaseOffset, pullInward, inset, amp) {
      const frameW = Math.max(40, width - inset * 2);
      const frameH = Math.max(40, height - inset * 2);
      const radius = Math.min(24, frameW * 0.12, frameH * 0.22);
      const x = inset;
      const y = inset;

      measurePath.setAttribute('d', roundedRectD(x, y, frameW, frameH, radius));
      const total = measurePath.getTotalLength();
      const samples = Math.max(72, Math.min(120, Math.floor(total / 4)));
      const points = [];

      for (let i = 0; i < samples; i += 1) {
        const t = i / samples;
        const len = t * total;
        const p = measurePath.getPointAtLength(len);
        const pNext = measurePath.getPointAtLength((len + total / samples) % total);
        const dx = pNext.x - p.x;
        const dy = pNext.y - p.y;
        const mag = Math.hypot(dx, dy) || 1;
        const nx = dy / mag;
        const ny = -dx / mag;
        const wave = amp * Math.sin(t * LOOP_WAVES * Math.PI * 2 + phaseOffset);
        const radial = wave - pullInward;
        points.push({ x: p.x + nx * radial, y: p.y + ny * radial });
      }

      return closedSplinePath(points);
    }

    function render(phase) {
      const width = boxW;
      const height = boxH;
      if (!width || !height) return;

      svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);

      const narrow = width < 640;
      const inset = narrow ? 6 : LOOP_INSET;
      const amp = narrow ? 4 : LOOP_AMP;
      const pull = narrow ? 4 : FILL_PULL_IN;
      const dFill = buildWavyLoop(width, height, phase, pull, inset, amp);
      const dNoodle = buildWavyLoop(width, height, phase, 0, inset, amp);

      fillPath.setAttribute('d', dFill);
      shadowPath.setAttribute('d', dNoodle);
      bodyPath.setAttribute('d', dNoodle);
      highlightPath.setAttribute('d', dNoodle);
    }

    function tick(now) {
      if (!box.isConnected) {
        stop();
        return;
      }
      lastPhase = motionQuery.matches ? 0 : (now / 1000) * WIGGLE_SPEED;
      render(lastPhase);
      rafId = window.requestAnimationFrame(tick);
    }

    function start() {
      if (running) return;
      running = true;
      rafId = window.requestAnimationFrame(tick);
    }

    function stop() {
      running = false;
      window.cancelAnimationFrame(rafId);
    }

    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(function () {
        readBoxSize();
        render(lastPhase);
      });
      ro.observe(box);
    } else {
      window.addEventListener('resize', function () {
        readBoxSize();
        render(lastPhase);
      });
    }
    readBoxSize();

    motionQuery.addEventListener('change', function () {
      render(lastPhase);
    });
    start();

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    });
  }


  /* Flavors: three cups orbiting on an ellipse, front cup in the middle */
  function initFlavorCarousel(root) {
    const carousel = root.querySelector('[data-flavor-carousel]');
    if (!carousel) return;

    const stage = carousel.querySelector('.flavors__stage');
    const cups = Array.prototype.slice.call(carousel.querySelectorAll('.flavor-cup'));
    const nameEl = carousel.querySelector('.flavors__name');
    const prevBtn = carousel.querySelector('[data-flavor-prev]');
    const nextBtn = carousel.querySelector('[data-flavor-next]');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const count = cups.length;
    const step = 360 / count;
    const SPIN_MS = 1100;
    const AUTOPLAY_MS = 3400;

    let rotation = 0;
    let index = 0;
    let animId = 0;
    let autoplayId = 0;
    let paused = false;
    let inView = false;

    function easeOutCubic(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    // Stage size is read on resize only so the spin stays on the compositor.
    let stageMetrics = { compact: false, rx: 0, ry: 0 };
    let frontCup = null;

    function measureStage() {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      const compact = w < 640;
      stageMetrics = {
        compact: compact,
        rx: w * (compact ? 0.27 : 0.36),
        ry: h * 0.1
      };
    }

    function layout(settled) {
      const compact = stageMetrics.compact;
      const rx = stageMetrics.rx;
      const ry = stageMetrics.ry;
      let nextFront = null;

      cups.forEach(function (cup, i) {
        const theta = ((i * step - rotation) * Math.PI) / 180;
        const depth = (Math.cos(theta) + 1) / 2;
        const x = Math.sin(theta) * rx;
        // On a phone the two back cups sit higher so their tops stay visible.
        const y = compact
          ? -170 + depth * 134
          : -(1 - depth) * ry * 2;
        const scale = compact
          ? 0.5 + 0.58 * depth
          : 0.8 + 0.2 * depth;
        const tilt = Math.sin(theta) * -10;

        cup.style.transform =
          'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) ' +
          'scale(' + scale.toFixed(3) + ') rotate(' + tilt.toFixed(2) + 'deg)';
        const z = Math.round(depth * 100);
        if (cup._z !== z) {
          cup._z = z;
          cup.style.zIndex = String(z);
        }
        if (depth > 0.95) nextFront = cup;
      });

      if (nextFront !== frontCup) {
        cups.forEach(function (cup) {
          const front = cup === nextFront;
          cup.setAttribute('aria-hidden', front ? 'false' : 'true');
          if (front) cup.removeAttribute('tabindex');
          else cup.setAttribute('tabindex', '-1');
        });
        frontCup = nextFront;
      }

      if (settled) {
        cups.forEach(function (cup, i) {
          const theta = ((i * step - rotation) * Math.PI) / 180;
          const depth = (Math.cos(theta) + 1) / 2;
          cup.style.filter = 'brightness(' + (0.82 + 0.18 * depth).toFixed(3) + ')';
        });
      }
    }

    function spinTo(target) {
      window.cancelAnimationFrame(animId);
      index = ((Math.round(target / step) % count) + count) % count;
      if (nameEl) nameEl.textContent = cups[index].getAttribute('data-name');

      if (motionQuery.matches) {
        rotation = target;
        layout(true);
        return;
      }

      const from = rotation;
      const start = performance.now();

      function frame(now) {
        const t = Math.min(1, (now - start) / SPIN_MS);
        rotation = from + (target - from) * easeOutCubic(t);
        layout(t === 1);
        if (t < 1) animId = window.requestAnimationFrame(frame);
      }
      animId = window.requestAnimationFrame(frame);
    }

    function go(delta) {
      const base = Math.round(rotation / step) * step;
      spinTo(base + delta * step);
    }

    function stopAutoplay() {
      window.clearInterval(autoplayId);
      autoplayId = 0;
    }

    function startAutoplay() {
      stopAutoplay();
      if (motionQuery.matches || paused || !inView || document.hidden) return;
      autoplayId = window.setInterval(function () {
        if (!carousel.isConnected) {
          stopAutoplay();
          return;
        }
        go(1);
      }, AUTOPLAY_MS);
    }

    function userGo(fn) {
      fn();
      startAutoplay();
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { userGo(function () { go(-1); }); });
    if (nextBtn) nextBtn.addEventListener('click', function () { userGo(function () { go(1); }); });

    carousel.addEventListener('mouseenter', function () { paused = true; stopAutoplay(); });
    carousel.addEventListener('mouseleave', function () { paused = false; startAutoplay(); });

    let swipeX = null;
    let suppressCupClick = false;
    stage.addEventListener('pointerdown', function (e) {
      swipeX = e.clientX;
      suppressCupClick = false;
    });
    stage.addEventListener('pointerup', function (e) {
      if (swipeX === null) return;
      const dx = e.clientX - swipeX;
      swipeX = null;
      if (Math.abs(dx) > 40) {
        suppressCupClick = true;
        userGo(function () { go(dx < 0 ? 1 : -1); });
      }
    });
    stage.addEventListener('click', function (e) {
      const cup = e.target.closest && e.target.closest('.flavor-cup');
      if (!cup) return;
      if (suppressCupClick) {
        suppressCupClick = false;
        return;
      }
      const targetIndex = cups.indexOf(cup);
      if (targetIndex < 0 || targetIndex === index) return;
      let delta = targetIndex - index;
      if (delta > count / 2) delta -= count;
      if (delta < -count / 2) delta += count;
      userGo(function () { go(delta); });
    });

    document.addEventListener('visibilitychange', startAutoplay);
    window.addEventListener('resize', function () {
      measureStage();
      layout(true);
    });
    measureStage();
    layout(true);

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          inView = entry.isIntersecting;
          if (inView && !carousel.classList.contains('is-popped')) {
            carousel.classList.add('is-popped');
            window.setTimeout(startAutoplay, 1600);
          } else if (inView) {
            startAutoplay();
          } else {
            stopAutoplay();
          }
        });
      }, { threshold: 0.3 });
      io.observe(carousel);
    } else {
      carousel.classList.add('is-popped');
      inView = true;
      startAutoplay();
    }
  }

  function initFlavorGallery(root) {
    root.querySelectorAll('[data-flavor-gallery]').forEach(function (gallery) {
      const photo = gallery.querySelector('[data-flavor-photo]');
      const thumbs = gallery.querySelectorAll('[data-flavor-thumb]');
      if (!photo || !thumbs.length) return;

      thumbs.forEach(function (thumb) {
        thumb.addEventListener('click', function () {
          const src = thumb.getAttribute('data-src');
          if (!src) return;
          photo.src = src;
          photo.alt = thumb.getAttribute('data-alt') || '';
          thumbs.forEach(function (other) {
            const on = other === thumb;
            other.classList.toggle('is-active', on);
            if (on) other.setAttribute('aria-current', 'true');
            else other.removeAttribute('aria-current');
          });
        });
      });
    });
  }

  function initFlavorBuy(root) {
    root.querySelectorAll('.flavor-product__form').forEach(function (form) {
      const select = form.querySelector('[data-variant-select]');
      const button = form.querySelector('[data-add-button]');
      const info = form.closest('.flavor-product__info');
      const price = info ? info.querySelector('[data-flavor-price]') : null;
      if (!select || !button) return;

      select.addEventListener('change', function () {
        const option = select.options[select.selectedIndex];
        if (!option) return;
        const available = option.getAttribute('data-available') === 'true';
        button.disabled = !available;
        button.textContent = available ? 'Add to cart' : 'Sold out';
        if (price && option.getAttribute('data-price')) {
          price.textContent = option.getAttribute('data-price');
        }
      });
    });
  }

  function initBenefitFlips(root) {
    root.querySelectorAll('.product-card__flip').forEach(function (button) {
      if (button.dataset.flipReady === 'true') return;
      button.dataset.flipReady = 'true';
      var front = button.querySelector('.product-card__face--front');
      var back = button.querySelector('.product-card__face--back');
      function sync() {
        var flipped = button.classList.contains('is-flipped');
        button.setAttribute('aria-expanded', flipped ? 'true' : 'false');
        if (front) front.setAttribute('aria-hidden', flipped ? 'true' : 'false');
        if (back) back.setAttribute('aria-hidden', flipped ? 'false' : 'true');
      }
      sync();
      button.addEventListener('click', function () {
        button.classList.toggle('is-flipped');
        sync();
      });
    });
  }

  function initSections(root) {
    initHeroVideo(root);
    initReveal(root);
    initProductsNoodleBorder(root);
    initBenefitFlips(root);
    initFlavorCarousel(root);
    initFlavorGallery(root);
    initFlavorBuy(root);
  }

  initSections(document);
  initHeroWatch();
  syncHeaderLogo();
  window.addEventListener('scroll', syncHeaderLogo, { passive: true });
  window.addEventListener('resize', function () {
    logoMetrics = null;
    syncHeaderLogo();
  });
  const homeLogo = document.querySelector('.site-nav--home .site-header__logo img');
  if (homeLogo && !homeLogo.complete) {
    homeLogo.addEventListener('load', function () {
      logoMetrics = null;
      syncHeaderLogo();
    });
  }

  // Theme editor: sections are re-rendered in place when edited.
  document.addEventListener('shopify:section:load', function (e) {
    initSections(e.target);
    if (window.Shopify && window.Shopify.designMode) {
      e.target.querySelectorAll('.reveal, .product-reveal').forEach(function (el) {
        el.classList.add('is-visible');
      });
    }
    initHeroWatch();
  });
})();
