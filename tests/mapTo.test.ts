import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { defer, map, mapTo, of, take, Observable } from 'rxjs';
import { TestScheduler } from 'rxjs/testing';

const { example } = JSON.parse(readFileSync(
  new URL('../cards/B01-projection-selection/mapTo/spec.json', import.meta.url), 'utf8'
));
const scheduler = () => new TestScheduler((actual, expected) => {
  assert.deepEqual(actual, expected);
});

test('canonical trace: constant values, exact frames, completion and subscription', () => {
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const source$ = cold<number>(example.sourceMarble, example.sourceValues);
    expectObservable(source$.pipe(mapTo(example.constant))).toBe(example.outputMarble, example.outputValues);
    expectSubscriptions(source$.subscriptions).toBe(example.subscriptions);
  });
});

test('equivalent to map with a constant projector', () => {
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const source$ = cold<number>(example.sourceMarble, example.sourceValues);
    expectObservable(source$.pipe(mapTo(example.constant))).toBe(example.outputMarble, example.outputValues);
    expectObservable(source$.pipe(map(() => example.constant))).toBe(example.outputMarble, example.outputValues);
    expectSubscriptions(source$.subscriptions).toBe([example.subscriptions, example.subscriptions]);
  });
});

test('description is lazy and adds no sharing', () => {
  let connections = 0;
  const source$ = defer(() => { connections++; return of(1, 2, 3); });
  const projected$ = source$.pipe(mapTo('X'));
  assert.equal(connections, 0);
  const first: string[] = [];
  const second: string[] = [];
  projected$.subscribe(x => first.push(x));
  projected$.subscribe(x => second.push(x));
  assert.deepEqual(first, ['X', 'X', 'X']);
  assert.deepEqual(second, first);
  assert.equal(connections, 2);
});

test('captured object is emitted by reference, not cloned or frozen', () => {
  const constant = { count: 1 };
  const result: typeof constant[] = [];
  const projected$ = of(1, 2, 3).pipe(mapTo(constant));
  constant.count = 2;
  projected$.subscribe(x => result.push(x));
  assert.equal(result.length, 3);
  for (const value of result) assert.equal(value, constant);
  assert.equal(result[0].count, 2);
  assert.equal(Object.isFrozen(constant), false);
});

test('undefined is a valid constant, not a dropped value', () => {
  const values: unknown[] = [];
  of(1, 2).pipe(mapTo(undefined)).subscribe(x => values.push(x));
  assert.deepEqual(values, [undefined, undefined]);
});

test('empty source completes without emitting a constant', () => {
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const source$ = cold('|');
    expectObservable(source$.pipe(mapTo('X'))).toBe('|');
    expectSubscriptions(source$.subscriptions).toBe('(^!)');
  });
});

test('source error propagates without an extra constant', () => {
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const error = new Error('source');
    const source$ = cold<number>('--a--b--#', { a: 1, b: 2 }, error);
    expectObservable(source$.pipe(mapTo('X'))).toBe('--x--x--#', { x: 'X' }, error);
    expectSubscriptions(source$.subscriptions).toBe('^-------!');
  });
});

test('early cancellation tears down without completion', () => {
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const source$ = cold<number>('--a--b--c--|', { a: 1, b: 2, c: 3 });
    expectObservable(source$.pipe(mapTo('X')), '-------!').toBe('--x--x', { x: 'X' });
    expectSubscriptions(source$.subscriptions).toBe('^------!');
  });
});

test('synchronous source stops producing after downstream take', () => {
  const produced: number[] = [];
  const outputs: string[] = [];
  const source$ = new Observable<number>(subscriber => {
    for (let i = 0; i < 10 && !subscriber.closed; i++) {
      produced.push(i);
      subscriber.next(i);
    }
    if (!subscriber.closed) subscriber.complete();
  });
  source$.pipe(mapTo('X'), take(3)).subscribe(x => outputs.push(x));
  assert.deepEqual(produced, [0, 1, 2]);
  assert.deepEqual(outputs, ['X', 'X', 'X']);
});
