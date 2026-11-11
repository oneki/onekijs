import React, { FC, isValidElement, ReactNode } from 'react';
import AssistantIcon from '../../icon/AssistantIcon';
import FileIcon from '../../icon/FileIcon';
import SearchIcon from '../../icon/SearchIcon';
import ThinkingIcon from '../../icon/ThinkingIcon';
import ToolIcon from '../../icon/ToolIcon';
import { IconProps } from '../../icon/typings';
import WarningIcon from '../../icon/WarningIcon';
import { ChatIcon } from '../typings';
import { ChatToolIconKey, resolveToolIcon } from '../util';

const COMPONENT_TYPES = [Symbol.for('react.forward_ref'), Symbol.for('react.memo'), Symbol.for('react.lazy')];

/**
 * True for a component that is not a function: `styled(...)` components and `memo`/`forwardRef` components are
 * objects
 */
const isComponentObject = (value: unknown): boolean =>
  typeof value === 'object' &&
  value !== null &&
  !isValidElement(value) &&
  COMPONENT_TYPES.includes((value as { $$typeof?: symbol }).$$typeof as symbol);

/**
 * Renders a `ChatIcon`: an element is returned as is, a component (a function, a `styled` component, ...) is rendered
 * with `props`, anything else (text, number) is returned as is
 */
export const renderChatIcon = (icon: ChatIcon, props: IconProps = {}): ReactNode => {
  if (typeof icon === 'function' || isComponentObject(icon)) {
    const Icon = icon as FC<IconProps>;
    return <Icon {...props} />;
  }
  return icon as ReactNode;
};

/**
 * The icon of the steps that are not tools
 */
export const renderStepKindIcon = (kind: 'prep' | 'reasoning', props: IconProps = {}): ReactNode =>
  kind === 'prep' ? <AssistantIcon {...props} /> : <ThinkingIcon {...props} />;

/**
 * The default icon of a tool, chosen with `defaultToolIconKey`
 */
export const renderDefaultToolIcon = (key: ChatToolIconKey, props: IconProps = {}): ReactNode => {
  switch (key) {
    case 'search':
      return <SearchIcon {...props} />;
    case 'file':
      return <FileIcon {...props} />;
    case 'warning':
      return <WarningIcon {...props} />;
    default:
      return <ToolIcon {...props} />;
  }
};

/**
 * Renders the result of `resolveToolIcon`: the icon given by the application, else the default icon of the tool
 */
export const renderResolvedToolIcon = (
  resolved: ReturnType<typeof resolveToolIcon>,
  props: IconProps = {},
): ReactNode =>
  resolved.key !== undefined ? renderDefaultToolIcon(resolved.key, props) : renderChatIcon(resolved.icon, props);
