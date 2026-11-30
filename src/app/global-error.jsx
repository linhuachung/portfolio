'use client';

import ErrorView from '@/features/portfolio/components/ErrorView';

/**
 * The root layout itself failed, so none of its providers exist: Next requires this file to
 * render its own document. The view keeps to MUI's default theme.
 */
export default function GlobalError( { reset } ) {
  return (
    <html lang="en">
      <body style={ { margin: 0, fontFamily: 'system-ui, sans-serif' } }>
        <ErrorView onRetry={ reset } fullScreen />
      </body>
    </html>
  );
}
