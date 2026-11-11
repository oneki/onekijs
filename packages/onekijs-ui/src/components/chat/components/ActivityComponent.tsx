import React, { FC, useEffect, useId, useRef, useState } from 'react';
import { addClassname } from '../../../utils/style';
import {
  formatChatDuration,
  isChatStepVisible,
  isChatWaiting,
  pickChatReassure,
  resolveChatReassureMessage,
  summarizeChatSteps,
  defaultChatToolNoun,
} from '../activityUtil';
import { useChatConfig } from '../ChatContext';
import { resolveToolLabel } from '../util';
import { useNow } from '../hooks/useNow';
import { ChatAssistantMessage, ChatStep } from '../typings';
import ChatStepComponent, { ChatGlyph } from './ChatStepComponent';

export type ChatActivityProps = {
  /**
   * The answer of the assistant whose steps are displayed
   */
  message: ChatAssistantMessage;
  className?: string;
};

// duration of the fade-out of `onDone: 'remove'` (see the style)
const LEAVE_MS = 320;
// precision of the clock of the reassuring messages
const CLOCK_MS = 500;

const has = (obj: object | undefined, key: string): boolean =>
  obj !== undefined && Object.prototype.hasOwnProperty.call(obj, key);

/**
 * The activity of the assistant: the steps of an answer as a vertical rail (preparation, reasoning, tool calls), the
 * waiting dots and the reassuring messages while the answer is not started, and the summary pill that folds the rail
 * when the answer is complete
 */
const ActivityComponent: FC<ChatActivityProps> = ({ message, className }) => {
  const config = useChatConfig();
  const { labels, activity } = config;
  const streaming = message.status === 'streaming';
  const wasStreamingAtMount = useRef(streaming);
  const animate = wasStreamingAtMount.current;
  const listId = useId();

  const [expanded, setExpanded] = useState(false);
  const [gone, setGone] = useState(false);

  const steps = message.steps.filter((s) =>
    isChatStepVisible(s, { prepStep: activity.prepStep, reasoning: config.reasoning }),
  );
  const waiting = isChatWaiting(message, steps);
  const answering = streaming && message.content === '';

  // the clock only runs while a reassuring message can appear
  const now = useNow(answering && !!activity.reassure, CLOCK_MS);
  const reassure = answering ? pickChatReassure(activity.reassure, now - message.startedAt) : undefined;
  let reassureText = '';
  if (reassure) {
    const activeTool = message.steps.find((s) => s.kind === 'tool' && s.status === 'running');
    // without a `noun` for the tool, the label of the step: `get site health (Liège workshop)`
    const noun = activeTool?.tool
      ? (has(config.tools, activeTool.tool)
          ? config.tools?.[activeTool.tool]?.noun?.(activeTool.subject)
          : undefined) ??
        defaultChatToolNoun(resolveToolLabel(activeTool.tool, config.tools, config.toolLabel), activeTool.subject)
      : undefined;
    reassureText = resolveChatReassureMessage(reassure.entry, activeTool, noun);
  }

  const remove = activity.onDone === 'remove';
  const finished = !streaming;
  const leaving = remove && finished && animate && !gone;
  useEffect(() => {
    if (!leaving) return undefined;
    const id = setTimeout(() => setGone(true), LEAVE_MS);
    return () => clearTimeout(id);
  }, [leaving]);

  if (steps.length === 0 && finished) return null;
  if (remove && finished && (!animate || gone)) return null;

  const collapse = activity.onDone === 'collapse' && finished;
  const folded = collapse && !expanded;
  const summary = collapse ? summarizeChatSteps(steps, message) : undefined;
  const total = summary && activity.timers ? formatChatDuration(summary.totalMs) : '';

  const classes = [
    'o-chat-activity',
    activity.shimmer ? 'o-chat-activity-shimmer' : '',
    activity.timers ? '' : 'o-chat-activity-notimers',
    animate ? '' : 'o-chat-activity-static',
    folded ? 'o-chat-activity-folded' : '',
    expanded ? 'o-chat-activity-expanded' : '',
    leaving ? 'o-chat-activity-leaving' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const Step = config.StepComponent ?? ChatStepComponent;
  const renderItem = (step: ChatStep) => {
    const hasResult = step.kind === 'tool' && !!step.tool && has(config.toolResultComponents, step.tool);
    const ToolResult =
      hasResult && step.status === 'ok' ? config.toolResultComponents?.[step.tool as string] : undefined;
    return (
      <li key={step.id} className="o-chat-activity-item">
        <Step step={step} message={message} />
        {ToolResult ? (
          <div className="o-chat-activity-result">
            <ToolResult step={step} message={message} />
          </div>
        ) : null}
      </li>
    );
  };

  return (
    <div className={addClassname(classes, className)}>
      {summary ? (
        <button
          type="button"
          className={`o-chat-activity-summary${summary.warning ? ' o-chat-activity-summary-warning' : ''}`}
          aria-expanded={expanded}
          aria-controls={listId}
          onClick={() => setExpanded((e) => !e)}
        >
          <ChatGlyph name={summary.warning ? 'warning' : 'check'} />
          <span>{labels.steps(summary.count)}</span>
          {total ? <span>{`· ${total}`}</span> : null}
          {summary.failed > 0 ? (
            <span className="o-chat-activity-failed">{`· ${labels.failed(summary.failed)}`}</span>
          ) : null}
          {summary.stopped ? <span>{`· ${labels.stopped}`}</span> : null}
          <span className="o-chat-activity-chevron" aria-hidden="true" />
        </button>
      ) : null}
      <div className="o-chat-activity-collapsible">
        <div className="o-chat-activity-inner">
          <ol id={listId} className="o-chat-activity-steps" aria-live={streaming ? 'polite' : 'off'}>
            {steps.map(renderItem)}
          </ol>
        </div>
      </div>
      {waiting ? (
        <span className="o-chat-activity-wait" role="status" aria-label={labels.waiting}>
          <i />
          <i />
          <i />
        </span>
      ) : null}
      {answering && activity.reassure ? (
        <div className="o-chat-activity-reassure" aria-live="polite">
          {reassureText ? <span key={reassure?.index}>{reassureText}</span> : null}
        </div>
      ) : null}
    </div>
  );
};

export default ActivityComponent;
