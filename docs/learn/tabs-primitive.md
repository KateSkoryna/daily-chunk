# Tabs from a primitive

`SegmentedTabs` is built on `@rn-primitives/tabs`, the tabs part of React Native Reusables. A primitive is a component with behaviour and no looks: it knows the `tab` and `tablist` roles, `aria-selected`, the arrow keys and which tab is selected. We add the looks once, in `SegmentedTabs`.

- **Controlled:** the screen holds `value` and gets `onValueChange`. The primitive keeps no selection of its own.
- **No panels:** the primitive gives every tab `aria-controls` that points at a panel. The word bank has one list under the tabs, not one panel per tab, so that id would point at nothing and the accessibility check fails. `SegmentedTabs.Tab` passes `aria-controls={undefined}` to remove it.
- **Arrow keys** work on the web only, because they come from Radix underneath. The selection follows the focus (`activationMode` automatic).
- **Why a compound component:** `SegmentedTabs.Tab` reads the selected value from the primitive's context, so each tab knows if it is selected without the screen passing it.
