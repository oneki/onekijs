import { ucfirst } from 'onekijs-framework';
import React from 'react';
import { addClassname } from '../../../utils/style';
import { TimeComponentProps } from '../typings';
import TimeRangeComponent from './TimeRangeComponent';
import TimeSelectorComponent from './TimeSelectorComponent';

const TimeComponent: React.FC<TimeComponentProps> = ({
  from,
  to,
  type,
  className,
  onChange,
  displayHours,
  displayMinutes,
  displaySeconds,
}) => {
  if (type['range'] && type['date']) {
    return (
      <div className={addClassname('o-time-container-range', className)}>
        <TimeRangeComponent
          type={type}
          value={from}
          edge="from"
          onChange={onChange}
          displayHours={displayHours}
          displayMinutes={displayMinutes}
          displaySeconds={displaySeconds}
          displayHeaders={false}
        />
        <TimeRangeComponent
          type={type}
          value={to}
          edge="to"
          onChange={onChange}
          displayHours={displayHours}
          displayMinutes={displayMinutes}
          displaySeconds={displaySeconds}
          displayHeaders={false}
        />
      </div>
    );
  }

  if (type['range']) {
    // a time range without dates: one selector for the start and one for the end
    return (
      <div className={addClassname('o-time-container-range', className)}>
        {(['from', 'to'] as const).map((edge) => (
          <div key={edge}>
            <div className="o-time-edge-title">{ucfirst(edge)}</div>
            <TimeSelectorComponent
              value={edge === 'from' ? from : to}
              onChange={onChange}
              size="small"
              edge={edge}
              displayHours={displayHours}
              displayMinutes={displayMinutes}
              displaySeconds={displaySeconds}
              displayHeaders={false}
            />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={addClassname('o-time-container', className)}>
      <TimeSelectorComponent
        value={from}
        onChange={onChange}
        size="large"
        edge="from"
        key="selector"
        displayHours={displayHours}
        displayMinutes={displayMinutes}
        displaySeconds={displaySeconds}
        displayHeaders={true}
      />
    </div>
  );
};

export default TimeComponent;
