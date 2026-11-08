import { FCC } from 'onekijs-framework';
import React, { useRef } from 'react';
import { ResizerProps } from '../typings';
import ResizerHorizontalSplitter from './ResizerHorizontalSplitter';
import ResizerVerticalSplitter from './ResizerVerticalSplitter';

const ResizerComponent: FCC<ResizerProps> = ({
  className,
  children,
  handles = [],
  onResize,
  gap = 0,
  minWidth,
  maxWidth,
  minHeight,
  maxHeight,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const limits = { minWidth, maxWidth, minHeight, maxHeight };
  return (
    <div className={className} ref={ref}>
      {children}
      {(handles.includes('e') || handles.includes('all')) && (
        <ResizerVerticalSplitter onResize={onResize} target={ref} handle="e" gap={gap} limits={limits} />
      )}
      {(handles.includes('w') || handles.includes('all')) && (
        <ResizerVerticalSplitter onResize={onResize} target={ref} handle="w" gap={gap} limits={limits} />
      )}
      {(handles.includes('n') || handles.includes('all')) && (
        <ResizerHorizontalSplitter onResize={onResize} target={ref} handle="n" gap={gap} limits={limits} />
      )}
      {(handles.includes('s') || handles.includes('all')) && (
        <ResizerHorizontalSplitter onResize={onResize} target={ref} handle="s" gap={gap} limits={limits} />
      )}
    </div>
  );
};

export default ResizerComponent;
