import { FormFieldValueDisplayerProps } from 'onekijs-framework';
import React, { FC } from 'react';
import { TimeRangePicker } from '.';
import FieldLayout from '../field/FieldLayout';
import useFieldLayout from '../field/hooks/useFieldLayout';
import { formTimeDisplayerProps } from './FormTimePicker';
import { FormTimeRangePickerProps } from './typings';

export const FormTimeRangeValueDisplayer: React.FC<FormFieldValueDisplayerProps> = ({ value }) => {
  return <span className="o-time-picker-range-displayer-value">{value ?? ''}</span>;
};

/**
 * `<FormTimeRangePicker/>` is a TimeRangePicker component designed to be managed by a Form.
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
 * The value (a string formatted as `HH:mm:ss to HH:mm:ss`) is synchronized in both directions (it can be modified manually by the user or by the controller).
 *
 * @group Form
 * @category Components
 */
const FormTimeRangePicker: FC<FormTimeRangePickerProps> = React.memo((props) => {
  const [fieldLayoutProps, fieldComponentProps] = useFieldLayout<FormTimeRangePickerProps>(
    Object.assign(
      {},
      props,
      formTimeDisplayerProps(
        Object.assign({}, props, { ValueDisplayer: props.ValueDisplayer ?? FormTimeRangeValueDisplayer }),
      ),
    ),
  );

  return (
    <FieldLayout {...fieldLayoutProps} required={props.required}>
      <TimeRangePicker {...fieldComponentProps} />
    </FieldLayout>
  );
});

FormTimeRangePicker.displayName = 'FormTimeRangePicker';
export default FormTimeRangePicker;
