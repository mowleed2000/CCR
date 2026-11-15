/**
 * Collab Create Recruitment (CCR)
 * Core Client-Side Interactivity
 */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initStickyHeader();
  initTabs();
  initAccordions();
  initEnquiryForms();
  initCurrentYear();
  initMotionReveal();
  initHeroVideo();
});

/**
 * Mobile Navigation Drawer Toggle & Accessibility
 */
function initMobileNav() {
  const toggleBtn = document.getElementById('nav-toggle');
  const closeBtn = document.getElementById('nav-close');
  const drawer = document.getElementById('mobile-nav');
  const backdrop = document.getElementById('nav-backdrop');

  if (!toggleBtn || !drawer) return;

  function openMenu() {
    drawer.classList.add('open');
    if (backdrop) backdrop.classList.add('open');
    toggleBtn.setAttribute('aria-expanded', 'true');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (closeBtn) closeBtn.focus();
  }

  function closeMenu() {
    drawer.classList.remove('open');
    if (backdrop) backdrop.classList.remove('open');
    toggleBtn.setAttribute('aria-expanded', 'false');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    toggleBtn.focus();
  }

  toggleBtn.addEventListener('click', () => {
    const isOpen = drawer.classList.contains('open');
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  if (closeBtn) closeBtn.addEventListener('click', closeMenu);
  if (backdrop) backdrop.addEventListener('click', closeMenu);

  // Close when clicking internal navigation links inside drawer
  const drawerLinks = drawer.querySelectorAll('a');
  drawerLinks.forEach(link => {
    link.addEventListener('click', () => {
      closeMenu();
    });
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('open')) {
      closeMenu();
    }
  });
}

/**
 * Load the decorative homepage video only after the page has loaded.
 * Keep a still poster for reduced motion, data saver and small-screen visitors.
 */
function initHeroVideo() {
  const video = document.querySelector('[data-hero-video]');
  const source = video?.querySelector('source[data-src]');
  if (!video || !source) return;

  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = Boolean(connection?.saveData);
  const slowConnection = /(^|-)2g$/.test(connection?.effectiveType || '');
  if (reduceMotion || saveData || slowConnection || window.matchMedia('(max-width: 680px)').matches) return;

  const loadVideo = () => {
    if (!video.isConnected || source.src) return;
    source.src = source.dataset.src;
    video.load();
    video.play().catch(() => {});
  };
  const deferLoad = () => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(loadVideo, { timeout: 3500 });
    else window.setTimeout(loadVideo, 1200);
  };

  if (document.readyState === 'complete') deferLoad();
  else window.addEventListener('load', deferLoad, { once: true });
}

/**
 * Sticky Header shadow and subtle background shift on scroll
 */
function initStickyHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const onScroll = () => {
    if (window.scrollY > 20) {
      header.classList.add('header--scrolled');
    } else {
      header.classList.remove('header--scrolled');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/**
 * Hero Video Controller (Play/Pause, Visibility Observer, Reduced Motion)
 */
/**
 * Tab Navigation (How it works pathways, sector views)
 */
function initTabs() {
  const tabContainers = document.querySelectorAll('[data-tabs-container]');
  tabContainers.forEach(container => {
    const buttons = container.querySelectorAll('.tab-btn, .type-tab-btn');
    const panes = container.querySelectorAll('.tab-pane');

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-tab');
        if (!targetId) return;

        buttons.forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');

        panes.forEach(pane => {
          if (pane.id === targetId) {
            pane.classList.add('active');
            pane.removeAttribute('hidden');
          } else {
            pane.classList.remove('active');
            pane.setAttribute('hidden', 'true');
          }
        });
      });
    });
  });
}

/**
 * Accordion (FAQ sections)
 */
function initAccordions() {
  const accordions = document.querySelectorAll('.faq-item');
  accordions.forEach(item => {
    const questionBtn = item.querySelector('.faq-question');
    if (!questionBtn) return;

    questionBtn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      // Optional: close other open accordions in the same list
      const parent = item.closest('.faq-list');
      if (parent) {
        parent.querySelectorAll('.faq-item.open').forEach(openItem => {
          if (openItem !== item) {
            openItem.classList.remove('open');
            const btn = openItem.querySelector('.faq-question');
            if (btn) btn.setAttribute('aria-expanded', 'false');
          }
        });
      }

      if (isOpen) {
        item.classList.remove('open');
        questionBtn.setAttribute('aria-expanded', 'false');
      } else {
        item.classList.add('open');
        questionBtn.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

/**
 * Enquiry Form Handling (Employer / Candidate dual mode & submission)
 */
function initEnquiryForms() {
  document.querySelectorAll('.enquiry-form').forEach(form => {
    const typeButtons = form.querySelectorAll('.type-tab-btn');
    const typeInput = form.querySelector('input[name="enquiry_type"]');
    const employerFields = form.querySelectorAll('.field-employer');
    const candidateFields = form.querySelectorAll('.field-candidate');
    const statusMsg = form.querySelector('.form-status-message');

    const setType = (type) => {
      const isCandidate = type === 'candidate';
      if (typeInput) typeInput.value = type;

      typeButtons.forEach(button => {
        const active = button.dataset.type === type;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
      });

      employerFields.forEach(group => {
        group.style.display = isCandidate ? 'none' : '';
        group.querySelectorAll('[data-req="true"]').forEach(field => {
          field.required = !isCandidate;
        });
      });
      candidateFields.forEach(group => {
        group.style.display = isCandidate ? '' : 'none';
        group.querySelectorAll('input, select, textarea').forEach(field => {
          field.required = isCandidate && field.tagName === 'SELECT';
        });
      });
    };

    if (typeButtons.length) {
      typeButtons.forEach(button => {
        button.addEventListener('click', () => setType(button.dataset.type || 'employer'));
      });
      setType(typeInput?.value || 'employer');
    }

    form.addEventListener('submit', event => {
      if (!form.checkValidity()) {
        event.preventDefault();
        form.reportValidity();
        return;
      }

      const fileInput = form.querySelector('input[type="file"]');
      const file = fileInput?.files?.[0];
      if (fileInput && !file) {
        event.preventDefault();
        fileInput.reportValidity();
        return;
      }

      if (file) {
        const extension = file.name.split('.').pop().toLowerCase();
        const allowedExtensions = ['pdf', 'doc', 'docx'];
        if (!allowedExtensions.includes(extension)) {
          event.preventDefault();
          showFormError(statusMsg, 'Please choose a PDF or Word document (.doc or .docx).');
          fileInput.focus();
          return;
        }
        if (file.size > 10 * 1024 * 1024) {
          event.preventDefault();
          showFormError(statusMsg, 'Your CV must be 10 MB or smaller.');
          fileInput.focus();
          return;
        }
      }

      const subjectField = form.querySelector('input[name="_subject"]');
      const nameField = form.querySelector('input[name="name"]');
      const companyField = form.querySelector('input[name="company_name"]');
      const isEmployer = typeInput?.value !== 'candidate';
      if (subjectField && typeButtons.length) {
        subjectField.value = isEmployer
          ? `Employer vacancy enquiry - ${companyField?.value || nameField?.value || ''}`
          : `Candidate enquiry - ${nameField?.value || ''}`;
      }

      const submitButton = event.submitter || form.querySelector('button[type="submit"]');
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.setAttribute('aria-busy', 'true');
        submitButton.textContent = 'Sending…';
      }
      if (statusMsg) {
        statusMsg.textContent = 'Sending your details…';
        statusMsg.className = 'form-status-message';
        statusMsg.setAttribute('role', 'status');
        statusMsg.style.display = 'block';
      }
    });
  });
}

function showFormError(statusMsg, message) {
  if (!statusMsg) return;
  statusMsg.textContent = message;
  statusMsg.className = 'form-status-message error';
  statusMsg.setAttribute('role', 'alert');
  statusMsg.style.display = 'block';
  statusMsg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/**
 * Automatically update current year in footer
 */
function initCurrentYear() {
  const yearElements = document.querySelectorAll('.current-year');
  const year = new Date().getFullYear();
  yearElements.forEach(el => {
    el.textContent = year;
  });
}

/**
 * Reveal important sections as they enter the viewport.
 * The page remains fully visible when motion is reduced or observers are unavailable.
 */
function initMotionReveal() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;

  const targets = document.querySelectorAll(
    '.section-header, .portal-card, .sector-card, .step-card, .timeline-item, .value-card, .contact-info-panel, .contact-form-panel'
  );
  if (!targets.length) return;

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });

  targets.forEach((target, index) => {
    target.classList.add('motion-reveal');
    target.style.setProperty('--reveal-delay', `${Math.min(index % 4, 3) * 70}ms`);
    observer.observe(target);
  });
}
