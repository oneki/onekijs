import { FormFieldProps, ValidationStatus } from 'onekijs-framework';
import { TshirtSize } from '../../styles/typings';
import { FieldDisplayerProps, FieldLayoutProps } from '../field/typings';
import React from 'react';

export type InputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> & {
  /**
   * A component displayed before the text, inside the border of the input (an icon, a unit, ...). It receives the props of the input and the class name `o-input-prefix`
   */
  PrefixComponent?: React.FC<InputProps>;
  /**
   * Selects the whole text when the input gets the focus
   *
   * @defaultValue false
   */
  selectOnFocus?: boolean;
  /**
   * A component displayed after the text, inside the border of the input. It receives the props of the input and the class name `o-input-suffix`
   */
  SuffixComponent?: React.FC<InputProps>;
  /**
   * The validation status of the input: `ValidationStatus.Error`, `ValidationStatus.Warning` and `ValidationStatus.Ok` color the border. In a `FormInput`, the status comes from the validation of the field and this prop is ignored
   */
  status?: ValidationStatus;
  /**
   * The size of the input (its height and font size)
   *
   * @defaultValue 'medium'
   */
  size?: TshirtSize;
};

export type FormInputProps = InputProps &
  FormFieldProps &
  FieldLayoutProps & {
    /**
     * The value of the field when the initial values of the form do not define it
     *
     * @defaultValue ''
     */
    defaultValue?: string | number;
    /**
     * Replaces the component that renders the input. It receives the props of `Input`
     *
     * @defaultValue Input
     */
    FieldComponent?: React.FC<InputProps>;
    /**
     * There are three components used to display the value of an FormInput in the summary step
     *   * Displayer: display (label + value)
     *   * FieldDisplayer: extract the value from the field and display it
     *   * ValueDisplayer: customize how the value is displayed
     */
    FieldDisplayer?: React.FC<FieldDisplayerProps>;
  };
