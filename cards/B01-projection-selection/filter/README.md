# B01.2 — filter

**Selection · RxJS 7.8.2 · visual standard v0.1**

![filter Operator Supercard](supercard.svg)

## Intuition

Test each value against a predicate. A successful test forwards the original value; a failed test emits nothing. The source connection remains open after a rejection. No value is transformed.

## Algebra

- Observable ports: **1 : 1** — Source → Selected.
- Value cardinality per normally processed next: **1 : 0 or 1**.
- Predicate: non-stream configuration, represented by a dashed arrow.
- Simplified Cω type: `(A → Bool) → (A* → A*)`.
- Index-aware Cω type: `(A × N₀ → Bool) → (A* → A*)`.
- A type-guard predicate can narrow the output type to `S*` where `S` is a subtype of `A`. `filter(Boolean)` also has a truthiness-narrowing overload.
- The optional `thisArg` overload is deprecated in 7.8.2; `filter` itself is not.

## Behavior

**State:** initialize index to zero for each subscription. On each next, pass the value and current index to the predicate and increment the index before invocation. Rejected inputs count, too. No previous source values are retained.

**Time:** test synchronously in the incoming notification turn. Emit the original value if the predicate is truthy and the connection remains open. A false predicate causes no emission, not an error or completion. With a pure total predicate, accepted values preserve order and logical emission times.

**Lifecycle:** forward source completion and error. If the predicate throws, error and tear down upstream. Downstream cancellation closes upstream without synthesizing completion. No scheduler, shared execution or inner subscription is introduced.

## Execution

The card uses a cold virtual-time source with values 1, 2, 3 and 4.

```ts
const selected$ = source$.pipe(filter(x => x % 2 === 0));
```

| Frame | Source | Index | Predicate | Output |
|---:|---|---:|---|---|
| 0 | connect | — | — | connect |
| 2 | 1 | 0 | false | — |
| 5 | 2 | 1 | true | 2 |
| 8 | 3 | 2 | false | — |
| 11 | 4 | 3 | true | 4 |
| 14 | complete | — | — | complete |

The **drop marker** is an annotation of a suppressed next, never an output error signal. All lanes use the same virtual time scale. See [spec.json](spec.json) and [filter.test.ts](../../../tests/filter.test.ts).

## Comparison with map

Both use the 1 : 1 topology and a subscription-local index. map projects a value; filter decides whether the unchanged value is propagated. A normal map next produces one output, while a normal filter next produces zero or one.

## Verification

Reviewed the exact [7.8.2 implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/filter.ts) and [upstream tests](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/filter-spec.ts). The SVG was rendered and visually inspected. Local execution of the new test cases is pending because the npm registry was unreachable. Run `npm install` and `npm test` with Node 22.6+.

**Status:** authored; tests pending. Visual design approval pending.
