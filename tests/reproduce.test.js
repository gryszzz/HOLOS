const test = require('node:test');
const assert = require('node:assert/strict');
const { compare } = require('./reproduce');

test('finite numeric tolerance and field counts', () => {
  assert.equal(compare({ x: [1, 2.0000001] }, { x: [1, 2] }).numbers, 2);
  assert.throws(() => compare({ x: 2 }, { x: 1 }));
  assert.throws(() => compare({ x: null }, { x: 0 }));
  assert.throws(() => compare(NaN, 0));
});

test('fail closed on missing values or structural changes', () => {
  assert.throws(() => compare({}, { x: 1 }));
  assert.throws(() => compare([1, 2], [1]));
  assert.throws(() => compare({ x: 1, y: 2 }, { x: 1 }));
  assert.throws(() => compare('retained', 'rejected'));
});

test('projection is explicit, not a blanket omission of mismatches', () => {
  assert.equal(compare({ x: 1, extra: 2 }, { x: 1 }, { projected: true }).numbers, 1);
  assert.throws(() => compare({ x: 3, extra: 2 }, { x: 1 }, { projected: true }));
});
