import { useEffect } from 'react';

let activeLocks = 0;
let prevBodyOverflow = '';
let prevHtmlOverflow = '';
let prevBodyPaddingRight = '';
let prevBodyOverscroll = '';
let prevHtmlOverscroll = '';

/**
 * Ref-counted scroll lock for side drawers, inspector panels, and modals.
 * Prevents background page scrolling while preserving layout width on desktop.
 */
export function useBodyScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;

    const body = document.body;
    const html = document.documentElement;

    if (activeLocks === 0) {
      prevBodyOverflow = body.style.overflow;
      prevHtmlOverflow = html.style.overflow;
      prevBodyPaddingRight = body.style.paddingRight;
      prevBodyOverscroll = body.style.overscrollBehavior;
      prevHtmlOverscroll = html.style.overscrollBehavior;

      const scrollbarWidth = window.innerWidth - html.clientWidth;
      if (scrollbarWidth > 0) {
        body.style.paddingRight = `${scrollbarWidth}px`;
      }

      html.style.overflow = 'hidden';
      body.style.overflow = 'hidden';
      html.style.overscrollBehavior = 'none';
      body.style.overscrollBehavior = 'none';
    }

    activeLocks += 1;

    return () => {
      activeLocks = Math.max(0, activeLocks - 1);
      if (activeLocks === 0) {
        html.style.overflow = prevHtmlOverflow;
        body.style.overflow = prevBodyOverflow;
        body.style.paddingRight = prevBodyPaddingRight;
        html.style.overscrollBehavior = prevHtmlOverscroll;
        body.style.overscrollBehavior = prevBodyOverscroll;
      }
    };
  }, [locked]);
}
