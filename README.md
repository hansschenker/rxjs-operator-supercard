# RxJS Operator Supercards

**Algebra, Behavior and Execution at a Glance**

One operator. One Supercard. Three dimensions of understanding.

A visual reference for the course **RxJS – Do not fear the Algebra**. Maximum semantic density with minimum visual complexity.

## Browse the Supercards with VitePress

The documentation website is generated from `manifest/operators.json`, the 17 behavior-family definitions in `manifest/buckets.json`, and the canonical card README, spec and SVG files. There are no manually duplicated Supercards in the site.

- Behavior-family sidebar and gallery pages.
- Alphabetical index covering the complete operator inventory.
- Full-width Supercard pages with previous/next navigation in teaching order, plus local search.
- Explicit status for planned, authored and verified operators.

Use Node 22.6+ and run:

```sh
npm install
npm run dev
```

Open the URL printed by VitePress. For a production build:

```sh
npm run build
npm run preview
```

`npm run docs:check` runs the dependency-free site generation checks. `npm run docs:generate` regenerates `docs/generated/` from the manifest and card files. Restart the dev server after adding a new card or changing the inventory; dev and build regenerate the site automatically. The generated directory is ignored by Git. VitePress 1.6.4 uses the compatible Vite 5.4 line.

GitHub Pages project base: `/rxjs-operator-supercard/`. To deploy under a different base, set `DOCS_BASE` (with leading and trailing slashes) before building. The expected Pages URL is `https://hansschenker.github.io/rxjs-operator-supercard/` once Pages is configured and a deployment succeeds.

The deployment workflow is `.github/workflows/docs.yml`. In repository **Settings → Pages → Build and deployment → Source**, select **GitHub Actions**, then run **Deploy Supercard documentation** from the Actions tab. Subsequent pushes to `main` rebuild and deploy the site. The site build checks run independently of the RxJS behavioral tests; their status remains separately tracked. No package lock existed at setup; commit the generated `package-lock.json` after the first successful local `npm install` to make subsequent deployments reproducible.

## Teaching model

**RxJS = Algebra + Behavior + Execution**

- Algebra: composition of Observable descriptions using combinators.
- Behavior: state, value/action and time rules (including concurrency, cancellation and lifecycle).
- Execution: those rules applied to actual signals after connection.

This is a teaching model, not a mathematical identity.

## Scope and reference version

Reference: [ReactiveX/rxjs — tag 7.8.2](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators). The moving 7.x branch is not the version baseline. Cross-check against [rxjs/operators exports](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/operators/index.ts) and [root exports](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/index.ts).

Inventory: **117 source files = 113 operator cards + 4 internal implementation helpers**. One planned card per operator file; deprecated aliases and variants remain in scope. `onErrorResumeNextWith.ts` is one card, also covering the legacy `onErrorResumeNext` pipeable export (distinguish it from the creation function). Other root creation functions and constants from `src/internal/observable` are outside this initial inventory; a separate source-combinator extension can cover 0 : 1 creation.

Coverage was checked programmatically against the tagged directory: no missing names, extra names, or duplicates. The four internal files are not public operator cards.

## Production roadmap — 17 buckets

Each bucket groups operators by primary teaching behavior, not an exclusive mathematical taxonomy. Cross-reference secondary behavior families. Start with canonical operators, then variants and deprecated aliases. No card is marked complete until validated.

| Bucket | Behavior family | Cards | Status |
|---|---|---:|---|
| 01 | Projection and selection | 5 | 5/5 authored; tests pending |
| 02 | State and history | 5 | Planned |
| 03 | Take and skip | 8 | Planned |
| 04 | Search and quantification | 9 | Planned |
| 05 | Reduction and aggregation | 5 | Planned |
| 06 | Sequence construction and combination | 6 | Planned |
| 07 | Multi-source coordination | 7 | Planned |
| 08 | Flattening — merge and concat | 7 | Planned |
| 09 | Flattening — switch and exhaust | 6 | Planned |
| 10 | Higher-order coordination and recursion | 6 | Planned |
| 11 | Time-based gating and sampling | 8 | Planned |
| 12 | Time shifting, scheduling and measurement | 6 | Planned |
| 13 | Buffering | 5 | Planned |
| 14 | Windowing and grouping | 6 | Planned |
| 15 | Lifetime, recovery and repetition | 10 | Planned |
| 16 | Connection and sharing | 9 | Planned |
| 17 | Observation and protocol | 5 | Planned |
| | **Total** | **113** | **5 authored / 0 verified** |

### B01 — Projection and selection (5)

Projection functions, predicates and complementary routing.

- [ ] [`map`](cards/B01-projection-selection/map/README.md) — canonical visual standard approved; tests pending
- [ ] [`mapTo`](cards/B01-projection-selection/mapTo/README.md) — authored; tests and design approval pending
- [ ] [`pluck`](cards/B01-projection-selection/pluck/README.md) — authored; tests and design approval pending
- [ ] [`filter`](cards/B01-projection-selection/filter/README.md) — authored; tests and design approval pending
- [ ] [`partition`](cards/B01-projection-selection/partition/README.md) — authored; tests and design approval pending

### B02 — State and history (5)

State feedback, previous values, keys and equality.

- [ ] [`scan`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/scan.ts)
- [ ] [`pairwise`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/pairwise.ts)
- [ ] [`distinct`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/distinct.ts)
- [ ] [`distinctUntilChanged`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/distinctUntilChanged.ts)
- [ ] [`distinctUntilKeyChanged`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/distinctUntilKeyChanged.ts)

### B03 — Take and skip (8)

Count, predicate, signal and completion boundaries.

- [ ] [`take`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/take.ts)
- [ ] [`takeLast`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/takeLast.ts)
- [ ] [`takeUntil`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/takeUntil.ts)
- [ ] [`takeWhile`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/takeWhile.ts)
- [ ] [`skip`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/skip.ts)
- [ ] [`skipLast`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/skipLast.ts)
- [ ] [`skipUntil`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/skipUntil.ts)
- [ ] [`skipWhile`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/skipWhile.ts)

### B04 — Search and quantification (9)

Selection, predicates, cardinality checks and sequence comparison.

- [ ] [`first`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/first.ts)
- [ ] [`last`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/last.ts)
- [ ] [`single`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/single.ts)
- [ ] [`elementAt`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/elementAt.ts)
- [ ] [`find`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/find.ts)
- [ ] [`findIndex`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/findIndex.ts)
- [ ] [`every`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/every.ts)
- [ ] [`isEmpty`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/isEmpty.ts)
- [ ] [`sequenceEqual`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/sequenceEqual.ts)

### B05 — Reduction and aggregation (5)

State accumulation with completion-dependent output.

- [ ] [`reduce`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/reduce.ts)
- [ ] [`count`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/count.ts)
- [ ] [`min`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/min.ts)
- [ ] [`max`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/max.ts)
- [ ] [`toArray`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/toArray.ts)

### B06 — Sequence construction and combination (6)

Prepending, appending, concurrent and sequential connection policies.

- [ ] [`startWith`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/startWith.ts)
- [ ] [`endWith`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/endWith.ts)
- [ ] [`merge`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/merge.ts)
- [ ] [`mergeWith`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/mergeWith.ts)
- [ ] [`concat`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/concat.ts)
- [ ] [`concatWith`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/concatWith.ts)

### B07 — Multi-source coordination (7)

Latest-value state, positional queues and winner selection.

- [ ] [`combineLatest`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/combineLatest.ts)
- [ ] [`combineLatestWith`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/combineLatestWith.ts)
- [ ] [`withLatestFrom`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/withLatestFrom.ts)
- [ ] [`zip`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/zip.ts)
- [ ] [`zipWith`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/zipWith.ts)
- [ ] [`race`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/race.ts)
- [ ] [`raceWith`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/raceWith.ts)

### B08 — Flattening — merge and concat (7)

Overlap, concurrency limits, queueing, and projection.

- [ ] [`mergeAll`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/mergeAll.ts)
- [ ] [`mergeMap`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/mergeMap.ts)
- [ ] [`mergeMapTo`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/mergeMapTo.ts)
- [ ] [`flatMap`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/flatMap.ts)
- [ ] [`concatAll`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/concatAll.ts)
- [ ] [`concatMap`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/concatMap.ts)
- [ ] [`concatMapTo`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/concatMapTo.ts)

### B09 — Flattening — switch and exhaust (6)

Cancellation of prior inners versus ignoring new values while busy.

- [ ] [`switchAll`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/switchAll.ts)
- [ ] [`switchMap`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/switchMap.ts)
- [ ] [`switchMapTo`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/switchMapTo.ts)
- [ ] [`exhaustAll`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/exhaustAll.ts)
- [ ] [`exhaustMap`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/exhaustMap.ts)
- [ ] [`exhaust`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/exhaust.ts)

### B10 — Higher-order coordination and recursion (6)

Outer completion, dynamic inner connections, recursive projection and stateful flattening.

- [ ] [`combineLatestAll`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/combineLatestAll.ts)
- [ ] [`combineAll`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/combineAll.ts)
- [ ] [`zipAll`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/zipAll.ts)
- [ ] [`expand`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/expand.ts)
- [ ] [`mergeScan`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/mergeScan.ts)
- [ ] [`switchScan`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/switchScan.ts)

### B11 — Time-based gating and sampling (8)

Signal-controlled and duration-controlled emission policies.

- [ ] [`audit`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/audit.ts)
- [ ] [`auditTime`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/auditTime.ts)
- [ ] [`debounce`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/debounce.ts)
- [ ] [`debounceTime`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/debounceTime.ts)
- [ ] [`sample`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/sample.ts)
- [ ] [`sampleTime`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/sampleTime.ts)
- [ ] [`throttle`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/throttle.ts)
- [ ] [`throttleTime`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/throttleTime.ts)

### B12 — Time shifting, scheduling and measurement (6)

Scheduler boundaries, delayed delivery, and time measurement.

- [ ] [`delay`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/delay.ts)
- [ ] [`delayWhen`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/delayWhen.ts)
- [ ] [`subscribeOn`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/subscribeOn.ts)
- [ ] [`observeOn`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/observeOn.ts)
- [ ] [`timestamp`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/timestamp.ts)
- [ ] [`timeInterval`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/timeInterval.ts)

### B13 — Buffering (5)

Accumulate values into arrays; opening and closing conditions.

- [ ] [`buffer`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/buffer.ts)
- [ ] [`bufferCount`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/bufferCount.ts)
- [ ] [`bufferTime`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/bufferTime.ts)
- [ ] [`bufferToggle`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/bufferToggle.ts)
- [ ] [`bufferWhen`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/bufferWhen.ts)

### B14 — Windowing and grouping (6)

Higher-order streams, window boundaries, key-based groups and lifetimes.

- [ ] [`window`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/window.ts)
- [ ] [`windowCount`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/windowCount.ts)
- [ ] [`windowTime`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/windowTime.ts)
- [ ] [`windowToggle`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/windowToggle.ts)
- [ ] [`windowWhen`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/windowWhen.ts)
- [ ] [`groupBy`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/groupBy.ts)

### B15 — Lifetime, recovery and repetition (10)

Completion and error rules, reconnection, fallback, timer and signal conditions.

- [ ] [`defaultIfEmpty`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/defaultIfEmpty.ts)
- [ ] [`throwIfEmpty`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/throwIfEmpty.ts)
- [ ] [`catchError`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/catchError.ts)
- [ ] [`onErrorResumeNextWith`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/onErrorResumeNextWith.ts)
- [ ] [`retry`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/retry.ts)
- [ ] [`retryWhen`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/retryWhen.ts)
- [ ] [`repeat`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/repeat.ts)
- [ ] [`repeatWhen`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/repeatWhen.ts)
- [ ] [`timeout`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/timeout.ts)
- [ ] [`timeoutWith`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/timeoutWith.ts)

### B16 — Connection and sharing (9)

Production versus distribution, shared connections, replay and reset policies.

- [ ] [`connect`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/connect.ts)
- [ ] [`share`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/share.ts)
- [ ] [`shareReplay`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/shareReplay.ts)
- [ ] [`refCount`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/refCount.ts)
- [ ] [`multicast`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/multicast.ts)
- [ ] [`publish`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/publish.ts)
- [ ] [`publishBehavior`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/publishBehavior.ts)
- [ ] [`publishLast`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/publishLast.ts)
- [ ] [`publishReplay`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/publishReplay.ts)

### B17 — Observation and protocol (5)

Side effects, teardown, protocol signals as data, and suppression of next values.

- [ ] [`tap`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/tap.ts)
- [ ] [`finalize`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/finalize.ts)
- [ ] [`materialize`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/materialize.ts)
- [ ] [`dematerialize`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/dematerialize.ts)
- [ ] [`ignoreElements`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/ignoreElements.ts)

## Internal helper appendix (not counted as Supercards)

- [`OperatorSubscriber`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/OperatorSubscriber.ts)
- [`joinAllInternals`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/joinAllInternals.ts)
- [`mergeInternals`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/mergeInternals.ts)
- [`scanInternals`](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal/operators/scanInternals.ts)

## Canonical Supercard layout

1. **Header** — operator name, behavior family, one-sentence intention.
2. **Algebra** — semantic structure diagram with source, signal, projector, predicate, reducer or other role labels; Cω type signature; Observable input:output arity; parameter types.
3. **Behavior** — concise State and Time rules, with value/action rules, lifecycle, cancellation, concurrency and sharing when relevant.
4. **Execution** — aligned source / operator / output marble diagram, extra signal or inner lanes where necessary, brief execution trace and explicit completion/error/cancellation markers.
5. **Use cases and takeaways** — practical purposes and important guarantees, restrictions and deprecation notes.

### Visual language

- Restrained RxJS magenta/pink, purple for configuration/control roles, neutral text and light borders.
- Regular-weight labels and medium-weight operator names; thin lines; no overly bold typography.
- Solid arrows: Observable ports, labeled by semantic role. Dashed arrows: non-stream configuration. Dynamic projector outputs are not counted as independent static Observable inputs.
- Count Observable descriptions at the declared interface, not emitted values or runtime connections. For example: partition is 1 : 2, groupBy is 1 : 1 with higher-order output, share is 1 : 1 with potentially many subscribers. A pipeable operator with a bound signal is unary as a JavaScript function but has two logical stream dependencies; the diagram shows those logical dependencies.
- Use Cω stream notation A*, B*, (A*)*, [A]*; disambiguate value cardinality from port arity. Show type-changing and important overloads explicitly.
- Use one time scale across marble lanes; show actual start/end/cancellation of temporal intervals. No artificial time delays for synchronous emissions; use explicit virtual scheduling for separated times.

## Proposed repository structure

```text
README.md
manifest/operators.json              # generated coverage/status inventory
spec/supercard-standard.md           # shared visual/semantic contract
cards/B01-projection-selection/
  map/
    spec.json                        # structured source of truth
    README.md                        # specification, example and references
    supercard.svg                    # scalable canonical image
    supercard.png                    # optional portable rendering
tests/                               # RxJS 7.8.2 TestScheduler fixtures
scripts/                             # deterministic renderer and coverage checks
```

Proposed implementation: data-driven SVG rendering from structured specifications, optional PNG exports, TypeScript and RxJS 7.8.2, deterministic TestScheduler tests. Do not hand-draw contradictory examples. The calibration card, specification, manifest and test fixture are implemented. The reusable renderer and coverage automation remain planned.

## Definition of done (per card)

- Verify exact RxJS 7.8.2 implementation, public exports, overloads, relevant upstream tests and deprecation status.
- Specify correct semantic ports, type and cardinality, and separate static arity from runtime topology.
- Specify applicable value, state, time, terminal and cancellation rules; state whether connections are individual or shared where material.
- Write a deterministic example and test its emission times, values and termination; include subscription assertions where they are important.
- Render the SVG, inspect it for readable typography, no clipped labels, consistent alignment and correct timelines.
- Link source and tests, update coverage status, and review/commit one completed bucket or manageable sub-batch.

## B01.1 — Canonical calibration

The [map Supercard](cards/B01-projection-selection/map/README.md) is the approved visual reference. See the [visual standard v0.1](spec/supercard-standard.md) and [inventory](manifest/operators.json).

![map Operator Supercard](cards/B01-projection-selection/map/supercard.svg)

Source and upstream tests reviewed. Six new executable test cases are authored; local execution is pending because npm installation was unavailable. Run `npm install` and `npm test` with Node 22.6+.

## B01.2 — Selection

The [filter Supercard](cards/B01-projection-selection/filter/README.md) extends the approved visual grammar with a drop marker to distinguish rejected values from emitted values. Its Observable port arity is 1 : 1, while its per-value cardinality is 0 or 1 output. Nine additional behavioral test cases are authored, but not yet executed.

![filter Operator Supercard](cards/B01-projection-selection/filter/supercard.svg)

## B01.3 — Conditional routing

The [partition Supercard](cards/B01-projection-selection/partition/README.md) introduces 1 : 2 topology, complementary predicate labels and two aligned output timelines. It distinguishes two descriptions from a shared execution, and documents the preferred root function and deprecated pipeable form. Nine additional runtime test cases are authored; execution remains pending.

![partition Operator Supercard](cards/B01-projection-selection/partition/supercard.svg)

## B01.4 — Constant projection

The [mapTo Supercard](cards/B01-projection-selection/mapTo/README.md) specializes map with a constant configuration port, preserving the 1 : 1 topology and the emission times. It records the 7.8.2 deprecation and the preferred equivalent map(() => value). Nine additional runtime tests are authored; execution remains pending.

![mapTo Operator Supercard](cards/B01-projection-selection/mapTo/supercard.svg)

## B01.5 — Property extraction

The [pluck Supercard](cards/B01-projection-selection/pluck/README.md) specializes map with a nonempty property path. It distinguishes an undefined next from a suppressed emission, preserves a final null, and documents construction-time and property-access errors. Twelve additional runtime tests are authored; execution remains pending.

![pluck Operator Supercard](cards/B01-projection-selection/pluck/supercard.svg)

### B01 — Authoring complete

All five Supercards for Projection and Selection are authored and committed. They establish the canonical 1 : 1 and 1 : 2 layouts, predicate, projection, constant and property-path configuration roles, suppressed emissions, complementary output lanes and explicit connection semantics. Runtime verification is pending for all five cards; individual design review remains pending except for the approved map calibration.

Next production bucket: B02 — State and history (scan, pairwise, distinct, distinctUntilChanged, distinctUntilKeyChanged).

## Attribution

Project owner: hansschenker. Planning and documentation assistance: ChatGPT (OpenAI GPT-6.2).
