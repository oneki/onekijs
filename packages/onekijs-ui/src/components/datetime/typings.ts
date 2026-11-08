import { Placement } from '@popperjs/core';
import { AnonymousObject, FormFieldProps, ValidationStatus } from 'onekijs-framework';
import { StylableProps, TshirtSize } from '../../styles/typings';
import { DropdownWidthModifier } from '../dropdown/typings';
import { FieldDisplayerProps, FieldLayoutProps } from '../field/typings';

export type BasePickerProps = StylableProps & {
  /**
   * The duration of the animation of the dropdown, in milliseconds
   *
   * @defaultValue 100
   */
  animationMs?: number;
  /**
   * Renders the dropdown in `document.body`. When `false`, the dropdown is rendered under the input
   *
   * @defaultValue true
   */
  attachDropdownToBody?: boolean;
  /**
   * Gives the focus to the input when it is mounted
   */
  autoFocus?: boolean;
  /**
   * Lets the user type the value in the input. By default, the input is read only and the value is chosen in the dropdown
   *
   * @defaultValue false
   */
  combo?: boolean;
  /**
   * Disables the picker
   */
  disabled?: boolean;
  /**
   * The width of the dropdown compared to the input: `min` (at least the width of the input), `same` or `max` (at most the width of the input)
   *
   * @defaultValue 'min'
   */
  dropdownWidthModifier?: DropdownWidthModifier;
  /**
   * Displays a cross that clears the value
   *
   * @defaultValue false
   */
  nullable?: boolean;
  /**
   * Called when the picker loses the focus
   */
  onBlur?: () => void;
  /**
   * Called when the picker gets the focus
   */
  onFocus?: () => void;
  /**
   * Opens the dropdown when the input gets the focus
   *
   * @defaultValue false
   */
  openOnFocus?: boolean;
  /**
   * The text displayed when the picker is empty
   */
  placeholder?: string;
  /**
   * The position of the dropdown relative to the input
   *
   * @defaultValue 'bottom-start'
   */
  placement?: Placement;
  /**
   * The size of the input (its height and font size)
   *
   * @defaultValue 'medium'
   */
  size?: TshirtSize;
  /**
   * The validation status of the input: `ValidationStatus.Error`, `ValidationStatus.Warning` and `ValidationStatus.Ok`
   * color the border. In a `Form*Picker`, the status comes from the validation of the field and this prop is ignored
   */
  status?: ValidationStatus;
};

export type CalendarComponentProps = StylableProps & {
  from: DatePickerDate;
  maxDate?: Date;
  minDate?: Date;
  nextSelectEdge: 'from' | 'to';
  onChange: (formDate: string | undefined, toDate?: string) => void;
  type: DatePickerType;
  to: DatePickerDate;
};

export type CalendarDay = {
  active?: boolean;
  current?: boolean;
  startRange?: boolean;
  endRange?: boolean;
  inRange?: boolean;
  day: number;
  month: number;
  year: number;
};

export type DateAdapter<T extends any = any> = {
  fromDate: (date: string) => T;
  toDate: (value: T) => string;
};

export type DatePickerContext = {
  /**
   * `true` when the picker has no value: the cross of a nullable picker is hidden
   */
  empty?: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  triggerRef: React.Dispatch<React.SetStateAction<HTMLElement | null>>;
  nullable?: boolean;
  onChange: (value: string | null) => void;
};

export type DatePickerDate = {
  date?: string;
  time?: string;
  year?: string;
  month?: string;
  day?: string;
  hour?: string;
  minute?: string;
  second?: string;
};

export type DateLimits = {
  /**
   * The last day that can be chosen in the calendar (the time is ignored): the days after it are disabled, and the
   * selector of the year stops at its year. By default, today's date in 2100
   */
  maxDate?: Date;
  /**
   * The first day that can be chosen in the calendar (the time is ignored): the days before it are disabled, and the
   * selector of the year starts at its year. By default, today's date in 1900
   */
  minDate?: Date;
};

export type DatePickerProps<T extends any = any> = BasePickerProps & DateLimits & {
  /**
   * Converts the value. Without adapter, the value is a string (`YYYY-MM-DD`, or `YYYY-MM-DD HH:mm:ss` with the time). `date`: a `Date`; `timestamp`: a number of milliseconds; or a custom `{ fromDate, toDate }` object
   */
  adapter?: DateAdapter<T> | 'timestamp' | 'date';
  /**
   * Called with the new value (`null` when the picker is cleared)
   */
  onChange?: (value: T | null) => void;
  /**
   * The selected date, in the format of the `adapter`
   */
  value?: T | null;
};

export type DatePickerType = {
  date: boolean;
  range: boolean;
  time: boolean;
};

export type DateQuickRange = {
  label: string;
  from: Date | (() => Date);
  to: Date | (() => Date);
};

export type DateRange = {
  from: Date | null;
  to: Date | null;
  label?: string | null;
};

export type DateStringRange = {
  from: string | null;
  to: string | null;
  label?: string | null;
};

export type DateRangeAdapter<T extends any = any> = {
  fromDateRange: (range: DateStringRange) => T;
  toDateRange: (value: T) => DateStringRange;
};

export type DateRangePickerProps<T extends any = any> = BasePickerProps & DateLimits & {
  /**
   * Converts the value. Without adapter, the value is `{ from, to, label }` with strings (`YYYY-MM-DD`, or `YYYY-MM-DD HH:mm:ss` with the time). `date`: `from` and `to` are `Date` objects; `timestamp`: numbers of milliseconds; or a custom `{ fromDateRange, toDateRange }` object
   */
  adapter?: DateRangeAdapter<T> | 'timestamp' | 'date';
  /**
   * Closes the dropdown when the user clicks on a quick range
   *
   * @defaultValue true
   */
  closeOnQuickSelect?: boolean;
  /**
   * Called with the new range (`null` when the picker is cleared). Its `label` is the name of the quick range chosen by the user, if any
   */
  onChange?: (value: T | null) => void;
  /**
   * Predefined ranges displayed on the left of the calendar ("Last hour", "Last week", ...), by label. Build them with `useQuickRanges`
   */
  quickRanges?: AnonymousObject<DateStringRange>;
  /**
   * The selected range, in the format of the `adapter`. When it has a `label`, the input displays the label
   */
  value?: T | null;
};

export type DateTimePickerProps<T extends any = any> = DatePickerProps<T> & DisplayTime;

export type DateTimeRangePickerProps<T extends any = any> = DateRangePickerProps<T> & DisplayTime;

export type DefaultQuickRange = 'Last hour' | 'Last day' | 'Last week' | 'Last month' | 'Last year' | 'all';

export type DisplayTime = {
  /**
   * Displays the selector of the hours. When hidden, the hours are `00`
   *
   * @defaultValue true
   */
  displayHours?: boolean;
  /**
   * Displays the selector of the minutes. When hidden, the minutes are `00`
   *
   * @defaultValue true
   */
  displayMinutes?: boolean;
  /**
   * Displays the selector of the seconds. When hidden, the seconds are `00`
   *
   * @defaultValue true
   */
  displaySeconds?: boolean;
};

export type FormDatePickerProps<T> = DatePickerProps<T> &
  FormFieldProps &
  FieldLayoutProps & {
    /**
     * The value of the field when the initial values of the form do not define it
     *
     * @defaultValue null
     */
    defaultValue?: T;
    /**
     * Not used by this component: use `Displayer` or `ValueDisplayer`
     */
    FieldDisplayer?: React.FC<FieldDisplayerProps>;
  };

export type FormDateRangePickerProps<T> = DateRangePickerProps<T> &
  FormFieldProps &
  FieldLayoutProps & {
    /**
     * The value of the field when the initial values of the form do not define it
     *
     * @defaultValue null
     */
    defaultValue?: T;
    /**
     * Not used by this component: use `Displayer` or `ValueDisplayer`
     */
    FieldDisplayer?: React.FC<FieldDisplayerProps>;
  };


export type FormDateTimePickerProps<T> = FormDatePickerProps<T> & DisplayTime;

export type FormDateTimeRangePickerProps<T> = FormDateRangePickerProps<T> & DisplayTime;

export type FormTimePickerProps = TimePickerProps &
  FormFieldProps &
  FieldLayoutProps & {
    /**
     * The value of the field when the initial values of the form do not define it (a string formatted as `HH:mm:ss`)
     *
     * @defaultValue null
     */
    defaultValue?: string | null;
    /**
     * Not used by this component: use `Displayer` or `ValueDisplayer`
     */
    FieldDisplayer?: React.FC<FieldDisplayerProps>;
  };

export type FormTimeRangePickerProps = TimeRangePickerProps &
  FormFieldProps &
  FieldLayoutProps & {
    /**
     * The value of the field when the initial values of the form do not define it (a string formatted as `HH:mm:ss to HH:mm:ss`)
     *
     * @defaultValue null
     */
    defaultValue?: string | null;
    /**
     * Not used by this component: use `Displayer` or `ValueDisplayer`
     */
    FieldDisplayer?: React.FC<FieldDisplayerProps>;
  };

export type PickerComponentProps = BasePickerProps &
  DateLimits &
  DisplayTime & {
    closeOnQuickSelect?: boolean;
    type: DatePickerType;
    quickRanges?: AnonymousObject<DateStringRange>;
    value?: string | null;
    onChange?: (value: string | null, label?: string | null) => void;
    label?: string | null;
  };

export type QuickRange = DefaultQuickRange | DateQuickRange;

export type QuickTimeRangeComponentProps = {
  currentQuickRangeLabel?: string | null;
  quickRanges: AnonymousObject<DateStringRange>;
  onChange: (quickRangeLabel: string) => void;
};

export type TimeComponentProps = StylableProps &
  Required<DisplayTime> & {
    from: DatePickerDate;
    to: DatePickerDate;
    type: DatePickerType;
    onChange: (value: string, edge: 'from' | 'to') => void;
    displayHeaders?: boolean;
  };

export type TimePickerProps = BasePickerProps &
  DisplayTime & {
    /**
     * Called with the new value (`null` when the picker is cleared)
     */
    onChange?: (value: string | null) => void;
    /**
     * The selected time: a string formatted as `HH:mm:ss` (`HH:mm:ss to HH:mm:ss` for a `TimeRangePicker`)
     */
    value?: string | null;
  };

/**
 * The value of a TimeRangePicker is a string formatted as `HH:mm:ss to HH:mm:ss`
 */
export type TimeRangePickerProps = TimePickerProps;

export type TimeRangeComponentProps = Required<DisplayTime> & {
  edge: 'from' | 'to';
  value: DatePickerDate;
  type: DatePickerType;
  onChange: (value: string, edge: 'from' | 'to') => void;
  displayHeaders?: boolean;
};

export type TimeSelectorComponentProps = Required<DisplayTime> & {
  displayHeaders?: boolean;
  edge: 'from' | 'to';
  value: DatePickerDate;
  onChange: (value: string, edge: 'from' | 'to') => void;
  size?: 'small' | 'large';
};

export type TimeSelectorPartComponentProps = {
  type: 'hour' | 'minute' | 'second';
  value: string | number;
  onChange: (value: string) => void;
  size?: 'small' | 'large';
  displayHeaders?: boolean;
};

export type TimestampFormat = 'seconds' | 'milliseconds';

export type TimestampRange = {
  from: number | null;
  to: number | null;
  label?: string | null;
};
