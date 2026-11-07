import React from 'react';
import FieldLayout from '../field/FieldLayout';
import useFieldLayout from '../field/hooks/useFieldLayout';
import { formSelectDisplayer } from './FormSelect';
import TreeSelect from './TreeSelect';
import { FormTreeSelectProps, TreeSelectItem, TreeSelectProps } from './typings';

/**
 * `<FormTreeSelect/>` is a TreeSelect component designed to be managed by a Form.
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
const FormTreeSelect = <T extends any = any, I extends TreeSelectItem<T> = TreeSelectItem<T>>(
  props: FormTreeSelectProps<T, I>,
) => {
  const service = props.controller ? props.controller.asService() : undefined;
  const defaultValue = props.defaultValue === undefined ? (props.multiple ? [] : null) : props.defaultValue;
  const [fieldLayoutProps, fieldComponentProps] = useFieldLayout<TreeSelectProps<T, I>>(
    Object.assign({}, props, {
      defaultValue,
      Displayer: formSelectDisplayer(props, service),
    }),
  );
  const Component = props.FieldComponent || TreeSelect;

  return (
    <FieldLayout {...fieldLayoutProps} required={props.required}>
      <Component {...fieldComponentProps} required={props.required} defaultValue={defaultValue} />
    </FieldLayout>
  );
};

FormTreeSelect.displayName = 'FormTreeSelect';
export default React.memo(FormTreeSelect) as typeof FormTreeSelect;
