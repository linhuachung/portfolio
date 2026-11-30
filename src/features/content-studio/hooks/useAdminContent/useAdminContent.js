'use client';

import axiosInstance from '@/shared/api/http-client';
import Toast from '@/shared/components/Toast';
import { TOAST_STATUS } from '@/shared/constants/toast';
import { useCallback, useEffect, useRef, useState } from 'react';

const sectionUrl = key => `/api/admin/content/${key}`;

/**
 * Loads content sections from the admin API and saves them back. Saving publishes:
 * the public pages show the change on their next request.
 * @param {string[]} keys
 */
export default function useAdminContent( keys ) {
  const [content, setContent] = useState( null );
  const [error, setError] = useState( '' );
  const keyList = keys.join( ',' );
  // Each section's save time as loaded: sent back so a save made elsewhere is never overwritten.
  const versions = useRef( {} );

  const load = useCallback( async () => {
    setError( '' );
    try {
      const sections = await Promise.all( keyList.split( ',' ).map( key => axiosInstance.get( sectionUrl( key ) ) ) );
      sections.forEach( response => { versions.current[response.data.key] = response.data.version || null; } );
      setContent( Object.fromEntries( sections.map( response => [response.data.key, response.data.data] ) ) );
    } catch ( loadError ) {
      setError( loadError?.response?.data?.message || 'The content could not load.' );
    }
  }, [keyList] );

  useEffect( () => { load(); }, [load] );

  const save = useCallback( async ( key, data ) => {
    const response = await axiosInstance.put( sectionUrl( key ), { data, version: versions.current[key] || undefined } );
    versions.current[key] = response.data.updatedAt || null;
    setContent( current => ( { ...current, [key]: response.data.data } ) );
    Toast( { title: 'Saved. The site shows it now.', type: TOAST_STATUS.success } );
  }, [] );

  return { content, error, reload: load, save };
}
