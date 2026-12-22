// The version must match in package.json, the app and the changelog.
const fs=require('fs'),assert=require('assert'),v=require('../package.json').version;
assert.equal(/const VERSION='([^']+)'/.exec(fs.readFileSync('js/core.js','utf8'))[1],v);
assert(fs.readFileSync('CHANGELOG.md','utf8').includes(`## [${v}] - `));
console.log('ok   version '+v+' matches everywhere');
