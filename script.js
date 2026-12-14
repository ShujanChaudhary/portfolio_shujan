(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  const safe = (fn, fallback) => { try { return fn(); } catch { return fallback; } };

  const initTheme = () => {
    const btn = $('#themeBtn');
    const apply = t => {
      root.dataset.theme = t;
      btn.innerHTML = t === 'dark' ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
    };
    const saved = safe(() => localStorage.getItem('theme'), null);
    apply(saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
    btn.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      apply(next);
      safe(() => localStorage.setItem('theme', next));
    });
  };

  const initNav = () => {
    const menu = $('#menu'), btn = $('#menuBtn');
    const setOpen = open => {
      menu.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open);
      btn.innerHTML = open ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
    };
    btn.addEventListener('click', () => setOpen(!menu.classList.contains('open')));
    $$('a', menu).forEach(a => a.addEventListener('click', () => setOpen(false)));
    const links = $$('a', menu);
    const spy = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(s => spy.observe(s));
  };

  const countUp = el => {
    const target = +el.dataset.count;
    if (reduced) { el.textContent = target; return; }
    let n = 0;
    const timer = setInterval(() => {
      el.textContent = ++n;
      if (n >= target) clearInterval(timer);
    }, 180);
  };

  const initReveal = () => {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        $$('[data-count]', e.target).forEach(countUp);
        io.unobserve(e.target);
      });
    }, { threshold: .15 });
    $$('.reveal').forEach((el, i) => {
      el.style.transitionDelay = (i % 3) * 80 + 'ms';
      io.observe(el);
    });
  };

  const initTimeline = () => {
    $$('.t-head').forEach(h => h.addEventListener('click', () => {
      h.setAttribute('aria-expanded', h.getAttribute('aria-expanded') !== 'true');
    }));
  };

  const initTilt = () => {
    if (reduced || !matchMedia('(pointer: fine)').matches) return;
    $$('.tilt').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        card.style.transform = `perspective(800px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  };

  const initCursor = () => {
    if (!matchMedia('(pointer: fine)').matches) return;
    const dot = $('.cursor-dot'), ring = $('.cursor-ring');
    let mx = 0, my = 0, rx = 0, ry = 0, shown = false;
    addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px,${my}px)`;
      if (!shown) { shown = true; rx = mx; ry = my; dot.style.opacity = ring.style.opacity = 1; }
    });
    document.addEventListener('mouseleave', () => { dot.style.opacity = ring.style.opacity = 0; shown = false; });
    const loop = () => {
      rx += (mx - rx) * (reduced ? 1 : .18);
      ry += (my - ry) * (reduced ? 1 : .18);
      ring.style.transform = `translate(${rx}px,${ry}px)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener('mouseover', e => ring.classList.toggle('hot', !!e.target.closest('a,button')));
  };

  const initFlip = () => {
    const flip = $('#flip'), front = $('#front'), back = $('#back');
    const setFace = flipped => {
      flip.classList.toggle('flipped', flipped);
      back.setAttribute('aria-hidden', !flipped);
      front.setAttribute('aria-hidden', flipped);
      $$('a,button', back).forEach(el => el.tabIndex = flipped ? 0 : -1);
      $$('button', front).forEach(el => el.tabIndex = flipped ? -1 : 0);
      (flipped ? $('a', back) : $('button', front)).focus({ preventScroll: true });
    };
    $$('[data-flip]').forEach(b => b.addEventListener('click', () => setFace(!flip.classList.contains('flipped'))));
  };

  $('#year').textContent = new Date().getFullYear();
  initTheme(); initNav(); initReveal(); initTimeline(); initTilt(); initCursor(); initFlip();
})();
