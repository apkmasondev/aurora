import { readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

const root = new URL('../dist/', import.meta.url);
const rootPath = decodeURIComponent(root.pathname).replace(/^\/(?:([A-Za-z]:))/, '$1');

const walk = (directory) => readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
  const path = join(directory, entry.name);
  return entry.isDirectory() ? walk(path) : [path];
});

const files = walk(rootPath);
const names = files.map((file) => relative(rootPath, file).replaceAll('\\', '/'));
const required = [
  'index.html',
  'favicon.svg',
  'og-dwa-nieba.png',
  'media/aurora-borealis.mp4',
  'media/aurora-australis.mp4',
  'media/aurora-borealis-poster.webp',
  'media/aurora-australis-poster.webp',
];

const missing = required.filter((file) => !names.includes(file));
if (missing.length) throw new Error(`Brak plików w dist: ${missing.join(', ')}`);

const forbiddenNames = /(master|preview|contact-sheet|\.raw$|source)/i;
const forbidden = names.filter((name) => forbiddenNames.test(name));
if (forbidden.length) throw new Error(`Eksperymentalne pliki w dist: ${forbidden.join(', ')}`);

const videoFiles = names.filter((name) => extname(name) === '.mp4');
if (videoFiles.length !== 2) throw new Error(`Oczekiwano 2 filmów, znaleziono ${videoFiles.length}`);

const index = readFileSync(join(rootPath, 'index.html'), 'utf8');
const placeholders = [/example\.github\.io/i, /localhost:\d+/i, /\bTODO\b/, /console\.log\(/];
const foundPlaceholder = placeholders.find((pattern) => pattern.test(index));
if (foundPlaceholder) throw new Error(`Niedozwolony placeholder/debug w index.html: ${foundPlaceholder}`);

const bytes = files.reduce((sum, file) => sum + statSync(file).size, 0);
const budget = 10 * 1024 * 1024;
if (bytes > budget) throw new Error(`Budżet dist przekroczony: ${(bytes / 1024 / 1024).toFixed(2)} MB > 10 MB`);

console.log(`dist OK · ${files.length} plików · ${(bytes / 1024 / 1024).toFixed(2)} MB`);
