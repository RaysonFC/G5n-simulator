const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('patches.js', 'utf8');
const patches = vm.runInNewContext(source + '\nDEFAULT_PATCHES');

test('four worship presets exist with unique ids and valid chains', () => {
  const wanted = [
    [29, 'CULTO CLEAN B', ['PEDAL','DYNAMICS','AMP','CABINET','REVERB']],
    [30, 'CULTO CLEAN S', ['PEDAL','DYNAMICS','AMP','CABINET','DELAY','REVERB']],
    [31, 'CULTO DRIVE B', ['PEDAL','DYNAMICS','DRIVE','AMP','CABINET','REVERB']],
    [32, 'CULTO DRIVE S', ['PEDAL','DYNAMICS','DRIVE','AMP','CABINET','DELAY','REVERB']]
  ];
  const ids = patches.map(p => p.id);
  assert.equal(new Set(ids).size, ids.length, 'patch ids must be unique');
  for (const [id, name, categories] of wanted) {
    const patch = patches.find(p => p.id === id);
    assert.ok(patch, name + ' must be seeded');
    assert.equal(patch.name, name);
    assert.deepEqual(Array.from(patch.cats), categories);
    assert.ok(patch.chain.length <= 9, 'G5n limit is nine effects');
    assert.equal(patch.chain.length, patch.cats.length);
    for (const fx of patch.chain) {
      for (const param of fx.params) {
        assert.ok(Number.isFinite(param.v), name + ': ' + fx.name + '/' + param.n);
        assert.ok(param.v >= (param.min ?? 0), name + ': minimum ' + fx.name + '/' + param.n);
        assert.ok(param.v <= param.max, name + ': maximum ' + fx.name + '/' + param.n);
      }
    }
  }
});

test('all four worship presets retain a cabinet and safe output levels', () => {
  for (const id of [29,30,31,32]) {
    const p = patches.find(x => x.id === id);
    assert.ok(p.chain.some(fx => fx.name === 'FD2x12'));
    assert.ok(p.out.master >= 0 && p.out.master <= 100);
    assert.ok(p.out.boost >= 0 && p.out.boost <= 100);
  }
});
