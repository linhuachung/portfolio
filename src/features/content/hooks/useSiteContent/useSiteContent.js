'use client';

import { useContext } from 'react';
import { SiteContentContext } from '../../components/SiteContentProvider/SiteContentContext';

/** Public content (profile, experiences, projects, skills, education, about, services). */
export default function useSiteContent() {
  const content = useContext( SiteContentContext );
  if ( !content ) {throw new Error( 'useSiteContent must be used inside SiteContentProvider' );}
  return content;
}
