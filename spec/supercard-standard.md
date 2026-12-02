# RxJS Operator Supercard — visual calibration standard v0.1

**Canonical reference:** [B01.1 map](../cards/B01-projection-selection/map/README.md).

Algebra · Behavior · Execution. The approved map card defines the baseline composition; extend panels and lanes when behavior requires them, without treating all operators as unary.

## Layout and visual grammar

- Header: operator name, intention, RxJS version, bucket identifier, family and Observable port arity.
- Top left: Algebra, with labeled stream ports, configuration and succinct Cω types.
- Top right: Behavior, separating state rules from time and lifecycle rules. Include concurrency, cancellation and sharing when relevant.
- Center: Execution, with aligned source/operator/output lanes and extra signal or inner lanes where needed. Use one logical time scale. State the example's scheduling assumptions.
- Footer panels: Use cases and key takeaways.
- Base canvas 1100 × 816 SVG units, with 36-unit outer margins, 16-unit gutters and lightly rounded panels. Permit larger canvases for higher arity or more complex behavior.
- Typography: regular weight (400) for labels/body, medium weight (500) for operator names and headings. Avoid heavy bold. Font stack: Inter, DejaVu Sans, Arial, sans-serif.
- Palette: neutral background #f7f9fc, white panels, #26313e text, #ad246c magenta for operators/output, #7045a3 purple for configuration/control. Strokes approximately 1–1.5 units.
- Solid arrows = Observable ports; dashed arrows = non-stream configuration. A notifier is a stream input, not a dashed configuration arrow. Label every port by its role.
- Arity counts logical Observable descriptions at the interface, not emitted values or dynamic connections. Note partial application and higher-order output separately.
- Cω A* means Observable<A>, not an array. N₀ is the idealized nonnegative index domain. Provide a simplified teaching signature and an index-aware or other relevant overload signature where necessary.
- Completion bar, error marker and cancellation marker must remain distinguishable. Keep source/output events on the same time scale. Do not spread synchronous emissions across invented times.
- State, time and lifecycle claims are conditional on normal protocol execution; explicitly identify thrown user functions and cancellation.

## Multi-output extension (B01.3)

The [partition Supercard](../cards/B01-projection-selection/partition/README.md) extends the canonical layout to 1 : 2 arity. Label both outputs by semantic role and indicate their conditions separately from their stream types. Provide one aligned output lane per displayed branch. An illustrative representative source lane may compress identical traces, but label it explicitly and record all subscription intervals in the fixture. Do not imply shared execution merely from a branching description diagram. Keep completion, error and unsubscription local to the relevant connection.

## Quality gates

1. Review version-pinned source, exports, overloads, deprecations and upstream tests.
2. Author machine-readable specification, test fixture and human-readable card.
3. Render and visually inspect the SVG.
4. Execute the version-pinned tests and record results.
5. Mark verified only after the relevant checks pass; update the inventory.

This session creates the calibration SVG by explicit layout. The reusable rendering pipeline remains planned. Changes to the canonical design should be documented here and propagated to completed cards.
