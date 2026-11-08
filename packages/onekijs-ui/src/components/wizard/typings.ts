import { AnyFunction, FCC } from 'onekijs-framework';
import React, { ReactNode } from 'react';
import { GridSize } from '../grid/typings';
import { ModalProps } from '../modal/typings';
import { TabProps, TabsProps, TabsState, TabState, TabTitleProps } from '../tab/typings';
import { WizardService } from './WizardService';

export type ControlledWizardProps = WizardProps & {
  controller: WizardService;
};

export type StepProps = TabProps & {
  /**
   * Flags the step as optional in its state (`StepState.optional`). The default components of the wizard do not
   * change their display for an optional step
   *
   * @defaultValue false
   */
  optional?: boolean;
  /**
   * Displays the title of the step above its content
   *
   * @defaultValue true
   */
  showTitle?: boolean;
  /**
   * A help message displayed in an info `Alert` above the content of the step
   */
  help?: ReactNode;
  /**
   * Called when the step is marked as touched (the user left it or clicked on Next). `FormStep` uses it to touch
   * all its fields
   */
  onTouch?: () => void;
};

export type FormStepProps = StepProps & {
  /**
   * The name of the step in the form: the identifier of the step, and the name used to hide or disable it
   * (`form.hide(name)`, `form.disable(name)`, ...)
   */
  name: string;
};

export type StepState = TabState & {
  optional: boolean;
};

export type StepTitleProps<M extends StepState = StepState> = TabTitleProps<M> & {
  index: number;
  TitleContentComponent?: React.FC<StepTitleProps>;
};

export type WizardOptions<M extends StepState = StepState> = Pick<
  WizardProps<M>,
  'animate' | 'forwardOnly' | 'onCancel' | 'onDone' | 'onNext' | 'onPrevious'
>;

export type UseWizardController = (options?: WizardOptions) => WizardService;

export type WizardModalProps<M extends StepState = StepState> = ModalProps & WizardProps<M>;

export type WizardProps<M extends StepState = StepState> = Omit<
  TabsProps,
  'controller' | 'Component' | 'TitleComponent'
> & {
  /**
   * The label of the Cancel button (displayed only with `onCancel`)
   *
   * @defaultValue 'Cancel'
   */
  cancelLabel?: ReactNode;
  /**
   * A controller created by `useWizardController`, to drive the wizard from outside
   */
  controller?: WizardService;
  /**
   * Replaces the component that renders the wizard (the panel of the steps, the content and the buttons)
   */
  Component?: FCC<Omit<WizardProps, 'Component'>>;
  /**
   * The label of the button of the last step, that calls `onDone`
   *
   * @defaultValue 'Submit'
   */
  doneLabel?: ReactNode;
  /**
   * The label of the button that opens the summary step (with `hasSummaryStep`)
   *
   * @defaultValue 'Review and Submit'
   */
  reviewLabel?: ReactNode;
  /**
   * The user goes through the steps in order and can only open a step already visited. With `false`, every step can
   * be opened from the panel and the Submit button is always displayed
   *
   * @defaultValue true
   */
  forwardOnly?: boolean;
  /**
   * Uses the style of a wizard in a modal. Set by `WizardModal`
   *
   * @defaultValue false
   */
  inModal?: boolean;
  /**
   * The label of the Next button
   *
   * @defaultValue 'Next'
   */
  nextLabel?: ReactNode;
  /**
   * The label of the Previous button
   *
   * @defaultValue 'Previous'
   */
  previousLabel?: string;
  /**
   * The width of the panel of the steps, in columns of a grid of 12
   *
   * @defaultValue 3
   */
  stepSize?: GridSize;
  /**
   * Called when the user clicks on Cancel. The Cancel button is displayed only when this prop is set
   */
  onCancel?: AnyFunction;
  /**
   * Called when the user clicks on the Submit button of the wizard. Usually `form.submit`. The wizard is submitting
   * (its button is disabled) until the promise returned is settled
   */
  onDone?: AnyFunction;
  /**
   * Called when the user clicks on Next. Returns `false` to stay on the current step
   */
  onNext?: (currentStep: M, nextStep: M) => boolean;
  /**
   * Called when the user clicks on Previous. Returns `false` to stay on the current step
   */
  onPrevious?: (currentStep: M, previousStep: M) => boolean;
  /**
   * A title displayed at the top of the panel of the steps
   */
  title?: ReactNode;
  /**
   * Replaces the title of a step in the panel, including its click handler
   *
   * @defaultValue StepTitle
   */
  TitleComponent?: React.FC<StepTitleProps>;
  /**
   * Replaces the content of the title of a step in the panel (by default: its number and its title)
   */
  TitleContentComponent?: React.FC<StepTitleProps>;
  /**
   * The last step is a summary. With `forwardOnly={false}`, the Submit button of the other steps becomes a Review
   * and Submit button that opens it
   *
   * @defaultValue false
   */
  hasSummaryStep?: boolean;
};

export type WizardState<M extends StepState = StepState> = TabsState<M> &
  Pick<WizardProps<M>, 'onCancel' | 'onDone' | 'onNext' | 'onPrevious'> & {
    forwardOnly?: boolean;
    submitting?: boolean;
  };
