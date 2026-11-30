'use client';

import { SiteContentContext } from './SiteContentContext';

/** Hands the content the server read (the /api/content payload) to every public component. */
export default function SiteContentProvider( { content, children } ) {
  return <SiteContentContext.Provider value={ content }>{ children }</SiteContentContext.Provider>;
}
