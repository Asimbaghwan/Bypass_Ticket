import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const cwd = process.cwd();
const pkg = JSON.parse(readFileSync(resolve(cwd, 'package.json'), 'utf8'));
console.log('version:', pkg.version);

const sw = readFileSync(resolve(cwd, 'www/sw.js'), 'utf8');
console.log('sw VERSION:', /'bypass-v\d+'/.exec(sw)[0]);

const js = readdirSync(resolve(cwd, 'www/js'));
console.log('install.js:', js.includes('install.js'));

const html = readFileSync(resolve(cwd, 'www/index.html'), 'utf8');
console.log('install modal:', /<div id="installModal"/.test(html));
console.log('installLoginBtn:', html.includes('id="installLoginBtn"'));
console.log('installNavBtn:', html.includes('id="installNavBtn"'));
console.log('installAppBtn:', html.includes('id="installAppBtn"'));
console.log('installGrid:', html.includes('id="installGrid"'));
const manifest = readFileSync(resolve(cwd, 'www/manifest.webmanifest'), 'utf8');
console.log('manifest icons:', /"icons"/.test(manifest));

console.log('\n--- Summary ---');
const checks = [
  ['Version bump to 1.2.0', pkg.version === '1.2.0'],
  ['sw VERSION bump to bypass-v5', /'bypass-v5'/.exec(sw)[0] === "'bypass-v5'"],
  ['install.js created', js.includes('install.js')],
  ['Install modal in HTML', /<div id="installModal"/.test(html)],
  ['installLoginBtn in HTML', html.includes('id="installLoginBtn"')],
  ['installNavBtn in HTML', html.includes('id="installNavBtn"')],
  ['installAppBtn in HTML', html.includes('id="installAppBtn"')],
  ['installGrid in HTML', html.includes('id="installGrid"')],
  ['manifest has icons', /"icons"/.test(manifest)],
];
for (const [name, ok] of checks) {
  console.log(`  ${ok ? '✓' : '✗'} ${name}`);
}
