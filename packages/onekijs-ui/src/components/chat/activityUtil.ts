import { ChatAssistantMessage, ChatReassure, ChatStep } from './typings';

/**
 * Formats the duration of a step or of an answer: `0.3 s`, `2.4 s`, `13 s` (whole seconds from 10 s). Empty under
 * 100 ms, where a duration says nothing
 */
export const formatChatDuration = (ms: number | undefined): string => {
  if (ms === undefined || !Number.isFinite(ms) || ms < 100) {
    return '';
  }
  const tenths = Math.round(ms / 100);
  return tenths < 100 ? `${(tenths / 10).toFixed(1)} s` : `${Math.round(ms / 1000)} s`;
};

const SENTENCE_WINDOW = 600;
const SENTENCE_MAX_LENGTH = 240;

/**
 * The last complete sentence of a reasoning, on one line. Without any sentence end yet, the whole text. Only the end
 * of a long text is read
 */
export const lastChatSentence = (text: string | undefined): string => {
  if (!text) {
    return '';
  }
  const tail = text.length > SENTENCE_WINDOW ? text.slice(-SENTENCE_WINDOW) : text;
  const flat = tail.replace(/\s+/g, ' ').trim();
  const sentences = flat.match(/[^.!?]+[.!?]+/g);
  const last = sentences ? sentences[sentences.length - 1].trim() : flat;
  return last.length > SENTENCE_MAX_LENGTH ? last.slice(0, SENTENCE_MAX_LENGTH) : last;
};

/**
 * The reassuring message to display after `elapsedMs` without answer: the entry with the greatest `afterMs` that is
 * exceeded. `index` identifies the entry (to replay the entrance of a new message)
 */
export const pickChatReassure = (
  reassure: ChatReassure[] | false | undefined,
  elapsedMs: number,
): { index: number; entry: ChatReassure } | undefined => {
  if (!reassure) {
    return undefined;
  }
  let found: { index: number; entry: ChatReassure } | undefined;
  reassure.forEach((entry, index) => {
    if (elapsedMs > entry.afterMs && (found === undefined || entry.afterMs >= found.entry.afterMs)) {
      found = { index, entry };
    }
  });
  return found;
};

/**
 * The text of a reassuring entry: the message, or the result of the function given the tool in progress
 */
export const resolveChatReassureMessage = (
  entry: ChatReassure,
  activeTool: ChatStep | undefined,
  noun: string | undefined,
): string => (typeof entry.message === 'function' ? entry.message({ activeTool, noun }) : entry.message);

/**
 * Whether a step is displayed: the prep step is hidden with `prepStep: false`, the reasoning steps with `hidden`
 */
export const isChatStepVisible = (
  step: ChatStep,
  options: { prepStep: string | false; reasoning: 'hidden' | 'duration' | 'preview' | 'live' },
): boolean => {
  if (step.kind === 'prep') return options.prepStep !== false;
  if (step.kind === 'reasoning') return options.reasoning !== 'hidden';
  return true;
};

/**
 * The figures of the summary of a finished answer, computed on the displayed steps
 */
export const summarizeChatSteps = (
  steps: ChatStep[],
  message: Pick<ChatAssistantMessage, 'status' | 'startedAt' | 'endedAt'>,
): { count: number; failed: number; stopped: boolean; warning: boolean; totalMs?: number } => {
  const failed = steps.filter((s) => s.status === 'error').length;
  const stopped = message.status === 'stopped';
  return {
    count: steps.length,
    failed,
    stopped,
    warning: failed > 0 || stopped || message.status === 'error',
    totalMs: message.endedAt !== undefined ? Math.max(0, message.endedAt - message.startedAt) : undefined,
  };
};

/**
 * The duration of a step: measured against `now` while it runs, else the one recorded. `undefined` when unknown
 */
export const chatStepDuration = (step: ChatStep, now: number): number | undefined => {
  if (step.status === 'requested') return undefined;
  if (step.status === 'running') return Math.max(0, now - step.startedAt);
  if (step.durationMs !== undefined) return step.durationMs;
  return step.endedAt !== undefined ? Math.max(0, step.endedAt - step.startedAt) : undefined;
};

/**
 * Whether the model is working between two steps: the answer streams, has no text yet and no displayed step runs
 */
export const isChatWaiting = (message: Pick<ChatAssistantMessage, 'status' | 'content'>, steps: ChatStep[]): boolean =>
  message.status === 'streaming' && message.content === '' && !steps.some((s) => s.status === 'running');

/**
 * The step as a noun when the application gives none: the label with a lower-case first letter, followed by the
 * subject (`get site health (Liège workshop)`)
 */
export const defaultChatToolNoun = (label: string, subject?: string): string => {
  const noun = label.charAt(0).toLowerCase() + label.slice(1);
  return subject ? `${noun} (${subject})` : noun;
};
