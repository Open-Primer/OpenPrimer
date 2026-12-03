"use client";

import { useState, useEffect, useMemo } from 'react';
import { getProgressionStorage } from './utils';

export function useInteractiveAuthStatus(
  isFinal: boolean = false,
  onAlreadyVisited?: (storage: Storage) => void,
  deps: any[] = []
) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);

  const isFinalExam = useMemo(() => {
    if (isFinal) return true;
    if (typeof window === 'undefined') return false;
    const pathname = window.location.pathname.toLowerCase();
    return pathname.includes('/evaluation') || pathname.includes('/exam') || pathname.includes('/final');
  }, [isFinal]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleAuthChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail && typeof customEvent.detail.isLoggedIn === 'boolean') {
        setIsLoggedIn(customEvent.detail.isLoggedIn);
      }
    };
    window.addEventListener('op_auth_state_change', handleAuthChange);
    setIsLoggedIn(localStorage.getItem('op_session') === 'true');

    const storage = getProgressionStorage();
    if (storage) {
      const visited = JSON.parse(storage.getItem('op_visited_pages') || '[]');
      if (visited.includes(window.location.pathname)) {
        setIsReadOnly(true);
        onAlreadyVisited?.(storage);
      }
    }

    return () => {
      window.removeEventListener('op_auth_state_change', handleAuthChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { isLoggedIn, setIsLoggedIn, isReadOnly, setIsReadOnly, isFinalExam };
}
