import { Property } from 'csstype';
import { FormFieldProps, ValidationStatus } from 'onekijs-framework';
import React, { ReactNode } from 'react';
import { ColorPropertyTheme, SizePropertyTheme, TLength, TshirtSize } from '../../styles/typings';
import { FieldDisplayerProps, FieldLayoutProps } from '../field/typings';

export type SliderMark = {
  /**
   * The value where the mark is displayed
   */
  value: number;
  /**
   * The label of the mark (defaults to the value)
   */
  label?: ReactNode;
};

export type SliderProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'type' | 'onChange' | 'value' | 'defaultValue' | 'size' | 'min' | 'max' | 'step'
> & {
  /**
   * The color of the thumb (overrides theme.slider.thumbColor)
   */
  anchorColor?: ColorPropertyTheme | Property.BackgroundColor;
  /**
   * The color of the unfilled part of the track (overrides theme.slider.trackColor)
   */
  backgroundColor?: ColorPropertyTheme | Property.BackgroundColor;
  /**
   * The initial value of an uncontrolled slider
   *
   * @defaultValue min
   */
  defaultValue?: number;
  /**
   * The color of the filled part of the track (overrides theme.slider.fillColor)
   */
  fillColor?: ColorPropertyTheme | Property.BackgroundColor;
  /**
   * Formats the value displayed with `showValue` (and announced to screen readers when it returns a string or a number)
   */
  formatValue?: (value: number) => ReactNode;
  /**
   * Marks displayed below the track. A number is a shortcut for { value: number }
   */
  marks?: (number | SliderMark)[];
  /**
   * The maximum value
   *
   * @defaultValue 100
   */
  max?: number;
  /**
   * The minimum value
   *
   * @defaultValue 0
   */
  min?: number;
  /**
   * Called with the new numeric value each time the user moves the thumb
   */
  onChange?: (value: number) => void;
  /**
   * Displays the current value next to the slider
   *
   * @defaultValue false
   */
  showValue?: boolean;
  /**
   * The size of the slider
   *
   * @defaultValue 'medium'
   */
  size?: TshirtSize;
  /**
   * The validation status of the slider: `ValidationStatus.Error`, `ValidationStatus.Warning` and `ValidationStatus.Ok` color the border of the thumb. In a `FormSlider`, the status comes from the validation of the field and this prop is ignored
   */
  status?: ValidationStatus;
  /**
   * The granularity of the slider
   *
   * @defaultValue 1
   */
  step?: number;
  /**
   * The value of a controlled slider
   */
  value?: number;
  /**
   * The width of the slider (overrides theme.slider.width)
   */
  width?: SizePropertyTheme | Property.Width<TLength>;
};

export type FormSliderProps = SliderProps &
  FormFieldProps &
  FieldLayoutProps & {
    /**
     * The value of the field when the initial values of the form do not define it
     *
     * @defaultValue min
     */
    defaultValue?: number;
    /**
     * Replaces the component that renders the slider. It receives the props of `Slider`
     *
     * @defaultValue Slider
     */
    FieldComponent?: React.FC<SliderProps>;
    /**
     * There are three components used to display the value of an FormSlider in the summary step
     *   * Displayer: display (label + value)
     *   * FieldDisplayer: extract the value from the field and display it
     *   * ValueDisplayer: customize how the value is displayed
     */
    FieldDisplayer?: React.FC<FieldDisplayerProps>;
  };
