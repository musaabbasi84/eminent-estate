/* ══════════════════════════════════════════════════════════
   EMINENT ESTATE — SAFFRON CITY  |  script.js
   Every button wired, every interaction alive
══════════════════════════════════════════════════════════ */
'use strict';

/* ── helpers ─────────────────────────────────────────────── */
const q  = (s,c=document) => c.querySelector(s);
const qa = (s,c=document) => [...c.querySelectorAll(s)];
const HDR_H = () => parseInt(getComputedStyle(document.documentElement).getPropertyValue('--hh')) || 70;

function goto(id) {
  const el = document.getElementById(id);
  if (!el) return;
  window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - HDR_H() - 8, behavior:'smooth' });
}

function toast(msg, dur=3200) {
  const t = q('#toast'), tm = q('#tm');
  if (!t||!tm) return;
  tm.textContent = msg;
  t.classList.add('on');
  clearTimeout(t._t);
  t._t = setTimeout(()=>t.classList.remove('on'), dur);
}

/* ── PRELOADER ───────────────────────────────────────────── */
window.addEventListener('load', () => {
  setTimeout(() => q('#preloader')?.classList.add('out'), 800);
});

/* ── YEAR ────────────────────────────────────────────────── */
const yr = q('#yr');
if (yr) yr.textContent = new Date().getFullYear();

/* ── HEADER SCROLL ───────────────────────────────────────── */
const hdr = q('#hdr');
let lastY = 0;
window.addEventListener('scroll', () => {
  const y = scrollY;
  hdr?.classList.toggle('stuck', y > 50);
  lastY = y;
}, { passive:true });

/* ── NAV ACTIVE HIGHLIGHT ────────────────────────────────── */
const secs = qa('section[id]');
const nls  = qa('.nl');
const io = new IntersectionObserver(es => {
  es.forEach(e => {
    if (e.isIntersecting) {
      nls.forEach(n => { n.classList.toggle('act', n.getAttribute('href')==='#'+e.target.id); });
    }
  });
}, { threshold:.35 });
secs.forEach(s => io.observe(s));

/* ── MOBILE DRAWER ───────────────────────────────────────── */
const burger   = q('#burger');
const mdrawer  = q('#mdrawer');
const moverlay = q('#moverlay');

function openDr()  { mdrawer?.classList.add('on'); moverlay?.classList.add('on'); burger?.classList.add('on'); document.body.style.overflow='hidden'; }
function closeDr() { mdrawer?.classList.remove('on'); moverlay?.classList.remove('on'); burger?.classList.remove('on'); document.body.style.overflow=''; }

burger?.addEventListener('click', () => mdrawer?.classList.contains('on') ? closeDr() : openDr());
moverlay?.addEventListener('click', closeDr);

// drawer items
qa('[data-dc]').forEach(el => {
  el.addEventListener('click', () => {
    closeDr();
    const to = el.dataset.to;
    if (to) setTimeout(()=>goto(to), 320);
  });
});

/* ── ALL data-to buttons ─────────────────────────────────── */
qa('[data-to]').forEach(btn => {
  btn.addEventListener('click', () => goto(btn.dataset.to));
});

/* ── HEADER BOOK ─────────────────────────────────────────── */
q('#hdr-book')?.addEventListener('click', () => goto('contact'));
q('#fab-bk')?.addEventListener('click',   () => goto('contact'));

/* ── SMOOTH NAV LINKS ────────────────────────────────────── */
qa('.nl, .ft-links a, .mdrawer a').forEach(a => {
  a.addEventListener('click', e => {
    const h = a.getAttribute('href');
    if (h?.startsWith('#')) { e.preventDefault(); closeDr(); setTimeout(()=>goto(h.slice(1)),80); }
  });
});

/* ── REVEAL OBSERVER ─────────────────────────────────────── */
const rvo = new IntersectionObserver((es,obs) => {
  es.forEach((e,i) => {
    if (e.isIntersecting) {
      setTimeout(()=>e.target.classList.add('in'), i*60);
      obs.unobserve(e.target);
    }
  });
}, { threshold:.1, rootMargin:'0px 0px -36px 0px' });
qa('.rv').forEach(el => rvo.observe(el));

/* ── HERO VIDEO CAROUSEL ─────────────────────────────────── */
const hvs   = qa('.hv');
const rdots = qa('.rdot');
let curHV = 0, hvTimer;

function showHV(idx) {
  hvs.forEach((v,i) => {
    v.classList.toggle('active', i===idx);
    if (i===idx) { v.play().catch(()=>{}); }
    else { v.pause(); }
  });
  rdots.forEach((d,i) => d.classList.toggle('active', i===idx));
  curHV = idx;
}

function nextHV() { showHV((curHV+1)%hvs.length); }

function startHVTimer() { hvTimer = setInterval(nextHV, 6000); }
function stopHVTimer()  { clearInterval(hvTimer); }

rdots.forEach(d => {
  d.addEventListener('click', () => {
    stopHVTimer();
    showHV(+d.dataset.idx);
    startHVTimer();
  });
});

// Init
if (hvs.length) { showHV(0); startHVTimer(); }

/* ── GALLERY: thumbnail → featured ──────────────────────── */
const featVid  = q('#feat-vid');
const gfPlay   = q('#gf-play');
const gfTitle  = q('.gf-title');
const gfSub    = q('.gf-sub');
const gsItems  = qa('.gs-item');

function updateFeatured(item) {
  const src   = item.dataset.src;
  const type  = item.dataset.type;
  const title = item.dataset.title;

  gsItems.forEach(g => g.classList.remove('active'));
  item.classList.add('active');

  if (gfTitle) gfTitle.textContent = title;

  const feat = q('.gal-feature');
  if (!feat) return;

  // clear previous
  feat.querySelectorAll('img.feat-img').forEach(i=>i.remove());
  if (featVid) { featVid.pause(); featVid.style.display='block'; }
  gfPlay?.classList.remove('playing');

  if (type === 'video') {
    if (featVid) {
      featVid.src = src;
      featVid.load();
      featVid.style.display = 'block';
    }
  } else {
    // image
    if (featVid) featVid.style.display = 'none';
    const img = document.createElement('img');
    img.src = src;
    img.className = 'feat-img';
    img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;position:absolute;inset:0;';
    feat.insertBefore(img, feat.firstChild);
  }
}

// Play button
gfPlay?.addEventListener('click', () => {
  if (!featVid || featVid.style.display==='none') return;
  if (featVid.paused) {
    featVid.play().catch(()=>{});
    gfPlay.classList.add('playing');
  } else {
    featVid.pause();
    gfPlay.classList.remove('playing');
  }
});

// Pause removes overlay
featVid?.addEventListener('pause',  () => gfPlay?.classList.remove('playing'));
featVid?.addEventListener('ended',  () => gfPlay?.classList.remove('playing'));
featVid?.addEventListener('play',   () => gfPlay?.classList.add('playing'));

// Thumbnails
gsItems.forEach(item => {
  item.addEventListener('click', () => updateFeatured(item));
});

/* ── PAYMENT PLAN TABS ───────────────────────────────────── */
qa('.ptab').forEach(tab => {
  tab.addEventListener('click', () => {
    const p = tab.dataset.p;
    qa('.ptab').forEach(t=>t.classList.remove('active'));
    qa('.ppanel').forEach(p=>p.classList.remove('active'));
    tab.classList.add('active');
    q(`#pp-${p}`)?.classList.add('active');
  });
});

/* ── PLAN FLYER LIGHTBOX ─────────────────────────────────── */
const lbox = q('#lbox');
const lbk  = q('#lbk');
const lbc  = q('#lbc');
const lbImg = q('#lb-img');
const flyerBtn = q('#pp-flyer-btn');

function openLB(src) {
  if (lbImg && src) lbImg.src = src;
  lbox?.classList.add('on');
  document.body.style.overflow = 'hidden';
}
function closeLB() {
  lbox?.classList.remove('on');
  document.body.style.overflow = '';
}

flyerBtn?.addEventListener('click', () => openLB('1.jpg'));
lbk?.addEventListener('click', closeLB);
lbc?.addEventListener('click', closeLB);

/* ── FAQ ─────────────────────────────────────────────────── */
qa('.fi').forEach(fi => {
  fi.querySelector('.fq')?.addEventListener('click', () => {
    const open = fi.classList.contains('open');
    qa('.fi').forEach(f => f.classList.remove('open'));
    if (!open) fi.classList.add('open');
  });
});

/* ── CALCULATOR ──────────────────────────────────────────── */
const plans = {
  '5m':  { name:'5 Marla',  total:4000000,  bk:400000,  al:400000,  mo:40000,   bi:200000,  de:800000  },
  '10m': { name:'10 Marla', total:7500000,  bk:750000,  al:750000,  mo:75000,   bi:375000,  de:1500000 },
  '1k':  { name:'1 Kanal',  total:14000000, bk:1400000, al:1400000, mo:140000,  bi:700000,  de:2800000 },
};
const pkr = n => n===0 ? '—' : 'PKR '+n.toLocaleString('en-PK');

function calc() {
  const key = q('#c-plot')?.value || '5m';
  const ex  = Number(q('#c-extra')?.value || 0);
  const p   = plans[key];
  if (!p) return;
  const set = (id,v) => { const e=q('#'+id); if(e) e.textContent=v; };
  set('cr-sz',  p.name);
  set('cr-bk',  pkr(p.bk));
  set('cr-al',  pkr(p.al));
  set('cr-mo',  `PKR ${p.mo.toLocaleString('en-PK')} × 30`);
  set('cr-bi',  `PKR ${p.bi.toLocaleString('en-PK')} × 6`);
  set('cr-de',  pkr(p.de));
  set('cr-ex',  ex>0 ? pkr(ex) : '—');
  set('cr-tot', pkr(p.total+ex));
  // flash border
  const r = q('#calc-r');
  if (r) { r.style.borderColor='var(--gb)'; setTimeout(()=>r.style.borderColor='',700); }
}

q('#c-plot')?.addEventListener('change', calc);
q('#c-extra')?.addEventListener('input',  calc);
q('#c-run')?.addEventListener('click', () => { calc(); toast('Breakdown updated!'); });
calc(); // init

/* ── CALLBACK MODAL ──────────────────────────────────────── */
const cbmod = q('#cbmod');
const mbk   = q('#mbk');
const mclose = q('#mclose');

function openCB()  { cbmod?.classList.add('on'); document.body.style.overflow='hidden'; }
function closeCB() { cbmod?.classList.remove('on'); document.body.style.overflow=''; }

q('#fab-cb')?.addEventListener('click', openCB);
mclose?.addEventListener('click', closeCB);
mbk?.addEventListener('click', closeCB);

q('#cbform')?.addEventListener('submit', function(e) {
  e.preventDefault();
  const n = q('#cb-name')?.value.trim();
  const p = q('#cb-ph')?.value.trim();
  const t = q('#cb-tm')?.value.trim();
  if (!n||!p) { toast('Please fill in name and phone number.'); return; }
  const body = `Name: ${n}\nPhone/WhatsApp: ${p}\nPreferred time: ${t||'Not specified'}`;
  window.location.href = 'mailto:info@saffroncity.pk?subject='+encodeURIComponent(`Call back request from ${n}`)+'&body='+encodeURIComponent(body);
  this.reset();
  closeCB();
  toast('Callback request sent! We will call you shortly.');
});

/* ── CONTACT FORM ────────────────────────────────────────── */
function clearErr(field, errId) {
  field.style.borderColor = '';
  const e = q('#'+errId);
  if (e) e.textContent = '';
}
function setErr(field, errId, msg) {
  field.style.borderColor = 'var(--red)';
  const e = q('#'+errId);
  if (e) e.textContent = msg;
}

const cfName  = q('#cf-name');
const cfPhone = q('#cf-phone');
cfName?.addEventListener('input',  () => clearErr(cfName,  'e-name'));
cfPhone?.addEventListener('input', () => clearErr(cfPhone, 'e-phone'));

q('#ct-form')?.addEventListener('submit', function(e) {
  e.preventDefault();
  let ok = true;
  const n = cfName?.value.trim();
  const p = cfPhone?.value.trim();

  if (!n) { setErr(cfName,'e-name','Full name is required.'); ok=false; }
  if (!p) { setErr(cfPhone,'e-phone','Phone number is required.'); ok=false; }
  else if (!/^[0-9+\-\s]{7,}$/.test(p)) { setErr(cfPhone,'e-phone','Enter a valid phone number.'); ok=false; }
  if (!ok) return;

  const plot = q('#cf-plot')?.value || 'Not specified';
  const msg  = q('#cf-msg')?.value.trim() || 'No message.';
  const body = `Name: ${n}\nPhone/WhatsApp: ${p}\nPlot size: ${plot}\n\nMessage:\n${msg}`;
  window.location.href = 'mailto:info@saffroncity.pk?subject='+encodeURIComponent(`Plot enquiry from ${n}`)+'&body='+encodeURIComponent(body);
  this.reset();
  toast('Enquiry sent! Our team will be in touch soon.');
});

/* ── ESC key ─────────────────────────────────────────────── */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeLB(); closeCB(); closeDr(); }
});

/* ── TOUCH SWIPE close drawer ────────────────────────────── */
let tx0 = 0;
document.addEventListener('touchstart', e => { tx0 = e.changedTouches[0].screenX; }, { passive:true });
document.addEventListener('touchend',   e => {
  if (e.changedTouches[0].screenX - tx0 > 60 && mdrawer?.classList.contains('on')) closeDr();
}, { passive:true });

console.log('%cEminent Estate · Saffron City', 'color:#c8a34a;font-size:1rem;font-weight:700');
const gvid = document.getElementById('feat-vid');

document.getElementById('g-play')?.addEventListener('click', () => {
  gvid.play();
});

document.getElementById('g-pause')?.addEventListener('click', () => {
  gvid.pause();
});

document.getElementById('g-stop')?.addEventListener('click', () => {
  gvid.pause();
  gvid.currentTime = 0;
});

document.getElementById('g-mute')?.addEventListener('click', () => {
  gvid.muted = !gvid.muted;
});

document.getElementById('g-full')?.addEventListener('click', () => {
  if (gvid.requestFullscreen) gvid.requestFullscreen();
  else if (gvid.webkitRequestFullscreen) gvid.webkitRequestFullscreen();
});
const video = document.getElementById("feat-vid");
const toggleBtn = document.getElementById("g-toggle");
const fullBtn = document.getElementById("g-full");
const icon = toggleBtn.querySelector("i");

// PLAY / PAUSE TOGGLE
toggleBtn.addEventListener("click", () => {
  if (video.paused) {
    video.play();
    icon.classList.remove("fa-play");
    icon.classList.add("fa-pause");
  } else {
    video.pause();
    icon.classList.remove("fa-pause");
    icon.classList.add("fa-play");
  }
});

// FULLSCREEN
fullBtn.addEventListener("click", () => {
  if (video.requestFullscreen) {
    video.requestFullscreen();
  } else if (video.webkitRequestFullscreen) {
    video.webkitRequestFullscreen();
  }
});

// AUTO RESET ICON WHEN VIDEO ENDS
video.addEventListener("ended", () => {
  icon.classList.remove("fa-pause");
  icon.classList.add("fa-play");
});
const waFab = document.getElementById("waFab");
const waDrop = document.getElementById("waDrop");

waFab.addEventListener("click", function () {
  waDrop.style.display =
    waDrop.style.display === "flex" ? "none" : "flex";
});
const waBtn = document.getElementById("waBtn");
const waMenu = document.getElementById("waMenu");

waBtn.addEventListener("click", () => {
  waMenu.style.display =
    waMenu.style.display === "flex" ? "none" : "flex";
});