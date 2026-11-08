import {
  Collection,
  CollectionBy,
  CollectionProxy,
  FormDisplayerProps,
  FormFieldProps,
  FormService,
  Item,
  ItemAdaptee,
  Primitive,
  QueryFilterCriteriaOperator,
  QueryFilterOrCriteria,
  QuerySortBy,
  UseCollectionOptions,
  ValidationStatus,
} from 'onekijs-framework';
import React, { ComponentType, FC, PropsWithChildren, ReactNode } from 'react';
import { StylableProps, TshirtSize } from '../../styles/typings';
import { CheckboxProps } from '../checkbox/typings';
import { FieldLayoutProps } from '../field/typings';
import { InputProps } from '../input/typings';
import { ListItemProps, ListItems, ListNotFoundProps, ListState, UseListOptions } from '../list/typings';
import { FormSelectProps, SelectBroker, SelectItem, SelectProps } from '../select/typings';
import { TextareaProps } from '../textarea/typings';
import TableService from './TableService';

export type ArrayTableProps<T = any, I extends TableItem<T> = TableItem<T>> = TableConfig<T, I> & {
  /**
   * Builds the metadata of the item of a row from its data: `id`, `text`, `disabled`, ... By default, the `id` is
   * the `id` property of the row
   */
  adapter?: TableItemAdapter<T>;
  /**
   * The columns of the table. Ignored when a `controller` is given
   */
  columns?: TableColumn<T, I>[];
  /**
   * The rows: an array, the URL of an API that returns `{ data, total }`, or a function that returns the rows
   * (synchronously or as a promise). Ignored when a `controller` is given
   */
  dataSource?: string | T[] | (() => T[] | Promise<T[]>);
  /**
   * With a URL as `dataSource`: loads all the rows in one request, then sorts and filters them in the browser
   *
   * @defaultValue false
   */
  fetchOnce?: boolean;
  selected?: T[];
};

export type ControllerTableProps<
  T = any,
  I extends TableItem<T> = TableItem<T>,
  S extends TableState<T, I> = TableState<T, I>,
  C extends TableController<T, I, S> = TableController<T, I, S>,
> = TableConfig<T, I> & {
  /**
   * A controller created by `useTableController`: it holds the rows and the columns
   */
  controller: CollectionProxy<T, I, S, C>;
};

export type FormCellDisplayerProps = {
  Displayer: React.FC<FormDisplayerProps>;
  name: string;
  label?: string;
};

export type FormTableProps<
  T = any,
  I extends TableItem<T> = TableItem<T>,
  S extends TableState<T, I> = TableState<T, I>,
  C extends TableController<T, I, S> = TableController<T, I, S>,
> = ControllerTableProps<T, I, S, C> &
  FormFieldProps &
  FieldLayoutProps & {
    /**
     * The label of the button that adds a row
     *
     * @defaultValue 'add'
     */
    addLabel?: string;
    /**
     * Selection mode only (a controller with a `dataSource`): the value of the field is the list of the selected
     * rows (`object`) or of their ids (`id`). With `auto`, the format is `id` when the initial value is a list of
     * primitives, `object` otherwise
     *
     * @defaultValue 'auto'
     */
    format?: 'id' | 'object' | 'auto';
    defaultValue?: T[];
    /**
     * The cell displayed at the start of each row to remove it (edition mode)
     */
    DeleteRowComponent?: React.FC<TableBodyCellProps<T, I>>;
    /**
     * Replaces the table rendered inside the field layout
     */
    FieldComponent?: React.FC<FormTableProps<T, I, S, C>>;
    value?: T[];
    /**
     * Called when the user clicks on the add button, in place of the default behaviour (a new row is added to the
     * field). Receives the initial value of the new row
     */
    onAdd?: (initialValue: Partial<T> | undefined) => void;
    onBlur?: () => void;
    onChange?: (value: T[]) => void;
    onFocus?: () => void;
    /**
     * Called when the user removes a row, in place of the default behaviour (`form.remove(name, index)`)
     */
    onRemove?: (form: FormService, removedValue: T, index: number) => void;
    /**
     * The cell displayed at the start of each row to select it (selection mode)
     */
    SelectRowComponent?: React.FC<TableBodyCellProps<T, I>>;
    status?: ValidationStatus;
    size?: TshirtSize;
    /**
     * Displays the button that adds a row (edition mode)
     *
     * @defaultValue true
     */
    showAddButton?: boolean;
    ValueDisplayer?: React.FC<TableValueDisplayerProps<T>>;
  };

export type FormTableContext<T = any> = {
  tableName: string;
  format?: 'id' | 'object'; // selection mode: the value of the field is a list of rows or of ids
  onSelect: (item: TableItem<T>, selected: boolean) => void;
  onAdd: (initialValue: Partial<T> | undefined) => void;
  onRemove?: (form: FormService, removedValue: T, index: number) => void;
  addLabel: string;
  required?: boolean;
  maxLength?: number;
  minLength?: number;
  editable?: boolean; // if we add a element afterwards, it must be editable (if not, mark it as read only)
};

export type FormTableItemDisplayerProps<T = any> = {
  value: T;
  columns: TableColumn<T>[];
  first: boolean;
  last: boolean;
  className?: string;
  format: FormDisplayerProps['format'];
  name: string;
  index: number;
};

export type TableValueDisplayerProps<T = any> = {
  columns: TableColumn<T>[];
  value: T[];
  format: FormDisplayerProps['format'];
  name: string;
  className?: string;
};

export type TableBodyCellProps<T = any, I extends TableItem<T> = TableItem<T>> = {
  /**
   * The CSS class of the cell (the `className` of the column)
   */
  className?: string;
  /**
   * The index of the column
   */
  colIndex: number;
  /**
   * The column of the cell
   */
  column: TableColumn<T, I>;
  /**
   * The `id` of the item of the row
   */
  rowId?: string | number;
  /**
   * The index of the row
   */
  rowIndex: number;
  /**
   * The item of the row: its data (`item.data`) and its metadata (`id`, `selected`, `expanded`, ...)
   */
  item: I;
  /**
   * The data of the row (same as `item.data`)
   */
  data: T;
};

export type Cell<T = any, I extends TableItem<T> = TableItem<T>> = FC<TableBodyCellProps<T, I>>;

export type TableBodyProps<T = any, I extends TableItem<T> = TableItem<T>> = {
  className?: string;
  columns: TableColumn<T, I>[];
  items: (I | undefined)[];
  contentRef: React.RefObject<HTMLDivElement | null>;
  tableRef: React.RefObject<HTMLDivElement | null>;
};

export type TableBodyRowProps<T = any, I extends TableItem<T> = TableItem<T>> = Omit<
  ListItemProps<T, I>,
  'CellComponent'
> & {
  className?: string;
  CellComponent?: React.FC<Omit<TableBodyCellProps<T, I>, 'data'>>;
  columns: TableColumn<T, I>[];
  onExpand?: (item: I | undefined, index: number) => void;
  onExpanding?: (item: I | undefined, index: number) => void;
  onExpanded?: (item: I | undefined, index: number) => void;
  onCollapse?: (item: I | undefined, index: number) => void;
  onCollapsing?: (item: I | undefined, index: number) => void;
  onCollapsed?: (item: I | undefined, index: number) => void;
};

export type TableSerializerFormat = 'csv' | 'json';

export type TableConfig<T = any, I extends TableItem<T> = TableItem<T>> = {
  /**
   * Refreshes the rows every `autoRefresh` milliseconds: with a URL, the API is called again with the current
   * query (filters, sort, ...), without displaying the loading indicator
   */
  autoRefresh?: number;
  /**
   * A CSS class added to the body of the table
   */
  bodyClassName?: string;
  /**
   * Replaces the body of the table (the rows)
   */
  BodyComponent?: React.FC<TableBodyProps<T, I>>;
  className?: string;
  /**
   * The content displayed under a row when it is expanded. When set, the table adds a first column with a toggler
   * to expand or collapse each row
   */
  ExpandedComponent?: React.FC<TableExpandedProps<T, I>>;
  /**
   * Displays a filter under the title of each column. A column can override it with its own `filterable`
   *
   * @defaultValue true
   */
  filterable?: boolean;
  fit?: boolean;
  /**
   * Keeps the header visible while the rows scroll. Applies when the table has a `height`
   *
   * @defaultValue true
   */
  fixHeader?: boolean;
  /**
   * Polls the API every `follow` milliseconds for new rows (the next query starts at the current total) and
   * appends them, like `tail -f` on a log
   */
  follow?: number;
  /**
   * Displays a footer row (see the `FooterComponent` of a column)
   *
   * @defaultValue false
   */
  footer?: boolean;
  /**
   * A CSS class added to the footer
   */
  footerClassName?: string;
  /**
   * Replaces the footer of the table
   */
  FooterComponent?: React.FC<TableFooterProps<T, I>>;
  /**
   * The `id` of the column that takes the remaining width. The other columns keep their `width` / `minWidth`
   */
  grow?: string;
  /**
   * Displays the header (titles and filters)
   *
   * @defaultValue true
   */
  header?: boolean;
  /**
   * A CSS class added to the header
   */
  headerClassName?: string;
  /**
   * Replaces the header of the table
   */
  HeaderComponent?: React.FC<TableHeaderProps<T, I>>;
  /**
   * The maximal height of the table (`'400px'`, `400`). The rows scroll inside and only the visible rows are
   * rendered (virtual scrolling). Without a height, all the rows are rendered
   */
  height?: string | number;
  /**
   * Adds the class `o-table-body-row-hover` to the row under the mouse
   */
  highlightRow?: boolean;
  /**
   * Virtual scrolling: the number of rows loaded each time the user scrolls to rows that are not loaded yet
   *
   * @defaultValue 50
   */
  increment?: number;
  /**
   * Virtual scrolling: the estimated height of a row in pixels (the real height is measured once the row is
   * rendered)
   *
   * @defaultValue 37
   */
  itemHeight?: number | ((index: number) => number);
  /**
   * Displayed while the first rows are loading
   */
  LoadingComponent?: React.FC;
  /**
   * Displayed in place of a row that is loading
   */
  LoadingRowComponent?: React.FC;
  /**
   * Displayed when there is no row. `null` displays nothing
   */
  NotFoundComponent?: React.FC<TableNotFoundProps> | null;
  /**
   * Called with the item and the index of a row when the user clicks on it. Without it, a click selects the row
   * (and unselects the others) and a second click unselects it
   */
  onRowClick?: TableRowHandler<T, I>;
  /**
   * Called when the mouse enters a row (`mouseenter`). Without it, the row is marked as highlighted in the controller
   */
  onRowEnter?: TableRowHandler<T, I>;
  /**
   * Called when the mouse leaves a row (`mouseleave`). Without it, the row is no longer marked as highlighted
   */
  onRowLeave?: TableRowHandler<T, I>;
  /**
   * Called when the mouse moves onto a row or onto one of its elements (`mouseover`: called again for each cell)
   */
  onRowOver?: TableRowHandler<T, I>;
  /**
   * Called when the mouse moves out of a row or out of one of its elements (`mouseout`: called again for each cell)
   */
  onRowOut?: TableRowHandler<T, I>;
  /**
   * Virtual scrolling: a space in pixels after the last row
   */
  paddingEnd?: number;
  /**
   * Virtual scrolling: a space in pixels before the first row
   */
  paddingStart?: number;
  /**
   * Virtual scrolling: the element that scrolls, when it is not the table itself (e.g. the page)
   */
  parentRef?: React.MutableRefObject<HTMLDivElement | null>;
  /**
   * Virtual scrolling: the number of rows loaded by the first request
   *
   * @defaultValue 50
   */
  preload?: number;
  /**
   * A CSS class added to each row, or a function that returns the class of a row
   */
  rowClassName?: string | ((item: I | undefined, rowIndex: number, columns: TableColumn<T, I>[]) => string);
  /**
   * Replaces the component that renders a row
   */
  RowComponent?: React.FC<TableBodyRowProps<T, I>>;
  /**
   * Replaces the export of the rows (`controller.serialize(rows, format)`): receives the rows and the format (`csv` or
   * `json`) and returns the exported text. By default, the columns with a `serializer` are exported
   */
  serializer?: (data: T[], format: TableSerializerFormat) => string;
  /**
   * Sorts the rows when the user clicks on the title of a column. A column can override it with its own `sortable`
   *
   * @defaultValue true
   */
  sortable?: boolean;
  /**
   * Alternates the background color of the rows
   */
  stripRows?: boolean;
  /**
   * Keeps the table scrolled to the last row when new rows arrive (see `follow`), until the user scrolls up
   */
  tail?: boolean;
  /**
   * Replaces the bottom toolbar (and its `Left`, `Center` and `Right` slots)
   */
  ToolbarBottomComponent?: React.FC;
  /**
   * Replaces the top toolbar (and its `Left`, `Center` and `Right` slots)
   */
  ToolbarTopComponent?: React.FC;
  /**
   * Displayed in the center of the toolbar under the table
   */
  ToolbarBottomCenterComponent?: React.FC;
  /**
   * Displayed on the left of the toolbar under the table
   */
  ToolbarBottomLeftComponent?: React.FC;
  /**
   * Displayed on the right of the toolbar under the table
   */
  ToolbarBottomRightComponent?: React.FC;
  /**
   * Displayed in the center of the toolbar above the table
   */
  ToolbarTopCenterComponent?: React.FC;
  /**
   * Displayed on the left of the toolbar above the table
   */
  ToolbarTopLeftComponent?: React.FC;
  /**
   * Displayed on the right of the toolbar above the table
   */
  ToolbarTopRightComponent?: React.FC;
};

export type TableController<
  T = any,
  I extends TableItem<T> = TableItem<T>,
  S extends TableState<T, I> = TableState<T, I>,
> = Collection<T, I, S> & {
  addColumn(column: TableColumn<T, I>, position?: number): void;
  addSelected<B extends keyof CollectionBy<T, I>>(by: B, target: CollectionBy<T, I>[B] | CollectionBy<T, I>[B][]): I[];
  columns: TableColumn<T, I>[];
  config?: TableConfig<T, I>;
  initCell(
    rowIndex: number | 'header-title' | 'header-filter' | 'footer',
    colId: string,
    ref: React.RefObject<HTMLDivElement | null>,
  ): void;
  removeColumn(id: string): void;
  removeSelected<B extends keyof CollectionBy<T, I>>(
    by: B,
    target: CollectionBy<T, I>[B] | CollectionBy<T, I>[B][],
  ): I[];
  serialize: (data: T[], format: TableSerializerFormat) => string;
  setSelected<B extends keyof CollectionBy<T, I>>(by: B, target: CollectionBy<T, I>[B] | CollectionBy<T, I>[B][]): I[];
  startAutoRefresh: (interval: number) => void;
  stopAutoRefresh: () => void;
  toggle(item: I): void;
};

export type TableColumn<T, I extends TableItem<T> = TableItem<T>> = TableColumnSpec<T, I> & {
  computedWidth?: TableColumnComputedWidth;
};

export type TableCellDisplayerProps<T, I extends TableItem<T> = TableItem<T>> = {
  column: TableColumn<T, I>;
  rowIndex: number;
  colIndex: number;
  firstCol: boolean;
  lastCol: boolean;
  firstRow: boolean;
  lastRow: boolean;
  rowName: string;
  value: T;
  format: FormDisplayerProps['format'];
};

export type TableCellSerializer<T, I extends TableItem<T> = TableItem<T>> = (
  data: T,
  column: TableColumn<T, I>,
  format: TableSerializerFormat,
) => any;

export type TableColumnSpec<T, I extends TableItem<T> = TableItem<T>> = {
  /**
   * A CSS class added to the cells of the column, or a function that returns the class of a cell
   */
  className?: string | ((item: I, column: TableColumn<T, I>, rowIndex: number) => string);
  /**
   * The component that renders a cell. It receives the item of the row (`item`), its data (`data`), the column and
   * the indexes. By default, the cell displays the value of the property `id` of the row
   */
  CellComponent?: Cell<T, I>;
  /**
   * Renders the value of the cell when a form that contains the table (`FormTable`) is displayed as a summary
   */
  Displayer?: React.FC<TableCellDisplayerProps<T>>;
  /**
   * Wraps each cell: an error boundary that catches the errors of a cell
   */
  ErrorBoundaryComponent?: ComponentType<PropsWithChildren<TableBodyCellProps<T, I>>>;
  /**
   * A CSS class added to the footer cell of the column
   */
  footerClassName?: string | ((column: TableColumn<T, I>) => string);
  /**
   * The footer cell of the column (displayed when the table has `footer`)
   */
  FooterComponent?: React.FC<TableFooterCellProps<T, I>>;
  /**
   * Displays a filter under the title. Overrides the `filterable` of the table
   */
  filterable?: boolean;
  /**
   * The filter displayed under the title. By default, a text filter (contains, equals, starts with, ...)
   *
   * @defaultValue TableTextFilterComponent
   */
  FilterComponent?: React.FC<TableHeaderCellProps<T, I>>;
  /**
   * A CSS class added to the title of the column
   */
  headerClassName?: string | ((column: TableColumn<T, I>) => string);
  /**
   * A help text displayed in a tooltip next to the title
   */
  help?: ReactNode;
  /**
   * The property of the row displayed in the column. Accepts a path (`address.city`). It is also the field used to
   * sort and filter the column
   */
  id: string;
  /**
   * The maximal width of the column (`'300px'`)
   */
  maxWidth?: string;
  /**
   * The minimal width of the column (`'150px'`)
   */
  minWidth?: string;
  /**
   * Converts the value of a cell when the table is exported (`controller.serialize(data, 'csv' | 'json')`). Only
   * the columns with a serializer are exported. The column factories (`textColumn`, ...) set one by default
   */
  serializer?: TableCellSerializer<T, I>;
  /**
   * Sorts the rows when the user clicks on the title. Overrides the `sortable` of the table
   */
  sortable?: boolean;
  /**
   * The title of the column
   */
  title?: string;
  /**
   * Replaces the content of the title cell
   */
  TitleComponent?: React.FC<TableHeaderCellProps<T, I>>;
  /**
   * The share of the free width taken by the column: a column of weight 2 is twice as wide as a column of weight 1
   *
   * @defaultValue 1
   */
  weight?: number;
  /**
   * A fixed width (`'80px'`, `'20%'`)
   */
  width?: string;
};

export type TableColumnWidth = {
  auto?: boolean;
  grow?: boolean;
  force?: boolean;
  unit?: 'px' | '%';
  value?: number;
};

export type TableColumnComputedWidth = {
  width?: string;
  minWidth?: string;
};

export type TableExpandedProps<T = any, I extends TableItem<T> = TableItem<T>> = {
  /**
   * The item of the expanded row (its data is `item.data`)
   */
  item: I;
  /**
   * The `id` of the item of the row
   */
  rowId?: string | number;
  /**
   * The index of the row
   */
  rowIndex: number;
};

export type TableFilterOperator = {
  not: boolean;
  operator: QueryFilterCriteriaOperator;
  text: string;
};

export type TableFilterOperatorProps = StylableProps & {
  onChange: (operator: TableFilterOperator) => void;
  operators: TableFilterOperator[];
  selected: TableFilterOperator;
};

export type TableFooterCellProps<T = any, I extends TableItem<T> = TableItem<T>> = {
  className?: string;
  colIndex: number;
  column: TableColumn<T, I>;
};

export type TableFooterProps<T = any, I extends TableItem<T> = TableItem<T>> = {
  className?: string;
  columns: TableColumn<T, I>[];
};

export type TableHeaderCellProps<T = any, I extends TableItem<T> = TableItem<T>> = {
  className?: string;
  colIndex: number;
  column: TableColumn<T, I>;
  filter?: QueryFilterOrCriteria;
  filterable: boolean;
  sort?: QuerySortBy;
  sortable: boolean;
};

export type TableHeaderProps<T = any, I extends TableItem<T> = TableItem<T>> = {
  className?: string;
  columns: TableColumn<T, I>[];
};

export type TableItem<T = any> = Item<T> & {
  expanded?: boolean;
};

export type TableItemAdaptee = ItemAdaptee;

export type TableItemAdapter<T = any> = (data: T) => TableItemAdaptee;

export type TableRowHandler<T = any, I extends TableItem<T> = TableItem<T>> = (item: I, index: number) => void;

export type TableItems<T = any> = ListItems<T>;

export type TableNotFoundProps = ListNotFoundProps;

export type TableProps<
  T = any,
  I extends TableItem<T> = TableItem<T>,
  S extends TableState<T, I> = TableState<T, I>,
  C extends TableController<T, I, S> = TableController<T, I, S>,
> = TableConfig<T, I> & {
  /**
   * Builds the metadata of the item of a row from its data: `id`, `text`, `disabled`, ... By default, the `id` is
   * the `id` property of the row
   */
  adapter?: TableItemAdapter<T>;
  /**
   * A controller created by `useTableController`. It holds the rows and the columns: `dataSource`, `columns`,
   * `adapter`, `fetchOnce` and `selected` are then ignored
   */
  controller?: CollectionProxy<T, I, S, C>;
  /**
   * The columns of the table. Ignored when a `controller` is given
   */
  columns?: TableColumn<T, I>[];
  /**
   * The rows: an array, the URL of an API that returns `{ data, total }`, or a function that returns the rows
   * (synchronously or as a promise). Ignored when a `controller` is given
   */
  dataSource?: string | T[] | (() => T[] | Promise<T[]>);
  /**
   * With a URL as `dataSource`: loads all the rows in one request, then sorts and filters them in the browser
   *
   * @defaultValue false
   */
  fetchOnce?: boolean;
  /**
   * The rows selected at creation (their data, matched by id): their item has `selected: true`. The table does not
   * display the selection (see `rowClassName`). Ignored when a `controller` is given
   */
  selected?: T[];
};

export type TableSortProps<T = any, I extends TableItem<T> = TableItem<T>> = {
  column: TableColumn<T, I>;
  sort?: QuerySortBy;
};

export type TableState<T = any, I extends TableItem<T> = TableItem<T>> = ListState<T, I> & {
  adapter?: TableItemAdapter<T>;
  columns: TableColumn<T, I>[];
  dataSource?: T[] | string;
  selected?: string[];
};

export type TableColumnsState<T = any, I extends TableItem<T> = TableItem<T>> = {
  columns: TableColumn<T, I>[];
};

export type CheckboxColumn<T = any, I extends TableItem<T> = TableItem<T>> = TableColumn<T, I>;

export type InputColumn<T = any, I extends TableItem<T> = TableItem<T>> = TableColumn<T, I>;

export type SelectColumn<
  T = any,
  F = any,
  I extends TableItem<T> = TableItem<T>,
  FI extends SelectItem<F> = SelectItem<F>,
> = TableColumn<T, I> & {
  broker: SelectBroker<F, FI>;
};

export type TextareaColumn<T = any, I extends TableItem<T> = TableItem<T>> = TableColumn<T, I>;

export type EnumColumnOptions<T = any, I extends TableItem<T> = TableItem<T>> = Omit<TableColumnSpec<T, I>, 'id'> & {
  /**
   * The values proposed by the filter of the column (a multiple select): a list of values, or a list of
   * `[value, label]` pairs. With pairs, the export (`serialize`) uses the label
   */
  filterDataSource: [Primitive, string][] | string[];
};

export type LinkColumnOptions<T = any, I extends TableItem<T> = TableItem<T>> = Omit<
  TableColumnSpec<T, I>,
  'CellComponent' | 'id'
> & {
  /**
   * The URL of the link, or a function that receives the item of the row and returns the URL
   */
  href: string | ((item: I) => string);
};

export type CheckboxColumnOptions<T = any, I extends TableItem<T> = TableItem<T>> = Omit<
  TableColumnSpec<T, I>,
  'CellComponent' | 'id'
> &
  Omit<FormFieldProps, 'name'> &
  Omit<CheckboxProps, 'className' | 'onFocus' | 'onChange' | 'onBlur' | 'defaultValue'> & {
    /**
     * A factory that receives the options of the column and returns the cell component
     */
    CellComponent?: (options: CheckboxColumnOptions<T, I>) => React.FC<TableBodyCellProps<T, I>>;
    /**
     * The value of the checkbox in a new row
     */
    defaultValue?: boolean;
  };

export type InputColumnOptions<T = any, I extends TableItem<T> = TableItem<T>> = Omit<
  TableColumnSpec<T, I>,
  'CellComponent' | 'id'
> &
  Omit<FormFieldProps, 'name'> &
  Omit<InputProps, 'className' | 'onFocus' | 'onChange' | 'onBlur'> & {
    /**
     * A factory that receives the options of the column and returns the cell component
     */
    CellComponent?: (options: InputColumnOptions<T, I>) => React.FC<TableBodyCellProps<T, I>>;
  };

export type SelectColumnOptions<
  T = any,
  S = any,
  TI extends TableItem<T> = TableItem<T>,
  SI extends SelectItem<S> = SelectItem<S>,
> = Omit<TableColumnSpec<T, TI>, 'CellComponent' | 'id'> &
  Omit<SelectProps<S, SI>, 'className' | 'onFocus' | 'onChange' | 'onBlur' | 'items'> &
  Omit<FormFieldProps, 'name'> &
  UseCollectionOptions<S, SI> & {
    /**
     * A factory that receives the options of the column and the broker of its selects, and returns the cell
     * component
     */
    CellComponent?: SelectCell<T, S, TI, SI>;
  } & {
    /**
     * The select rendered in each cell
     *
     * @defaultValue FormSelect
     */
    Component?: React.FC<FormSelectProps<S, SI>>;
  };

export type TableColumnOptions<T = any, I extends TableItem<T> = TableItem<T>> = Omit<TableColumnSpec<T, I>, 'id'>;

export type TextareaColumnOptions<T = any, I extends TableItem<T> = TableItem<T>> = Omit<
  TableColumnSpec<T, I>,
  'CellComponent' | 'id'
> &
  Omit<FormFieldProps, 'name'> &
  Omit<TextareaProps, 'className' | 'onFocus' | 'onChange' | 'onBlur'> & {
    /**
     * A factory that receives the options of the column and returns the cell component
     */
    CellComponent?: (options: TextareaColumnOptions<T, I>) => React.FC<TableBodyCellProps<T, I>>;
  };

export type SelectCell<
  T = any,
  S = any,
  TI extends TableItem<T> = TableItem<T>,
  SI extends SelectItem<S> = SelectItem<S>,
> = (options: SelectColumnOptions<T, S, TI, SI>, broker: SelectBroker<S, SI>) => React.FC<TableBodyCellProps<T, TI>>;

export type UseTableOptions<T = any, I extends TableItem<T> = TableItem<T>> = UseListOptions<T, I> & {
  adapter?: TableItemAdapter<T>;
  selected?: T[];
};

export type UseTableController<T = any> = (
  dataSource: T[] | string | undefined,
  initialColumns: TableColumn<T, TableItem<T>>[] | undefined,
  options: UseTableOptions<T, TableItem<T>>,
) => CollectionProxy<
  T,
  TableItem<T>,
  TableState<T, TableItem<T>>,
  TableService<T, TableItem<T>, TableState<T, TableItem<T>>>
>;
