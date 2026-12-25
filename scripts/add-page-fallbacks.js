/**
 * Runs after "expo export --platform web" and prepares dist/ for GitHub Pages.
 *
 * The app is a single page: index.html boots it and React Navigation reads the address to pick
 * the screen. GitHub Pages only serves files, so:
 * - every fixed address of src/navigation/linking.js gets its own copy of index.html
 *   (dist/stats/index.html and so on), so a reload of /stats is answered with status 200;
 * - 404.html is another copy, which GitHub Pages sends for every other address, so a reload of
 *   /transactions/<id> or a mistyped address still boots the app (which then shows the right
 *   screen or its "Page not found" screen);
 * - the empty .nojekyll file keeps the "_expo" folder, whose name starts with an underscore.
 */
const fs = require('node:fs');
const path = require('node:path');

const FIXED_ROUTES = ['transactions', 'add', 'stats', 'settings', 'budgets'];

const outputDir = path.join(__dirname, '..', 'dist');
const indexFile = path.join(outputDir, 'index.html');

for (const route of FIXED_ROUTES) {
  fs.mkdirSync(path.join(outputDir, route), { recursive: true });
  fs.copyFileSync(indexFile, path.join(outputDir, route, 'index.html'));
}
fs.copyFileSync(indexFile, path.join(outputDir, '404.html'));
fs.writeFileSync(path.join(outputDir, '.nojekyll'), '');

process.stdout.write(
  `Added dist/404.html, dist/.nojekyll and index.html copies for: ${FIXED_ROUTES.join(', ')}\n`,
);
