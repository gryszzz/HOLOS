const test = require('node:test');
const assert = require('node:assert/strict');
const calc = require('../geometry/observability.js');
const replay = require('../geometry/refinement.js');

test('generic partition and refinement', () => {
  const worlds = [
    {id: 'a', p: 0, q: 0}, {id: 'b', p: 0, q: 1},
    {id: 'c', p: 1, q: 0}, {id: 'd', p: 1, q: 1}
  ];
  const signature = (w,m) => String(w[m]);
  const r = calc.refinement(worlds, ['p','q','p'], signature);
  assert.deepEqual(r.map(v=>v.cellCount), [1,2,4,4]);
  assert.deepEqual(r.map(v=>v.largestCell), [4,2,1,1]);
  assert.throws(()=>calc.partition([worlds[0],worlds[0]],[],signature));
  assert.throws(()=>calc.partition(worlds,['p'],w=>w.p));
});

test('known eight-block family: hub degeneracy and minimal refinement', () => {
  const r = calc.run();
  assert(r.certificates.every(c=>c.positive));
  for (const c of r.certificates) {
    assert(BigInt(c.decay.numerator) < BigInt(c.decay.denominator));
    assert.equal(c.decay.strictlyBelowOne, true);
    assert.deepEqual(c.hubCoupling, {numerator:'1',denominator:'8192'});
    assert.equal(c.signCheck.finiteSumExceedsTail,true);
    assert.equal(c.decay.approximate, Number(c.decay.numerator)/Number(c.decay.denominator));
  }
  assert.throws(()=>calc.separationCertificate(0,10));
  assert.throws(()=>calc.separationCertificate(-1,10));
  assert.throws(()=>calc.separationCertificate(1,0));
  assert.equal(r.schedules.fixed[1].largestCell,256);
  assert.equal(r.schedules.fixed[5].cellCount,16);
  assert.equal(r.schedules.full[9].cellCount,256);
  assert.equal(r.subsetChecks.length,256);
  assert.equal(r.minimum.nontrivialSplit,1);
  assert.equal(r.minimum.fullAssignment,8);
  assert.equal(r.repeated.cellCount,2);
});

test('bounded error uses compatible sets rather than overlapping equivalence cells', () => {
  const worlds = [0,1,2].map(id=>({id}));
  const a = calc.compatible(worlds,[{interaction:'x',value:.5,error:.6}],w=>w.id);
  const b = calc.compatible(worlds,[{interaction:'x',value:1.5,error:.6}],w=>w.id);
  assert.deepEqual(a,[0,1]);
  assert.deepEqual(b,[1,2]);
  assert.throws(()=>calc.compatible(worlds,[{interaction:'x',value:0,error:-1}],w=>w.id));
});

test('original fixed and separation-aware schedules reproduce archived widths', () => {
  const r = replay();
  assert.equal(r.results.length,8);
  assert(r.results.every(r=>r.stages.every(s=>s.coverage===256)));
});

test('unknown membership separates descriptive labels from physical site uncertainty', () => {
  const r = require('../geometry/membership.js')();
  const {known,labelDescriptions,physicalMembership} = r.results;
  assert.equal(known.worlds,4);
  assert.equal(labelDescriptions.worlds,8);
  assert.equal(physicalMembership.worlds,97240);
  assert.equal(physicalMembership.stages[2].cellCount,4);
  assert.equal(physicalMembership.stages[2].maxTargetCardinality,2);
  assert.equal(known.stages[2].maxTargetCardinality,1);
  assert.equal(physicalMembership.stages[9].maxCountDiameter,1);
  assert.equal(physicalMembership.stages[10].maxCountDiameter,0);
  assert.equal(physicalMembership.stages[18].largestCell,24310);
  assert(r.certificate.finiteDifferenceExceedsTail);
});
