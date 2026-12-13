// Explicit archived projections: older reports omit full per-case observations.
// Full records (THEORY, UNIFIED, INSTRUMENT) are compared without projection.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
const tolerance = 1e-6;
const cases = [
  ['theory/benchmark.js', 'theory-001'],
  ['theory/benchmark_v2.js', 'theory-002'],
  ['lab/unified.js', 'unified-001'],
  ['instrument/holos_instrument.js', 'instrument-001'],
  ['instrument/capture.js', 'instrument-002'],
  ['experiments/holos_blackbox.js', 'reality-018'],
  ['experiments/holos_blackbox_v2.js', 'reality-019'],
  ['experiments/holos_law_challenge.js', 'reality-020'],
  ['experiments/holos_law_challenge_v2.js', 'reality-021'],
];

function compare(actual, expected, options = {}, key = '$', stats = { numbers: 0, maxAbsoluteDifference: 0 }) {
  if (typeof expected === 'number') {
    assert(Number.isFinite(actual), key + ': expected finite number');
    const delta = Math.abs(actual - expected);
    assert(delta <= tolerance, key + ': numeric mismatch ' + actual + ' vs ' + expected);
    stats.numbers++;
    stats.maxAbsoluteDifference = Math.max(stats.maxAbsoluteDifference, delta);
    return stats;
  }
  if (expected === null || typeof expected !== 'object') {
    assert.equal(actual, expected, key);
    return stats;
  }
  assert(actual && typeof actual === 'object', key + ': missing object');
  assert.equal(Array.isArray(actual), Array.isArray(expected), key + ': type mismatch');
  if (Array.isArray(expected)) assert.equal(actual.length, expected.length, key + ': array length');
  else if (!options.projected) assert.deepEqual(Object.keys(actual).sort(), Object.keys(expected).sort(), key + ': keys');
  for (const name of Object.keys(expected)) {
    assert(Object.prototype.hasOwnProperty.call(actual, name), key + ': missing ' + name);
    compare(actual[name], expected[name], options, key + '.' + name, stats);
  }
  return stats;
}

function verify() {
  const results = [];
  for (const [script, artifact] of cases) {
    const child = spawnSync(process.execPath, [script], {
      cwd: root, encoding: 'utf8', timeout: 180000, maxBuffer: 64 * 1024 * 1024
    });
    if (child.error || child.status !== 0) throw Error(script + ': ' + (child.error || child.stderr || child.signal));
    const actual = JSON.parse(child.stdout);
    const expected = JSON.parse(fs.readFileSync(path.join(root, 'research/results', artifact + '.json'), 'utf8'));
    const projected = /^reality-0(18|19|20|21)$/.test(artifact);
    if (projected && expected.exampleLedger) {
      actual.exampleLedger = artifact === 'reality-018' ? actual.records[0].results[0]
        : artifact === 'reality-019' ? actual.records[0].results[1]
        : actual.rows.find(row => row.type === 'wave');
    }
    const stats = compare(actual, expected, { projected });
    results.push({ script, artifact, projected, ...stats });
  }
  return results;
}

module.exports = { compare, verify };
if (require.main === module) console.log(JSON.stringify({ tolerance, results: verify() }, null, 2));
