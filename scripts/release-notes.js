// Prints the changelog section for one version: node scripts/release-notes.js 0.2.0
const v=process.argv[2],s=require('fs').readFileSync('CHANGELOG.md','utf8').split(/^(?=## \[|\[Unreleased\]:)/m).find(x=>x.startsWith(`## [${v}]`));
if(!s){console.error('No changelog section for '+v);process.exit(1)}
console.log(s.split('\n').slice(1).join('\n').trim());
