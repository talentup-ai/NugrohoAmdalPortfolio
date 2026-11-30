/* Accessible Lazy-on-Click Document Preview Modal (Zero Initial Iframe Load) */
(function () {
  'use strict';
  if (window.__syllabusModalLoaded) return;
  window.__syllabusModalLoaded = true;

  var PREVIEW_URL = 'https://drive.google.com/file/d/1EoJEW8vu1aJrkAT1aTf7LKw8d2il33fw/preview';
  var SHARE_URL = 'https://drive.google.com/file/d/1EoJEW8vu1aJrkAT1aTf7LKw8d2il33fw/view?usp=sharing';

  var modalEl = null;
  var stageEl = null;
  var closeBtnEl = null;
  var lastFocusedEl = null;
  var prevBodyOverflow = '';

  function getLang() {
    return document.documentElement.getAttribute('data-lang') === 'en' ? 'en' : 'id';
  }

  function ensureModal() {
    if (modalEl) return modalEl;

    modalEl = document.createElement('div');
    modalEl.id = 'syllabusCatalogModal';
    modalEl.setAttribute('role', 'dialog');
    modalEl.setAttribute('aria-modal', 'true');
    modalEl.setAttribute('aria-labelledby', 'syllabusModalTitle');
    modalEl.setAttribute('aria-hidden', 'true');
    modalEl.className = 'fixed inset-0 z-[120] hidden items-center justify-center bg-slate-950/90 backdrop-blur-md p-3 sm:p-6';

    modalEl.innerHTML =
      '<div id="syllabusModalDialog" class="relative w-full max-w-5xl rounded-2xl sm:rounded-3xl bg-[#0F172A] border border-amber-400/35 shadow-2xl overflow-hidden flex flex-col">' +
        '<div class="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 bg-slate-950/90 border-b border-white/10">' +
          '<div class="min-w-0 flex items-center gap-3">' +
            '<span class="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">' +
              '<i class="fa-solid fa-file-pdf" aria-hidden="true"></i>' +
            '</span>' +
            '<div class="min-w-0">' +
              '<h3 id="syllabusModalTitle" class="font-serif text-sm sm:text-lg font-bold text-white truncate">Trainer Profile &amp; Syllabus Catalog (BNSP Level 4)</h3>' +
              '<p id="syllabusModalSubtitle" class="text-[11px] sm:text-xs text-slate-300 truncate">Nugroho Amdal, S.S., CI. • 12 Modul • 4 Pilar Pelatihan</p>' +
            '</div>' +
          '</div>' +
          '<div class="flex items-center gap-2 shrink-0">' +
            '<a id="syllabusModalExternalLink" href="' + SHARE_URL + '" target="_blank" rel="noopener noreferrer" ' +
              'data-track-event="syllabus_catalog_open" data-track-target="modal_open_pdf" ' +
              'class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-cyan-400/40 font-display font-semibold text-xs transition-colors">' +
              '<i class="fa-solid fa-arrow-up-right-from-square text-[11px] text-cyanCustom" aria-hidden="true"></i>' +
              '<span id="syllabusModalExternalText">Buka / Unduh PDF</span>' +
            '</a>' +
            '<button id="syllabusModalCloseBtn" type="button" aria-label="Tutup pratinjau dokumen" ' +
              'class="w-9 h-9 rounded-xl bg-slate-800 hover:bg-red-600 text-slate-100 hover:text-white border border-white/15 flex items-center justify-center transition-colors">' +
              '<i class="fa-solid fa-xmark text-base" aria-hidden="true"></i>' +
            '</button>' +
          '</div>' +
        '</div>' +
        '<div id="syllabusModalStage" class="p-2 sm:p-4 bg-slate-950/70"></div>' +
      '</div>';

    document.body.appendChild(modalEl);

    stageEl = modalEl.querySelector('#syllabusModalStage');
    closeBtnEl = modalEl.querySelector('#syllabusModalCloseBtn');

    modalEl.addEventListener('click', function (e) {
      if (e.target === modalEl) closeModal();
    });
    closeBtnEl.addEventListener('click', closeModal);

    return modalEl;
  }

  function updateModalCopy() {
    if (!modalEl) return;
    var isEn = getLang() === 'en';
    var sub = modalEl.querySelector('#syllabusModalSubtitle');
    var extText = modalEl.querySelector('#syllabusModalExternalText');
    if (sub) {
      sub.textContent = isEn
        ? 'Nugroho Amdal, S.S., CI. • 12 Modules • 4 Corporate Training Pillars'
        : 'Nugroho Amdal, S.S., CI. • 12 Modul • 4 Pilar Pelatihan Korporat';
    }
    if (extText) {
      extText.textContent = isEn ? 'Open / Download ↗' : 'Buka / Unduh PDF ↗';
    }
    if (closeBtnEl) {
      closeBtnEl.setAttribute('aria-label', isEn ? 'Close document preview' : 'Tutup pratinjau dokumen');
    }
  }

  function openModal(triggerEl) {
    ensureModal();
    updateModalCopy();

    lastFocusedEl = triggerEl || document.activeElement;
    prevBodyOverflow = document.body.style.overflow || '';

    // Lazy-inject iframe ONLY when modal opens (0 KB initial load)
    stageEl.innerHTML =
      '<iframe src="' + PREVIEW_URL + '" ' +
      'class="w-full h-[75vh] rounded-lg border-0 bg-slate-900" ' +
      'title="Trainer Profile and Syllabus Catalog Preview" ' +
      'allow="autoplay"></iframe>';

    modalEl.classList.remove('hidden');
    modalEl.classList.add('flex');
    modalEl.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    setTimeout(function () {
      if (closeBtnEl && typeof closeBtnEl.focus === 'function') {
        closeBtnEl.focus();
      }
    }, 30);
  }

  function closeModal() {
    if (!modalEl || modalEl.classList.contains('hidden')) return;

    modalEl.classList.add('hidden');
    modalEl.classList.remove('flex');
    modalEl.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = prevBodyOverflow;

    // Unmount iframe when closed so no background frame remains active
    if (stageEl) stageEl.innerHTML = '';

    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
    lastFocusedEl = null;
  }

  function handleKeyDown(e) {
    if (!modalEl || modalEl.classList.contains('hidden')) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
      return;
    }
    if (e.key === 'Tab') {
      var focusables = Array.from(modalEl.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'));
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  document.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('[data-syllabus-preview]') : null;
    if (!btn) return;
    e.preventDefault();
    openModal(btn);
  });

  document.addEventListener('keydown', handleKeyDown);

  window.openSyllabusCatalogModal = openModal;
  window.closeSyllabusCatalogModal = closeModal;
})();
