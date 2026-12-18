// ── Newsroom Carousel ──────────────────────────────────
const NR_TOTAL = 7;
const NR_DURATION = 5000;
let nrCurrent = 0;
let nrTimer = null;

function nrGo(dir) {
  nrJump((nrCurrent + dir + NR_TOTAL) % NR_TOTAL);
}

function nrJump(idx) {
  if (nrTimer) clearTimeout(nrTimer);
  document.querySelectorAll('.nr-slide').forEach((s,i) => s.classList.toggle('active', i === idx));
  document.querySelectorAll('.nr-dot').forEach((d,i) => d.classList.toggle('active', i === idx));
  nrCurrent = idx;
  // Reset and animate progress bar
  const bar = document.getElementById('nr-bar');
  if (bar) {
    bar.style.transition = 'none';
    bar.style.width = '0%';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      bar.style.transition = `width ${NR_DURATION}ms linear`;
      bar.style.width = '100%';
    }));
  }
  nrTimer = setTimeout(() => nrGo(1), NR_DURATION);
}

// Start on page load
document.addEventListener('DOMContentLoaded', () => {
  nrJump(0);
  const h1 = document.getElementById('hero-h1');
  if (h1) h1.classList.add('animated');
});

function hlLang(id, btn, lang) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = el.dataset[lang];
  el.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  const btns = btn.parentNode.querySelectorAll('.lang-btn');
  btns.forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}
const HL_DURATION = 8000; // ms per slide before auto-advancing
let hlCurrent = 0;
let hlTotal = 0;
let hlTimer = null;
let hlProgTimer = null;

function hlInit() {
  const slides = document.querySelectorAll('.hl-slide');
  hlTotal = slides.length;
  if (hlTotal === 0) return;

  // Preload video elements only
  document.querySelectorAll('.hl-media').forEach(m => {
    if (m.tagName === 'VIDEO') {
      m.load();
      m.addEventListener('loadedmetadata', () => {
        if (m.duration && isFinite(m.duration)) {
          m.currentTime = m.duration * 0.35;
        }
      });
    }
  });

  hlSwitch(0);
}

function hlSwitch(idx) {
  if (hlTimer) clearInterval(hlTimer);
  if (hlProgTimer) clearInterval(hlProgTimer);

  const slides = document.querySelectorAll('.hl-slide');
  const tabs   = document.querySelectorAll('.hl-tab');
  const progs  = document.querySelectorAll('.hl-tab-progress');

  // Pause old video (skip if slide has an image)
  const oldVid = document.querySelector(`#hl-slide-${hlCurrent} .hl-media`);
  if (oldVid && oldVid.tagName === 'VIDEO') { oldVid.pause(); oldVid.currentTime = 0; }

  hlCurrent = idx;

  // Update slides
  slides.forEach((s, i) => s.classList.toggle('active', i === idx));
  tabs.forEach((t, i)   => t.classList.toggle('active', i === idx));

  // Reset all progress bars
  progs.forEach(p => { p.style.width = '0%'; p.style.transition = 'none'; });

  // Play active video (skip if slide has an image)
  const vid = document.querySelector(`#hl-slide-${idx} .hl-media`);
  if (vid && vid.tagName === 'VIDEO') vid.play().catch(() => {});

  // Animate active progress bar
  const activeBar = progs[idx];
  if (activeBar) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        activeBar.style.transition = `width ${HL_DURATION}ms linear`;
        activeBar.style.width = '100%';
      });
    });
  }

  // Auto-advance
  hlTimer = setTimeout(() => {
    hlSwitch((hlCurrent + 1) % hlTotal);
  }, HL_DURATION);
}

// ── Campaign section scroll ──────────────────────────────
function campScrollTo(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - 68;
  window.scrollTo({ top, behavior: 'smooth' });
}
// ── Page navigation ─────────────────────────────
// Each section is its own HTML file. Internal links fade the current
// page out (same .leaving animation as before), then load the next one.
const PAGE_FILES = {
  home: 'index.html', campaigns: 'campaigns.html', entertainment: 'entertainment.html',
  fnb: 'brand-content.html#fnb', retail: 'brand-content.html#retail', about: 'about.html'
};

function goTo(url) {
  const current = document.querySelector('.page.active');
  if (current) {
    current.classList.add('leaving');
    setTimeout(() => { location.href = url; }, 200);
  } else {
    location.href = url;
  }
}

// Kept so onclick="show('campaigns')" on non-link elements still works
function show(id) {
  if (PAGE_FILES[id]) goTo(PAGE_FILES[id]);
  return false;
}

document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a || e.defaultPrevented || e.button !== 0) return;
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname) || url.hash) return;
  const here = location.pathname.replace(/\/$/, '/index.html');
  const there = url.pathname.replace(/\/$/, '/index.html');
  e.preventDefault();
  if (there === here) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  goTo(url.href);
});

// Coming back with the Back button can restore the faded-out page from cache
window.addEventListener('pageshow', e => {
  if (e.persisted) document.querySelectorAll('.page.leaving').forEach(p => p.classList.remove('leaving'));
});

// Campaigns highlight carousel starts once the page is ready
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('page-campaigns')) setTimeout(hlInit, 100);
});

// Clickable non-link elements (role="button"/"link") respond to Enter and Space
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const el = e.target.closest('[role="button"][tabindex], [role="link"][tabindex]');
  if (!el || el !== e.target) return;
  e.preventDefault();
  el.click();
});

// ── Mobile menu ─────────────────────────────────
function toggleMenu() {
  const burger = document.getElementById('gnav-burger');
  const menu   = document.getElementById('gnav-mobile-menu');
  burger.classList.toggle('open');
  menu.classList.toggle('open');
}

// ── Carousel (Undiz + Chaiwala mixed media) ────────────────
const carousels = {};

function carouselInit(id, total) {
  carousels[id] = { idx: 0, total };
}

function carouselGo(id, dir) {
  const c = carousels[id];
  if (!c) return;

  // Pause any video on the current slide before leaving
  pauseCarouselVideo(id, c.idx);

  c.idx = (c.idx + dir + c.total) % c.total;

  const track = document.getElementById(id + '-track');
  if (track) track.style.transform = `translateX(-${c.idx * 100}%)`;

  // Update dots
  const dots = document.querySelectorAll(`#${id}-dots .carousel-dot`);
  dots.forEach((d, i) => d.classList.toggle('active', i === c.idx));

  // Update counter if present
  const counter = document.getElementById(id + '-counter');
  if (counter) counter.textContent = `${c.idx + 1} / ${c.total}`;

  // Update vox counter
  if (id === 'vox') {
    const vc = document.getElementById('vox-counter');
    if (vc) vc.textContent = `${c.idx + 1} / ${c.total}`;
  }

  // Auto-play video on new slide if it's a video slide
  playCarouselVideo(id, c.idx);
}

function pauseCarouselVideo(id, idx) {
  const v = document.getElementById(id + '-v' + (idx + 1));
  if (v) { v.pause(); v.currentTime = 0; }
  const btn = document.getElementById(id + '-v' + (idx + 1) + '-btn');
  if (btn) btn.classList.remove('hidden');
}

function playCarouselVideo(id, idx) {
  const v = document.getElementById(id + '-v' + (idx + 1));
  if (v) {
    v.play().catch(() => {});
    const btn = document.getElementById(id + '-v' + (idx + 1) + '-btn');
    if (btn) btn.classList.add('hidden');
  }
}

function carouselPrev(id) { carouselGo(id, -1); }
function carouselNext(id) { carouselGo(id,  1); }

carouselInit('undiz', 2);
carouselInit('vox', 6);

// ── Lightbox ─────────────────────────────────────────
function lbOpen(eye, title, caption, tags, mediaSrc, mediaType) {
  const overlay = document.getElementById('lb-overlay');
  const media   = document.getElementById('lb-media');
  if (mediaType === 'video') {
    media.innerHTML = `<video src="${mediaSrc}" autoplay loop muted playsinline style="width:100%;height:100%;object-fit:cover;display:block"></video>`;
  } else {
    media.innerHTML = `<img loading="lazy" src="${mediaSrc}" alt="${title}" style="width:100%;height:100%;object-fit:cover;display:block"/>`;
  }
  document.getElementById('lb-eye').textContent     = eye || '';
  document.getElementById('lb-title').textContent   = title || '';
  document.getElementById('lb-caption').textContent = caption || '';
  document.getElementById('lb-tags').textContent    = tags || '';
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function lbClose(e) {
  if (e && e.type === 'click') {
    const box = document.getElementById('lb-box');
    if (box && box.contains(e.target) && !e.target.classList.contains('lb-close')) return;
  }
  const overlay = document.getElementById('lb-overlay');
  overlay.classList.remove('open');
  document.body.style.overflow = '';
  const vid = overlay.querySelector('video');
  if (vid) vid.pause();
  overlay.querySelector('iframe')?.remove();   // stops the YouTube player
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') lbClose();
});

// ── Auto-wire hover captions + lightbox to all scards ──
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.scard').forEach(card => {
    // Skip cards with no real image/video
    const vis  = card.querySelector('.scard-vis');
    const img  = card.querySelector('.scard-vis img');
    const vid  = card.querySelector('.scard-vis video');
    const eye  = card.querySelector('.scard-eye')?.textContent  || '';
    const title= card.querySelector('.scard-title')?.textContent|| '';
    const desc = card.querySelector('.scard-desc')?.textContent || '';
    const date = card.querySelector('.scard-date')?.textContent || '';

    if (!vis || (!img && !vid)) return;

    const src      = img ? img.getAttribute('src') : vid?.getAttribute('src');
    const mType    = vid ? 'video' : 'image';

    // 1. Inject hover caption overlay
    if (desc && src) {
      const cap = document.createElement('div');
      cap.className = 'scard-hover-cap';
      cap.innerHTML = `
        <div class="scard-hover-cap-tag">${eye}</div>
        <div class="scard-hover-cap-text">${desc}</div>`;
      vis.appendChild(cap);
    }

    // 2. Wire lightbox on click - but only if card isn't a nav link
    // and only if it has real content
    if (src && title && !card.classList.contains('no-lb')) {
      // Preserve existing onclick for nav cards (home shelf)
      const existingOnclick = card.getAttribute('onclick');
      if (!existingOnclick || existingOnclick.includes('show(')) {
        // Don't override navigation cards - only add lightbox to non-nav cards
        if (!existingOnclick) {
          card.style.cursor = 'pointer';
          card.addEventListener('click', (e) => {
            e.preventDefault();
            lbOpen(eye, title, desc, date, src, mType);
          });
        }
      }
    }
  });
});

// ── Unified video card player ────────────────────────────────────────
(function initAllVideos() {
  const isTouch = window.matchMedia('(hover: none)').matches;

  document.querySelectorAll('video').forEach(video => {
    // Skip auto-managed videos (highlight carousel, lightbox)
    if (video.closest('.hl-slide') || video.closest('#lb-media')) return;

    const wrapper = video.parentElement;
    const playBtn = wrapper.querySelector('.vcard-play');
    const muteBtn = wrapper.querySelector('.mute-btn');

    if (!playBtn) return; // not an interactive card

    let playing = false;
    // The poster image is the thumbnail, so nothing downloads until the
    // card is on screen (see the lazy loader below) or someone plays it.

    function startPlay() {
      if (isTouch) {
        // Mobile tap: play with sound by default
        video.muted = false;
        if (muteBtn) muteBtn.textContent = '🔊';
      } else {
        // Desktop hover: silent preview
        video.muted = true;
        if (muteBtn) muteBtn.textContent = '🔇';
      }
      // Only seek to start if data is already buffered —
      // seeking before load on iOS silently breaks play()
      if (video.readyState >= 2) video.currentTime = 0;
      video.play().then(() => {
        playing = true;
        playBtn.classList.add('hidden');
      }).catch(() => {
        // Play failed - reset everything so the user can try again
        playing = false;
        video.muted = true;
        if (muteBtn) muteBtn.textContent = '🔇';
        playBtn.classList.remove('hidden');
      });
    }

    function stopPlay() {
      video.pause();
      playing = false;
      video.muted = true;
      if (muteBtn) muteBtn.textContent = '🔇';
      playBtn.classList.remove('hidden');
      playBtn.textContent = '▶';
      const customSeek = video.getAttribute('data-seek');
      if (customSeek) {
        video.currentTime = parseFloat(customSeek);
      } else if (video.duration && isFinite(video.duration)) {
        video.currentTime = video.duration * 0.4;
      }
    }

    // Mute toggle (for videos with a sound button)
    if (muteBtn) {
      muteBtn.addEventListener('click', e => {
        e.stopPropagation();
        video.muted = !video.muted;
        muteBtn.textContent = video.muted ? '🔇' : '🔊';
        if (!video.muted && !playing) {
          startPlay();
        }
      });
    }

    if (isTouch) {
      // iOS Safari requires cursor:pointer to register taps on non-anchor elements
      wrapper.style.cursor = 'pointer';
      wrapper.addEventListener('click', e => {
        if (muteBtn && (e.target === muteBtn || muteBtn.contains(e.target))) return;
        e.stopPropagation();
        playing ? stopPlay() : startPlay();
      });
    } else {
      // Desktop: hover to play muted, mouse-leave to pause
      wrapper.style.cursor = 'pointer';
      wrapper.addEventListener('mouseenter', startPlay);
      wrapper.addEventListener('mouseleave', stopPlay);
    }
  });
})();

// ── Lazy-load videos when they scroll into view ──────────────────
// On screen: fetch just the metadata so play starts quickly. The video
// itself downloads only when it is played.
(function() {
  if (!('IntersectionObserver' in window)) return;
  const vo = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.preload = 'metadata';
      vo.unobserve(entry.target);
    });
  });

  document.querySelectorAll('video[preload="none"]').forEach(v => vo.observe(v));
})();

// ── Horizontal galleries (Campaigns: Opening Night, Drone Shows) ─────
document.querySelectorAll('.hgal').forEach(gal => {
  const track = gal.querySelector('.hgal-track');
  const nav   = gal.querySelector('.hgal-nav');
  const prev  = gal.querySelector('.hgal-btn[data-dir="-1"]');
  const next  = gal.querySelector('.hgal-btn[data-dir="1"]');
  if (!track || !nav) return;

  const step = () => {
    const item = track.querySelector('.hgal-item');
    return item ? item.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 20) : track.clientWidth;
  };
  const update = () => {
    const max = track.scrollWidth - track.clientWidth;
    nav.hidden = max <= 1;              // everything fits: no buttons needed
    prev.disabled = track.scrollLeft <= 1;
    next.disabled = track.scrollLeft >= max - 1;
  };

  [prev, next].forEach(btn => btn.addEventListener('click', () => {
    track.scrollBy({ left: step() * Number(btn.dataset.dir), behavior: 'smooth' });
  }));
  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
});

// ── Scroll loop: one shared engine for every entrance animation ─────────
// An element is "on" once its top passes the trigger line going down (85% of the
// screen height) and turns "off" again when it drops back below it going up, so
// every animation plays forward scrolling down and reverses scrolling back up.
const ScrollLoop = (() => {
  const LINE = 0.85;
  const items = [];
  let queued = false;
  const tick = () => {
    queued = false;
    const vh = innerHeight;
    items.forEach(it => {
      const on = it.test(it.el.getBoundingClientRect(), vh);
      if (on !== it.state) { it.state = on; it.cb(on); }
    });
  };
  const request = () => { if (!queued) { queued = true; requestAnimationFrame(tick); } };
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
  addEventListener('load', request);
  // Things already on screen when the page opens can't be scrolled back below the line,
  // so they loop the other way: out as you scroll away from them, in again when you return.
  // The "away" point sits at 30% of the screen, or higher for things near the very top,
  // so nothing that is visible when the page opens can start out hidden.
  const aboveFold = (el) => {
    const bottom = el.getBoundingClientRect().bottom + scrollY;          // position on the page
    const limit = Math.min(innerHeight * 0.3, Math.max(60, bottom - innerHeight * 0.15));
    return (r) => r.bottom > limit;
  };
  return {
    add(el, cb, test) {
      if (!test) {
        const top = el.getBoundingClientRect().top + scrollY;
        test = top < innerHeight * LINE ? aboveFold(el) : (r, vh) => r.top < vh * LINE;
      }
      items.push({ el, cb, test, state: null }); request();
    },
    // for things at the very top of a page: on while still visible below the nav bar
    fromTop: (r) => r.bottom > 60,
    request,
  };
})();

// ── Word-by-word reveal (Drone Shows text, pull quotes) ─────────────
// Text stays readable without JS; words are only wrapped when we can animate them.
(function () {
  const els = document.querySelectorAll('.reveal-words, .pq-q');
  if (!els.length) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  els.forEach(el => {
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map((w, i) => `<span class="rw" style="--i:${i}">${w}</span>`).join(' ');
  });

  els.forEach(el => ScrollLoop.add(el, on => el.classList.toggle('in-view', on)));
})();

// ── Gallery cards that open in the lightbox (Irish Village) ─────────
document.querySelectorAll('.hgal-item[data-lb]').forEach(item => {
  const media = item.querySelector('.hgal-media img, .hgal-media video');
  if (!media) return;
  const eye   = item.querySelector('.hgal-eye')?.textContent || '';
  const title = item.querySelector('.hgal-cap')?.textContent || '';
  const type  = media.tagName === 'VIDEO' ? 'video' : 'image';

  item.style.cursor = 'pointer';
  item.setAttribute('role', 'button');
  item.setAttribute('tabindex', '0');
  item.setAttribute('aria-label', `Open ${title}`);
  // On touch screens the video wrapper handles taps itself (play/pause) and stops the click here
  item.addEventListener('click', () => lbOpen(eye, title, '', '', media.getAttribute('src'), type));
});

// ── Scroll reveal: each top-level block fades up scrolling down, back down scrolling up ──
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const blocks = document.querySelectorAll('.page .wrap > *, .home-rows > *');
  blocks.forEach(el => {
    // .home-rows is only a wrapper: each row inside it animates on its own
    if (el.matches('script, .camp-section-anchor, .ps, .lights, .scrub, .home-rows') || !el.getBoundingClientRect().height) return;
    el.classList.add('reveal');
    ScrollLoop.add(el, on => el.classList.toggle('in', on));
  });
})();

// ── Count-up numbers (DSF stats): count up scrolling down, back to 0 scrolling up ──
(function () {
  const nums = document.querySelectorAll('.dsf-stat-num');
  if (!nums.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  nums.forEach(el => {
    const node = [...el.childNodes].find(n => n.nodeType === 3 && /\d/.test(n.textContent));
    if (!node) return;
    const original = node.textContent;                       // e.g. "1,300" or "92.6"
    const target = parseFloat(original.replace(/,/g, ''));
    const decimals = (original.split('.')[1] || '').length;
    const commas = original.includes(',');
    const fmt = v => {
      const s = v.toFixed(decimals);
      return commas ? Number(s).toLocaleString('en-US', { minimumFractionDigits: decimals }) : s;
    };
    let value = 0, token = 0;
    const animate = (to, dur) => {
      const from = value, t0 = performance.now(), me = ++token;
      const tick = now => {
        if (me !== token) return;                               // a newer run took over
        const p = Math.min(1, (now - t0) / dur), eased = 1 - Math.pow(1 - p, 3);
        value = from + (to - from) * eased;
        node.textContent = (p === 1 && to === target) ? original : fmt(value);   // land on the exact original text
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    node.textContent = fmt(0);
    ScrollLoop.add(el, on => animate(on ? target : 0, on ? 1400 : 700));
  });
})();

// ═══════════ Apple-style scroll animations ═══════════
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // Pinned sections manage their own motion: take them out of the generic fade-up
  document.querySelectorAll('.ps, .lights, .scrub').forEach(el => { el.classList.remove('reveal'); el.classList.add('in'); });

  // Everything scroll-driven runs from one rAF-throttled handler
  const jobs = [];
  let queued = false;
  const tick = () => { queued = false; jobs.forEach(fn => fn()); };
  const request = () => { if (!queued) { queued = true; requestAnimationFrame(tick); } };
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);

  // ── 1. Retail: pinned post + scrolling copy lines ──────────────────
  document.querySelectorAll('.ps').forEach(ps => {
    const lines = [...ps.querySelectorAll('.ps-line')];
    const frames = [...ps.querySelectorAll('.ps-frame')];
    let current = -1;
    const set = i => {
      if (i === current) return;
      current = i;
      lines.forEach((l, n) => l.classList.toggle('active', n === i));
      frames.forEach((f, n) => {
        f.classList.toggle('active', n === i);
        const v = f.querySelector('video');
        if (v) { if (n === i) v.play().catch(() => {}); else v.pause(); }
      });
    };
    jobs.push(() => {
      const anchor = innerHeight * (innerWidth <= 760 ? 0.68 : 0.5);
      let best = 0, bestD = Infinity;
      lines.forEach((l, n) => {
        const r = l.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - anchor);
        if (d < bestD) { bestD = d; best = n; }
      });
      set(best);
    });
    set(0);
  });

  // ── 2. Cosmotel: headlines light up in turn while the panel is pinned ──
  document.querySelectorAll('.lights').forEach(sec => {
    const lines = [...sec.querySelectorAll('.lights-line')];
    const bg = sec.querySelector('.lights-bg');
    jobs.push(() => {
      const r = sec.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - innerHeight * 0.8), 0, 1);
      const lit = reduce ? lines.length : Math.min(lines.length, Math.floor(p * (lines.length + 0.6)) + 1);
      lines.forEach((l, n) => l.classList.toggle('lit', n < lit));
      if (bg && !reduce) bg.style.setProperty('--z', (1.05 + p * 0.14).toFixed(3));
    });
  });

  // ── 3. F&B gradient headline: colours sweep in scrolling down, back out scrolling up ──
  document.querySelectorAll('.grad-title').forEach(t => reduce ? t.classList.add('in-view')
    : ScrollLoop.add(t, on => t.classList.toggle('in-view', on)));

  // ── 4. Staggered galleries: the generic reveal adds .in; cards follow in sequence ──
  document.querySelectorAll('.hgal').forEach(g => {
    if (reduce) return;
    g.classList.remove('reveal');
    g.classList.add('stagger');
    g.querySelectorAll('.hgal-item').forEach((it, i) => it.style.setProperty('--i', Math.min(i, 6)));
    ScrollLoop.add(g, on => g.classList.toggle('in', on));
  });

  // ── 5. Drones: scroll position picks the frame (Apple's image-sequence scrub) ──
  document.querySelectorAll('.scrub').forEach(sec => {
    const canvas = sec.querySelector('canvas'), ctx = canvas.getContext('2d');
    const clips = JSON.parse(sec.dataset.clips);       // [{dir, count, share, ...}]
    const steps = [...sec.querySelectorAll('.scrub-step')];
    const cap = sec.querySelector('.scrub-cap'), bar = sec.querySelector('.scrub-bar span');
    const play = sec.querySelector('.scrub-play');
    const imgs = clips.map(c => Array.from({ length: c.count }, () => null));
    let loaded = false, lastKey = '', active = 0;

    const load = () => {
      if (loaded) return; loaded = true;
      clips.forEach((c, ci) => { for (let i = 0; i < c.count; i++) {
        const im = new Image(); im.decoding = 'async';
        im.src = `${c.dir}/f${String(i + 1).padStart(3, '0')}.webp`;
        im.onload = () => { if (lastKey === '') request(); };
        imgs[ci][i] = im;
      } });
    };
    // keep a reference so the observer can't be garbage-collected before it fires
    sec._preload = new IntersectionObserver(es => { if (es[0].isIntersecting) { load(); request(); } }, { rootMargin: '1200px 0px' });
    sec._preload.observe(sec);

    const draw = im => {
      const w = canvas.clientWidth * devicePixelRatio, h = canvas.clientHeight * devicePixelRatio;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      const s = Math.max(w / im.naturalWidth, h / im.naturalHeight);
      const dw = im.naturalWidth * s, dh = im.naturalHeight * s;
      ctx.drawImage(im, (w - dw) / 2, (h - dh) / 2, dw, dh);
    };

    jobs.push(() => {
      const r = sec.getBoundingClientRect();
      if (r.bottom < -innerHeight || r.top > innerHeight * 2) return;   // far off-screen: nothing to do
      load();                                                           // near: make sure frames are coming (no-op once started)
      const p = clamp(-r.top / (r.height - innerHeight), 0, 1);
      // split the scroll between the clips by their share
      let acc = 0, ci = 0, local = 0;
      for (let i = 0; i < clips.length; i++) {
        if (p <= acc + clips[i].share || i === clips.length - 1) { ci = i; local = clamp((p - acc) / clips[i].share, 0, 1); break; }
        acc += clips[i].share;
      }
      // caption, steps, bar and the "watch" target follow the scroll even before frames arrive
      if (active !== ci) {
        active = ci;
        steps.forEach((s, n) => s.classList.toggle('active', n === ci));
        cap.textContent = clips[ci].caption;
      }
      bar.style.width = (p * 100).toFixed(1) + '%';
      const fi = Math.round(local * (clips[ci].count - 1));
      let im = imgs[ci][fi];
      if (!im || !im.complete || !im.naturalWidth) {            // nearest frame that has arrived
        im = imgs[ci].find(x => x && x.complete && x.naturalWidth);
        if (!im) return;
      }
      const key = ci + ':' + fi;
      if (key !== lastKey) { draw(im); lastKey = key; }
    });

    play.addEventListener('click', () => {
      const c = clips[active];
      lbOpen(c.eye, c.title, '', c.meta, c.video, 'video');
    });
  });

  request();
})();

// ── Featured panels (Fenty, Hisense): photo settles, title rises, text lights up in turn ──
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;   // panel stays exactly as written
  document.querySelectorAll('.dsf-fenty').forEach(panel => {
    const body  = panel.querySelector('.dsf-fenty-body');
    const title = panel.querySelector('.dsf-fenty-title');
    const img   = panel.querySelector('.dsf-fenty-visual img');
    const pills = panel.querySelector('.dsf-fenty-highlights');
    if (!body) return;
    panel.classList.add('panel-anim');
    if (title && !title.children.length) {
      title.innerHTML = title.textContent.trim().split(/\s+/)
        .map((w, i) => `<span class="rw" style="--i:${i}">${w}</span>`).join(' ');
    }
    // everything between the title and the pills lights up in reading order;
    // paragraphs brighten, other blocks (e.g. the Hisense caption box) rise in
    const seq = [...body.children].filter(el =>
      !el.matches('.dsf-fenty-tag, .dsf-fenty-title, .dsf-fenty-highlights'));
    seq.forEach(el => { if (!el.matches('.dsf-fenty-desc')) el.classList.add('panel-rise'); });
    if (pills) pills.querySelectorAll('.dsf-fenty-hl').forEach((p, i) => p.style.setProperty('--i', i));

    const startsOnScreen = panel.getBoundingClientRect().top + scrollY < innerHeight * 0.8;
    let queued = false;
    const update = () => {
      queued = false;
      const vh = innerHeight, r = panel.getBoundingClientRect();
      // tag + title: in going down, out going up (or, if on screen from the start, out as you scroll away)
      const away = startsOnScreen && r.bottom <= vh * 0.3;           // scrolled down away from a panel that started on screen
      panel.classList.toggle('go', startsOnScreen ? !away : r.top < vh * 0.8);
      seq.forEach(el => el.classList.toggle('lit', !away && el.getBoundingClientRect().top < vh * 0.6));
      const last = seq[seq.length - 1];
      if (pills) pills.classList.toggle('in', !away && (!last || last.classList.contains('lit')) && pills.getBoundingClientRect().top < vh * 0.92);
      if (img) img.style.setProperty('--fz', (1.12 - 0.12 * Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.9)))).toFixed(4));
    };
    const req = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', req);
    req();
  });
})();

// ═══ IV wordplay · page titles ═══
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1 ── IV wordplay: letters lift into gold scrolling down, lift back out to white scrolling up
  const titles = document.querySelectorAll('.iv-pillar-title');
  if (titles.length && !reduce) {
    document.body.classList.add('iv-anim');
    titles.forEach(t => {
      let played = false;
      ScrollLoop.add(t, on => {
        if (!on && !played) return;                    // nothing to reverse yet (e.g. below the fold on load)
        t.classList.remove('play', 'rev'); void t.offsetWidth;   // restart the keyframes
        t.classList.add(on ? 'play' : 'rev');
        played = true;
      });
    });
  }

  // 2 ── Page titles: rise in at the top, sink back out as you scroll away, rise again on return
  const home = document.getElementById('hero-h1');
  if (home && !reduce) {
    home.querySelectorAll('.hero-word').forEach((w, i) => w.style.setProperty('--d', (0.05 + i * 0.13).toFixed(2) + 's'));
    home.classList.add('hero-rise');
    const sub = home.nextElementSibling;
    if (sub && sub.tagName === 'P') sub.style.setProperty('--pd', '.7s');
    ScrollLoop.add(home, on => home.classList.toggle('on', on), ScrollLoop.fromTop);
  }
  const h1 = document.querySelector('.page-hero h1:not(#hero-h1)');
  const run = () => {
    if (!h1 || reduce || h1.querySelector('.hero-word')) return;
    const text = h1.textContent.trim();
    const words = text.split(/\s+/);
    const parts = words.length === 1 ? [...text] : words;           // one word → letters
    const step = words.length === 1 ? 0.035 : 0.12;
    h1.innerHTML = parts.map((p, i) => `<span class="hero-word" style="--d:${(0.05 + i * step).toFixed(3)}s">${p.replace(/&/g,'&amp;')}</span>`)
      .join(words.length === 1 ? '' : ' ');
    h1.setAttribute('aria-label', text);
    h1.classList.add('hero-rise');
    const sub = h1.nextElementSibling;
    if (sub) sub.style.setProperty('--pd', (0.25 + parts.length * step).toFixed(2) + 's');
    ScrollLoop.add(h1, on => h1.classList.toggle('on', on), ScrollLoop.fromTop);
  };
  run();
})();

// ═══ About page animations: play scrolling down, reverse scrolling back up, loop ═══
(function () {
  if (!document.querySelector('.about-bio')) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;   // page stays exactly as written
  document.body.classList.add('a-ease');

  // Scroll-linked loop: forward when a section passes the trigger line going down,
  // reverses (visibly) when it drops back below the line going up, and so on.
  const loops = [];   // [element, test(rect, viewportHeight) → should it be "on"?]
  const repeat = (el) => loops.push([el, (r, vh) => r.top < vh * 0.85]);
  const repeatFromTop = (el) => loops.push([el, (r, vh) => r.bottom > vh * 0.3]);   // for the first section
  const stagger = (els, cls) => els.forEach((el, i) => { el.style.setProperty('--i', i); if (cls) el.classList.add(cls); });
  const byLabel = t => [...document.querySelectorAll('.sec-label')].find(l => l.textContent.trim() === t);

  // Bio
  const bio = document.querySelector('.about-bio');
  const name = bio.querySelector('.about-name');
  if (name) {
    let i = 0;
    name.setAttribute('aria-label', name.innerHTML.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim());
    name.innerHTML = name.innerHTML.split(/(<br\s*\/?>)/i).map(part =>
      /^<br/i.test(part) ? part : [...part].map(ch => `<span class="ltr" aria-hidden="true" style="--i:${i++}">${ch}</span>`).join('')).join('');
  }
  stagger([...bio.querySelectorAll('.about-eye, .about-role, .about-avail, .about-desc, .about-contact')], 'a-step');
  bio.classList.add('a-bio');
  document.body.classList.add('a-pulse');
  repeatFromTop(bio);

  // Skills
  const skills = document.querySelector('.skills-grid');
  if (skills) { stagger([...skills.querySelectorAll('.skill-card')]); skills.querySelectorAll('.skill-icon').forEach((ic, i) => ic.style.setProperty('--i', i)); skills.classList.add('a-skills'); repeat(skills); }

  // Timeline: Experience + Education (scroll-linked, so it naturally reverses and replays)
  const lists = [...document.querySelectorAll('.exp-list')];
  lists.forEach(l => {
    l.classList.add('a-timeline');
    l.querySelectorAll('.exp-role').forEach(r => {
      if (r.textContent.includes('First Class (Distinction)'))
        r.innerHTML = r.innerHTML.replace('First Class (Distinction)', '<span class="distinction">First Class (Distinction)</span>');
    });
  });
  let queued = false;
  const tick = () => {
    queued = false;
    loops.forEach(([el, test]) => el.classList.toggle('on', test(el.getBoundingClientRect(), innerHeight)));
    const tip = innerHeight * 0.62;                       // the line is drawn down to 62% of the screen height
    lists.forEach(l => {
      const r = l.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (tip - r.top - 22) / Math.max(1, r.height - 44)));
      l.style.setProperty('--tl', p.toFixed(4));
      l.querySelectorAll('.exp-item').forEach(it => it.classList.toggle('lit', it.getBoundingClientRect().top + 28 <= tip));
    });
  };
  const req = () => { if (!queued) { queued = true; requestAnimationFrame(tick); } };
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req);

  // Brands
  const brands = document.querySelector('.brands-grid');
  if (brands) { brands.querySelectorAll('.brand-logo-card img').forEach((im, i) => im.style.setProperty('--i', i)); brands.classList.add('a-brands'); repeat(brands); }

  // Music
  const musicLabel = byLabel('Also an Artist');
  const music = musicLabel && musicLabel.nextElementSibling;
  if (music) { stagger([...music.querySelectorAll('a[target="_blank"]')], 'a-pill'); music.classList.add('a-music'); repeat(music); }

  // Closing call to action
  const ctaTitle = [...document.querySelectorAll('.page div')].find(d => d.children.length === 0 && d.textContent.trim() === "Got a brief? Let's talk.");
  const cta = ctaTitle && ctaTitle.parentElement;
  if (cta) {
    ctaTitle.classList.add('a-grad');
    stagger([...cta.children], 'a-step');
    cta.classList.add('a-cta'); repeat(cta);
  }
  req();
})();

// ── Brand Content: tap a post → pop-up with its description (English, then Arabic) ──
document.querySelectorAll('.bc-post').forEach(b => b.addEventListener('click', () => {
  lbOpen(b.dataset.eye, b.dataset.title, b.dataset.en, b.dataset.tags, b.dataset.src, b.dataset.type);
  const body = document.querySelector('#lb-overlay .lb-body');
  body.querySelector('.lb-ar')?.remove();
  if (b.dataset.ar) {
    const p = document.createElement('p');
    p.className = 'lb-ar'; p.dir = 'rtl'; p.lang = 'ar'; p.textContent = b.dataset.ar;
    body.querySelector('.lb-caption').after(p);
  }
}));

// ── The Art: EP cover opens into the five song covers (hover, or tap on touch screens) ──
document.querySelectorAll('.fan').forEach(fan => {
  const set = open => { fan.classList.toggle('open', open); fan.setAttribute('aria-expanded', open); };
  const hint = fan.querySelector('.fan-hint');
  hint.textContent = window.matchMedia('(hover: hover)').matches ? hint.dataset.hover : hint.dataset.tap;
  let mouse = false;
  fan.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') set(true); });
  fan.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') set(false); });
  fan.addEventListener('pointerdown', e => { mouse = e.pointerType === 'mouse'; });
  // A mouse click changes nothing (hover already did it); taps and the keyboard toggle
  fan.addEventListener('click', e => { if (e.detail && mouse) return; set(!fan.classList.contains('open')); });
});

// ── The Art: song covers ─────────────────────────────────────────────
// Mouse: hover plays the clip, a click opens the full YouTube video in a pop-up.
// Touch: a tap plays the clip with sound inside the cover (YouTube's player is slow to
// load on phones), a second tap stops it, and "Full video" goes to YouTube.
// Sound is always on. Browsers stay silent until the visitor has clicked somewhere
// (opening this page from the menu counts in Chrome), then every hover plays its song.
const artSound = (() => {
  if (!window.AudioContext || !document.querySelector('.art-song-img[data-yt]') || !window.matchMedia('(hover: hover)').matches) return { play() {}, stop() {} };
  let ctx = null, current = null, wanted = null;
  const songs = {};
  const wake = () => {
    if (!ctx) { ctx = new AudioContext(); ctx.onstatechange = start; }
    if (ctx.state !== 'running') ctx.resume();
  };
  const load = url => songs[url] ||= fetch(url).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).catch(() => { delete songs[url]; });
  const start = async () => {
    const clip = wanted;
    if (!clip) return;
    const buffer = await load(clip.dataset.audio);
    if (!buffer || wanted !== clip || current || ctx.state !== 'running') return;   // moved on, or still blocked
    const src = ctx.createBufferSource(), gain = ctx.createGain();
    src.buffer = buffer; src.loop = true;
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(.7, ctx.currentTime + .4);
    src.connect(gain).connect(ctx.destination);
    src.start(0, clip.currentTime % buffer.duration);     // same moment as the picture
    current = { src, gain };
  };
  const stop = () => {
    wanted = null;
    if (!current) return;
    const { src, gain } = current; current = null;
    gain.gain.cancelScheduledValues(ctx.currentTime);
    gain.gain.setTargetAtTime(0, ctx.currentTime, .12);   // quick fade instead of a hard cut
    src.stop(ctx.currentTime + .7);
  };
  const play = clip => { stop(); wanted = clip; wake(); start(); };
  ['pointerdown', 'keydown'].forEach(t => document.addEventListener(t, wake));
  return { play, stop };
})();
function artSongStop(card) {
  const clip = card.querySelector('video');
  card.classList.remove('playing', 'loading');
  card.querySelector('.art-song-play').textContent = '▶';
  clip.pause();
  clip.currentTime = 0;
}
const artSongOff = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting && e.target.matches('.tapped')) { e.target.classList.remove('tapped'); artSongStop(e.target); }
}));
document.querySelectorAll('.art-song-img[data-yt]').forEach(card => {
  const clip = card.querySelector('video');
  if (window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
    card.addEventListener('mouseenter', () => {
      clip.play().then(() => {
        if (!card.matches(':hover')) return clip.pause();
        card.classList.add('playing');
        artSound.play(clip);
      }).catch(() => {});
    });
    card.addEventListener('mouseleave', () => {
      artSound.stop();
      card.classList.remove('playing');
      clip.pause();
      clip.currentTime = 0;
    });
  }
  if (window.matchMedia('(hover: none)').matches) {
    artSongOff.observe(card);                             // scrolled away: stop the song
    card.addEventListener('click', e => {
      if (e.target.closest('.art-song-full')) return artSongStop(card);   // the link itself opens YouTube
      e.preventDefault();
      const wasOn = card.matches('.tapped');
      document.querySelectorAll('.art-song-img.tapped').forEach(c => { c.classList.remove('tapped'); artSongStop(c); });
      if (wasOn) return;
      card.classList.add('tapped', 'loading');
      clip.muted = false;
      clip.play().then(() => {
        if (!card.matches('.tapped')) return clip.pause();
        card.classList.remove('loading');
        card.classList.add('playing');
        card.querySelector('.art-song-play').textContent = '❚❚';
      }).catch(() => { card.classList.remove('tapped'); artSongStop(card); });
    });
    return;
  }
  card.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;   // let people open YouTube in a new tab
    artSound.stop();
    e.preventDefault();
    const overlay = document.getElementById('lb-overlay');
    overlay.classList.add('lb-yt');
    document.getElementById('lb-eye').textContent = 'Official animated video';
    document.getElementById('lb-title').textContent = card.dataset.title;
    document.getElementById('lb-media').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${card.dataset.yt}?autoplay=1&rel=0&playsinline=1" title="${card.dataset.title}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    document.getElementById('lb-tags').innerHTML = `<a href="${card.href}" target="_blank" rel="noopener">Open on YouTube →</a>`;
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  });
});
