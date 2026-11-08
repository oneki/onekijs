import { AnonymousObject } from 'onekijs-framework';
import { DateQuickRange, DateStringRange, DefaultQuickRange } from './typings';

/**
 * Converts a string of a picker (`YYYY-MM-DD` or `YYYY-MM-DD HH:mm:ss`) into a date in the time zone of the browser.
 * Note: `new Date('YYYY-MM-DD')` is midnight UTC, the day before west of UTC
 */
export const stringToDate = (value: string): Date => {
  const match = value.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?$/);
  if (!match) return new Date(value);
  const [, year, month, day, hour = '0', minute = '0', second = '0'] = match;
  return new Date(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), Number(second));
};

/**
 * Removes the time of a string formatted as `YYYY-MM-DD HH:mm:ss` (the value of a picker without time)
 */
export const removeTime = (value: string | null): string | null => {
  return value ? value.trim().split(' ')[0] : value;
};

export const dateToString = (d: Date | string | (() => Date)): string => {
  if (typeof d === 'function') {
    d = d();
  }
  if (typeof d === 'string') {
    d = stringToDate(d);
  }
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(
    2,
    '0',
  )} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(
    d.getSeconds(),
  ).padStart(2, '0')}`;
};

export const toDateRange = (value: string | null, label?: string | null): DateStringRange | null => {
  if (value) {
    const [from, to] = value.trim().split(/ to\s*/);
    return {
      from: from && from.trim() ? from.trim() : null,
      to: to && to.trim() ? to.trim() : null,
      label,
    };
  } else {
    return null;
  }
};

export const qr = (quickRange: DefaultQuickRange): DateQuickRange => {
  return {
    label: quickRange,
    from: () => {
      const d = new Date();
      switch (quickRange) {
        case 'Last hour':
          d.setHours(d.getHours() - 1);
          break;
        case 'Last day':
          d.setDate(d.getDate() - 1);
          break;
        case 'Last week':
          d.setDate(d.getDate() - 7);
          break;
        case 'Last month':
          d.setMonth(d.getMonth() - 1);
          break;
        case 'Last year':
          d.setFullYear(d.getFullYear() - 1);
          break;
      }
      return d;
    },
    to: () => new Date(),
  };
};

export const defaultQuickRanges = (): AnonymousObject<DateQuickRange> => {
  return (['Last hour', 'Last day', 'Last week', 'Last month', 'Last year'] as DefaultQuickRange[]).reduce(
    (accumulator, label) => {
      const quickRange = qr(label);
      if (quickRange) {
        accumulator[label] = quickRange;
      }
      return accumulator;
    },
    {} as AnonymousObject<DateQuickRange>,
  );
};

export const findQuickRangeLabel = (
  quickRanges: AnonymousObject<DateStringRange> | undefined,
  dateRange: DateStringRange | string | null | undefined,
): string | undefined => {
  if (!quickRanges || !dateRange) return;
  const dr = typeof dateRange === 'string' ? toDateRange(dateRange) : dateRange;
  if (dr === null) return;
  if (!dr.from || !dr.to) return;

  return Object.keys(quickRanges).find((label) => {
    return dr.from === quickRanges[label].from && dr.to === quickRanges[label].to;
  });
};

export const isSameDay = (date1: Date, date2: Date): boolean => {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
};
