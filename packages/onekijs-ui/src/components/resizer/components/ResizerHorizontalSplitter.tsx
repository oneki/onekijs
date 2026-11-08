import { FCC, useEventListener } from 'onekijs-framework';
import React from 'react';
import { useResizerService } from '../ResizerService';
import { ResizerHandle, ResizeHorizontalSplitterProps } from '../typings';

const getClassNames = (handle: ResizerHandle, active?: boolean, hover?: boolean) => {
  return `o-resizer-horizontal-splitter o-resizer-${handle}-splitter${active || hover ? ' o-resizer-active' : ''}`;
};

const ResizerHorizontalSplitter: FCC<ResizeHorizontalSplitterProps> = ({
  children,
  target,
  handle,
  onResize,
  gap,
  limits,
}) => {
  const [resizerState, resizerService] = useResizerService(onResize);
  const style: React.CSSProperties = {
    position: 'absolute',
    left: 0,
  };

  // gap: the distance (in px) between the splitter and the edge
  if (handle === 's') {
    style.bottom = gap;
  } else {
    style.top = gap;
  }

  useEventListener('mousemove', (e) => resizerService.onResize(e));

  return (
    <div
      className={getClassNames(handle, resizerState.active, resizerState.hover)}
      style={style}
      onMouseEnter={() => resizerService.onEnter()}
      onMouseLeave={() => resizerService.onLeave()}
      onMouseDown={(e) => resizerService.startResize(handle, target, e.screenX, e.screenY, limits)}
      onMouseUp={() => resizerService.stopResize()}
    >
      {children}
    </div>
  );
};

export default ResizerHorizontalSplitter;
