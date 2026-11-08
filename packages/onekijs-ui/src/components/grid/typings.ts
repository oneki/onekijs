import { Property } from 'csstype';
import { TLength } from '../../styles/typings';

export type RowProps = Omit<React.InputHTMLAttributes<HTMLDivElement>, 'width'> & {
  /**
   * The vertical alignment of the columns of the row (CSS `align-items`)
   *
   * @defaultValue 'stretch'
   */
  alignItems?: Property.AlignItems;
  /**
   * The space between the columns, horizontally and vertically (`'16px'`, `'1rem'`, ...)
   *
   * @defaultValue '0px'
   */
  gap?: Property.Width<TLength>;
  /**
   * The horizontal space between the columns. Overrides `gap`
   */
  gapX?: Property.Width<TLength>;
  /**
   * The vertical space between the lines of columns. Overrides `gap`
   */
  gapY?: Property.Height<TLength>;
  /**
   * The width of the row
   *
   * @defaultValue '100%'
   */
  width?: Property.Width<TLength>;
  /**
   * The width of the row when the window is at least as wide as the `xs` breakpoint of the theme (576px)
   */
  xs?: Property.Width<TLength>;
  /**
   * The width of the row when the window is at least as wide as the `sm` breakpoint of the theme (768px)
   */
  sm?: Property.Width<TLength>;
  /**
   * The width of the row when the window is at least as wide as the `md` breakpoint of the theme (992px)
   */
  md?: Property.Width<TLength>;
  /**
   * The width of the row when the window is at least as wide as the `lg` breakpoint of the theme (1200px)
   */
  lg?: Property.Width<TLength>;
  /**
   * The width of the row when the window is at least as wide as the `xl` breakpoint of the theme (1850px)
   */
  xl?: Property.Width<TLength>;
  /**
   * Displays the columns from right to left (`flex-direction: row-reverse`)
   *
   * @defaultValue false
   */
  reverse?: boolean;
  /**
   * The left margin of the row. Overrides `marginX` and `margin`
   */
  marginLeft?: Property.Margin<TLength>;
  /**
   * The right margin of the row. Overrides `marginX` and `margin`
   */
  marginRight?: Property.Margin<TLength>;
  /**
   * The left and right margins of the row. Overrides `margin`
   */
  marginX?: Property.Margin<TLength>;
  /**
   * The top margin of the row. Overrides `marginY` and `margin`
   */
  marginTop?: Property.Margin<TLength>;
  /**
   * The bottom margin of the row. Overrides `marginY` and `margin`
   */
  marginBottom?: Property.Margin<TLength>;
  /**
   * The top and bottom margins of the row. Overrides `margin`
   */
  marginY?: Property.Margin<TLength>;
  /**
   * The four margins of the row (a single length)
   *
   * @defaultValue '0px'
   */
  margin?: Property.Margin<TLength>;
};

export type ColProps = Omit<React.InputHTMLAttributes<HTMLDivElement>, 'size'> & {
  /**
   * The number of columns (out of 12) taken by the column on all screens, unless a breakpoint prop (`xs`, `sm`,
   * `md`, `lg`, `xl`) says otherwise
   */
  size: GridSize;
  /**
   * The number of columns taken when the window is at least 576px wide (the `xs` breakpoint of the theme)
   */
  xs?: GridSize;
  /**
   * The number of columns taken when the window is at least 768px wide (the `sm` breakpoint of the theme)
   */
  sm?: GridSize;
  /**
   * The number of columns taken when the window is at least 992px wide (the `md` breakpoint of the theme)
   */
  md?: GridSize;
  /**
   * The number of columns taken when the window is at least 1200px wide (the `lg` breakpoint of the theme)
   */
  lg?: GridSize;
  /**
   * The number of columns taken when the window is at least 1850px wide (the `xl` breakpoint of the theme)
   */
  xl?: GridSize;
  /**
   * The number of columns (out of 12) left empty before the column
   */
  offset?: GridSize;
};

export type GridSize = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
