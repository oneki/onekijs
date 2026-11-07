import { isItemFetching } from 'onekijs-framework';
import React, { FC, useRef, useState } from 'react';
import { CSSTransition } from 'react-transition-group';
import { addClassname } from '../../../utils/style';
import { useTableConfig } from '../hooks/useTableConfig';
import { TableBodyRowProps } from '../typings';
import TableBodyCellComponent from './TableBodyCellComponent';
import TableLoadingRowComponent from './TableLoadingRowComponent';

const timeout = 500;

const TableBodyRowComponent: FC<TableBodyRowProps> = (props) => {
  const {
    item,
    index,
    columns,
    CellComponent = TableBodyCellComponent,
    className,
    onExpand,
    onExpanding,
    onExpanded,
    onCollapse,
    onCollapsing,
    onCollapsed,
    onClick,
    onMouseEnter,
    onMouseLeave,
  } = props;
  const [hover, setHover] = useState(false);
  const {
    highlightRow,
    stripRows,
    LoadingRowComponent = TableLoadingRowComponent,
    ExpandedComponent,
    onRowOver,
    onRowOut,
  } = useTableConfig();

  const expandedHeightRef = useRef<number>(0);
  const expandedContentRef = useRef<HTMLDivElement | null>(null);

  const onExiting = () => {
    const node = expandedContentRef.current;
    if (!node) return;
    node.style.opacity = '0';
    onCollapsing && onCollapsing(item, index);
  };

  const onEntering = () => {
    const node = expandedContentRef.current;
    if (!node) return;
    expandedHeightRef.current = node.getBoundingClientRect().height;
    // node.style.height = '0px';
    node.style.opacity = '0';
    onExpanding && onExpanding(item, index);
    setTimeout(() => {
      // node.style.height = `${expandedHeightRef.current}px`;
      node.style.opacity = '1';
      node.style.transition = `opacity ${timeout}ms ease-out`;
    }, 0);
    // for (let i = 0; i <= timeout; i += 20) {
    //   setTimeout(() => onExpanding && onExpanding(item, index), i);
    // }
  };

  if (item === undefined) {
    return null;
  }

  const rowClassName = addClassname(
    `o-table-body-row${hover ? ' o-table-body-row-hover' : ''}${
      stripRows ? ` o-table-body-row-${index % 2 === 0 ? 'even' : 'odd'}` : ''
    }`,
    className,
  );

  const rowContainerClassName = `o-table-body-row-container${item.expanded ? ' o-table-body-row-expanded' : ''}`;

  if (isItemFetching(item)) {
    return (
      <div className={rowContainerClassName}>
        <div className="o-table-body-row">
          <LoadingRowComponent {...props} />
        </div>
      </div>
    );
  }

  return (
    <div className={rowContainerClassName}>
      <div
        className={rowClassName}
        onClick={onClick ? () => onClick(item, index) : undefined}
        onMouseEnter={() => {
          highlightRow && setHover(true);
          onMouseEnter && onMouseEnter(item, index);
        }}
        onMouseLeave={() => {
          highlightRow && setHover(false);
          onMouseLeave && onMouseLeave(item, index);
        }}
        onMouseOver={onRowOver ? () => onRowOver(item, index) : undefined}
        onMouseOut={onRowOut ? () => onRowOut(item, index) : undefined}
        style={{ display: 'flex' }}
      >
        {columns.map((column, colIndex) => {
          const cellClassName =
            typeof column.className === 'function' ? column.className(item, column, index) : column.className;
          return (
            <CellComponent
              column={column}
              colIndex={colIndex}
              rowIndex={index}
              rowId={item.id}
              item={item}
              key={`cell-${colIndex}`}
              className={cellClassName}
            />
          );
        })}
      </div>
      <CSSTransition
        in={item.expanded}
        nodeRef={expandedContentRef}
        classNames="o-table-body-row-expanded-content"
        timeout={timeout}
        mountOnEnter={true}
        appear={false}
        exit={false}
        unmountOnExit={true}
        onEnter={() => onExpand && onExpand(item, index)}
        onEntering={onEntering}
        onEntered={() => onExpanded && onExpanded(item, index)}
        onExiting={onExiting}
        onExit={() => onCollapse && onCollapse(item, index)}
        onExited={() => onCollapsed && onCollapsed(item, index)}
      >
        <div ref={expandedContentRef} className="o-table-body-row-expanded-content">
          {ExpandedComponent && <ExpandedComponent item={item} rowIndex={index} rowId={item.id} />}
        </div>
      </CSSTransition>
    </div>
  );
};

export default TableBodyRowComponent;
