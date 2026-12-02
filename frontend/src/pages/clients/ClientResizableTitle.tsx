import { useEffect, useRef } from 'react';
import type { KeyboardEvent, MouseEvent, PointerEvent, ReactNode } from 'react';

interface ResizeState {
  pointerId: number;
  startX: number;
  startWidth: number;
  direction: 1 | -1;
}

interface ClientResizableTitleProps {
  title: ReactNode;
  columnKey: string;
  width: number;
  minWidth: number;
  maxWidth: number;
  onResize: (width: number) => void;
  onResizeEnd: (width: number) => void;
  onReset: () => void;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

export default function ClientResizableTitle({
  title,
  columnKey,
  width,
  minWidth,
  maxWidth,
  onResize,
  onResizeEnd,
  onReset,
}: ClientResizableTitleProps) {
  const drag = useRef<ResizeState | null>(null);
  const widthRef = useRef(width);

  useEffect(() => {
    widthRef.current = width;
  }, [width]);

  useEffect(
    () => () => {
      document.body.classList.remove('client-column-resizing');
    },
    [],
  );

  const calculateWidth = (clientX: number, state: ResizeState) =>
    clamp(
      state.startWidth + (clientX - state.startX) * state.direction,
      minWidth,
      maxWidth,
    );

  const handlePointerDown = (event: PointerEvent<HTMLSpanElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();

    const direction =
      window.getComputedStyle(event.currentTarget).direction === 'rtl' ? -1 : 1;

    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startWidth: widthRef.current,
      direction,
    };

    event.currentTarget.setPointerCapture(event.pointerId);
    document.body.classList.add('client-column-resizing');
  };

  const handlePointerMove = (event: PointerEvent<HTMLSpanElement>) => {
    const state = drag.current;
    if (!state || state.pointerId !== event.pointerId) return;

    event.preventDefault();
    const nextWidth = calculateWidth(event.clientX, state);
    widthRef.current = nextWidth;
    onResize(nextWidth);
  };

  const finishResize = (event: PointerEvent<HTMLSpanElement>) => {
    const state = drag.current;
    if (!state || state.pointerId !== event.pointerId) return;

    const nextWidth = calculateWidth(event.clientX, state);
    widthRef.current = nextWidth;
    drag.current = null;
    document.body.classList.remove('client-column-resizing');
    onResize(nextWidth);
    onResizeEnd(nextWidth);

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      event.stopPropagation();
      onReset();
      return;
    }

    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    event.stopPropagation();

    const direction =
      window.getComputedStyle(event.currentTarget).direction === 'rtl' ? -1 : 1;
    const visualDelta = event.key === 'ArrowRight' ? 1 : -1;
    const step = event.shiftKey ? 1 : 10;
    const nextWidth = clamp(
      widthRef.current + visualDelta * direction * step,
      minWidth,
      maxWidth,
    );

    widthRef.current = nextWidth;
    onResize(nextWidth);
    onResizeEnd(nextWidth);
  };

  const handleDoubleClick = (event: MouseEvent<HTMLSpanElement>) => {
    event.preventDefault();
    event.stopPropagation();
    onReset();
  };

  return (
    <div className="client-column-title">
      <span className="client-column-title-label">{title}</span>
      <span
        className="client-column-resize-handle"
        role="separator"
        aria-label={`Resize ${columnKey} column`}
        aria-orientation="vertical"
        aria-valuenow={width}
        aria-valuemin={minWidth}
        aria-valuemax={maxWidth}
        aria-valuetext={`${width} pixels`}
        tabIndex={0}
        title="Drag to resize · Double-click or press Enter to reset"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishResize}
        onPointerCancel={finishResize}
        onKeyDown={handleKeyDown}
        onDoubleClick={handleDoubleClick}
      />
    </div>
  );
}
