// ── Page loader ───────────────────────────────────────────────────
(function () {
  const loader = document.getElementById('page-loader');
  if (!loader) return;
  let done = false;
  // Reveal as soon as fonts are ready instead of waiting on every image
  const hide = () => {
    if (done) return;
    done = true;
    loader.classList.add('hidden');
    setTimeout(() => { loader.style.display = 'none'; }, 600);
  };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(hide);
  window.addEventListener('load', hide);
  setTimeout(hide, 1200);
})();

// ── Dark mode enforced ────────────────────────────────────────────
document.documentElement.setAttribute('data-theme', 'dark');

// ── Nav scroll effect ─────────────────────────────────────────────
const mainNav = document.querySelector('.nav');
if (mainNav) {
  window.addEventListener('scroll', () => {
    mainNav.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });
}

// ── Mobile menu toggle ────────────────────────────────────────────
const toggle = document.querySelector('.nav-toggle');
const mobileMenu = document.querySelector('.mobile-menu');

if (toggle && mobileMenu) {
  const closeMenu = () => {
    mobileMenu.classList.remove('open');
    toggle.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };
  toggle.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    toggle.classList.toggle('open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close on link click
  document.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', () => {
      closeMenu();
    });
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && mobileMenu.classList.contains('open')) {
      closeMenu();
      toggle.focus();
    }
  });
}

// ── Scroll reveal ─────────────────────────────────────────────────
const revealElements = () => {
  const candidates = document.querySelectorAll(
    '.section-header, .project-card, .service-item, .about-inner > *, .testimonial, .contact-inner > *, .hero-content > *'
  );

  candidates.forEach((el, i) => {
    if (!el.classList.contains('reveal')) {
      el.classList.add('reveal');
      // stagger siblings inside the same parent
      const siblings = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
      const idx = siblings.indexOf(el);
      if (idx === 1) el.classList.add('reveal-delay-1');
      if (idx === 2) el.classList.add('reveal-delay-2');
      if (idx === 3) el.classList.add('reveal-delay-3');
    }
  });

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
};

// Run after fonts / DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', revealElements);
} else {
  revealElements();
}

// ── Microsoft Journey Story Viewer ────────────────────────────────
const STORY_DATA = [
  {
    year: '2019', num: '01',
    title: 'The First Design System',
    desc: 'Built Microsoft 365 mobile\'s first design system from scratch — components, tokens, and patterns adopted across every team.',
    gradient: 'linear-gradient(160deg, #080808 0%, #1a1a1a 55%, #080808 100%)',
    accent: '#ffffff',
    img: 'Images/stories/s1.webp',
  },
  {
    year: '2021', num: '02',
    title: 'iPad, Unlocked',
    desc: 'Adapted mobile-first Office flows into a true multi-pane iPad workspace for millions of tablet users.',
    gradient: 'linear-gradient(160deg, #080808 0%, #1a1a1a 55%, #080808 100%)',
    accent: '#ffffff',
    img: 'Images/stories/s2.webp',
  },
  {
    year: '2021', num: '03',
    title: 'Quick Action Bar',
    desc: 'Designed a persistent, context-aware toolbar that surfaced the right actions at the right moment.',
    gradient: 'linear-gradient(160deg, #080808 0%, #1a1a1a 55%, #080808 100%)',
    accent: '#ffffff',
    img: 'Images/stories/s3.webp',
  },
  {
    year: '2022', num: '04',
    title: 'Motion, Intentional',
    desc: 'Brought lightweight Lottie motion to loading, onboarding, and empty states across M365 mobile.',
    gradient: 'linear-gradient(160deg, #080808 0%, #1a1a1a 55%, #080808 100%)',
    accent: '#ffffff',
    img: 'Images/stories/s4.webp',
  },
  {
    year: '2023', num: '05',
    title: 'Redesigning Home',
    desc: 'Redesigned the first screen millions see every morning into an AI-ready, personalized workspace.',
    gradient: 'linear-gradient(160deg, #080808 0%, #1a1a1a 55%, #080808 100%)',
    accent: '#ffffff',
    img: 'Images/stories/s5.webp',
  },
  {
    year: '2022–24', num: '06',
    title: 'Three Names, One Vision',
    desc: 'Guided hundreds of millions of users seamlessly from Office → Microsoft 365 → M365 Copilot.',
    gradient: 'linear-gradient(160deg, #080808 0%, #1a1a1a 55%, #080808 100%)',
    accent: '#ffffff',
    img: 'Images/stories/s6.webp',
  },
];

class StoryViewer {
  constructor(data) {
    this.data    = data;
    this.current = 0;
    this.raf     = null;
    this.startTime = null;
    this.elapsed   = 0;
    this.duration  = 10000;

    this.el          = document.getElementById('storyViewer');
    this.progressRow = document.getElementById('svProgressRow');
    this.slideArea   = document.getElementById('svSlideArea');
    this.fills       = [];
    this.slides      = [];

    this._buildDOM();
    this._bindEvents();
  }

  _buildDOM() {
    this.progressRow.innerHTML = this.data.map((_, i) =>
      `<div class="sv-bar"><div class="sv-fill" id="svf${i}"></div></div>`
    ).join('');

    this.slideArea.innerHTML = this.data.map((s, i) =>
      `<div class="sv-slide${i === 0 ? ' is-active' : ''}" data-idx="${i}" style="background:${s.gradient}">
        ${s.img ? `<img class="sv-slide-img" data-src="${s.img}" alt="" decoding="async">` : ''}
        <div class="sv-slide-inner">
          <div class="sv-slide-num">
            <span class="sv-dot" style="background:${s.accent}"></span>
            ${s.num} / ${String(this.data.length).padStart(2, '0')}
          </div>
          <h2 class="sv-slide-title">${s.title}</h2>
          <p class="sv-slide-desc">${s.desc}</p>
        </div>
      </div>`
    ).join('');

    this.fills  = this.data.map((_, i) => document.getElementById(`svf${i}`));
    this.slides = [...this.slideArea.querySelectorAll('.sv-slide')];
  }

  open(startIdx = 0) {
    // Story images load only once the viewer is actually opened
    this.slideArea.querySelectorAll('img[data-src]').forEach(img => {
      img.src = img.dataset.src;
      img.removeAttribute('data-src');
    });
    this.el.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    this.goTo(startIdx);
  }

  close() {
    cancelAnimationFrame(this.raf);
    this.el.classList.remove('is-open');
    document.body.style.overflow = '';
    this.elapsed = 0;
    this.fills.forEach(f => { f.style.transform = 'scaleX(0)'; });
  }

  goTo(idx) {
    cancelAnimationFrame(this.raf);
    this.elapsed = 0;
    this.current = Math.max(0, Math.min(idx, this.data.length - 1));

    this.slides.forEach((s, i) => s.classList.toggle('is-active', i === this.current));

    this.fills.forEach((f, i) => {
      f.style.transition = 'none';
      f.style.transform = i < this.current ? 'scaleX(1)' : 'scaleX(0)';
    });

    requestAnimationFrame(() => { this._startProgress(); });
  }

  _startProgress() {
    const fill = this.fills[this.current];
    this.startTime = performance.now() - this.elapsed;

    const tick = (now) => {
      const t = Math.min((now - this.startTime) / this.duration, 1);
      fill.style.transform = `scaleX(${t.toFixed(4)})`;
      if (t < 1) {
        this.raf = requestAnimationFrame(tick);
      } else {
        this.current < this.data.length - 1 ? this.goTo(this.current + 1) : this.close();
      }
    };
    this.raf = requestAnimationFrame(tick);
  }

  next() { this.goTo(this.current + 1); }
  prev() { this.goTo(this.current - 1); }

  _bindEvents() {
    document.getElementById('openStories').addEventListener('click', () => this.open(0));
    document.querySelectorAll('.msft-year-pill[data-story-index]').forEach(pill => {
      pill.addEventListener('click', () => {
        const idx = parseInt(pill.getAttribute('data-story-index'), 10) || 0;
        this.open(idx);
      });
    });
    const altTrigger = document.getElementById('openStoriesThumb');
    if (altTrigger) {
      altTrigger.addEventListener('click', () => this.open(0));
      altTrigger.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.open(0); }
      });
    }
    document.getElementById('svClose').addEventListener('click',  () => this.close());
    document.getElementById('svNext').addEventListener('click',   (e) => { e.stopPropagation(); this.next(); });
    document.getElementById('svPrev').addEventListener('click',   (e) => { e.stopPropagation(); this.prev(); });

    document.addEventListener('keydown', e => {
      if (!this.el.classList.contains('is-open')) return;
      if (e.key === 'ArrowRight') this.next();
      if (e.key === 'ArrowLeft')  this.prev();
      if (e.key === 'Escape')     this.close();
    });

    // Swipe on touch
    let touchX = 0;
    const wrap = document.getElementById('svWrap');
    if (wrap) {
      wrap.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
      wrap.addEventListener('touchend', e => {
        const dx = touchX - e.changedTouches[0].clientX;
        if (Math.abs(dx) > 60) dx > 0 ? this.next() : this.prev();
      });
    }

    // Tap backdrop to close
    this.el.addEventListener('click', e => { if (e.target === this.el) this.close(); });
  }
}

if (document.getElementById('openStories')) {
  const storyViewer = new StoryViewer(STORY_DATA);
}

// ── Draggable explore marquee ─────────────────────────────────────
(function () {
  function initDraggable(marquee) {
    const track = marquee.querySelector('.explore-track');
    if (!track) return;

    const DURATION = 55000; // ms — must match CSS animation-duration

    let isDragging = false;
    let startX = 0;
    let startTranslate = 0;
    let currentTranslate = 0;

    // Read actual rendered translateX from the live animation
    function getLiveTranslate() {
      const matrix = new DOMMatrix(getComputedStyle(track).transform);
      return matrix.m41;
    }

    // Freeze track in place: kill animation, lock transform
    function freeze(px) {
      track.style.animation = 'none';
      track.style.transform = `translateX(${px}px)`;
    }

    // Resume animation from a given px offset
    function resumeFrom(px) {
      const halfWidth = track.scrollWidth / 2;
      // Wrap into valid range [−halfWidth, 0]
      let pos = px % -halfWidth;
      if (pos > 0) pos -= halfWidth;
      const fraction = pos / -halfWidth; // 0..1
      const delay = -(fraction * DURATION);

      track.style.transform = '';
      track.style.animation = `explore-slide ${DURATION}ms linear ${delay}ms infinite`;
    }

    function onStart(clientX) {
      isDragging = true;
      startX = clientX;
      startTranslate = getLiveTranslate(); // capture before freezing
      currentTranslate = startTranslate;
      freeze(startTranslate);
      marquee.classList.add('is-dragging');
    }

    function onMove(clientX) {
      if (!isDragging) return;
      currentTranslate = startTranslate + (clientX - startX);
      track.style.transform = `translateX(${currentTranslate}px)`;
    }

    function onEnd() {
      if (!isDragging) return;
      isDragging = false;
      marquee.classList.remove('is-dragging');
      resumeFrom(currentTranslate);
    }

    // Mouse
    marquee.addEventListener('mousedown', e => { e.preventDefault(); onStart(e.clientX); });
    window.addEventListener('mousemove', e => { onMove(e.clientX); });
    window.addEventListener('mouseup', onEnd);

    // Touch
    marquee.addEventListener('touchstart', e => { onStart(e.touches[0].clientX); }, { passive: true });
    marquee.addEventListener('touchmove', e => { if (isDragging) { e.preventDefault(); onMove(e.touches[0].clientX); } }, { passive: false });
    marquee.addEventListener('touchend', onEnd);
  }

  function setup() {
    document.querySelectorAll('.explore-marquee:not(.case-gallery)').forEach(initDraggable);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setup);
  } else {
    setup();
  }
})();

// ── Interactive case-study switchers, copy email & scroll-spy ─────
(function () {
  function initInteractions() {
    // 1. Interactive .case-switch tab groups
    document.querySelectorAll('.case-switch').forEach(switcher => {
      const tabs = [...switcher.querySelectorAll('.case-switch-tab')];
      const panels = [...switcher.querySelectorAll('.case-switch-panel')];

      const activate = (targetKey) => {
        tabs.forEach(tab => {
          const active = tab.getAttribute('data-switch-target') === targetKey;
          tab.classList.toggle('is-active', active);
          tab.setAttribute('aria-selected', String(active));
        });
        panels.forEach(panel => {
          const active = panel.getAttribute('data-switch-panel') === targetKey;
          panel.classList.toggle('is-active', active);
          if (!active) {
            panel.querySelectorAll('video').forEach(v => { try { v.pause(); } catch {} });
          }
        });
      };

      tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => activate(tab.getAttribute('data-switch-target')));
        tab.addEventListener('keydown', e => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault();
            const dir = e.key === 'ArrowRight' ? 1 : -1;
            const next = tabs[(index + dir + tabs.length) % tabs.length];
            next.focus();
            activate(next.getAttribute('data-switch-target'));
          }
        });
      });
    });

    // 2. One-click copy email button
    const copyBtn = document.getElementById('copyEmailBtn');
    const copyLabel = document.getElementById('copyEmailLabel') || copyBtn;
    if (copyBtn && copyLabel) {
      const defaultLabel = copyLabel.textContent.trim();
      copyBtn.addEventListener('click', () => {
        const email = copyBtn.getAttribute('data-email') || 'adarshraj.shah@gmail.com';
        copyBtn.classList.add('is-copied');
        copyLabel.textContent = 'Copied ✓';
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(email).catch(() => {});
          }
        } catch {}
        setTimeout(() => {
          copyBtn.classList.remove('is-copied');
          copyLabel.textContent = defaultLabel;
        }, 2200);
      });
    }

    // 3. Floating .case-nav active scroll-spy & top reading progress bar
    const caseNavLinks = [...document.querySelectorAll('.case-nav a[href^="#"]')];
    if (caseNavLinks.length > 0) {
      const progress = document.createElement('div');
      progress.className = 'scroll-progress';
      document.body.appendChild(progress);

      const heroTitleEl = document.querySelector('.proj-hero-title');
      const backNavTitleEl = document.querySelector('.back-nav-title');
      const projectTitleText = heroTitleEl ? heroTitleEl.textContent.trim() : '';

      const sections = caseNavLinks
        .map(link => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

      const setActiveSection = (sectionId) => {
        caseNavLinks.forEach(link => {
          const isMatch = link.getAttribute('href') === `#${sectionId}`;
          link.classList.toggle('is-active', isMatch);
          if (isMatch) {
            link.setAttribute('aria-current', 'location');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      };

      let hashJumpUntil = 0;

      const onScroll = () => {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
        progress.style.transform = `scaleX(${(pct / 100).toFixed(4)})`;

        if (heroTitleEl && backNavTitleEl) {
          const titleRect = heroTitleEl.getBoundingClientRect();
          const navHeight = 72;
          const scrolledAway =
            Date.now() < hashJumpUntil ||
            titleRect.bottom <= navHeight ||
            window.scrollY > 180;
          if (scrolledAway) {
            if (backNavTitleEl.textContent !== projectTitleText) {
              backNavTitleEl.textContent = projectTitleText;
            }
            backNavTitleEl.classList.add('is-visible');
          } else {
            backNavTitleEl.classList.remove('is-visible');
            backNavTitleEl.textContent = '';
          }
        }

        let activeSection = sections[0];
        const triggerLine = window.innerHeight * 0.38;
        for (const section of sections) {
          const rect = section.getBoundingClientRect();
          if (rect.top <= triggerLine) {
            activeSection = section;
          }
        }
        if (docHeight > 0 && window.scrollY >= docHeight - 48 && sections.length > 0) {
          activeSection = sections[sections.length - 1];
        }
        if (Date.now() >= hashJumpUntil && activeSection) {
          setActiveSection(activeSection.id);
        }
      };

      caseNavLinks.forEach(link => {
        link.addEventListener('click', () => {
          const targetId = (link.getAttribute('href') || '').slice(1);
          if (targetId) {
            hashJumpUntil = Date.now() + 900;
            setActiveSection(targetId);
            if (backNavTitleEl && projectTitleText) {
              backNavTitleEl.textContent = projectTitleText;
              backNavTitleEl.classList.add('is-visible');
            }
          }
        });
      });

      let scrollFrame = 0;
      const queueScroll = () => {
        if (scrollFrame) return;
        scrollFrame = requestAnimationFrame(() => { scrollFrame = 0; onScroll(); });
      };
      window.addEventListener('scroll', queueScroll, { passive: true });
      window.addEventListener('resize', queueScroll, { passive: true });
      window.addEventListener('hashchange', queueScroll, { passive: true });
      onScroll();
    }

    // 4. Headline Hover Micro-Interactions & Magnetic Word Physics (#heroSection / #heroHeadline)
    const heroSection = document.getElementById('heroSection');
    const heroHeadline = document.getElementById('heroHeadline');
    if (heroSection && heroHeadline) {
      const tokens = [...heroHeadline.querySelectorAll('.hero-token')];
      const words = [...heroHeadline.querySelectorAll('.hero-word, .hero-token')];

      const setActiveToken = (tokenKey) => {
        heroSection.setAttribute('data-active-token', tokenKey);
        tokens.forEach(t => {
          t.classList.toggle('is-active', t.getAttribute('data-hero-token') === tokenKey);
        });
      };

      tokens.forEach((token) => {
        const key = token.getAttribute('data-hero-token');
        token.addEventListener('mouseenter', () => setActiveToken(key));
        token.addEventListener('focus', () => setActiveToken(key));
        token.addEventListener('click', () => {
          const idx = tokens.indexOf(token);
          const next = tokens[(idx + 1) % tokens.length];
          setActiveToken(next.getAttribute('data-hero-token'));
        });
        token.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            const idx = tokens.indexOf(token);
            const next = tokens[(idx + 1) % tokens.length];
            setActiveToken(next.getAttribute('data-hero-token'));
          }
        });
      });

      // Resting word centres are cached relative to the headline, so pointer moves never force layout
      let wordCentres = null;
      let wordFrame = 0;
      let lastPointer = null;
      const measureWords = (base) => {
        wordCentres = words.map((w) => {
          const r = w.getBoundingClientRect();
          return { x: r.left - base.left + r.width / 2, y: r.top - base.top + r.height / 2 };
        });
      };
      const applyMagnet = () => {
        wordFrame = 0;
        if (!lastPointer) return;
        const base = heroHeadline.getBoundingClientRect();
        if (!wordCentres) measureWords(base);
        const px = lastPointer.x - base.left;
        const py = lastPointer.y - base.top;
        words.forEach((w, i) => {
          const c = wordCentres[i];
          const dist = Math.hypot(px - c.x, py - c.y);
          if (dist < 150) {
            const pull = (1 - dist / 150);
            const dx = ((px - c.x) / 150) * 3.5 * pull;
            const dy = -pull * 4.5;
            w.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
          } else if (w.style.transform) {
            w.style.transform = '';
          }
        });
      };
      window.addEventListener('resize', () => { wordCentres = null; }, { passive: true });

      heroHeadline.addEventListener('mousemove', (e) => {
        lastPointer = { x: e.clientX, y: e.clientY };
        if (!wordFrame) wordFrame = requestAnimationFrame(applyMagnet);
      }, { passive: true });

      heroHeadline.addEventListener('mouseleave', () => {
        cancelAnimationFrame(wordFrame);
        wordFrame = 0;
        lastPointer = null;
        wordCentres = null;
        words.forEach((w) => { w.style.transform = ''; });
      });
    }

    // 5. Cursor-locked interactive background dot play (#bgDotCanvas — restricted to .hero)
    const bgDotCanvas = document.getElementById('bgDotCanvas');
    if (bgDotCanvas && bgDotCanvas.getContext && heroSection) {
      const ctx = bgDotCanvas.getContext('2d');
      const SPACING = 24;
      const RADIUS = 92;
      // Subtle, muted accent tones
      const accents = [
        [156, 146, 186], // muted lavender-slate
        [180, 140, 154], // muted dusty rose
        [182, 158, 136], // muted warm sand
        [136, 160, 178], // muted mist blue
      ];

      let pointer = {
        x: -9999,
        y: -9999,
        sx: -9999,
        sy: -9999,
        active: false,
        energy: 0,
      };

      let cw = 0;
      let ch = 0;
      let dpr = 1;

      const resizeBgDots = () => {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        const rect = heroSection.getBoundingClientRect();
        cw = Math.max(1, Math.round(rect.width));
        ch = Math.max(1, Math.round(rect.height));
        bgDotCanvas.width = cw * dpr;
        bgDotCanvas.height = ch * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      // The loop only runs while the pointer is in the hero or the glow is fading out,
      // and each frame clears just the patch it drew last time.
      let dotsFrame = 0;
      let dirty = null;
      const queueDots = () => {
        if (!dotsFrame) dotsFrame = requestAnimationFrame(drawBgDots);
      };

      resizeBgDots();
      window.addEventListener('resize', () => { dirty = null; resizeBgDots(); queueDots(); }, { passive: true });

      const onHeroMove = (e) => {
        const rect = heroSection.getBoundingClientRect();
        const lx = e.clientX - rect.left;
        const ly = e.clientY - rect.top;
        if (lx < 0 || ly < 0 || lx > rect.width || ly > rect.height) {
          pointer.active = false;
          return;
        }
        if (!pointer.active) {
          pointer.sx = lx;
          pointer.sy = ly;
        }
        pointer.x = lx;
        pointer.y = ly;
        pointer.active = true;
        queueDots();
      };

      heroSection.addEventListener('mousemove', onHeroMove, { passive: true });
      heroSection.addEventListener('mouseleave', () => {
        pointer.active = false;
      }, { passive: true });

      function drawBgDots(now) {
        dotsFrame = 0;
        const t = now * 0.0018;
        pointer.energy += ((pointer.active ? 1 : 0) - pointer.energy) * 0.14;
        pointer.sx += (pointer.x - pointer.sx) * 0.36;
        pointer.sy += (pointer.y - pointer.sy) * 0.36;

        if (dirty) {
          ctx.clearRect(dirty[0], dirty[1], dirty[2], dirty[3]);
          dirty = null;
        }

        if (pointer.energy > 0.008) {
          const pad = RADIUS + 10;
          dirty = [pointer.sx - pad, pointer.sy - pad, pad * 2, pad * 2];
          const baseColor = [235, 235, 240];

          // Subtle, thin cursor-locked whisper glow
          const grad = ctx.createRadialGradient(pointer.sx, pointer.sy, 0, pointer.sx, pointer.sy, RADIUS * 0.9);
          const glowAlpha = 0.032 * pointer.energy;
          grad.addColorStop(0, `rgba(160, 160, 166, ${glowAlpha.toFixed(4)})`);
          grad.addColorStop(0.55, `rgba(150, 150, 156, ${(glowAlpha * 0.4).toFixed(4)})`);
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(pointer.sx, pointer.sy, RADIUS * 0.9, 0, Math.PI * 2);
          ctx.fill();

          const minCol = Math.max(0, Math.floor((pointer.sx - RADIUS) / SPACING));
          const maxCol = Math.min(Math.ceil(cw / SPACING), Math.ceil((pointer.sx + RADIUS) / SPACING));
          const minRow = Math.max(0, Math.floor((pointer.sy - RADIUS) / SPACING));
          const maxRow = Math.min(Math.ceil(ch / SPACING), Math.ceil((pointer.sy + RADIUS) / SPACING));

          for (let r = minRow; r <= maxRow; r++) {
            const gy = r * SPACING + 12;
            for (let c = minCol; c <= maxCol; c++) {
              const gx = c * SPACING + 12;
              const dx = gx - pointer.sx;
              const dy = gy - pointer.sy;
              const distSq = dx * dx + dy * dy;

              if (distSq < RADIUS * RADIUS) {
                const dist = Math.sqrt(distSq);
                const prox = (1 - dist / RADIUS) * pointer.energy;
                const ease = prox * prox * (3 - 2 * prox);

                // Subtle, thin elastic drift around cursor
                const ripple = Math.sin(dist * 0.075 - t * 2.0) * 1.35 * ease;
                const push = ease * 2.8 + ripple;
                const angle = Math.atan2(dy, dx);
                const px = gx + Math.cos(angle) * push;
                const py = gy + Math.sin(angle) * push;

                const paletteIdx = Math.abs(r + c) % accents.length;
                const acc = accents[paletteIdx];
                const mix = Math.min(1, ease * 0.68);
                const cr = Math.round(baseColor[0] + (acc[0] - baseColor[0]) * mix);
                const cg = Math.round(baseColor[1] + (acc[1] - baseColor[1]) * mix);
                const cb = Math.round(baseColor[2] + (acc[2] - baseColor[2]) * mix);
                const alpha = 0.14 + ease * 0.32;
                const radius = 0.95 + ease * 0.5;

                ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${alpha.toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(px, py, radius, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }
        }

        if (pointer.active || pointer.energy > 0.008) queueDots();
      }
    }

    // 5. Gentle pointer parallax on the AI Play tile's 3D render (.project-card--ai-play)
    const aiPlayCard = document.querySelector('.project-card--ai-play');
    const aiStage = aiPlayCard && aiPlayCard.querySelector('.ai-play-3d-stage');
    if (aiPlayCard && aiStage && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      let aiFrame = 0;
      let aiRect = null;
      const target = { x: 0, y: 0 };
      const cur = { x: 0, y: 0 };
      const stepAi = () => {
        cur.x += (target.x - cur.x) * 0.12;
        cur.y += (target.y - cur.y) * 0.12;
        const settled = Math.abs(target.x - cur.x) < 0.001 && Math.abs(target.y - cur.y) < 0.001;
        if (settled) { cur.x = target.x; cur.y = target.y; }
        aiStage.style.transform = `translate3d(${(cur.x * -18).toFixed(2)}px, ${(cur.y * -14).toFixed(2)}px, 0)`;
        aiFrame = settled ? 0 : requestAnimationFrame(stepAi);
      };
      const queueAi = () => { if (!aiFrame) aiFrame = requestAnimationFrame(stepAi); };
      aiPlayCard.addEventListener('mouseenter', () => { aiRect = aiPlayCard.getBoundingClientRect(); }, { passive: true });
      aiPlayCard.addEventListener('mousemove', (e) => {
        if (!aiRect) aiRect = aiPlayCard.getBoundingClientRect();
        if (!aiRect.width || !aiRect.height) return;
        target.x = (e.clientX - aiRect.left) / aiRect.width - 0.5;
        target.y = (e.clientY - aiRect.top) / aiRect.height - 0.5;
        queueAi();
      }, { passive: true });
      aiPlayCard.addEventListener('mouseleave', () => {
        aiRect = null;
        target.x = 0;
        target.y = 0;
        queueAi();
      }, { passive: true });
      window.addEventListener('scroll', () => { aiRect = null; }, { passive: true });
    }

    // Decorative loops (gradient headline, banner orbs, AI tile light) pause while off screen
    if ('IntersectionObserver' in window) {
      const loopHosts = document.querySelectorAll('.hero, .msft-banner, .project-card--ai-play');
      const loopObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => entry.target.classList.toggle('is-offscreen', !entry.isIntersecting));
      }, { rootMargin: '0px' });
      loopHosts.forEach((el) => loopObserver.observe(el));
    }

    // 6. Clickable Project Image Preview & Zoom Lightbox (.project-page)
    if (document.body.classList.contains('project-page')) {
      const projectImages = [
        ...document.querySelectorAll(
          '.proj-banner img, .proj-img-box img, .proj-slide img, .explore-card img, .case-visual img, .ep-item img'
        ),
      ];

      if (projectImages.length > 0) {
        const lightbox = document.createElement('div');
        lightbox.className = 'proj-img-lightbox';
        lightbox.setAttribute('role', 'dialog');
        lightbox.setAttribute('aria-modal', 'true');
        lightbox.setAttribute('aria-label', 'Image preview');
        lightbox.innerHTML = `
          <div class="proj-img-lightbox-bar">
            <button type="button" class="proj-img-lightbox-btn" id="projLightboxZoomBtn" aria-label="Toggle zoom">Zoom +</button>
            <button type="button" class="proj-img-lightbox-btn" id="projLightboxCloseBtn" aria-label="Close preview">Close ✕</button>
          </div>
          <button type="button" class="proj-img-lightbox-nav proj-img-lightbox-nav--prev" id="projLightboxPrev" aria-label="Previous image">←</button>
          <button type="button" class="proj-img-lightbox-nav proj-img-lightbox-nav--next" id="projLightboxNext" aria-label="Next image">→</button>
          <div class="proj-img-lightbox-stage" id="projLightboxStage">
            <img class="proj-img-lightbox-media" id="projLightboxImg" src="" alt="" />
          </div>
          <div class="proj-img-lightbox-caption" id="projLightboxCaption"></div>
        `;
        document.body.appendChild(lightbox);

        const lbImg = document.getElementById('projLightboxImg');
        const lbCaption = document.getElementById('projLightboxCaption');
        const lbZoomBtn = document.getElementById('projLightboxZoomBtn');
        const lbCloseBtn = document.getElementById('projLightboxCloseBtn');
        const lbPrevBtn = document.getElementById('projLightboxPrev');
        const lbNextBtn = document.getElementById('projLightboxNext');

        let activeCarouselImgs = [];
        let activeCarouselIndex = -1;

        const setZoom = (zoomed) => {
          lightbox.classList.toggle('is-zoomed', zoomed);
          lbZoomBtn.textContent = zoomed ? 'Reset 1×' : 'Zoom +';
        };

        const renderLightboxImage = (imgEl) => {
          const src = imgEl.currentSrc || imgEl.getAttribute('src');
          if (!src) return false;
          lbImg.src = src;
          lbImg.alt = imgEl.getAttribute('alt') || 'Project image preview';
          const fig = imgEl.closest('figure, .proj-slide, .ep-item');
          const cap = fig ? fig.querySelector('figcaption, .proj-img-caption, .ep-title') : null;
          const baseText = (cap && cap.textContent.trim()) || imgEl.getAttribute('alt') || '';
          if (activeCarouselImgs.length > 1 && activeCarouselIndex >= 0) {
            lbCaption.textContent = `${baseText} (${activeCarouselIndex + 1} / ${activeCarouselImgs.length})`;
          } else {
            lbCaption.textContent = baseText;
          }
          return true;
        };

        const openPreview = (imgEl) => {
          const carousel = imgEl.closest('.explore-marquee, .proj-slideshow, .ep-grid');
          if (carousel) {
            activeCarouselImgs = [...carousel.querySelectorAll('img')].filter(
              (el) => getComputedStyle(el).display !== 'none'
            );
            activeCarouselIndex = activeCarouselImgs.indexOf(imgEl);
          } else {
            activeCarouselImgs = [];
            activeCarouselIndex = -1;
          }
          lightbox.classList.toggle('has-carousel', activeCarouselImgs.length > 1);
          if (!renderLightboxImage(imgEl)) return;
          setZoom(false);
          lightbox.classList.add('is-open');
          document.body.style.overflow = 'hidden';
        };

        const stepCarousel = (delta) => {
          if (activeCarouselImgs.length <= 1) return;
          activeCarouselIndex =
            (activeCarouselIndex + delta + activeCarouselImgs.length) % activeCarouselImgs.length;
          renderLightboxImage(activeCarouselImgs[activeCarouselIndex]);
        };

        const closePreview = () => {
          if (!lightbox.classList.contains('is-open')) return;
          lightbox.classList.remove('is-open', 'is-zoomed', 'has-carousel');
          document.body.style.overflow = '';
        };

        let downX = 0;
        let downY = 0;
        projectImages.forEach((img) => {
          img.addEventListener('pointerdown', (e) => {
            downX = e.clientX;
            downY = e.clientY;
          }, { passive: true });

          img.addEventListener('click', (e) => {
            if (Math.hypot(e.clientX - downX, e.clientY - downY) > 8) return;
            e.stopPropagation();
            openPreview(img);
          });
        });

        lbPrevBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          stepCarousel(-1);
        });

        lbNextBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          stepCarousel(1);
        });

        lbImg.addEventListener('click', (e) => {
          e.stopPropagation();
          setZoom(!lightbox.classList.contains('is-zoomed'));
        });

        lbZoomBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          setZoom(!lightbox.classList.contains('is-zoomed'));
        });

        lbCloseBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          closePreview();
        });

        lightbox.addEventListener('click', (e) => {
          if (e.target === lightbox || e.target.id === 'projLightboxStage') {
            closePreview();
          }
        });

        document.addEventListener('keydown', (e) => {
          if (!lightbox.classList.contains('is-open')) return;
          if (e.key === 'Escape') {
            closePreview();
          } else if (e.key === 'ArrowLeft' && activeCarouselImgs.length > 1) {
            e.preventDefault();
            stepCarousel(-1);
          } else if (e.key === 'ArrowRight' && activeCarouselImgs.length > 1) {
            e.preventDefault();
            stepCarousel(1);
          }
        });
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initInteractions);
  } else {
    initInteractions();
  }
})();
