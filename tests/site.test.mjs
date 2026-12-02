import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createSite } from '../scripts/site-model.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const manifest = JSON.parse(read('manifest/operators.json'));
const buckets = JSON.parse(read('manifest/buckets.json'));
const files = createSite(read);
const nav = JSON.parse(files.get('navigation.json'));
const authored = manifest.operators.filter(e => e.status !== 'planned');

test('all manifest operators and buckets are represented', () => {
  assert.equal(nav.total, manifest.total);
  assert.equal(nav.authored, manifest.authored);
  assert.equal(nav.buckets, buckets.length);
  for (const bucket of buckets) assert.ok(files.has('buckets/' + bucket.id + '.md'));
  for (const operator of manifest.operators) {
    assert.ok(files.get('operators/index.md').includes(operator.operator));
    assert.equal(files.has('operators/' + operator.operator + '.md'), operator.status !== 'planned');
  }
});

test('published pages use exact canonical SVG bytes, not copied designs', () => {
  for (const entry of authored) {
    assert.equal(files.get('public/supercards/' + entry.operator + '.svg'), read(entry.card + '/supercard.svg'));
    assert.ok(files.get('operators/' + entry.operator + '.md').includes('/supercards/' + entry.operator + '.svg'));
  }
});

test('B01 uses canonical teaching order and operator-to-operator navigation', () => {
  const group = nav.sidebar.find(item => item.text.startsWith('B01 ·'));
  assert.deepEqual(group.items.map(item => item.text), ['map', 'filter', 'partition', 'mapTo', 'pluck']);
  assert.ok(files.get('operators/map.md').includes('next: {"text":"filter","link":"/operators/filter"}'));
  assert.ok(files.get('operators/filter.md').includes('prev: {"text":"map","link":"/operators/map"}'));
  assert.ok(files.get('operators/mapTo.md').includes('next: {"text":"pluck","link":"/operators/pluck"}'));
});

test('generic types in prose are escaped without changing fenced examples', () => {
  const page = files.get('operators/partition.md');
  assert.ok(page.includes('accepts `ObservableInput<A>`'));
  assert.ok(page.includes('(source$: Observable<A>) => ['));
  assert.ok(files.get('guide/visual-standard.md').includes('means `Observable<A>`'));
});

test('generation rejects a duplicate manifest entry before writing', () => {
  assert.throws(() => createSite(path => path === 'manifest/operators.json'
    ? JSON.stringify({...manifest, total: manifest.total + 1, operators: [...manifest.operators, manifest.operators[0]]})
    : read(path)), /duplicate/);
});

test('missing card assets fail rather than publishing broken pages', () => {
  const asset = authored[0].card + '/supercard.svg';
  assert.throws(() => createSite(path => {
    if (path === asset) throw new Error('missing SVG');
    return read(path);
  }), /missing SVG/);
});
