const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const context = { console };
vm.createContext(context);
vm.runInContext(fs.readFileSync(__dirname + '/../js/solver/simplex.js', 'utf8'), context);

test('solves a two-variable maximization problem', () => {
  const r = context.runSimplex({ objective:['3','5'], constraints:[
    {coeffs:['2','1'], relation:'<=', rhs:'8'},
    {coeffs:['1','3'], relation:'<=', rhs:'9'}
  ]});
  assert.equal(r.status, 'optimal');
  assert.deepEqual(Array.from(r.solution), ['3','2']);
  assert.equal(r.objective, '19');
});

test('supports three decision variables and three constraints', () => {
  const r = context.runSimplex({ objective:['3','2','4'], constraints:[
    {coeffs:['1','1','1'], relation:'<=', rhs:'10'},
    {coeffs:['2','1','0'], relation:'<=', rhs:'12'},
    {coeffs:['0','1','2'], relation:'<=', rhs:'14'}
  ]});
  assert.equal(r.status, 'optimal');
  assert.deepEqual(Array.from(r.solution), ['3','0','7']);
  assert.equal(r.objective, '37');
});

test('keeps exact fractional values', () => {
  const r = context.runSimplex({ objective:['1/2','3/4'], constraints:[
    {coeffs:['1/2','1/4'], relation:'<=', rhs:'2'},
    {coeffs:['1/3','1/2'], relation:'<=', rhs:'3'}
  ]});
  assert.equal(r.status, 'optimal');
  assert.equal(r.objective, '9/2');
  assert.ok(r.snapshots.every(s => s.table.flat().every(v => typeof v === 'string')));
});

test('detects infeasible constraints', () => {
  const r = context.runSimplex({ objective:['1','1'], constraints:[
    {coeffs:['1','1'], relation:'<=', rhs:'2'},
    {coeffs:['1','1'], relation:'>=', rhs:'5'}
  ]});
  assert.equal(r.status, 'infeasible');
});
