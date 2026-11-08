import { AnyFunction, reducer, saga, SagaEffect, service } from 'onekijs-framework';
import { TabsService } from '../tab/TabsService';
import { StepState, WizardOptions, WizardState } from './typings';

@service
export class WizardService<
  M extends StepState = StepState,
  S extends WizardState<M> = WizardState<M>,
> extends TabsService<M, S> {
  // the last callbacks given to useWizardController (they can read the current state of the component)
  public options: Pick<WizardOptions<M>, 'onCancel' | 'onDone' | 'onNext' | 'onPrevious'> = {};

  @reducer
  activateNext(): void {
    const nextStep = this.getNextStep();
    if (nextStep) {
      this.activate(nextStep.uid);
    }
  }

  @reducer
  activatePrevious(): void {
    const previousStep = this.getPreviousStep();
    if (previousStep) {
      this.activate(previousStep.uid);
    }
  }

  getCurrentStep(): M | undefined {
    return this.state.members[this.getCurrentActiveIndex()];
  }

  getNextStep(): M | undefined {
    for (let i = this.getCurrentActiveIndex() + 1; i < this.state.members.length; i++) {
      const step = this.state.members[i];
      if (step && step.visible && !step.disabled) {
        return step;
      }
    }
    return undefined;
  }

  getLastStep(): M | undefined {
    return this.state.members.filter((m) => m.visible && !m.disabled).slice(-1)[0];
  }

  getPreviousStep(): M | undefined {
    for (let i = this.getCurrentActiveIndex() - 1; i >= 0; i--) {
      const step = this.state.members[i];
      if (step && step.visible && !step.disabled) {
        return step;
      }
    }
    return undefined;
  }

  isFirstStep(): boolean {
    if (this.state.active) {
      return this.state.members.filter((m) => m.visible)[0]?.uid === this.state.active;
    }
    return false;
  }

  isLastStep(): boolean {
    if (this.state.active) {
      return this.state.members.filter((m) => m.visible && !m.disabled).slice(-1)[0]?.uid === this.state.active;
    }
    return false;
  }

  isCurrentStepInError(): boolean {
    if (this.state.active) {
      const currentStep = this.getMember(this.state.active);
      return currentStep?.error !== undefined;
    }
    return false;
  }

  isCurrentStepInVisibleError(): boolean {
    if (this.state.active) {
      const currentStep = this.getMember(this.state.active);
      return currentStep?.touchingError !== undefined;
    }
    return false;
  }

  /**
   * Calls onDone (the one given, or the one of the options), the wizard is submitting until it is settled
   */
  @saga(SagaEffect.Leading)
  // eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
  *done(onDone?: AnyFunction) {
    const callback = onDone ?? this.options.onDone ?? this.state.onDone;
    yield this.setSubmitting(true);
    try {
      if (callback) {
        yield callback();
      }
    } finally {
      yield this.setSubmitting(false);
    }
  }

  @reducer
  next(): void {
    if (this.isCurrentStepInError()) {
      const currentStep = this.getCurrentStep();
      if (currentStep) {
        this.touched(currentStep.uid);
      }
    } else {
      let result = true;
      const onNext = this.options.onNext ?? this.state.onNext;
      if (onNext) {
        result = onNext(this.getCurrentStep() as M, this.getNextStep() as M);
      }
      if (result) {
        this.activateNext();
      }
    }
  }

  @reducer
  previous(): void {
    let result = true;
    const onPrevious = this.options.onPrevious ?? this.state.onPrevious;
    if (onPrevious) {
      result = onPrevious(this.getCurrentStep() as M, this.getPreviousStep() as M);
    }
    if (result) {
      this.activatePrevious();
    }
  }

  @reducer
  setOptions(animate: number, forwardOnly: boolean): void {
    this.state.animate = animate;
    if (this.state.forwardOnly !== forwardOnly) {
      this.state.forwardOnly = forwardOnly;
      if (!forwardOnly) {
        // as at the creation of a step: every step can be opened
        this.state.members.forEach((m) => {
          if (!m.active) {
            m.touched = true;
          }
          m.touching = true;
        });
      }
    }
  }

  @reducer
  setSubmitting(submitting: boolean): void {
    this.state.submitting = submitting;
  }
}
