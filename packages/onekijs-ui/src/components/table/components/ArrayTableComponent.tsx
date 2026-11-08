import React, { FC } from 'react';
import useTableController from '../hooks/useTableController';
import { ArrayTableProps } from '../typings';
import ControllerTableComponent from './ControllerTableComponent';

const ArrayTableComponent: FC<ArrayTableProps> = (props) => {
  // a function as dataSource is called once, at mount, by the collection
  const controller = useTableController(props.dataSource, props.columns, {
    adapter: props.adapter,
    fetchOnce: props.fetchOnce,
    selected: props.selected,
  });

  return <ControllerTableComponent {...props} controller={controller} />;
};

export default ArrayTableComponent;
