// Content checks for the overview "To do" list, read from the versioned public content.

/** Education programs without a credential. */
export function buildOverviewContent( { education = [] } ) {
  const missingCredentials = education.reduce( ( count, item ) => (
    count + ( item.programs || [] ).filter( program => !program.credential ).length
  ), 0 );

  const actionQueue = [];
  if ( missingCredentials > 0 ) {
    actionQueue.push( {
      id: 'missing-credentials',
      count: missingCredentials,
      title: `Add ${missingCredentials} missing ${missingCredentials === 1 ? 'credential' : 'credentials'}`,
      detail: 'Attach the certificate, or mark the program as private on purpose.',
      href: '/admin/education',
      actionLabel: 'Review'
    } );
  }
  return { actionQueue };
}
