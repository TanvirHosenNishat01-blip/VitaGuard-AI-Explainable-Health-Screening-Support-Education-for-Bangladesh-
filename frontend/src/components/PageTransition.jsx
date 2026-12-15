import React, { useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

// Move the existing page gently without adding artwork or remounting forms.
export default function PageTransition({ children }) {
  const location = useLocation();
  const contentRef = useRef(null);
  const params = new URLSearchParams(location.search);
  const section = params.get('section') || params.get('tab') || 'overview';
  const transitionKey = `${location.pathname}:${section}`;

  useLayoutEffect(() => {
    // Start a new page at its top instead of exposing the previous scroll
    // position while asynchronous content changes the document height.
    if (!window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const animation = contentRef.current?.animate(
      [
        { transform: 'translateY(6px)', opacity: 0.94 },
        { transform: 'translateY(0)', opacity: 1 },
      ],
      { duration: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    );
    return () => animation?.cancel();
  }, [transitionKey]);

  return <div ref={contentRef} className="page-transition-content">{children}</div>;
}
