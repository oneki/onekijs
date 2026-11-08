import React from 'react';
import { DatePickerProps, DatePickerType, PickerComponentProps } from '../typings';
import PickerComponent from './PickerComponent';
import { timestampMilliSecondAdapter } from '../hooks/useTimestampAdapter';
import { dateAdapter } from '../hooks/useDateAdapter';
import { removeTime } from '../util';

const type: DatePickerType = {
  date: true,
  time: false,
  range: false,
};

const DatePickerComponent: React.FC<DatePickerProps> = (props) => {
  const { onChange: forwardChange, value: externalValue, adapter, ...datePickerProps } = props;

  const _adapter = adapter === 'timestamp' ? timestampMilliSecondAdapter : adapter === 'date' ? dateAdapter : adapter;

  const onChange: PickerComponentProps['onChange'] = forwardChange
    ? (value) => {
        if (value === null || !_adapter) {
          forwardChange(value);
        } else {
          forwardChange(_adapter.fromDate(value));
        }
      }
    : undefined;

  // the adapters return a time (00:00:00): the picker has none
  let value: PickerComponentProps['value'] = externalValue
    ? _adapter
      ? removeTime(_adapter.toDate(externalValue))
      : externalValue
    : null;

  return <PickerComponent {...datePickerProps} value={value} onChange={onChange} type={type} />;
};

export default DatePickerComponent;
