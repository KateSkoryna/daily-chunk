# Navigation shell: tabs, drawer, leaving a lesson

## What it is

The frame around the screens: the tab bar at the bottom, the burger menu (drawer) and the lesson flow. Every menu item and tab opens a real screen.

## Where it lives

- `apps/app/app/(tabs)/_layout.tsx`: Expo Router `Tabs` with our `TabBar` as its bar, and the `Drawer`. A folder in parentheses is a **group**: it shares a layout but is not part of the URL (`/lessons`, not `/(tabs)/lessons`).
- `apps/app/app/account.tsx`, `review/`, `word-bank.tsx`, `boss/`, `settings.tsx`, `confirm.tsx`: the pages the menu opens. `app/lesson/[task].tsx` is a **dynamic route**: the name in brackets is a parameter.
- `apps/app/app/lesson/_layout.tsx`: the lesson stack and the leave guard.
- `src/components/Drawer`, `src/features/navigation/`: the drawer (profile row, version line), the leave dialog.

## How leaving a lesson is stopped

`usePreventRemove(true, callback)` tells the router "do not remove this screen". When someone presses back, swipes or closes the page, the router calls our callback with the action it paused. We keep it, show `LeaveLessonDialog`, and if they press Leave we dispatch the kept action. The Done screen turns the guard off because nothing is lost there.

## How it is tested

`npm run e2e` (in `apps/app`) exports the web app, serves `dist`, and drives it with Playwright: every tab, every drawer item, Escape, and the leave prompt.
