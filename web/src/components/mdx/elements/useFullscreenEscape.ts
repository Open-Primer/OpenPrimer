"use client";

import { useEffect } from 'react';

export function useFullscreenEscape(isFullscreen: boolean, onClose: () => void) {
  useEffect(() => {
    if (!isFullscreen) return;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullscreen, onClose]);
}
