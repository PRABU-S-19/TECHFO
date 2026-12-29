// Content stays visible without JS; only hide-then-reveal when this script runs.
document.documentElement.classList.add('js');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Typing effect for the role line
(() => {
  const el = document.getElementById('typed');
  if (!el || reduceMotion) return;
  const roles = ['Cybersecurity Engineer', 'SOC Analyst (L1)', 'Cloud Security · AWS', 'Product Security @ ThreatReady.io'];
  let r = 0, i = roles[0].length, deleting = true;
  const tick = () => {
    const word = roles[r];
    el.textContent = word.slice(0, i);
    if (deleting) {
      i--;
      if (i < 0) { deleting = false; r = (r + 1) % roles.length; i = 0; }
    } else {
      i++;
      if (i > roles[r].length) { deleting = true; i = roles[r].length; return setTimeout(tick, 1800); }
    }
    setTimeout(tick, deleting ? 35 : 70);
  };
  setTimeout(tick, 2200);
})();

// Matrix-style background
(() => {
  const c = document.getElementById('matrix');
  if (!c || reduceMotion) return;
  const ctx = c.getContext('2d');
  const chars = '01アイウエオカキクケコ<>/{}#$%';
  let cols, drops;
  const resize = () => {
    c.width = innerWidth; c.height = innerHeight;
    cols = Math.floor(c.width / 18);
    drops = Array.from({ length: cols }, () => Math.random() * -50);
  };
  resize(); addEventListener('resize', resize);
  setInterval(() => {
    ctx.fillStyle = 'rgba(5,8,13,0.12)';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#00f2f0';
    ctx.font = '14px JetBrains Mono, monospace';
    drops.forEach((y, x) => {
      ctx.fillText(chars[Math.floor(Math.random() * chars.length)], x * 18, y * 18);
      drops[x] = y * 18 > c.height && Math.random() > 0.975 ? 0 : y + 1;
    });
  }, 60);
})();

// Scroll reveal and count-up stats
(() => {
  const count = (el) => {
    const end = +el.dataset.count, suffix = el.dataset.suffix || '';
    if (reduceMotion) { el.textContent = end + suffix; return; }
    let n = 0; el.textContent = '0' + suffix; const step = Math.max(1, Math.ceil(end / 30));
    const t = setInterval(() => { n = Math.min(end, n + step); el.textContent = n + suffix; if (n === end) clearInterval(t); }, 40);
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      e.target.querySelectorAll('[data-count]').forEach(count);
      io.unobserve(e.target);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  // Safety net: never leave a section hidden if the observer doesn't fire.
  setTimeout(() => document.querySelectorAll('.reveal:not(.in)').forEach((el) => el.classList.add('in')), 4000);
})();

// Active nav link and mobile menu
(() => {
  const links = [...document.querySelectorAll('.nav-links a')];
  const btn = document.querySelector('.menu-btn');
  const menu = document.querySelector('.nav-links');
  btn.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
  });
  links.forEach((a) => a.addEventListener('click', () => menu.classList.remove('open')));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach((s) => io.observe(s));
})();

// Project filters and card glow that follows the cursor
(() => {
  const buttons = document.querySelectorAll('.filters button');
  const cards = document.querySelectorAll('.card');
  buttons.forEach((b) => b.addEventListener('click', () => {
    buttons.forEach((x) => x.classList.toggle('active', x === b));
    cards.forEach((c) => c.classList.toggle('hide', b.dataset.filter !== 'all' && c.dataset.cat !== b.dataset.filter));
  }));
  cards.forEach((c) => c.addEventListener('mousemove', (e) => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', `${e.clientX - r.left}px`);
    c.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));
})();

// Contact form via Formspree
(() => {
  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.textContent = 'Sending…';
    try {
      const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (res.ok) { status.textContent = 'Thank you! Your message has been sent.'; form.reset(); }
      else status.textContent = 'Something went wrong. Please email me directly.';
    } catch {
      status.textContent = 'Network error. Please email me directly.';
    }
  });
})();
