import { readFileSync, readdir } from 'node:fs';
import { resolve } from 'node:path';

async function main() {
  const cwd = process.cwd();
  const pkg = JSON.parse(readFileSync(resolve(cwd, 'package.json'), 'utf8'));
  console.log('version:', pkg.version);

  const sw = readFileSync(resolve(cwd, 'www/sw.js'), 'utf8');
  const swVersion = /'bypass-v\d+'/.exec(sw)[0];
  console.log('sw VERSION:', swVersion);

  const jsDir = resolve(cwd, 'www/js');
  const jsEntries = await readdir(jsDir, { recursive: true, fileTypes: true });
  const jsFiles = jsEntries.filter(e => e.name.endsWith('.js')).map(e => e.name);
  const installPresent = jsFiles.includes('install.js');
  console.log('install.js present in www/js:', installPresent);

  const manifest = readFileSync(resolve(cwd, 'www/manifest.webmanifest'), 'utf8');
  console.log('manifest has icons section:', /'icons'/.test(manifest));

  const html = readFileSync(resolve(cwd, 'www/index.html'), 'utf8');
  const installModal = /<div id="installModal"[\s\S]*?<\/div>/.test(html);
  console.log('install modal in index.html:', installModal);

  const requiredButtons = ['#installLoginBtn', '#installNavBtn', '#installAppBtn', '#installModal', '#installGrid'];
  const allButtons = requiredButtons.every(b => html.includes(b));
  console.log('install buttons in index.html:', allButtons);

  console.log('\n--- Summary ---');
  const checks = [
    ['Version bump to 1.2.0', pkg.version === '1.2.0'],
    ['sw VERSION bump to bypass-v5', swVersion === "'bypass-v5'"],
    ['install.js created', installPresent],
    ['Manifest icons', /'icons'/.test(manifest)],
    ['Install modal in HTML', installModal],
    ['Install buttons in HTML', allButtons],
  ];
  for (const [name, ok] of checks) {
    console.log(`  ${ok ? '✓' : '✗'} ${name}`);
  }
}

main().catch(e => console.error(e));
