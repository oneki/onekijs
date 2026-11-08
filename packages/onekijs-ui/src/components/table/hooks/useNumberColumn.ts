import { useLazyRef } from 'onekijs-framework';
import numberColumn from '../columns/numberColumn';
import { TableColumn, TableColumnOptions, TableItem } from '../typings';

const useNumberColumn = <T = any, I extends TableItem<T> = TableItem<T>>(
  id: string,
  options: TableColumnOptions<T, I>,
): TableColumn<T, I> => {
  const column = useLazyRef(() => {
    return numberColumn(id, options);
  });
  return column.current;
};

export default useNumberColumn;
