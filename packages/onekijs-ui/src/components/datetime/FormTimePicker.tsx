import { FormDisplayerProps, FormFieldValueDisplayerProps, useForm } from 'onekijs-framework';
import React, { FC } from 'react';
import { TimePicker } from '.';
import { titlelize } from '../../utils/misc';
import FieldDisplayer from '../field/FieldDisplayer';
import FieldLayout from '../field/FieldLayout';
import useFieldLayout from '../field/hooks/useFieldLayout';
import { FormTimePickerProps, FormTimeRangePickerProps } from './typings';

export const FormTimeValueDisplayer: React.FC<FormFieldValueDisplayerProps> = ({ value }) => {
  return <span className="o-time-picker-displayer-value">{value ?? ''}</span>;
};

export const formTimeDisplayerProps = (props: FormTimePickerProps | FormTimeRangePickerProps) => ({
  defaultValue: props.defaultValue === undefined ? null : props.defaultValue,
  isUndefined:
    props.isUndefined === undefined ? (value: any) => value === undefined || value === null : props.isUndefined,
  Displayer:
    props.Displayer === undefined
      ? (displayerProps: FormDisplayerProps) => {
          const form = useForm();
          const value = form.getValue(displayerProps.name) ?? null;
          const ValueDisplayer = props.ValueDisplayer ?? FormTimeValueDisplayer;
          return (
            <FieldDisplayer
              label={displayerProps.label ?? titlelize(displayerProps.name)}
              help={props.help}
              first={displayerProps.first}
              last={displayerProps.last}
              value={<ValueDisplayer value={value} />}
              format={displayerProps.format}
            />
          );
        }
      : props.Displayer,
});

/**
 * `<FormTimePicker/>` is a TimePicker component designed to be managed by a Form.
 * It must therefore be a nested component of a Form
 *
 * Some properties are handled entirely by a form controller.
 *   * value
 *   * onChange
 *   * onFocus
 *   * onBlur
 *   * validations
 *   * visibility
 *   * disabled
 * The value is synchronized in both directions (it can be modified manually by the user or by the controller).
 *
 * @group Form
 * @category Components
 */
const FormTimePicker: FC<FormTimePickerProps> = React.memo((props) => {
  const [fieldLayoutProps, fieldComponentProps] = useFieldLayout<FormTimePickerProps>(
    Object.assign({}, props, formTimeDisplayerProps(props)),
  );

  return (
    <FieldLayout {...fieldLayoutProps} required={props.required}>
      <TimePicker {...fieldComponentProps} />
    </FieldLayout>
  );
});

FormTimePicker.displayName = 'FormTimePicker';
export default FormTimePicker;
