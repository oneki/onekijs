import { AnonymousObject } from 'onekijs-framework';
import React, { ComponentType, PropsWithChildren, ReactNode } from 'react';
import { GridSize } from '../grid/typings';

export type PropertiesProps = {
  /**
   * The properties to display: an object whose keys are the names and whose values are the values (any React
   * node), or objects `{ name, value, help }`
   */
  properties: PropertiesList;
  /**
   * Replaces the component that renders a property
   */
  PropertyComponent?: React.FC<PropertyProps>;
  /**
   * Wraps the value of each property: an error boundary that catches the errors of a value
   */
  ErrorBoundaryComponent?: ComponentType<PropsWithChildren<PropertyProps>>;
  /**
   * Sorts the properties by key (alphabetical order). By default, the order of the keys of `properties`
   *
   * @defaultValue false
   */
  order?: boolean;
  className?: string;
  /**
   * The width of the names, in columns of a grid of 12. The values take the rest of the row
   *
   * @defaultValue 3
   */
  size?: GridSize;
  /**
   * The width of the names from the `sm` breakpoint of the theme
   */
  sm?: GridSize;
  /**
   * The width of the names from the `md` breakpoint of the theme
   */
  md?: GridSize;
  /**
   * The width of the names from the `lg` breakpoint of the theme
   */
  lg?: GridSize;
  /**
   * The width of the names from the `xl` breakpoint of the theme
   */
  xl?: GridSize;
};

export type PropertyProps = {
  /**
   * The value of the property: a text or any React node
   */
  value: ReactNode;
  /**
   * The name of the property
   */
  name: string;
  /**
   * A help text displayed in a tooltip next to the name
   */
  help?: ReactNode;
  /**
   * Wraps the value: an error boundary that catches the errors of the value
   */
  ErrorBoundaryComponent?: ComponentType<PropsWithChildren<PropertyProps>>;
};

export type PropertiesContext = {
  size?: GridSize;
  sm?: GridSize;
  md?: GridSize;
  lg?: GridSize;
  xl?: GridSize;
};

export type PropertiesList = AnonymousObject<ReactNode | Partial<PropertyProps>>;
