import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { defer, map, pluck, of, Observable, take } from 'rxjs';
import { TestScheduler } from 'rxjs/testing';

const { example } = JSON.parse(readFileSync(
  new URL('../cards/B01-projection-selection/pluck/spec.json', import.meta.url), 'utf8'
));
const outputValues = {
  ...example.outputValues,
  ...Object.fromEntries(example.undefinedOutputKeys.map((key: string) => [key, undefined]))
};
const scheduler = () => new TestScheduler((actual, expected) => {
  assert.deepEqual(actual, expected);
});
const extract = () => pluck('user', 'id');

test('canonical trace: resolved, undefined and null values at exact frames', () => {
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const source$ = cold(example.sourceMarble, example.sourceValues);
    expectObservable(source$.pipe(extract())).toBe(example.outputMarble, outputValues);
    expectSubscriptions(source$.subscriptions).toBe(example.subscriptions);
  });
});

test('fixed nonempty path is equivalent to map with optional chaining', () => {
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const source$ = cold<{ user?: { id?: number | null } | null }>(example.sourceMarble, example.sourceValues);
    expectObservable(source$.pipe(extract())).toBe(example.outputMarble, outputValues);
    expectObservable(source$.pipe(map(x => x?.user?.id))).toBe(example.outputMarble, outputValues);
    expectSubscriptions(source$.subscriptions).toBe([example.subscriptions, example.subscriptions]);
  });
});

test('construction is lazy and lookup is evaluated per connection', () => {
  let connections = 0;
  let lookups = 0;
  const source$ = defer(() => {
    connections++;
    return of({ get id() { return ++lookups; } });
  });
  const extracted$ = source$.pipe(pluck('id'));
  assert.equal(connections, 0);
  assert.equal(lookups, 0);
  const values: unknown[] = [];
  extracted$.subscribe(x => values.push(x));
  extracted$.subscribe(x => values.push(x));
  assert.equal(connections, 2);
  assert.equal(lookups, 2);
  assert.deepEqual(values, [1, 2]);
});

test('empty path throws during construction, before subscription', () => {
  assert.throws(() => pluck(), /list of properties cannot be empty/);
});

test('nullish intermediates yield undefined; final falsy values are retained', () => {
  const values: unknown[] = [];
  of(null, undefined, {}, { user: null }, { user: {} },
    { user: { id: undefined } }, { user: { id: null } },
    { user: { id: 0 } }, { user: { id: false } }, { user: { id: '' } })
    .pipe(extract()).subscribe(x => values.push(x));
  assert.deepEqual(values, [
    undefined, undefined, undefined, undefined, undefined, undefined,
    null, 0, false, ''
  ]);
});

test('numeric and symbol keys are supported', () => {
  const key = Symbol('id');
  const values: unknown[] = [];
  of({ items: [{ [key]: 42 }] }).pipe(pluck('items', 0, key))
    .subscribe(x => values.push(x));
  assert.deepEqual(values, [42]);
});

test('an extracted object is returned by reference', () => {
  const object = { id: 1 };
  const values: unknown[] = [];
  of({ user: object }).pipe(pluck('user')).subscribe(x => values.push(x));
  assert.equal(values[0], object);
});

test('throwing property getter errors and closes upstream', () => {
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const error = new Error('getter');
    const source$ = cold('--a--b--c--|', {
      a: { id: 1 }, b: { get id(): number { throw error; } }, c: { id: 3 }
    });
    expectObservable(source$.pipe(pluck('id'))).toBe('--a--#', { a: 1 }, error);
    expectSubscriptions(source$.subscriptions).toBe('^----!');
  });
});

test('source errors propagate without extra values', () => {
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const error = new Error('source');
    const source$ = cold('--a--b--#', { a: { id: 1 }, b: {} }, error);
    expectObservable(source$.pipe(pluck('id'))).toBe('--a--b--#', { a: 1, b: undefined }, error);
    expectSubscriptions(source$.subscriptions).toBe('^-------!');
  });
});

test('empty source completes without emitting undefined', () => {
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const source$ = cold('|');
    expectObservable(source$.pipe(pluck('id'))).toBe('|');
    expectSubscriptions(source$.subscriptions).toBe('(^!)');
  });
});

test('downstream cancellation closes upstream without synthetic completion', () => {
  scheduler().run(({ cold, expectObservable, expectSubscriptions }) => {
    const source$ = cold(example.sourceMarble, example.sourceValues);
    expectObservable(source$.pipe(extract()), '-------!').toBe('--a--b', outputValues);
    expectSubscriptions(source$.subscriptions).toBe('^------!');
  });
});

test('synchronous production stops when downstream take closes the connection', () => {
  const produced: number[] = [];
  const outputs: unknown[] = [];
  const source$ = new Observable<{ id: number }>(subscriber => {
    for (let i = 0; i < 10 && !subscriber.closed; i++) {
      produced.push(i);
      subscriber.next({ id: i });
    }
    if (!subscriber.closed) subscriber.complete();
  });
  source$.pipe(pluck('id'), take(3)).subscribe(x => outputs.push(x));
  assert.deepEqual(produced, [0, 1, 2]);
  assert.deepEqual(outputs, [0, 1, 2]);
});
