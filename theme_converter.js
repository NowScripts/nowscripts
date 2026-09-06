const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname, 'client/src/components/landing/amber');

const replacements = [
  { search: /#FF5A3C/g, replace: '#00ed64' },
  { search: /#FF5A5F/g, replace: '#00ed64' },
  { search: /#E82C45/g, replace: '#00c955' },
  { search: /bg-white/g, replace: 'bg-[#001e2b]' },
  { search: /bg-gray-50/g, replace: 'bg-[#012a35]' },
  { search: /bg-gray-100/g, replace: 'bg-[#023430]' },
  { search: /text-gray-900/g, replace: 'text-white' },
  { search: /text-gray-800/g, replace: 'text-white' },
  { search: /text-gray-700/g, replace: 'text-gray-200' },
  { search: /text-gray-600/g, replace: 'text-gray-300' },
  { search: /text-gray-500/g, replace: 'text-gray-400' },
  { search: /text-[#333333]/g, replace: 'text-white' },
  { search: /border-gray-100/g, replace: 'border-white/10' },
  { search: /border-gray-200/g, replace: 'border-white/20' },
  { search: /hover:bg-gray-50/g, replace: 'hover:bg-white/5' },
  { search: /hover:bg-gray-100/g, replace: 'hover:bg-white/10' }
];

function walkSync(dir, filelist = []) {
  fs.readdirSync(dir).forEach(file => {
    const dirFile = path.join(dir, file);
    if (fs.statSync(dirFile).isDirectory()) {
      filelist = walkSync(dirFile, filelist);
    } else {
      if (dirFile.endsWith('.tsx') || dirFile.endsWith('.ts')) {
        filelist.push(dirFile);
      }
    }
  });
  return filelist;
}

const files = walkSync(directoryPath);
files.push(path.join(__dirname, 'client/src/components/landing/TrustedBy.tsx'));
files.push(path.join(__dirname, 'client/src/components/landing/NowScriptsCopilot.tsx'));

files.forEach(file => {
  // Skip AmberHero since we completely rewrote it manually
  if (file.includes('AmberHero.tsx')) return;
  
  let content = fs.readFileSync(file, 'utf8');
  let newContent = content;
  
  replacements.forEach(rep => {
    newContent = newContent.replace(rep.search, rep.replace);
  });
  
  if (content !== newContent) {
    fs.writeFileSync(file, newContent, 'utf8');
    console.log(`Updated ${path.basename(file)}`);
  }
});
