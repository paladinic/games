/* ── Vibe Games Gallery ── */

let allGames = [];
let activeTag = null;

// ── Bootstrap ──────────────────────────────────────────────
async function init() {
  try {
    const res = await fetch('games.json?v=' + Date.now());
    if (!res.ok) throw new Error('games.json not found');
    allGames = await res.json();
  } catch (e) {
    console.warn('Could not load games.json:', e.message);
    allGames = [];
  }

  buildTagFilters();
  renderGrid(allGames);
  bindSearch();
  bindModal();
}

// ── Tag filters ─────────────────────────────────────────────
function buildTagFilters() {
  const tagSet = new Set();
  allGames.forEach(g => (g.tags || []).forEach(t => tagSet.add(t)));

  const container = document.getElementById('tag-filters');
  container.innerHTML = '';

  tagSet.forEach(tag => {
    const el = document.createElement('span');
    el.className = 'tag is-rounded';
    el.textContent = tag;
    el.addEventListener('click', () => toggleTag(tag, el));
    container.appendChild(el);
  });
}

function toggleTag(tag, el) {
  if (activeTag === tag) {
    activeTag = null;
    el.classList.remove('is-active');
  } else {
    document.querySelectorAll('#tag-filters .tag').forEach(t => t.classList.remove('is-active'));
    activeTag = tag;
    el.classList.add('is-active');
  }
  applyFilters();
}

// ── Search ──────────────────────────────────────────────────
function bindSearch() {
  const input = document.getElementById('search-input');
  input.addEventListener('input', applyFilters);
}

function applyFilters() {
  const query = document.getElementById('search-input').value.toLowerCase().trim();
  let filtered = allGames;

  if (query) {
    filtered = filtered.filter(g =>
      g.title.toLowerCase().includes(query) ||
      (g.description || '').toLowerCase().includes(query) ||
      (g.tags || []).some(t => t.toLowerCase().includes(query))
    );
  }

  if (activeTag) {
    filtered = filtered.filter(g => (g.tags || []).includes(activeTag));
  }

  renderGrid(filtered);
}

// ── Grid ────────────────────────────────────────────────────
function renderGrid(games) {
  const grid = document.getElementById('game-grid');
  const empty = document.getElementById('empty-state');
  const stats = document.getElementById('stats');

  grid.innerHTML = '';

  if (games.length === 0) {
    empty.style.display = '';
    stats.textContent = '';
    return;
  }

  empty.style.display = 'none';
  stats.textContent = `${games.length} game${games.length !== 1 ? 's' : ''}`;

  games.forEach(game => {
    const col = document.createElement('div');
    col.className = 'column is-one-quarter-widescreen is-one-third-desktop is-half-tablet is-full-mobile';

    col.innerHTML = `
      <div class="game-card" data-slug="${game.slug}">
        <div class="card-thumb-wrapper">
          ${game.thumbnail
            ? `<img src="${game.thumbnail}" alt="${game.title}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />`
            : ''}
          <div class="thumb-placeholder" ${game.thumbnail ? 'style="display:none"' : ''}>
            ${game.icon || '🎮'}
          </div>
          <div class="play-overlay">
            <div class="play-btn">
              <svg viewBox="0 0 24 24"><polygon points="5,3 19,12 5,21"/></svg>
            </div>
          </div>
        </div>
        <div class="card-body">
          <div class="card-title">${game.title}</div>
          <div class="card-desc">${game.description || ''}</div>
          <div class="card-tags">
            ${(game.tags || []).map(t => `<span class="card-tag">${t}</span>`).join('')}
          </div>
        </div>
      </div>
    `;

    col.querySelector('.game-card').addEventListener('click', () => openGame(game));
    grid.appendChild(col);
  });
}

// ── Modal / Game launch ─────────────────────────────────────
function bindModal() {
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-bg').addEventListener('click', closeModal);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
  });
}

function openGame(game) {
  const modal = document.getElementById('game-modal');
  const frame = document.getElementById('game-frame');
  frame.src = `games/${game.slug}/index.html`;
  modal.classList.add('is-active');
  document.documentElement.classList.add('is-clipped');
}

function closeModal() {
  const modal = document.getElementById('game-modal');
  const frame = document.getElementById('game-frame');
  modal.classList.remove('is-active');
  document.documentElement.classList.remove('is-clipped');
  // Stop the game by clearing the src
  setTimeout(() => { frame.src = ''; }, 200);
}

// ── Go ──────────────────────────────────────────────────────
init();
