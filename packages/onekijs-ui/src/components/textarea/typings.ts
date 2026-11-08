import { FormFieldProps, ValidationStatus } from 'onekijs-framework';
import { TshirtSize } from '../../styles/typings';
import { FieldLayoutProps } from '../field/typings';

export type TextareaProps = Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'size'> & {
  /**
   * The validation status of the textarea: `ValidationStatus.Error`, `ValidationStatus.Warning` and `ValidationStatus.Ok` color the border. In a `FormTextarea`, the status comes from the validation of the field and this prop is ignored
   */
  status?: ValidationStatus;
  /**
   * The size of the textarea (its padding and font size)
   *
   * @defaultValue 'medium'
   */
  size?: TshirtSize;
};

export type FormTextareaProps = TextareaProps &
  FormFieldProps &
  FieldLayoutProps & {
    /**
     * The value of the field when the initial values of the form do not define it
     *
     * @defaultValue ''
     */
    defaultValue?: string;
    /**
     * Replaces the component that renders the textarea. It receives the props of `Textarea`
     *
     * @defaultValue Textarea
     */
    FieldComponent?: React.FC<TextareaProps>;
  };
