import { Placement } from '@popperjs/core';
import { AnonymousObject, FormFieldProps } from 'onekijs-framework';
import { StylableProps } from '../../styles/typings';
import { DropdownWidthModifier } from '../dropdown/typings';
import { FieldDisplayerProps, FieldLayoutProps } from '../field/typings';

export type BasePickerProps = StylableProps & {
  animationMs?: number;
  attachDropdownToBody?: boolean;
  autoFocus?: boolean;
  combo?: boolean;
  disabled?: boolean;
  dropdownWidthModifier?: DropdownWidthModifier;
  nullable?: boolean;
  onBlur?: () => void;
  onFocus?: () => void;
  openOnFocus?: boolean;
  placeholder?: string;
  placement?: Placement;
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

export type DatePickerProps<T extends any = any> = BasePickerProps & {
  adapter?: DateAdapter<T> | 'timestamp' | 'date';
  onChange?: (value: T | null) => void;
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

export type DateRangePickerProps<T extends any = any> = BasePickerProps & {
  adapter?: DateRangeAdapter<T> | 'timestamp' | 'date';
  closeOnQuickSelect?: boolean;
  onChange?: (value: T | null) => void;
  quickRanges?: AnonymousObject<DateStringRange>;
  value?: T | null;
};

export type DateTimePickerProps<T extends any = any> = DatePickerProps<T> & DisplayTime;

export type DateTimeRangePickerProps<T extends any = any> = DateRangePickerProps<T> & DisplayTime;

export type DefaultQuickRange = 'Last hour' | 'Last day' | 'Last week' | 'Last month' | 'Last year' | 'all';

export type DisplayTime = {
  displayHours?: boolean;
  displayMinutes?: boolean;
  displaySeconds?: boolean;
};

export type FormDatePickerProps<T> = DatePickerProps<T> &
  FormFieldProps &
  FieldLayoutProps & {
    /**
     * The default value of the field if no specific value has been specified
     * A value can be passed to field
     *   * either manually by the user filling the form
     *   * via the setValue of the form controller (if the field is inside a <Form> component)
     *   * via an initial value transmitted to the form
     *
     * @remarks #important#
     */
    defaultValue?: T;
    /**
     * There are three components used to display the value of an FormInput in the summary step
     *   * Displayer: display (label + value)
     *   * FieldDisplayer: extract the value from the field and display it
     *   * ValueDisplayer: customize how the value is displayed
     */
    FieldDisplayer?: React.FC<FieldDisplayerProps>;
  };

export type FormDateRangePickerProps<T> = DateRangePickerProps<T> &
  FormFieldProps &
  FieldLayoutProps & {
    /**
     * The default value of the field if no specific value has been specified
     * A value can be passed to field
     *   * either manually by the user filling the form
     *   * via the setValue of the form controller (if the field is inside a <Form> component)
     *   * via an initial value transmitted to the form
     *
     * @remarks #important#
     */
    defaultValue?: T;
    /**
     * There are three components used to display the value of an FormInput in the summary step
     *   * Displayer: display (label + value)
     *   * FieldDisplayer: extract the value from the field and display it
     *   * ValueDisplayer: customize how the value is displayed
     */
    FieldDisplayer?: React.FC<FieldDisplayerProps>;
  };


export type FormDateTimePickerProps<T> = FormDatePickerProps<T> & DisplayTime;

export type FormDateTimeRangePickerProps<T> = FormDateRangePickerProps<T> & DisplayTime;

export type FormTimePickerProps = TimePickerProps &
  FormFieldProps &
  FieldLayoutProps & {
    /**
     * The default value of the field if no specific value has been specified (a string formatted as `HH:mm:ss`)
     * A value can be passed to field
     *   * either manually by the user filling the form
     *   * via the setValue of the form controller (if the field is inside a <Form> component)
     *   * via an initial value transmitted to the form
     *
     * @remarks #important#
     */
    defaultValue?: string | null;
    /**
     * There are three components used to display the value of an FormInput in the summary step
     *   * Displayer: display (label + value)
     *   * FieldDisplayer: extract the value from the field and display it
     *   * ValueDisplayer: customize how the value is displayed
     */
    FieldDisplayer?: React.FC<FieldDisplayerProps>;
  };

export type FormTimeRangePickerProps = TimeRangePickerProps &
  FormFieldProps &
  FieldLayoutProps & {
    /**
     * The default value of the field if no specific value has been specified (a string formatted as `HH:mm:ss to HH:mm:ss`)
     * A value can be passed to field
     *   * either manually by the user filling the form
     *   * via the setValue of the form controller (if the field is inside a <Form> component)
     *   * via an initial value transmitted to the form
     *
     * @remarks #important#
     */
    defaultValue?: string | null;
    /**
     * There are three components used to display the value of an FormInput in the summary step
     *   * Displayer: display (label + value)
     *   * FieldDisplayer: extract the value from the field and display it
     *   * ValueDisplayer: customize how the value is displayed
     */
    FieldDisplayer?: React.FC<FieldDisplayerProps>;
  };

export type PickerComponentProps = BasePickerProps &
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
    onChange?: (value: string | null) => void;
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
