import { AnonymousObject, FCC } from 'onekijs-framework';
import { ReactNode } from 'react';
import { TabsService } from './TabsService';

export type TabProps = {
  /**
   * Makes this tab the active one when the tabs are displayed. Without it, the first visible and enabled tab is active. Read once: use
   * the controller to activate a tab afterwards
   *
   * @defaultValue false
   */
  active?: boolean;
  /**
   * The title of the tab, displayed in the list of titles
   */
  title: string;
  /**
   * Displays the title of the tab. Changed afterwards by `controller.hide()` / `controller.show()`. An invisible tab
   * is never activated when the tabs are displayed
   *
   * @defaultValue true
   */
  visible?: boolean;
  /**
   * Displays a close button after the title. A click on it hides the tab (`controller.close(uid)`): the next tab is
   * activated if it was the active one
   *
   * @defaultValue false
   */
  closable?: boolean;
  /**
   * Prevents the user from activating the tab with a click on its title. The title is grayed out
   *
   * @defaultValue false
   */
  disabled?: boolean;
  /**
   * An icon displayed before the title
   */
  icon?: ReactNode;
  /**
   * The identifier of the tab, used by the controller (`controller.activate(uid)`, ...). Must be unique. Defaults
   * to the title
   */
  uid?: string;
  /**
   * A CSS class added to the content of the tab (`o-tab-content`)
   */
  className?: string;
};

export type TabTitleProps<M extends TabState = TabState> = {
  /**
   * The state of the tab: `uid`, `title`, `icon`, `active`, `disabled`, `visible`, `closable`, ...
   */
  member: M;
  /**
   * Activates the tab (does nothing if it is disabled). Call it on a click
   */
  onActivate: (member: M) => void;
};

export type TabState = {
  active: boolean;
  closable: boolean;
  disabled: boolean;
  error?: string;
  icon?: ReactNode;
  loading: boolean;
  success?: boolean;
  title: string;
  touching: boolean;
  touched: boolean;
  touchingError?: string;
  touchingWarning?: string;
  uid: string;
  visible: boolean;
  warning?: string;
};

export type TabsProps = {
  /**
   * The component that renders the titles and the content of the tabs
   *
   * @defaultValue TabsContainer
   */
  Component?: FCC<Omit<TabsProps, 'Component'>>;
  /**
   * The component that renders the title of a tab
   *
   * @defaultValue TabTitle
   */
  TitleComponent?: React.FC<TabTitleProps>;
  /**
   * A CSS class added to the root element (`o-tabs`)
   */
  className?: string;
  /**
   * The duration (in ms) of the fade-in of the content of a tab when it is activated. Ignored when a `controller` is
   * given: pass it to `useTabsController({ animate })`
   *
   * @defaultValue 300
   */
  animate?: number;
  /**
   * The controller created by `useTabsController`, to activate, disable, hide or rename the tabs from your code
   */
  controller?: TabsService;
  /**
   * Displays a `+` button after the titles, which calls this function. Add a `Tab` in it
   */
  onAdd?: () => void;
  /**
   * `horizontal`: the titles are above the content. `vertical`: the titles are on the left of the content
   *
   * @defaultValue 'horizontal'
   */
  layout?: 'horizontal' | 'vertical';
  /**
   * Called when the user clicks on the title of an enabled tab. When defined, it replaces the default behaviour: the
   * tab is not activated, call `controller.activate(tab.uid)` yourself
   */
  onActivate?: (tab: TabState) => void;
};

export type ControlledTabsProps = TabsProps & {
  controller: TabsService;
};

export type TabsState<M extends TabState = TabState> = {
  members: M[];
  membersIndex: AnonymousObject<number>;
  animate: number;
  active?: string;
};

export type UseTabsController = (options?: { animate?: number }) => TabsService;
