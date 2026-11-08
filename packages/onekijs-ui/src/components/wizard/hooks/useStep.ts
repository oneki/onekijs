import { useEffect, useRef } from 'react';
import { StepState } from '../typings';
import useWizardService from './useWizardService';
import { useWizardState } from './useWizardState';

const useStep = (props: StepState & { uid: string }): StepState | undefined => {
  const service = useWizardService();
  const state = useWizardState();
  const step = state.members[state.membersIndex[props.uid]];
  useEffect(() => {
    if (step === undefined) {
      service.initMember(Object.assign({ uid: props.uid }, props));
    }
  }, [props, service, step]);

  // visible and disabled are the initial state of the step, then follow the props when they change
  const { uid, visible, disabled } = props;
  const propsRef = useRef({ visible, disabled });
  useEffect(() => {
    if (propsRef.current.visible !== visible) {
      visible ? service.show(uid) : service.hide(uid);
    }
    if (propsRef.current.disabled !== disabled) {
      disabled ? service.disable(uid) : service.enable(uid);
    }
    propsRef.current = { visible, disabled };
  }, [service, uid, visible, disabled]);

  return step;
};

export default useStep;
