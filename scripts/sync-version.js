// Runs during "npm version": copies the new version into the app and dates the changelog.
const fs=require('fs'),v=require('../package.json').version,d=new Date(),day=[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-');
const edit=(f,fn)=>{const a=fs.readFileSync(f,'utf8'),b=fn(a);if(a===b)throw Error('Nothing to update in '+f);fs.writeFileSync(f,b)};
edit('js/core.js',s=>s.replace(/const VERSION='[^']+'/,`const VERSION='${v}'`));
edit('CHANGELOG.md',s=>{const old=/\[Unreleased\]: (.*\/compare\/)(v\S+)\.\.\.HEAD/.exec(s);
 return s.replace('## [Unreleased]\n',`## [Unreleased]\n\n## [${v}] - ${day}\n`).replace(old[0],`[Unreleased]: ${old[1]}v${v}...HEAD\n[${v}]: ${old[1]}${old[2]}...v${v}`)});
