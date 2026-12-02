import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { defer, filter, of } from 'rxjs';
import { TestScheduler } from 'rxjs/testing';

const { example } = JSON.parse(readFileSync(
  new URL('../cards/B01-projection-selection/filter/spec.json', import.meta.url), 'utf8'
));
const scheduler = () => new TestScheduler((actual, expected) => {
  assert.deepEqual(actual, expected);
});
const isEven = (x: number) => x % 2 === 0;

test('Supercard trace: values, virtual frames, completion and connection', () => {
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const source$ = cold<number>(example.sourceMarble, example.sourceValues);
    expectObservable(source$.pipe(filter(isEven))).toBe(example.outputMarble, example.outputValues);
    expectSubscriptions(source$.subscriptions).toBe(example.subscriptions);
  });
});

test('lazy description; index counts rejected values and resets per connection', () => {
  let connections = 0;
  const decisions: [number, number][] = [];
  const source$ = defer(() => {
    connections++;
    return of(1, 2, 3, 4);
  });
  const selected$ = source$.pipe(filter((value, index) => {
    decisions.push([value, index]);
    return index % 2 === 1;
  }));
  assert.equal(connections, 0);
  assert.deepEqual(decisions, []);
  const first: number[] = [];
  const second: number[] = [];
  selected$.subscribe(v => first.push(v));
  selected$.subscribe(v => second.push(v));
  assert.deepEqual(first, [2, 4]);
  assert.deepEqual(second, first);
  assert.equal(connections, 2);
  const expected = [[1, 0], [2, 1], [3, 2], [4, 3]];
  assert.deepEqual(decisions, [...expected, ...expected]);
});

test('always false suppresses values but not completion', () => {
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const source$ = cold('--a--b--|');
    expectObservable(source$.pipe(filter(() => false))).toBe('--------|');
    expectSubscriptions(source$.subscriptions).toBe('^-------!');
  });
});

test('always true preserves original object identities', () => {
  const object = { id: 1 };
  const values: object[] = [];
  of(object).pipe(filter(() => true)).subscribe(x => values.push(x));
  assert.equal(values.length, 1);
  assert.equal(values[0], object);
});

test('source errors propagate despite rejection', () => {
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const error = new Error('source');
    const source$ = cold<number>('--a--b--#', { a: 1, b: 2 }, error);
    expectObservable(source$.pipe(filter(isEven))).toBe('-----b--#', { b: 2 }, error);
    expectSubscriptions(source$.subscriptions).toBe('^-------!');
  });
});

test('throwing predicate errors and tears down upstream', () => {
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const error = new Error('predicate');
    const source$ = cold<number>('--a--b--c--|', { a: 2, b: 3, c: 4 });
    const result$ = source$.pipe(filter(x => {
      if (x === 3) throw error;
      return isEven(x);
    }));
    expectObservable(result$).toBe('--a--#', { a: 2 }, error);
    expectSubscriptions(source$.subscriptions).toBe('^----!');
  });
});

test('downstream cancellation closes upstream without completing', () => {
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const source$ = cold<number>('--a--b--c--|', { a: 1, b: 2, c: 3 });
    expectObservable(source$.pipe(filter(isEven)), '-------!').toBe('-----b', { b: 2 });
    expectSubscriptions(source$.subscriptions).toBe('^------!');
  });
});

test('empty source completes without predicate invocation', () => {
  let calls = 0;
  scheduler().run(({ cold, expectObservable }) => {
    expectObservable(cold('|').pipe(filter(() => { calls++; return true; }))).toBe('|');
  });
  assert.equal(calls, 0);
});

test('Boolean predicate selects truthy values', () => {
  const values: unknown[] = [];
  of(0, 1, '', 'yes', false, null, undefined, NaN).pipe(filter(Boolean))
    .subscribe(value => values.push(value));
  assert.deepEqual(values, [1, 'yes']);
});
