import { DateRangeAdapter } from '../typings';
import { dateToString, stringToDate } from '../util';

export const dateRangeAdapter = {
    fromDateRange: (range) => {
      return {
        from: range?.from === null ? null : stringToDate(range.from),
        to: range?.to === null ? null : stringToDate(range.to),
        label: range?.label,
      };
    },
    toDateRange: (value) => {
      return {
        from: !value?.from ? null : dateToString(value.from),
        to: !value?.to ? null : dateToString(value.to),
        label: value?.label,
      };
    },
  } as DateRangeAdapter<{ from: Date | null; to: Date | null; label?: string | null }>

const useDateRangeAdapter = () => {
  return dateRangeAdapter;
};

export default useDateRangeAdapter;
