/* Sinan Usta — site script (vanilla JS, no libraries) */
(function () {
  'use strict';

  function init() {
    var doc = document;
    var body = doc.body;
    var root = doc.documentElement;
    var HEADER_OFFSET = 72;
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- no-js -> js ---------- */
    if (body) {
      body.classList.remove('no-js');
      body.classList.add('js');
    }

    var header = doc.querySelector('.site-header');
    var nav = doc.getElementById('mainNav');
    var navToggle = doc.getElementById('navToggle');
    var backToTop = doc.getElementById('backToTop');

    /* ---------- header scrolled + back-to-top visibility ---------- */
    var ticking = false;
    function onScroll() {
      var y = window.pageYOffset || root.scrollTop || 0;
      if (header) header.classList.toggle('is-scrolled', y > 20);
      if (backToTop) backToTop.classList.toggle('is-visible', y > 600);
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(onScroll);
      }
    }, { passive: true });
    onScroll();

    /* ---------- mobile nav ---------- */
    function setNav(open) {
      if (!navToggle || !body) return;
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      body.classList.toggle('nav-open', open);
    }
    function isNavOpen() {
      return !!body && body.classList.contains('nav-open');
    }
    if (navToggle) {
      navToggle.addEventListener('click', function (e) {
        e.stopPropagation();
        setNav(!isNavOpen());
      });
    }
    if (nav) {
      nav.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('a')) setNav(false);
      });
    }
    doc.addEventListener('click', function (e) {
      if (!isNavOpen()) return;
      if (nav && nav.contains(e.target)) return;
      if (navToggle && navToggle.contains(e.target)) return;
      setNav(false);
    });

    /* ---------- smooth scroll with header offset ---------- */
    function scrollToTarget(target) {
      var top = target.getBoundingClientRect().top + (window.pageYOffset || 0) - HEADER_OFFSET;
      window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? 'auto' : 'smooth' });
    }
    doc.addEventListener('click', function (e) {
      var link = e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!link) return;
      var hash = link.getAttribute('href');
      if (!hash || hash === '#') return;
      var target;
      try { target = doc.querySelector(hash); } catch (err) { target = null; }
      if (!target) return;
      e.preventDefault();
      if (hash === '#top' || hash === '#anasayfa') {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      } else {
        scrollToTarget(target);
      }
      if (history.pushState) history.pushState(null, '', hash);
    });

    /* ---------- back to top ---------- */
    if (backToTop) {
      backToTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      });
    }

    var hasIO = 'IntersectionObserver' in window;

    /* ---------- active nav link ---------- */
    var navLinks = Array.prototype.slice.call(doc.querySelectorAll('.nav-link[href^="#"]'));
    if (navLinks.length && hasIO) {
      var linkMap = {};
      var sections = [];
      navLinks.forEach(function (a) {
        var id = a.getAttribute('href').slice(1);
        var sec = id ? doc.getElementById(id) : null;
        if (sec) {
          linkMap[id] = a;
          sections.push(sec);
        }
      });
      var setActive = function (id) {
        navLinks.forEach(function (a) {
          var on = a.getAttribute('href') === '#' + id;
          a.classList.toggle('is-active', on);
          if (on) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      };
      var navObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && linkMap[entry.target.id]) setActive(entry.target.id);
        });
      }, { rootMargin: '-' + HEADER_OFFSET + 'px 0px -55% 0px', threshold: 0 });
      sections.forEach(function (s) { navObserver.observe(s); });
    }

    /* ---------- reveal on scroll ---------- */
    var reveals = doc.querySelectorAll('.reveal');
    if (reveals.length) {
      if (!hasIO || reduceMotion) {
        Array.prototype.forEach.call(reveals, function (el) { el.classList.add('is-visible'); });
      } else {
        var revealObserver = new IntersectionObserver(function (entries, obs) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          });
        }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
        Array.prototype.forEach.call(reveals, function (el) { revealObserver.observe(el); });
      }
    }

    /* ---------- stat count-up ---------- */
    var statNums = doc.querySelectorAll('.stat-num[data-count]');
    function formatNum(n) {
      return Number(n).toLocaleString('tr-TR');
    }
    function countUp(el) {
      var end = parseInt(el.getAttribute('data-count'), 10);
      if (isNaN(end)) return;
      if (reduceMotion) { el.textContent = formatNum(end); return; }
      var duration = 1600;
      var start = null;
      function step(ts) {
        if (start === null) start = ts;
        var p = Math.min((ts - start) / duration, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = formatNum(Math.round(end * eased));
        if (p < 1) window.requestAnimationFrame(step);
      }
      window.requestAnimationFrame(step);
    }
    if (statNums.length) {
      if (!hasIO) {
        Array.prototype.forEach.call(statNums, function (el) {
          var v = parseInt(el.getAttribute('data-count'), 10);
          if (!isNaN(v)) el.textContent = formatNum(v);
        });
      } else {
        if (!reduceMotion) {
          Array.prototype.forEach.call(statNums, function (el) { el.textContent = '0'; });
        }
        var statObserver = new IntersectionObserver(function (entries, obs) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              countUp(entry.target);
              obs.unobserve(entry.target);
            }
          });
        }, { threshold: 0.4 });
        Array.prototype.forEach.call(statNums, function (el) { statObserver.observe(el); });
      }
    }

    /* ---------- tabs ---------- */
    Array.prototype.forEach.call(doc.querySelectorAll('.tabs'), function (tabs) {
      var btns = Array.prototype.slice.call(tabs.querySelectorAll('.tab-btn[data-tab]'));
      var panels = Array.prototype.slice.call(tabs.querySelectorAll('.tab-panel[data-panel]'));
      if (!btns.length) return;
      var list = tabs.querySelector('.tab-buttons');
      if (list && !list.hasAttribute('role')) list.setAttribute('role', 'tablist');

      function activate(btn, focus) {
        var name = btn.getAttribute('data-tab');
        btns.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-selected', on ? 'true' : 'false');
          b.setAttribute('tabindex', on ? '0' : '-1');
        });
        panels.forEach(function (p) {
          var on = p.getAttribute('data-panel') === name;
          p.classList.toggle('is-active', on);
          if (on) p.removeAttribute('hidden');
          else p.setAttribute('hidden', '');
        });
        if (focus) btn.focus();
      }

      btns.forEach(function (b, i) {
        if (!b.hasAttribute('role')) b.setAttribute('role', 'tab');
        b.addEventListener('click', function () { activate(b, false); });
        b.addEventListener('keydown', function (e) {
          var idx = null;
          switch (e.key) {
            case 'ArrowRight': case 'ArrowDown': idx = (i + 1) % btns.length; break;
            case 'ArrowLeft': case 'ArrowUp': idx = (i - 1 + btns.length) % btns.length; break;
            case 'Home': idx = 0; break;
            case 'End': idx = btns.length - 1; break;
            default: return;
          }
          e.preventDefault();
          activate(btns[idx], true);
        });
      });

      var initial = btns.filter(function (b) { return b.classList.contains('is-active'); })[0] || btns[0];
      activate(initial, false);
    });

    /* ---------- gallery filter ---------- */
    var filterBtns = Array.prototype.slice.call(doc.querySelectorAll('.filter-btn[data-filter]'));
    var galleryItems = Array.prototype.slice.call(doc.querySelectorAll('.gallery-item'));
    filterBtns.forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.classList.contains('is-active') ? 'true' : 'false');
      btn.addEventListener('click', function () {
        var f = btn.getAttribute('data-filter');
        filterBtns.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        galleryItems.forEach(function (item) {
          var show = f === 'all' || item.getAttribute('data-category') === f;
          item.classList.toggle('is-hidden', !show);
          item.setAttribute('aria-hidden', show ? 'false' : 'true');
          if (show) item.setAttribute('tabindex', '0');
          else item.setAttribute('tabindex', '-1');
        });
      });
    });

    /* ---------- lightbox ---------- */
    var lightbox = doc.getElementById('lightbox');
    var lbContent = lightbox ? lightbox.querySelector('.lightbox-content') : null;
    var lbClose = lightbox ? lightbox.querySelector('.lightbox-close') : null;
    var lastFocus = null;

    function openLightbox(item) {
      if (!lightbox || !lbContent) return;
      lastFocus = item;
      lbContent.innerHTML = '';
      var thumb = item.querySelector('.gallery-thumb');
      var cap = item.querySelector('figcaption');
      if (thumb) {
        var t = thumb.cloneNode(true);
        t.removeAttribute('id');
        lbContent.appendChild(t);
      }
      if (cap) {
        var c = doc.createElement('p');
        c.className = 'lightbox-caption';
        c.textContent = cap.textContent;
        lbContent.appendChild(c);
      }
      if (!lightbox.hasAttribute('role')) lightbox.setAttribute('role', 'dialog');
      lightbox.setAttribute('aria-modal', 'true');
      if (cap) lightbox.setAttribute('aria-label', cap.textContent.trim());
      lightbox.removeAttribute('hidden');
      lightbox.classList.add('is-open');
      if (body) body.classList.add('lightbox-open');
      if (lbClose) lbClose.focus();
    }
    function closeLightbox() {
      if (!lightbox || lightbox.hasAttribute('hidden')) return;
      lightbox.setAttribute('hidden', '');
      lightbox.classList.remove('is-open');
      if (body) body.classList.remove('lightbox-open');
      if (lbContent) lbContent.innerHTML = '';
      if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
      lastFocus = null;
    }
    if (lightbox) {
      galleryItems.forEach(function (item) {
        if (!item.hasAttribute('tabindex')) item.setAttribute('tabindex', '0');
        if (!item.hasAttribute('role')) item.setAttribute('role', 'button');
        item.addEventListener('click', function () { openLightbox(item); });
        item.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openLightbox(item);
          }
        });
      });
      if (lbClose) lbClose.addEventListener('click', closeLightbox);
      lightbox.addEventListener('click', function (e) {
        if (e.target === lightbox) closeLightbox();
      });
      lightbox.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab') return;
        var focusables = lightbox.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])');
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
      });
    }

    /* ---------- Escape: lightbox first, then nav ---------- */
    doc.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' && e.key !== 'Esc') return;
      if (lightbox && !lightbox.hasAttribute('hidden')) {
        closeLightbox();
        return;
      }
      if (isNavOpen()) {
        setNav(false);
        if (navToggle) navToggle.focus();
      }
    });

    /* ---------- FAQ: one open at a time ---------- */
    var faqItems = Array.prototype.slice.call(doc.querySelectorAll('.faq details.faq-item, details.faq-item'));
    faqItems.forEach(function (d) {
      d.addEventListener('toggle', function () {
        if (!d.open) return;
        faqItems.forEach(function (o) {
          if (o !== d && o.open) o.open = false;
        });
      });
    });

    /* ---------- contact form ---------- */
    var form = doc.getElementById('contactForm');
    var statusEl = doc.getElementById('formStatus');
    function getWaNumber() {
      var a = doc.querySelector('a[href^="https://wa.me/"]');
      if (!a) return '905323533179';
      var m = a.getAttribute('href').replace('https://wa.me/', '').split(/[?#/]/)[0];
      return m || '905323533179';
    }
    function rowOf(field) {
      return field ? field.closest('.form-row') : null;
    }
    function setError(field, msg) {
      var row = rowOf(field);
      if (!row) return;
      var small = row.querySelector('small.form-error');
      if (msg) {
        row.classList.add('has-error');
        field.setAttribute('aria-invalid', 'true');
        if (small) {
          small.textContent = msg;
          if (!small.id && field.id) small.id = field.id + '-error';
          if (small.id) field.setAttribute('aria-describedby', small.id);
        }
      } else {
        row.classList.remove('has-error');
        field.removeAttribute('aria-invalid');
        if (small) small.textContent = '';
      }
    }
    function validateName(f) {
      if (!f) return true;
      var v = f.value.trim();
      if (!v) { setError(f, 'Lütfen adınızı yazın.'); return false; }
      if (v.length < 2) { setError(f, 'Ad en az 2 karakter olmalıdır.'); return false; }
      setError(f, ''); return true;
    }
    function validatePhone(f) {
      if (!f) return true;
      var v = f.value.trim();
      var digits = v.replace(/\D/g, '');
      if (!v) { setError(f, 'Lütfen telefon numaranızı yazın.'); return false; }
      if (digits.length < 10) { setError(f, 'Geçerli bir telefon numarası girin (en az 10 rakam).'); return false; }
      setError(f, ''); return true;
    }

    if (form) {
      var nameF = form.querySelector('#name');
      var phoneF = form.querySelector('#phone');
      var serviceF = form.querySelector('#service');
      var msgF = form.querySelector('#message');

      if (nameF) {
        nameF.addEventListener('blur', function () { if (nameF.value) validateName(nameF); });
        nameF.addEventListener('input', function () { if (rowOf(nameF) && rowOf(nameF).classList.contains('has-error')) validateName(nameF); });
      }
      if (phoneF) {
        phoneF.addEventListener('blur', function () { if (phoneF.value) validatePhone(phoneF); });
        phoneF.addEventListener('input', function () { if (rowOf(phoneF) && rowOf(phoneF).classList.contains('has-error')) validatePhone(phoneF); });
      }

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var okName = validateName(nameF);
        var okPhone = validatePhone(phoneF);
        if (statusEl) statusEl.classList.remove('is-success', 'is-error');
        if (!okName || !okPhone) {
          if (statusEl) {
            statusEl.textContent = 'Lütfen işaretli alanları kontrol edin.';
            statusEl.classList.add('is-error');
          }
          var firstBad = !okName ? nameF : phoneF;
          if (firstBad) firstBad.focus();
          return;
        }

        var ad = nameF ? nameF.value.trim() : '';
        var tel = phoneF ? phoneF.value.trim() : '';
        var hizmet = '-';
        if (serviceF) {
          var opt = serviceF.options && serviceF.selectedIndex >= 0 ? serviceF.options[serviceF.selectedIndex] : null;
          hizmet = (serviceF.value && opt ? opt.text.trim() : serviceF.value.trim()) || '-';
        }
        var mesaj = (msgF ? msgF.value.trim() : '') || '-';

        var text = 'Merhaba, ben ' + ad + '. Telefon: ' + tel + '. Hizmet: ' + hizmet + '. Mesaj: ' + mesaj;
        var url = 'https://wa.me/' + getWaNumber() + '?text=' + encodeURIComponent(text);

        var win = window.open(url, '_blank');
        if (win) { try { win.opener = null; } catch (err) { /* ignore */ } }
        else window.location.href = url;

        if (statusEl) {
          statusEl.textContent = 'Teşekkürler! Mesajınız WhatsApp üzerinden gönderilmek üzere hazırlandı.';
          statusEl.classList.add('is-success');
        }
        form.reset();
        [nameF, phoneF].forEach(function (f) { if (f) setError(f, ''); });
      });
    }

    /* ---------- year ---------- */
    var yearEl = doc.getElementById('year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* Shop photo carousel arrows */
(function () {
  var track = document.getElementById('shopPhotos');
  if (!track) return;
  document.querySelectorAll('.shop-nav-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = track.querySelector('.shop-photo');
      var step = item ? item.getBoundingClientRect().width + 12 : track.clientWidth * 0.8;
      track.scrollBy({ left: step * Number(btn.dataset.dir), behavior: 'smooth' });
    });
  });
})();
