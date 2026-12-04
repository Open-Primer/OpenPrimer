"use client";

import React, { useRef } from 'react';
import { usePanZoomCanvas } from '../elements/usePanZoomCanvas';
import { createPortal } from 'react-dom';
import { X, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { MermaidStrings } from './strings';

interface FullscreenModalProps {
  isFullscreen: boolean;
  setIsFullscreen: (val: boolean) => void;
  svg: string;
  t: MermaidStrings;
}

export const FullscreenModal: React.FC<FullscreenModalProps> = ({
  isFullscreen,
  setIsFullscreen,
  svg,
  t,
}) => {
  const {
    scale,
    setScale,
    offset,
    setOffset,
    isDragging,
    dragMoveAmount,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleWheel,
    resetPanZoom,
  } = usePanZoomCanvas(true);

  if (!isFullscreen || typeof document === 'undefined') return null;

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (dragMoveAmount.current >= 5) return;
    const target = e.target as HTMLElement;
    const isCanvasBg = target.classList.contains('canvas-bg') || target === e.currentTarget;
    const isRootSvg = target.tagName.toLowerCase() === 'svg';
    if (isCanvasBg || isRootSvg) {
      setIsFullscreen(false);
    }
  };

  return createPortal(
    <div 
      className="fixed inset-0 z-[9999] bg-slate-950/95 backdrop-blur-md flex flex-col items-center justify-center select-none"
      onWheel={handleWheel}
    >
      {/* Sleek Floating Top Right Close Button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          setIsFullscreen(false);
        }}
        className="absolute top-6 right-6 p-3 rounded-full bg-slate-900/80 border border-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-800 transition-all z-30 shadow-2xl cursor-pointer"
        title={t.closeEsc}
      >
        <X className="w-5 h-5" />
      </button>

      {/* Floating Controls (Bottom Center) */}
      <div 
        onClick={(e) => e.stopPropagation()}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 px-5 py-2.5 bg-slate-900/90 border border-slate-800/85 rounded-full shadow-2xl backdrop-blur-md flex items-center gap-5 z-20 select-none"
      >
        <div className="flex flex-col text-left border-r border-slate-800/80 pr-5">
          <span className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-widest">
            {t.cognitiveMap}
          </span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
            {t.dragHint}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setScale(prev => Math.min(10, prev * 1.25));
            }}
            className="p-1.5 bg-slate-800/50 hover:bg-slate-700 text-slate-300 hover:text-white rounded-full transition-all cursor-pointer border border-slate-700"
            title={t.zoomIn}
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setScale(prev => Math.max(0.1, prev / 1.25));
            }}
            className="p-1.5 bg-slate-800/50 hover:bg-slate-700 text-slate-300 hover:text-white rounded-full transition-all cursor-pointer border border-slate-700"
            title={t.zoomOut}
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              resetPanZoom();
            }}
            className="p-1.5 bg-slate-800/50 hover:bg-slate-700 text-slate-300 hover:text-white rounded-full transition-all cursor-pointer border border-slate-700"
            title={t.resetView}
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div 
        className={`w-full h-full flex items-center justify-center overflow-hidden canvas-bg ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onClick={handleCanvasClick}
      >
        <div 
          style={{
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
            transformOrigin: 'center center',
            transition: isDragging ? 'none' : 'transform 0.15s ease-out',
            willChange: 'transform'
          }}
          className="max-w-[95vw] max-h-[90vh] flex items-center justify-center pointer-events-auto mermaid-fullscreen-svg-wrapper"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      </div>
    </div>,
    document.body
  );
};
