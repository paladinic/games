/**
 * build-manifest.js
 * Scans the games/ directory, reads each game's meta.json,
 * and writes games.json at the project root.
 *
 * Usage: node scripts/build-manifest.js
 */

const fs   = require('fs');
const path = require('path');

const GAMES_DIR    = path.join(__dirname, '..', 'games');
const MANIFEST_OUT = path.join(__dirname, '..', 'games.json');
const SKIP_DIRS    = new Set(['_template']);

function isDir(p) {
  try { return fs.statSync(p).isDirectory(); } catch { return false; }
}

function fileExists(p) {
  try { return fs.statSync(p).isFile(); } catch { return false; }
}

const entries = fs.readdirSync(GAMES_DIR).filter(name => {
  if (SKIP_DIRS.has(name)) return false;
  return isDir(path.join(GAMES_DIR, name));
});

const games = [];

for (const slug of entries) {
  const gameDir  = path.join(GAMES_DIR, slug);
  const metaPath = path.join(gameDir, 'meta.json');
  const indexPath = path.join(gameDir, 'index.html');

  if (!fileExists(indexPath)) {
    console.warn(`⚠  Skipping "${slug}" — missing index.html`);
    continue;
  }

  let meta = {};
  if (fileExists(metaPath)) {
    try {
      meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    } catch (e) {
      console.warn(`⚠  Bad meta.json in "${slug}":`, e.message);
    }
  } else {
    console.warn(`⚠  No meta.json in "${slug}" — using defaults`);
  }

  // Resolve thumbnail path (relative to root)
  let thumbnail = null;
  const thumbCandidates = ['thumbnail.png', 'thumbnail.jpg', 'thumbnail.webp', 'thumbnail.gif', 'thumbnail.svg'];
  for (const t of thumbCandidates) {
    if (fileExists(path.join(gameDir, t))) {
      thumbnail = `games/${slug}/${t}`;
      break;
    }
  }

  games.push({
    slug,
    title:       meta.title       || slug,
    description: meta.description || '',
    tags:        meta.tags        || [],
    icon:        meta.icon        || '🎮',
    author:      meta.author      || '',
    thumbnail,
  });
}

// Sort alphabetically by title
games.sort((a, b) => a.title.localeCompare(b.title));

fs.writeFileSync(MANIFEST_OUT, JSON.stringify(games, null, 2));
console.log(`✓  games.json updated — ${games.length} game(s) found`);
games.forEach(g => console.log(`   • [${g.slug}] ${g.title}`));
