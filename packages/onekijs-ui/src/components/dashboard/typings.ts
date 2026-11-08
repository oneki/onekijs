import React, { ReactNode } from 'react';
import { ColorPropertyTheme, StylableProps } from '../../styles/typings';
import { DashboardService } from './DashboardService';


export type DashboardArea = DashboardHorizontalArea | DashboardVerticalArea | 'body' | 'none';

export type DashboardBodyComponentProps = {
  className?: string;
  footer?: DashboardHorizontalPanel;
  header?: DashboardHorizontalPanel;
  left?: DashboardVerticalPanel;
  right?: DashboardVerticalPanel;
  panel?: DashboardBodyPanel;
};

export type DashboardBodyPanel = {
  className?: string;
};

export type DashboardBodyPanelProps = {
  /**
   * A CSS class added to the body (`o-dashboard-body`)
   */
  className?: string;
};

export type DashboardContainer = {};

export type DashboardContainerProps = {
  areas?: DashboardArea[][];
  className?: string;
  footer?: DashboardHorizontalPanel;
  header?: DashboardHorizontalPanel;
  left?: DashboardVerticalPanel;
  right?: DashboardVerticalPanel;
  body?: DashboardBodyPanel;
  onInit: (ref: React.MutableRefObject<HTMLDivElement | null>) => void;
  onDestroy: () => void;
};

export type DashboardHorizontalArea = 'header' | 'footer';

export type DashboardHorizontalPanel = DashboardSidePanel &
  Required<DashboardHorizontalProps> & {
    area: DashboardHorizontalArea;
  };

export type DashboardHorizontalPanelComponentProps = React.InputHTMLAttributes<HTMLDivElement> &
  DashboardState &
  DashboardHorizontalPanelProps & {
    panel?: DashboardHorizontalPanel;
    area: DashboardHorizontalArea;
  };

type DashboardHorizontalProps = {
  /**
   * Internal: set by the dashboard when `height` is `auto`
   */
  autoHeight?: boolean;
  /**
   * The height of the panel when it is collapsed. With `0`, a collapsed panel slides out of the dashboard
   *
   * @defaultValue 0
   */
  collapseHeight?: string | 0;
  /**
   * The height of the panel (`'60px'`). `auto` uses the height of the content
   *
   * @defaultValue 'auto'
   */
  height?: string | 0;
  /**
   * The maximum height of the expanded panel (`'200px'`), also when it is resized
   */
  maxHeight?: string | 0;
  /**
   * The minimum height of the expanded panel (`'40px'`), also when it is resized
   */
  minHeight?: string | 0;
  /**
   * The initial collapsed state of the panel when the dashboard is less than 768px wide
   *
   * @defaultValue false
   */
  collapseSmall?: boolean;
  /**
   * The initial collapsed state of the panel when the dashboard is between 768px and 991px wide
   *
   * @defaultValue false
   */
  collapseMedium?: boolean;
  /**
   * Displays the panel over the body when the dashboard is less than 768px wide
   *
   * @defaultValue false
   */
  floatingSmall?: boolean;
};

export type DashboardHorizontalPanelProps = StylableProps &
  Omit<DashboardSidePanelProps, 'collapseSmall' | 'collapseMedium' | 'floatingSmall'> &
  DashboardHorizontalProps & {
  /**
   * Internal: set by `DashboardHeader` and `DashboardFooter`
   */
  area?: DashboardHorizontalArea;
};

export type DashboardProps = StylableProps & {
  /**
   * A CSS class added to the root element (`o-dashboard`)
   */
  className?: string;
  /**
   * The component that renders the root element of the dashboard and places the panels. Extend
   * `DashboardContainer` to change its style (for example its height, `100vh` by default)
   *
   * @defaultValue DashboardContainer
   */
  ContainerComponent?: React.FC<DashboardContainerProps>;
  /**
   * The component displayed over the body while a floating panel is expanded (a click on it collapses the floating
   * panels)
   *
   * @defaultValue DashboardOverlay
   */
  OverlayComponent?: React.FC<DashboardOverlayProps>;
  /**
   * The controller created by `useDashboardController`, to collapse, expand or float the panels from your code
   */
  controller?: DashboardService;
};

export type DashboardOverlayProps = React.InputHTMLAttributes<HTMLDivElement> & {
  /**
   * Indicates that a floating panel is expanded and the overlay must be visible
   */
  show: boolean;
};

export type DashboardSidePanel = Omit<Required<DashboardSidePanelProps>, 'collapse' | 'floating'> & {
  collapsing: boolean;
  content?: ReactNode;
  expanding: boolean,
};

export type DashboardSidePanelProps = {
  /**
   * The duration (in ms) of the collapse / expand animation, used by `controller.collapse()` to sequence the
   * animation (the CSS transition itself lasts 0.3s). `0` disables this sequencing
   *
   * @defaultValue 300
   */
  animation?: number;
  /**
   * The background color of the panel (a color of the theme or a CSS color). Overrides
   * `theme.dashboard.<area>.bgColor`
   */
  backgroundColor?: ColorPropertyTheme | string;
  /**
   * The initial collapsed state of the panel on every size of dashboard. Overridden by `collapseSmall`,
   * `collapseMedium` and `collapseLarge`
   */
  collapse?: boolean;
  /**
   * The initial collapsed state of the panel when the dashboard is less than 768px wide
   *
   * @defaultValue true
   */
  collapseSmall?: boolean;
  /**
   * The initial collapsed state of the panel when the dashboard is between 768px and 991px wide
   *
   * @defaultValue true
   */
  collapseMedium?: boolean;
  /**
   * The initial collapsed state of the panel when the dashboard is at least 992px wide
   *
   * @defaultValue false
   */
  collapseLarge?: boolean;
  /**
   * Displays the panel over the body instead of next to it, on every size of dashboard.
   * Overridden by `floatingSmall`, `floatingMedium` and `floatingLarge`
   */
  floating?: boolean;
  /**
   * Displays the panel over the body when the dashboard is less than 768px wide
   *
   * @defaultValue true
   */
  floatingSmall?: boolean;
  /**
   * Displays the panel over the body when the dashboard is between 768px and 991px wide
   *
   * @defaultValue false
   */
  floatingMedium?: boolean;
  /**
   * Displays the panel over the body when the dashboard is at least 992px wide
   *
   * @defaultValue false
   */
  floatingLarge?: boolean;
  /**
   * Adds a handle on the inner edge of the panel to resize it with the mouse
   *
   * @defaultValue false
   */
  resizable?: boolean;
  /**
   * The distance (in px) between the resize handle of a `resizable` panel and its inner edge
   *
   * @defaultValue 0
   */
  resizerGap?: number;
  /**
   * Internal: indicates that the panel is being resized
   */
  resizing?: boolean;
};

export type DashboardSize = 'small' | 'medium' | 'large';

export type DashboardState = {
  right?: DashboardVerticalPanel;
  left?: DashboardVerticalPanel;
  header?: DashboardHorizontalPanel;
  footer?: DashboardHorizontalPanel;
  body?: DashboardBodyPanel;
  container?: DashboardContainer;
  areas?: DashboardArea[][];
};

export type DashboardTogglerProps = {
  /**
   * The side panel collapsed or expanded by a click on the toggler
   */
  area: DashboardVerticalArea;
};

export type DashboardVerticalArea = 'left' | 'right';

export type DashboardVerticalPanel = DashboardSidePanel &
  Required<DashboardVerticalProps> & {
    area: DashboardVerticalArea;
  };

export type DashboardVerticalPanelComponentProps = StylableProps & React.InputHTMLAttributes<HTMLDivElement> &
  DashboardState &
  DashboardVerticalPanelProps & {
    panel?: DashboardVerticalPanel;
    area: DashboardVerticalArea;
  };

type DashboardVerticalProps = {
  /**
   * Internal: set by the dashboard when `width` is `auto`
   */
  autoWidth?: boolean;
  /**
   * The width of the panel when it is collapsed (`'56px'` for a rail of icons). With `0`, a collapsed panel slides
   * out of the dashboard
   *
   * @defaultValue 0
   */
  collapseWidth?: string | 0;
  /**
   * The maximum width of the expanded panel (`'400px'`), also when it is resized
   */
  maxWidth?: string | 0;
  /**
   * The minimum width of the expanded panel (`'150px'`), also when it is resized
   */
  minWidth?: string | 0;
  /**
   * The width of the panel (`'240px'`). `auto` uses the width of the content
   *
   * @defaultValue 'auto'
   */
  width?: string | 0;
};

export type DashboardVerticalPanelProps = DashboardSidePanelProps & DashboardVerticalProps & {
  /**
   * Internal: set by `DashboardLeft` and `DashboardRight`
   */
  area?: DashboardVerticalArea;
};
