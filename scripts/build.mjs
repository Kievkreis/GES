import { build } from 'esbuild';
import { cpSync, mkdirSync, rmSync } from 'node:fs';
rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');
cpSync('public', 'dist', { recursive: true });
await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'esm', target: 'es2020', outfile: 'dist/app.js' });
await build({ entryPoints: ['src/styles.css'], bundle: true, minify: true, outfile: 'dist/styles.css' });
console.log('built dist/');
