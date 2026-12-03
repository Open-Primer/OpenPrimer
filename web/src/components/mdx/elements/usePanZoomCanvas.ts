"use client";

import React, { useState, useRef } from 'react';

export function usePanZoomCanvas(enabled: boolean = true) {
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const dragMoveAmount = useRef(0);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!enabled) return;
    setIsDragging(true);
    dragStart.current = { x: e.clientX - offset.x, y: e.clientY - offset.y };
    dragMoveAmount.current = 0;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!enabled || !isDragging) return;
    const dx = e.clientX - offset.x - dragStart.current.x;
    const dy = e.clientY - offset.y - dragStart.current.y;
    dragMoveAmount.current += Math.sqrt(dx * dx + dy * dy);
    setOffset({
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y,
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleWheel = (e: React.WheelEvent) => {
    if (!enabled) return;
    e.preventDefault();
    const zoomFactor = 1.15;
    const nextScale = e.deltaY < 0 ? scale * zoomFactor : scale / zoomFactor;
    const boundedScale = Math.max(0.1, Math.min(10, nextScale));
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    setScale(boundedScale);
    setOffset({
      x: offset.x + (e.clientX - cx - offset.x) * (1 - boundedScale / scale),
      y: offset.y + (e.clientY - cy - offset.y) * (1 - boundedScale / scale),
    });
  };

  const resetPanZoom = () => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  };

  return {
    scale,
    setScale,
    offset,
    setOffset,
    isDragging,
    setIsDragging,
    dragStart,
    dragMoveAmount,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleWheel,
    resetPanZoom,
  };
}
