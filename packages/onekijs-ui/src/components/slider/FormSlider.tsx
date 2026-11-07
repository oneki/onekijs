import { FormDisplayerProps, FormFieldValueDisplayerProps, isNull, useForm } from 'onekijs-framework';
import React, { FC } from 'react';
import Slider from '.';
import { titlelize } from '../../utils/misc';
import FieldDisplayer from '../field/FieldDisplayer';
import FieldLayout from '../field/FieldLayout';
import useFieldLayout from '../field/hooks/useFieldLayout';
import { FormSliderProps, SliderProps } from './typings';

const FormSliderValueDisplayer: React.FC<FormFieldValueDisplayerProps> = ({ value }) => {
  return <span className="o-slider-displayer-value">{value ?? ''}</span>;
};

/**
 * `<FormSlider/>` is a Slider component designed to be managed by a Form.
 * It must therefore be a nested component of a Form
 *
 * The following properties are handled by the form controller:
 *   * value
 *   * onChange
 *   * onFocus
 *   * onBlur
 *   * validations
 *   * visibility
 *   * disabled
 * The value is a number and is synchronized in both directions.
 *
 * @group Form
 * @category Components
 */
const FormSlider: FC<FormSliderProps> = React.memo((props) => {
  const [fieldLayoutProps, fieldComponentProps] = useFieldLayout<SliderProps>(
    Object.assign({}, props, {
      defaultValue: props.defaultValue === undefined ? props.min ?? 0 : props.defaultValue,
      isUndefined:
        props.isUndefined === undefined ? (value: any) => value === undefined || value === null : props.isUndefined,
      Displayer:
        props.Displayer === undefined
          ? (displayerProps: FormDisplayerProps) => {
              const form = useForm();
              const value = form.getValue(displayerProps.name) ?? '';
              const ValueDisplayer = props.ValueDisplayer ?? FormSliderValueDisplayer;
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
    }),
  );
  const Component = props.FieldComponent || Slider;

  return (
    <FieldLayout {...fieldLayoutProps} required={props.required}>
      <Component
        {...fieldComponentProps}
        // min and max are also validators (extracted by useFieldLayout): they are the range of the slider too
        min={props.min}
        max={props.max}
        value={isNull(fieldComponentProps.value) ? undefined : Number(fieldComponentProps.value)}
      />
    </FieldLayout>
  );
});

FormSlider.displayName = 'FormSlider';
export default FormSlider;
