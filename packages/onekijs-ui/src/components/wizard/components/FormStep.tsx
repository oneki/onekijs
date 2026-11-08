import {
  DefaultDisplayer,
  FCC,
  FormContext,
  FormDisplayerProps,
  useFieldContainer,
  useFormDecorator,
  useForm,
  useFormMetadata,
} from 'onekijs-framework';
import React, { useEffect, useRef } from 'react';
import AccordionPanel from '../../accordion/components/AccordionPanel';
import useWizardService from '../hooks/useWizardService';
import { FormStepProps } from '../typings';
import Step from './Step';

const FormStep: FCC<FormStepProps> = ({ name, disabled = false, visible = true, ...stepProps }) => {
  const decorator = useFormDecorator(name, {
    Displayer: (displayerProps: FormDisplayerProps) => {
      const total = Object.values(displayerProps.children ?? {}).length;
      return (
        <AccordionPanel
          title={stepProps.title}
          initialActive={displayerProps.index === 0}
          initialExpand={displayerProps.index === 0}
        >
          {Object.values(displayerProps.children ?? {}).map((field, index) => {
            const Displayer = field.Displayer ?? DefaultDisplayer;
            return (
              <Displayer
                {...field}
                index={index}
                key={`field-${index}`}
                first={index === 0}
                last={index === total - 1}
                format={displayerProps.format}
              />
            );
          })}
        </AccordionPanel>
      );
    },
    // the initial state of the step, then form.show(name), form.disable(name), ...
    visible,
    disabled,
  });
  const metadata = useFormMetadata(decorator.name);
  const service = useWizardService();

  const fieldContainer = useFieldContainer({
    container: name,
    onValidationChange: (touchedValidation, allValidation) => {
      service.onValidationChange(name, touchedValidation, allValidation);
    },
  });

  const { touchAllFields, hide, show, disable, enable } = fieldContainer;

  const initializedRef = useRef(false);

  // the props follow the metadata of the step in the form when they change
  const form = useForm();
  const propsRef = useRef({ visible, disabled });
  useEffect(() => {
    if (propsRef.current.visible !== visible) {
      form.show(name, visible);
    }
    if (propsRef.current.disabled !== disabled) {
      form.disable(name, disabled);
    }
    propsRef.current = { visible, disabled };
  }, [form, name, visible, disabled]);

  useEffect(() => {
    // the props until the form has set the metadata of the step
    const _visible = metadata.visible ?? propsRef.current.visible;
    const _disabled = metadata.disabled ?? propsRef.current.disabled;
    if (!_visible) {
      if (_disabled) {
        service.disable(name);
        disable();
      } else {
        service.enable(name);
        if (initializedRef.current === true) {
          // we only use the enable method if this is a change and not a initialization
          enable();
        }
      }
      service.hide(name);
      hide();
    } else {
      service.show(name);
      if (initializedRef.current === true) {
        // we only use the show method if this is a change and not a initialization
        show();
      }
      if (_disabled) {
        service.disable(name);
        disable();
      } else {
        service.enable(name);
        if (initializedRef.current === true) {
          // we only use the enable method if this is a change and not a initialization
          enable();
        }
      }
    }
    initializedRef.current = true;
  }, [name, metadata.visible, metadata.disabled]);

  // useEffect(() => {
  //   if (!visible) {
  //     if (disabled) {
  //       disable();
  //     } else {
  //       enable();
  //     }
  //     hide();
  //   } else {
  //     show();
  //     if (disabled) {
  //       disable();
  //     } else {
  //       enable();
  //     }
  //   }
  // }, [visible, disabled, hide, show, disable, enable]);

  return (
    <FormContext.Provider value={fieldContainer.context}>
      <Step {...stepProps} uid={name} visible={visible} disabled={disabled} onTouch={touchAllFields} />
    </FormContext.Provider>
  );
};

export default FormStep;
