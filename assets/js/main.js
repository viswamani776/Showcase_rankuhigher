/* ============================================================
   RANK YOU HIGHER — Main JavaScript
   ============================================================ */

/* ── Navbar ─────────────────────────────────────────────────── */
(function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mobileMenu= document.getElementById('mobileMenu');
  const mobileLinks = mobileMenu ? mobileMenu.querySelectorAll('a') : [];

  // Scroll state
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  // Hamburger toggle
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      mobileMenu.classList.toggle('open');
      document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
    });

    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        mobileMenu.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }
})();

/* ── Scroll Reveal ───────────────────────────────────────────── */
(function initScrollReveal() {
  const targets = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  if (!targets.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  targets.forEach(el => observer.observe(el));
})();

/* ── Animated Counters ──────────────────────────────────────── */
(function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  function easeOutQuart(t) { return 1 - Math.pow(1 - t, 4); }

  function animateCounter(el) {
    const target   = parseFloat(el.getAttribute('data-count'));
    const suffix   = el.getAttribute('data-suffix') || '';
    const prefix   = el.getAttribute('data-prefix') || '';
    const duration = 2000;
    const start    = performance.now();

    function update(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased    = easeOutQuart(progress);
      const current  = Math.round(eased * target);

      // Format with + or decimal
      const display = Number.isInteger(target)
        ? current.toLocaleString()
        : current.toFixed(1);

      el.textContent = prefix + display + suffix;

      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
})();

/* ── Testimonials Carousel ──────────────────────────────────── */
(function initTestimonials() {
  const track  = document.querySelector('.testimonials-track');
  const prevBtn= document.getElementById('tPrev');
  const nextBtn= document.getElementById('tNext');
  const dotsContainer = document.querySelector('.t-dots');
  if (!track) return;

  const cards     = track.querySelectorAll('.testimonial-card');
  const total     = cards.length;
  let   current   = 0;
  let   autoTimer = null;

  function getVisibleCardsCount() {
    if (window.innerWidth > 1024) return 3;
    if (window.innerWidth > 768) return 2;
    return 1;
  }

  function getCardWidth() {
    if (!cards[0]) return 380;
    // We use the exact clientWidth of a card plus the gap
    return cards[0].getBoundingClientRect().width + 24; 
  }

  // Update dots dynamically based on the number of slides
  function updateDots() {
    if (!dotsContainer) return;
    const visible = getVisibleCardsCount();
    const maxIndex = total - visible; // number of steps we can slide
    const numDots = Math.max(1, maxIndex + 1);

    dotsContainer.innerHTML = '';
    for (let i = 0; i < numDots; i++) {
      const dot = document.createElement('div');
      dot.className = `t-dot${i === current ? ' active' : ''}`;
      dot.addEventListener('click', () => {
        clearInterval(autoTimer);
        goTo(i);
        resetAuto();
      });
      dotsContainer.appendChild(dot);
    }
  }

  function goTo(index) {
    const visible = getVisibleCardsCount();
    const maxIndex = total - visible;
    
    // Clamp or wrap index
    if (maxIndex <= 0) {
      current = 0;
    } else {
      current = (index + (maxIndex + 1)) % (maxIndex + 1);
    }

    const offset = current * getCardWidth();
    track.style.transform = `translateX(-${offset}px)`;
    
    // Update dots active class
    const dots = dotsContainer.querySelectorAll('.t-dot');
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  function next() {
    const visible = getVisibleCardsCount();
    const maxIndex = total - visible;
    if (current >= maxIndex) {
      goTo(0);
    } else {
      goTo(current + 1);
    }
  }

  function prev() {
    const visible = getVisibleCardsCount();
    const maxIndex = total - visible;
    if (current <= 0) {
      goTo(maxIndex);
    } else {
      goTo(current - 1);
    }
  }

  if (nextBtn) nextBtn.addEventListener('click', () => { clearInterval(autoTimer); next(); resetAuto(); });
  if (prevBtn) prevBtn.addEventListener('click', () => { clearInterval(autoTimer); prev(); resetAuto(); });

  function resetAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(next, 5000);
  }
  
  // Initial setup and handling resize
  function init() {
    updateDots();
    goTo(current);
    resetAuto();
  }

  init();

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      // Keep current index within valid bounds after resize
      const visible = getVisibleCardsCount();
      const maxIndex = total - visible;
      if (current > maxIndex) {
        current = Math.max(0, maxIndex);
      }
      init();
    }, 150);
  });

  // Touch / swipe support
  let startX = 0;
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend',   e => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) { 
      clearInterval(autoTimer);
      diff > 0 ? next() : prev(); 
      resetAuto();
    }
  });
})();

/* ── Smooth active nav link highlight ──────────────────────── */
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          link.classList.toggle('active-link',
            link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => observer.observe(s));
})();

/* ── Parallax on hero shapes ─────────────────────────────────── */
(function initParallax() {
  const orbs = document.querySelectorAll('.orb');
  if (!orbs.length) return;

  window.addEventListener('mousemove', e => {
    const cx = window.innerWidth  / 2;
    const cy = window.innerHeight / 2;
    const dx = (e.clientX - cx) / cx;
    const dy = (e.clientY - cy) / cy;

    orbs.forEach((orb, i) => {
      const factor = (i + 1) * 12;
      orb.style.transform = `translate(${dx * factor}px, ${dy * factor}px)`;
    });
  }, { passive: true });
})();

/* ── Service cards hover glow ─────────────────────────────────── */
(function initCardGlow() {
  const cards = document.querySelectorAll('.service-card, .stat-card');
  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });
})();

/* ── Form submission feedback ─────────────────────────────────── */
(function initForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const original = btn.innerHTML;

    btn.innerHTML = '✓ Message Sent!';
    btn.style.background = 'linear-gradient(135deg, #8bba44, #a8d456)';
    btn.disabled = true;

    setTimeout(() => {
      btn.innerHTML = original;
      btn.style.background = '';
      btn.disabled = false;
      form.reset();
    }, 3000);
  });
})();

/* ── Portfolio filter (main + subcategory tabs) ─────────────────────────── */
(function initPortfolioFilter() {
  const mainBtns = document.querySelectorAll('.filter-btn[data-main]:not([data-sub])');
  const subGroups = document.querySelectorAll('.sub-filter-group');
  const subBtns = document.querySelectorAll('.sub-filter-group .filter-btn[data-sub]');
  const cards = document.querySelectorAll('.portfolio-card');

  if (!mainBtns.length || !subBtns.length || !cards.length) return;

  let activeMain = mainBtns[0]?.getAttribute('data-main') || 'all';
  let activeSub = 'all';

  function updateActiveButtons() {
    mainBtns.forEach(btn => btn.classList.toggle('active', btn.getAttribute('data-main') === activeMain));

    subGroups.forEach(group => {
      const isVisible = group.getAttribute('data-main') === activeMain;
      group.style.display = isVisible ? 'flex' : 'none';
    });

    subBtns.forEach(btn => {
      const belongsToActiveMain = btn.getAttribute('data-main') === activeMain;
      btn.classList.toggle('active', belongsToActiveMain && btn.getAttribute('data-sub') === activeSub);
    });
  }

  function applyFilters() {
    cards.forEach(card => {
      const cardMain = card.getAttribute('data-main') || 'all';
      const cardSub = card.getAttribute('data-sub') || 'all';
      const matchMain = activeMain === 'all' || cardMain === activeMain;
      const matchSub = activeSub === 'all' || cardSub === activeSub;
      const show = matchMain && matchSub;

      card.style.display = show ? '' : 'none';
      if (show) {
        card.style.animation = 'none';
        requestAnimationFrame(() => { card.style.animation = ''; });
      }
    });
  }

  mainBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      activeMain = btn.getAttribute('data-main') || 'all';
      activeSub = 'all';
      updateActiveButtons();
      applyFilters();
    });
  });

  const scrollWrappers = document.querySelectorAll('.filter-scroll');
  let isDragging = false;
  let startX = 0;
  let scrollLeft = 0;

  scrollWrappers.forEach(wrapper => {
    wrapper.addEventListener('mousedown', (e) => {
      isDragging = true;
      wrapper.classList.add('dragging');
      startX = e.pageX - wrapper.offsetLeft;
      scrollLeft = wrapper.scrollLeft;
    });

    wrapper.addEventListener('mouseleave', () => {
      isDragging = false;
      wrapper.classList.remove('dragging');
    });

    wrapper.addEventListener('mouseup', () => {
      isDragging = false;
      wrapper.classList.remove('dragging');
    });

    wrapper.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      e.preventDefault();
      const x = e.pageX - wrapper.offsetLeft;
      const walk = (x - startX) * 1.2;
      wrapper.scrollLeft = scrollLeft - walk;
    });

    wrapper.addEventListener('touchstart', (e) => {
      isDragging = true;
      startX = e.touches[0].pageX - wrapper.offsetLeft;
      scrollLeft = wrapper.scrollLeft;
    }, { passive: true });

    wrapper.addEventListener('touchmove', (e) => {
      if (!isDragging) return;
      const x = e.touches[0].pageX - wrapper.offsetLeft;
      const walk = (x - startX) * 1.2;
      wrapper.scrollLeft = scrollLeft - walk;
    }, { passive: true });

    wrapper.addEventListener('touchend', () => {
      isDragging = false;
    });
  });

  document.querySelectorAll('.filter-arrow').forEach(button => {
    button.addEventListener('click', () => {
      const targetId = button.getAttribute('data-scroll-target');
      const direction = button.getAttribute('data-direction') === 'left' ? -1 : 1;
      const target = document.getElementById(targetId);
      if (target) {
        target.scrollBy({ left: direction * 220, behavior: 'smooth' });
      }
    });
  });

  subBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      activeSub = btn.getAttribute('data-sub') || 'all';
      updateActiveButtons();
      applyFilters();
    });
  });

  updateActiveButtons();
  applyFilters();
})();

/* ── Typed text animation in hero ──────────────────────────── */
(function initTyped() {
  const el = document.getElementById('typedText');
  if (!el) return;

  const words  = ['Coimbatore', 'Tamil Nadu', 'South India'];
  let   wIdx   = 0;
  let   cIdx   = 0;
  let   deleting = false;
  let   delay  = 120;

  function tick() {
    const word = words[wIdx];
    if (!deleting) {
      el.textContent = word.slice(0, ++cIdx);
      if (cIdx === word.length) { deleting = true; delay = 2000; }
      else delay = 100;
    } else {
      el.textContent = word.slice(0, --cIdx);
      delay = 60;
      if (cIdx === 0) { deleting = false; wIdx = (wIdx + 1) % words.length; delay = 400; }
    }
    setTimeout(tick, delay);
  }
  setTimeout(tick, 1200);
})();
