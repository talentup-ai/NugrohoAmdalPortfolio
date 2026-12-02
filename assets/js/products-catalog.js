/* Expandable Catalog Accordion, Audience Filter, Deep-Link & Deferred Media Hydration */
(function () {
  'use strict';
  if (window.__productsCatalogLoaded) return;
  window.__productsCatalogLoaded = true;

  function boot() {
    var items = Array.from(document.querySelectorAll('[data-catalog-item]'));
    var filterBtns = Array.from(document.querySelectorAll('[data-catalog-filter]'));
    var groups = Array.from(document.querySelectorAll('[data-catalog-group]'));
    if (!items.length) return;

    function closeItem(item) {
      if (!item || item.dataset.open !== 'true') return;
      var trigger = item.querySelector('[data-catalog-trigger]');
      var panel = item.querySelector('[data-catalog-panel]');
      var chevron = item.querySelector('[data-catalog-chevron]');
      item.dataset.open = 'false';
      item.classList.remove('ring-1', 'ring-cyan-400/50', 'bg-slate-900/95');
      if (trigger) trigger.setAttribute('aria-expanded', 'false');
      if (panel) {
        panel.classList.add('hidden');
        if (typeof window.resetYouTubeMedia === 'function') {
          window.resetYouTubeMedia(panel);
        }
      }
      if (chevron) chevron.classList.remove('rotate-180');
      updateTriggerPill(item, false);
    }

    function openItem(item, opts) {
      if (!item) return;
      // Single-open: close any other currently open item
      items.forEach(function (other) {
        if (other !== item && other.dataset.open === 'true') {
          closeItem(other);
        }
      });

      var trigger = item.querySelector('[data-catalog-trigger]');
      var panel = item.querySelector('[data-catalog-panel]');
      var chevron = item.querySelector('[data-catalog-chevron]');

      item.dataset.open = 'true';
      item.classList.add('ring-1', 'ring-cyan-400/50', 'bg-slate-900/95');
      if (trigger) trigger.setAttribute('aria-expanded', 'true');
      if (panel) {
        panel.classList.remove('hidden');
        if (typeof window.hydrateYouTubeMedia === 'function') {
          window.hydrateYouTubeMedia(panel);
        }
      }
      if (chevron) chevron.classList.add('rotate-180');
      updateTriggerPill(item, true);

      if (typeof window.trackPortfolioEvent === 'function' && !(opts && opts.silent)) {
        window.trackPortfolioEvent('catalog_item_expand', { itemId: item.id || 'unknown' });
      }

      if (opts && opts.scroll) {
        setTimeout(function () {
          item.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      }
    }

    function updateTriggerPill(item, isOpen) {
      var openLabel = item.querySelector('[data-label-open]');
      var closeLabel = item.querySelector('[data-label-close]');
      if (openLabel) openLabel.classList.toggle('hidden', isOpen);
      if (closeLabel) closeLabel.classList.toggle('hidden', !isOpen);
    }

    items.forEach(function (item) {
      var trigger = item.querySelector('[data-catalog-trigger]');
      if (!trigger) return;
      trigger.addEventListener('click', function () {
        if (item.dataset.open === 'true') {
          closeItem(item);
        } else {
          openItem(item);
        }
      });
    });

    function applyFilter(filterKey) {
      filterBtns.forEach(function (btn) {
        var active = btn.getAttribute('data-catalog-filter') === filterKey;
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        btn.classList.toggle('bg-royal', active);
        btn.classList.toggle('text-white', active);
        btn.classList.toggle('border-blue-400/60', active);
        btn.classList.toggle('shadow-lg', active);
        btn.classList.toggle('shadow-blue-600/25', active);
        btn.classList.toggle('bg-slate-800/90', !active);
        btn.classList.toggle('text-slate-300', !active);
        btn.classList.toggle('border-white/10', !active);
      });

      items.forEach(function (item) {
        var audience = (item.getAttribute('data-audience') || 'all').split(/\s+/);
        var visible = filterKey === 'all' || audience.indexOf(filterKey) !== -1;
        item.classList.toggle('hidden', !visible);
        if (!visible && item.dataset.open === 'true') {
          closeItem(item);
        }
      });

      groups.forEach(function (group) {
        var visibleInGroup = group.querySelectorAll('[data-catalog-item]:not(.hidden)').length;
        group.classList.toggle('hidden', visibleInGroup === 0);
      });
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-catalog-filter') || 'all';
        applyFilter(key);
        if (typeof window.trackPortfolioEvent === 'function') {
          window.trackPortfolioEvent('catalog_filter_select', { filter: key });
        }
      });
    });

    function handleHash(scrollToTarget) {
      var hash = (window.location.hash || '').replace(/^#/, '').trim();
      if (!hash) return;
      var target = document.getElementById(hash);
      if (!target) return;

      var catalogItem = target.hasAttribute('data-catalog-item')
        ? target
        : target.closest('[data-catalog-item]');

      if (catalogItem) {
        if (catalogItem.classList.contains('hidden')) {
          applyFilter('all');
        }
        openItem(catalogItem, { scroll: scrollToTarget !== false, silent: true });
      }
    }

    window.addEventListener('hashchange', function () {
      handleHash(true);
    });

    // Initial deep-link check
    handleHash(true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
