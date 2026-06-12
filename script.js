/* =========================================================
   TicketJoe — World Cup Access 2026
   Interactivity
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Sticky header background on scroll ---------- */
  const header = document.querySelector('.site-header');
  const onScroll = () => {
    if (window.scrollY > 40) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobile nav toggle ---------- */
  const navToggle = document.getElementById('navToggle');
  const nav = document.getElementById('nav');
  if (navToggle && nav) {
    navToggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', isOpen);
    });
    // Close menu when a link is tapped
    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        nav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- Hero search form -> scroll to Reserve & prefill ---------- */
  const searchForm = document.getElementById('searchForm');
  if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const hostCity = document.getElementById('hostCity').value;
      const stadium = document.getElementById('stadium').value;
      const team = document.getElementById('team').value;
      const category = document.getElementById('category').value;
      const seats = document.getElementById('seats').value;
      const matchDate = document.getElementById('matchDate').value;

      // Prefill the reserve form with whatever the visitor searched for
      const reqHostCity = document.getElementById('reqHostCity');
      const reqStadium = document.getElementById('reqStadium');
      const reqCategory = document.getElementById('reqCategory');
      const reqSeats = document.getElementById('reqSeats');
      const matchTeam = document.getElementById('matchTeam');
      const notes = document.getElementById('notes');

      if (reqHostCity && hostCity) reqHostCity.value = hostCity;
      if (reqStadium && stadium) reqStadium.value = stadium;
      if (reqCategory && category) reqCategory.value = category;
      if (reqSeats && seats) reqSeats.value = seats.replace('+', '');
      if (matchTeam && team) matchTeam.value = team;
      if (notes && matchDate) {
        notes.value = (notes.value ? notes.value + ' ' : '') + `Preferred match date: ${matchDate}.`;
      }

      document.getElementById('reserve').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* ---------- Host city country tabs ---------- */
  const tabs = document.querySelectorAll('.country-tab');
  const cityCards = document.querySelectorAll('.city-card');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const country = tab.dataset.country;

      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      cityCards.forEach(card => {
        if (card.dataset.country === country) {
          card.hidden = false;
        } else {
          card.hidden = true;
        }
      });
    });
  });

  /* ---------- Seating preview modal ---------- */
  const modal = document.getElementById('seatModal');
  const modalTitle = document.getElementById('seatModalTitle');
  const modalDesc = document.getElementById('seatModalDesc');
  const seatMarker = document.querySelector('.seat-marker');

  // Approximate marker position + description per category
  const seatViews = {
    'VIP Hospitality': {
      pos: { top: '50%', left: '6%' },
      desc: 'VIP Hospitality sits in dedicated club-level boxes with padded seating, lounge access, and a premium view down the touchline.'
    },
    'Premium Lower Bowl': {
      pos: { top: '78%', left: '50%' },
      desc: 'Premium Lower Bowl places you close to the pitch with an unobstructed view of the action along the sideline.'
    },
    'Mid-Level Seats': {
      pos: { top: '50%', left: '50%' },
      desc: 'Mid-Level seating gives you a balanced, elevated view of the entire pitch — a fan favorite for value and visibility.'
    },
    'Family Sections': {
      pos: { top: '22%', left: '28%' },
      desc: 'Family Sections are quieter upper-tier blocks designed for fans attending with children, with easy access to amenities.'
    },
    'Fan Sections': {
      pos: { top: '94%', left: '50%' },
      desc: 'Fan Sections sit behind the goal with the most vocal supporters — expect flags, chants, and incredible atmosphere.'
    },
    'Accessible Seating': {
      pos: { top: '50%', left: '94%' },
      desc: 'Accessible Seating offers wheelchair platforms and companion seats with clear sightlines and easy venue access.'
    }
  };

  const openModal = (targetId, category) => {
    const target = document.getElementById(targetId);
    if (!target) return;

    const view = seatViews[category] || seatViews['Mid-Level Seats'];
    if (modalTitle) modalTitle.textContent = category;
    if (modalDesc) modalDesc.textContent = view.desc;
    if (seatMarker) {
      seatMarker.style.top = view.pos.top;
      seatMarker.style.left = view.pos.left;
    }

    target.classList.add('open');
    target.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = (targetId) => {
    const target = document.getElementById(targetId);
    if (!target) return;
    target.classList.remove('open');
    target.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('.seat-preview-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      openModal(btn.dataset.target, btn.dataset.cat);
    });
  });

  document.querySelectorAll('[data-close]').forEach(el => {
    el.addEventListener('click', () => closeModal(el.dataset.close));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('open')) {
      closeModal('seatModal');
    }
  });

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.accordion-trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const panel = trigger.nextElementSibling;
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';

      // Close any other open panels
      document.querySelectorAll('.accordion-trigger').forEach(t => {
        if (t !== trigger) {
          t.setAttribute('aria-expanded', 'false');
          t.nextElementSibling.style.maxHeight = null;
        }
      });

      trigger.setAttribute('aria-expanded', String(!isOpen));
      panel.style.maxHeight = isOpen ? null : panel.scrollHeight + 'px';
    });
  });

  /* ---------- Reserve form (Formspree) AJAX submit ---------- */
  const reserveForm = document.getElementById('reserveForm');
  const formSuccess = document.getElementById('formSuccess');

  if (reserveForm) {
    reserveForm.addEventListener('submit', async (e) => {
      const action = reserveForm.getAttribute('action') || '';

      // If the Formspree endpoint hasn't been configured yet, let the user
      // know instead of failing silently.
      if (action.includes('YOUR_FORM_ID')) {
        e.preventDefault();
        alert(
          'TicketJoe setup needed: replace "YOUR_FORM_ID" in index.html with your ' +
          'Formspree form ID (from formspree.io) so requests are emailed to TicketJoe.LA@gmail.com.'
        );
        return;
      }

      e.preventDefault();
      const submitBtn = reserveForm.querySelector('.form-submit');
      const originalText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';

      try {
        const formData = new FormData(reserveForm);
        const response = await fetch(action, {
          method: 'POST',
          body: formData,
          headers: { 'Accept': 'application/json' }
        });

        if (response.ok) {
          reserveForm.reset();
          if (formSuccess) {
            formSuccess.hidden = false;
            formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        } else {
          alert('Something went wrong sending your request. Please try again or email TicketJoe.LA@gmail.com directly.');
        }
      } catch (err) {
        alert('Network error. Please try again or email TicketJoe.LA@gmail.com directly.');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    });
  }

});
