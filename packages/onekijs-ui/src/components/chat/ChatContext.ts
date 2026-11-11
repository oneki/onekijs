import { createContext, FC, useContext } from 'react';
import Markdown from '../markdown';
import { MarkdownLinkProps } from '../markdown/typings';
import {
  ChatActivityOptions,
  ChatLabels,
  ChatMarkdownProps,
  ChatProps,
  ChatReasoningMode,
  ChatReassure,
  ChatSmoothTextOptions,
  ChatStepProps,
  ChatToolPresentation,
  ChatToolResultProps,
} from './typings';
import { defaultChatLabels } from './util';

/**
 * The display options of a chat once the defaults are applied. Provided by `Chat` to its components through
 * `ChatContext`, so that a component given in a slot (`StepComponent`, `MessageComponent`, ...) can read the labels,
 * the tools or the activity options with `useChatConfig()`
 */
export type ChatConfig = {
  reasoning: ChatReasoningMode;
  activity: Required<Pick<ChatActivityOptions, 'shimmer' | 'timers' | 'onDone'>> & {
    prepStep: string | false;
    reassure: ChatReassure[] | false;
  };
  /**
   * `false` displays the text as it arrives
   */
  smoothText: false | Required<ChatSmoothTextOptions>;
  tools?: Record<string, ChatToolPresentation>;
  toolIcon?: ChatProps['toolIcon'];
  toolLabel?: ChatProps['toolLabel'];
  toolResultComponents?: Record<string, FC<ChatToolResultProps>>;
  labels: ChatLabels;
  MarkdownComponent: FC<ChatMarkdownProps>;
  /**
   * The component given in the `LinkComponent` slot, if any: given to `MarkdownComponent`
   */
  LinkComponent?: FC<MarkdownLinkProps>;
  /**
   * The component given in the `StepComponent` slot, if any
   */
  StepComponent?: FC<ChatStepProps>;
};

type ChatConfigProps = Pick<
  ChatProps,
  | 'reasoning'
  | 'activity'
  | 'smoothText'
  | 'tools'
  | 'toolIcon'
  | 'toolLabel'
  | 'toolResultComponents'
  | 'labels'
  | 'MarkdownComponent'
  | 'LinkComponent'
  | 'StepComponent'
>;

/**
 * Applies the defaults to the display props of `Chat`
 */
export const resolveChatConfig = (props: ChatConfigProps = {}): ChatConfig => {
  const labels: ChatLabels = { ...defaultChatLabels, ...props.labels };
  const activity = props.activity ?? {};
  const smooth = props.smoothText;
  return {
    reasoning: props.reasoning ?? 'preview',
    activity: {
      shimmer: activity.shimmer ?? true,
      timers: activity.timers ?? true,
      onDone: activity.onDone ?? 'collapse',
      prepStep: activity.prepStep ?? labels.prepStep,
      reassure:
        activity.reassure === undefined
          ? [
              { afterMs: 15000, message: labels.reassure[0] },
              { afterMs: 32000, message: ({ noun }) => labels.reassure[1](noun) },
            ]
          : activity.reassure,
    },
    smoothText:
      smooth === false
        ? false
        : {
            minRate: (smooth === true ? undefined : smooth?.minRate) ?? 70,
            catchUp: (smooth === true ? undefined : smooth?.catchUp) ?? 3,
          },
    tools: props.tools,
    toolIcon: props.toolIcon,
    toolLabel: props.toolLabel,
    toolResultComponents: props.toolResultComponents,
    labels,
    MarkdownComponent: props.MarkdownComponent ?? Markdown,
    LinkComponent: props.LinkComponent,
    StepComponent: props.StepComponent,
  };
};

const defaultConfig = resolveChatConfig();

export const ChatContext = createContext<ChatConfig | undefined>(undefined);

/**
 * The display options of the `Chat` that contains the component. Outside a `Chat`, the defaults
 */
export const useChatConfig = (): ChatConfig => useContext(ChatContext) ?? defaultConfig;
