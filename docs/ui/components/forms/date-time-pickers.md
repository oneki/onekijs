---
slug: /components/date-time-pickers
title: Date and time pickers
description: Pickers for a date, a date range, a date and time, a date and time range, a time and a time range, with quick ranges, value adapters and their Form versions.
sidebar_position: 8
---

# Date and time pickers

The pickers let the user choose a date, a time or a range in a dropdown with a calendar and time selectors. Each picker
has a `Form*` version bound to a field of a [form of Oneki.js](/docs/guides/forms/overview).

```tsx
import {
  DatePicker,
  DateRangePicker,
  DateTimePicker,
  DateTimeRangePicker,
  TimePicker,
  TimeRangePicker,
} from 'onekijs-ui';
```

| Picker | Form version | Value |
| ------ | ------------ | ----- |
| `DatePicker` | `FormDatePicker` | `'2024-05-12'` |
| `DateRangePicker` | `FormDateRangePicker` | `{ from: '2024-05-12', to: '2024-05-19', label?: string }` |
| `DateTimePicker` | `FormDateTimePicker` | `'2024-05-12 14:30:00'` |
| `DateTimeRangePicker` | `FormDateTimeRangePicker` | `{ from: '2024-05-12 08:00:00', to: '2024-05-12 18:00:00', label?: string }` |
| `TimePicker` | `FormTimePicker` | `'14:30:00'` |
| `TimeRangePicker` | `FormTimeRangePicker` | `'08:00:00 to 18:00:00'` |

The dates are strings in the time zone of the browser: `YYYY-MM-DD` and `YYYY-MM-DD HH:mm:ss`. An empty picker has
the value `null`. An [adapter](#adapters) converts the value of the date pickers into `Date` objects, timestamps or
your own format.

## DatePicker

A click on the input opens a calendar. The user chooses the month and the year in the header, then a day.

```tsx live height=420
import { useState } from 'react';
import { DatePicker } from 'onekijs-ui';

export default function Example() {
  const [date, setDate] = useState<string | null>('2024-05-12');
  return (
    <div>
      <DatePicker value={date} onChange={setDate} />
      <p>Value: {date ?? 'null'}</p>
    </div>
  );
}
```

By default, the input is read only and the value can only be chosen in the calendar:

- `nullable` displays a cross that clears the value (hidden while the picker is empty).
- `combo` lets the user type the date in the input. The value changes when the text is a valid date.
- `openOnFocus` opens the calendar when the input gets the focus (with the keyboard, for example).

```tsx live height=420
import { useState } from 'react';
import { DatePicker } from 'onekijs-ui';

export default function Example() {
  const [birthday, setBirthday] = useState<string | null>(null);
  return (
    <div>
      <DatePicker value={birthday} onChange={setBirthday} nullable combo placeholder="YYYY-MM-DD" />
      <p>Value: {birthday ?? 'null'}</p>
    </div>
  );
}
```

### Limits, size and status

`minDate` and `maxDate` (`Date` objects) limit the days that can be chosen in the calendar of the date pickers: the
other days are disabled, and the selector of the year starts and stops at their years. `size` (`xsmall` ... `xlarge`)
and `status` (`ValidationStatus.Error`, `Warning`, `Ok`) change the input as for an [Input](./input.md#status-and-disabled).
In a `Form*Picker`, the status comes from the validation of the field.

```tsx live height=420
import { useState } from 'react';
import { ValidationStatus } from 'onekijs';
import { DatePicker } from 'onekijs-ui';

export default function Example() {
  const [date, setDate] = useState<string | null>('2024-05-12');
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <DatePicker
        value={date}
        onChange={setDate}
        minDate={new Date(2024, 4, 6)}
        maxDate={new Date(2024, 4, 24)}
        placeholder="Between May 6 and May 24, 2024"
      />
      <DatePicker value={date} onChange={setDate} size="small" status={ValidationStatus.Error} />
    </div>
  );
}
```

## DateRangePicker

The user clicks on the first day, then on the last day of the range. The value is an object with `from` and `to`.

```tsx live height=420
import { useState } from 'react';
import { DateRangePicker, DateStringRange } from 'onekijs-ui';

export default function Example() {
  const [range, setRange] = useState<DateStringRange | null>({ from: '2024-05-06', to: '2024-05-10' });
  return (
    <div>
      <DateRangePicker value={range} onChange={setRange} nullable />
      <p>
        From {range?.from ?? '?'} to {range?.to ?? '?'}
      </p>
    </div>
  );
}
```

### Quick ranges

`quickRanges` displays predefined ranges on the left of the calendar: "Last hour", "Last week", ... Create them with
`useQuickRanges`. When the user chooses a quick range, the input displays its name, and the value has a `label`: the
name of the range.

```tsx live height=420
import { useState } from 'react';
import { DateRangePicker, DateStringRange, useQuickRanges } from 'onekijs-ui';

export default function Example() {
  const [range, setRange] = useState<DateStringRange | null>(null);
  const quickRanges = useQuickRanges('all');
  return (
    <div>
      <DateRangePicker value={range} onChange={setRange} quickRanges={quickRanges} placeholder="Period" />
      <p>{range ? `${range.label ?? 'Custom range'}: ${range.from} to ${range.to}` : 'No period'}</p>
    </div>
  );
}
```

`useQuickRanges` accepts:

- `'all'`: the five predefined ranges, `'Last hour'`, `'Last day'`, `'Last week'`, `'Last month'` and `'Last year'`,
- the name of one of them, or an array of names,
- your own ranges: `{ label, from, to }`, where `from` and `to` are dates, or functions that return a date.

The `from` and `to` of a quick range include the time (`YYYY-MM-DD HH:mm:ss`), and they are computed when the user
chooses the range: "Last hour" always ends now. `closeOnQuickSelect={false}` keeps the dropdown open after the choice.

```tsx live height=420
import { useState } from 'react';
import { DateRangePicker, DateStringRange, useQuickRanges } from 'onekijs-ui';

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

export default function Example() {
  const [range, setRange] = useState<DateStringRange | null>(null);
  const quickRanges = useQuickRanges([
    { label: 'Today', from: startOfToday, to: () => new Date() },
    'Last week',
    'Last month',
  ]);
  return (
    <div>
      <DateRangePicker value={range} onChange={setRange} quickRanges={quickRanges} />
      <p>{range ? JSON.stringify(range) : 'No period'}</p>
    </div>
  );
}
```

Two functions return the predefined ranges as `{ label, from, to }` objects: `qr('Last week')` returns one of them,
and `defaultQuickRanges()` returns the five, in an object indexed by label. They are not ready for `quickRanges`: give
them to `useQuickRanges` (`useQuickRanges(Object.values(defaultQuickRanges()))`).

## DateTimePicker

The dropdown displays the calendar and the selectors of the hours, minutes and seconds. `displayHours`,
`displayMinutes` and `displaySeconds` hide a selector: its part of the time is then `00`.

```tsx live height=440
import { useState } from 'react';
import { DateTimePicker } from 'onekijs-ui';

export default function Example() {
  const [meeting, setMeeting] = useState<string | null>('2024-05-12 14:30:00');
  return (
    <div>
      <DateTimePicker value={meeting} onChange={setMeeting} displaySeconds={false} />
      <p>Value: {meeting ?? 'null'}</p>
    </div>
  );
}
```

When the user chooses a day before a time, the time is `00:00:00`.

## DateTimeRangePicker

A range of dates and times: the calendar selects the days, and two time selectors (from and to) the times. It accepts
the quick ranges of the `DateRangePicker`.

```tsx live height=480
import { useState } from 'react';
import { DateStringRange, DateTimeRangePicker, useQuickRanges } from 'onekijs-ui';

export default function Example() {
  const [range, setRange] = useState<DateStringRange | null>({
    from: '2024-05-12 08:00:00',
    to: '2024-05-12 18:00:00',
  });
  const quickRanges = useQuickRanges(['Last hour', 'Last day']);
  return (
    <div>
      <DateTimeRangePicker value={range} onChange={setRange} quickRanges={quickRanges} displaySeconds={false} />
      <p>
        From {range?.from ?? '?'} to {range?.to ?? '?'}
      </p>
    </div>
  );
}
```

## TimePicker

`TimePicker` displays only the time selectors. Its value is a string `HH:mm:ss`. It accepts `displayHours`,
`displayMinutes` and `displaySeconds`.

```tsx live height=320
import { useState } from 'react';
import { TimePicker } from 'onekijs-ui';

export default function Example() {
  const [time, setTime] = useState<string | null>('09:30:00');
  return (
    <div>
      <TimePicker value={time} onChange={setTime} displaySeconds={false} />
      <p>Value: {time ?? 'null'}</p>
    </div>
  );
}
```

## TimeRangePicker

`TimeRangePicker` lets the user choose a start time and an end time, with a selector for each of them. Its value is a
string `HH:mm:ss to HH:mm:ss`.

```tsx live height=320
import { useState } from 'react';
import { TimeRangePicker } from 'onekijs-ui';

export default function Example() {
  const [hours, setHours] = useState<string | null>('08:00:00 to 18:00:00');
  return (
    <div>
      <TimeRangePicker value={hours} onChange={setHours} />
      <p>Opening hours: {hours ?? 'null'}</p>
    </div>
  );
}
```

## Adapters

The date pickers (`DatePicker`, `DateRangePicker`, `DateTimePicker` and `DateTimeRangePicker`) accept an `adapter` that
converts their value:

| `adapter` | Value of a `DatePicker` or `DateTimePicker` | Value of a range picker |
| --------- | ------------------------------------------- | ----------------------- |
| none | `'2024-05-12 14:30:00'` | `{ from: '...', to: '...', label }` |
| `'date'` | A `Date` | `{ from: Date, to: Date, label }` |
| `'timestamp'` | A number of milliseconds | `{ from: number, to: number, label }` |
| your own object | What your adapter returns | What your adapter returns |

```tsx live height=480
import { useState } from 'react';
import { DateTimePicker, DateTimeRangePicker, TimestampRange } from 'onekijs-ui';

export default function Example() {
  const [start, setStart] = useState<Date | null>(new Date(2024, 4, 12, 9, 0, 0));
  const [period, setPeriod] = useState<TimestampRange | null>(null);
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <DateTimePicker adapter="date" value={start} onChange={setStart} />
      <DateTimeRangePicker adapter="timestamp" value={period} onChange={setPeriod} placeholder="Period" />
      <p>
        Start: {start ? start.toString() : 'null'} - Period: {period ? `${period.from} → ${period.to}` : 'null'}
      </p>
    </div>
  );
}
```

`'date'` and `'timestamp'` are also available as hooks and objects, to share them or to choose the unit of the
timestamps:

- `useDateAdapter()` (or the object `dateAdapter`): the `'date'` adapter of `DatePicker` and `DateTimePicker`,
- `useTimestampAdapter('seconds')` (or the objects `timestampSecondAdapter`, `timestampMilliSecondAdapter`,
  `timestampAdapter(format)`): the `'timestamp'` adapter of `DatePicker` and `DateTimePicker`, in seconds or in
  milliseconds (default),
- `useDateRangeAdapter()` (or the object `dateRangeAdapter`): the `'date'` adapter of the range pickers,
- `useTimestampRangeAdapter('seconds')` (or the objects `timestampSecondRangeAdapter`,
  `timestampMilliSecondRangeAdapter`, `timestampRangeAdapter(format)`): the `'timestamp'` adapter of the range pickers,
  in seconds or in milliseconds (default).

```tsx live height=480
import { useState } from 'react';
import { DateTimeRangePicker, TimestampRange, useQuickRanges, useTimestampRangeAdapter } from 'onekijs-ui';

export default function Example() {
  const adapter = useTimestampRangeAdapter('seconds');
  const quickRanges = useQuickRanges('all');
  const [range, setRange] = useState<TimestampRange | null>(null);
  return (
    <div>
      <DateTimeRangePicker adapter={adapter} value={range} onChange={setRange} quickRanges={quickRanges} />
      <p>{range ? `${range.from} to ${range.to} (${range.label ?? 'custom'})` : 'No range'}</p>
    </div>
  );
}
```

Your own adapter converts the string of the picker into your value, and back:

- for `DatePicker` and `DateTimePicker`: `{ fromDate: (date: string) => T, toDate: (value: T) => string }`,
- for the range pickers: `{ fromDateRange: (range: DateStringRange) => T, toDateRange: (value: T) => DateStringRange }`.

```tsx live height=420
import { useState } from 'react';
import { DateAdapter, DatePicker } from 'onekijs-ui';

// The value is a date in the European format: 12/05/2024
const europeanDate: DateAdapter<string | null> = {
  fromDate: (date) => {
    const [year, month, day] = date.split(' ')[0].split('-');
    return `${day}/${month}/${year}`;
  },
  toDate: (value) => {
    if (!value) return '';
    const [day, month, year] = value.split('/');
    return `${year}-${month}-${day}`;
  },
};

export default function Example() {
  const [date, setDate] = useState<string | null>('12/05/2024');
  return (
    <div>
      <DatePicker adapter={europeanDate} value={date} onChange={setDate} />
      <p>Value: {date ?? 'null'}</p>
    </div>
  );
}
```

With a picker without time (`DatePicker`, `DateRangePicker`), the `'date'` and `'timestamp'` adapters give midnight
in the time zone of the browser.

## In a form

Each picker has a `Form*` version bound to the field `name` of the form: the form gives it its value and receives the
changes. It must be inside a `<Form>`. Its initial value comes from the initial values of the form, or from
`defaultValue` (default: `null`), in the format of the picker (or of its `adapter`).

```tsx live height=640
import { Form, useFormController } from 'onekijs';
import {
  FormDatePicker,
  FormDateRangePicker,
  FormDateTimePicker,
  FormTimePicker,
  FormTimeRangePicker,
  SubmitButton,
  useQuickRanges,
} from 'onekijs-ui';

export default function Example() {
  const form = useFormController({ start: '2024-09-02 09:00:00', openingHours: '08:00:00 to 18:00:00' });
  const quickRanges = useQuickRanges(['Last week', 'Last month']);
  return (
    <Form controller={form} onSubmit={(values) => alert(JSON.stringify(values))}>
      <FormDatePicker name="birthday" label="Birthday" required nullable />
      <FormDateTimePicker name="start" label="Start" displaySeconds={false} />
      <FormDateRangePicker name="period" label="Reported period" quickRanges={quickRanges} />
      <FormTimePicker name="alarm" label="Alarm" displaySeconds={false} nullable />
      <FormTimeRangePicker name="openingHours" label="Opening hours" displaySeconds={false} />
      <SubmitButton showErrors>Save</SubmitButton>
    </Form>
  );
}
```

`FormDatePicker`, `FormDateRangePicker`, `FormDateTimePicker`, `FormDateTimeRangePicker`, `FormTimePicker` and
`FormTimeRangePicker` accept the props of their picker (except `value` and `onChange`, controlled by the form), the
validators of the form fields (`required`, `validators`, ...) and the layout props of a field (`label`, `help`,
`description`, `layout`, ...), described in the [Forms page of the Foundations](../../foundations/forms.md#label-description-and-help).

## Customization

The pickers are styled components: extend them with styled-components. Their elements have stable class names:
`o-datepicker`, `o-datepicker-input`, `o-datepicker-dropdown-content`, `o-calendar`, `o-calendar-day`,
`o-calendar-day-current`, `o-calendar-day-start-range`, `o-calendar-day-in-range`, `o-time`, `o-quick-time-range`, ...
The dropdown is rendered in `document.body` (`attachDropdownToBody`, `true` by default) and has the class name of the
picker, so the styles of the picker also apply to the dropdown.

```tsx live height=420
import { useState } from 'react';
import styled from 'styled-components';
import { DatePicker } from 'onekijs-ui';

const RoundDatePicker = styled(DatePicker)`
  .o-calendar-day {
    border-radius: 9999px;
  }
`;

export default function Example() {
  const [date, setDate] = useState<string | null>('2024-05-12');
  return (
    <div>
      <RoundDatePicker value={date} onChange={setDate} openOnFocus />
      <p>Value: {date ?? 'null'}</p>
    </div>
  );
}
```

## Props

### DatePicker and DateTimePicker

<!-- props:start DateTimePickerProps -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `adapter` | `DateAdapter<T> \| 'timestamp' \| 'date'` |  | Converts the value. Without adapter, the value is a string (`YYYY-MM-DD`, or `YYYY-MM-DD HH:mm:ss` with the time). `date`: a `Date`; `timestamp`: a number of milliseconds; or a custom `{ fromDate, toDate }` object |
| `animationMs` | `number` | `100` | The duration of the animation of the dropdown, in milliseconds |
| `attachDropdownToBody` | `boolean` | `true` | Renders the dropdown in `document.body`. When `false`, the dropdown is rendered under the input |
| `autoFocus` | `boolean` |  | Gives the focus to the input when it is mounted |
| `className` | `string` |  |  |
| `combo` | `boolean` | `false` | Lets the user type the value in the input. By default, the input is read only and the value is chosen in the dropdown |
| `disabled` | `boolean` |  | Disables the picker |
| `displayHours` | `boolean` | `true` | Displays the selector of the hours. When hidden, the hours are `00` |
| `displayMinutes` | `boolean` | `true` | Displays the selector of the minutes. When hidden, the minutes are `00` |
| `displaySeconds` | `boolean` | `true` | Displays the selector of the seconds. When hidden, the seconds are `00` |
| `dropdownWidthModifier` | `DropdownWidthModifier` | `'min'` | The width of the dropdown compared to the input: `min` (at least the width of the input), `same` or `max` (at most the width of the input) |
| `maxDate` | `Date` |  | The last day that can be chosen in the calendar (the time is ignored): the days after it are disabled, and the selector of the year stops at its year. By default, today's date in 2100 |
| `minDate` | `Date` |  | The first day that can be chosen in the calendar (the time is ignored): the days before it are disabled, and the selector of the year starts at its year. By default, today's date in 1900 |
| `nullable` | `boolean` | `false` | Displays a cross that clears the value |
| `onBlur` | `() => void` |  | Called when the picker loses the focus |
| `onChange` | `(value: T \| null) => void` |  | Called with the new value (`null` when the picker is cleared) |
| `onFocus` | `() => void` |  | Called when the picker gets the focus |
| `openOnFocus` | `boolean` | `false` | Opens the dropdown when the input gets the focus |
| `placeholder` | `string` |  | The text displayed when the picker is empty |
| `placement` | `Placement` | `'bottom-start'` | The position of the dropdown relative to the input |
| `size` | `TshirtSize` | `'medium'` | The size of the input (its height and font size) |
| `status` | `ValidationStatus` |  | The validation status of the input: `ValidationStatus.Error`, `ValidationStatus.Warning` and `ValidationStatus.Ok` color the border. In a `Form*Picker`, the status comes from the validation of the field and this prop is ignored |
| `value` | `T \| null` |  | The selected date, in the format of the `adapter` |
<!-- props:end -->

`displayHours`, `displayMinutes` and `displaySeconds` only apply to `DateTimePicker`.

### DateRangePicker and DateTimeRangePicker

<!-- props:start DateTimeRangePickerProps only=value,onChange,adapter,quickRanges,closeOnQuickSelect -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `value` | `T \| null` |  | The selected range, in the format of the `adapter`. When it has a `label`, the input displays the label |
| `onChange` | `(value: T \| null) => void` |  | Called with the new range (`null` when the picker is cleared). Its `label` is the name of the quick range chosen by the user, if any |
| `adapter` | `DateRangeAdapter<T> \| 'timestamp' \| 'date'` |  | Converts the value. Without adapter, the value is `{ from, to, label }` with strings (`YYYY-MM-DD`, or `YYYY-MM-DD HH:mm:ss` with the time). `date`: `from` and `to` are `Date` objects; `timestamp`: numbers of milliseconds; or a custom `{ fromDateRange, toDateRange }` object |
| `quickRanges` | `AnonymousObject<DateStringRange>` |  | Predefined ranges displayed on the left of the calendar ("Last hour", "Last week", ...), by label. Build them with `useQuickRanges` |
| `closeOnQuickSelect` | `boolean` | `true` | Closes the dropdown when the user clicks on a quick range |
<!-- props:end -->

The range pickers also accept the other props of `DatePicker` (`nullable`, `combo`, `placeholder`, `disabled`, ...).
`displayHours`, `displayMinutes` and `displaySeconds` only apply to `DateTimeRangePicker`.

### TimePicker and TimeRangePicker

<!-- props:start TimePickerProps only=value,onChange,displayHours,displayMinutes,displaySeconds -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `value` | `string \| null` |  | The selected time: a string formatted as `HH:mm:ss` (`HH:mm:ss to HH:mm:ss` for a `TimeRangePicker`) |
| `onChange` | `(value: string \| null) => void` |  | Called with the new value (`null` when the picker is cleared) |
| `displayHours` | `boolean` | `true` | Displays the selector of the hours. When hidden, the hours are `00` |
| `displayMinutes` | `boolean` | `true` | Displays the selector of the minutes. When hidden, the minutes are `00` |
| `displaySeconds` | `boolean` | `true` | Displays the selector of the seconds. When hidden, the seconds are `00` |
<!-- props:end -->

The time pickers also accept the other props of `DatePicker`, except `adapter`.

### Form versions

<!-- props:start FormDatePickerProps only=name,validators,touchOn -->
| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `name` | `string` |  | **Required.** The name of the field. Must be unique within the form The name should be the path of the field inside the object that is built by the form |
| `validators` | `AnonymousObject<Validator>` |  | A dictionary of custom validators The dictionary key is the validator identifier and can be used later to activate/deactivate the validator. |
| `touchOn` | `TouchOnType` | `'blur'` | When the errors of the field become visible (the field is always validated): `blur` (when the user leaves the field), `change` (at the first change), `focus` (when the user enters the field), `load` (immediately) or `submit`. A submit always shows all the errors. By default, the `touchOn` of the form. |
<!-- props:end -->

`defaultValue` is the value of the field when the initial values of the form do not define it (default: `null`), in
the format of the picker: a string `HH:mm:ss` for `FormTimePicker`, `HH:mm:ss to HH:mm:ss` for `FormTimeRangePicker`.
`required` marks the field as mandatory (`requiredMessage` replaces its error message).

The Form versions also accept the props of their picker, and the layout props of a field, described in the
[Forms page of the Foundations](../../foundations/forms.md#label-description-and-help).

## Related

- [Input](./input.md): a single-line text field.
- [Select](./select.md): choose a value in a list of options.
