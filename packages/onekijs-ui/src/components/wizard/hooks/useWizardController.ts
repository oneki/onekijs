import { useService } from 'onekijs-framework';
import { useEffect } from 'react';
import { UseWizardController, WizardState } from '../typings';
import { WizardService } from '../WizardService';

const useWizardController: UseWizardController = (options = {}) => {
  const { animate = 300, forwardOnly = true, onCancel, onDone, onNext, onPrevious } = options;
  const [, service] = useService<WizardState, WizardService>(WizardService, {
    members: [],
    membersIndex: {},
    animate,
    forwardOnly,
    onCancel,
    onDone,
    onNext,
    onPrevious,
  } as WizardState);

  // the callbacks of the last render: they can use the current state of the component
  service.options = { onCancel, onDone, onNext, onPrevious };

  useEffect(() => {
    service.setOptions(animate, forwardOnly);
  }, [service, animate, forwardOnly]);

  return service;
};

export default useWizardController;
