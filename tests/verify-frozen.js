const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const manifest = require('../theory/frozen-v2.json');

function gitBlobHash(buffer) {
  return crypto.createHash('sha1').update('blob ' + buffer.length + '\0').update(buffer).digest('hex');
}
function verifyFrozen() {
  for (const [name, expected] of Object.entries(manifest.files)) {
    const actual = gitBlobHash(fs.readFileSync(path.join(root, name)));
    assert.equal(actual, expected, name + ': frozen dependency changed; use pinned commit');
  }
  assert.equal(gitBlobHash(fs.readFileSync(path.join(root, manifest.historical.artifact))), manifest.historical.blob);
  return manifest.commit;
}
module.exports = { verifyFrozen };
if (require.main === module) console.log('Verified frozen baseline: ' + verifyFrozen());
