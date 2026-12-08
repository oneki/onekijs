import { AnonymousObject, FCC } from 'onekijs-framework';
import React, { Children, ReactNode, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { addClassname } from '../../../utils/style';
import { DashboardArea, DashboardContainerProps } from '../typings';
import DashboardBody from './DashboardBody';
import DashboardFooter from './DashboardFooter';
import DashboardHeader from './DashboardHeader';
import DashboardLeft from './DashboardLeft';
import DashboardRight from './DashboardRight';

export const getDashboardTemplate = (dashboardContainerProps: DashboardContainerProps): string => {
  const { areas, left, right, header, footer } = dashboardContainerProps;
  if (!areas) {
    return '';
  }
  const clone = (items: any) => items.map((item: any) => (Array.isArray(item) ? clone(item) : item));
  const rows: (0 | string)[] = [0, '1fr', 0];
  const cols: (0 | string)[] = [0, '1fr', 0];

  if (!right) {
    // drop last column
    cols.splice(2, 1);
  }

  if (!left) {
    // drop first column
    cols.splice(0, 1);
  }

  if (!footer) {
    rows.splice(2, 1);
  }

  if (!header) {
    rows.splice(0, 1);
  }

  return `
    grid-template-columns: ${cols.join(' ')};
    grid-template-rows: ${rows.join(' ')};
    grid-template-areas: "${areas.map((row) => row.join(' ')).join('" "')}";
  `;
};

type DashboardElement = React.ReactPortal | React.ReactElement<unknown, string | React.JSXElementConstructor<any>>;

class Matrix {
  private areas: DashboardArea[][] = [
    ['none', 'none', 'none'],
    ['none', 'none', 'none'],
    ['none', 'none', 'none'],
  ];
  private elements: AnonymousObject<DashboardElement> = {};

  // A panel takes the cells of its side that are not taken by a panel declared before it. The body takes the cells
  // that no panel takes
  fill(area: DashboardArea, element: DashboardElement) {
    this.elements[area] = element;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const cell = this.areas[i][j];
        if (
          (cell === 'none' && area === 'body') ||
          (['none', 'body'].includes(cell) &&
            ((area === 'header' && i === 0) ||
              (area === 'footer' && i === 2) ||
              (area === 'left' && j === 0) ||
              (area === 'right' && j === 2)))
        ) {
          this.areas[i][j] = area;
        }
      }
    }
  }

  getAreas() {
    return this.areas;
  }

  getElement(area: DashboardArea): DashboardElement | undefined {
    return this.elements[area];
  }
}

// the areas of the cells of a region of the matrix
const getAreas = (areas: DashboardArea[][], rows: number[], cols: number[]): Set<DashboardArea> => {
  const result = new Set<DashboardArea>();
  rows.forEach((i) => cols.forEach((j) => result.add(areas[i][j])));
  return result;
};

const range = (from: number, to: number): number[] => {
  const result: number[] = [];
  for (let i = from; i <= to; i++) result.push(i);
  return result;
};

/**
 * Renders a region of the matrix: a panel that covers a whole side of the region (and nothing else in it) is
 * separated from the rest of the region, in a vertical layer (header, footer) or an horizontal layer (left, right),
 * and the rest of the region is rendered the same way
 */
const renderRegion = (matrix: Matrix, r0: number, r1: number, c0: number, c1: number): ReactNode => {
  const areas = matrix.getAreas();
  const regionAreas = getAreas(areas, range(r0, r1), range(c0, c1));
  if (regionAreas.size === 1) {
    return matrix.getElement(areas[r0][c0]) ?? null;
  }
  const key = `${r0}${r1}${c0}${c1}`;
  // [strip rows, strip cols, rest rows, rest cols, the strip is first, the layer is vertical]
  const cuts: [number[], number[], [number, number, number, number], boolean, boolean][] = [
    [[r0], range(c0, c1), [r0 + 1, r1, c0, c1], true, true],
    [[r1], range(c0, c1), [r0, r1 - 1, c0, c1], false, true],
    [range(r0, r1), [c0], [r0, r1, c0 + 1, c1], true, false],
    [range(r0, r1), [c1], [r0, r1, c0, c1 - 1], false, false],
  ];
  for (const [stripRows, stripCols, rest, first, vertical] of cuts) {
    const stripAreas = getAreas(areas, stripRows, stripCols);
    const [area] = Array.from(stripAreas);
    if (stripAreas.size !== 1 || area === 'body' || area === 'none') continue;
    if (getAreas(areas, range(rest[0], rest[1]), range(rest[2], rest[3])).has(area)) continue;
    const strip = <React.Fragment key={area}>{matrix.getElement(area)}</React.Fragment>;
    const restNode = <React.Fragment key="rest">{renderRegion(matrix, ...rest)}</React.Fragment>;
    return (
      <div
        className={vertical ? 'o-dashboard-vertical-layer' : 'o-dashboard-horizontal-layer'}
        key={`${key}${vertical ? 'v' : 'h'}`}
      >
        {first ? [strip, restNode] : [restNode, strip]}
      </div>
    );
  }
  return null;
};

const DashboardContainerComponent: FCC<DashboardContainerProps> = (props) => {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    props.onInit(ref);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    return () => {
      props.onDestroy();
    };
  }, []);

  const matrix = new Matrix();
  // the children that are not a panel (the overlay) are rendered after the panels
  const others: ReactNode[] = [];
  Children.toArray(props.children).forEach((child) => {
    if (React.isValidElement(child)) {
      switch (child.type) {
        case DashboardHeader:
          matrix.fill('header', child);
          break;
        case DashboardFooter:
          matrix.fill('footer', child);
          break;
        case DashboardLeft:
          matrix.fill('left', child);
          break;
        case DashboardRight:
          matrix.fill('right', child);
          break;
        case DashboardBody:
          matrix.fill('body', child);
          break;
        default:
          others.push(child);
      }
    }
  });

  return (
    <div className={addClassname('o-dashboard', props.className)} ref={ref}>
      {renderRegion(matrix, 0, 2, 0, 2)}
      {others}
    </div>
  );
};

const DashboardContainer = styled(DashboardContainerComponent)`
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100vh;
  overflow-x: hidden;
  overflow-y: hidden;
  display: flex;
  position: relative;

  .o-dashboard-horizontal-layer {
    display: flex;
    flex-direction: row;
  }

  .o-dashboard-vertical-layer {
    display: flex;
    flex-direction: column;
  }


  /*
   * clip, not auto: a collapsed floating right panel waits just past the right edge of this layer, which would then
   * scroll horizontally by the width of the panel. The body scrolls by itself. A clipped flex item is not a scroll
   * container, so its minimum sizes are set to 0, else it would grow with its content.
   */
  .o-dashboard-horizontal-layer:has(.o-dashboard-body) {
    flex-grow: 1;
    overflow: clip;
    min-width: 0;
    min-height: 0;
  }

  .o-dashboard-vertical-layer:has(.o-dashboard-body) {
    flex-grow: 1;
    overflow: auto;
  }
`;

export default DashboardContainer;
