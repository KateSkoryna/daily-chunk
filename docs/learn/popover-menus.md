# Menus that float over the page

**What it is.** A popover is a panel drawn on top of the page, next to the
button that opened it. It is rendered through a _portal_: the element is placed
at the root of the app, not inside its parent, so nothing around it can clip it
or push it aside.

**Why we use it.** Sort and Filter must not move the word list. The primitive
(`@rn-primitives/popover`) finds the button's position, flips the panel when
there is no room, and closes it on Escape, Back or a press outside.

**Where it is.** `apps/app/src/components/ui/popover.tsx`; `PortalHost` in
`apps/app/app/_layout.tsx` is where portals land on phones.
