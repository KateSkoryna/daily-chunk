# `useState` with a function and without a setter

```tsx
const [offset] = useState(() => new Animated.Value(1));
```

**The function** is a lazy initial value. React calls it once, when the component first appears, and keeps the result. `useState(new Animated.Value(1))` would also keep the first object, but it would build a new one on every render and throw it away.

**No setter**: `useState` returns `[value, setValue]`. We take only the first, because we never replace the object. We change what is inside it (`offset.setValue(0)`, `Animated.timing(offset, …)`), and that does not render the component. The state is used as a place that keeps one object for the life of the component.

**Why it matters here**: an animation is tied to one `Animated.Value` object. A plain `const offset = new Animated.Value(1)` in the component body would be a new object on every render, and the block would jump back to its start.

| Tool                       | Keeps the object           | Use it when                                                        |
| -------------------------- | -------------------------- | ------------------------------------------------------------------ |
| `useState(() => create())` | for the component's life   | one object, made once, read while rendering                        |
| `useRef(null)`             | for the component's life   | a value for effects and handlers, not read while rendering         |
| `useMemo(() => …, [deps])` | until a dependency changes | the object depends on something, such as `glideStyle` on `starTop` |

`BlockWord.tsx` and `SectionDoneScreen.tsx` use it for `Animated.Value`s and for the styles built from them.
