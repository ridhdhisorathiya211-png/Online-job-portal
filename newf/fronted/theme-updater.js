const fs = require('fs');
const path = require('path');

const walkSync = (dir, filelist = []) => {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const dirFile = path.join(dir, file);
    const dirent = fs.statSync(dirFile);
    if (dirent.isDirectory()) {
      if (file !== 'node_modules' && file !== '.git' && file !== 'build') {
        filelist = walkSync(dirFile, filelist);
      }
    } else {
      if (dirFile.endsWith('.js') || dirFile.endsWith('.jsx')) {
        filelist.push(dirFile);
      }
    }
  }
  return filelist;
};

const srcPath = path.join(__dirname, 'src');
const files = walkSync(srcPath);

const replacements = [
  { from: /bg-white\/[0-9]+/g, to: 'bg-slate-900/60' },     // General glass surfaces
  { from: /border-white\/[0-9]+/g, to: 'border-white/10' }, // General borders
  { from: /text-slate-950/g, to: 'text-white' },
  { from: /text-slate-900/g, to: 'text-slate-100' },
  { from: /text-slate-800/g, to: 'text-slate-200' },
  { from: /text-slate-700/g, to: 'text-slate-300' },
  { from: /text-slate-600/g, to: 'text-slate-400' },
  { from: /text-slate-500/g, to: 'text-slate-400' },
  { from: /bg-slate-100/g, to: 'bg-slate-800' },
  { from: /bg-slate-200/g, to: 'bg-slate-700' },
  { from: /border-slate-100/g, to: 'border-slate-800' },
  { from: /border-slate-200/g, to: 'border-slate-700' },
  { from: /bg-\[rgba\(255,248,241,0\.74\)\]/g, to: 'bg-slate-900/80' },
  { from: /bg-white/g, to: 'bg-slate-900' }, // Sometimes used without opacity
  { from: /bg-slate-950/g, to: 'bg-slate-800' }, // Invert the darkest headers to slightly lighter
  { from: /text-teal-700/g, to: 'text-teal-300' },
  { from: /bg-teal-50/g, to: 'bg-teal-900/40' },
  { from: /border-teal-200/g, to: 'border-teal-700/50' },
  { from: /text-orange-700/g, to: 'text-orange-300' },
  { from: /bg-orange-50/g, to: 'bg-orange-900/40' },
  { from: /text-blue-700/g, to: 'text-blue-300' },
  { from: /bg-blue-50/g, to: 'bg-blue-900/40' },
  { from: /border-blue-200/g, to: 'border-blue-700/50' },
  { from: /text-emerald-700/g, to: 'text-emerald-300' },
  { from: /bg-emerald-50/g, to: 'bg-emerald-900/40' },
  { from: /border-emerald-200/g, to: 'border-emerald-700/50' },
  { from: /text-red-700/g, to: 'text-red-300' },
  { from: /bg-red-50/g, to: 'bg-red-900/40' },
  { from: /border-red-200/g, to: 'border-red-700/50' },
  { from: /text-violet-700/g, to: 'text-violet-300' },
  { from: /bg-violet-50/g, to: 'bg-violet-900/40' },
  { from: /border-violet-200/g, to: 'border-violet-700/50' }
];

let changedCount = 0;

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  let originalContent = content;

  replacements.forEach(rep => {
    content = content.replace(rep.from, rep.to);
  });

  if (content !== originalContent) {
    fs.writeFileSync(file, content, 'utf8');
    changedCount++;
    console.log(`Updated: ${file}`);
  }
}

console.log(`Modified ${changedCount} files to dark theme!`);
