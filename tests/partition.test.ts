import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { defer, of, partition, share } from 'rxjs';
import { partition as partitionOperator } from 'rxjs/operators';
import { TestScheduler } from 'rxjs/testing';

const { example } = JSON.parse(readFileSync(
  new URL('../cards/B01-projection-selection/partition/spec.json', import.meta.url), 'utf8'
));
const scheduler = () => new TestScheduler((actual, expected) => {
  assert.deepEqual(actual, expected);
});
const isEven = (x: number) => x % 2 === 0;

test('canonical trace: both outputs and two independent source subscriptions', () => {
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const source$ = cold<number>(example.sourceMarble, example.sourceValues);
    const [accepted$, rejected$] = partition(source$, isEven);
    expectObservable(accepted$).toBe(example.acceptedMarble, example.acceptedValues);
    expectObservable(rejected$).toBe(example.rejectedMarble, example.rejectedValues);
    expectSubscriptions(source$.subscriptions).toBe(example.subscriptions);
  });
});

test('legacy pipeable form has the same trace', () => {
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const source$ = cold<number>(example.sourceMarble, example.sourceValues);
    const [accepted$, rejected$] = source$.pipe(partitionOperator(isEven));
    expectObservable(accepted$).toBe(example.acceptedMarble, example.acceptedValues);
    expectObservable(rejected$).toBe(example.rejectedMarble, example.rejectedValues);
    expectSubscriptions(source$.subscriptions).toBe(example.subscriptions);
  });
});

test('construction is lazy and each branch and reconnection owns its index', () => {
  let connections = 0;
  const calls: [number, number][] = [];
  const source$ = defer(() => { connections++; return of(1, 2, 3, 4); });
  const [accepted$, rejected$] = partition(source$, (a, i) => {
    calls.push([a, i]);
    return i % 2 === 1;
  });
  assert.equal(connections, 0);
  assert.deepEqual(calls, []);
  const accepted: number[] = [];
  const rejected: number[] = [];
  const repeated: number[] = [];
  accepted$.subscribe(x => accepted.push(x));
  assert.equal(connections, 1);
  rejected$.subscribe(x => rejected.push(x));
  accepted$.subscribe(x => repeated.push(x));
  assert.equal(connections, 3);
  assert.deepEqual(accepted, [2, 4]);
  assert.deepEqual(rejected, [1, 3]);
  assert.deepEqual(repeated, accepted);
  const expected = [[1, 0], [2, 1], [3, 2], [4, 3]];
  assert.deepEqual(calls, [...expected, ...expected, ...expected]);
});

test('different cold executions need not form one global partition', () => {
  let n = 0;
  const source$ = defer(() => of(++n));
  const [accepted$, rejected$] = partition(source$, isEven);
  const values: number[] = [];
  accepted$.subscribe(x => values.push(x)); // receives 1, rejects it
  rejected$.subscribe(x => values.push(x)); // receives 2, rejects it
  assert.equal(n, 2);
  assert.deepEqual(values, []);
});

test('cancel one branch while the other remains connected', () => {
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const source$ = cold<number>(example.sourceMarble, example.sourceValues);
    const [accepted$, rejected$] = partition(source$, isEven);
    expectObservable(accepted$, '-------!').toBe('-----b', { b: 2 });
    expectObservable(rejected$).toBe(example.rejectedMarble, example.rejectedValues);
    expectSubscriptions(source$.subscriptions).toBe(['^------!', '^-------------!']);
  });
});

test('source errors propagate on both connected branches', () => {
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const error = new Error('source');
    const source$ = cold<number>('--a--b--#', { a: 1, b: 2 }, error);
    const [accepted$, rejected$] = partition(source$, isEven);
    expectObservable(accepted$).toBe('-----b--#', { b: 2 }, error);
    expectObservable(rejected$).toBe('--a-----#', { a: 1 }, error);
    expectSubscriptions(source$.subscriptions).toBe(['^-------!', '^-------!']);
  });
});

test('a predicate exception only errors its own subscription', () => {
  let n = 0;
  const error = new Error('predicate');
  const source$ = defer(() => of(++n));
  const [accepted$, rejected$] = partition(source$, x => {
    if (x === 1) throw error;
    return false;
  });
  const errors: unknown[] = [];
  const rejected: number[] = [];
  accepted$.subscribe({ error: e => errors.push(e) });
  rejected$.subscribe(x => rejected.push(x));
  assert.deepEqual(errors, [error]);
  assert.deepEqual(rejected, [2]);
});

test('explicit share uses one overlapping upstream connection but two predicate evaluations', () => {
  let calls = 0;
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const source$ = cold<number>(example.sourceMarble, example.sourceValues);
    const [accepted$, rejected$] = partition(source$.pipe(share()), x => {
      calls++;
      return isEven(x);
    });
    expectObservable(accepted$).toBe(example.acceptedMarble, example.acceptedValues);
    expectObservable(rejected$).toBe(example.rejectedMarble, example.rejectedValues);
    expectSubscriptions(source$.subscriptions).toBe('^-------------!');
  });
  assert.equal(calls, 8);
});

test('empty source completes both branches without predicate calls', () => {
  let calls = 0;
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const source$ = cold('|');
    const [accepted$, rejected$] = partition(source$, () => { calls++; return true; });
    expectObservable(accepted$).toBe('|');
    expectObservable(rejected$).toBe('|');
    expectSubscriptions(source$.subscriptions).toBe(['(^!)', '(^!)']);
  });
  assert.equal(calls, 0);
});
