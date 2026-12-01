import { cssInterop } from 'nativewind';
import Svg, { ClipPath, Defs, G, Path } from 'react-native-svg';

cssInterop(Svg, {
  className: { target: 'style', nativeStyleToProp: { color: 'color' } },
});

export { ClipPath, Defs, G, Path, Svg };
