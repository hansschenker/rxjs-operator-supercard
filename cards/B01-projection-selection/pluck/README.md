# B01.5 — pluck

**Property extraction · RxJS 7.8.2 · visual standard v0.1**

![pluck Operator Supercard](supercard.svg)

## Intuition

Extract the same configured property path from every arriving source value. An unresolved path yields an actual undefined next value; it does not suppress the notification.

## Algebra

- Observable arity: **1 : 1** — Source → Extracted.
- Configuration: a nonempty path of property keys (string, number or symbol), not another Observable.
- Cω behavioral type: `Path → (A* → (B | undefined)*)`. A is the input type; B includes the possible resolved terminal property values (including null where applicable); | denotes a type union.
- TypeScript overloads infer nested property types using keyof for up to six keys; fallback overloads return unknown. The runtime can emit undefined even when an overload's declared type does not include it.
- A normally processed next produces one output value, not zero or one.

For a fixed nonempty path, the operator specializes map:

```ts
source$.pipe(pluck('user', 'id'));
source$.pipe(map(x => x?.user?.id));
```

The tagged source marks pluck deprecated, recommends map with optional chaining and announces planned removal in v8.

## Behavior

**State:** capture the path during description construction. Traverse it afresh on each source next; retain no history of source values. The delegated map index is unused.

**Value rule:** read keys in order using null-safe property access. If lookup yields undefined, return undefined. If an intermediate receiver is null or undefined, the next lookup returns undefined. A final resolved null is emitted as null. Other falsy values are preserved; objects are returned by reference, not cloned.

**Time:** lookup is synchronous, and the resulting value is emitted in the same logical notification turn. No scheduler or delay is added.

**Lifecycle:** forward completion and source errors. If a property access throws (including a getter or proxy trap), propagate an error through the stream and tear down upstream. An empty path instead throws immediately when calling pluck(), before subscription. Downstream cancellation closes the upstream subscription without synthesizing completion. No sharing or inner subscription is introduced.

## Execution

Cold virtual-time source. The diagram uses the same time scale on both timelines.

| Frame | Source | Extracted |
|---:|---|---|
| 0 | connect | connect |
| 2 | {user:{id:1}} | 1 |
| 5 | {user:{}} | undefined |
| 8 | {user:{id:null}} | null |
| 11 | {user:{id:4}} | 4 |
| 14 | complete | complete |

The [specification](spec.json) stores the exact trace. Because JSON does not encode undefined, undefinedOutputKeys explicitly identifies the missing output value entries that the test hydrates before passing the fixture to TestScheduler. These are next notifications, not empty positions in the output marble string.

## Verification

Reviewed the exact [pluck implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/pluck.ts), [map delegation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/map.ts) and [upstream tests](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/pluck-spec.ts). The SVG was rendered and inspected; fixture values, frames and subscription interval were checked statically. Twelve new runtime tests are authored in [pluck.test.ts](../../../tests/pluck.test.ts) but not executed: npm registry DNS resolution failed (EAI_AGAIN). Run npm install and npm test with Node 22.6+.

**Status:** authored; runtime tests and visual design approval pending.
