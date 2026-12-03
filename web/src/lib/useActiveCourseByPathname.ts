"use client";

import { useEffect, useState } from 'react';
import { dbService } from '@/lib/db';

/**
 * Resolves the active course metadata matching the slug in the current URL pathname.
 */
export function useActiveCourseByPathname(pathname: string | null) {
  const [activeCourse, setActiveCourse] = useState<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const parts = window.location.pathname.split('/').filter(Boolean);
      const slug = parts[2];
      if (slug) {
        dbService.getAllCourses().then(({ data }) => {
          if (data) {
            const matched = data.find(
              (c: any) => c.slug === slug || c.slug?.toLowerCase() === slug.toLowerCase()
            );
            if (matched) {
              setActiveCourse(matched);
            }
          }
        });
      }
    }
  }, [pathname]);

  return [activeCourse, setActiveCourse] as const;
}
