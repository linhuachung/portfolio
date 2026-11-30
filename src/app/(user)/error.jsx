'use client';

import ErrorView from '@/features/portfolio/components/ErrorView';

/** A render failure on a public page: shown inside the site header, with a retry. */
export default function PublicError( { reset } ) {
  return <ErrorView onRetry={ reset } />;
}
