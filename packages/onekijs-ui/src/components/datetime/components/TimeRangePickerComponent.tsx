import React from 'react';
import { DatePickerType, TimeRangePickerProps } from '../typings';
import PickerComponent from './PickerComponent';

const type: DatePickerType = {
  date: false,
  time: true,
  range: true,
};

const TimeRangePickerComponent: React.FC<TimeRangePickerProps> = (props) => {
  return <PickerComponent {...props} type={type} />;
};

export default TimeRangePickerComponent;
