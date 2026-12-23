(function () {
  'use strict';

  // ---- Theme toggle ----
  var root = document.documentElement;
  var themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try {
        localStorage.setItem('theme', next);
      } catch (e) {}
    });
  }

  // ---- Mobile navigation toggle ----
  var menuBtn = document.getElementById('mobile-menu-toggle');
  var navLinks = document.getElementById('site-nav-links');
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', function () {
      var isOpen = navLinks.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
    document.addEventListener('click', function (e) {
      if (!menuBtn.contains(e.target) && !navLinks.contains(e.target)) {
        navLinks.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // ---- Research page publication filter ----
  var pubButtons = document.querySelectorAll('[data-pub-filter]');
  var pubCards = document.querySelectorAll('[data-pub-type]');
  if (pubButtons.length && pubCards.length) {
    pubButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.getAttribute('data-pub-filter');
        pubButtons.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('btn-primary', active);
          b.classList.toggle('pill', !active);
        });
        pubCards.forEach(function (card) {
          var show = filter === 'all' || card.getAttribute('data-pub-type') === filter;
          card.classList.toggle('hidden', !show);
        });
      });
    });
  }

  // ---- Archive page tag filter ----
  var tagButtons = document.querySelectorAll('[data-archive-tag]');
  var archiveRows = document.querySelectorAll('.archive-row');
  var archiveYears = document.querySelectorAll('.archive-year');
  if (tagButtons.length && archiveRows.length) {
    tagButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var selected = btn.getAttribute('data-archive-tag');
        tagButtons.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('btn-primary', active);
          b.classList.toggle('pill', !active);
        });
        archiveRows.forEach(function (row) {
          var tags = (row.getAttribute('data-tags') || '').split(',');
          var show = !selected || tags.indexOf(selected) !== -1;
          row.classList.toggle('hidden', !show);
        });
        archiveYears.forEach(function (section) {
          var hasVisible = section.querySelectorAll('.archive-row:not(.hidden)').length > 0;
          section.classList.toggle('hidden', !hasVisible);
        });
      });
    });
  }

  // ---- Spotlight Search modal (posts + publications) ----
  var searchBtn = document.getElementById('search-toggle');
  var searchBackdrop = document.getElementById('search-backdrop');
  var searchClose = document.getElementById('search-close');
  var searchInput = document.getElementById('search-input');
  var searchResults = document.getElementById('search-results');
  var searchIndex = null;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderResults(query) {
    if (!searchResults || !searchIndex) return;
    var q = query.trim().toLowerCase();
    var matches = searchIndex.filter(function (item) {
      if (!q) return true;
      var haystack = [item.title, item.subtitle, item.tags, item.type, item.venue].join(' ').toLowerCase();
      return haystack.indexOf(q) !== -1;
    }).slice(0, 20);

    if (!matches.length) {
      searchResults.innerHTML = '<div class="search-empty">No matching posts or publications.</div>';
      return;
    }

    searchResults.innerHTML = matches.map(function (item) {
      var metaParts = [item.type || 'Post'];
      if (item.venue) metaParts.push(item.venue);
      if (item.date) metaParts.push(item.date);
      if (item.tags) metaParts.push(item.tags);
      return (
        '<a class="search-result" href="' + escapeHtml(item.url) + '">' +
          '<div class="search-result__title">' + escapeHtml(item.title) + '</div>' +
          '<div class="search-result__meta">' + escapeHtml(metaParts.join(' · ')) + '</div>' +
        '</a>'
      );
    }).join('');
  }

  function loadSearchIndex() {
    if (searchIndex) {
      renderResults(searchInput ? searchInput.value : '');
      return;
    }
    var url = searchBackdrop ? searchBackdrop.getAttribute('data-search-url') : '/search.json';
    fetch(url)
      .then(function (r) { return r.json(); })
      .then(function (data) {
        searchIndex = Array.isArray(data) ? data : [];
        renderResults(searchInput ? searchInput.value : '');
      })
      .catch(function () {
        if (searchResults) {
          searchResults.innerHTML = '<div class="search-empty">Could not load search index.</div>';
        }
      });
  }

  function openSearch() {
    if (!searchBackdrop) return;
    searchBackdrop.classList.remove('hidden');
    loadSearchIndex();
    if (searchInput) {
      searchInput.value = '';
      setTimeout(function () { searchInput.focus(); }, 30);
    }
  }

  function closeSearch() {
    if (!searchBackdrop) return;
    searchBackdrop.classList.add('hidden');
  }

  if (searchBtn) searchBtn.addEventListener('click', openSearch);
  if (searchClose) searchClose.addEventListener('click', closeSearch);
  if (searchBackdrop) {
    searchBackdrop.addEventListener('click', function (e) {
      if (e.target === searchBackdrop) closeSearch();
    });
  }
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      renderResults(searchInput.value);
    });
    // Jump straight to top result on Enter
    searchInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        var first = searchResults ? searchResults.querySelector('.search-result') : null;
        if (first) window.location.href = first.getAttribute('href');
      }
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeSearch();
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearch();
    }
  });
})();
