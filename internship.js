/**
 * Marsstrong Internship Portal — Interactive Script
 */
document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Sticky Header Scroll State */
  const siteHeader = document.getElementById('siteHeader');
  const handleScroll = () => {
    if (!siteHeader) return;
    siteHeader.classList.toggle('scrolled', window.scrollY > 20);
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  /* 2. Mobile Navigation Drawer */
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  const closeDrawer = () => {
    if (!mobileDrawer || !mobileToggle) return;
    mobileDrawer.classList.remove('open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    mobileToggle.setAttribute('aria-expanded', 'false');
    const icon = mobileToggle.querySelector('i');
    if (icon) {
      icon.classList.remove('fa-xmark');
      icon.classList.add('fa-bars');
    }
  };

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('open');
      mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
      mobileToggle.setAttribute('aria-expanded', String(isOpen));
      const icon = mobileToggle.querySelector('i');
      if (icon) {
        icon.classList.toggle('fa-bars', !isOpen);
        icon.classList.toggle('fa-xmark', isOpen);
      }
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('open')) {
        closeDrawer();
        mobileToggle.focus();
      }
    });
  }

  /* 3. Scroll Reveal Animations */
  const revealElements = document.querySelectorAll('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
    );
    revealElements.forEach((el) => observer.observe(el));
  }

  /* 4. Internship Category Filter & Search */
  const filterTabs = document.querySelectorAll('.filter-tab');
  const searchInput = document.getElementById('internshipSearch');
  const cards = document.querySelectorAll('.internship-card');
  const emptyState = document.getElementById('emptyState');
  let activeCategory = 'All';

  const filterInternships = () => {
    const query = (searchInput ? searchInput.value : '').trim().toLowerCase();
    let visibleCount = 0;

    cards.forEach((card) => {
      const category = card.dataset.category || '';
      const title = (card.dataset.title || '').toLowerCase();
      const tech = (card.dataset.tech || '').toLowerCase();
      const matchesCategory = activeCategory === 'All' || category === activeCategory;
      const matchesSearch =
        !query ||
        title.includes(query) ||
        category.toLowerCase().includes(query) ||
        tech.includes(query);

      if (matchesCategory && matchesSearch) {
        card.classList.remove('hidden');
        visibleCount++;
      } else {
        card.classList.add('hidden');
      }
    });

    if (emptyState) {
      emptyState.classList.toggle('visible', visibleCount === 0);
    }
  };

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      filterTabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      activeCategory = tab.dataset.category || 'All';
      filterInternships();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', filterInternships);
  }

  /* 5. Pre-select Internship Domain when clicking "Apply Now" on a card */
  const preferredSelect = document.getElementById('preferredInternship');
  document.querySelectorAll('.internship-card__cta[data-apply]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (preferredSelect) {
        preferredSelect.value = btn.dataset.apply;
      }
    });
  });

  /* 6. Application Form Validation & Submission */
  const form = document.getElementById('internshipForm');
  const feedback = document.getElementById('appFormFeedback');
  const submitBtn = document.getElementById('submitAppBtn');
  let isSubmitting = false;

  if (form && feedback && submitBtn) {
    form.addEventListener('submit', (e) => {
      if (isSubmitting) {
        e.preventDefault();
        return;
      }

      feedback.className = 'form-feedback';
      feedback.textContent = '';

      const fullName = form.querySelector('#fullName').value.trim();
      const mobile = form.querySelector('#mobileNumber').value.trim();
      const linkedin = form.querySelector('#linkedinProfile').value.trim();
      const email = form.querySelector('#emailAddress').value.trim();
      const currentYear = form.querySelector('#currentYear').value;
      const branch = form.querySelector('#branch').value;
      const preferred = form.querySelector('#preferredInternship').value;
      const linkedinFollowed = form.querySelector('#linkedinFollowed').checked;

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const phoneDigits = mobile.replace(/\D/g, '');
      const linkedinRegex = /^https?:\/\/(www\.)?linkedin\.com\/.+$/i;

      const showError = (msg) => {
        e.preventDefault();
        feedback.classList.add('error');
        feedback.textContent = msg;
      };

      if (fullName.length < 2) {
        return showError('Please enter your full name.');
      }
      if (phoneDigits.length < 10) {
        return showError('Please enter a valid mobile number (at least 10 digits).');
      }
      if (!linkedinRegex.test(linkedin)) {
        return showError('Please enter a valid LinkedIn profile URL (e.g., https://www.linkedin.com/in/your-profile).');
      }
      if (!emailRegex.test(email)) {
        return showError('Please enter a valid email address.');
      }
      if (!currentYear) {
        return showError('Please select your current academic year.');
      }
      if (!branch) {
        return showError('Please select your branch.');
      }
      if (!preferred) {
        return showError('Please select your preferred internship domain.');
      }
      if (!linkedinFollowed) {
        return showError('Please confirm that you have followed Marsstrong on LinkedIn.');
      }

      isSubmitting = true;
      submitBtn.disabled = true;
      submitBtn.innerHTML = 'Submitting Application... <i class="fa-solid fa-spinner fa-spin"></i>';
    });
  }
});
