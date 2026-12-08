// ==============================
// TMDB CONFIG
// ==============================
const apiKey = 'a1e72fd93ed59f56e6332813b9f8dcae';
const baseUrl = 'https://api.themoviedb.org/3';

// ==============================
// UTILITIES
// ==============================
const getJSON = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
};

const imgUrl = (path, size = 'w500') =>
  path ? `https://image.tmdb.org/t/p/${size}${path}` : 'https://via.placeholder.com/500x750?text=No+Image';

const byId = (id) => document.getElementById(id);
const qs = (sel, root = document) => root.querySelector(sel);
const qsa = (sel, root = document) => [...root.querySelectorAll(sel)];
const safeOn = (el, ev, fn) => el && el.addEventListener(ev, fn);

// ==============================
// LIST/ROW FETCHING (HOME)
// ==============================
const CATEGORY_ENDPOINTS = {
  popular: `/movie/popular`,
  movies: `/discover/movie?sort_by=popularity.desc&vote_count.gte=500&vote_average=10`,
  trending: `/trending/movie/week`,
  top_rated: `/movie/top_rated`,
  action: `/discover/movie?with_genres=28`,
  comedy: `/discover/movie?with_genres=35`,
  horror: `/discover/movie?with_genres=27`,
  romance: `/discover/movie?with_genres=10749`,
  animation: `/discover/movie?with_genres=16`,
};

async function fetchMovies(category, rowId) {
  const endpoint = CATEGORY_ENDPOINTS[category];
  if (!endpoint) return console.warn(`Unknown category: ${category}`);

  const container = byId(rowId);
  if (!container) return;

  try {
    const data = await getJSON(
      `${baseUrl}${endpoint}${endpoint.includes('?') ? '&' : '?'}api_key=${apiKey}&language=en-US&page=1`
    );

    container.innerHTML = '';

    (data.results || []).forEach((movie) => {
      const card = document.createElement('div');
      card.className = 'movie-card';
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.style.position = 'relative';

      card.innerHTML = `
        <img class="row__poster" src="${imgUrl(movie.poster_path)}" alt="${movie.title}">
        <div class="movie-rating">
          <i class="fas fa-star"></i>
          ${Number(movie.vote_average || 0).toFixed(1)}
        </div>
        <div class="play-button">
          <i class="fas fa-play"></i>
        </div>
      `;

      card.addEventListener('click', () => {
        window.location.href = `movie-details.html?movie_id=${movie.id}`;
      });

      container.appendChild(card);
    });
  } catch (err) {
    console.error(`Error fetching ${category}:`, err);
  }
}

// ==============================
// BANNER (HOME)
// ==============================
async function fetchBanner() {
  const banner = qs('.banner');
  if (!banner) return;

  try {
    const { results = [] } = await getJSON(
      `${baseUrl}/movie/popular?api_key=${apiKey}&language=en-US&page=1`
    );

    if (!results.length) return;

    const movie = results[Math.floor(Math.random() * results.length)];

    banner.style.backgroundImage = `url(${imgUrl(movie.backdrop_path, 'original')})`;

    const titleEl = qs('.banner__title');
    const descEl = qs('.banner__description');

    if (titleEl) titleEl.textContent = movie.title || 'Untitled';

    if (descEl) {
      const text = movie.overview || '';
      descEl.textContent = text.length > 150
        ? text.slice(0, 150) + '...'
        : text;
    }

    const bannerPlay =
      banner.querySelector('.play-button') ||
      byId('banner-play-btn');

    safeOn(bannerPlay, 'click', () => {
      window.location.href = `movie-details.html?movie_id=${movie.id}`;
    });

  } catch (err) {
    console.error('Error fetching banner:', err);
  }
}

// ==============================
// HORIZONTAL ARROW NAV (HOME)
// ==============================
function initArrowNavigation() {
  qsa('.row__posters').forEach((row) => {
    const prev = row.parentElement?.querySelector('.arrow-button.prev');
    const next = row.parentElement?.querySelector('.arrow-button.next');

    if (!prev || !next) return;

    let x = 0;
    const step = 220;

    safeOn(prev, 'click', () => {
      x = Math.max(0, x - step);
      row.scrollTo({ left: x, behavior: 'smooth' });
    });

    safeOn(next, 'click', () => {
      const max = row.scrollWidth - row.clientWidth;
      x = Math.min(max, x + step);
      row.scrollTo({ left: x, behavior: 'smooth' });
    });
  });
}

// ==============================
// SEARCH BAR UI (GLOBAL)
// ==============================
function toggleSearchBar() {
  qs('.search-bar')?.classList.toggle('show');
}

function openSearchPage() {
  window.location.href = 'search.html';
}

// ==============================
// FAVORITES / LIST PAGE (GLOBAL)
// ==============================
function renderSavedList() {
  const container = byId('movie-list-container');
  if (!container) return;

  const movieList = JSON.parse(
    localStorage.getItem('movieList') || '[]'
  );

  if (!movieList.length) {
    container.innerHTML = '<p>Your movie list is empty!</p>';
    return;
  }

  container.innerHTML = '';

  movieList.forEach((movie) => {
    const card = document.createElement('div');
    card.className = 'movie-card';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');

    card.innerHTML = `
      <img class="row__poster" src="${imgUrl(movie.poster_path)}" alt="${movie.title}">
      <p>${movie.title}</p>
    `;

    card.addEventListener('click', () => {
      window.location.href = `movie-details.html?movie_id=${movie.id}`;
    });

    container.appendChild(card);
  });
}

// ==============================
// STREAMING SERVERS (DETAILS)
// ==============================
const MOVIE_ENDPOINTS = [
  { url: 'https://cinesrc.st/embed/movie/', name: 'Server 1' },
  { url: 'https://player.cinezo.live/embed/movie/', name: 'Server 2' },
  { url: 'https://fmov.my/embed/movie/', name: 'Server 3' },
  { url: 'https://framextv.tech/embed/', name: 'Server 4' },
  { url: 'https://web.nxsha.app/embed/movie/', name: 'Server 5' },
  { url: 'https://moviesapi.to/movie/', name: 'Server 6' },
  { url: 'https://hexa.su/watch/movie/', name: 'Server 7' },
  { url: 'https://vidflix.club/movie/', name: 'Server 8' },
  { url: 'https://vidzen.fun/movie/', name: 'Server 9' },
  { url: 'https://111movies.net/movie/', name: 'Server 10' },
  { url: 'https://videasy.xyz/embed/movie/', name: 'Server 11' },
  { url: 'https://flaxmovies.xyz/embed/movie/', name: 'Server 12' },
  { url: 'https://primesrc.me/embed/movie?tmdb=', name: 'Server 13' },
  { url: 'https://embedmaster.link/movie/', name: 'Server 14 Ads' },
  { url: 'https://vidup.to/movie/', name: 'Server 15 Ads' },
  { url: 'https://vsembed.ru/embed/movie/', name: 'Server 16 Ads' },
  { url: 'https://vidbolt.pro/movie/', name: 'Server 17 Ads' },
  { url: 'https://vidcore.io/movie/', name: 'Server 18 Ads' },
  { url: 'https://vaplayer.ru/embed/movie/', name: 'Server 19 Ads' },
  { url: 'https://zxcstream.cc/player/movie/', name: 'Server 20 Ads' },
  { url: 'https://vidrock.net/movie/', name: 'Server 21 Ads' },
  { url: 'https://api.cineby.homes/embed/movie/', name: 'Server 22 Ads' },
];

const urlParams = new URLSearchParams(window.location.search);
const movieId = urlParams.get('movie_id');

let currentServerIndex = 0;

// ==============================
// DETAILS PAGE
// ==============================
async function fetchMovieDetails() {
  if (!movieId) return;

  try {
    // ==============================
    // MOVIE DETAILS
    // ==============================
    const movie = await getJSON(
      `${baseUrl}/movie/${movieId}?api_key=${apiKey}&language=en-US`
    );

    const poster = byId('movie-poster');
    if (poster) poster.src = imgUrl(movie.poster_path);

    const bgEl = qs('.blurred-background');

    if (bgEl) {
      bgEl.style.backgroundImage = 'none';
      bgEl.style.backgroundColor = 'black';
    }

    const desc = byId('movie-description');
    if (desc) {
      desc.textContent = movie.overview || 'No description available.';
    }

    const titleEl = byId('movie-title');
    if (titleEl) {
      titleEl.textContent = movie.title || 'Untitled';
    }

    // ==============================
    // CAST
    // ==============================
    const { cast = [] } = await getJSON(
      `${baseUrl}/movie/${movieId}/credits?api_key=${apiKey}&language=en-US`
    );

    const castContainer = byId('movie-cast');

    if (castContainer) {
      castContainer.innerHTML = '';

      cast.slice(0, 6).forEach((actor) => {
        const member = document.createElement('div');
        member.className = 'cast-member';

        member.innerHTML = `
          <img src="${actor.profile_path
            ? imgUrl(actor.profile_path, 'w185')
            : 'https://via.placeholder.com/100x150?text=No+Image'}"
            alt="${actor.name}">
          <p style="color:white">${actor.name}</p>
        `;

        castContainer.appendChild(member);
      });
    }

    // ==============================
    // TRAILER (YOUTUBE)
    // ==============================
    const videos = await getJSON(
      `${baseUrl}/movie/${movieId}/videos?api_key=${apiKey}&language=en-US`
    );

    const trailer = (videos.results || []).find(
      (v) => v.type === 'Trailer' && v.site === 'YouTube'
    );

    const trailerIframe = byId('movie-iframe-trailer');
    const trailerPopup = byId('trailer-popup');
    const closeTrailerBtn = byId('close-trailer');
    const trailerBtn = byId('watch-trailer-btn');

    if (trailer && trailerBtn && trailerPopup && trailerIframe) {
      safeOn(trailerBtn, 'click', () => {
        trailerPopup.style.display = 'flex';
        trailerIframe.src =
          `https://www.youtube.com/embed/${trailer.key}?autoplay=1`;
      });

      safeOn(closeTrailerBtn, 'click', () => {
        trailerPopup.style.display = 'none';
        trailerIframe.src = '';
      });
    }

    // ==============================
    // DOWNLOAD OPTIONS
    // ==============================
    const downloadBtn = byId('download-btn');
    const downloadPopup = byId('download-popup');
    const closeDownloadBtn = byId('close-download-popup');
    const primaryDownloadBtn = byId('primary-download-btn');
    const alternativeDownloadBtn = byId('alternative-download-btn');

    if (
      downloadBtn &&
      downloadPopup &&
      closeDownloadBtn &&
      primaryDownloadBtn &&
      alternativeDownloadBtn
    ) {
      safeOn(downloadBtn, 'click', () => {
        if (!movieId) return;

        downloadPopup.style.display = 'flex';
        primaryDownloadBtn.focus();
      });

      safeOn(primaryDownloadBtn, 'click', () => {
        if (!movieId) return;

        window.open(
          `https://web.nxsha.app/dl/movie/${movieId}`,
          '_blank',
          'noopener,noreferrer'
        );

        downloadPopup.style.display = 'none';
        downloadBtn.focus();
      });

      safeOn(alternativeDownloadBtn, 'click', () => {
        if (!movieId) return;

        window.open(
          `https://vidvault.ru/movie/${movieId}`,
          '_blank',
          'noopener,noreferrer'
        );

        downloadPopup.style.display = 'none';
        downloadBtn.focus();
      });

      safeOn(closeDownloadBtn, 'click', () => {
        downloadPopup.style.display = 'none';
        downloadBtn.focus();
      });

      safeOn(downloadPopup, 'click', (e) => {
        if (e.target === downloadPopup) {
          downloadPopup.style.display = 'none';
          downloadBtn.focus();
        }
      });
    }

    // ==============================
    // RATING (5 STARS)
    // ==============================
    const starWrap = byId('movie-rating');

    if (starWrap) {
      starWrap.innerHTML = '';

      const filled = Math.round((movie.vote_average || 0) / 2);
      const empty = 5 - filled;

      for (let i = 0; i < filled; i++) {
        const s = document.createElement('span');
        s.className = 'star filled';
        starWrap.appendChild(s);
      }

      for (let i = 0; i < empty; i++) {
        const s = document.createElement('span');
        s.className = 'star empty';
        starWrap.appendChild(s);
      }
    }

    // ==============================
    // GENRES
    // ==============================
    const genreWrap = byId('movie-genres');

    if (genreWrap) {
      genreWrap.innerHTML = '';

      (movie.genres || []).forEach((g) => {
        const sp = document.createElement('span');
        sp.className = 'genre';
        sp.textContent = g.name;
        genreWrap.appendChild(sp);
      });
    }

    // ==============================
    // IFRAME + AUTO-LOAD SERVER 1
    // ==============================
    const iframeContainer = byId('iframe-container');
    const movieIframe = byId('movie-iframe');
    const watchNowBtn = byId('watch-now-btn');

    if (iframeContainer && movieIframe) {
      iframeContainer.style.display = 'flex';

      movieIframe.src =
        `${MOVIE_ENDPOINTS[0].url}${encodeURIComponent(movieId)}?autoplay=true`;

      if (watchNowBtn) {
        watchNowBtn.style.display = 'none';
      }
    }

    // ==============================
    // SERVER DROPDOWN
    // ==============================
    const changeServerBtn = byId('change-server-btn');
    const serverDropdown = byId('server-dropdown');
    const serverList = byId('server-list');

    if (serverList) {
      serverList.innerHTML = '';

      MOVIE_ENDPOINTS.forEach((endpoint, idx) => {
        const li = document.createElement('li');

        li.textContent = endpoint.name;
        li.tabIndex = 0;
        li.setAttribute('role', 'button');

        li.addEventListener('click', () => {
          changeServer(idx);
        });

        li.addEventListener('keydown', (e) => {
          if (
            e.key === 'Enter' ||
            e.key === ' ' ||
            e.key === 'Select'
          ) {
            e.preventDefault();
            changeServer(idx);
          }
        });

        serverList.appendChild(li);
      });
    }

    // ==============================
    // TOGGLE SERVER DROPDOWN
    // ==============================
    safeOn(changeServerBtn, 'click', (e) => {
      e.stopPropagation();

      if (!serverDropdown) return;

      const isCurrentlyDisplayed =
        serverDropdown.style.display === 'block' ||
        serverDropdown.classList.contains('show');

      if (isCurrentlyDisplayed) {
        serverDropdown.style.display = 'none';
        serverDropdown.classList.remove('show');
      } else {
        serverDropdown.style.display = 'block';
        serverDropdown.classList.add('show');
      }

      const icon = changeServerBtn.querySelector('.dropdown-icon');

      if (icon) {
        icon.classList.toggle('open', !isCurrentlyDisplayed);
      }
    });

    // ==============================
    // CHANGE SERVER - FIXED
    // ==============================
    function changeServer(index) {
      if (index < 0 || index >= MOVIE_ENDPOINTS.length) {
        console.error('Invalid server index.');
        return;
      }

      currentServerIndex = index;

      const movieIframe = byId('movie-iframe');
      const serverDropdown = byId('server-dropdown');
      const changeServerBtn = byId('change-server-btn');

      let dropdownIcon = changeServerBtn
        ? changeServerBtn.querySelector('.dropdown-icon')
        : null;

      const sandboxBtn = byId('sandbox-toggle');
      const selectedServer = MOVIE_ENDPOINTS[currentServerIndex];

      // Enable sandbox when switching servers.
      if (movieIframe) {
        movieIframe.setAttribute(
          'sandbox',
          'allow-scripts allow-presentation allow-same-origin'
        );
      }

      if (sandboxBtn) {
        sandboxBtn.classList.remove('off');
        sandboxBtn.classList.add('on');
        sandboxBtn.textContent = 'Sandbox: ON';
      }

      // ==============================
      // BUILD SELECTED SERVER URL
      // ==============================
      let url;

      if (selectedServer.name === 'Server 13') {
        // PrimeSRC expects the TMDB ID in the tmdb query parameter.
        url = `${selectedServer.url}${encodeURIComponent(movieId)}`;

      } else if (
        selectedServer.url.includes('?id=') ||
        selectedServer.url.includes('moviesapi.to/movie/')
      ) {
        url = `${selectedServer.url}${encodeURIComponent(movieId)}`;

      } else {
        url =
          `${selectedServer.url}${encodeURIComponent(movieId)}?autoplay=true`;
      }

      // ==============================
      // IMPORTANT SERVER SWITCH FIX
      // ==============================
      // Load the newly selected server into the actual iframe.
      // Without this assignment, only the server button label changes.
      if (movieIframe) {
        movieIframe.src = url;
      }

      // ==============================
      // UPDATE SERVER BUTTON TEXT
      // ==============================
      if (changeServerBtn) {
        changeServerBtn.textContent = selectedServer.name + ' ';

        if (!dropdownIcon) {
          dropdownIcon = document.createElement('i');
          dropdownIcon.className = 'fas fa-chevron-down dropdown-icon';
        }

        dropdownIcon.classList.remove('open');
        changeServerBtn.appendChild(dropdownIcon);
      }

      // ==============================
      // CLOSE DROPDOWN
      // ==============================
      if (serverDropdown) {
        serverDropdown.style.display = 'none';
        serverDropdown.classList.remove('show');
      }

      console.log(
        `Changed to server: ${selectedServer.name}, URL: ${url}`
      );
    }

    // ==============================
    // CLOSE IFRAME
    // ==============================
    const closeIframeBtn = byId('close-iframe-btn');

    safeOn(closeIframeBtn, 'click', () => {
      if (!iframeContainer || !movieIframe || !watchNowBtn) return;

      iframeContainer.style.display = 'none';
      movieIframe.src = '';
      watchNowBtn.style.display = 'block';

      window.location.reload();
    });

  } catch (err) {
    console.error('Error fetching movie details:', err);
  }
}

// ==============================
// GLOBAL OUTSIDE CLICK HANDLER
// ==============================
document.addEventListener('click', (e) => {
  // Search bar outside click logic.
  const bar = qs('.search-bar');
  const icons = qs('.icons-container');

  if (
    bar &&
    !bar.contains(e.target) &&
    !icons?.contains(e.target)
  ) {
    bar.classList.remove('show');
  }

  // Server dropdown outside click logic.
  const changeServerBtn = byId('change-server-btn');
  const serverDropdown = byId('server-dropdown');
  const serverControl = qs('.server-control');

  if (
    serverDropdown &&
    (
      serverDropdown.style.display === 'block' ||
      serverDropdown.classList.contains('show')
    )
  ) {
    if (
      (!changeServerBtn || !changeServerBtn.contains(e.target)) &&
      (!serverControl || !serverControl.contains(e.target)) &&
      !serverDropdown.contains(e.target)
    ) {
      serverDropdown.style.display = 'none';
      serverDropdown.classList.remove('show');

      const icon = changeServerBtn?.querySelector('.dropdown-icon');

      if (icon) {
        icon.classList.remove('open');
      }
    }
  }
});

// ==============================
// ANDROID TV / KEYBOARD D-PAD NAVIGATION
// ==============================
(function initAndroidTVDPadNavigation() {
  const TV_KEYS = {
    UP: [38, 'ArrowUp', 'Up'],
    DOWN: [40, 'ArrowDown', 'Down'],
    LEFT: [37, 'ArrowLeft', 'Left'],
    RIGHT: [39, 'ArrowRight', 'Right'],
    ENTER: [13, 'Enter', 'Select', 'Ok', ' '],
    BACK: [27, 8, 10009, 'Escape', 'Backspace', 'Back', 'GoBack']
  };

  const FOCUSABLE_SELECTOR = [
    'button:not([disabled])',
    'a[href]',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex="0"]:not([disabled])',
    '.movie-card',
    '.server-dropdown li'
  ].join(',');

  // Add a visible focus indicator for TV users.
  if (!byId('tv-dpad-focus-style')) {
    const style = document.createElement('style');

    style.id = 'tv-dpad-focus-style';

    style.textContent = `
      .tv-dpad-focused {
        outline: 3px solid #ffffff !important;
        outline-offset: 4px !important;
        box-shadow: 0 0 0 5px rgba(255,255,255,.35) !important;
        scroll-margin: 28px;
      }
    `;

    document.head.appendChild(style);
  }

  function isVisible(el) {
    if (!el || !el.isConnected) return false;

    const rect = el.getBoundingClientRect();
    const css = window.getComputedStyle(el);

    return (
      rect.width > 0 &&
      rect.height > 0 &&
      css.display !== 'none' &&
      css.visibility !== 'hidden' &&
      el.getAttribute('aria-hidden') !== 'true'
    );
  }

  function getFocusableElements() {
    // If a modal is open, keep navigation inside that modal.
    const modalSelectors = [
      '#trailer-popup',
      '#download-popup',
      '#sandbox-warning'
    ];

    for (const selector of modalSelectors) {
      const modal = document.querySelector(selector);

      if (
        modal &&
        window.getComputedStyle(modal).display !== 'none' &&
        isVisible(modal)
      ) {
        return Array.from(
          modal.querySelectorAll(FOCUSABLE_SELECTOR)
        ).filter(isVisible);
      }
    }

    const dropdown = byId('server-dropdown');

    if (
      dropdown &&
      (
        dropdown.style.display === 'block' ||
        dropdown.classList.contains('show')
      )
    ) {
      return Array.from(
        dropdown.querySelectorAll('li')
      ).filter(isVisible);
    }

    return Array.from(
      document.querySelectorAll(FOCUSABLE_SELECTOR)
    ).filter((el) => {
      if (!isVisible(el)) return false;

      if (
        el.closest(
          '#trailer-popup, #download-popup, #sandbox-warning, #server-dropdown'
        )
      ) {
        return false;
      }

      return true;
    });
  }

  function focusElement(el) {
    if (!el) return;

    document.querySelectorAll('.tv-dpad-focused').forEach((node) => {
      node.classList.remove('tv-dpad-focused');
    });

    el.classList.add('tv-dpad-focused');
    el.focus({ preventScroll: true });

    el.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'nearest'
    });
  }

  function findNextElement(current, direction) {
    const candidates = getFocusableElements().filter(
      (el) => el !== current
    );

    if (!candidates.length) return null;

    const a = current.getBoundingClientRect();

    const ax = a.left + a.width / 2;
    const ay = a.top + a.height / 2;

    let best = null;
    let bestScore = Infinity;

    for (const candidate of candidates) {
      const b = candidate.getBoundingClientRect();

      const bx = b.left + b.width / 2;
      const by = b.top + b.height / 2;

      const dx = bx - ax;
      const dy = by - ay;

      let primary;
      let secondary;

      if (direction === 'RIGHT' && dx > 8) {
        primary = dx;
        secondary = Math.abs(dy);

      } else if (direction === 'LEFT' && dx < -8) {
        primary = -dx;
        secondary = Math.abs(dy);

      } else if (direction === 'DOWN' && dy > 8) {
        primary = dy;
        secondary = Math.abs(dx);

      } else if (direction === 'UP' && dy < -8) {
        primary = -dy;
        secondary = Math.abs(dx);

      } else {
        continue;
      }

      // Prefer elements aligned with the direction of travel.
      const score = primary + secondary * 2.2;

      if (score < bestScore) {
        bestScore = score;
        best = candidate;
      }
    }

    return best;
  }

  function closeTopmostOverlay() {
    const trailer = byId('trailer-popup');
    const download = byId('download-popup');
    const warning = byId('sandbox-warning');
    const dropdown = byId('server-dropdown');

    if (trailer && isVisible(trailer)) {
      byId('close-trailer')?.click();
      return true;
    }

    if (download && isVisible(download)) {
      byId('close-download-popup')?.click();
      return true;
    }

    if (warning && isVisible(warning)) {
      byId('abort-btn')?.click();
      return true;
    }

    if (
      dropdown &&
      (
        dropdown.style.display === 'block' ||
        dropdown.classList.contains('show')
      )
    ) {
      dropdown.style.display = 'none';
      dropdown.classList.remove('show');

      const icon = byId('change-server-btn')
        ?.querySelector('.dropdown-icon');

      icon?.classList.remove('open');

      byId('change-server-btn')?.focus();

      return true;
    }

    return false;
  }

  window.addEventListener('keydown', (e) => {
    // Do not hijack normal typing or directional keys inside form fields.
    const target = e.target;

    const isTyping = target && (
      target.matches('input, textarea, select') ||
      target.isContentEditable
    );

    const key = e.key || e.keyCode;

    let direction = null;

    if (TV_KEYS.UP.includes(key)) {
      direction = 'UP';
    } else if (TV_KEYS.DOWN.includes(key)) {
      direction = 'DOWN';
    } else if (TV_KEYS.LEFT.includes(key)) {
      direction = 'LEFT';
    } else if (TV_KEYS.RIGHT.includes(key)) {
      direction = 'RIGHT';
    }

    // BACK BUTTON
    if (TV_KEYS.BACK.includes(key)) {
      if (closeTopmostOverlay()) {
        e.preventDefault();
        e.stopPropagation();

      } else if (byId('menu')?.classList.contains('active')) {
        byId('menu').classList.remove('active');
        e.preventDefault();

      } else {
        if (typeof goBackOrHome === 'function') {
          goBackOrHome();
        }

        e.preventDefault();
      }

      return;
    }

    // D-PAD NAVIGATION
    if (direction && !isTyping) {
      const focusables = getFocusableElements();
      const active = document.activeElement;

      const activeIsValid =
        active && focusables.includes(active);

      if (!activeIsValid) {
        if (focusables.length) {
          focusElement(focusables[0]);
        }

        e.preventDefault();
        return;
      }

      const next = findNextElement(active, direction);

      if (next) {
        focusElement(next);
      }

      e.preventDefault();
      return;
    }

    // ENTER / SELECT BUTTON
    if (TV_KEYS.ENTER.includes(key) && !isTyping) {
      const active = document.activeElement;

      if (active && active !== document.body) {
        active.click();
        e.preventDefault();
      }
    }
  });

  // Keep the focus marker in sync if focus changes through mouse or script.
  document.addEventListener('focusin', (e) => {
    document.querySelectorAll('.tv-dpad-focused').forEach((node) => {
      if (node !== e.target) {
        node.classList.remove('tv-dpad-focused');
      }
    });

    if (e.target && e.target.matches(FOCUSABLE_SELECTOR)) {
      e.target.classList.add('tv-dpad-focused');
    }
  });

  // Start at the first visible control after the page has finished loading.
  window.addEventListener('load', () => {
    window.setTimeout(() => {
      if (document.activeElement === document.body) {
        const first = getFocusableElements()[0];

        if (first) {
          focusElement(first);
        }
      }
    }, 1100);
  });
})();

// ==============================
// GLOBAL UI / MISC
// ==============================
safeOn(document, 'DOMContentLoaded', () => {
  // Home rows.
  const rowMap = [
    ['popular', 'popularMovies'],
    ['movies', 'popularMovie'],
    ['trending', 'trendingNow'],
    ['top_rated', 'topRated'],
    ['action', 'actionMovies'],
    ['comedy', 'comedyMovies'],
    ['horror', 'horrorMovies'],
    ['romance', 'romanceMovies'],
    ['animation', 'animation'],
  ];

  rowMap.forEach(([cat, id]) => {
    fetchMovies(cat, id);
  });

  // Banner.
  fetchBanner();

  // Saved list page.
  renderSavedList();

  // Horizontal scrollers.
  initArrowNavigation();

  // Header behavior.
  safeOn(window, 'scroll', () => {
    const nav = qs('nav');

    if (nav) {
      nav.classList.toggle('nav-solid', window.scrollY > 50);
    }
  });

  // Menu toggle.
  safeOn(byId('menu-btn'), 'click', () => {
    byId('menu')?.classList.toggle('active');
  });

  // Close button (back to home).
  safeOn(byId('close-button'), 'click', () => {
    window.location.href = 'index.html';
  });

  // Loading screen hide.
  safeOn(window, 'load', () => {
    setTimeout(() => {
      const loader = byId('loading-screen');

      if (loader) {
        loader.style.display = 'none';
      }
    }, 1000);
  });

  // Comments fetch hook.
  if (typeof getComments === 'function') {
    safeOn(window, 'load', getComments);
  }

  // Details page.
  fetchMovieDetails();
});

// ==============================
// FLOATING MESSAGE CLOSE
// ==============================
function closeMessage() {
  const el = byId('floating-message');

  if (el) {
    el.style.display = 'none';
  }
}

// ==============================
// FULLSCREEN FOR IFRAME (TV + DESKTOP + MOBILE)
// ==============================
function toggleFullscreen() {
  const iframe = document.getElementById('movie-iframe');
  const iframeContainer = document.getElementById('iframe-container');

  if (!iframeContainer || !iframe) {
    console.error('Iframe or container not found.');
    return;
  }

  // Detect fullscreen support.
  const doc = document;

  const isFullscreen =
    doc.fullscreenElement ||
    doc.webkitFullscreenElement ||
    doc.mozFullScreenElement ||
    doc.msFullscreenElement;

  // Detect if running on a Smart TV / TV browser.
  const userAgent = navigator.userAgent.toLowerCase();

  const isTV =
    /smart-tv|smarttv|appletv|googletv|hbbtv|netcast|viera|roku|dtv|firetv|aftb|afta|bravia|tizen|web0s|tv bro|tvbrowser|tv safari/.test(
      userAgent
    );

  if (isFullscreen) {
    // Exit fullscreen mode.
    if (doc.exitFullscreen) {
      doc.exitFullscreen();

    } else if (doc.webkitExitFullscreen) {
      doc.webkitExitFullscreen();

    } else if (doc.mozCancelFullScreen) {
      doc.mozCancelFullScreen();

    } else if (doc.msExitFullscreen) {
      doc.msExitFullscreen();
    }

    // Exit CSS pseudo-fullscreen.
    iframeContainer.classList.remove('pseudo-fullscreen');

    // Unlock orientation for mobile.
    if (!isTV && screen.orientation?.unlock) {
      screen.orientation.unlock().catch(() => {});
    }

  } else {
    // Try Fullscreen API first.
    const requestFs =
      iframe.requestFullscreen ||
      iframe.webkitRequestFullscreen ||
      iframe.mozRequestFullScreen ||
      iframe.msRequestFullscreen;

    const containerRequestFs =
      iframeContainer.requestFullscreen ||
      iframeContainer.webkitRequestFullscreen ||
      iframeContainer.mozRequestFullScreen ||
      iframeContainer.msRequestFullscreen;

    // If browser supports fullscreen.
    if (requestFs) {
      requestFs.call(iframe).catch(() => {
        // Fallback if iframe blocks fullscreen.
        if (containerRequestFs) {
          containerRequestFs.call(iframeContainer);
        }
      });

    } else if (containerRequestFs) {
      containerRequestFs.call(iframeContainer);

    } else {
      // No Fullscreen API — fallback for some TVs.
      iframeContainer.classList.add('pseudo-fullscreen');
    }

    // Lock to landscape on mobile devices.
    if (!isTV && screen.orientation?.lock) {
      screen.orientation.lock('landscape').catch((e) => {
        console.log('Orientation lock failed:', e);
      });
    }
  }
}

// ==============================
// SANDBOX TOGGLE
// ==============================
const sandboxWarning = byId('sandbox-warning');
const proceedBtn = byId('proceed-btn');
const abortBtn = byId('abort-btn');

// Function to safely turn OFF sandbox.
function disableSandbox() {
  const sandboxBtn = byId('sandbox-toggle');
  const iframe = byId('movie-iframe');

  if (!iframe) return;

  iframe.removeAttribute('sandbox');

  sandboxBtn.classList.remove('on');
  sandboxBtn.classList.add('off');
  sandboxBtn.textContent = 'Sandbox: OFF';

  console.log('Sandbox disabled');

  // Reload the iframe to apply the change.
  iframe.src = iframe.src;

  if (sandboxWarning) {
    sandboxWarning.style.display = 'none';
  }
}

// Event listener for the main toggle button.
safeOn(byId('sandbox-toggle'), 'click', () => {
  const sandboxBtn = byId('sandbox-toggle');
  const iframe = byId('movie-iframe');

  if (!iframe) return;

  if (sandboxBtn.classList.contains('on')) {
    // Show the warning pop-up.
    if (sandboxWarning) {
      sandboxWarning.style.display = 'flex';
    }

  } else {
    // Turn ON sandbox directly.
    iframe.setAttribute(
      'sandbox',
      'allow-scripts allow-presentation allow-same-origin'
    );

    sandboxBtn.classList.remove('off');
    sandboxBtn.classList.add('on');
    sandboxBtn.textContent = 'Sandbox: ON';

    console.log('Sandbox enabled');

    // Reload the iframe to apply the change.
    iframe.src = iframe.src;
  }
});

// Event listeners for the pop-up buttons.
safeOn(proceedBtn, 'click', disableSandbox);

safeOn(abortBtn, 'click', () => {
  if (sandboxWarning) {
    sandboxWarning.style.display = 'none';
  }
});
