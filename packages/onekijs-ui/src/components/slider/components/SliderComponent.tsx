import React, { ChangeEvent, CSSProperties, FC, useState } from 'react';
import { addClassname } from '../../../utils/style';
import { SliderMark, SliderProps } from '../typings';

const toPercent = (value: number, min: number, max: number): number => {
  if (max <= min) return 0;
  return Math.min(100, Math.max(0, ((value - min) * 100) / (max - min)));
};

// position of the center of the thumb for a given percentage (the thumb never overflows the track)
const toPosition = (percent: number): string => {
  return `calc(${percent}% + (${0.5 - percent / 100}) * var(--o-slider-thumb-size))`;
};

const SliderComponent: FC<SliderProps> = ({
  anchorColor: _anchorColor,
  backgroundColor: _backgroundColor,
  className,
  defaultValue,
  fillColor: _fillColor,
  formatValue,
  marks,
  max = 100,
  min = 0,
  onChange,
  showValue = false,
  size = 'medium',
  status,
  step = 1,
  style,
  value,
  width: _width,
  ...inputProps
}) => {
  const [innerValue, setInnerValue] = useState<number>(defaultValue ?? min);
  const controlled = value !== undefined && value !== null;
  const currentValue = controlled ? Number(value) : innerValue;
  const percent = toPercent(currentValue, min, max);
  const formattedValue = formatValue ? formatValue(currentValue) : currentValue;

  const onSliderChange = (e: ChangeEvent<HTMLInputElement>) => {
    const nextValue = Number(e.target.value);
    if (!controlled) {
      setInnerValue(nextValue);
    }
    onChange && onChange(nextValue);
  };

  const classNames = addClassname(
    `o-slider o-slider-size-${size} ${inputProps.disabled ? 'o-slider-disabled' : 'o-slider-enabled'}${
      status ? ' o-slider-status-' + status.toLowerCase() : ''
    }${marks && marks.length > 0 ? ' o-slider-with-marks' : ''}`,
    className,
  );

  const sliderStyle = Object.assign({}, style, { '--o-slider-percent': `${percent}%` }) as CSSProperties;

  return (
    <div className={classNames} style={sliderStyle}>
      <div className="o-slider-container">
        <input
          {...inputProps}
          type="range"
          className="o-slider-input"
          min={min}
          max={max}
          step={step}
          value={currentValue}
          onChange={onSliderChange}
          aria-valuetext={
            formatValue && (typeof formattedValue === 'string' || typeof formattedValue === 'number')
              ? String(formattedValue)
              : undefined
          }
        />
        {marks && marks.length > 0 && (
          <div className="o-slider-marks" aria-hidden="true">
            {marks.map((m) => {
              const mark: SliderMark = typeof m === 'number' ? { value: m } : m;
              return (
                <span
                  key={`mark-${mark.value}`}
                  className={`o-slider-mark${mark.value <= currentValue ? ' o-slider-mark-active' : ''}`}
                  style={{ left: toPosition(toPercent(mark.value, min, max)) }}
                >
                  {mark.label ?? mark.value}
                </span>
              );
            })}
          </div>
        )}
      </div>
      {showValue && (
        <span className="o-slider-value">{formattedValue}</span>
      )}
    </div>
  );
};

SliderComponent.displayName = 'SliderComponent';
export default SliderComponent;
