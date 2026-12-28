/**
 * Collab Create Recruitment (CCR)
 * Core Client-Side Interactivity
 */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initStickyHeader();
  initTabs();
  initHashTabs();
  initAccordions();
  initEnquiryForms();
  initCurrentYear();
  initMotionReveal();
  initHeroVideo();
});

window.addEventListener('pageshow', (event) => {
  if (!event.persisted) return;
  document.querySelectorAll('.enquiry-form').forEach(resetSubmitState);
});

function siteRootUrl() {
  const path = window.location.pathname;
  if (path.includes('/blog/')) {
    return new URL('../', window.location.href);
  }
  return new URL('./', window.location.href);
}

function resetSubmitState(form) {
  const submitButton = form.querySelector('button[type="submit"]');
  if (submitButton) {
    submitButton.disabled = false;
    submitButton.removeAttribute('aria-busy');
    if (submitButton.dataset.originalLabel) {
      submitButton.textContent = submitButton.dataset.originalLabel;
    }
  }
  const statusMsg = form.querySelector('.form-status-message');
  if (statusMsg && statusMsg.getAttribute('role') === 'status') {
    statusMsg.style.display = 'none';
    statusMsg.textContent = '';
  }
}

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

  const drawerLinks = drawer.querySelectorAll('a');
  drawerLinks.forEach(link => {
    link.addEventListener('click', () => {
      closeMenu();
    });
  });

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
    if ('requestIdleCallback' in window) window.requestIdleCallback(loadVideo, { timeout: 2500 });
    else window.setTimeout(loadVideo, 900);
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

function activateTab(container, targetId) {
  const buttons = container.querySelectorAll('.tab-btn, .type-tab-btn');
  const panes = container.querySelectorAll('.tab-pane');
  const match = Array.from(buttons).find(btn => btn.getAttribute('data-tab') === targetId);
  if (!match) return false;

  buttons.forEach(b => {
    b.classList.remove('active');
    b.setAttribute('aria-selected', 'false');
  });
  match.classList.add('active');
  match.setAttribute('aria-selected', 'true');

  panes.forEach(pane => {
    if (pane.id === targetId) {
      pane.classList.add('active');
      pane.removeAttribute('hidden');
    } else {
      pane.classList.remove('active');
      pane.setAttribute('hidden', 'true');
    }
  });
  return true;
}

/**
 * Tab Navigation (How it works pathways, sector views)
 */
function initTabs() {
  const tabContainers = document.querySelectorAll('[data-tabs-container]');
  tabContainers.forEach(container => {
    const buttons = container.querySelectorAll('.tab-btn, .type-tab-btn');
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-tab');
        if (!targetId) return;
        activateTab(container, targetId);
      });
    });
  });
}

function initHashTabs() {
  const hash = window.location.hash.replace('#', '');
  if (!hash) return;
  const aliases = {
    'candidate-tab': 'candidate-path',
    'candidate-path': 'candidate-path',
    'employer-tab': 'employer-path',
    'employer-path': 'employer-path'
  };
  const targetId = aliases[hash];
  if (!targetId) return;
  document.querySelectorAll('[data-tabs-container]').forEach(container => {
    activateTab(container, targetId);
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

function setFieldGroupState(groups, enabled, requiredSelector) {
  groups.forEach(group => {
    group.hidden = !enabled;
    group.style.display = enabled ? '' : 'none';
    group.querySelectorAll('input, select, textarea').forEach(field => {
      field.disabled = !enabled;
      if (!enabled) {
        field.required = false;
      } else if (requiredSelector) {
        field.required = field.matches(requiredSelector);
      }
    });
  });
}

/**
 * Enquiry Form Handling (Employer / Candidate dual mode & submission)
 */
function initEnquiryForms() {
  document.querySelectorAll('.enquiry-form').forEach(form => {
    const typeScope = form.closest('.form-card') || form.parentElement || form;
    const typeButtons = typeScope.querySelectorAll('.type-tab-btn');
    const typeInput = form.querySelector('input[name="enquiry_type"]');
    const employerFields = form.querySelectorAll('.field-employer');
    const candidateFields = form.querySelectorAll('.field-candidate');
    const statusMsg = form.querySelector('.form-status-message');
    const fileInput = form.querySelector('input[type="file"]');
    const fileNameEl = form.querySelector('[data-file-name]');
    const submitButton = form.querySelector('button[type="submit"]');

    if (submitButton && !submitButton.dataset.originalLabel) {
      submitButton.dataset.originalLabel = submitButton.textContent.trim();
    }

    const nextField = form.querySelector('input[name="_next"]');
    if (nextField) {
      nextField.value = new URL('thanks.html', siteRootUrl()).href;
    }
    const urlField = form.querySelector('input[name="_url"]');
    if (urlField) {
      urlField.value = window.location.href.split('#')[0];
    }

    const setType = (type) => {
      const isCandidate = type === 'candidate';
      if (typeInput) typeInput.value = isCandidate ? 'candidate' : 'employer';

      typeButtons.forEach(button => {
        const active = button.dataset.type === typeInput.value;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
      });

      if (employerFields.length || candidateFields.length) {
        setFieldGroupState(employerFields, !isCandidate, '[data-req="true"]');
        setFieldGroupState(candidateFields, isCandidate, 'select, [data-req="true"]');
      }
    };

    if (typeButtons.length) {
      typeButtons.forEach(button => {
        button.addEventListener('click', () => setType(button.dataset.type || 'employer'));
      });
      const params = new URLSearchParams(window.location.search);
      const requestedType = params.get('type');
      const initialType = requestedType === 'candidate' || requestedType === 'employer'
        ? requestedType
        : (typeInput?.value || 'employer');
      setType(initialType);
    }

    if (fileInput) {
      fileInput.addEventListener('change', () => {
        const file = fileInput.files?.[0];
        if (fileNameEl) {
          fileNameEl.textContent = file ? `Selected file: ${file.name}` : 'No file selected yet.';
        }
        if (statusMsg && statusMsg.classList.contains('error')) {
          statusMsg.style.display = 'none';
        }
      });
    }

    form.addEventListener('submit', event => {
      const honey = form.querySelector('input[name="_honey"]');
      if (honey && honey.value) {
        event.preventDefault();
        return;
      }

      if (!form.checkValidity()) {
        event.preventDefault();
        form.reportValidity();
        return;
      }

      const file = fileInput?.files?.[0];
      if (fileInput && fileInput.required && !file) {
        event.preventDefault();
        fileInput.reportValidity();
        showFormError(statusMsg, 'Please attach your CV as a PDF or Word document.');
        return;
      }

      if (file) {
        const extension = (file.name.split('.').pop() || '').toLowerCase();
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

      const button = event.submitter || submitButton;
      if (button) {
        button.disabled = true;
        button.setAttribute('aria-busy', 'true');
        button.textContent = 'Sending…';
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
