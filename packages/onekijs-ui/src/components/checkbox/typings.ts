import { FormFieldProps, ValidationStatus } from 'onekijs-framework';
import { FieldLayoutProps } from '../field/typings';
import { ReactNode } from 'react';

export interface CheckboxProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    'type' | 'onChange' | 'value' | 'checked' | 'defaultValue'
  > {
  /**
   * The text displayed next to the box. Clicking on it toggles the checkbox
   */
  label?: ReactNode;
  /**
   * Called with the new state (`true` when checked) each time the user clicks on the checkbox
   */
  onChange?: (checked: boolean) => void;
  /**
   * `true` if the checkbox is checked. The checkbox is controlled: update this value in `onChange`
   *
   * @defaultValue false
   */
  value?: boolean;
  /**
   * Draws a border around the box. Without border, only the check mark is visible
   *
   * @defaultValue true
   */
  bordered?: boolean;
  /**
   * The validation status of the checkbox: `ValidationStatus.Error`, `ValidationStatus.Warning` and `ValidationStatus.Ok` color the box. In a `FormCheckbox`, the status comes from the validation of the field and this prop is ignored
   */
  status?: ValidationStatus;
}

export type FormCheckboxProps = CheckboxProps &
  FormFieldProps &
  FieldLayoutProps & {
    /**
     * The value of the field when the initial values of the form do not define it
     *
     * @defaultValue false
     */
    defaultValue?: boolean;
    /**
     * Replaces the component that renders the checkbox. It receives the props of `Checkbox`
     *
     * @defaultValue Checkbox
     */
    FieldComponent?: React.FC<CheckboxProps>;
  };
