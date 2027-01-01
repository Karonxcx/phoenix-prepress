const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync('index.html', 'utf8');
const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
if (!scripts.length) throw new Error('No inline scripts found');
for (const script of scripts) new vm.Script(script[1], { filename: 'index.html' });
console.log('Parsed ' + scripts.length + ' panel script(s).');
