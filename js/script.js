(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Theme (remembers choice) ---- */
  const root = document.documentElement;
  const themeBtn = $('#themeBtn');
  const setTheme = (t) => {
    root.setAttribute('data-theme', t);
    themeBtn.innerHTML = t === 'dark' ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
    try { localStorage.setItem('theme', t); } catch (e) {}
  };
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  setTheme(saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  themeBtn.addEventListener('click', () => setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'));

  /* ---- Mobile menu ---- */
  const menu = $('#menu'), burger = $('#burger');
  burger.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
    burger.innerHTML = open ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
  });
  $$('a', menu).forEach(a => a.addEventListener('click', () => {
    menu.classList.remove('open');
    burger.setAttribute('aria-expanded', false);
    burger.innerHTML = '<i class="fa-solid fa-bars"></i>';
  }));

  /* ---- Typing effect ---- */
  const roles = ['CSE student', 'Journalist at Shamajkal', 'Publication Secretary of GUCC', 'Curious problem solver'];
  const typed = $('#typed');
  if (reduceMotion) {
    typed.textContent = roles[0];
  } else {
    let r = 0, c = 0, deleting = false;
    const tick = () => {
      const word = roles[r];
      typed.textContent = word.slice(0, c);
      if (!deleting && c < word.length) { c++; return setTimeout(tick, 80); }
      if (!deleting) { deleting = true; return setTimeout(tick, 1400); }
      if (c > 0) { c--; return setTimeout(tick, 40); }
      deleting = false; r = (r + 1) % roles.length; setTimeout(tick, 350);
    };
    setTimeout(tick, 900);
  }

  /* ---- Scroll: nav shadow, active link, back-to-top ---- */
  const nav = $('#nav'), toTop = $('#toTop');
  const sections = $$('main section[id]');
  const links = $$('.menu a');
  const onScroll = () => {
    nav.classList.toggle('scrolled', scrollY > 10);
    toTop.classList.toggle('show', scrollY > 600);
    let current = '';
    sections.forEach(s => { if (scrollY >= s.offsetTop - 140) current = s.id; });
    links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  /* ---- Reveal on scroll, skill bars, counters ---- */
  const animateCount = (el) => {
    const target = +el.dataset.count, suffix = el.dataset.suffix || '';
    if (reduceMotion) { el.textContent = target + suffix; return; }
    const start = performance.now(), dur = 1400;
    const step = (now) => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      el.classList.add('show');
      $$('.bar-track i', el).forEach(b => { b.style.setProperty('--w', b.dataset.level + '%'); b.style.width = b.dataset.level + '%'; });
      $$('[data-count]', el).forEach(animateCount);
      io.unobserve(el);
    });
  }, { threshold: 0.15 });
  $$('.reveal').forEach(el => io.observe(el));

  /* ---- Project filter ---- */
  const filters = $$('.filter'), projects = $$('.project');
  filters.forEach(btn => btn.addEventListener('click', () => {
    filters.forEach(f => f.classList.remove('active'));
    btn.classList.add('active');
    const cat = btn.dataset.filter;
    projects.forEach(p => p.classList.toggle('hide', cat !== 'all' && p.dataset.cat !== cat));
  }));

  /* ---- Contact form: opens the visitor's email app (works on GitHub Pages) ---- */
  const MY_EMAIL = 'your-email@example.com'; // <-- change this
  $('#contactForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const subject = encodeURIComponent('Portfolio message from ' + f.get('name'));
    const body = encodeURIComponent(f.get('message') + '\n\nFrom: ' + f.get('name') + ' (' + f.get('email') + ')');
    location.href = `mailto:${MY_EMAIL}?subject=${subject}&body=${body}`;
    $('#formNote').textContent = 'Opening your email app...';
    e.target.reset();
  });

  $('#year').textContent = new Date().getFullYear();
})();
