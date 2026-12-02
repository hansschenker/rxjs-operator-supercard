# B01.3 — partition

**Routing · RxJS 7.8.2 · visual standard v0.1**

![partition Operator Supercard](supercard.svg)

## Intuition

Produce two Observable descriptions from a source and a predicate: Accepted and Rejected. The descriptions are complementary filters, not automatically a shared execution with two receivers.

## Algebra

- Observable port arity: **1 : 2** (Source → Accepted, Rejected).
- Predicate is non-stream configuration; the two outputs are a tuple of Observable descriptions.
- Simplified Cω signature: `(A → Bool) → (A* → A* × A*)`.
- Index-aware signature: `(A × N₀ → Bool) → (A* → A* × A*)`.
- Root function, for an Observable source: `A* × (A × N₀ → Bool) → A* × A*`. The actual root function accepts ObservableInput<A>.
- The root function supports type-guard narrowing of both branches; its optional thisArg overload is deprecated. The entire pipeable variant from rxjs/operators is deprecated, not the root function.

```ts
import { partition } from 'rxjs';
const [accepted$, rejected$] = partition(source$, x => x % 2 === 0);
```

Conceptual equivalent for an Observable source:

```ts
const partitionWith = <A>(p: (a: A, i: number) => boolean) =>
  (source$: Observable<A>) => [
    source$.pipe(filter(p)),
    source$.pipe(filter((a, i) => !p(a, i)))
  ] as const;
```

The legacy pipeable version has precisely this complementary-filter structure (with support for thisArg). It returns a pair, rather than a standard OperatorFunction result.

## Behavior

**State:** a separate zero-based index is created for each subscription to either branch. The index increments for every source next, including rejected values. No value history is retained.

**Time:** the predicate is evaluated synchronously on each branch. Accepted uses p; Rejected uses its negation. Forward the unchanged value when the branch's predicate succeeds. No scheduler or inner connection is introduced.

**Connection and lifecycle:** each branch subscribes upstream separately. Completion, source errors, thrown predicate exceptions and cancellation affect that connection independently. Cancellation never synthesizes completion.

**Sharing:** cold production may execute twice when both branches subscribe. Sharing upstream can avoid duplicate production when subscriptions overlap, but does not eliminate duplicate predicate evaluations. A late subscription, an index-sensitive predicate with unequal histories, or an impure predicate can invalidate the intuitive global routing picture. To evaluate a predicate once per shared source occurrence, classify first, then share and filter the classified data, with appropriate connection management.

## Execution

Both branch connections start at virtual frame 0, and the cold source produces the same trace independently. The card compresses those identical source traces into one representative lane.

| Frame | Source per connection | Accepted | Rejected |
|---:|---|---|---|
| 0 | connect | connect | connect |
| 2 | 1 | — | 1 |
| 5 | 2 | 2 | — |
| 8 | 3 | — | 3 |
| 11 | 4 | 4 | — |
| 14 | complete | complete | complete |

The shared time scale illustrates two independent, aligned executions, not a claim that partition subscribes once. The [fixture](spec.json) records both source subscription intervals.

## Verification

Reviewed [legacy operator](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/partition.ts), [preferred root function](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/partition.ts), [predicate negation helper](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/not.ts) and [upstream test suite](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/partition-spec.ts). No separate spec/operators/partition-spec.ts exists at the tag; the root suite covers the equivalent behavior and the new tests additionally compare the legacy variant.

The SVG was rendered and visually inspected. The trace frame positions and both subscription intervals were checked against the fixture. The new runtime tests in [partition.test.ts](../../../tests/partition.test.ts) are authored but not executed: npm registry DNS resolution failed. Run npm install and npm test with Node 22.6+.

**Status:** authored; tests and visual design approval pending.
