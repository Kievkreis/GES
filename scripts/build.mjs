import { build } from 'esbuild';
import { cpSync, mkdirSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');
cpSync('public', 'dist', { recursive: true });
await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'esm', target: 'es2020', outfile: 'dist/app.js', alias: { react: 'preact/compat', 'react-dom': 'preact/compat', 'react/jsx-runtime': 'preact/jsx-runtime' } });
await build({ entryPoints: ['src/styles.css'], bundle: true, minify: true, outfile: 'dist/styles.css' });
// Each build gets its own asset address, so a phone never mixes an old script with new styles.
const v = Date.now().toString(36);
writeFileSync('dist/index.html', readFileSync('dist/index.html', 'utf8').replace('/styles.css"', `/styles.css?v=${v}"`).replace('/app.js"', `/app.js?v=${v}"`));
console.log('built dist/');
