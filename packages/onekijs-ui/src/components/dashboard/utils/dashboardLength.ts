import { isTrue, ucfirst } from 'onekijs-framework';
import { DashboardHorizontalPanel, DashboardSize, DashboardVerticalPanel } from '../typings';

export const getCollapseKey = (size: DashboardSize): 'collapseSmall' | 'collapseMedium' | 'collapseLarge' => {
  return `collapse${ucfirst(size)}` as 'collapseSmall' | 'collapseMedium' | 'collapseLarge';
};

export const getFloatingKey = (size: DashboardSize): 'floatingSmall' | 'floatingMedium' | 'floatingLarge' => {
  return `floating${ucfirst(size)}` as 'floatingSmall' | 'floatingMedium' | 'floatingLarge';
};

// full ignore collapse and float key => ask for the full width / height of the panel not collapsed and not floated
export const getDashboardPanelSize = (
  type: 'width' | 'height',
  size: DashboardSize,
  panel: DashboardHorizontalPanel | DashboardVerticalPanel | undefined,
  full = false,
): string | 0 => {
  if (!panel) return 0;

  let isCollapsed = isTrue(panel[getCollapseKey(size)]);

  const collapseSize =
    type === 'width'
      ? (panel as DashboardVerticalPanel)?.collapseWidth
      : (panel as DashboardHorizontalPanel)?.collapseHeight;

  if (isTrue(panel[getFloatingKey(size)]) || parseInt(`${collapseSize}`) === 0) {
    // the panel keeps its size: it slides out of the dashboard (translate) and its container is collapsed. With a
    // size of 0, its content would overflow on the body
    isCollapsed = false;
  }

  if (isCollapsed && !full) {
    return type === 'width'
      ? (panel as DashboardVerticalPanel)?.collapseWidth
      : (panel as DashboardHorizontalPanel)?.collapseHeight;
  }

  return type === 'width' ? (panel as DashboardVerticalPanel).width : (panel as DashboardHorizontalPanel).height;
};

// full ignore collapse and float key => ask for the full width / height of the panel not collapsed and not floated
export const getDashboardPanelContainerSize = (
  type: 'width' | 'height',
  size: DashboardSize,
  panel: DashboardHorizontalPanel | DashboardVerticalPanel | undefined,
  full = false,
): string | 0 | null => {
  if (!panel || isTrue(panel[getFloatingKey(size)])) return null; // do not manage width/height at the container level

  const collapseSize =
    type === 'width'
      ? (panel as DashboardVerticalPanel)?.collapseWidth
      : (panel as DashboardHorizontalPanel)?.collapseHeight;

  if (parseInt(`${collapseSize}`) !== 0) return null; // do not manage width/height at the container level

  let isCollapsed = isTrue(panel[getCollapseKey(size)]);

  if (isCollapsed && !full) {
    return collapseSize;
  }

  return type === 'width' ? (panel as DashboardVerticalPanel).width : (panel as DashboardHorizontalPanel).height;
};

// the CSS of the min and max sizes of a panel (0 or 'none': no limit)
export const sizeLimits = (
  type: 'width' | 'height',
  min: string | number | undefined,
  max: string | number | undefined,
): string => {
  const isLimit = (value: string | number | undefined) => value !== undefined && value !== 'none' && `${value}` !== '0';
  return `min-${type}: ${isLimit(min) ? min : 0}; max-${type}: ${isLimit(max) ? max : 'none'};`;
};
