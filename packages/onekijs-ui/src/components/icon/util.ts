import { IconProps } from './typings';

// Props that must never reach the <div> rendered by an icon:
// - color, marginLeft, marginRight, width and height are consumed by the icon style
// - kind, pattern and size are forwarded by Button to its IconComponent
export const getIconDivProps = (props: IconProps & { kind?: unknown }) => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { color, marginRight, marginLeft, width, height, kind, pattern, size, ...result } = props;
  return result;
};
