import { IconProps } from './typings';

// Props that must never reach the <div> rendered by an icon:
// - color, marginLeft and marginRight are consumed by the icon style
// - kind, pattern and size are forwarded by Button to its IconComponent
export const getIconDivProps = (props: IconProps & { kind?: unknown }) => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { color, marginRight, marginLeft, kind, pattern, size, ...result } = props;
  return result;
};
