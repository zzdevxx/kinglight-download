import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  SCHEMA_VERSION,
  STATUS_UNRELEASED,
  STATUS_AVAILABLE,
  THEME_STORAGE_KEY,
  directDownloadUrl,
  compareReleaseTags,
  mergeWorkerRelease,
  getStoredTheme,
  applyTheme,
  initTheme,
  initNav,
  initReveal,
  observeRevealElements,
  initPortal,
  initScreenshot,
  validateReleaseSnapshot,
  validateArtifact,
  parseOfficialUrl,
  isOfficialAssetUrl,
  isOfficialReleaseUrl,
  isOfficialNotesUrl,
  isFullCommitSha,
  isSha256,
  isIsoTimestamp,
  formatBytes,
  shortCommit,
  formatPublishedAt,
  selectDownloadArtifacts
} from '../site.js';

const read = (path) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');
const PAGES = ['../index.html', '../privacy.html', '../terms.html', '../data-deletion.html'];

// Nilai di bawah hanya dipakai di dalam pengujian dan tidak pernah dikirim ke portal.
const TEST_COMMIT = 'abcdef0123456789abcdef0123456789abcdef01';
const TEST_HASH = 'b'.repeat(64);
const TEST_RELEASE_URL = 'https://github.com/zzdevxx/kinglight/releases/tag/test-only';
const TEST_ASSET_URL = 'https://github.com/zzdevxx/kinglight/releases/download/test-only/fixture.exe';

const TEST_ARTIFACT = {
  platform: 'test',
  arch: 'test',
  fileName: 'fixture.exe',
  url: TEST_ASSET_URL,
  sizeBytes: 2048,
  sha256: TEST_HASH
};

const TEST_INSTALLER = {
  platform: 'windows',
  arch: 'x64',
  fileName: 'Kinglight_setup.exe',
  url: 'https://github.com/zzdevxx/kinglight/releases/download/test-only/Kinglight_setup.exe',
  sizeBytes: 4096,
  sha256: 'c'.repeat(64)
};

const TEST_PORTABLE = {
  platform: 'windows',
  arch: 'x64',
  fileName: 'Kinglight_portable.zip',
  url: 'https://github.com/zzdevxx/kinglight/releases/download/test-only/Kinglight_portable.zip',
  sizeBytes: 8192,
  sha256: 'd'.repeat(64)
};

function availableFixture(overrides = {}) {
  return {
    schemaVersion: SCHEMA_VERSION,
    status: STATUS_AVAILABLE,
    version: 'test-only',
    tag: 'test-only',
    sourceCommit: TEST_COMMIT,
    publishedAt: '1970-01-01T00:00:00Z',
    channel: 'test-only',
    releaseUrl: TEST_RELEASE_URL,
    artifacts: [{ ...TEST_ARTIFACT }],
    ...overrides
  };
}

function withoutField(object, field) {
  const copy = { ...object };
  delete copy[field];
  return copy;
}

function screenshotRoot({ complete = false, naturalWidth = 0 } = {}) {
  const listeners = new Map();
  const image = {
    hidden: true,
    complete,
    naturalWidth,
    addEventListener(type, handler) {
      listeners.set(type, handler);
    }
  };
  const fallback = { hidden: false };
  const root = {
    querySelector(selector) {
      if (selector === '#simulator-screenshot') return image;
      if (selector === '#simulator-fallback') return fallback;
      return null;
    }
  };
  return {
    image,
    fallback,
    root,
    fire(type) {
      const handler = listeners.get(type);
      assert.equal(typeof handler, 'function', `tidak ada penangan ${type}`);
      handler();
    }
  };
}

function section(html, id, nextId) {
  const start = html.indexOf(`id="${id}"`);
  const end = html.indexOf(`id="${nextId}"`);
  assert.ok(start >= 0 && end > start);
  return html.slice(start, end);
}

function portalNode(tagName = '') {
  const children = [];
  return {
    tagName: tagName.toUpperCase(),
    children,
    dataset: {},
    attributes: new Map(),
    className: '',
    textContent: '',
    href: '',
    get firstChild() {
      return children[0] ?? null;
    },
    append(...nodes) {
      children.push(...nodes);
    },
    removeChild(node) {
      const index = children.indexOf(node);
      assert.notEqual(index, -1);
      children.splice(index, 1);
      return node;
    },
    setAttribute(name, value) {
      this.attributes.set(name, String(value));
    },
    removeAttribute(name) {
      this.attributes.delete(name);
    },
    addEventListener() {}
  };
}

function portalDom() {
  const selectors = [
    '#release',
    '#release-title',
    '#release-detail',
    '#release-content',
    '#hero-actions',
    '#release-badge',
    '#hero-status'
  ];
  const nodes = new Map(selectors.map((selector) => [selector, portalNode()]));
  return {
    root: {
      querySelector(selector) {
        return nodes.get(selector) ?? null;
      }
    },
    nodes,
    document: {
      createElement(tagName) {
        return portalNode(tagName);
      }
    }
  };
}

test('release.json adalah snapshot yang valid menurut kontrak', () => {
  const parsed = JSON.parse(read('../release.json'));
  const result = validateReleaseSnapshot(parsed);
  assert.equal(result.ok, true, result.reason);
  assert.equal(parsed.schemaVersion, SCHEMA_VERSION);
  assert.ok(parsed.status === STATUS_UNRELEASED || parsed.status === STATUS_AVAILABLE);
  assert.ok(Array.isArray(parsed.artifacts));
  if (parsed.status === STATUS_AVAILABLE) {
    assert.ok(parsed.artifacts.length > 0);
    assert.ok(isSha256(parsed.artifacts[0].sha256));
  }
});

test('.nojekyll hadir dan kosong', () => {
  assert.equal(read('../.nojekyll'), '');
});

test('site.js dapat diimpor di Node tanpa DOM', () => {
  assert.equal(typeof globalThis.document, 'undefined');
  assert.equal(typeof initPortal, 'function');
});

test('initPortal menampilkan state invalid tanpa tautan unduhan', async () => {
  const dom = portalDom();
  const previousDocument = globalThis.document;
  const previousFetch = globalThis.fetch;
  globalThis.document = dom.document;
  globalThis.fetch = async () => ({
    ok: true,
    async json() {
      return { schemaVersion: 1, status: STATUS_AVAILABLE, artifacts: [] };
    }
  });

  try {
    await initPortal(dom.root);
  } finally {
    if (previousDocument === undefined) {
      delete globalThis.document;
    } else {
      globalThis.document = previousDocument;
    }
    globalThis.fetch = previousFetch;
  }

  assert.equal(dom.nodes.get('#release').dataset.state, 'invalid');
  assert.equal(dom.nodes.get('#release-badge').textContent, 'Invalid');
  assert.equal(dom.nodes.get('#release-title').textContent, 'Release data is invalid');
  assert.equal(dom.nodes.get('#hero-status').textContent, 'Release data is invalid.');
  assert.equal(dom.nodes.get('#hero-status').dataset.tone, 'error');
  assert.equal(dom.nodes.get('#hero-actions').children.length, 1);
  assert.equal(dom.nodes.get('#hero-actions').children[0].href, '#download');
  assert.equal(dom.nodes.get('#release-content').children.length, 1);
  assert.equal(dom.nodes.get('#release-content').children[0].tagName, 'P');
});

test('beranda memuat region status dan pembaca snapshot', () => {
  const html = read('../index.html');
  assert.match(html, /id="release"/);
  assert.match(html, /id="release-content"/);
  assert.match(html, /href="\.\/site\.css\?design=remake"/);
  assert.match(html, /<script type="module" src="\.\/site\.js\?design=remake"><\/script>/);
  assert.match(read('../site.js'), /fetch\('\.\/release\.json'/);
});

test('tidak ada versi rilis, hash rilis, atau em dash pada berkas situs', () => {
  const files = ['../index.html', '../privacy.html', '../terms.html', '../data-deletion.html', '../site.css', '../site.js', '../favicon.svg'];
  for (const file of files) {
    const source = read(file);
    assert.doesNotMatch(source, /\bv?\d+\.\d+\.\d+\b/, file);
    assert.doesNotMatch(source, /[0-9a-f]{64}/i, file);
    assert.doesNotMatch(source, /\u2014/, file);
  }
});

test('semua tautan internal antarhalaman menuju berkas yang ada', () => {
  for (const page of PAGES) {
    const html = read(page);
    assert.match(html, /href="\.\/site\.css\?design=remake"/, page);
    const targets = [...html.matchAll(/href="(\.\/[^"#]+\.html)"/g)].map((match) => match[1]);
    assert.ok(targets.length >= 3, `terlalu sedikit tautan internal pada ${page}`);
    for (const target of targets) {
      const resolved = fileURLToPath(new URL(target, new URL(page, import.meta.url)));
      assert.doesNotThrow(() => readFileSync(resolved), `${page} menuju ${target}`);
    }
  }
});

test('snapshot awal diterima sebagai unreleased tanpa field rilis', () => {
  const result = validateReleaseSnapshot({
    schemaVersion: 1,
    status: 'unreleased',
    artifacts: []
  });
  assert.equal(result.ok, true);
  assert.deepEqual(result.release, {
    schemaVersion: 1,
    status: 'unreleased',
    artifacts: []
  });
});

test('unreleased ditolak bila membawa artefak atau field rilis', () => {
  const withArtifact = validateReleaseSnapshot({
    schemaVersion: 1,
    status: 'unreleased',
    artifacts: [{ ...TEST_ARTIFACT }]
  });
  assert.equal(withArtifact.ok, false);
  assert.equal(withArtifact.code, 'unreleased.artifacts');

  const withVersion = validateReleaseSnapshot({
    schemaVersion: 1,
    status: 'unreleased',
    artifacts: [],
    version: 'test-only'
  });
  assert.equal(withVersion.ok, false);
  assert.equal(withVersion.code, 'unreleased.fields');
});

test('bentuk dasar snapshot divalidasi', () => {
  assert.equal(validateReleaseSnapshot(null).code, 'root');
  assert.equal(validateReleaseSnapshot([]).code, 'root');
  assert.equal(validateReleaseSnapshot(withoutField(availableFixture(), 'artifacts')).code, 'artifacts');
  assert.equal(validateReleaseSnapshot({ schemaVersion: 2, status: 'unreleased', artifacts: [] }).code, 'schemaVersion');
  assert.equal(validateReleaseSnapshot({ schemaVersion: 1, status: 'draft', artifacts: [] }).code, 'status');
  assert.equal(validateReleaseSnapshot({ schemaVersion: 1, status: 'unreleased' }).code, 'artifacts');
});

test('fixture available lengkap diterima dan dinormalisasi', () => {
  const result = validateReleaseSnapshot(availableFixture());
  assert.equal(result.ok, true);
  assert.equal(result.release.status, STATUS_AVAILABLE);
  assert.equal(result.release.version, 'test-only');
  assert.equal(result.release.sourceCommit, TEST_COMMIT);
  assert.equal(result.release.notesUrl, null);
  assert.equal(result.release.artifacts[0].sha256, TEST_HASH);
  assert.equal(result.release.artifacts[0].sizeBytes, 2048);
});

test('status available memerlukan setiap field wajib', () => {
  const required = ['version', 'tag', 'sourceCommit', 'publishedAt', 'channel', 'releaseUrl'];
  for (const field of required) {
    const result = validateReleaseSnapshot(withoutField(availableFixture(), field));
    assert.equal(result.ok, false, `${field} seharusnya ditolak`);
    assert.equal(result.code, field);
  }

  for (const field of required) {
    const result = validateReleaseSnapshot(availableFixture({ [field]: '   ' }));
    assert.equal(result.ok, false, `${field} kosong seharusnya ditolak`);
    assert.equal(result.code, field);
  }

  const noArtifact = validateReleaseSnapshot(availableFixture({ artifacts: [] }));
  assert.equal(noArtifact.code, 'artifacts');
});

test('commit, waktu, dan hash divalidasi menurut kontrak', () => {
  assert.equal(isFullCommitSha(TEST_COMMIT), true);
  assert.equal(isFullCommitSha('abcdef0'), false);
  assert.equal(isFullCommitSha('z'.repeat(40)), false);
  assert.equal(isSha256(TEST_HASH), true);
  assert.equal(isSha256('c'.repeat(63)), false);
  assert.equal(isIsoTimestamp('1970-01-01T00:00:00Z'), true);
  assert.equal(isIsoTimestamp('kemarin'), false);
  assert.equal(isIsoTimestamp('1970-01-01'), false);

  const badCommit = validateReleaseSnapshot(availableFixture({ sourceCommit: 'abc123' }));
  assert.equal(badCommit.code, 'sourceCommit');
  const badDate = validateReleaseSnapshot(availableFixture({ publishedAt: 'bukan waktu' }));
  assert.equal(badDate.code, 'publishedAt');
});

test('URL rilis dan catatan ditolak bila host atau path tidak resmi', () => {
  const rejected = [
    'http://github.com/zzdevxx/kinglight/releases/tag/test-only',
    'https://evil.example/zzdevxx/kinglight/releases/tag/test-only',
    'https://github.com.evil.example/zzdevxx/kinglight/releases/tag/test-only',
    'https://user@github.com/zzdevxx/kinglight/releases/tag/test-only',
    'https://github.com:443/zzdevxx/kinglight/releases/tag/test-only',
    'https://github.com/other/owner/releases/tag/test-only',
    'https://github.com/zzdevxx/kinglight/tree/main',
    'https://github.com/zzdevxx/kinglight/releases/tag/..%2F..'
  ];

  for (const url of rejected) {
    assert.equal(isOfficialReleaseUrl(url), false, url);
    assert.equal(parseOfficialUrl(url), null, url);
    const result = validateReleaseSnapshot(availableFixture({ releaseUrl: url }));
    assert.equal(result.ok, false, url);
    assert.equal(result.code, 'releaseUrl', url);
  }

  assert.equal(isOfficialReleaseUrl(TEST_RELEASE_URL), true);
  assert.equal(isOfficialNotesUrl(TEST_RELEASE_URL), true);
  assert.equal(isOfficialNotesUrl('https://evil.example/notes'), false);

  const badNotes = validateReleaseSnapshot(availableFixture({ notesUrl: 'https://evil.example/notes' }));
  assert.equal(badNotes.code, 'notesUrl');
  assert.equal(validateReleaseSnapshot(availableFixture({ notesUrl: TEST_RELEASE_URL })).ok, true);
});

test('URL artefak ditolak bila bukan aset GitHub Release Kinglight', () => {
  const rejected = [
    'http://github.com/zzdevxx/kinglight/releases/download/test-only/fixture.bin',
    'https://evil.example/zzdevxx/kinglight/releases/download/test-only/fixture.bin',
    'https://github.com.evil.example/zzdevxx/kinglight/releases/download/test-only/fixture.bin',
    'https://user@github.com/zzdevxx/kinglight/releases/download/test-only/fixture.bin',
    'https://github.com:8080/zzdevxx/kinglight/releases/download/test-only/fixture.bin',
    'https://github.com/zzdevxx/kinglight/releases/tag/test-only',
    'https://github.com/zzdevxx/kinglight/releases/download/test-only',
    'https://github.com/zzdevxx/kinglight/releases/download/test-only/../../fixture.bin',
    'https://github.com/other/owner/releases/download/test-only/fixture.bin'
  ];

  for (const url of rejected) {
    assert.equal(isOfficialAssetUrl(url), false, url);
    const result = validateArtifact({ ...TEST_ARTIFACT, url }, 0);
    assert.equal(result.ok, false, url);
    assert.equal(result.code, 'artifacts[0].url', url);
  }

  assert.equal(isOfficialAssetUrl(TEST_ASSET_URL), true);
  const result = validateReleaseSnapshot(
    availableFixture({
      artifacts: [{ ...TEST_ARTIFACT, url: 'https://evil.example/fixture.bin' }]
    })
  );
  assert.equal(result.code, 'artifacts[0].url');
});

test('field artefak wajib bertipe dan berukuran sesuai kontrak', () => {
  const cases = [
    [null, 'artifacts[0]'],
    [{ ...TEST_ARTIFACT, platform: '' }, 'artifacts[0].platform'],
    [{ ...TEST_ARTIFACT, arch: undefined }, 'artifacts[0].arch'],
    [{ ...TEST_ARTIFACT, fileName: 12 }, 'artifacts[0].fileName'],
    [{ ...TEST_ARTIFACT, sizeBytes: -1 }, 'artifacts[0].sizeBytes'],
    [{ ...TEST_ARTIFACT, sizeBytes: 1.5 }, 'artifacts[0].sizeBytes'],
    [{ ...TEST_ARTIFACT, sizeBytes: '2048' }, 'artifacts[0].sizeBytes'],
    [{ ...TEST_ARTIFACT, sha256: 'abc' }, 'artifacts[0].sha256']
  ];

  for (const [artifact, code] of cases) {
    const result = validateArtifact(artifact, 0);
    assert.equal(result.ok, false, code);
    assert.equal(result.code, code);
    assert.ok(result.reason.length > 0);
  }

  const duplicate = validateReleaseSnapshot({
    ...availableFixture(),
    artifacts: [{ ...TEST_ARTIFACT }, { ...TEST_ARTIFACT, fileName: 'other.exe' }]
  });
  assert.equal(duplicate.code, 'artifacts[1].url');
});

test('pembantu format menghasilkan teks yang stabil', () => {
  assert.equal(formatBytes(0), '0 B');
  assert.equal(formatBytes(1023), '1023 B');
  assert.equal(formatBytes(1024), '1.0 KB');
  assert.equal(formatBytes(1536), '1.5 KB');
  assert.equal(formatBytes(1048576), '1.0 MB');
  assert.equal(formatBytes(-1), '');
  assert.equal(shortCommit(TEST_COMMIT), 'abcdef0');
  assert.equal(formatPublishedAt('1970-01-01T00:00:00Z'), '1970-01-01 00:00 UTC');
  assert.equal(formatPublishedAt('tidak valid'), '');
});

test('pemilih unduhan memprioritaskan installer dan mengenali berkas portable', () => {
  const both = selectDownloadArtifacts([TEST_PORTABLE, TEST_INSTALLER]);
  assert.equal(both.installer.fileName, TEST_INSTALLER.fileName);
  assert.equal(both.portable.fileName, TEST_PORTABLE.fileName);
  assert.equal(both.primary.fileName, TEST_INSTALLER.fileName);

  const portableOnly = selectDownloadArtifacts([TEST_PORTABLE]);
  assert.equal(portableOnly.installer, null);
  assert.equal(portableOnly.portable.fileName, TEST_PORTABLE.fileName);
  assert.equal(portableOnly.primary.fileName, TEST_PORTABLE.fileName);

  assert.equal(selectDownloadArtifacts([]).primary, null);
  assert.equal(selectDownloadArtifacts(null).primary, null);
});

test('beranda memakai screenshot asli, hidden global, dan fallback yang jujur', () => {
  const html = read('../index.html');
  const imgTag = html.match(/<img[\s\S]*?id="simulator-screenshot"[\s\S]*?>/)?.[0] ?? '';
  assert.match(imgTag, /src="\.\/assets\/simulator\.webp"/);
  assert.match(imgTag, /\bhidden\b/);
  assert.match(html, /id="simulator-fallback"/);
  assert.match(html, /Preview could not be displayed\. Try reloading the page\./);
  assert.doesNotMatch(html, /Letakkan berkas|sebelum halaman dipublikasikan/);
  assert.doesNotMatch(html, /onerror\s*=/i);
  assert.match(read('../site.css'), /\[hidden\]\s*\{\s*display:\s*none\s*!important;?\s*\}/);
  assert.match(read('../site.js'), /initScreenshot/);
});

test('state gambar sukses dan gagal hanya menampilkan satu visual', () => {
  const pending = screenshotRoot();
  initScreenshot(pending.root);
  assert.equal(pending.image.hidden, true);
  assert.equal(pending.fallback.hidden, false);
  pending.fire('error');
  assert.equal(pending.image.hidden, true);
  assert.equal(pending.fallback.hidden, false);
  pending.fire('load');
  assert.equal(pending.image.hidden, false);
  assert.equal(pending.fallback.hidden, true);

  const ready = screenshotRoot({ complete: true, naturalWidth: 1280 });
  initScreenshot(ready.root);
  assert.equal(ready.image.hidden, false);
  assert.equal(ready.fallback.hidden, true);

  const broken = screenshotRoot({ complete: true, naturalWidth: 0 });
  initScreenshot(broken.root);
  assert.equal(broken.image.hidden, true);
  assert.equal(broken.fallback.hidden, false);
});

test('hero memakai unduhan tervalidasi dan tidak memasang tautan biner sebelum tersedia', () => {
  const html = read('../index.html');
  const heroActions = html.match(/<div id="hero-actions"[\s\S]*?<\/div>/)?.[0] ?? '';
  assert.match(heroActions, /href="#download"/);
  assert.doesNotMatch(heroActions, /href="https:\/\//);
  assert.doesNotMatch(heroActions, /Pilih installer/);

  const js = read('../site.js');
  assert.match(js, /renderHeroActions/);
  assert.match(js, /'Download for Windows'/);
  assert.match(js, /'Portable build'/);
  assert.match(js, /selection\.installer === selection\.primary/);
  assert.match(js, /primary\.url/);
});

test('copy beranda fokus pada produk dan alur simulator yang sebenarnya', () => {
  const html = read('../index.html');
  assert.match(html, /Rehearse lighting shows on a virtual console\. Preview beam fans and Shapes before sending Art-Net\./);
  assert.match(html, /Run the installer, or extract the portable archive and launch <code>Kinglight\.exe<\/code>\./);
  assert.match(html, /Open the full console deck, select a Shape, then press Play Shape\./);
  assert.match(html, /Adjust size, speed, and spread\. Art-Net output is optional for physical fixtures\./);

  const walkthrough = section(html, 'walkthrough', 'requirements');
  assert.doesNotMatch(walkthrough, /Get-FileHash|UDP 6454|release\.json|site\.js|snapshot|database/i);
  const requirements = section(html, 'requirements', 'sources-title');
  assert.match(requirements, /Microsoft Edge WebView2 Runtime/);
  assert.match(requirements, /Optional Art-Net for physical lighting nodes/);
  assert.doesNotMatch(requirements, /UDP 6454|database|snapshot|release\.json/i);
});

test('pemeriksaan checksum hanya berada di rincian rilis', () => {
  const walkthrough = section(read('../index.html'), 'walkthrough', 'requirements');
  assert.doesNotMatch(walkthrough, /Get-FileHash/);
  assert.match(read('../site.js'), /Get-FileHash filename -Algorithm SHA256/);
});

test('rincian rilis dan hash berada di dalam details yang tertutup', () => {
  const html = read('../index.html');
  assert.match(html, /id="release-content"/);
  assert.doesNotMatch(html, /<details[^>]*open/i);
  const js = read('../site.js');
  assert.match(js, /element\('details', 'details'\)/);
  assert.match(js, /Release details and SHA-256/);
  assert.match(js, /Copy SHA-256/);
});

test('bingkai screenshot tidak memakai perangkat keras tiruan', () => {
  const html = read('../index.html');
  const css = read('../site.css');
  assert.match(html, /class="screenshot-frame"/);
  assert.doesNotMatch(html, /console-frame|console-rail|rail-tick|KINGLIGHT \/ SIMULATOR|rail-unit/i);
  assert.match(css, /\.screenshot-frame\s*\{/);
  assert.doesNotMatch(css, /console-frame|rail-tick|box-shadow:\s*8px 8px 0/i);
});

test('font display self-hosted memakai lisensi yang disertakan', () => {
  const css = read('../site.css');
  assert.match(css, /@font-face/);
  assert.match(css, /font-family:\s*"Barlow Condensed"/);
  assert.match(css, /BarlowCondensed-Bold\.ttf/);
  assert.match(css, /letter-spacing:\s*-0\.04em/);
  assert.doesNotMatch(css, /Bahnschrift|DIN Alternate|letter-spacing:\s*-0\.05em/);
  assert.ok(existsSync(fileURLToPath(new URL('../assets/fonts/BarlowCondensed-Bold.ttf', import.meta.url))));
  assert.match(read('../assets/fonts/OFL.txt'), /SIL OPEN FONT LICENSE Version 1\.1/i);
});

test('suffix tab baru hanya untuk tautan eksternal luar zzdree, sementara tombol Home tetap satu tab', () => {
  for (const page of PAGES) {
    const anchors = [...read(page).matchAll(/<a\b[^>]*href="https:\/\/[^"]+"[^>]*>[\s\S]*?<\/a>/g)].map((match) => match[0]);
    for (const anchor of anchors) {
      if (/href="https:\/\/zzdree\.my\.id\/home"/.test(anchor)) {
        assert.doesNotMatch(anchor, /target="_blank"/, `${page} Home tidak boleh buka tab baru: ${anchor}`);
        assert.doesNotMatch(anchor, /membuka tab baru/i, `${page} Home tidak boleh memakai suffix tab baru: ${anchor}`);
        continue;
      }
      assert.match(anchor, /target="_blank"/, `${page}: ${anchor}`);
      assert.match(anchor, /rel="noopener noreferrer"/, `${page}: ${anchor}`);
      assert.match(anchor, /<span class="sr-only">, opens in new tab<\/span>/, `${page}: ${anchor}`);
      const visible = anchor.replace(/<span class="sr-only">[\s\S]*?<\/span>/g, '');
      assert.doesNotMatch(visible, /new tab/i, `${page}: ${anchor}`);
    }
  }
  const js = read('../site.js');
  assert.match(js, /element\('span', 'sr-only', ', opens in new tab'\)/);
  assert.doesNotMatch(js, /Download \$\{[^}]+\}, new tab|Portable build, new tab|Open GitHub Release, new tab/);
});

test('tiga hukum privasi tersedia dan memakai chroma yang sama', () => {
  for (const page of ['../privacy.html', '../terms.html', '../data-deletion.html']) {
    const html = read(page);
    assert.match(html, /class="wordmark"/, page);
    assert.match(html, /id="main"/, page);
    assert.match(html, /class="[^"]*\blegal-main\b/, page);
    assert.match(html, /class="site-footer"/, page);
  }
});

test('semua halaman memakai skema warna dual dark/light dan kontrak lima keadaan', () => {
  for (const page of PAGES) {
    const html = read(page);
    assert.match(html, /<meta name="color-scheme" content="dark light">/, page);
    assert.match(html, /localStorage\.getItem\('zzdree-theme'\)/, page);
    assert.match(html, /<script type="module" src="\.\/site\.js\?design=remake"><\/script>/, page);
  }
  const css = read('../site.css');
  assert.match(css, /color-scheme:\s*dark;/);
  assert.match(css, /color-scheme:\s*light;/);
  assert.match(css, /html\.light\s*\{/);
  assert.match(css, /--bg:\s*#040814;/);
  assert.match(css, /--bg:\s*#f3f6fc;/);
  assert.match(css, /--console:\s*#091b56;/);
  assert.match(css, /--console:\s*#ffffff;/);
  assert.match(css, /--accent:\s*#6e9df8;/);
  assert.match(css, /--accent:\s*#1d4ed8;/);
  assert.match(css, /--ink:\s*#f1f5ff;/);
  assert.match(css, /--ink:\s*#0a1333;/);
  assert.match(css, /font-variant-numeric:\s*tabular-nums;/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /\.btn:hover/);
  assert.match(css, /\.btn:active/);
  assert.match(css, /\.btn:disabled/);

  const svg = read('../favicon.svg');
  assert.match(svg, /#06123c/);
  assert.match(svg, /#091b56/);
  assert.match(svg, /#6e9df8/);
});

test('beranda memuat canonical URL zzdree dan dimensi screenshot 1440x810', () => {
  const html = read('../index.html');
  assert.match(html, /<link rel="canonical" href="https:\/\/zzdree\.my\.id\/kinglight\/">/);
  const imgTag = html.match(/<img[\s\S]*?id="simulator-screenshot"[\s\S]*?>/)?.[0] ?? '';
  assert.match(imgTag, /\bwidth="1440"/);
  assert.match(imgTag, /\bheight="810"/);
  assert.doesNotMatch(html, /\bbtn-quiet\b/);
  assert.doesNotMatch(read('../site.js'), /\bbtn-quiet\b/);
});

test('semua halaman memuat lang=en, tautan Home satu-tab, header seragam, canonical URL, dan lintas ekosistem di footer', () => {
  const canonicals = new Map([
    ['../index.html', 'https://zzdree.my.id/kinglight/'],
    ['../privacy.html', 'https://zzdree.my.id/kinglight/privacy.html'],
    ['../terms.html', 'https://zzdree.my.id/kinglight/terms.html'],
    ['../data-deletion.html', 'https://zzdree.my.id/kinglight/data-deletion.html']
  ]);

  for (const page of PAGES) {
    const html = read(page);
    assert.match(html, /<html lang="en">/, page);
    const canonical = canonicals.get(page);
    assert.ok(canonical, page);
    assert.ok(html.includes(`<link rel="canonical" href="${canonical}">`), `${page} canonical`);

    const header = html.match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? '';
    const footer = html.match(/<footer\b[\s\S]*?<\/footer>/)?.[0] ?? '';
    const ecosystem = footer.match(/<nav class="footer-ecosystem"[\s\S]*?<\/nav>/)?.[0] ?? '';
    assert.match(header, /href="https:\/\/zzdree\.my\.id\/home">Home<\/a>/, `${page} header Home`);
    assert.match(header, /<div class="header-actions">[\s\S]*?Home[\s\S]*?Download[\s\S]*?<\/div>/, `${page} header actions`);
    assert.match(ecosystem, /href="https:\/\/zzdree\.my\.id\/home">Home<\/a>/, `${page} footer Home`);
    assert.doesNotMatch(html, /Hub \/home|Hub zzdree/, `${page} tidak boleh memakai label Hub lama`);
    assert.match(ecosystem, /href="https:\/\/zzdree\.my\.id\/banklycs\/"/, `${page} footer banklycs`);
    assert.match(ecosystem, /href="https:\/\/zzdree\.my\.id\/zzluxora\/"/, `${page} footer zzluxora`);
    assert.match(ecosystem, /href="https:\/\/zzdree\.my\.id\/in26\/"/, `${page} footer in26`);
    assert.match(footer, /href="\.\/privacy\.html"/, `${page} footer privacy`);
    assert.match(footer, /href="\.\/terms\.html"/, `${page} footer terms`);
    assert.match(footer, /href="\.\/data-deletion\.html"/, `${page} footer data-deletion`);
  }
});

test('header tiga zona terpadu tersedia di seluruh halaman dan CSS grid', () => {
  const css = read('../site.css');
  assert.match(css, /grid-template-columns:\s*minmax\(0,\s*1fr\)\s+auto\s+minmax\(0,\s*1fr\)/);
  assert.match(css, /\.site-nav\.is-open\s*\{/);

  for (const page of PAGES) {
    const html = read(page);
    const header = html.match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? '';
    assert.match(header, /class="wordmark"/, page);
    assert.match(header, /id="site-nav"/, page);
    assert.match(header, /class="header-right"/, page);
    assert.match(header, /class="header-actions"/, page);
    assert.match(header, /class="header-controls"/, page);
    assert.match(header, /id="theme-toggle"/, page);
    assert.match(header, /id="nav-toggle"/, page);
    assert.match(header, /aria-controls="site-nav"/, page);
  }
});

test('beranda memuat tautan sumber GitHub Releases Terbaru dan Source ZIP', () => {
  const html = read('../index.html');
  assert.match(html, /href="https:\/\/github\.com\/zzdevxx\/kinglight\/releases\/latest"/);
  assert.match(html, /href="https:\/\/github\.com\/zzdevxx\/kinglight\/archive\/refs\/heads\/main\.zip"/);
});

test('directDownloadUrl dan mergeWorkerRelease membangun rilis terbaru dengan aman', () => {
  assert.equal(
    directDownloadUrl('v0.2.0', 'Kinglight_0.2.0_x64-setup.exe'),
    'https://zzdree.my.id/kinglight/download/Kinglight_0.2.0_x64-setup.exe?tag=v0.2.0'
  );
  assert.equal(directDownloadUrl('', 'a.exe'), '');
  assert.equal(compareReleaseTags('v0.3.0', 'v0.2.0'), 1);
  assert.equal(compareReleaseTags('v0.2.0', 'v0.2.0'), 0);
  assert.equal(compareReleaseTags('v0.2.0-rc.1', 'v0.2.0'), -1);

  const baseline = availableFixture({ version: '0.2.0', tag: 'v0.2.0' });
  const newerWorker = {
    app: 'kinglight',
    tag: 'v0.3.0',
    assets: [
      { name: 'Kinglight_0.3.0_x64-setup.exe', size: 2200000, sha256: 'e'.repeat(64) },
      { name: 'Kinglight_0.3.0_x64-portable.zip', size: 2400000, sha256: 'f'.repeat(64) }
    ]
  };
  const merged = mergeWorkerRelease(baseline, newerWorker);
  assert.equal(merged.tag, 'v0.3.0');
  assert.equal(merged.version, '0.3.0');
  assert.equal(merged.releaseUrl, 'https://github.com/zzdevxx/kinglight/releases/tag/v0.3.0');
  assert.equal(merged.artifacts.length, 2);
  assert.equal(merged.artifacts[0].sha256, 'e'.repeat(64));

  const olderWorker = {
    app: 'kinglight',
    tag: 'v0.1.0',
    assets: [{ name: 'Kinglight_0.1.0_x64-setup.exe', size: 1000, sha256: 'a'.repeat(64) }]
  };
  assert.equal(mergeWorkerRelease(baseline, olderWorker), baseline);
  assert.equal(mergeWorkerRelease(baseline, null), baseline);
});

test('initPortal merender Direct download dan Unduh via GitHub dari snapshot terbaru', async () => {
  const dom = portalDom();
  const previousDocument = globalThis.document;
  const previousFetch = globalThis.fetch;
  globalThis.document = dom.document;

  const baseline = availableFixture({
    version: '0.2.0',
    tag: 'v0.2.0',
    releaseUrl: 'https://github.com/zzdevxx/kinglight/releases/tag/v0.2.0',
    artifacts: [{ ...TEST_INSTALLER, url: 'https://github.com/zzdevxx/kinglight/releases/download/v0.2.0/Kinglight_setup.exe' }]
  });
  globalThis.fetch = async (url) => {
    if (String(url).includes('/kinglight/sha256')) {
      return {
        ok: true,
        async json() {
          return {
            app: 'kinglight',
            tag: 'v0.3.0',
            assets: [
              { name: 'Kinglight_0.3.0_x64-setup.exe', size: 3000000, sha256: 'e'.repeat(64) }
            ]
          };
        }
      };
    }
    return {
      ok: true,
      async json() {
        return baseline;
      }
    };
  };

  try {
    await initPortal(dom.root);
  } finally {
    if (previousDocument === undefined) {
      delete globalThis.document;
    } else {
      globalThis.document = previousDocument;
    }
    globalThis.fetch = previousFetch;
  }

  assert.equal(dom.nodes.get('#release').dataset.state, 'available');
  assert.equal(dom.nodes.get('#release-title').textContent, 'Version 0.3.0');
  const heroHrefs = dom.nodes.get('#hero-actions').children.map((node) => node.href);
  assert.ok(heroHrefs.includes('https://github.com/zzdevxx/kinglight/releases/download/v0.3.0/Kinglight_0.3.0_x64-setup.exe'));
  assert.ok(heroHrefs.includes('https://zzdree.my.id/kinglight/download/Kinglight_0.3.0_x64-setup.exe?tag=v0.3.0'));

  const releaseChildren = dom.nodes.get('#release-content').children;
  const actionsNode = releaseChildren.find((node) => node.className === 'release-actions');
  assert.ok(actionsNode);
  const actionLabels = actionsNode.children.map((node) => node.children[0]);
  assert.ok(actionLabels.includes('Direct download'));
  assert.ok(actionLabels.includes('Open GitHub Release'));
});

test('initTheme mengelola class tema, tombol toggle, dan fallback localStorage', () => {
  const store = new Map();
  const storage = {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, val) => store.set(key, String(val))
  };
  const classes = new Set(['dark']);
  const icon = { textContent: '' };
  const listeners = new Map();
  const toggleBtn = {
    attributes: new Map(),
    setAttribute(k, v) { this.attributes.set(k, v); },
    querySelector(sel) { return sel === '.theme-icon' ? icon : null; },
    addEventListener(type, fn) { listeners.set(type, fn); }
  };
  const root = {
    documentElement: {
      classList: {
        contains: (c) => classes.has(c),
        add: (c) => classes.add(c),
        remove: (...list) => list.forEach((c) => classes.delete(c))
      }
    },
    querySelector(sel) {
      return sel === '#theme-toggle' ? toggleBtn : null;
    }
  };

  assert.equal(getStoredTheme(storage), 'dark');
  initTheme(root, storage);
  assert.equal(toggleBtn.attributes.get('aria-pressed'), 'false');
  assert.equal(icon.textContent, '☀');

  listeners.get('click')();
  assert.equal(classes.has('light'), true);
  assert.equal(classes.has('dark'), false);
  assert.equal(store.get(THEME_STORAGE_KEY), 'light');
  assert.equal(toggleBtn.attributes.get('aria-pressed'), 'true');
  assert.equal(icon.textContent, '☾');

  listeners.get('click')();
  assert.equal(classes.has('dark'), true);
  assert.equal(store.get(THEME_STORAGE_KEY), 'dark');

  const brokenStorage = {
    getItem() { throw new Error('blocked'); },
    setItem() { throw new Error('blocked'); }
  };
  assert.equal(getStoredTheme(brokenStorage), 'dark');
  assert.equal(applyTheme('light', root, brokenStorage), 'light');
});

test('initNav membuka drawer, menutup pada klik tautan/luar/Escape, dan mengembalikan fokus', () => {
  const navClasses = new Set();
  const toggleAttrs = new Map();
  const toggleListeners = new Map();
  const navListeners = new Map();
  const rootListeners = new Map();
  let focused = false;

  const linkNode = { tagName: 'A', closest: (s) => (s === 'a' ? linkNode : null) };
  const outsideNode = { tagName: 'DIV' };

  const toggle = {
    setAttribute(k, v) { toggleAttrs.set(k, v); },
    addEventListener(type, fn) { toggleListeners.set(type, fn); },
    contains(el) { return el === toggle; },
    focus() { focused = true; }
  };
  const nav = {
    classList: {
      toggle(cls, force) {
        if (force) navClasses.add(cls);
        else navClasses.delete(cls);
      }
    },
    addEventListener(type, fn) { navListeners.set(type, fn); },
    contains(el) { return el === nav || el === linkNode; }
  };
  const root = {
    querySelector(sel) {
      if (sel === '#nav-toggle') return toggle;
      if (sel === '#site-nav') return nav;
      return null;
    },
    addEventListener(type, fn) { rootListeners.set(type, fn); }
  };

  initNav(root, null);
  toggleListeners.get('click')();
  assert.equal(navClasses.has('is-open'), true);
  assert.equal(toggleAttrs.get('aria-expanded'), 'true');

  navListeners.get('click')({ target: linkNode });
  assert.equal(navClasses.has('is-open'), false);
  assert.equal(toggleAttrs.get('aria-expanded'), 'false');

  toggleListeners.get('click')();
  assert.equal(navClasses.has('is-open'), true);
  rootListeners.get('click')({ target: outsideNode });
  assert.equal(navClasses.has('is-open'), false);

  toggleListeners.get('click')();
  assert.equal(navClasses.has('is-open'), true);
  rootListeners.get('keydown')({ key: 'Escape' });
  assert.equal(navClasses.has('is-open'), false);
  assert.equal(focused, true);
});

test('semua halaman memuat Google Fonts DM Sans + JetBrains Mono dan palet Dark Blue Ocean dengan efek glass', () => {
  for (const page of PAGES) {
    const html = read(page);
    assert.match(html, /fonts\.googleapis\.com\/css2\?family=DM\+Sans:wght@400;500;600;700&family=JetBrains\+Mono:wght@500;600;700&display=swap/, page);
  }

  const css = read('../site.css');
  assert.match(css, /--font-body:\s*"DM Sans",/);
  assert.match(css, /--font-mono:\s*"JetBrains Mono",/);
  assert.match(css, /--ocean:\s*#38bdf8;/);
  assert.match(css, /--ocean-deep:\s*#021330;/);
  assert.match(css, /--ocean-glow:/);
  assert.match(css, /backdrop-filter:\s*blur\(14px\)\s*saturate\(140%\)/);
  assert.match(css, /backdrop-filter:\s*blur\(10px\)/);
  assert.match(css, /linear-gradient\(135deg,\s*#6e9df8\s+0%,\s*#38bdf8\s+100%\)/);
  assert.match(css, /linear-gradient\(135deg,\s*#1d4ed8\s+0%,\s*#0369a1\s+100%\)/);
  assert.match(css, /@media\s*\(hover:\s*hover\)\s*and\s*\(pointer:\s*fine\)/);
  assert.match(css, /scale\(0\.985\)/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});

test('initReveal mengatur stagger 40ms, IntersectionObserver, dan fallback prefers-reduced-motion', () => {
  const makeRevealNode = (classes, parentNode) => {
    const cls = new Set(classes);
    const props = new Map();
    return {
      parentNode,
      dataset: {},
      style: {
        setProperty(k, v) { props.set(k, v); },
        getPropertyValue(k) { return props.get(k) ?? ''; }
      },
      classList: {
        contains: (c) => cls.has(c),
        add: (c) => cls.add(c)
      }
    };
  };

  const listParent = {};
  const sectionNode = makeRevealNode(['section'], {});
  const step1 = makeRevealNode([], listParent);
  const step2 = makeRevealNode([], listParent);
  const step3 = makeRevealNode([], listParent);
  const docClasses = new Set();
  const observed = [];
  const unobserved = [];
  let observerCallback = null;

  class MockObserver {
    constructor(cb) {
      observerCallback = cb;
    }
    observe(target) {
      observed.push(target);
    }
    unobserve(target) {
      unobserved.push(target);
    }
    disconnect() {}
  }

  const root = {
    documentElement: {
      classList: {
        add: (c) => docClasses.add(c)
      }
    },
    querySelectorAll() {
      return [sectionNode, step1, step2, step3];
    }
  };

  const win = {
    IntersectionObserver: MockObserver,
    matchMedia: () => ({ matches: false })
  };

  const observer = initReveal(root, win);
  assert.ok(observer);
  assert.equal(docClasses.has('has-reveal'), true);
  assert.equal(observed.length, 4);
  assert.equal(sectionNode.style.getPropertyValue('--reveal-delay'), '0ms');
  assert.equal(step1.style.getPropertyValue('--reveal-delay'), '0ms');
  assert.equal(step2.style.getPropertyValue('--reveal-delay'), '40ms');
  assert.equal(step3.style.getPropertyValue('--reveal-delay'), '80ms');

  observerCallback([{ isIntersecting: true, target: step2 }], observer);
  assert.equal(step2.classList.contains('is-revealed'), true);
  assert.deepEqual(unobserved, [step2]);

  const dynamicRow = makeRevealNode(['artifact-row'], {});
  const rootWithRow = {
    querySelectorAll: () => [dynamicRow]
  };
  observeRevealElements(rootWithRow, win);
  assert.equal(observed.includes(dynamicRow), true);

  const reducedNode = makeRevealNode(['section'], {});
  const reducedDocClasses = new Set();
  const reducedRoot = {
    documentElement: { classList: { add: (c) => reducedDocClasses.add(c) } },
    querySelectorAll: () => [reducedNode]
  };
  const reducedWin = {
    IntersectionObserver: MockObserver,
    matchMedia: () => ({ matches: true })
  };
  assert.equal(initReveal(reducedRoot, reducedWin), null);
  assert.equal(reducedDocClasses.has('has-reveal'), false);
  assert.equal(reducedNode.classList.contains('is-revealed'), true);
});

test('URL artefak wajib mengikat tag rilis dan nama berkas', () => {
  const wrongTag = validateReleaseSnapshot(availableFixture({
    artifacts: [{
      ...TEST_ARTIFACT,
      url: 'https://github.com/zzdevxx/kinglight/releases/download/v9.9.9/fixture.exe'
    }]
  }));
  assert.equal(wrongTag.ok, false);
  assert.equal(wrongTag.code, 'artifacts[0].url');

  const wrongFile = validateReleaseSnapshot(availableFixture({
    artifacts: [{
      ...TEST_ARTIFACT,
      url: 'https://github.com/zzdevxx/kinglight/releases/download/test-only/other.exe'
    }]
  }));
  assert.equal(wrongFile.ok, false);
  assert.equal(wrongFile.code, 'artifacts[0].url');

  const wrongReleaseTag = validateReleaseSnapshot(availableFixture({
    releaseUrl: 'https://github.com/zzdevxx/kinglight/releases/tag/v9.9.9'
  }));
  assert.equal(wrongReleaseTag.ok, false);
  assert.equal(wrongReleaseTag.code, 'releaseUrl');
});

