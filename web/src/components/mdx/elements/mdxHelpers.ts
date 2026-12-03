import React from 'react';

/**
 * Recursively checks whether a React children tree renders no meaningful content.
 */
export function isChildrenEmpty(children: React.ReactNode): boolean {
  if (children === null || children === undefined) return true;
  if (typeof children === 'string') return children.trim() === '';
  if (typeof children === 'number') return false;
  if (Array.isArray(children)) {
    if (children.length === 0) return true;
    return children.every((child) => isChildrenEmpty(child));
  }
  if (React.isValidElement(children)) {
    const props = children.props as { children?: React.ReactNode } | null;
    if (props && 'children' in props) {
      return isChildrenEmpty(props.children);
    }
    return false;
  }
  return false;
}

/**
 * Decodes a UTF-8 Base64-encoded JSON array prop (`itemsBase64`) safely across
 * both browser and SSR runtimes, falling back to `fallback` on error.
 */
export function decodeBase64JsonItems<T>(
  itemsBase64: string | undefined,
  fallback: T[],
  contextLabel: string
): T[] {
  if (!itemsBase64) return fallback;
  try {
    const binary =
      typeof window !== 'undefined'
        ? window.atob(itemsBase64)
        : Buffer.from(itemsBase64, 'base64').toString('binary');
    const percentEncoded = binary
      .split('')
      .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
      .join('');
    const decoded = decodeURIComponent(percentEncoded);
    return JSON.parse(decoded) as T[];
  } catch (e) {
    console.error(`Failed to decode itemsBase64 in ${contextLabel}:`, e);
    return fallback;
  }
}
