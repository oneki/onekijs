import { describe, expect, it } from 'vitest';
import {
  chatStepDuration,
  formatChatDuration,
  isChatStepVisible,
  isChatWaiting,
  lastChatSentence,
  pickChatReassure,
  resolveChatReassureMessage,
  summarizeChatSteps,
  defaultChatToolNoun,
} from '../activityUtil';
import { ChatReassure, ChatStep } from '../typings';

const step = (partial: Partial<ChatStep>): ChatStep => ({
  id: 's',
  kind: 'tool',
  status: 'ok',
  startedAt: 1000,
  ...partial,
});

describe('formatChatDuration', () => {
  it('hides what is under 100 ms', () => {
    expect(formatChatDuration(undefined)).toBe('');
    expect(formatChatDuration(0)).toBe('');
    expect(formatChatDuration(99)).toBe('');
    expect(formatChatDuration(NaN)).toBe('');
  });
  it('uses one decimal under 10 s', () => {
    expect(formatChatDuration(100)).toBe('0.1 s');
    expect(formatChatDuration(300)).toBe('0.3 s');
    expect(formatChatDuration(2400)).toBe('2.4 s');
    expect(formatChatDuration(9949)).toBe('9.9 s');
  });
  it('uses whole seconds from 10 s', () => {
    expect(formatChatDuration(9999)).toBe('10 s');
    expect(formatChatDuration(13000)).toBe('13 s');
    expect(formatChatDuration(13400)).toBe('13 s');
    expect(formatChatDuration(13600)).toBe('14 s');
  });
});

describe('lastChatSentence', () => {
  it('returns the last complete sentence', () => {
    expect(lastChatSentence('First one. Second one! Third is not finished')).toBe('Second one!');
  });
  it('returns the whole text while no sentence is complete', () => {
    expect(lastChatSentence('  Reading the logs of\nthe site ')).toBe('Reading the logs of the site');
  });
  it('flattens line breaks', () => {
    expect(lastChatSentence('One.\n\nTwo\nlines.')).toBe('Two lines.');
  });
  it('handles empty values and long texts', () => {
    expect(lastChatSentence(undefined)).toBe('');
    expect(lastChatSentence('')).toBe('');
    const long = `${'a '.repeat(5000)}end.`;
    expect(lastChatSentence(long).length).toBeLessThanOrEqual(240);
  });
});

describe('pickChatReassure', () => {
  const reassure: ChatReassure[] = [
    { afterMs: 15000, message: 'slow' },
    { afterMs: 32000, message: ({ noun }) => `still ${noun ?? 'working'}` },
  ];
  it('shows nothing before the first threshold or when disabled', () => {
    expect(pickChatReassure(reassure, 0)).toBeUndefined();
    expect(pickChatReassure(reassure, 15000)).toBeUndefined();
    expect(pickChatReassure(false, 60000)).toBeUndefined();
    expect(pickChatReassure(undefined, 60000)).toBeUndefined();
  });
  it('shows the last entry that is exceeded', () => {
    expect(pickChatReassure(reassure, 15001)?.index).toBe(0);
    expect(pickChatReassure(reassure, 31999)?.index).toBe(0);
    expect(pickChatReassure(reassure, 32001)?.index).toBe(1);
    expect(pickChatReassure(reassure, 90000)?.index).toBe(1);
  });
  it('does not depend on the order of the entries', () => {
    expect(pickChatReassure([...reassure].reverse(), 40000)?.entry.afterMs).toBe(32000);
  });
  it('resolves a function message with the tool and the noun', () => {
    const tool = step({ status: 'running', tool: 'get_site_health' });
    expect(resolveChatReassureMessage(reassure[0], tool, undefined)).toBe('slow');
    expect(resolveChatReassureMessage(reassure[1], tool, 'the health check')).toBe('still the health check');
    expect(resolveChatReassureMessage(reassure[1], undefined, undefined)).toBe('still working');
  });
});

describe('isChatStepVisible', () => {
  it('hides the prep step with prepStep false and the reasoning with hidden', () => {
    const options = { prepStep: 'Understanding' as string | false, reasoning: 'preview' as const };
    expect(isChatStepVisible(step({ kind: 'prep' }), options)).toBe(true);
    expect(isChatStepVisible(step({ kind: 'prep' }), { ...options, prepStep: false })).toBe(false);
    expect(isChatStepVisible(step({ kind: 'reasoning' }), options)).toBe(true);
    expect(isChatStepVisible(step({ kind: 'reasoning' }), { ...options, reasoning: 'hidden' })).toBe(false);
    expect(isChatStepVisible(step({ kind: 'tool' }), { prepStep: false, reasoning: 'hidden' })).toBe(true);
  });
});

describe('summarizeChatSteps', () => {
  const steps = [step({}), step({ status: 'error' }), step({ status: 'error' }), step({ status: 'ok' })];
  it('counts the steps and the failures', () => {
    const summary = summarizeChatSteps(steps, { status: 'done', startedAt: 1000, endedAt: 15000 });
    expect(summary).toEqual({ count: 4, failed: 2, stopped: false, warning: true, totalMs: 14000 });
  });
  it('is not a warning when everything went well', () => {
    const summary = summarizeChatSteps([step({})], { status: 'done', startedAt: 1000, endedAt: 3400 });
    expect(summary.warning).toBe(false);
    expect(summary.totalMs).toBe(2400);
  });
  it('warns when the answer is stopped or in error, without total when it did not end', () => {
    expect(summarizeChatSteps([step({})], { status: 'stopped', startedAt: 1000, endedAt: 2000 })).toMatchObject({
      stopped: true,
      warning: true,
    });
    expect(summarizeChatSteps([step({})], { status: 'error', startedAt: 1000 })).toMatchObject({
      stopped: false,
      warning: true,
      totalMs: undefined,
    });
  });
});

describe('chatStepDuration', () => {
  it('measures a running step against now and never goes negative', () => {
    expect(chatStepDuration(step({ status: 'running', startedAt: 1000 }), 3400)).toBe(2400);
    expect(chatStepDuration(step({ status: 'running', startedAt: 1000 }), 900)).toBe(0);
  });
  it('uses the recorded duration of a finished step', () => {
    expect(chatStepDuration(step({ durationMs: 1300, endedAt: 9000 }), 99999)).toBe(1300);
    expect(chatStepDuration(step({ endedAt: 3000 }), 99999)).toBe(2000);
    expect(chatStepDuration(step({}), 99999)).toBeUndefined();
  });
  it('has no duration for a requested step', () => {
    expect(chatStepDuration(step({ status: 'requested', durationMs: 0 }), 5000)).toBeUndefined();
  });
});

describe('isChatWaiting', () => {
  it('waits while streaming without text and without running step', () => {
    expect(isChatWaiting({ status: 'streaming', content: '' }, [step({})])).toBe(true);
    expect(isChatWaiting({ status: 'streaming', content: '' }, [])).toBe(true);
  });
  it('does not wait with a running step, a text, or when the answer ended', () => {
    expect(isChatWaiting({ status: 'streaming', content: '' }, [step({ status: 'running' })])).toBe(false);
    expect(isChatWaiting({ status: 'streaming', content: 'Hi' }, [])).toBe(false);
    expect(isChatWaiting({ status: 'done', content: '' }, [])).toBe(false);
  });
});

describe('defaultChatToolNoun', () => {
  it('lowers the first letter and adds the subject', () => {
    expect(defaultChatToolNoun('Get site health', 'Liège workshop')).toBe('get site health (Liège workshop)');
    expect(defaultChatToolNoun('Search docs')).toBe('search docs');
  });
});
