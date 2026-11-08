import { cancel, delay, fork } from '@redux-saga/core/effects';
import { Task } from '@redux-saga/types';
import { DefaultService, reducer, saga, SagaEffect, service, useService } from 'onekijs-framework';
import { clearSelection, markBodyAsSelectable, markBodyAsUnselectable } from '../../utils/dom';
import { ResizerHandle, ResizerHandler, ResizerLimits, ResizerState } from './typings';

// a limit in pixels ('240px' or 240), undefined otherwise (0: no limit)
const toPixels = (limit?: string | number): number | undefined => {
  if (limit === undefined || `${limit}` === '0') return undefined;
  const match = `${limit}`.match(/^([0-9.]+)(px)?$/);
  return match ? parseFloat(match[1]) : undefined;
};

const clamp = (value: number, min?: string | number, max?: string | number): number => {
  const minPx = toPixels(min);
  const maxPx = toPixels(max);
  if (minPx !== undefined && value < minPx) return minPx;
  if (maxPx !== undefined && value > maxPx) return maxPx;
  return value;
};

@service
export class ResizerService extends DefaultService<ResizerState> {
  protected hoverTask: Task | null = null;
  protected currentHandle?: ResizerHandle;
  protected limits: ResizerLimits = {};

  @reducer
  setSize(width: number, height: number, lastX: number, lastY: number): void {
    this.state.width = width;
    this.state.height = height;
    this.state.lastX = lastX;
    this.state.lastY = lastY;
    this.state.handler('run', width, height);
  }

  @reducer
  setHover(hover: boolean): void {
    this.state.hover = hover;
  }

  *delayEnter(delay_ms: number) {
    yield delay(delay_ms);
    yield this.setHover(true);
  }

  @saga(SagaEffect.Every)
  *onEnter() {
    this.hoverTask = yield fork([this, this.delayEnter], 250);
  }

  @saga(SagaEffect.Every)
  *onLeave() {
    if (this.hoverTask !== null) {
      yield cancel(this.hoverTask);
    }
    this.setHover(false);
  }

  @saga(SagaEffect.Latest)
  *onResize(e: any) {
    if (
      this.state.lastX !== undefined &&
      this.state.lastY !== undefined &&
      this.state.width !== undefined &&
      this.state.height !== undefined &&
      this.currentHandle !== undefined
    ) {
      const diffX = e.screenX - this.state.lastX;
      const diffY = e.screenY - this.state.lastY;
      const isEast = ['e', 'ne', 'se'].includes(this.currentHandle);
      const isNorth = ['n', 'ne', 'nw'].includes(this.currentHandle);
      const nextWidth = clamp(this.state.width + (isEast ? diffX : -diffX), this.limits.minWidth, this.limits.maxWidth);
      const nextHeight = clamp(
        this.state.height + (isNorth ? -diffY : diffY),
        this.limits.minHeight,
        this.limits.maxHeight,
      );
      yield this.setSize(nextWidth, nextHeight, e.screenX, e.screenY);
    }
  }

  @reducer
  startResize(
    handle: ResizerHandle,
    target: React.RefObject<HTMLDivElement | null>,
    x: number,
    y: number,
    limits: ResizerLimits = {},
  ): void {
    this.currentHandle = handle;
    this.limits = limits;
    this.state.active = true;
    this.state.lastX = x;
    this.state.lastY = y;
    if (target.current !== null) {
      this.state.width = target.current.offsetWidth;
      this.state.height = target.current.offsetHeight;
      this.state.handler('start', this.state.width, this.state.height);
    }
    clearSelection();
    markBodyAsUnselectable();
    document.addEventListener('mouseup', this.stopResize);
  }

  @reducer
  stopResize(): void {
    this.currentHandle = undefined;
    document.removeEventListener('mouseup', this.stopResize);
    markBodyAsSelectable();
    // ensure that the resize is active
    this.state.active = false;
    this.state.lastX = undefined;
    this.state.lastY = undefined;
    if (this.state.width !== undefined && this.state.height !== undefined) {
      this.state.handler('stop', this.state.width, this.state.height);
    }
  }
}

export const useResizerService = (handler: ResizerHandler): [ResizerState, ResizerService] => {
  return useService(ResizerService, { handler } as ResizerState);
};
