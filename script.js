/**
 * Paidi Dhanush — Personal Portfolio Interactions
 * Pure Vanilla JavaScript (ES6+) | Zero Dependencies
 */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Enable progressive reveal styling only when JS executes cleanly
  document.documentElement.classList.add('js-ready');

  /* ------------------------------------------------------------------------
     1. Hero Portrait Fallback (graceful PD. initials if photo fails to load)
     ------------------------------------------------------------------------ */
  function initPortraitFallback() {
    const photo = document.getElementById('hero-photo');
    const frame = document.getElementById('portrait-frame');
    if (!photo || !frame) return;

    const showFallback = () => {
      frame.classList.add('photo-error');
    };

    photo.addEventListener('error', showFallback, { once: true });

    // Catch the case where the image already failed before script execution
    if (photo.complete && photo.naturalWidth === 0) {
      showFallback();
    }
  }

  /* ------------------------------------------------------------------------
     2. Sticky Header Scroll State & Floating Back-to-Top Visibility
     ------------------------------------------------------------------------ */
  function initScrollChrome() {
    const header = document.getElementById('site-header');
    const progressBar = document.getElementById('scroll-progress');
    const backToTop = document.getElementById('back-to-top');
    let ticking = false;

    const updateChrome = () => {
      const scrollY = window.scrollY || window.pageYOffset;

      if (header) {
        header.classList.toggle('is-scrolled', scrollY > 24);
      }

      if (progressBar) {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollable > 0 ? Math.min(1, Math.max(0, scrollY / scrollable)) : 0;
        progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      if (backToTop) {
        const shouldShow = scrollY > 420;
        if (shouldShow) {
          backToTop.hidden = false;
          // Allow layout before transitioning opacity/transform
          requestAnimationFrame(() => backToTop.classList.add('is-visible'));
        } else {
          backToTop.classList.remove('is-visible');
          backToTop.hidden = true;
        }
      }

      ticking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateChrome);
        }
      },
      { passive: true }
    );

    if (backToTop) {
      backToTop.addEventListener('click', () => {
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      });
    }

    updateChrome();
  }

  /* ------------------------------------------------------------------------
     3. Mobile Navigation Drawer (Accessible Open/Close & Keyboard Support)
     ------------------------------------------------------------------------ */
  function initMobileMenu() {
    const toggle = document.getElementById('menu-toggle');
    const menu = document.getElementById('mobile-menu');
    if (!toggle || !menu) return;

    const setMenuOpen = (isOpen, restoreFocus = false) => {
      toggle.setAttribute('aria-expanded', String(isOpen));
      menu.setAttribute('aria-hidden', String(!isOpen));
      menu.classList.toggle('is-open', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';

      if (!isOpen && restoreFocus) {
        toggle.focus();
      }
    };

    toggle.addEventListener('click', () => {
      const isExpanded = toggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isExpanded);
    });

    // Close menu when selecting any mobile navigation link
    menu.addEventListener('click', (event) => {
      const link = event.target.closest('.mobile-nav-link');
      if (link) {
        setMenuOpen(false);
      }
    });

    // Close on Escape key
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.classList.contains('is-open')) {
        setMenuOpen(false, true);
      }
    });

    // Close menu if viewport widens back to desktop nav
    const desktopMedia = window.matchMedia('(min-width: 961px)');
    const handleResize = (e) => {
      if (e.matches && menu.classList.contains('is-open')) {
        setMenuOpen(false);
      }
    };

    if (desktopMedia.addEventListener) {
      desktopMedia.addEventListener('change', handleResize);
    } else if (desktopMedia.addListener) {
      desktopMedia.addListener(handleResize);
    }
  }

  /* ------------------------------------------------------------------------
     4. Active Navigation Section Indicator (IntersectionObserver + Scroll Fallback)
     ------------------------------------------------------------------------ */
  function initActiveNavigation() {
    const sectionIds = [
      'home',
      'projects',
      'about',
      'skills',
      'experience',
      'education',
      'certifications',
      'contact',
    ];

    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const navLinks = Array.from(document.querySelectorAll('.nav-link, .mobile-nav-link'));
    if (!sections.length || !navLinks.length) return;

    const setActive = (id) => {
      navLinks.forEach((link) => {
        const isActive = link.dataset.section === id;
        link.classList.toggle('active', isActive);
        if (isActive) {
          link.setAttribute('aria-current', 'true');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };

    const getCurrentSection = () => {
      const scrollY = window.scrollY || window.pageYOffset;
      const docHeight = document.documentElement.scrollHeight;
      const winHeight = window.innerHeight;

      // Highlight Contact when its card enters the main reading zone or near page bottom
      const contactSection = document.getElementById('contact');
      if (contactSection) {
        const contactTop = contactSection.getBoundingClientRect().top;
        if (contactTop <= winHeight * 0.52 || scrollY + winHeight >= docHeight - 60) {
          return 'contact';
        }
      } else if (scrollY + winHeight >= docHeight - 60) {
        return 'contact';
      }

      const probeY = Math.min(220, Math.max(150, winHeight * 0.26));
      let activeId = sections[0].id;

      for (const section of sections) {
        if (section.getBoundingClientRect().top <= probeY) {
          activeId = section.id;
        }
      }

      return activeId;
    };

    let rafId = null;
    const onScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        setActive(getCurrentSection());
        rafId = null;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    setActive(getCurrentSection());
  }

  /* ------------------------------------------------------------------------
     5. Smooth Anchor Scrolling (respects prefers-reduced-motion)
     ------------------------------------------------------------------------ */
  function initSmoothAnchors() {
    document.addEventListener('click', (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link) return;

      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;

      const target = document.querySelector(hash);
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });

      if (history.pushState) {
        history.pushState(null, '', hash);
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. Scroll Reveal Animations (with graceful fallback)
     ------------------------------------------------------------------------ */
  function initScrollReveals() {
    const items = Array.from(document.querySelectorAll('.reveal'));
    if (!items.length) return;

    const revealAll = () => {
      items.forEach((el) => el.classList.add('reveal-visible'));
    };

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealAll();
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px -48px 0px',
        threshold: 0.08,
      }
    );

    items.forEach((el) => observer.observe(el));

    // Safety fallback: ensure items already near/above viewport become visible
    requestAnimationFrame(() => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      items.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < vh * 0.96) {
          el.classList.add('reveal-visible');
          observer.unobserve(el);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Project Category Filters (with count accuracy & smooth transitions)
     ------------------------------------------------------------------------ */
  function initProjectFilters() {
    const filterBar = document.querySelector('.filter-bar');
    const grid = document.getElementById('projects-grid');
    const status = document.getElementById('filter-status');
    if (!filterBar || !grid) return;

    const buttons = Array.from(filterBar.querySelectorAll('.filter-btn'));
    const cards = Array.from(grid.querySelectorAll('.project-card'));

    const applyFilter = (category) => {
      let visibleCount = 0;

      buttons.forEach((btn) => {
        const active = btn.dataset.filter === category;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      cards.forEach((card) => {
        const cats = (card.dataset.categories || '').split(/\s+/).filter(Boolean);
        const matches = category === 'all' || cats.includes(category);

        card.classList.remove('is-entering');

        if (matches) {
          card.classList.remove('is-hidden');
          // Ensure filtered-in cards are always visible even if not yet scrolled past
          card.classList.add('reveal-visible');
          visibleCount += 1;

          if (!prefersReducedMotion) {
            // Restart subtle entrance animation
            void card.offsetWidth;
            card.style.animationDelay = `${Math.min(visibleCount - 1, 5) * 45}ms`;
            card.classList.add('is-entering');
          }
        } else {
          card.classList.add('is-hidden');
        }
      });

      grid.classList.toggle('is-filtered', category !== 'all');
      grid.classList.toggle('pair-result', category !== 'all' && visibleCount === 2);
      grid.classList.toggle('single-result', category !== 'all' && visibleCount === 1);

      if (status) {
        const activeBtn = buttons.find((b) => b.dataset.filter === category);
        const label = activeBtn ? activeBtn.querySelector('span')?.textContent : category;
        status.textContent =
          category === 'all'
            ? `Showing all ${visibleCount} projects.`
            : `Showing ${visibleCount} ${visibleCount === 1 ? 'project' : 'projects'} in ${label}.`;
      }
    };

    filterBar.addEventListener('click', (event) => {
      const btn = event.target.closest('.filter-btn');
      if (!btn || btn.classList.contains('active')) return;
      applyFilter(btn.dataset.filter || 'all');
    });
  }

  /* ------------------------------------------------------------------------
     8. Subtle Tactile Button Ripple Feedback
     ------------------------------------------------------------------------ */
  function initButtonRipples() {
    if (prefersReducedMotion) return;

    document.addEventListener('pointerdown', (event) => {
      const btn = event.target.closest('.btn');
      if (!btn || event.button !== 0) return;

      const rect = btn.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${event.clientY - rect.top - size / 2}px`;

      btn.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
    });
  }

  /* ------------------------------------------------------------------------
     9. Copy Email to Clipboard + Toast Notification
     ------------------------------------------------------------------------ */
  function initCopyEmail() {
    const copyBtn = document.getElementById('copy-email-btn');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');
    if (!copyBtn) return;

    let toastTimer = null;
    let btnTimer = null;

    const showToast = (msg) => {
      if (!toast || !toastMessage) return;
      toastMessage.textContent = msg;
      toast.classList.add('is-visible');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toast.classList.remove('is-visible');
      }, 2800);
    };

    const fallbackCopy = (text) => {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(area);
      return ok;
    };

    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.dataset.email || 'dhanushpaidi9@gmail.com';
      const label = copyBtn.querySelector('.copy-label');
      let copied = false;

      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
          copied = true;
        } else {
          copied = fallbackCopy(email);
        }
      } catch {
        copied = fallbackCopy(email);
      }

      if (copied) {
        copyBtn.classList.add('is-copied');
        if (label) label.textContent = 'Copied';
        showToast(`Copied ${email}`);

        clearTimeout(btnTimer);
        btnTimer = setTimeout(() => {
          copyBtn.classList.remove('is-copied');
          if (label) label.textContent = 'Copy';
        }, 2200);
      } else {
        showToast(`Email: ${email}`);
      }
    });
  }

  /* ------------------------------------------------------------------------
     10. Interactive Cursor Spotlight & Subtle 3D Hover Tilt (Fine Pointer)
     ------------------------------------------------------------------------ */
  function initHoverEffects() {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!canHover || prefersReducedMotion) return;

    // Ambient warm spotlight following cursor on Hero & Contact card
    const ambientTargets = Array.from(document.querySelectorAll('.hero, .contact-card'));
    ambientTargets.forEach((surface) => {
      surface.addEventListener('pointermove', (event) => {
        const rect = surface.getBoundingClientRect();
        const x = (((event.clientX - rect.left) / rect.width) * 100).toFixed(2);
        const y = (((event.clientY - rect.top) / rect.height) * 100).toFixed(2);
        surface.style.setProperty('--mx', `${x}%`);
        surface.style.setProperty('--my', `${y}%`);
      });
    });

    // Subtle 3D tilt + radial glare spotlight on compact Project Cards
    const projectCards = Array.from(document.querySelectorAll('.project-card'));
    const maxTilt = 3.2;

    projectCards.forEach((card) => {
      let frameId = null;

      card.addEventListener('pointermove', (event) => {
        if (frameId !== null) return;
        const { clientX, clientY } = event;

        frameId = requestAnimationFrame(() => {
          const rect = card.getBoundingClientRect();
          const px = (clientX - rect.left) / rect.width;
          const py = (clientY - rect.top) / rect.height;

          const ry = ((px - 0.5) * 2 * maxTilt).toFixed(2);
          const rx = ((0.5 - py) * 2 * maxTilt).toFixed(2);

          card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
          card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
          card.style.setProperty('--rx', `${rx}deg`);
          card.style.setProperty('--ry', `${ry}deg`);
          frameId = null;
        });
      });

      card.addEventListener('pointerleave', () => {
        if (frameId !== null) {
          cancelAnimationFrame(frameId);
          frameId = null;
        }
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ------------------------------------------------------------------------
     11. Dynamic Copyright Year
     ------------------------------------------------------------------------ */
  function initCopyrightYear() {
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  /* ------------------------------------------------------------------------
     Initialize All Features
     ------------------------------------------------------------------------ */
  const init = () => {
    initPortraitFallback();
    initScrollChrome();
    initMobileMenu();
    initActiveNavigation();
    initSmoothAnchors();
    initScrollReveals();
    initProjectFilters();
    initButtonRipples();
    initCopyEmail();
    initHoverEffects();
    initCopyrightYear();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
