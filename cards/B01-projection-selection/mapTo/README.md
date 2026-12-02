# B01.4 — mapTo

**Constant projection · RxJS 7.8.2 · visual standard v0.1**

![mapTo Operator Supercard](supercard.svg)

## Intuition

Replace every source value with the same configured value. It is the arrival of the source signal, not its payload, that determines when to emit.

## Algebra

- Observable arity: **1 : 1** — Source → Projected.
- Configuration: a constant value of type B (dashed arrow), not a projector function or an Observable port.
- Cω type: `B → (A* → B*)`, with unconstrained A.
- One output per normally processed next on an open subscription.

The exact implementation delegates to `map(() => value)`:

```ts
source$.pipe(mapTo('X'));
source$.pipe(map(() => 'X'));
```

Both descriptions have the same stream behavior for the captured constant.

## Behavior

**State:** capture the configured value when constructing the operator. No history of source values is needed. The underlying map index exists per subscription but is ignored by the constant projector. For an object constant, every emission carries the same object reference; no copy or freeze occurs.

**Time:** for every source next, synchronously emit the configured value in the same logical notification turn. No scheduler, deduplication or delay is introduced.

**Lifecycle:** forward completion and source errors. An empty source emits no constant. Downstream cancellation closes the upstream connection without synthesizing completion. No shared execution or inner subscription is introduced.

## Execution

The diagram depicts a cold virtual-time source, with all lanes using the same time scale.

| Frame | Source | Projected |
|---:|---|---|
| 0 | connect | connect |
| 2 | 1 | X |
| 5 | 2 | X |
| 8 | 3 | X |
| 11 | 4 | X |
| 14 | complete | complete |

The [spec.json](spec.json) fixture records the source and output events and upstream subscription interval.

## Deprecation and algebraic specialization

The 7.8.2 source marks mapTo deprecated, recommends `map(() => value)`, and announces planned removal of mapTo in v9 (the redundant explicit input-type overload in v8). Those are the plans recorded at the reference tag.

This operator remains useful for teaching specialization: a constant is lifted into a projection that ignores its arguments, then lifted into the Observable domain by map.

## Verification

Reviewed [mapTo implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mapTo.ts), [map delegation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/map.ts) and [upstream tests](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/mapTo-spec.ts). The SVG was rendered and inspected, and the fixture frame positions and subscription interval were statically checked. Nine new runtime tests are authored in [mapTo.test.ts](../../../tests/mapTo.test.ts), but not yet executed: the npm registry DNS lookup failed. Run npm install and npm test with Node 22.6+.

**Status:** authored; runtime tests and visual design approval pending.
