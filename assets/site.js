(() => {
  'use strict';

  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const finePointer = window.matchMedia?.('(pointer: fine)').matches ?? false;

  /* Scroll reveals */
  const reveals = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(el => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(el => revealObserver.observe(el));
  }

  /* Nav scroll-spy */
  const navLinks = Array.from(document.querySelectorAll('.navbar a[href^="#"]'));
  const sections = navLinks
    .map(link => ({ link, section: document.querySelector(link.getAttribute('href')) }))
    .filter(item => item.section);

  if (sections.length) {
    const updateActive = () => {
      const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const probe = window.scrollY + window.innerHeight * 0.35;
      let current = atBottom ? sections[sections.length - 1].section.id : null;
      if (!atBottom) {
        sections.forEach(({ section }) => {
          if (section.offsetTop <= probe) current = section.id;
        });
      }
      sections.forEach(({ link, section }) => {
        const active = section.id === current;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    };
    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive, { passive: true });
    updateActive();
  }

  /* Soft light that follows the cursor */
  const spotlight = document.querySelector('.spotlight');
  if (spotlight && finePointer && !reduceMotion) {
    const size = spotlight.offsetWidth;
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.32;
    let x = targetX;
    let y = targetY;
    let running = false;

    const tick = () => {
      x += (targetX - x) * 0.09;
      y += (targetY - y) * 0.09;
      spotlight.style.transform = `translate3d(${x - size / 2}px, ${y - size / 2}px, 0)`;
      if (Math.abs(targetX - x) < 0.4 && Math.abs(targetY - y) < 0.4) {
        running = false;
        return;
      }
      requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', event => {
      targetX = event.clientX;
      targetY = event.clientY;
      spotlight.classList.add('is-on');
      if (!running) {
        running = true;
        requestAnimationFrame(tick);
      }
    }, { passive: true });

    document.documentElement.addEventListener('pointerleave', () => {
      spotlight.classList.remove('is-on');
    });
  }

  /* Card surface catches a little light under the pointer */
  if (finePointer && !reduceMotion) {
    document.addEventListener('pointermove', event => {
      const card = event.target.closest?.('.card');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      card.style.setProperty('--my', `${event.clientY - rect.top}px`);
    }, { passive: true });
  }
})();
