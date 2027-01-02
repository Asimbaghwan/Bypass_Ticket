import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const read = (rel) => readFileSync(join(root, rel), 'utf8');
const resolveWeb = (entry) => {
  if (entry === './') return resolve(root, 'www');
  return resolve(root, 'www', entry.replace(/^\.\//, ''));
};

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: Boolean(ok), detail: detail || '' });
}

function main() {
  const pkg = JSON.parse(read('package.json'));
  const sw = read('www/sw.js');
  const html = read('www/index.html');
  const dom = read('www/js/dom.js');
  const mainJs = read('www/js/main.js');
  const authJs = read('www/js/auth.js');
  const batchJs = read('www/js/batch.js');
  const configJs = read('www/js/config.js');
  const readme = read('README.md');
  const privacy = read('www/privacy.html');
  const terms = read('www/terms.html');
  const manifestRaw = read('www/manifest.webmanifest');

  let manifest = null;
  try {
    manifest = JSON.parse(manifestRaw);
  } catch {
    manifest = null;
  }

  // Service worker version and precache are read dynamically so bumps only need one edit.
  const swVersionMatch = /const\s+VERSION\s*=\s*['"]([^'"]+)['"]/.exec(sw);
  const swVersion = swVersionMatch ? swVersionMatch[1] : null;
  const precacheBlock = /const\s+PRECACHE\s*=\s*\[([\s\S]*?)\];/.exec(sw);
  const precache = precacheBlock
    ? [...precacheBlock[1].matchAll(/['"]([^'"]+)['"]/g)].map((match) => match[1])
    : [];

  check('package.json has a version', /^\d+\.\d+\.\d+/.test(pkg.version || ''), pkg.version || 'missing');
  check('package.json exposes a test script', Boolean(pkg.scripts && pkg.scripts.test));

  const androidGradle = read('android/app/build.gradle');
  const iosProject = read('ios/App/App.xcodeproj/project.pbxproj');
  const androidVersion = /versionName\s+"([^"]+)"/.exec(androidGradle);
  const iosVersions = [...iosProject.matchAll(/MARKETING_VERSION\s*=\s*([^;]+);/g)].map((match) => match[1].trim());
  check(
    'Android versionName matches package.json',
    Boolean(androidVersion && androidVersion[1] === pkg.version),
    androidVersion ? androidVersion[1] : 'missing',
  );
  check(
    'iOS MARKETING_VERSION matches package.json',
    iosVersions.length > 0 && iosVersions.every((version) => version === pkg.version),
    [...new Set(iosVersions)].join(', ') || 'missing',
  );
  check(
    'index.html defines a Content-Security-Policy',
    /<meta\s+http-equiv=["']Content-Security-Policy["']/i.test(html),
  );
  check('sw.js defines a VERSION', Boolean(swVersion), swVersion || 'missing');
  check('sw.js VERSION uses bypass-vN format', Boolean(swVersion && /^bypass-v\d+$/.test(swVersion)));
  check(
    'sw.js VERSION is documented in README',
    Boolean(swVersion && readme.includes(`\`${swVersion}\``)),
  );
  check(
    'README references current package version',
    readme.includes(`v${pkg.version}`),
    `v${pkg.version}`,
  );
  check('sw.js PRECACHE list is parseable', precache.length > 0, `${precache.length} entries`);
  const missingPrecache = precache.filter((entry) => !existsSync(resolveWeb(entry)));
  check(
    'all precached files exist',
    missingPrecache.length === 0,
    missingPrecache.join(', ') || `${precache.length} files`,
  );
  check(
    'README matches precache count',
    precache.length > 0 && readme.includes(`${precache.length} precached entries`),
    `${precache.length} precached entries`,
  );

  const jsFiles = readdirSync(join(root, 'www/js')).filter((file) => file.endsWith('.js'));
  const missingJsPrecache = jsFiles.filter((file) => !precache.includes(`./js/${file}`));
  check(
    'every www/js module is precached',
    missingJsPrecache.length === 0,
    missingJsPrecache.join(', ') || `${jsFiles.length} modules`,
  );

  // Only the root and index.html navigations may overwrite the cached app shell.
  check(
    'service worker caches only root/index as app shell',
    /function\s+isAppShellNavigation\s*\(/.test(sw) &&
      /isAppShellNavigation\(url\)/.test(sw) &&
      /url\.pathname/.test(sw) &&
      /cache\.put\('\.\/index\.html', copy\)/.test(sw),
  );

  check('manifest.webmanifest is valid JSON', manifest !== null);
  check('manifest has an icons array', Array.isArray(manifest && manifest.icons) && manifest.icons.length > 0);
  const missingIcons = ((manifest && manifest.icons) || [])
    .map((icon) => icon && icon.src)
    .filter((src) => src && !existsSync(resolve(root, 'www', src.replace(/^\.?\//, ''))));
  check(
    'manifest icon files exist',
    missingIcons.length === 0,
    missingIcons.join(', ') || `${((manifest && manifest.icons) || []).length} icons`,
  );

  const requiredHtmlIds = [
    'installModal',
    'installLoginBtn',
    'installNavBtn',
    'installAppBtn',
    'installGrid',
    'demoLoginBtn',
    'googleSignInTrigger',
    'buttonDiv',
    'googleHelp',
    'helpModal',
    'batchModal',
    'batchClear',
  ];
  const missingHtmlIds = requiredHtmlIds.filter(
    (id) => !new RegExp(`id=["']${id}["']`).test(html),
  );
  check(
    'required landing/modal elements exist in index.html',
    missingHtmlIds.length === 0,
    missingHtmlIds.join(', ') || `${requiredHtmlIds.length} ids`,
  );

  const domIds = [...dom.matchAll(/byId\(['"]([^'"]+)['"]\)/g)].map((match) => match[1]);
  const missingDomIds = domIds.filter((id) => !new RegExp(`id=["']${id}["']`).test(html));
  check(
    'every dom.js id exists in index.html',
    missingDomIds.length === 0,
    missingDomIds.join(', ') || `${domIds.length} ids`,
  );
  check(
    'batchCloseReset dead code removed',
    !/\bbatchCloseReset\b/.test(dom + batchJs + html),
  );

  const externalFonts = /fonts\.(?:googleapis|gstatic)\.com/;
  check(
    'privacy.html uses bundled fonts',
    !externalFonts.test(privacy) && privacy.includes('./css/fonts.css'),
  );
  check(
    'terms.html uses bundled fonts',
    !externalFonts.test(terms) && terms.includes('./css/fonts.css'),
  );

  check(
    'index.html has no hardcoded Google Identity script',
    !/<script[^>]+accounts\.google\.com/.test(html),
  );
  check(
    'main.js does not initialize Google on page load',
    !/^configureGoogleSignIn\(\)\s*;/m.test(mainJs),
  );
  check(
    'auth.js lazy-loads Google Identity Services',
    /function\s+loadGoogleIdentityScript\s*\(/.test(authJs) &&
      /googleSignInTrigger/.test(authJs) &&
      /dataset\.googleIdentity/.test(authJs),
  );
  check(
    'demo mode is wired without Google',
    /DEMO_MODE_KEY/.test(configJs) &&
      /startDemoSession/.test(authJs) &&
      /id="demoLoginBtn"/.test(html),
  );

  const deployWorkflow = read('.github/workflows/deploy-pages.yml');
  const ciWorkflowPath = join(root, '.github/workflows/ci.yml');
  const ciWorkflow = existsSync(ciWorkflowPath) ? readFileSync(ciWorkflowPath, 'utf8') : '';
  check(
    'Pages deploy builds CSS before uploading www',
    /npm run build:css/.test(deployWorkflow) &&
      deployWorkflow.indexOf('npm run build:css') < deployWorkflow.indexOf('upload-pages-artifact'),
  );
  check('Pages deploy runs npm test', /npm test/.test(deployWorkflow));
  check(
    'CI workflow exists and runs npm test on push/pull_request',
    /pull_request/.test(ciWorkflow) && /npm test/.test(ciWorkflow),
  );
  check(
    'CI workflow runs the headless smoke test',
    /npm run test:smoke/.test(ciWorkflow),
  );

  const localImages = [...readme.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)]
    .map((match) => match[1].trim())
    .filter((src) => !/^https?:\/\//i.test(src));
  const missingImages = localImages.filter((src) => !existsSync(resolve(root, src)));
  check(
    'README local image assets exist',
    localImages.length > 0 && missingImages.length === 0,
    missingImages.join(', ') || `${localImages.length} images`,
  );

  check(
    'compiled CSS exists',
    existsSync(resolve(root, 'www/css/styles.css')) &&
      statSync(resolve(root, 'www/css/styles.css')).size > 0,
  );

  const electronFiles = existsSync(join(root, 'electron'))
    ? readdirSync(join(root, 'electron')).filter((file) => file.endsWith('.cjs'))
    : [];
  const scriptFiles = existsSync(join(root, 'scripts'))
    ? readdirSync(join(root, 'scripts')).filter((file) => file.endsWith('.mjs'))
    : [];
  const syntaxTargets = [
    ...jsFiles.map((file) => `www/js/${file}`),
    ...electronFiles.map((file) => `electron/${file}`),
    ...scriptFiles.map((file) => `scripts/${file}`),
    'www/sw.js',
    'verify.mjs',
    'check-status.mjs',
  ];
  const badSyntax = [];
  for (const rel of syntaxTargets) {
    const target = resolve(root, rel);
    if (!existsSync(target)) {
      badSyntax.push(`${rel} (missing)`);
      continue;
    }
    try {
      execFileSync(process.execPath, ['--check', target], { stdio: 'pipe' });
    } catch {
      badSyntax.push(rel);
    }
  }
  check(
    'all JS files pass node --check',
    badSyntax.length === 0,
    badSyntax.join(', ') || `${syntaxTargets.length} files`,
  );
}

try {
  main();
} catch (error) {
  console.error('Verification failed to run:', error && error.message ? error.message : error);
  process.exit(1);
}

for (const { name, ok, detail } of checks) {
  console.log(`  ${ok ? '[PASS]' : '[FAIL]'} ${name}${detail ? ` — ${detail}` : ''}`);
}
const failed = checks.filter((entry) => !entry.ok).length;
console.log(`\n${checks.length - failed}/${checks.length} checks passed.`);
if (failed > 0) process.exit(1);
