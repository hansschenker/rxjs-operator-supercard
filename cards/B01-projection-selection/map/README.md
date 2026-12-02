# B01.1 — map

**Canonical calibration card · RxJS 7.8.2 · visual design approved**

![map Operator Supercard](supercard.svg)

## Intuition

Transform each source value using a projection. The result is another Observable description. Connecting to it establishes an upstream subscription; the operator itself introduces neither scheduling nor sharing.

## Algebra

- Observable ports: **1 : 1** (Source → Projected).
- Projection is non-stream configuration, shown with a dashed arrow.
- Simplified Cω type: `(A → B) → (A* → B*)`.
- Index-aware Cω type: `(A × N₀ → B) → (A* → B*)`.
- `N₀` denotes the nonnegative index domain as an abstraction of JavaScript's number counter. `A*` denotes an Observable description, not an array.
- TypeScript: `map<T, R>(project: (value: T, index: number) => R): OperatorFunction<T, R>`.
- The optional legacy `thisArg` overload is deprecated, not the operator.

## Behavior

**State:** initialize a subscription-local index to zero. For each next(a), read and increment the index and invoke project(a, i). No value history is stored.

**Time:** run the projection synchronously in the incoming notification turn. For a pure, total projector, emit one value per source value at its logical emission time and preserve order. No scheduler is introduced.

**Lifecycle:** propagate source completion and error. If the projector throws, error the output and close the upstream connection. On downstream cancellation, unsubscribe upstream without emitting a synthetic complete signal. The operator adds no sharing.

## Execution

The card depicts a cold TestScheduler source, not a bare synchronous of(1, 2, 3, 4).

| Frame | Source | Output |
|---:|---|---|
| 0 | connect | connect |
| 2 | 1 | 10 |
| 5 | 2 | 20 |
| 8 | 3 | 30 |
| 11 | 4 | 40 |
| 14 | complete | complete |

```ts
const projected$ = source$.pipe(map(x => x * 10));
```

The timing, values and subscription expectations are in [spec.json](spec.json); [tests/map.test.ts](../../../tests/map.test.ts) consumes that fixture.

## Verification

Reviewed the exact [7.8.2 implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/map.ts) and [upstream tests](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/map-spec.ts). The visual calibration has been rendered, inspected and approved. The new tests have not been executed because npm installation was unavailable in the authoring environment. Run `npm install` followed by `npm test` with Node 22.6+.

**Status:** authored; test execution pending. The SVG is the canonical visual reference. The generalized data-driven renderer remains planned.
