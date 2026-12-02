import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { defer, map, of } from 'rxjs';
import { TestScheduler } from 'rxjs/testing';

const { example } = JSON.parse(readFileSync(
  new URL('../cards/B01-projection-selection/map/spec.json', import.meta.url), 'utf8'
));

const scheduler = () => new TestScheduler((actual, expected) => {
  assert.deepEqual(actual, expected);
});

test('canonical Supercard: exact values, frames, completion and connection', () => {
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const source$ = cold<number>(example.sourceMarble, example.sourceValues);
    const output$ = source$.pipe(map(x => x * example.multiplier));
    expectObservable(output$).toBe(example.outputMarble, example.outputValues);
    expectSubscriptions(source$.subscriptions).toBe(example.subscriptions);
  });
});

test('description is lazy; projection and index are subscription-local', () => {
  let connections = 0;
  let projections = 0;
  const source$ = defer(() => {
    connections++;
    return of('a', 'b');
  });
  const projected$ = source$.pipe(map((value, index) => {
    projections++;
    return [value, index] as const;
  }));
  assert.equal(connections, 0);
  assert.equal(projections, 0);
  const first: (readonly [string, number])[] = [];
  const second: (readonly [string, number])[] = [];
  projected$.subscribe(value => first.push(value));
  projected$.subscribe(value => second.push(value));
  assert.deepEqual(first, [['a', 0], ['b', 1]]);
  assert.deepEqual(second, first);
  assert.equal(connections, 2);
  assert.equal(projections, 4);
});

test('source errors propagate at the same logical frame', () => {
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const error = new Error('source');
    const source$ = cold<number>('--a--#', { a: 1 }, error);
    expectObservable(source$.pipe(map(x => x * 10))).toBe('--a--#', { a: 10 }, error);
    expectSubscriptions(source$.subscriptions).toBe('^----!');
  });
});

test('a thrown projection errors and tears down upstream', () => {
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const error = new Error('projection');
    const source$ = cold<number>('--a--b--c--|', { a: 1, b: 2, c: 3 });
    const result$ = source$.pipe(map(x => {
      if (x === 2) throw error;
      return x * 10;
    }));
    expectObservable(result$).toBe('--a--#', { a: 10 }, error);
    expectSubscriptions(source$.subscriptions).toBe('^----!');
  });
});

test('downstream cancellation closes upstream without completion', () => {
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const source$ = cold<number>('--a--b--c--|', { a: 1, b: 2, c: 3 });
    expectObservable(source$.pipe(map(x => x * 10)), '-------!').toBe('--a--b', { a: 10, b: 20 });
    expectSubscriptions(source$.subscriptions).toBe('^------!');
  });
});

test('empty completion does not invoke projection', () => {
  let calls = 0;
  scheduler().run(({ cold, expectObservable }) => {
    expectObservable(cold('|').pipe(map(x => { calls++; return x; }))).toBe('|');
  });
  assert.equal(calls, 0);
});
