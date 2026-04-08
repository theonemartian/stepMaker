/* ============================================================
   STEP MAKERS DANCE ACADEMY — Main JavaScript
   ============================================================ */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initIntroAnimation();
  initCursor();
  initNav();
  initScrollReveal();
  initGalleryDrag();
  initClassFilter();
  initPageTransitions();
  initMobileNav();
  initHeroParallax();
  initFormHandler();
  setActiveNavLink();
});

/* ============================================================
   INTRO ANIMATION (runs on home page only)
   ============================================================ */
function initIntroAnimation() {
  const overlay = document.getElementById('intro-overlay');
  if (!overlay) return;

  document.body.style.overflow = 'hidden';

  const letters = overlay.querySelectorAll('.intro-letter');
  let delay = 0;

  letters.forEach(letter => {
    const isSpace = letter.classList.contains('space');
    setTimeout(() => {
      letter.classList.add('slammed');
    }, delay);
    delay += isSpace ? 40 : 78;
  });

  // Show subtitle
  const sub = overlay.querySelector('.intro-sub');
  setTimeout(() => {
    if (sub) sub.classList.add('visible');
  }, delay + 100);

  // Dismiss overlay
  setTimeout(() => {
    overlay.classList.add('done');
    document.body.style.overflow = '';
    setTimeout(() => {
      overlay.style.display = 'none';
    }, 600);
  }, delay + 920);
}

/* ============================================================
   CUSTOM CURSOR
   ============================================================ */
function initCursor() {
  // Skip on touch devices
  if (!matchMedia('(hover: hover)').matches) return;

  const dot   = document.querySelector('.cursor');
  const ring  = document.querySelector('.cursor-ring');
  if (!dot) return;

  // Dot size offsets (half of width/height to center)
  const DOT_OFF  = 5;  // half of 10px
  const RING_OFF = 19; // half of 38px

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX  = mouseX;
  let ringY  = mouseY;

  // Position dot instantly on every mouse move
  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.transform = `translate(${mouseX - DOT_OFF}px, ${mouseY - DOT_OFF}px)`;
  });

  // Smooth lagging ring via rAF
  (function animRing() {
    ringX += (mouseX - ringX) * 0.13;
    ringY += (mouseY - ringY) * 0.13;
    if (ring) {
      ring.style.transform = `translate(${ringX - RING_OFF}px, ${ringY - RING_OFF}px)`;
    }
    requestAnimationFrame(animRing);
  })();

  // Hover state on interactive elements
  const hoverTargets = 'a, button, .class-mini-card, .gallery-item, .filter-btn, .class-full-card, .testimonial-card, .social-link, input, select, textarea';

  document.querySelectorAll(hoverTargets).forEach(el => {
    el.addEventListener('mouseenter', () => {
      dot.classList.add('is-hovering');
      if (ring) ring.classList.add('is-hovering');
    });
    el.addEventListener('mouseleave', () => {
      dot.classList.remove('is-hovering');
      if (ring) ring.classList.remove('is-hovering');
    });
  });

  // Hide only when mouse fully leaves the browser window (not on scroll)
  document.documentElement.addEventListener('mouseleave', e => {
    if (e.clientY <= 0 || e.clientX <= 0 || e.clientX >= window.innerWidth || e.clientY >= window.innerHeight) {
      dot.style.opacity = '0';
      if (ring) ring.style.opacity = '0';
    }
  });
  document.documentElement.addEventListener('mouseenter', () => {
    dot.style.opacity = '1';
    if (ring) ring.style.opacity = '1';
  });
}

/* ============================================================
   NAVIGATION SCROLL BEHAVIOR
   ============================================================ */
function initNav() {
  const nav = document.querySelector('.nav');
  if (!nav) return;

  const handleScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();
}

/* ============================================================
   MOBILE NAV TOGGLE
   ============================================================ */
function initMobileNav() {
  const toggle = document.querySelector('.nav-toggle');
  const wrap   = document.querySelector('.nav-links-wrap');
  if (!toggle || !wrap) return;

  toggle.addEventListener('click', () => {
    const isOpen = toggle.classList.toggle('open');
    wrap.classList.toggle('open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  wrap.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      toggle.classList.remove('open');
      wrap.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

/* ============================================================
   SCROLL REVEAL (IntersectionObserver)
   ============================================================ */
function initScrollReveal() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.08,
    rootMargin: '0px 0px -64px 0px'
  });

  document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => {
    observer.observe(el);
  });
}

/* ============================================================
   GALLERY DRAG SCROLL
   ============================================================ */
function initGalleryDrag() {
  document.querySelectorAll('.gallery-track').forEach(track => {
    let isDown = false, startX, scrollLeft;

    const start = x => {
      isDown = true;
      track.classList.add('grabbing');
      startX     = x - track.getBoundingClientRect().left;
      scrollLeft = track.scrollLeft;
    };

    const move = x => {
      if (!isDown) return;
      const dx = x - track.getBoundingClientRect().left - startX;
      track.scrollLeft = scrollLeft - dx * 1.6;
    };

    const stop = () => {
      isDown = false;
      track.classList.remove('grabbing');
    };

    track.addEventListener('mousedown',  e => { e.preventDefault(); start(e.clientX); });
    track.addEventListener('mousemove',  e => move(e.clientX));
    track.addEventListener('mouseup',    stop);
    track.addEventListener('mouseleave', stop);

    // Touch
    let touchStart, touchScroll;
    track.addEventListener('touchstart', e => {
      touchStart  = e.touches[0].clientX;
      touchScroll = track.scrollLeft;
    }, { passive: true });

    track.addEventListener('touchmove', e => {
      const dx = e.touches[0].clientX - touchStart;
      track.scrollLeft = touchScroll - dx * 1.4;
    }, { passive: true });
  });
}

/* ============================================================
   CLASS FILTER (Classes page)
   ============================================================ */
function initClassFilter() {
  const btns  = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.class-full-card');
  if (!btns.length || !cards.length) return;

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const level = btn.dataset.level;

      cards.forEach(card => {
        if (level === 'all' || card.dataset.level === level) {
          card.classList.remove('hidden');
          card.classList.add('show');
          setTimeout(() => card.classList.remove('show'), 500);
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
}

/* ============================================================
   PAGE TRANSITIONS
   ============================================================ */
function initPageTransitions() {
  const overlay = document.querySelector('.page-transition');
  if (!overlay) return;

  document.querySelectorAll('a[href]').forEach(link => {
    const href = link.getAttribute('href');
    if (!href) return;
    if (
      href.startsWith('#') ||
      href.startsWith('http') ||
      href.startsWith('//') ||
      href.startsWith('mailto') ||
      href.startsWith('tel') ||
      href === ''
    ) return;

    link.addEventListener('click', e => {
      e.preventDefault();
      overlay.classList.add('active');
      setTimeout(() => { window.location.href = href; }, 360);
    });
  });
}

/* ============================================================
   HERO PARALLAX
   ============================================================ */
function initHeroParallax() {
  const heroBgImg = document.querySelector('.hero-bg img');
  if (!heroBgImg) return;

  window.addEventListener('scroll', () => {
    const y = window.scrollY * 0.28;
    heroBgImg.style.transform = `translateY(${y}px)`;
  }, { passive: true });
}

/* ============================================================
   CONTACT FORM HANDLER
   ============================================================ */
function initFormHandler() {
  const form = document.querySelector('.contact-form');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('.form-submit');
    const original = btn.textContent;

    btn.classList.add('sent');
    btn.textContent = "WE GOT YOU. TALK SOON.";
    btn.disabled = true;

    setTimeout(() => {
      btn.classList.remove('sent');
      btn.textContent = original;
      btn.disabled = false;
      form.reset();
    }, 3500);
  });
}

/* ============================================================
   SET ACTIVE NAV LINK
   ============================================================ */
function setActiveNavLink() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href') || '';
    if (href === path || (path === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}
