'use client';

import ErrorView from '@/features/portfolio/components/ErrorView';

/** A render failure on an admin page: shown inside the admin shell, with a retry. */
export default function AdminError( { reset } ) {
  return <ErrorView onRetry={ reset } home="/admin" homeLabel="Go to the overview" />;
}
